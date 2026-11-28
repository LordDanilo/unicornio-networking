import { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { LeaderboardCard } from '../components/LeaderboardCard';
import { PageHeader } from '../components/ui';
import { useEventData } from '../hooks/useEventData';
import { useActiveParticipant } from '../hooks/useSession';
import { computeLeaderboards } from '../services/rankings';

/** Visible para participantes solo cuando el admin revela los rankings. Usa los datos de todo el evento. */
export function ResultsPage() {
  const { data: state, remoteEnabled, loadedAt } = useEventData(30000);
  const participant = useActiveParticipant()!;
  const boards = useMemo(() => computeLeaderboards(state), [state]);

  if (!state.settings.rankingsRevealed) return <Navigate to="/app" replace />;

  return (
    <div>
      <PageHeader title="🏆 Resultados" subtitle="Los rankings secretos del evento, revelados." />
      {remoteEnabled && !loadedAt ? (
        <p className="py-10 text-center text-sm text-violet-200/60">Cargando resultados del evento…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {boards.map((b) => (
            <LeaderboardCard key={b.def.id} result={b} limit={5} highlightId={participant.id} />
          ))}
        </div>
      )}
    </div>
  );
}
