import {
  Award,
  BarChart3,
  ChevronRight,
  Cloud,
  CloudOff,
  Database as DbIcon,
  Download,
  Eye,
  EyeOff,
  MessageSquareQuote,
  RefreshCw,
  Search,
  Target,
  Trash2,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../../components/icons';
import { LeaderboardCard } from '../../components/LeaderboardCard';
import { Avatar, CategoryBadge } from '../../components/ui';
import { CATEGORIES } from '../../data/categories';
import { useEventData } from '../../hooks/useEventData';
import * as db from '../../services/db';
import { clearDemoData, hasDemoData, seedDemoData } from '../../services/demo';
import { exportAnswers, exportContacts, exportGlobalStats, exportParticipants, exportRankings } from '../../services/export';
import { computeLeaderboards, setRankingsRevealed } from '../../services/rankings';
import { deleteAllRemoteData } from '../../services/remote';
import { computeGlobalStats, computeStats } from '../../services/stats';
import type { Database } from '../../types';
import { formatDateTime, normalize, timeAgo } from '../../utils/format';

type Tab = 'overview' | 'answers' | 'participants' | 'rankings' | 'data';

const TABS: { id: Tab; label: string; icon: typeof Users }[] = [
  { id: 'overview', label: 'Resumen', icon: BarChart3 },
  { id: 'answers', label: 'Respuestas', icon: MessageSquareQuote },
  { id: 'participants', label: 'Participantes', icon: Users },
  { id: 'rankings', label: 'Rankings', icon: Trophy },
  { id: 'data', label: 'Datos', icon: DbIcon },
];

export function AdminDashboardPage() {
  const event = useEventData();
  const state = event.data;
  const [tab, setTab] = useState<Tab>('overview');
  const global = useMemo(() => computeGlobalStats(state), [state]);
  const boards = useMemo(() => computeLeaderboards(state), [state]);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 animate-fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold">Admin Dashboard</h1>
          <SourceLine event={event} />
        </div>
        {event.remoteEnabled && (
          <button onClick={event.refresh} className="btn-secondary min-h-[40px] px-3 text-sm" disabled={event.loading}>
            <RefreshCw className={`h-4 w-4 ${event.loading ? 'animate-spin' : ''}`} /> Actualizar
          </button>
        )}
      </div>

      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              tab === id ? 'border-violet-400 bg-violet-500/25 text-white' : 'border-white/10 bg-white/5 text-violet-200/70 hover:bg-white/10'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6 animate-fade-up">
          <RevealPanel revealed={state.settings.rankingsRevealed} revealedAt={state.settings.revealedAt} />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon={<Users className="h-5 w-5" />} label="Participantes" value={global.participants} />
            <Stat icon={<Users className="h-5 w-5" />} label="Personas registradas" value={global.contacts} />
            <Stat icon={<MessageSquareQuote className="h-5 w-5" />} label="Respuestas" value={global.answers} />
            <Stat icon={<Target className="h-5 w-5" />} label="Misiones completadas" value={global.missionsCompleted} />
            {CATEGORIES.map((c) => (
              <Stat key={c.id} icon={<CategoryIcon category={c.id} className={`h-5 w-5 ${c.text}`} />} label={`Personas ${c.label}`} value={global.byCategory[c.id]} />
            ))}
            <Stat icon={<Award className="h-5 w-5" />} label="Logros desbloqueados" value={global.achievementsUnlocked} />
          </div>
          <p className="text-xs text-violet-200/45">
            Las cifras excluyen contactos eliminados, respuestas vacías y registros duplicados dentro de un mismo participante.
          </p>
        </div>
      )}

      {tab === 'answers' && <AnswersFeed state={state} />}

      {tab === 'participants' && <ParticipantsList state={state} />}

      {tab === 'rankings' && (
        <div className="space-y-5 animate-fade-up">
          <RevealPanel revealed={state.settings.rankingsRevealed} revealedAt={state.settings.revealedAt} />
          <div className="grid gap-4 md:grid-cols-2">
            {boards.map((b) => (
              <LeaderboardCard key={b.def.id} result={b} />
            ))}
          </div>
        </div>
      )}

      {tab === 'data' && <DataPanel state={state} remoteEnabled={event.remoteEnabled} onRemoteCleared={event.refresh} />}
    </div>
  );
}

