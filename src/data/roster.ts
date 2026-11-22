import type { CategoryId } from '../types';

export interface RosterEntry {
  /** Código que la persona comparte durante el evento. */
  code: string;
  name: string;
  category: CategoryId;
  specialty?: string;
}

/**
 * Personas conocidas del evento. Al registrar, el participante solo escribe el código
 * y el nombre y el área se completan desde aquí.
 * Para agregar personas: añadir objetos a esta lista (código único).
 */
export const ROSTER: RosterEntry[] = [
  { code: '01', name: 'Asuri', category: 'QA' },
  { code: '02', name: 'Danilo', category: 'DEV' },
  { code: '03', name: 'Jinx', category: 'SECURITY' },
  { code: '04', name: 'Dariel', category: 'QA' },
];

/** Normaliza el código: sin espacios y con al menos 2 dígitos ("1" → "01"). */
export function normalizeCode(raw: string): string {
  const v = raw.trim().toUpperCase();
  return /^\d$/.test(v) ? v.padStart(2, '0') : v;
}

export function findByCode(raw: string): RosterEntry | undefined {
  const code = normalizeCode(raw);
  if (!code) return undefined;
  return ROSTER.find((r) => normalizeCode(r.code) === code);
}
