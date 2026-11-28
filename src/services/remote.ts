/**
 * Base de datos compartida (Supabase, vía su API REST — sin dependencias extra).
 *
 * - Cada celular guarda todo en localStorage (funciona sin internet) y además sube una
 *   "foto" (snapshot) de cada participante de ese dispositivo a la tabla participant_snapshots.
 * - El panel de admin y la página de Resultados leen todas las fotos y las combinan
 *   con los datos locales, así ven a TODOS los participantes del evento.
 * - La revelación de rankings vive en la tabla event_settings y los celulares la consultan cada poco.
 *
 * Si VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY no están definidas, todo sigue siendo solo local.
 * Esquema SQL: supabase/schema.sql
 */
import type { Answer, Contact, Database, ID, MissionProgress, Participant, UnlockedAchievement } from '../types';
import * as db from './db';

const BASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/+$/, '');
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export const remoteEnabled = !!(BASE_URL && ANON_KEY);

export interface ParticipantSnapshot {
  participant: Participant;
  contacts: Contact[];
  answers: Answer[];
  missions: MissionProgress[];
  achievements: UnlockedAchievement[];
}

interface SnapshotRow {
  participant_id: string;
  name: string;
  data: ParticipantSnapshot;
  updated_at: string;
}

async function rest(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${BASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${ANON_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text().catch(() => '')}`);
  return res;
}

export function buildSnapshot(state: Database, participantId: ID): ParticipantSnapshot | undefined {
  const participant = state.participants.find((p) => p.id === participantId);
  if (!participant) return undefined;
  const mine = <T extends { participantId: ID }>(list: T[]) => list.filter((x) => x.participantId === participantId);
  return {
    participant,
    contacts: mine(state.contacts),
    answers: mine(state.answers),
    missions: mine(state.missions),
    achievements: mine(state.achievements),
  };
}

// ---------------------------------------------------------------------------
// Estado de sincronización (para mostrarlo en la UI)
// ---------------------------------------------------------------------------
export type SyncStatus = 'disabled' | 'pending' | 'syncing' | 'synced' | 'error';
interface SyncState {
  status: SyncStatus;
  lastSyncedAt?: string;
}
let syncState: SyncState = { status: remoteEnabled ? 'pending' : 'disabled' };
const syncListeners = new Set<() => void>();
function setSync(next: Partial<SyncState>) {
  syncState = { ...syncState, ...next };
  syncListeners.forEach((l) => l());
}
export const getSyncState = () => syncState;
export function subscribeSync(listener: () => void) {
  syncListeners.add(listener);
  return () => syncListeners.delete(listener);
}

// ---------------------------------------------------------------------------
// Subida de datos (cada celular)
// ---------------------------------------------------------------------------
const lastPushed = new Map<ID, string>();
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let pushing = false;

async function pushChangedSnapshots(): Promise<void> {
  if (!remoteEnabled || pushing) return;
  const state = db.getSnapshot();
  const rows: SnapshotRow[] = [];
  const serialized = new Map<ID, string>();
  for (const p of state.participants) {
    if (p.isDemo) continue; // los datos demo nunca salen del navegador
    const snap = buildSnapshot(state, p.id)!;
    const json = JSON.stringify(snap);
    if (lastPushed.get(p.id) === json) continue;
    serialized.set(p.id, json);
    rows.push({ participant_id: p.id, name: p.name, data: snap, updated_at: new Date().toISOString() });
  }
  if (rows.length === 0) {
    if (syncState.status !== 'synced') setSync({ status: 'synced' });
    return;
  }
  pushing = true;
  setSync({ status: 'syncing' });
  try {
    await rest('participant_snapshots?on_conflict=participant_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(rows),
    });
    serialized.forEach((json, id) => lastPushed.set(id, json));
    setSync({ status: 'synced', lastSyncedAt: new Date().toISOString() });
  } catch (err) {
    console.warn('[remote] No se pudo sincronizar', err);
    setSync({ status: 'error' });
  } finally {
    pushing = false;
  }
}

function schedulePush(delay = 1200) {
  if (!remoteEnabled) return;
  if (syncState.status !== 'syncing') setSync({ status: 'pending' });
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => void pushChangedSnapshots(), delay);
}

// ---------------------------------------------------------------------------
// Configuración del evento (revelación de rankings)
// ---------------------------------------------------------------------------
let settingsWriteInFlight = false;

async function pullSettings(): Promise<void> {
  if (!remoteEnabled || settingsWriteInFlight) return;
  try {
    const res = await rest('event_settings?id=eq.1&select=rankings_revealed,revealed_at');
    const [row] = (await res.json()) as { rankings_revealed: boolean; revealed_at: string | null }[];
    if (!row || settingsWriteInFlight) return;
    const local = db.getSnapshot().settings;
    if (local.rankingsRevealed !== row.rankings_revealed) {
      db.update((s) => ({
        ...s,
        settings: { ...s.settings, rankingsRevealed: row.rankings_revealed, revealedAt: row.revealed_at ?? undefined },
      }));
    }
  } catch (err) {
    console.warn('[remote] No se pudo leer la configuración', err);
  }
}

/** Guarda la revelación de rankings en la nube (el admin). */
export async function pushRankingsRevealed(revealed: boolean, revealedAt?: string): Promise<boolean> {
  if (!remoteEnabled) return true;
  settingsWriteInFlight = true;
  try {
    await rest('event_settings?id=eq.1', {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ rankings_revealed: revealed, revealed_at: revealedAt ?? null }),
    });
    return true;
  } catch (err) {
    console.warn('[remote] No se pudo guardar la revelación', err);
    return false;
  } finally {
    settingsWriteInFlight = false;
  }
}

let started = false;
/** Arranca la sincronización en segundo plano (una vez, desde main.tsx). */
export function startRemoteSync(): void {
  if (!remoteEnabled || started) return;
  started = true;
  db.subscribe(() => schedulePush());
  window.addEventListener('online', () => {
    schedulePush(0);
    void pullSettings();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      schedulePush(0);
      void pullSettings();
    }
  });
  // Reintento periódico y consulta de la revelación de rankings.
  setInterval(() => {
    if (syncState.status === 'error' || syncState.status === 'pending') schedulePush(0);
    void pullSettings();
  }, 20000);
  schedulePush(0);
  void pullSettings();
}

// ---------------------------------------------------------------------------
// Lectura de todos los participantes (admin / resultados)
// ---------------------------------------------------------------------------
interface RemoteState {
  snapshots: ParticipantSnapshot[];
  loadedAt?: string;
  loading: boolean;
  error?: string;
}
let remoteState: RemoteState = { snapshots: [], loading: false };
const remoteListeners = new Set<() => void>();
function setRemote(next: Partial<RemoteState>) {
  remoteState = { ...remoteState, ...next };
  remoteListeners.forEach((l) => l());
}
export const getRemoteState = () => remoteState;
export function subscribeRemote(listener: () => void) {
  remoteListeners.add(listener);
  return () => remoteListeners.delete(listener);
}

export async function refreshRemote(): Promise<void> {
  if (!remoteEnabled || remoteState.loading) return;
  setRemote({ loading: true });
  try {
    const res = await rest('participant_snapshots?select=participant_id,name,data,updated_at&order=updated_at.desc');
    const rows = (await res.json()) as SnapshotRow[];
    setRemote({ snapshots: rows.map((r) => r.data).filter((d) => d?.participant?.id), loadedAt: new Date().toISOString(), loading: false, error: undefined });
  } catch (err) {
    setRemote({ loading: false, error: err instanceof Error ? err.message : String(err) });
  }
}

/** Borra TODOS los datos compartidos (para limpiar pruebas antes del evento). */
export async function deleteAllRemoteData(): Promise<void> {
  if (!remoteEnabled) return;
  await rest('participant_snapshots?participant_id=not.is.null', { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  await pushRankingsRevealed(false);
  lastPushed.clear();
  setRemote({ snapshots: [] });
}

/**
 * Combina los datos locales con las fotos de la nube.
 * Si un participante existe en ambos lados, gana el local (es el más reciente en este dispositivo).
 */
export function mergeWithSnapshots(local: Database, snapshots: ParticipantSnapshot[]): Database {
  const localIds = new Set(local.participants.map((p) => p.id));
  const extra = snapshots.filter((s) => !localIds.has(s.participant.id));
  if (extra.length === 0) return local;
  return {
    ...local,
    participants: [...local.participants, ...extra.map((s) => s.participant)],
    contacts: [...local.contacts, ...extra.flatMap((s) => s.contacts ?? [])],
    answers: [...local.answers, ...extra.flatMap((s) => s.answers ?? [])],
    missions: [...local.missions, ...extra.flatMap((s) => s.missions ?? [])],
    achievements: [...local.achievements, ...extra.flatMap((s) => s.achievements ?? [])],
  };
}
