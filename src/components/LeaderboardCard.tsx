import { Medal } from 'lucide-react';
import type { LeaderboardResult } from '../services/rankings';

const MEDAL = ['text-amber-300', 'text-slate-200', 'text-orange-300'];

export function LeaderboardCard({ result, limit = 10, highlightId }: { result: LeaderboardResult; limit?: number; highlightId?: string }) {
  const { def, entries } = result;
  const top = entries.filter((e) => e.rank <= limit);
  const mine = highlightId ? entries.find((e) => e.participant.id === highlightId) : undefined;
  const mineOutside = mine && !top.includes(mine);

  return (
    <article className="card overflow-hidden">
      <header className="border-b border-white/5 bg-gradient-to-r from-violet-600/20 to-transparent px-4 py-3">
        <h3 className="font-display font-semibold">{def.name}</h3>
        <p className="text-xs text-violet-200/60">{def.description}</p>
      </header>
      {top.length === 0 ? (
        <p className="px-4 py-5 text-sm text-violet-200/50">Sin datos todavía.</p>
      ) : (
        <ol className="divide-y divide-white/5">
          {top.map((e) => (
            <Row key={e.participant.id} entry={e} unit={def.unit} highlight={e.participant.id === highlightId} />
          ))}
          {mineOutside && <Row entry={mine} unit={def.unit} highlight />}
        </ol>
      )}
    </article>
  );
}

function Row({ entry, unit, highlight }: { entry: LeaderboardResult['entries'][number]; unit: string; highlight?: boolean }) {
  return (
    <li className={`flex items-center gap-3 px-4 py-2.5 ${highlight ? 'bg-violet-500/15' : ''}`}>
      <span className="grid w-8 place-items-center font-display font-bold text-violet-200">
        {entry.rank <= 3 ? <Medal className={`h-5 w-5 ${MEDAL[entry.rank - 1]}`} /> : `#${entry.rank}`}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">
        {entry.participant.name}
        {highlight && <span className="ml-1 text-xs text-violet-300">(tú)</span>}
      </span>
      {entry.tied && <span className="chip text-[10px]">Empate</span>}
      <span className="text-sm font-semibold tabular-nums">
        {entry.score} <span className="text-xs font-normal text-violet-200/50">{unit}</span>
      </span>
    </li>
  );
}
