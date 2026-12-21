export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#0B3D2E" />
      {/* balance de la justice */}
      <path d="M24 6v12" stroke="#D4A017" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 11h24" stroke="#D4A017" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 11l-4.5 8a4.5 4.5 0 009 0L12 11zM36 11l-4.5 8a4.5 4.5 0 009 0L36 11z" fill="none" stroke="#10A068" strokeWidth="1.8" strokeLinejoin="round" />
      {/* 123 */}
      <text x="24" y="41" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700" fontSize="18" letterSpacing="0.5" fill="#D4A017">123</text>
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
