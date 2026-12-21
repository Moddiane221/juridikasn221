-- JURIDIKA : schema, security and business rules.
-- Run in the Supabase SQL editor, or with `supabase db push`.

create extension if not exists pgcrypto;

-- ---------- Enums ----------
create type public.user_role as enum ('client', 'juriste', 'avocat', 'admin');
create type public.case_status as enum (
  'draft', 'awaiting_payment', 'paid', 'awaiting_assignment', 'assigned',
  'in_progress', 'docs_requested', 'awaiting_validation', 'done', 'archived'
);
create type public.payment_status as enum ('pending', 'succeeded', 'failed', 'refunded');

-- ---------- Profiles ----------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role public.user_role not null default 'client',
  first_name text not null default '',
  last_name text not null default '',
  phone text,
  address text,
  city text,
  client_type text not null default 'particulier' check (client_type in ('particulier', 'entreprise')),
  consent_at timestamptz,
  created_at timestamptz not null default now()
);

-- A profile is created by trigger on sign-up. The role ALWAYS starts as 'client':
-- professional and admin roles are granted only by an administrator.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, last_name, phone, address, city, client_type, consent_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'address',
    new.raw_user_meta_data->>'city',
    case when new.raw_user_meta_data->>'client_type' = 'entreprise' then 'entreprise' else 'particulier' end,
    case when (new.raw_user_meta_data->>'consent') = 'true' then now() end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.current_role_name() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

-- ---------- Catalogue (public read, admin write) ----------
create table public.categories (
  slug text primary key, letter text not null, name text not null, icon text,
  sort_order int not null default 0, active boolean not null default true
);
create table public.services (
  id bigint generated always as identity primary key,
  category_slug text not null references public.categories(slug) on delete cascade,
  name text not null, sort_order int not null default 0, active boolean not null default true
);
create table public.tariffs (
  id text primary key, grp text not null, label text not null,
  price_fcfa integer check (price_fcfa is null or price_fcfa >= 0), -- null = on quote
  price_from boolean not null default false,
  categories text[] not null default '{*}',
  sort_order int not null default 0, active boolean not null default true
);

-- ---------- Professionals ----------
create table public.professionals (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  kind public.user_role not null check (kind in ('juriste', 'avocat')),
  title text, bio text, qualifications text, bar_or_licence_number text,
  specialties text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  available boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Cases ----------
create sequence public.case_seq;
create table public.cases (
  id uuid primary key default gen_random_uuid(),
  number text unique,
  client_id uuid not null references public.profiles(id),
  category_slug text not null references public.categories(slug),
  service_name text not null,
  tariff_id text not null references public.tariffs(id),
  amount_fcfa integer,
  description text not null,
  details jsonb not null default '{}',
  status public.case_status not null default 'draft',
  assigned_to uuid references public.profiles(id),
  urgent boolean not null default false,
  payment_exception boolean not null default false, -- admin-only: urgent / exceptional handling
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.cases (client_id);
create index on public.cases (assigned_to);
create index on public.cases (status);

-- Number and amount are decided by the server, never by the client.
create or replace function public.cases_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare t public.tariffs;
begin
  select * into t from public.tariffs where id = new.tariff_id and active;
  if not found then raise exception 'Tarif inconnu'; end if;
  new.amount_fcfa := t.price_fcfa;
  new.number := 'JUR-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.case_seq')::text, 6, '0');
  new.status := 'draft';
  new.payment_exception := false;
  new.assigned_to := null;
  return new;
end $$;
create trigger trg_cases_before_insert before insert on public.cases
  for each row execute function public.cases_before_insert();

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger trg_cases_touch before update on public.cases
  for each row execute function public.touch_updated_at();

create table public.case_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id),
  storage_path text not null, file_name text not null, mime_type text,
  is_final boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.case_messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  body text not null check (length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

-- ---------- Payments (written ONLY by the server with the service role) ----------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id),
  provider text not null, method text,
  provider_ref text unique,
  amount_fcfa integer not null,
  status public.payment_status not null default 'pending',
  receipt_no text unique,
  raw jsonb,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);
create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id),
  amount_fcfa integer not null, reason text,
  processed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.cases(id),
  author_id uuid not null references public.profiles(id),
  body text not null, status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null, title text not null, body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid, action text not null, entity text not null, entity_id text,
  meta jsonb, created_at timestamptz not null default now()
);

