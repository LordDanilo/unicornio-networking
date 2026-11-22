import { HelpCircle, Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AchievementIcon } from '../components/icons';
import { PageHeader } from '../components/ui';
import { ACHIEVEMENTS, type AchievementGroup } from '../data/achievements';
import { useDb } from '../hooks/useDb';
import { useParticipantData } from '../hooks/useParticipantData';
import { useActiveParticipant } from '../hooks/useSession';
import { markAchievementsSeen, unseenAchievementIds } from '../services/achievements';
import { formatDateTime } from '../utils/format';

const GROUPS: AchievementGroup[] = ['PRIMEROS PASOS', 'EXPLORACIÓN', 'CONVERSACIÓN'];

function NewTag() {
  return <span className="ml-2 rounded-full bg-rose-500 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-white">Nuevo</span>;
}

export function AchievementsPage() {
  const participant = useActiveParticipant()!;
  const state = useDb();
  const { achievements } = useParticipantData(participant);
  // Se recuerdan los "nuevos" de esta visita antes de marcarlos como vistos (eso apaga la burbuja roja).
  const [fresh] = useState(() => new Set(unseenAchievementIds(state, participant.id)));
  useEffect(() => {
    markAchievementsSeen(participant.id);
  }, [participant.id, achievements.length]);
  const unlockedAt = new Map(achievements.map((a) => [a.achievementId, a.unlockedAt]));
  const publicList = ACHIEVEMENTS.filter((a) => !a.secret);
  // Los secretos solo aparecen una vez descubiertos.
  const secretsFound = ACHIEVEMENTS.filter((a) => a.secret && unlockedAt.has(a.id));
  const publicUnlocked = publicList.filter((a) => unlockedAt.has(a.id)).length;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Logros" subtitle={`${publicUnlocked} de ${publicList.length} desbloqueados`} />

      {secretsFound.length > 0 && (
        <section className="mb-7 animate-fade-up">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-fuchsia-300">✦ Secretos descubiertos</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {secretsFound.map((a) => (
              <div key={a.id} className="card flex items-center gap-4 border-fuchsia-400/40 bg-gradient-to-br from-fuchsia-600/20 to-violet-700/10 p-4">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-900/40">
                  <AchievementIcon icon={a.icon} className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-semibold">
                    {a.name}
                    {fresh.has(a.id) && <NewTag />}
                  </p>
                  <p className="text-sm text-violet-100/70">{a.description}</p>
                  <p className="mt-1 text-xs text-fuchsia-200/60">{formatDateTime(unlockedAt.get(a.id)!)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {GROUPS.map((group) => (
        <section key={group} className="mb-7 animate-fade-up">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/70">{group}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {publicList
              .filter((a) => a.group === group)
              .map((a) => {
                const at = unlockedAt.get(a.id);
                return (
                  <div key={a.id} className={`card flex items-center gap-4 p-4 ${at ? 'border-violet-400/40' : 'opacity-60'}`}>
                    <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${at ? 'bg-violet-500/25 text-violet-200' : 'bg-white/5 text-violet-300/40'}`}>
                      {at ? <AchievementIcon icon={a.icon} className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-semibold">
                        {a.name}
                        {fresh.has(a.id) && <NewTag />}
                      </p>
                      <p className="text-sm text-violet-100/65">{a.description.replace('Registraste', 'Registra').replace('Documentaste', 'Documenta')}</p>
                      {at && <p className="mt-1 text-xs text-violet-300/60">{formatDateTime(at)}</p>}
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      ))}

      <div className="card flex items-center gap-3 border-dashed p-4 text-sm text-violet-200/60">
        <HelpCircle className="h-5 w-5 shrink-0 text-fuchsia-300/60" />
        Hay logros ocultos que solo aparecen cuando los descubres. Sigue explorando…
      </div>
    </div>
  );
}
