/**
 * Sesiones locales.
 *  - Participante: id interno activo en localStorage (se recuerda entre visitas).
 *  - Administrador: flag en sessionStorage (se pierde al cerrar la pestaña).
 *
 * IMPORTANTE: la validación del admin ocurre en el frontend. Sirve para pruebas
 * locales de la Alpha y NO constituye seguridad real de producción.
 */
const ACTIVE_PARTICIPANT_KEY = 'unicornio-networking:active-participant';
const ADMIN_SESSION_KEY = 'unicornio-networking:admin-session';
const DEFAULT_DEV_PASSWORD = 'unicornio-admin';

type Listener = () => void;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach((l) => l());

export function subscribeSession(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function safeGet(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

// ---- Participante -------------------------------------------------------
export function getActiveParticipantId(): string | null {
  return safeGet(localStorage, ACTIVE_PARTICIPANT_KEY);
}

export function setActiveParticipantId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_PARTICIPANT_KEY, id);
    else localStorage.removeItem(ACTIVE_PARTICIPANT_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

// ---- Administrador ------------------------------------------------------
export function isAdminPasswordConfigured(): boolean {
  return !!import.meta.env.VITE_ADMIN_PASSWORD;
}

function adminPassword(): string {
  return import.meta.env.VITE_ADMIN_PASSWORD || DEFAULT_DEV_PASSWORD;
}

export function isAdminSession(): boolean {
  return safeGet(sessionStorage, ADMIN_SESSION_KEY) === 'granted';
}

export function loginAdmin(password: string): boolean {
  if (password !== adminPassword()) return false;
  try {
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'granted');
  } catch {
    return false;
  }
  emit();
  return true;
}

export function logoutAdmin(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === ACTIVE_PARTICIPANT_KEY) emit();
  });
}
