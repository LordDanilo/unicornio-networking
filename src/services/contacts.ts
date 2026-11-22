import type { CategoryId, Contact, ID } from '../types';
import { createId, nowIso } from '../utils/id';
import { evaluateAchievements } from './achievements';
import * as db from './db';
import { contactKey } from './stats';

export interface ContactInput {
  name: string;
  category: CategoryId;
  specialty?: string;
  company?: string;
  technologies?: string[];
  linkedin?: string;
  notes?: string;
}

function clean(input: ContactInput) {
  const opt = (v?: string) => (v && v.trim() ? v.trim() : undefined);
  return {
    name: input.name.trim(),
    category: input.category,
    specialty: opt(input.specialty),
    company: opt(input.company),
    technologies: input.technologies ?? [],
    linkedin: opt(input.linkedin),
    notes: opt(input.notes),
  };
}

export function addContact(participantId: ID, input: ContactInput): Contact {
  const now = nowIso();
  const contact: Contact = { id: createId(), participantId, ...clean(input), noteEntries: [], createdAt: now, updatedAt: now };
  db.update((s) => ({ ...s, contacts: [...s.contacts, contact] }));
  evaluateAchievements(participantId);
  return contact;
}

export function updateContact(id: ID, input: ContactInput): void {
  const existing = getContact(id);
  if (!existing) return;
  db.update((s) => ({
    ...s,
    contacts: s.contacts.map((c) => (c.id === id ? { ...c, ...clean(input), updatedAt: nowIso() } : c)),
  }));
  evaluateAchievements(existing.participantId);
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

export function getContact(id: ID): Contact | undefined {
  return db.getSnapshot().contacts.find((c) => c.id === id);
}

/** Busca un contacto ya registrado por el mismo participante con mismo nombre y categoría. */
export function findDuplicate(participantId: ID, name: string, category: CategoryId, ignoreId?: ID): Contact | undefined {
  const key = contactKey({ name, category });
  return db
    .getSnapshot()
    .contacts.find((c) => c.participantId === participantId && c.id !== ignoreId && contactKey(c) === key);
}