-- ---------- Access helpers ----------
create or replace function public.can_access_case(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.cases c
    where c.id = cid and (c.client_id = auth.uid() or c.assigned_to = auth.uid() or public.is_admin())
  )
$$;

-- ---------- Business functions (the only way to change a case) ----------
create or replace function public.submit_case(cid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.cases set status = 'awaiting_payment'
   where id = cid and client_id = auth.uid() and status = 'draft';
  if not found then raise exception 'Dossier introuvable ou déjà soumis'; end if;
  insert into public.audit_log (actor, action, entity, entity_id) values (auth.uid(), 'submit', 'case', cid::text);
end $$;

-- Admin: manual assignment. Checks approval, speciality, availability, conflict of interest and payment.
create or replace function public.assign_case(cid uuid, pro uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c public.cases; p public.professionals;
begin
  if not public.is_admin() then raise exception 'Réservé à l''administrateur'; end if;
  select * into c from public.cases where id = cid;
  select * into p from public.professionals where profile_id = pro;
  if c.id is null or p.profile_id is null then raise exception 'Dossier ou professionnel introuvable'; end if;
  if p.status <> 'approved' then raise exception 'Profil professionnel non validé'; end if;
  if c.client_id = pro then raise exception 'Conflit d''intérêts : le professionnel est le client'; end if;
  if c.status not in ('paid', 'awaiting_assignment', 'assigned') and not c.payment_exception then
    raise exception 'Paiement non confirmé : le dossier ne peut pas être traité';
  end if;
  update public.cases set assigned_to = pro, status = 'assigned' where id = cid;
  insert into public.audit_log (actor, action, entity, entity_id, meta)
    values (auth.uid(), 'assign', 'case', cid::text, jsonb_build_object('pro', pro));
end $$;

-- Automatic assignment: approved, available professional with the matching speciality and the lowest load.
create or replace function public.auto_assign_case(cid uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare c public.cases; pro uuid;
begin
  if not public.is_admin() then raise exception 'Réservé à l''administrateur'; end if;
  select * into c from public.cases where id = cid;
  select p.profile_id into pro
    from public.professionals p
    where p.status = 'approved' and p.available and c.category_slug = any (p.specialties)
      and p.profile_id <> c.client_id
    order by (select count(*) from public.cases x
               where x.assigned_to = p.profile_id and x.status in ('assigned','in_progress','docs_requested')) asc
    limit 1;
  if pro is null then return null; end if;
  perform public.assign_case(cid, pro);
  return pro;
end $$;

-- Professional: move a case forward (limited set of statuses).
create or replace function public.pro_set_status(cid uuid, new_status public.case_status) returns void
language plpgsql security definer set search_path = public as $$
begin
  if new_status not in ('in_progress', 'docs_requested', 'awaiting_validation') then
    raise exception 'Statut non autorisé';
  end if;
  update public.cases set status = new_status where id = cid and assigned_to = auth.uid();
  if not found then raise exception 'Dossier non affecté à vous'; end if;
  insert into public.audit_log (actor, action, entity, entity_id, meta)
    values (auth.uid(), 'status', 'case', cid::text, jsonb_build_object('status', new_status));
end $$;

-- Admin: validate, close, archive, grant a payment exception.
create or replace function public.admin_set_status(cid uuid, new_status public.case_status) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Réservé à l''administrateur'; end if;
  update public.cases set status = new_status where id = cid;
  insert into public.audit_log (actor, action, entity, entity_id, meta)
    values (auth.uid(), 'admin_status', 'case', cid::text, jsonb_build_object('status', new_status));
end $$;

create or replace function public.admin_grant_exception(cid uuid, flag boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Réservé à l''administrateur'; end if;
  update public.cases set payment_exception = flag where id = cid;
  insert into public.audit_log (actor, action, entity, entity_id, meta)
    values (auth.uid(), 'payment_exception', 'case', cid::text, jsonb_build_object('flag', flag));
end $$;

-- Called by the payment webhook (service role only): confirm a payment and open the case.
create or replace function public.confirm_payment(pref text, rcpt text, payload jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare pay public.payments;
begin
  select * into pay from public.payments where provider_ref = pref for update;
  if not found then raise exception 'Paiement inconnu'; end if;
  if pay.status = 'succeeded' then return; end if; -- idempotent
  update public.payments set status = 'succeeded', receipt_no = rcpt, confirmed_at = now(), raw = payload where id = pay.id;
  update public.cases set status = 'awaiting_assignment' where id = pay.case_id and status = 'awaiting_payment';
  insert into public.notifications (user_id, kind, title, body)
    select client_id, 'payment_confirmed', 'Paiement confirmé', 'Votre dossier ' || number || ' est ouvert.'
    from public.cases where id = pay.case_id;
  insert into public.audit_log (action, entity, entity_id) values ('payment_confirmed', 'payment', pay.id::text);
end $$;
revoke execute on function public.confirm_payment(text, text, jsonb) from public, anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.tariffs enable row level security;
alter table public.professionals enable row level security;
alter table public.cases enable row level security;
alter table public.case_documents enable row level security;
alter table public.case_messages enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.complaints enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_log enable row level security;

-- profiles: own row or admin; role is not user-editable
create policy profiles_select on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (public.is_admin() or (id = auth.uid() and role = (select role from public.profiles where id = auth.uid())));

-- catalogue
create policy cat_read on public.categories for select using (true);
create policy srv_read on public.services for select using (true);
create policy tar_read on public.tariffs for select using (true);
create policy cat_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy srv_admin on public.services for all using (public.is_admin()) with check (public.is_admin());
create policy tar_admin on public.tariffs for all using (public.is_admin()) with check (public.is_admin());

-- professionals: approved ones are public (directory); owner and admin see/edit their own
create policy pro_public on public.professionals for select
  using (status = 'approved' or profile_id = auth.uid() or public.is_admin());
create policy pro_insert on public.professionals for insert
  with check (profile_id = auth.uid() and status = 'pending');
create policy pro_update_own on public.professionals for update
  using (profile_id = auth.uid()) with check (profile_id = auth.uid() and status = (select status from public.professionals where profile_id = auth.uid()));
create policy pro_admin on public.professionals for all using (public.is_admin()) with check (public.is_admin());

-- cases: clients create drafts; every other change goes through the functions above
create policy cases_select on public.cases for select using (public.can_access_case(id));
create policy cases_insert on public.cases for insert with check (client_id = auth.uid());
create policy cases_update_admin on public.cases for update using (public.is_admin()) with check (public.is_admin());

create policy docs_select on public.case_documents for select using (public.can_access_case(case_id));
create policy docs_insert on public.case_documents for insert
  with check (uploaded_by = auth.uid() and public.can_access_case(case_id)
              and (not is_final or public.current_role_name() in ('juriste', 'avocat', 'admin')));
create policy msg_select on public.case_messages for select using (public.can_access_case(case_id));
create policy msg_insert on public.case_messages for insert
  with check (author_id = auth.uid() and public.can_access_case(case_id));

-- payments: read-only for the client of the case; writes = service role (bypasses RLS)
create policy pay_select on public.payments for select using (public.can_access_case(case_id) and (public.is_admin() or exists (select 1 from public.cases c where c.id = case_id and c.client_id = auth.uid())));
create policy refunds_admin on public.refunds for all using (public.is_admin()) with check (public.is_admin());
create policy compl_select on public.complaints for select using (author_id = auth.uid() or public.is_admin());
create policy compl_insert on public.complaints for insert with check (author_id = auth.uid());
create policy compl_admin on public.complaints for update using (public.is_admin());
create policy notif_select on public.notifications for select using (user_id = auth.uid() or public.is_admin());
create policy notif_update on public.notifications for update using (user_id = auth.uid());
create policy audit_admin on public.audit_log for select using (public.is_admin());

-- ---------- Private storage for supporting documents ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('case-documents', 'case-documents', false, 10485760,
  array['application/pdf', 'image/jpeg', 'image/png',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

-- Files live under <case_id>/<file>. Access follows access to the case.
create policy storage_read on storage.objects for select
  using (bucket_id = 'case-documents' and public.can_access_case(((storage.foldername(name))[1])::uuid));
create policy storage_write on storage.objects for insert
  with check (bucket_id = 'case-documents' and public.can_access_case(((storage.foldername(name))[1])::uuid));
