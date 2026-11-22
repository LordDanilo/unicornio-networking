import { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { LeaderboardCard } from '../components/LeaderboardCard';
import { PageHeader } from '../components/ui';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { computeLeaderboards } from '../services/rankings';

/** Visible para participantes solo cuando el admin revela los rankings. */
export function ResultsPage() {
  const state = useDb();
  const participant = useActiveParticipant()!;
  const boards = useMemo(() => computeLeaderboards(state), [state]);

  if (!state.settings.rankingsRevealed) return <Navigate to="/app" replace />;

  return (
    <div>
      <PageHeader title="🏆 Resultados" subtitle="Los rankings secretos del evento, revelados." />
      <div className="grid gap-4 md:grid-cols-2">
        {boards.map((b) => (
          <LeaderboardCard key={b.def.id} result={b} limit={5} highlightId={participant.id} />
        ))}
      </div>
    </div>
  );
}
