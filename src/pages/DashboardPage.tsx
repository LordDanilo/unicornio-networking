import { Award, ChevronRight, Lock, Plus, Sparkles, Target, Trophy, UserPlus, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContactCard } from '../components/ContactCard';
import { AchievementIcon, CategoryIcon, MissionIcon } from '../components/icons';
import { EmptyState, ProgressBar } from '../components/ui';
import { ACHIEVEMENTS } from '../data/achievements';
import { CATEGORIES } from '../data/categories';
import { MISSIONS } from '../data/missions';
import { useDb } from '../hooks/useDb';
import { useParticipantData } from '../hooks/useParticipantData';
import { useActiveParticipant } from '../hooks/useSession';
import { firstName } from '../utils/format';

export function DashboardPage() {
  const participant = useActiveParticipant()!;
  const { settings } = useDb();
  const { contacts, answers, missions, achievements } = useParticipantData(participant);

  const total = contacts.length;
  const countBy = (cat: string) => contacts.filter((c) => c.category === cat).length;
  const answerCount = (id: string) => answers.filter((a) => a.contactId === id).length;
  const doneMissions = new Set(missions.map((m) => m.missionId));
  const unlocked = achievements
    .map((u) => ACHIEVEMENTS.find((a) => a.id === u.achievementId))
    .filter((a): a is NonNullable<typeof a> => !!a);

  return (
    <div className="space-y-7">
      {/* Saludo */}
      <section className="animate-fade-up">
        <p className="text-sm text-violet-300/80">Tu diario de networking</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Hola, {firstName(participant.name)} ✦</h1>
      </section>

      {settings.rankingsRevealed && (
        <Link to="/app/results" className="card card-hover flex items-center gap-3 border-fuchsia-400/30 bg-gradient-to-r from-fuchsia-600/25 to-violet-600/10 p-4 animate-fade-up">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-fuchsia-500/25 text-fuchsia-200">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <p className="font-display font-semibold">¡Los rankings fueron revelados!</p>
            <p className="text-sm text-violet-100/70">Descubre quién brilló en el evento.</p>
          </div>
          <ChevronRight className="h-5 w-5 text-violet-200/60" />
        </Link>
      )}

      {/* Categorías: acción principal del dashboard */}
      <section className="animate-fade-up">
        <h2 className="font-display text-xl font-bold">¿A quién conociste?</h2>
        <p className="mb-3 mt-0.5 text-sm text-violet-200/70">Toca una categoría para registrar a alguien.</p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => {
            const n = countBy(c.id);
            return (
              <div
                key={c.id}
                className={`group relative flex min-h-[150px] flex-col overflow-hidden rounded-2xl border-2 ${c.border} bg-night-800 bg-gradient-to-br ${c.gradient} p-4 transition hover:brightness-125 active:scale-[0.98]`}
              >
                {/* Toda la tarjeta agrega una persona de esta categoría */}
                <Link to={`/app/people/new?category=${c.id}`} className="absolute inset-0 z-0" aria-label={`Agregar persona de ${c.label}`} />
                <div className="pointer-events-none relative flex items-start justify-between">
                  <div className={`grid h-12 w-12 place-items-center rounded-xl ${c.bg} ${c.text}`}>
                    <CategoryIcon category={c.id} className="h-6 w-6" />
                  </div>
                  <span className={`grid h-9 w-9 place-items-center rounded-full ${c.bg} ${c.text} ring-1 ring-current/30 transition group-hover:scale-110`}>
                    <Plus className="h-5 w-5" />
                  </span>
                </div>
                <p className="pointer-events-none relative mt-3 font-display text-xl font-bold">{c.label}</p>
                <p className={`pointer-events-none relative text-sm font-semibold ${c.text}`}>+ Agregar persona</p>
                <Link
                  to={`/app/c/${c.id}`}
                  className="relative z-10 mt-auto inline-flex w-fit items-center gap-1 pt-3 text-xs text-violet-100/70 underline-offset-2 hover:text-white hover:underline"
                >
                  Ver {n} {n === 1 ? 'registrada' : 'registradas'} <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Total + distribución */}
      <section className="card relative overflow-hidden p-5 animate-fade-up">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="relative flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-violet-200/70">Personas registradas</p>
            <p className="font-display text-5xl font-bold leading-none tracking-tight">{total}</p>
          </div>
          <Link to="/app/people/new" className="btn-primary px-4">
            <UserPlus className="h-5 w-5" /> <span className="hidden sm:inline">Registrar</span>
          </Link>
        </div>
        <div className="relative mt-5 flex h-2.5 overflow-hidden rounded-full bg-white/10">
          {total > 0 &&
            CATEGORIES.map((c) => (
              <div key={c.id} style={{ width: `${(countBy(c.id) / total) * 100}%`, background: c.hex }} className="transition-all duration-500" />
            ))}
        </div>
        <div className="relative mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-violet-100/70">
          {CATEGORIES.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${c.dot}`} /> {c.label} <b className="text-white">{countBy(c.id)}</b>
            </span>
          ))}
        </div>
      </section>

      <div className="grid gap-7 lg:grid-cols-2">
        {/* Misiones */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Misiones del día</h2>
            <Link to="/app/missions" className="text-sm text-violet-300 hover:text-violet-200">
              Ver todas
            </Link>
          </div>
          <Link to="/app/missions" className="card card-hover block p-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 text-violet-100/80">
                <Target className="h-4 w-4 text-violet-300" /> Progreso
              </span>
              <span className="font-semibold">{doneMissions.size}/3</span>
            </div>
            <ProgressBar value={doneMissions.size} max={3} />
            <ul className="mt-4 space-y-2.5">
              {MISSIONS.map((m) => {
                const done = doneMissions.has(m.id);
                return (
                  <li key={m.id} className="flex items-center gap-3">
                    <div className={`grid h-9 w-9 place-items-center rounded-xl ${done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-violet-300/70'}`}>
                      <MissionIcon mission={m.id} className="h-4 w-4" />
                    </div>
                    <span className={`flex-1 text-sm ${done ? 'text-white' : 'text-violet-100/70'}`}>{m.name}</span>
                    <span className={`text-xs font-semibold ${done ? 'text-emerald-300' : 'text-violet-300/50'}`}>{done ? 'Completada' : 'Pendiente'}</span>
                  </li>
                );
              })}
            </ul>
          </Link>
        </section>

        {/* Logros */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Logros obtenidos</h2>
            <Link to="/app/achievements" className="text-sm text-violet-300 hover:text-violet-200">
              Ver todos
            </Link>
          </div>
          <Link to="/app/achievements" className="card card-hover block p-4">
            {unlocked.length === 0 ? (
              <div className="flex items-center gap-3 text-sm text-violet-100/70">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5">
                  <Lock className="h-5 w-5 text-violet-300/60" />
                </div>
                Registra a tu primera persona para desbloquear tu primer logro.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {unlocked.map((a) => (
                  <span key={a.id} className={`chip py-1.5 ${a.secret ? 'border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-100' : ''}`}>
                    <AchievementIcon icon={a.icon} className="h-3.5 w-3.5" /> {a.name}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-violet-300/60">
              <Sparkles className="h-3.5 w-3.5" /> Algunos logros son secretos…
            </p>
          </Link>
        </section>
      </div>

      {/* Últimas personas */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Últimas personas</h2>
          {total > 0 && (
            <Link to="/app/people" className="text-sm text-violet-300 hover:text-violet-200">
              Ver todas
            </Link>
          )}
        </div>
        {total === 0 ? (
          <EmptyState
            icon={<UserPlus className="h-7 w-7" />}
            title="Aún no registras a nadie"
            text="Cuando conozcas a alguien, regístralo en segundos. Las respuestas las puedes completar después."
            action={
              <Link to="/app/people/new" className="btn-primary">
                <Plus className="h-5 w-5" /> Registrar persona
              </Link>
            }
          />
        ) : (
          <div className="grid gap-2 lg:grid-cols-2">
            {contacts.slice(0, 4).map((c) => (
              <ContactCard key={c.id} contact={c} answers={answerCount(c.id)} />
            ))}
          </div>
        )}
      </section>

      {/* Networking XP — Coming soon (solo visual) */}
      <section className="card flex items-center gap-4 border-dashed p-4 opacity-80">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/20 text-violet-200">
          <Zap className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="font-display font-semibold">Networking XP</p>
          <p className="text-sm text-violet-200/60">Coming Soon</p>
        </div>
        <Award className="h-5 w-5 text-violet-300/40" />
      </section>
    </div>
  );
}
