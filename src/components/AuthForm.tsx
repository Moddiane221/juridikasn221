"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "forgot";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(""); setInfo(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const supabase = createClient();
    const email = String(f.get("email") || "").trim();
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: String(f.get("password")) });
        if (error) throw error;
        router.push(params.get("next") || "/espace-client");
        router.refresh();
      } else if (mode === "signup") {
        if (f.get("consent") !== "on") throw new Error("Vous devez accepter la politique de confidentialité.");
        const password = String(f.get("password"));
        if (password.length < 8) throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${location.origin}/connexion`,
            data: {
              first_name: f.get("first_name"), last_name: f.get("last_name"), phone: f.get("phone"),
              address: f.get("address"), city: f.get("city"), client_type: f.get("client_type"), consent: "true",
            },
          },
        });
        if (error) throw error;
        if (data.session) { router.push("/espace-client"); router.refresh(); }
        else setInfo("Compte créé. Un email de vérification vous a été envoyé : cliquez sur le lien pour activer votre compte.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/connexion` });
        if (error) throw error;
        setInfo("Si cette adresse existe, un lien de réinitialisation vient d'être envoyé.");
      }
    } catch (err: any) {
      setError(err?.message?.includes("Invalid login") ? "Email ou mot de passe incorrect." : err?.message || "Une erreur est survenue.");
    } finally { setBusy(false); }
  }

  const title = { login: "Se connecter", signup: "Créer un compte", forgot: "Mot de passe oublié" }[mode];
  return (
    <form onSubmit={onSubmit} className="card mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl">{title}</h1>
      {mode === "signup" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="first_name">Prénom</label><input className="input" id="first_name" name="first_name" required autoComplete="given-name" /></div>
            <div><label className="label" htmlFor="last_name">Nom</label><input className="input" id="last_name" name="last_name" required autoComplete="family-name" /></div>
          </div>
          <div><label className="label" htmlFor="phone">Téléphone</label><input className="input" id="phone" name="phone" type="tel" required placeholder="+221 7X XXX XX XX" autoComplete="tel" /></div>
        </>
      )}
      <div><label className="label" htmlFor="email">Adresse email</label><input className="input" id="email" name="email" type="email" required autoComplete="email" /></div>
      {mode !== "forgot" && (
        <div><label className="label" htmlFor="password">Mot de passe</label><input className="input" id="password" name="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} /></div>
      )}
      {mode === "signup" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="address">Adresse</label><input className="input" id="address" name="address" required autoComplete="street-address" /></div>
            <div><label className="label" htmlFor="city">Ville</label><input className="input" id="city" name="city" required autoComplete="address-level2" /></div>
          </div>
          <div><label className="label" htmlFor="client_type">Type de client</label>
            <select className="input" id="client_type" name="client_type" defaultValue="particulier"><option value="particulier">Particulier</option><option value="entreprise">Entreprise</option></select>
          </div>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" className="mt-1 h-5 w-5" required />
            <span>J&apos;accepte les <Link className="underline" href="/conditions-generales">conditions générales</Link> et la <Link className="underline" href="/confidentialite">politique de confidentialité</Link>, et le traitement de mes données pour la gestion de mon dossier.</span>
          </label>
        </>
      )}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}
      {info && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">{info}</p>}
      <button className="btn-green w-full" disabled={busy}>{busy ? "Patientez…" : title}</button>
      <p className="text-center text-sm">
        {mode === "login" && <><Link className="underline" href="/mot-de-passe-oublie">Mot de passe oublié ?</Link> · <Link className="underline" href="/inscription">Créer un compte</Link></>}
        {mode === "signup" && <>Déjà inscrit ? <Link className="underline" href="/connexion">Se connecter</Link></>}
        {mode === "forgot" && <Link className="underline" href="/connexion">Retour à la connexion</Link>}
      </p>
    </form>
  );
}
