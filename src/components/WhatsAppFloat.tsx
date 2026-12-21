import { whatsappUrl } from "@/lib/catalog";

export default function WhatsAppFloat() {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      <a
        href={whatsappUrl("Bonjour 123JURISTE, j'ai besoin d'aide.")}
        className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-forest shadow-lg ring-1 ring-slate-200 sm:block"
      >
        Besoin d&apos;aide ?
      </a>
      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Écrire à 123JURISTE sur WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-xl transition hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald/40"
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 00-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1012.04 2zm5.8 14.1c-.25.7-1.46 1.34-2 1.4-.52.06-1.18.09-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.3-5-4.34-5.15-4.54-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.06-2.52c.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.68.52.25.6.85 2.08.93 2.23.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.08.12.08.72-.17 1.42z" />
        </svg>
      </a>
    </div>
  );
}
