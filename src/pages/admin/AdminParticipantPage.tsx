import { CheckCircle2, Circle } from 'lucide-react';
import { useMemo } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { AchievementIcon, MissionIcon } from '../../components/icons';
import { Avatar, CategoryBadge, PageHeader } from '../../components/ui';
import { getAchievement } from '../../data/achievements';
import { CATEGORIES } from '../../data/categories';
import { MISSIONS } from '../../data/missions';
import { useEventData } from '../../hooks/useEventData';
import { computeStats } from '../../services/stats';
import { formatDateTime } from '../../utils/format';

export function AdminParticipantPage() {
  const { id } = useParams();
  const { data: state, loadedAt, remoteEnabled } = useEventData();
  const participant = state.participants.find((p) => p.id === id);
  const stats = useMemo(() => (participant ? computeStats(state, participant.id) : null), [state, participant]);

  if (!participant || !stats) {
    // Con base compartida, esperar la primera carga antes de redirigir.
    if (remoteEnabled && !loadedAt) return <p className="py-10 text-center text-sm text-violet-200/60">Cargando…</p>;
    return <Navigate to="/admin" replace />;
  }

  const contacts = state.contacts.filter((c) => c.participantId === participant.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const answers = state.answers.filter((a) => a.participantId === participant.id);
  const missions = state.missions.filter((m) => m.participantId === participant.id);
  const achievements = state.achievements.filter((a) => a.participantId === participant.id);

  return (
    <div>
      <PageHeader title={participant.name} subtitle={`Desde ${formatDateTime(participant.createdAt)}${participant.isDemo ? ' · demo' : ''}`} back="/admin" />

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {[
          { l: 'Personas', v: stats.totalContacts },
          ...CATEGORIES.map((c) => ({ l: c.label, v: stats.byCategory[c.id] })),
          { l: 'Respuestas', v: stats.totalAnswers },
        ].map((x) => (
          <div key={x.l} className="card p-3 text-center">
            <p className="font-display text-2xl font-bold">{x.v}</p>
            <p className="text-[11px] text-violet-200/60">{x.l}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="section-title mb-3">Misiones ({missions.length}/3)</h2>
          <ul className="space-y-2">
            {MISSIONS.map((m) => {
              const done = missions.find((x) => x.missionId === m.id);
              return (
                <li key={m.id} className="flex items-center gap-3 text-sm">
                  <MissionIcon mission={m.id} className="h-4 w-4 text-violet-300/70" />
                  <span className="flex-1">{m.name}</span>
                  {done ? <CheckCircle2 className="h-5 w-5 text-emerald-300" /> : <Circle className="h-5 w-5 text-violet-300/30" />}
                </li>
              );
            })}
          </ul>
        </section>
        <section className="card p-4">
          <h2 className="section-title mb-3">Logros ({achievements.length})</h2>
          {achievements.length === 0 ? (
            <p className="text-sm text-violet-200/50">Ninguno todavía.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {achievements.map((a) => {
                const def = getAchievement(a.achievementId);
                if (!def) return null;
                return (
                  <span key={a.achievementId} className={`chip py-1.5 ${def.secret ? 'border-fuchsia-400/40 bg-fuchsia-500/15' : ''}`}>
                    <AchievementIcon icon={def.icon} className="h-3.5 w-3.5" /> {def.name}
                  </span>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="mt-6">
        <h2 className="section-title mb-3">Personas registradas ({contacts.length})</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {contacts.map((c) => {
            const list = answers.filter((a) => a.contactId === c.id);
            return (
              <article key={c.id} className="card p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={c.name} category={c.category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{c.name}</p>
                    <p className="truncate text-xs text-violet-200/55">{[c.specialty, c.company].filter(Boolean).join(' · ') || '—'}</p>
                  </div>
                  <CategoryBadge category={c.category} />
                </div>
                {list.length > 0 && (
                  <ul className="mt-3 space-y-2 border-t border-white/5 pt-3">
                    {list.map((a) => (
                      <li key={a.id} className="text-sm">
                        <p className="text-violet-200/70">{a.question}</p>
                        <p className="text-white/90">{a.answer || <em className="text-violet-200/40">(vacía)</em>}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
