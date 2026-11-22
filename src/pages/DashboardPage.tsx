import { Award, ChevronRight, Hash, Lock, Plus, Sparkles, Target, Trophy, UserPlus, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContactCard } from '../components/ContactCard';
import { AchievementIcon, CategoryIcon, MissionIcon } from '../components/icons';
import { CountBadge, EmptyState, ProgressBar } from '../components/ui';
import { unseenAchievementIds } from '../services/achievements';
import { ACHIEVEMENTS } from '../data/achievements';
import { CATEGORIES } from '../data/categories';
import { MISSIONS } from '../data/missions';
import { useDb } from '../hooks/useDb';
import { useParticipantData } from '../hooks/useParticipantData';
import { useActiveParticipant } from '../hooks/useSession';
import { firstName } from '../utils/format';

export function DashboardPage() {
  const participant = useActiveParticipant()!;
  const state = useDb();
  const { settings } = state;
  const { contacts, answers, missions, achievements, stats } = useParticipantData(participant);
  const newCount = unseenAchievementIds(state, participant.id).length;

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

      {/* Acción principal */}
      <Link
        to="/app/people/new"
        className="group relative block overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-violet-700 p-6 shadow-2xl shadow-violet-900/50 transition active:scale-[0.98] animate-fade-up"
      >
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-10 left-10 h-32 w-32 rounded-full bg-fuchsia-300/20 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30 transition group-hover:scale-105">
            <UserPlus className="h-8 w-8 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-bold leading-tight text-white">Registrar persona</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-white/85">
              <Hash className="h-4 w-4" /> Solo necesitas su código
            </p>
          </div>
          <ChevronRight className="h-7 w-7 shrink-0 text-white/80 transition group-hover:translate-x-1" />
        </div>
      </Link>

      {/* Conteo por categoría */}
      <section className="animate-fade-up">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="section-title">Tus registros</h2>
          <p className="text-sm text-violet-200/70">
            Total <b className="font-display text-lg text-white">{contacts.length}</b>
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/app/c/${c.id}`} className={`card card-hover flex flex-col items-center bg-gradient-to-br ${c.gradient} px-2 py-4 text-center`}>
              <div className={`grid h-10 w-10 place-items-center rounded-xl ${c.bg} ${c.text}`}>
                <CategoryIcon category={c.id} className="h-5 w-5" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold leading-none">{stats.byCategory[c.id]}</p>
              <p className={`mt-1 text-xs font-semibold ${c.text}`}>{c.label}</p>
            </Link>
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
            <h2 className="flex items-center gap-2 section-title">
              Logros obtenidos {newCount > 0 && <CountBadge count={newCount} />}
            </h2>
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
          {contacts.length > 0 && (
            <Link to="/app/people" className="text-sm text-violet-300 hover:text-violet-200">
              Ver todas
            </Link>
          )}
        </div>
        {contacts.length === 0 ? (
          <EmptyState
            icon={<UserPlus className="h-7 w-7" />}
            title="Aún no registras a nadie"
            text="Cuando conozcas a alguien, pídele su código y regístralo en segundos."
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
