import Link from "next/link";
import { Logo } from "./Logo";
import { getSessionProfile } from "@/lib/supabase/server";

export const NAV = [
  ["/", "Accueil"],
  ["/services", "Nos services"],
  ["/tarifs", "Tarifs"],
  ["/comment-ca-marche", "Comment ça marche"],
  ["/professionnels", "Nos experts"],
  ["/contact", "Contact"],
] as const;

const SPACE: Record<string, string> = {
  client: "/espace-client",
  juriste: "/espace-juriste",
  avocat: "/espace-avocat",
  admin: "/admin",
};

export default async function Header() {
  const { user, profile } = await getSessionProfile();
  const space = profile ? SPACE[profile.role] ?? "/espace-client" : null;

  const auth = user ? (
    <>
      <Link href={space!} className="btn-green !min-h-[44px] !px-4">Mon espace</Link>
      <form action="/api/auth/signout" method="post">
        <button className="btn-outline !min-h-[44px] !px-4" type="submit">Déconnexion</button>
      </form>
    </>
  ) : (
    <>
      <Link href="/connexion" className="btn-outline !min-h-[44px] !px-4">Se connecter</Link>
      <Link href="/inscription" className="btn-green !min-h-[44px] !px-4">Créer un compte</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="123JURISTE, accueil"><Logo /></Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="text-sm font-semibold text-slate-700 hover:text-emerald-700">{label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">{auth}</div>

        {/* mobile menu without JavaScript */}
        <details className="relative lg:hidden">
          <summary className="flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-xl border border-slate-300 text-2xl" aria-label="Menu">☰</summary>
          <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className="block rounded-lg px-3 py-3 font-semibold text-slate-800 hover:bg-emerald-50">{label}</Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">{auth}</div>
          </div>
        </details>
      </div>
    </header>
  );
}
