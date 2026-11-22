import { ArrowRight, Hash, MessageSquarePlus, SearchX, UserCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CategoryIcon } from '../components/icons';
import { PageHeader } from '../components/ui';
import { getCategory } from '../data/categories';
import { findByCode } from '../data/roster';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { addContactByCode, findContactByCode } from '../services/contacts';

/** Registro por código: el nombre y el área salen del roster del evento. */
export function RegisterPage() {
  const navigate = useNavigate();
  const participant = useActiveParticipant()!;
  useDb(); // re-render si cambian los contactos
  const [code, setCode] = useState('');

  const entry = findByCode(code);
  const already = entry ? findContactByCode(participant.id, entry.code) : undefined;
  const meta = entry ? getCategory(entry.category) : undefined;
  const typed = code.trim().length > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!entry) return;
    if (already) {
      navigate(`/app/people/${already.id}/ask`);
      return;
    }
    const created = addContactByCode(participant.id, code);
    if (created) navigate(`/app/people/${created.id}/ask`, { replace: true });
  };

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Registrar persona" subtitle="Pídele su código y escríbelo aquí." back />

      <form onSubmit={submit} className="animate-fade-up">
        <label htmlFor="code" className="label">
          Código de la persona
        </label>
        <div className="relative">
          <Hash className="pointer-events-none absolute left-4 top-1/2 h-7 w-7 -translate-y-1/2 text-violet-300/60" />
          <input
            id="code"
            className="input py-5 pl-14 text-center font-display text-4xl font-bold tracking-[0.3em]"
            inputMode="numeric"
            autoComplete="off"
            placeholder="00"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
          />
        </div>

        {/* Resultado de la búsqueda */}
        <div className="mt-5 min-h-[140px]">
          {entry && meta ? (
            <div className={`card animate-pop-in border-2 ${meta.border} bg-gradient-to-br ${meta.gradient} p-5`}>
              <div className="flex items-center gap-4">
                <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl ${meta.bg} ${meta.text}`}>
                  <CategoryIcon category={entry.category} className="h-8 w-8" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-widest text-violet-200/60">Código {entry.code}</p>
                  <p className="truncate font-display text-3xl font-bold leading-tight">{entry.name}</p>
                  <p className={`font-semibold ${meta.text}`}>{entry.specialty ?? meta.label}</p>
                </div>
              </div>
              {already && (
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm text-violet-100/80">
                  <UserCheck className="h-4 w-4 shrink-0 text-emerald-300" /> Ya está en tu diario. Puedes seguir haciéndole preguntas.
                </p>
              )}
            </div>
          ) : typed ? (
            <div className="card flex items-center gap-3 p-4 text-sm text-violet-100/75">
              <SearchX className="h-6 w-6 shrink-0 text-rose-300" />
              No hay nadie con ese código. Revísalo con la persona.
            </div>
          ) : (
            <p className="px-1 text-center text-sm text-violet-200/50">Al escribir el código aparecerán su nombre y su área.</p>
          )}
        </div>

        <button type="submit" disabled={!entry} className="btn-primary mt-2 min-h-[56px] w-full text-lg">
          {already ? (
            <>
              <MessageSquarePlus className="h-5 w-5" /> Hacer preguntas
            </>
          ) : (
            <>
              Registrar y hacer preguntas <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
        {already && (
          <Link to={`/app/people/${already.id}`} className="btn-ghost mt-2 w-full">
            Ver su ficha
          </Link>
        )}
      </form>
    </div>
  );
}
