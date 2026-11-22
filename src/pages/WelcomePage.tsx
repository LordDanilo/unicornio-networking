import { ArrowRight, Compass, MessageCircleHeart, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LogoMark } from '../components/Logo';
import { Starfield } from '../components/Starfield';
import { Avatar } from '../components/ui';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { Footer } from '../layouts/ParticipantLayout';
import { resumeParticipant, startParticipant } from '../services/participants';
import { firstName } from '../utils/format';

export function WelcomePage() {
  const active = useActiveParticipant();
  const state = useDb();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [greeting, setGreeting] = useState<string | null>(null);

  if (active && !greeting) return <Navigate to="/app" replace />;

  const previous = state.participants.filter((p) => !p.isDemo).slice(-4).reverse();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setGreeting(firstName(trimmed));
    startParticipant(trimmed);
    setTimeout(() => navigate('/app'), 1400);
  };

  return (
    <div className="flex min-h-screen flex-col px-5 pb-8 pt-10">
      <Starfield count={60} />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        {greeting ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center animate-pop-in">
            <LogoMark className="h-20 w-20 animate-glow rounded-[22px]" />
            <h1 className="mt-6 font-display text-3xl font-bold">¡Hola, {greeting}!</h1>
            <p className="mt-2 text-violet-200/80">Tu aventura de networking comienza ahora.</p>
          </div>
        ) : (
          <>
            <div className="animate-fade-up">
              <LogoMark className="h-16 w-16" />
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-violet-300/80">Unicornio Networking · Alpha</p>
              <h1 className="mt-3 font-display text-[40px] font-bold leading-[1.05] tracking-tight">
                Meet people.
                <br />
                <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-violet-200 bg-clip-text text-transparent">Discover ideas.</span>
                <br />
                Build connections.
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-violet-100/70">
                Tu diario personal de networking: registra a quién conoces, guarda lo que te cuentan, completa misiones y descubre logros secretos.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 animate-fade-up [animation-delay:80ms]">
              {[
                { icon: Compass, t: 'Conoce' },
                { icon: MessageCircleHeart, t: 'Conversa' },
                { icon: Sparkles, t: 'Descubre' },
              ].map(({ icon: Icon, t }) => (
                <div key={t} className="card flex flex-col items-center gap-1.5 py-3 text-xs text-violet-100/80">
                  <Icon className="h-5 w-5 text-violet-300" />
                  {t}
                </div>
              ))}
            </div>

            <form onSubmit={submit} className="mt-8 animate-fade-up [animation-delay:160ms]">
              <label htmlFor="name" className="label">
                ¿Cómo te llamas?
              </label>
              <input
                id="name"
                className="input text-lg"
                placeholder="Tu nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="given-name"
                maxLength={60}
              />
              <button type="submit" className="btn-primary mt-4 w-full text-base" disabled={!name.trim()}>
                Start Networking <ArrowRight className="h-5 w-5" />
              </button>
              <p className="mt-3 text-center text-xs text-violet-200/50">Sin cuentas ni contraseñas. Tus datos se guardan en este dispositivo.</p>
            </form>

            {previous.length > 0 && (
              <div className="mt-8 animate-fade-up [animation-delay:220ms]">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-violet-300/60">¿Ya participaste en este dispositivo?</p>
                <div className="space-y-2">
                  {previous.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        resumeParticipant(p.id);
                        navigate('/app');
                      }}
                      className="card card-hover flex w-full items-center gap-3 p-2.5 text-left"
                    >
                      <Avatar name={p.name} size="sm" />
                      <span className="flex-1 truncate text-sm font-medium">Continuar como {p.name}</span>
                      <ArrowRight className="h-4 w-4 text-violet-300/60" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-auto pt-10">
              <Footer />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
