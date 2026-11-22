import { CheckCircle2, Circle, RotateCcw, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MissionIcon } from '../components/icons';
import { PageHeader, ProgressBar } from '../components/ui';
import { MISSIONS, type MissionDef } from '../data/missions';
import { useParticipantData } from '../hooks/useParticipantData';
import { useActiveParticipant } from '../hooks/useSession';
import { completeMission, uncompleteMission } from '../services/missions';
import type { Contact, MissionProgress } from '../types';
import { formatDateTime } from '../utils/format';

export function MissionsPage() {
  const participant = useActiveParticipant()!;
  const { missions, contacts } = useParticipantData(participant);
  const done = missions.length;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Misiones del día" subtitle="Tres retos para salir de tu zona de confort." />

      <div className="card mb-5 p-4 animate-fade-up">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-violet-100/80">Progreso</span>
          <span className="font-semibold">{done}/3 completadas</span>
        </div>
        <ProgressBar value={done} max={3} />
        {done === 3 && <p className="mt-3 text-sm text-emerald-300">✦ ¡Completaste todas las misiones!</p>}
      </div>

      <div className="space-y-3">
        {MISSIONS.map((m) => (
          <MissionCard
            key={m.id}
            mission={m}
            progress={missions.find((p) => p.missionId === m.id)}
            contacts={contacts}
            participantId={participant.id}
          />
        ))}
      </div>
    </div>
  );
}

function MissionCard({ mission, progress, contacts, participantId }: { mission: MissionDef; progress?: MissionProgress; contacts: Contact[]; participantId: string }) {
  const [picking, setPicking] = useState(false);
  const [contactId, setContactId] = useState('');
  const completed = !!progress;
  const linked = progress?.contactId ? contacts.find((c) => c.id === progress.contactId) : undefined;

  return (
    <article className={`card overflow-hidden p-5 transition ${completed ? 'border-emerald-400/30 bg-emerald-500/[0.06]' : ''} animate-fade-up`}>
      <div className="flex items-start gap-4">
        <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${completed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-violet-500/15 text-violet-300'}`}>
          <MissionIcon mission={mission.id} className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-widest text-violet-300/60">MISIÓN {mission.number}</p>
          <h2 className="font-display text-lg font-semibold">{mission.name}</h2>
          <p className="mt-1 text-sm text-violet-100/70">{mission.description}</p>
        </div>
        {completed ? <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-300" /> : <Circle className="h-6 w-6 shrink-0 text-violet-300/30" />}
      </div>

      {completed ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3 text-sm">
          <div className="text-emerald-200/80">
            Completada · {formatDateTime(progress!.completedAt)}
            {linked && (
              <Link to={`/app/people/${linked.id}`} className="mt-1 flex items-center gap-1.5 text-violet-200 hover:underline">
                <UserRound className="h-3.5 w-3.5" /> con {linked.name}
              </Link>
            )}
          </div>
          <button onClick={() => uncompleteMission(participantId, mission.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-violet-300/60 hover:bg-white/5">
            <RotateCcw className="h-3.5 w-3.5" /> Marcar pendiente
          </button>
        </div>
      ) : picking ? (
        <div className="mt-4 space-y-3 border-t border-white/5 pt-4">
          <label className="label" htmlFor={`m-${mission.id}`}>
            ¿Con quién? (opcional)
          </label>
          <select id={`m-${mission.id}`} className="input" value={contactId} onChange={(e) => setContactId(e.target.value)}>
            <option value="">Sin asociar a una persona</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button className="btn-primary flex-1" onClick={() => completeMission(participantId, mission.id, contactId || undefined)}>
              <CheckCircle2 className="h-5 w-5" /> Confirmar
            </button>
            <button className="btn-secondary" onClick={() => setPicking(false)}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button className="btn-secondary mt-4 w-full" onClick={() => setPicking(true)}>
          Marcar como completada
        </button>
      )}
    </article>
  );
}
