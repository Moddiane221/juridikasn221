import Link from "next/link";
import { Logo } from "./Logo";
import { whatsappUrl } from "@/lib/catalog";

export default function Footer() {
  return (
    <footer className="mt-20 bg-forest-900 text-slate-300">
      <div className="container-x grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm leading-relaxed">
            Votre problème juridique, notre expertise. 123JURISTE met en relation particuliers, entrepreneurs et entreprises
            avec des juristes, conseillers juridiques et avocats partenaires au Sénégal.
          </p>
          <a href={whatsappUrl()} className="btn-primary mt-5">Écrire sur WhatsApp</a>
        </div>
        <div>
          <h3 className="font-sans text-sm font-bold uppercase tracking-wider text-gold">Plateforme</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/services">Nos services</Link></li>
            <li><Link href="/tarifs">Tarifs</Link></li>
            <li><Link href="/comment-ca-marche">Comment ça marche</Link></li>
            <li><Link href="/professionnels">Nos professionnels</Link></li>
            <li><Link href="/inscription-expert">Devenir expert</Link></li>
            <li><Link href="/a-propos">À propos</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-sans text-sm font-bold uppercase tracking-wider text-gold">Informations légales</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/mentions-legales">Mentions légales</Link></li>
            <li><Link href="/conditions-generales">Conditions générales</Link></li>
            <li><Link href="/confidentialite">Politique de confidentialité</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} 123JURISTE. 123JURISTE est une plateforme de mise en relation et n&apos;est pas un cabinet d&apos;avocats.
      </div>
    </footer>
  );
}
