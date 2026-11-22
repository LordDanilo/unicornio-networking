import { useId } from 'react';

interface LogoMarkProps {
  className?: string;
}

/** Marca propia: un cuerno-constelación. */
export function LogoMark({ className = 'h-9 w-9' }: LogoMarkProps) {
  // Id único por instancia: si una copia está oculta (display:none), un id compartido rompería el gradiente.
  const gid = 'um-g-' + useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="0.6" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#f5d0fe" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#1a1230" />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="17.25" fill="none" stroke="rgba(167,139,250,0.35)" strokeWidth="1.5" />
      <path d="M20 51 L45 11 L37 51 Z" fill={`url(#${gid})`} />
      <path d="M24.5 43 L38.5 39 M27.5 35 L40.5 31 M31 27 L42.5 23" stroke="#1a1230" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12 20 L19 14 L25 19" stroke="rgba(233,213,255,0.55)" strokeWidth="1" fill="none" />
      <circle cx="12" cy="20" r="1.8" fill="#e9d5ff" />
      <circle cx="19" cy="14" r="1.4" fill="#e9d5ff" />
      <circle cx="25" cy="19" r="1.2" fill="#e9d5ff" />
      <circle cx="51" cy="44" r="1.8" fill="#e9d5ff" />
      <circle cx="54" cy="36" r="1.1" fill="#e9d5ff" />
      <path d="M51 44 L54 36" stroke="rgba(233,213,255,0.55)" strokeWidth="1" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <div className="leading-tight">
          <div className="font-display text-[15px] font-bold tracking-tight text-white">Unicornio Networking</div>
          <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-violet-300/70">Alpha</div>
        </div>
      )}
    </div>
  );
}
