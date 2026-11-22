import { findByCode, normalizeCode } from '../data/roster';
import type { Contact, ID } from '../types';
import { createId, nowIso } from '../utils/id';
import { evaluateAchievements } from './achievements';
import * as db from './db';

/**
 * Registra a una persona del roster por su código.
 * Devuelve undefined si el código no existe.
 */
export function addContactByCode(participantId: ID, rawCode: string): Contact | undefined {
  const entry = findByCode(rawCode);
  if (!entry) return undefined;
  const now = nowIso();
  const contact: Contact = {
    id: createId(),
    participantId,
    code: normalizeCode(entry.code),
    name: entry.name,
    category: entry.category,
    specialty: entry.specialty,
    technologies: [],
    noteEntries: [],
    createdAt: now,
    updatedAt: now,
  };
  db.update((s) => ({ ...s, contacts: [...s.contacts, contact] }));
  evaluateAchievements(participantId);
  return contact;
}

/** Contacto ya registrado por este participante con ese código. */
export function findContactByCode(participantId: ID, rawCode: string): Contact | undefined {
  const code = normalizeCode(rawCode);
  if (!code) return undefined;
  return db.getSnapshot().contacts.find((c) => c.participantId === participantId && c.code === code);
}

/** Elimina el contacto y todo lo asociado (respuestas y vínculos de misiones). */
export function deleteContact(id: ID): void {
  db.update((s) => ({
    ...s,
    contacts: s.contacts.filter((c) => c.id !== id),
    answers: s.answers.filter((a) => a.contactId !== id),
    missions: s.missions.map((m) => (m.contactId === id ? { ...m, contactId: undefined } : m)),
  }));
}

export function addNoteEntry(contactId: ID, text: string): void {
  if (!text.trim()) return;
  db.update((s) => ({
    ...s,
    contacts: s.contacts.map((c) =>
      c.id === contactId
        ? { ...c, noteEntries: [...c.noteEntries, { id: createId(), text: text.trim(), createdAt: nowIso() }], updatedAt: nowIso() }
        : c,
    ),
  }));
}

export function deleteNoteEntry(contactId: ID, noteId: ID): void {
  db.update((s) => ({
    ...s,
    contacts: s.contacts.map((c) =>
      c.id === contactId ? { ...c, noteEntries: c.noteEntries.filter((n) => n.id !== noteId) } : c,
    ),
  }));
}
