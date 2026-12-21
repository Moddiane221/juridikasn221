export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#0B3D2E" />
      {/* balance */}
      <path d="M24 10v26M14 36h20" stroke="#D4A017" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12 16h24" stroke="#D4A017" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12 16l-5 10a5 5 0 0010 0l-5-10zM36 16l-5 10a5 5 0 0010 0l-5-10z" fill="none" stroke="#10A068" strokeWidth="2.2" strokeLinejoin="round" />
      {/* digital nodes */}
      <circle cx="24" cy="10" r="2.4" fill="#10A068" />
      <circle cx="12" cy="16" r="1.8" fill="#D4A017" />
      <circle cx="36" cy="16" r="1.8" fill="#D4A017" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-display text-2xl font-bold tracking-wide ${light ? "text-white" : "text-forest"}`}>
        <span className="text-gold">123</span>JURISTE
      </span>
    </span>
  );
}
