import { ArrowLeft, KeyRound, LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LogoMark } from '../../components/Logo';
import { Starfield } from '../../components/Starfield';
import { useIsAdmin } from '../../hooks/useSession';
import { isAdminPasswordConfigured, loginAdmin } from '../../services/session';

export function AdminLoginPage() {
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  if (isAdmin) return <Navigate to="/admin" replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (loginAdmin(password)) navigate('/admin', { replace: true });
    else {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <Starfield count={30} />
      <div className="w-full max-w-sm animate-fade-up">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-violet-300/70 hover:text-violet-200">
          <ArrowLeft className="h-4 w-4" /> Volver a la app
        </Link>
        <div className="card p-6">
          <LogoMark className="h-12 w-12" />
          <h1 className="mt-5 font-display text-2xl font-bold">Admin Access</h1>
          <p className="mt-1 text-sm text-violet-200/65">Panel de organizadores de Unicornio Networking.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-pass" className="label">
                Contraseña de administrador
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-300/50" />
                <input
                  id="admin-pass"
                  type="password"
                  className={`input pl-11 ${error ? 'border-rose-400/60' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(false);
                  }}
                  autoFocus
                  autoComplete="current-password"
                />
              </div>
              {error && <p className="mt-2 text-sm text-rose-300">Contraseña incorrecta. Inténtalo de nuevo.</p>}
            </div>
            <button type="submit" className="btn-primary w-full" disabled={!password}>
              <LogIn className="h-5 w-5" /> Entrar
            </button>
          </form>
        </div>
        <p className="mt-4 text-center text-[11px] leading-relaxed text-violet-300/40">
          Alpha: la validación ocurre en el navegador y solo sirve para pruebas locales.
          {!isAdminPasswordConfigured() && ' VITE_ADMIN_PASSWORD no está configurada; se usa la contraseña de desarrollo por defecto (ver README).'}
        </p>
      </div>
    </div>
  );
}
