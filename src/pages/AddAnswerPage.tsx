import { Check, PenLine, Save } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui';
import { CUSTOM_TOPIC, QUESTION_BANK } from '../data/questions';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { addAnswer } from '../services/answers';
import { firstName } from '../utils/format';

export function AddAnswerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const participant = useActiveParticipant()!;
  const state = useDb();
  const contact = state.contacts.find((c) => c.id === id);

  // Por defecto: pregunta personalizada.
  const [topic, setTopic] = useState(CUSTOM_TOPIC);
  const [question, setQuestion] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const [answer, setAnswer] = useState('');

  if (!contact || contact.participantId !== participant.id) return <Navigate to="/app/people" replace />;

  const isCustom = topic === CUSTOM_TOPIC;
  const finalQuestion = isCustom ? custom.trim() : question;
  const canSave = !!finalQuestion && answer.trim().length > 0;
  const asked = new Set(state.answers.filter((a) => a.contactId === contact.id).map((a) => a.question));

  const save = () => {
    if (!canSave || !finalQuestion) return;
    addAnswer(participant.id, contact.id, { question: finalQuestion, answer, topic });
    navigate(`/app/people/${contact.id}`, { replace: true });
  };

  const currentTopic = QUESTION_BANK.find((t) => t.id === topic);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Add Question" subtitle={`Conversación con ${firstName(contact.name)}`} back />

      {/* Paso 1: elegir pregunta */}
      <section className="animate-fade-up">
        <p className="label">1. Elige una pregunta</p>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0">
          {[{ id: CUSTOM_TOPIC, label: 'Personalizada', emoji: '✍️', questions: [] }, ...QUESTION_BANK].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTopic(t.id);
                setQuestion(null);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                topic === t.id ? 'border-violet-400 bg-violet-500/25 text-white' : 'border-white/10 bg-white/5 text-violet-200/70'
              }`}
            >
              <span className="mr-1">{t.emoji}</span> {t.label}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2">
          {isCustom ? (
            <div className="relative">
              <PenLine className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-violet-300/50" />
              <input className="input pl-11" placeholder="Escribe tu propia pregunta" value={custom} onChange={(e) => setCustom(e.target.value)} autoFocus />
            </div>
          ) : (
            currentTopic?.questions.map((q) => {
              const selected = question === q;
              return (
                <button
                  key={q}
                  onClick={() => setQuestion(q)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-[15px] transition ${
                    selected ? 'border-violet-400 bg-violet-500/20 text-white' : 'border-white/10 bg-white/[0.03] text-violet-100/85 hover:bg-white/5'
                  }`}
                >
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${selected ? 'border-violet-300 bg-violet-500' : 'border-white/25'}`}>
                    {selected && <Check className="h-3 w-3" />}
                  </span>
                  <span className="flex-1">{q}</span>
                  {asked.has(q) && <span className="chip shrink-0 text-[10px]">ya preguntada</span>}
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Paso 2: respuesta */}
      <section className="mt-6 animate-fade-up">
        <label htmlFor="answer" className="label">
          2. ¿Qué te respondió?
        </label>
        {finalQuestion && <p className="mb-2 text-sm italic text-violet-200/70">“{finalQuestion}”</p>}
        <textarea
          id="answer"
          className="input min-h-[130px] resize-y"
          placeholder="Anota lo más importante de su respuesta…"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
      </section>

      <div className="sticky bottom-24 z-10 mt-5 md:static">
        <button onClick={save} disabled={!canSave} className="btn-primary w-full text-base">
          <Save className="h-5 w-5" /> Guardar respuesta
        </button>
        {!canSave && <p className="mt-2 text-center text-xs text-violet-200/50">Elige o escribe una pregunta y anota la respuesta.</p>}
      </div>
    </div>
  );
}
