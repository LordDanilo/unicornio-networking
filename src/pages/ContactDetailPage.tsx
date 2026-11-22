import { Building2, CalendarDays, Check, Linkedin, MessageSquarePlus, NotebookPen, Pencil, Send, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Avatar, CategoryBadge, PageHeader } from '../components/ui';
import { topicLabel } from '../data/questions';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { deleteAnswer, updateAnswer } from '../services/answers';
import { addNoteEntry, deleteContact, deleteNoteEntry } from '../services/contacts';
import type { Answer } from '../types';
import { formatDate, formatDateTime } from '../utils/format';

export function ContactDetailPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const participant = useActiveParticipant()!;
  const state = useDb();
  const contact = state.contacts.find((c) => c.id === id);
  const [note, setNote] = useState('');

  if (!contact || contact.participantId !== participant.id) return <Navigate to="/app/people" replace />;

  const answers = state.answers
    .filter((a) => a.contactId === contact.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const isNew = params.get('new') === '1';

  const remove = () => {
    if (window.confirm(`¿Eliminar a ${contact.name} y todas sus respuestas? Esta acción no se puede deshacer.`)) {
      deleteContact(contact.id);
      navigate('/app/people', { replace: true });
    }
  };

  const submitNote = () => {
    addNoteEntry(contact.id, note);
    setNote('');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title=""
        back
        action={
          <div className="flex gap-2">
            <Link to={`/app/people/${contact.id}/edit`} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-violet-100 hover:bg-white/10" aria-label="Editar">
              <Pencil className="h-4 w-4" />
            </Link>
            <button onClick={remove} className="grid h-10 w-10 place-items-center rounded-xl border border-rose-400/20 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20" aria-label="Eliminar">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        }
      />

      {isNew && (
        <div className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 animate-fade-up">
          ✓ ¡Registrado! Puedes agregar preguntas ahora o más tarde.
        </div>
      )}

      {/* Ficha */}
      <section className="card p-5 animate-fade-up">
        <div className="flex items-center gap-4">
          <Avatar name={contact.name} category={contact.category} size="lg" />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold leading-tight">{contact.name}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <CategoryBadge category={contact.category} size="md" />
              {contact.specialty && <span className="text-sm text-violet-100/80">{contact.specialty}</span>}
            </div>
          </div>
        </div>

        <dl className="mt-5 space-y-2.5 text-sm">
          {contact.company && (
            <div className="flex items-center gap-2.5 text-violet-100/80">
              <Building2 className="h-4 w-4 text-violet-300/70" /> {contact.company}
            </div>
          )}
          {contact.linkedin && (
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-violet-300 hover:text-violet-200">
              <Linkedin className="h-4 w-4" /> <span className="truncate">{contact.linkedin.replace(/^https?:\/\/(www\.)?/, '')}</span>
            </a>
          )}
          <div className="flex items-center gap-2.5 text-violet-200/60">
            <CalendarDays className="h-4 w-4 text-violet-300/70" /> Registrado el {formatDate(contact.createdAt)}
          </div>
        </dl>

        {contact.technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {contact.technologies.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Conversación */}
      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Conversación</h2>
          <span className="text-sm text-violet-300/60">{answers.length} respuestas</span>
        </div>
        <Link to={`/app/people/${contact.id}/ask`} className="btn-primary mb-3 w-full">
          <MessageSquarePlus className="h-5 w-5" /> Add Question
        </Link>
        {answers.length === 0 ? (
          <p className="card px-4 py-6 text-center text-sm text-violet-200/60">
            Elige una pregunta del banco y anota lo que {contact.name.split(' ')[0]} te comparta.
          </p>
        ) : (
          <div className="space-y-3">
            {answers.map((a) => (
              <AnswerCard key={a.id} answer={a} />
            ))}
          </div>
        )}
      </section>

      {/* Notas */}
      <section className="mt-7">
        <h2 className="section-title mb-3">Notas personales</h2>
        {contact.notes && (
          <div className="card mb-3 whitespace-pre-wrap p-4 text-sm text-violet-100/85">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-violet-300/60">Nota general</p>
            {contact.notes}
          </div>
        )}
        <div className="space-y-2">
          {contact.noteEntries.map((n) => (
            <div key={n.id} className="card flex gap-3 p-3.5">
              <NotebookPen className="mt-0.5 h-4 w-4 shrink-0 text-violet-300/60" />
              <div className="min-w-0 flex-1">
                <p className="whitespace-pre-wrap text-sm text-violet-100/90">{n.text}</p>
                <p className="mt-1 text-xs text-violet-300/50">{formatDateTime(n.createdAt)}</p>
              </div>
              <button onClick={() => deleteNoteEntry(contact.id, n.id)} className="self-start rounded-lg p-1.5 text-violet-300/50 hover:bg-white/5 hover:text-rose-200" aria-label="Eliminar nota">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            className="input"
            placeholder="Agregar una nota…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitNote()}
          />
          <button onClick={submitNote} disabled={!note.trim()} className="btn-secondary shrink-0 px-4" aria-label="Guardar nota">
            <Send className="h-5 w-5" />
          </button>
        </div>
      </section>
    </div>
  );
}

function AnswerCard({ answer }: { answer: Answer }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(answer.answer);

  return (
    <article className="card relative overflow-hidden p-4">
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-violet-400 to-fuchsia-500" />
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="chip">{topicLabel(answer.topic)}</span>
        <time className="text-xs text-violet-300/50">{formatDateTime(answer.createdAt)}</time>
      </div>
      <h3 className="font-display font-semibold leading-snug text-violet-100">{answer.question}</h3>
      {editing ? (
        <div className="mt-2">
          <textarea className="input min-h-[90px]" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
          <div className="mt-2 flex gap-2">
            <button
              className="btn-primary min-h-[40px] flex-1"
              disabled={!text.trim()}
              onClick={() => {
                updateAnswer(answer.id, text);
                setEditing(false);
              }}
            >
              <Check className="h-4 w-4" /> Guardar
            </button>
            <button className="btn-secondary min-h-[40px]" onClick={() => (setText(answer.answer), setEditing(false))}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-white/90">{answer.answer}</p>
          <div className="mt-3 flex gap-1">
            <button onClick={() => setEditing(true)} className="rounded-lg px-2 py-1 text-xs text-violet-300/70 hover:bg-white/5">
              Editar
            </button>
            <button
              onClick={() => window.confirm('¿Eliminar esta respuesta?') && deleteAnswer(answer.id)}
              className="rounded-lg px-2 py-1 text-xs text-violet-300/70 hover:bg-white/5 hover:text-rose-200"
            >
              Eliminar
            </button>
          </div>
        </>
      )}
    </article>
  );
}
