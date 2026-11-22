import type { ID, Participant } from '../types';
import { createId, nowIso } from '../utils/id';
import * as db from './db';
import { setActiveParticipantId } from './session';

/** Crea un participante nuevo (siempre con id único, aunque el nombre se repita) y lo activa. */
export function startParticipant(name: string): Participant {
  const participant: Participant = { id: createId(), name: name.trim(), createdAt: nowIso() };
  db.update((s) => ({ ...s, participants: [...s.participants, participant] }));
  setActiveParticipantId(participant.id);
  return participant;
}

/** Retoma la sesión de un participante existente en este dispositivo. */
export function resumeParticipant(id: ID): void {
  setActiveParticipantId(id);
}

export function endParticipantSession(): void {
  setActiveParticipantId(null);
}

export function renameParticipant(id: ID, name: string): void {
  db.update((s) => ({
    ...s,
    participants: s.participants.map((p) => (p.id === id ? { ...p, name: name.trim() } : p)),
  }));
}

export function getParticipant(id: ID | null): Participant | undefined {
  if (!id) return undefined;
  return db.getSnapshot().participants.find((p) => p.id === id);
}