function SourceLine({ event }: { event: ReturnType<typeof useEventData> }) {
  if (!event.remoteEnabled) {
    return (
      <p className="mt-0.5 flex items-center gap-1.5 text-sm text-amber-200/80">
        <CloudOff className="h-4 w-4" /> Solo datos de este navegador (base compartida no configurada)
      </p>
    );
  }
  if (event.error) {
    return (
      <p className="mt-0.5 flex items-center gap-1.5 text-sm text-rose-300">
        <CloudOff className="h-4 w-4" /> No se pudo leer la base compartida. Revisa la conexión.
      </p>
    );
  }
  return (
    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-violet-200/60">
      <Cloud className="h-4 w-4 text-emerald-300" /> Todos los celulares · se actualiza solo
      {event.loadedAt && ` · ${timeAgo(event.loadedAt)}`}
    </p>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-violet-300/80">{icon}</div>
      <p className="mt-2 font-display text-3xl font-bold leading-none">{value}</p>
      <p className="mt-1 text-xs text-violet-200/60">{label}</p>
    </div>
  );
}

function RevealPanel({ revealed, revealedAt }: { revealed: boolean; revealedAt?: string }) {
  const [error, setError] = useState(false);
  const change = async (next: boolean) => {
    setError(!(await setRankingsRevealed(next)));
  };
  return (
    <div className={`card flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${revealed ? 'border-fuchsia-400/40 bg-fuchsia-500/10' : ''}`}>
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${revealed ? 'bg-fuchsia-500/25 text-fuchsia-200' : 'bg-white/5 text-violet-300/70'}`}>
        {revealed ? <Eye className="h-6 w-6" /> : <EyeOff className="h-6 w-6" />}
      </div>
      <div className="flex-1">
        <p className="font-display font-semibold">{revealed ? 'Rankings visibles para participantes' : 'Rankings ocultos'}</p>
        <p className="text-sm text-violet-200/65">
          {revealed
            ? `Revelados ${revealedAt ? formatDateTime(revealedAt) : ''}. Los participantes ven la sección Resultados.`
            : 'Los participantes no saben qué rankings existen. Revélalos todos a la vez en la premiación.'}
        </p>
        {error && <p className="mt-1 text-sm text-rose-300">No se pudo guardar en la base compartida. Inténtalo de nuevo.</p>}
      </div>
      {revealed ? (
        <button className="btn-secondary" onClick={() => void change(false)}>
          <EyeOff className="h-5 w-5" /> Ocultar de nuevo
        </button>
      ) : (
        <button className="btn-primary" onClick={() => window.confirm('¿Revelar TODOS los rankings a los participantes?') && void change(true)}>
          <Trophy className="h-5 w-5" /> Revelar todos
        </button>
      )}
    </div>
  );
}

/** Todas las preguntas y respuestas del evento, de la más reciente a la más antigua. */
function AnswersFeed({ state }: { state: Database }) {
  const [query, setQuery] = useState('');
  const items = useMemo(() => {
    const participants = new Map(state.participants.map((p) => [p.id, p]));
    const contacts = new Map(state.contacts.map((c) => [c.id, c]));
    const q = normalize(query);
    return state.answers
      .filter((a) => a.answer.trim() && contacts.has(a.contactId))
      .map((a) => ({ a, participant: participants.get(a.participantId), contact: contacts.get(a.contactId)! }))
      .filter(({ a, participant, contact }) => !q || normalize([a.question, a.answer, participant?.name, contact.name].join(' ')).includes(q))
      .sort((x, y) => y.a.createdAt.localeCompare(x.a.createdAt));
  }, [state, query]);

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-300/50" />
        <input className="input pl-11" placeholder="Buscar en preguntas, respuestas o nombres" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <p className="text-sm text-violet-200/60">{items.length} respuestas</p>
      {items.length === 0 ? (
        <p className="card px-4 py-8 text-center text-sm text-violet-200/60">Todavía no hay respuestas.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {items.map(({ a, participant, contact }) => (
            <article key={a.id} className="card relative overflow-hidden p-4">
              <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-violet-400 to-fuchsia-500" />
              <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-violet-200/60">
                <span className="font-semibold text-violet-100">{participant?.name ?? '—'}</span>
                <span>preguntó a</span>
                <span className="font-semibold text-white">{contact.name}</span>
                <CategoryBadge category={contact.category} />
                <time className="ml-auto">{formatDateTime(a.createdAt)}</time>
              </div>
              <h3 className="font-display font-semibold leading-snug text-violet-100">{a.question}</h3>
              <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed text-white/90">{a.answer}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function ParticipantsList({ state }: { state: Database }) {
  const [query, setQuery] = useState('');
  const rows = useMemo(
    () =>
      state.participants
        .map((p) => ({ p, s: computeStats(state, p.id) }))
        .filter(({ p }) => !query || normalize(p.name).includes(normalize(query)))
        .sort((a, b) => b.s.totalContacts - a.s.totalContacts),
    [state, query],
  );

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-300/50" />
        <input className="input pl-11" placeholder="Buscar participante" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {rows.length === 0 ? (
        <p className="card px-4 py-8 text-center text-sm text-violet-200/60">Sin participantes todavía.</p>
      ) : (
        <div className="grid gap-2 lg:grid-cols-2">
          {rows.map(({ p, s }) => (
            <Link key={p.id} to={`/admin/p/${p.id}`} className="card card-hover block p-4">
              <div className="flex items-center gap-3">
                <Avatar name={p.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {p.name} {p.isDemo && <span className="chip ml-1 text-[10px]">demo</span>}
                  </p>
                  <p className="text-xs text-violet-200/55">
                    {s.totalContacts} personas · {s.totalAnswers} respuestas
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-violet-300/50" />
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[11px]">
                {CATEGORIES.map((c) => (
                  <div key={c.id} className={`rounded-lg ${c.bg} py-1.5`}>
                    <p className={`font-bold ${c.text}`}>{s.byCategory[c.id]}</p>
                    <p className="text-violet-200/60">{c.id === 'SECURITY' ? 'SEC' : c.label}</p>
                  </div>
                ))}
                <div className="rounded-lg bg-emerald-500/10 py-1.5">
                  <p className="font-bold text-emerald-300">{s.missionsCompleted}</p>
                  <p className="text-violet-200/60">Misión</p>
                </div>
                <div className="rounded-lg bg-fuchsia-500/10 py-1.5">
                  <p className="font-bold text-fuchsia-300">{s.achievementsUnlocked}</p>
                  <p className="text-violet-200/60">Logros</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function DataPanel({ state, remoteEnabled, onRemoteCleared }: { state: Database; remoteEnabled: boolean; onRemoteCleared: () => void }) {
  const demo = hasDemoData(state);
  const [msg, setMsg] = useState<string | null>(null);

  const exports: { label: string; run: () => void }[] = [
    { label: 'Participantes', run: () => exportParticipants(state) },
    { label: 'Personas registradas', run: () => exportContacts(state) },
    { label: 'Respuestas', run: () => exportAnswers(state) },
    { label: 'Estadísticas generales', run: () => exportGlobalStats(state) },
    { label: 'Rankings', run: () => exportRankings(state) },
  ];

  const clearRemote = async () => {
    const typed = window.prompt('Esto borra de la base compartida los datos de TODOS los celulares. No se puede deshacer.\n\nEscribe BORRAR para confirmar:');
    if (typed !== 'BORRAR') return;
    try {
      await deleteAllRemoteData();
      setMsg('Datos compartidos borrados. (Un celular que siga usando la app volverá a subir sus datos al registrar algo nuevo o recargar.)');
      onRemoteCleared();
    } catch {
      setMsg('No se pudieron borrar los datos compartidos.');
    }
  };

  return (
    <div className="grid gap-5 animate-fade-up lg:grid-cols-2">
      <section className="card p-5">
        <h2 className="section-title">Exportar CSV</h2>
        <p className="mt-1 text-sm text-violet-200/60">
          {remoteEnabled ? 'Descarga los datos de todos los celulares.' : 'Descarga los datos de este navegador.'}
        </p>
        <div className="mt-4 grid gap-2">
          {exports.map((e) => (
            <button key={e.label} onClick={e.run} className="btn-secondary justify-between">
              {e.label} <Download className="h-4 w-4" />
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="section-title">Datos de prueba</h2>
        <p className="mt-1 text-sm text-violet-200/60">
          Los datos demo solo existen en este navegador (nunca se suben a la base compartida). Se marcan como “demo”.
        </p>
        {msg && <p className="mt-3 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{msg}</p>}
        <div className="mt-4 grid gap-2">
          <button
            className="btn-secondary"
            onClick={() => {
              const n = seedDemoData();
              setMsg(`Se crearon ${n} participantes demo.`);
            }}
          >
            <Wand2 className="h-5 w-5" /> Cargar datos demo
          </button>
          <button
            className="btn-secondary"
            disabled={!demo}
            onClick={() => {
              clearDemoData();
              setMsg('Datos demo eliminados.');
            }}
          >
            <Trash2 className="h-5 w-5" /> Limpiar datos demo
          </button>
          <button
            className="btn-danger mt-3"
            onClick={() => {
              if (window.confirm('¿Reiniciar TODOS los datos de ESTE navegador? No borra la base compartida. No se puede deshacer.')) {
                db.reset();
                setMsg('Datos de este navegador reiniciados.');
              }
            }}
          >
            <Trash2 className="h-5 w-5" /> Reiniciar datos de este navegador
          </button>
          {remoteEnabled && (
            <button className="btn-danger" onClick={() => void clearRemote()}>
              <Trash2 className="h-5 w-5" /> Borrar base compartida (todos los celulares)
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
