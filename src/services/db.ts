/**
 * Capa de almacenamiento centralizada.
 *
 * Es el ÚNICO módulo que toca localStorage para los datos del evento.
 * Para migrar a Supabase, reemplazar `readFromStorage` / `writeToStorage`
 * (o este módulo completo) manteniendo la misma API: getSnapshot, subscribe, update, reset.
 */
import type { Database } from '../types';

const STORAGE_KEY = 'unicornio-networking:db:v1';
const SCHEMA_VERSION = 1;

export function createEmptyDatabase(): Database {
  return {
    version: SCHEMA_VERSION,
    participants: [],
    contacts: [],
    answers: [],
    missions: [],
    achievements: [],
    settings: { eventName: 'Unicornio Networking', rankingsRevealed: false },
  };
}

function readFromStorage(): Database {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyDatabase();
    const parsed = JSON.parse(raw) as Partial<Database>;
    const empty = createEmptyDatabase();
    return {
      ...empty,
      ...parsed,
      settings: { ...empty.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return createEmptyDatabase();
  }
}

function writeToStorage(db: Database): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('[db] No se pudo guardar en localStorage', err);
  }
}

let state: Database = readFromStorage();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function getSnapshot(): Database {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Aplica una mutación inmutable, persiste y notifica. */
export function update(mutator: (db: Database) => Database): Database {
  state = mutator(state);
  writeToStorage(state);
  emit();
  return state;
}

export function reset(): void {
  state = createEmptyDatabase();
  writeToStorage(state);
  emit();
}

// Sincroniza entre pestañas del MISMO navegador (p. ej. admin y participante abiertos a la vez).
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = readFromStorage();
      emit();
    }
  });
}
