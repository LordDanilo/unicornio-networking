import { useMemo } from 'react';

/** Fondo decorativo de estrellas y una constelación sutil. */
export function Starfield({ count = 40 }: { count?: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // Pseudoaleatorio determinista para que no "salte" entre renders.
        const r = (n: number) => {
          const x = Math.sin(i * 9301 + n * 49297) * 233280;
          return x - Math.floor(x);
        };
        return { left: r(1) * 100, top: r(2) * 100, size: r(3) * 2 + 1, delay: r(4) * 3 };
      }),
    [count],
  );

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-violet-100 animate-twinkle"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}
      <svg className="absolute right-[-40px] top-24 h-64 w-64 opacity-[0.15]" viewBox="0 0 200 200">
        <polyline points="20,150 60,110 95,125 130,70 175,40" fill="none" stroke="#c4b5fd" strokeWidth="1" />
        {[
          [20, 150],
          [60, 110],
          [95, 125],
          [130, 70],
          [175, 40],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#e9d5ff" />
        ))}
      </svg>
    </div>
  );
}
