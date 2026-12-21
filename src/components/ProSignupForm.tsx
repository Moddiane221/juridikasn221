"use client";
import Link from "next/link";
import { useState } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/client";

export default function ProSignupForm() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      if (f.get("consent") !== "on") throw new Error("Vous devez accepter les conditions et la politique de confidentialité.");
      const specialties = f.getAll("specialties").map(String);
      if (!specialties.length) throw new Error("Choisissez au moins un domaine de spécialisation.");
      const password = String(f.get("password"));
      if (password.length < 8) throw new Error("Le mot de passe doit contenir au moins 8 caractères.");

      const { error } = await createClient().auth.signUp({
        email: String(f.get("email")).trim(),
        password,
        options: {
          emailRedirectTo: `${location.origin}/connexion`,
          data: {
            first_name: f.get("first_name"), last_name: f.get("last_name"), phone: f.get("phone"),
            city: f.get("city"), address: f.get("city"), client_type: "particulier", consent: "true",
            pro: "true", kind: f.get("kind"), title: f.get("title"), licence: f.get("licence"),
            qualifications: f.get("qualifications"), bio: f.get("bio"), specialties,
          },
        },
      });
      if (error) throw error;
      setDone(true);
    } catch (err: any) {
      setError(err?.message?.includes("already") ? "Cette adresse email est déjà utilisée. Connectez-vous." : err?.message || "Une erreur est survenue.");
    } finally { setBusy(false); }
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-2xl space-y-3" role="status">
        <h1 className="text-3xl">Candidature envoyée</h1>
        <p>1. Ouvrez l&apos;email de vérification que nous venons de vous envoyer et cliquez sur le lien.</p>
        <p>2. Connectez-vous. L&apos;administrateur examine votre profil (qualifications et habilitation) puis l&apos;active.</p>
        <p className="text-sm text-slate-600">Tant que votre profil n&apos;est pas validé, vous ne recevez aucun dossier.</p>
        <Link href="/connexion" className="btn-green">Se connecter</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card mx-auto max-w-2xl space-y-4">
      <h1 className="text-3xl">Inscription expert</h1>
      <p className="text-sm text-slate-600">Juristes, conseillers juridiques et avocats : créez votre compte et votre profil. Un administrateur vérifie vos qualifications avant l&apos;activation.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="first_name">Prénom</label><input className="input" id="first_name" name="first_name" required autoComplete="given-name" /></div>
        <div><label className="label" htmlFor="last_name">Nom</label><input className="input" id="last_name" name="last_name" required autoComplete="family-name" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="phone">Téléphone</label><input className="input" id="phone" name="phone" type="tel" required placeholder="+221 7X XXX XX XX" autoComplete="tel" /></div>
        <div><label className="label" htmlFor="city">Ville</label><input className="input" id="city" name="city" required autoComplete="address-level2" /></div>
      </div>
      <div><label className="label" htmlFor="email">Adresse email</label><input className="input" id="email" name="email" type="email" required autoComplete="email" /></div>
      <div><label className="label" htmlFor="password">Mot de passe (8 caractères minimum)</label><input className="input" id="password" name="password" type="password" required minLength={8} autoComplete="new-password" /></div>

      <hr className="border-slate-200" />
      <div><label className="label" htmlFor="kind">Profession</label>
        <select className="input" id="kind" name="kind" defaultValue="juriste"><option value="juriste">Juriste / conseiller juridique</option><option value="avocat">Avocat</option></select></div>
      <div><label className="label" htmlFor="title">Titre (ex. Juriste en droit des affaires)</label><input className="input" id="title" name="title" required /></div>
      <div><label className="label" htmlFor="licence">N° d&apos;inscription au Barreau ou habilitation</label><input className="input" id="licence" name="licence" required /></div>
      <div><label className="label" htmlFor="qualifications">Diplômes et qualifications</label><textarea className="input min-h-[100px]" id="qualifications" name="qualifications" required /></div>
      <div><label className="label" htmlFor="bio">Présentation (facultatif)</label><textarea className="input min-h-[80px]" id="bio" name="bio" /></div>
      <fieldset><legend className="label">Domaines de spécialisation</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {CATEGORIES.map((c) => (<label key={c.slug} className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" name="specialties" value={c.slug} className="h-5 w-5" />{c.name}</label>))}
        </div>
      </fieldset>

      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" className="mt-1 h-5 w-5" required />
        <span>J&apos;accepte les <Link className="underline" href="/conditions-generales">conditions générales</Link> et la <Link className="underline" href="/confidentialite">politique de confidentialité</Link>, et certifie l&apos;exactitude des informations fournies.</span>
      </label>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}
      <button className="btn-green w-full" disabled={busy}>{busy ? "Envoi…" : "Envoyer ma candidature"}</button>
      <p className="text-center text-sm">Déjà un compte ? <Link className="underline" href="/connexion?next=/professionnels/candidature">Se connecter</Link></p>
    </form>
  );
}
