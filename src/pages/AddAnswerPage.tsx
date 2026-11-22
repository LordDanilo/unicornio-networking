import { PenLine, Plus, Save } from 'lucide-react';
import { useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Avatar, CategoryBadge, PageHeader } from '../components/ui';
import { CUSTOM_TOPIC } from '../data/questions';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { addAnswer } from '../services/answers';
import { firstName } from '../utils/format';

/** Pregunta personalizada + respuesta. */
export function AddAnswerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const participant = useActiveParticipant()!;
  const state = useDb();
  const contact = state.contacts.find((c) => c.id === id);
  const questionRef = useRef<HTMLInputElement>(null);

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [savedCount, setSavedCount] = useState(0);

  if (!contact || contact.participantId !== participant.id) return <Navigate to="/app/people" replace />;

  const canSave = question.trim().length > 0 && answer.trim().length > 0;
  const total = state.answers.filter((a) => a.contactId === contact.id).length;

  const save = (another: boolean) => {
    if (!canSave) return;
    addAnswer(participant.id, contact.id, { question, answer, topic: CUSTOM_TOPIC });
    if (another) {
      setQuestion('');
      setAnswer('');
      setSavedCount((n) => n + 1);
      questionRef.current?.focus();
    } else {
      navigate(`/app/people/${contact.id}`, { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Hacer pregunta" back={`/app/people/${contact.id}`} />

      {/* Con quién estás hablando */}
      <div className="card mb-5 flex items-center gap-3 p-3 animate-fade-up">
        <Avatar name={contact.name} category={contact.category} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-semibold">{contact.name}</p>
          <CategoryBadge category={contact.category} />
        </div>
        <span className="text-xs text-violet-200/60">{total} respuestas</span>
      </div>

      {savedCount > 0 && (
        <div key={savedCount} className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 animate-fade-up">
          ✓ Respuesta guardada. Escribe la siguiente pregunta.
        </div>
      )}

      <section className="space-y-5 animate-fade-up">
        <div>
          <label htmlFor="question" className="label">
            Tu pregunta
          </label>
          <div className="relative">
            <PenLine className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-300/50" />
            <input
              ref={questionRef}
              id="question"
              className="input pl-11"
              placeholder={`¿Qué quieres preguntarle a ${firstName(contact.name)}?`}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        <div>
          <label htmlFor="answer" className="label">
            ¿Qué te respondió?
          </label>
          <textarea
            id="answer"
            className="input min-h-[130px] resize-y"
            placeholder="Anota lo más importante de su respuesta…"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </div>
      </section>

      <div className="sticky bottom-24 z-10 mt-5 space-y-2 md:static">
        <button onClick={() => save(false)} disabled={!canSave} className="btn-primary w-full text-base">
          <Save className="h-5 w-5" /> Guardar respuesta
        </button>
        <button onClick={() => save(true)} disabled={!canSave} className="btn-secondary w-full bg-night-900/90">
          <Plus className="h-5 w-5" /> Guardar y hacer otra pregunta
        </button>
      </div>
    </div>
  );
}
