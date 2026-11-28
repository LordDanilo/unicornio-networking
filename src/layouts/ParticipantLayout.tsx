import { Home, LogOut, Plus, Target, Trophy, Users, Award } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Starfield } from '../components/Starfield';
import { SyncIndicator } from '../components/SyncIndicator';
import { Avatar, CountBadge } from '../components/ui';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { unseenAchievementIds } from '../services/achievements';
import { endParticipantSession } from '../services/participants';

const NAV = [
  { to: '/app', label: 'Inicio', icon: Home, end: true },
  { to: '/app/people', label: 'Personas', icon: Users, end: false },
  { to: '/app/missions', label: 'Misiones', icon: Target, end: false },
  { to: '/app/achievements', label: 'Logros', icon: Award, end: false },
];

export function ParticipantLayout() {
  const participant = useActiveParticipant();
  const state = useDb();
  const { settings } = state;
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!participant) return <Navigate to="/" replace />;

  const switchParticipant = () => {
    if (window.confirm('¿Cerrar la sesión local? Tus datos quedan guardados en este dispositivo y podrás retomarlos.')) {
      endParticipantSession();
      navigate('/');
    }
  };

  const nav = settings.rankingsRevealed ? [...NAV, { to: '/app/results', label: 'Resultados', icon: Trophy, end: false }] : NAV;
  // Burbuja roja: logros desbloqueados que aún no se han visto.
  const newAchievements = unseenAchievementIds(state, participant.id).length;
  const badgeFor = (to: string) => (to === '/app/achievements' ? newAchievements : 0);

  return (
    <div className="min-h-screen md:flex">
      <Starfield />

      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/5 bg-night-900/50 p-5 backdrop-blur md:flex">
        <Link to="/app">
          <Logo />
        </Link>
        <Link to="/app/people/new" className="btn-primary mt-8 w-full">
          <Plus className="h-5 w-5" /> Registrar persona
        </Link>
        <nav className="mt-6 flex flex-col gap-1">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-violet-500/20 text-white' : 'text-violet-200/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5" /> <span className="flex-1">{label}</span>
              {badgeFor(to) > 0 && <CountBadge count={badgeFor(to)} />}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <div className="card flex items-center gap-3 p-3">
            <Avatar name={participant.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{participant.name}</p>
              <SyncIndicator />
              <button onClick={switchParticipant} className="text-xs text-violet-300/70 hover:text-violet-200">
                Cambiar participante
              </button>
            </div>
          </div>
          <Footer />
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Header móvil */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-night-950/80 px-4 py-3 backdrop-blur-md md:hidden">
          <Link to="/app">
            <Logo />
          </Link>
          <div className="relative">
            <button onClick={() => setMenuOpen((o) => !o)} aria-label="Menú de participante" className="rounded-2xl">
              <Avatar name={participant.name} size="sm" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 z-20 mt-2 w-56 animate-fade-up rounded-2xl border border-white/10 bg-night-800 p-2 shadow-xl">
                  <p className="px-3 py-2 text-xs text-violet-200/60">
                    Sesión de <span className="font-semibold text-white">{participant.name}</span>
                  </p>
                  <div className="px-3 pb-2">
                    <SyncIndicator />
                  </div>
                  <button onClick={switchParticipant} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-violet-100 hover:bg-white/5">
                    <LogOut className="h-4 w-4" /> Cambiar participante
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-8 pt-5 md:px-8 md:pb-12 md:pt-8">
          <Outlet />
        </main>

        <div className="px-4 pb-28 md:hidden">
          <Footer />
        </div>
      </div>

      {/* Navegación inferior móvil */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night-900/90 backdrop-blur-lg md:hidden">
        <div className="relative mx-auto grid max-w-md grid-cols-5 items-end px-2 pt-1.5">
          {NAV.slice(0, 2).map((item) => (
            <BottomItem key={item.to} {...item} badge={badgeFor(item.to)} />
          ))}
          <div className="flex justify-center">
            <Link
              to="/app/people/new"
              aria-label="Registrar persona"
              className="-mt-7 mb-1 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-900/60 ring-4 ring-night-950 transition active:scale-95"
            >
              <Plus className="h-7 w-7" />
            </Link>
          </div>
          {NAV.slice(2).map((item) => (
            <BottomItem key={item.to} {...item} badge={badgeFor(item.to)} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function BottomItem({ to, label, icon: Icon, end, badge }: (typeof NAV)[number] & { badge: number }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] font-medium transition ${isActive ? 'text-white' : 'text-violet-300/55'}`
      }
    >
      {({ isActive }) => (
        <>
          <span className="relative">
            <Icon className={`h-6 w-6 ${isActive ? 'text-violet-300' : ''}`} />
            {badge > 0 && <CountBadge count={badge} className="absolute -right-2.5 -top-1.5" />}
          </span>
          {label}
        </>
      )}
    </NavLink>
  );
}

export function Footer() {
  return (
    <footer className="text-center text-[11px] leading-relaxed text-violet-300/40 md:text-left">
      <p>Powered by Unicornio Recursivo & UnicornioCademy</p>
      <Link to="/admin/login" className="mt-1 inline-block text-violet-300/40 underline-offset-2 hover:text-violet-200 hover:underline">
        Admin Access
      </Link>
    </footer>
  );
}
