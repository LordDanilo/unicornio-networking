import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AchievementDef } from '../data/achievements';
import { useActiveParticipantId } from '../hooks/useSession';
import { onAchievementUnlocked } from '../services/achievements';
import { AchievementIcon } from './icons';

const PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return { dx: Math.cos(angle) * 140, dy: Math.sin(angle) * 140, delay: (i % 4) * 0.05 };
});

/** Celebración a pantalla completa cuando se desbloquea un logro. Muestra una cola de logros. */
export function AchievementToast() {
  const activeId = useActiveParticipantId();
  const [queue, setQueue] = useState<AchievementDef[]>([]);

  useEffect(
    () =>
      onAchievementUnlocked((participantId, list) => {
        if (participantId === activeId) setQueue((q) => [...q, ...list]);
      }),
    [activeId],
  );

  const current = queue[0];
  useEffect(() => {
    if (!current) return;
    const t = setTimeout(() => setQueue((q) => q.slice(1)), 5200);
    return () => clearTimeout(t);
  }, [current]);

  if (!current) return null;
  const dismiss = () => setQueue((q) => q.slice(1));

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-night-950/70 p-6 backdrop-blur-sm" onClick={dismiss} role="dialog" aria-live="assertive">
      <div
        key={current.id}
        className="relative w-full max-w-sm animate-pop-in overflow-visible rounded-3xl border border-violet-300/30 bg-gradient-to-b from-night-700 to-night-900 p-7 text-center shadow-2xl shadow-violet-900/60"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={dismiss} className="absolute right-3 top-3 rounded-lg p-1.5 text-violet-200/60 hover:bg-white/10" aria-label="Cerrar">
          <X className="h-5 w-5" />
        </button>
        <div className="relative mx-auto mb-5 grid h-24 w-24 place-items-center">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="absolute h-2 w-2 rounded-full bg-fuchsia-300 animate-burst"
              style={{ ['--dx' as string]: `${p.dx}px`, ['--dy' as string]: `${p.dy}px`, animationDelay: `${0.15 + p.delay}s` }}
            />
          ))}
          <div className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white animate-glow">
            <AchievementIcon icon={current.icon} className="h-11 w-11" />
          </div>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fuchsia-300">
          {current.secret ? '✦ Logro secreto desbloqueado ✦' : 'Logro desbloqueado'}
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-white">{current.name}</h2>
        <p className="mt-2 text-sm text-violet-100/75">{current.description}</p>
        <button onClick={dismiss} className="btn-primary mt-6 w-full">
          ¡Genial!
        </button>
        {queue.length > 1 && <p className="mt-3 text-xs text-violet-200/50">+{queue.length - 1} logro(s) más</p>}
      </div>
    </div>
  );
}
