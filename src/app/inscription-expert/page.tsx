import Link from "next/link";
import { redirect } from "next/navigation";
import ProSignupForm from "@/components/ProSignupForm";
import { getSessionProfile } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inscription expert" };

export default async function ExpertSignup() {
  const { user, profile } = await getSessionProfile();

  // Already signed in: complete the professional profile instead of creating a second account.
  if (user && profile && profile.role !== "admin") redirect("/professionnels/candidature");

  if (user && profile?.role === "admin") {
    return (
      <div className="container-x max-w-xl py-10">
        <div className="card space-y-3">
          <h1 className="text-2xl">Vous êtes connecté en administrateur</h1>
          <p className="text-sm">Un compte administrateur ne peut pas être expert. Déconnectez-vous, puis créez un compte expert avec une autre adresse email.</p>
          <form action="/api/auth/signout" method="post"><button className="btn-green">Se déconnecter</button></form>
          <Link href="/admin" className="text-sm underline">Retour à l&apos;administration</Link>
        </div>
      </div>
    );
  }

  return <div className="container-x py-10"><ProSignupForm /></div>;
}
