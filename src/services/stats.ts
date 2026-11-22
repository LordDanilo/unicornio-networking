/**
 * Cálculos derivados (funciones puras sobre la base de datos).
 * Reglas para contar "información real":
 *  - Los contactos eliminados ya no existen en la base, por lo que no cuentan.
 *  - Los duplicados del mismo participante (mismo nombre normalizado + categoría) cuentan una vez.
 *  - Las respuestas vacías no cuentan; respuestas idénticas a la misma persona cuentan una vez.
 */
import { CATEGORY_IDS, isCategoryId } from '../data/categories';
import type { Answer, CategoryId, Contact, Database, ID, ParticipantStats } from '../types';
import { normalize } from '../utils/format';

/** Identidad de un contacto: su código del roster, o nombre + categoría si no tiene código. */
export function contactKey(c: Pick<Contact, 'name' | 'category' | 'code'>): string {
  return c.code ? `code:${c.code}` : `${normalize(c.name)}|${c.category}`;
}

/** Contactos del participante (ignora registros antiguos de categorías que ya no existen). */
export function contactsOf(db: Database, participantId: ID): Contact[] {
  return db.contacts.filter((c) => c.participantId === participantId && isCategoryId(c.category));
}

export function answersOf(db: Database, participantId: ID): Answer[] {
  return db.answers.filter((a) => a.participantId === participantId);
}

/** Contactos sin duplicados (se conserva el registro más antiguo). */
export function uniqueContacts(db: Database, participantId: ID): Contact[] {
  const sorted = [...contactsOf(db, participantId)].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const seen = new Set<string>();
  return sorted.filter((c) => {
    const k = contactKey(c);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Respuestas válidas: no vacías, de contactos existentes y sin repetir. */
export function validAnswers(db: Database, participantId: ID): { answer: Answer; contactKey: string }[] {
  const keyById = new Map<ID, string>();
  contactsOf(db, participantId).forEach((c) => keyById.set(c.id, contactKey(c)));
  const seen = new Set<string>();
  const result: { answer: Answer; contactKey: string }[] = [];
  for (const a of answersOf(db, participantId)) {
    const ck = keyById.get(a.contactId);
    if (!ck || !a.answer.trim()) continue;
    const k = `${ck}|${normalize(a.question)}|${normalize(a.answer)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    result.push({ answer: a, contactKey: ck });
  }
  return result;
}

export function emptyByCategory(): Record<CategoryId, number> {
  return { QA: 0, DEV: 0, SECURITY: 0 };
}

export function computeStats(db: Database, participantId: ID): ParticipantStats {
  const contacts = uniqueContacts(db, participantId);
  const byCategory = emptyByCategory();
  contacts.forEach((c) => (byCategory[c.category] += 1));
  const answers = validAnswers(db, participantId);
  const withAnswers = new Set(answers.map((a) => a.contactKey));
  return {
    participantId,
    totalContacts: contacts.length,
    byCategory,
    totalAnswers: answers.length,
    contactsWithAnswers: withAnswers.size,
    categoriesCovered: CATEGORY_IDS.filter((c) => byCategory[c] > 0).length,
    missionsCompleted: db.missions.filter((m) => m.participantId === participantId).length,
    achievementsUnlocked: db.achievements.filter((a) => a.participantId === participantId).length,
  };
}

export interface GlobalStats {
  participants: number;
  contacts: number;
  answers: number;
  byCategory: Record<CategoryId, number>;
  missionsCompleted: number;
  achievementsUnlocked: number;
}

export function computeGlobalStats(db: Database): GlobalStats {
  const byCategory = emptyByCategory();
  let contacts = 0;
  let answers = 0;
  let missionsCompleted = 0;
  let achievementsUnlocked = 0;
  for (const p of db.participants) {
    const s = computeStats(db, p.id);
    contacts += s.totalContacts;
    answers += s.totalAnswers;
    missionsCompleted += s.missionsCompleted;
    achievementsUnlocked += s.achievementsUnlocked;
    CATEGORY_IDS.forEach((c) => (byCategory[c] += s.byCategory[c]));
  }
  return { participants: db.participants.length, contacts, answers, byCategory, missionsCompleted, achievementsUnlocked };
}
