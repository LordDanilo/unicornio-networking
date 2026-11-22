import { LogOut, ShieldCheck } from 'lucide-react';
import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Starfield } from '../components/Starfield';
import { useIsAdmin } from '../hooks/useSession';
import { logoutAdmin } from '../services/session';

/** Protege las rutas /admin: solo con sesión de admin (independiente del participante activo). */
export function AdminLayout() {
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen">
      <Starfield count={25} />
      <header className="sticky top-0 z-30 border-b border-white/5 bg-night-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8">
          <Link to="/admin" className="flex items-center gap-3">
            <Logo compact />
            <div className="leading-tight">
              <p className="font-display text-[15px] font-bold">Admin</p>
              <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-fuchsia-300/80">
                <ShieldCheck className="h-3 w-3" /> Control room
              </p>
            </div>
          </Link>
          <button
            onClick={() => {
              logoutAdmin();
              navigate('/');
            }}
            className="btn-secondary min-h-[40px] px-3 text-sm"
          >
            <LogOut className="h-4 w-4" /> Salir
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 md:px-8">
        <Outlet />
      </main>
    </div>
  );
}
