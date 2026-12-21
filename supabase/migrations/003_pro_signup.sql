-- Inscription des experts (juristes et avocats).
-- Le compte est toujours créé avec le rôle 'client'. La candidature est enregistrée en 'pending'
-- et seul l'administrateur peut l'approuver (ce qui attribue le rôle juriste ou avocat).

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  specs text[] := '{}';
begin
  insert into public.profiles (id, first_name, last_name, phone, address, city, client_type, consent_at)
  values (
    new.id,
    coalesce(meta->>'first_name', ''),
    coalesce(meta->>'last_name', ''),
    meta->>'phone',
    meta->>'address',
    meta->>'city',
    case when meta->>'client_type' = 'entreprise' then 'entreprise' else 'particulier' end,
    case when (meta->>'consent') = 'true' then now() end
  );

  if meta->>'pro' = 'true' then
    if jsonb_typeof(meta->'specialties') = 'array' then
      select coalesce(array_agg(s), '{}') into specs
      from jsonb_array_elements_text(meta->'specialties') s
      where s in (select slug from public.categories);
    end if;
    insert into public.professionals (profile_id, kind, title, bio, qualifications, bar_or_licence_number, specialties, status)
    values (
      new.id,
      case when meta->>'kind' = 'avocat' then 'avocat'::public.user_role else 'juriste'::public.user_role end,
      meta->>'title', meta->>'bio', meta->>'qualifications', meta->>'licence', specs, 'pending'
    );
  end if;
  return new;
end $$;
