import { ACHIEVEMENTS, type AchievementDef } from '../data/achievements';
import type { Database, ID } from '../types';
import { nowIso } from '../utils/id';
import * as db from './db';
import { computeStats } from './stats';

type UnlockListener = (participantId: ID, achievements: AchievementDef[]) => void;
const unlockListeners = new Set<UnlockListener>();

export function onAchievementUnlocked(listener: UnlockListener): () => void {
  unlockListeners.add(listener);
  return () => unlockListeners.delete(listener);
}

/** Devuelve los logros que el participante cumple y aún no tiene (sin guardar). */
export function pendingUnlocks(state: Database, participantId: ID): AchievementDef[] {
  const owned = new Set(
    state.achievements.filter((a) => a.participantId === participantId).map((a) => a.achievementId),
  );
  // Se evalúa en orden: así "The Unicorn" puede ver los logros recién obtenidos si en el futuro dependiera de ellos.
  const stats = computeStats(state, participantId);
  return ACHIEVEMENTS.filter((a) => !owned.has(a.id) && a.check(stats));
}

/**
 * Evalúa y guarda nuevos logros. Los logros son permanentes:
 * no se pierden aunque después se elimine un contacto.
 */
export function evaluateAchievements(participantId: ID, options: { silent?: boolean } = {}): AchievementDef[] {
  const newly = pendingUnlocks(db.getSnapshot(), participantId);
  if (newly.length === 0) return [];
  const unlockedAt = nowIso();
  db.update((s) => ({
    ...s,
    achievements: [
      ...s.achievements,
      ...newly.map((a) => ({ participantId, achievementId: a.id, unlockedAt })),
    ],
  }));
  if (!options.silent) unlockListeners.forEach((l) => l(participantId, newly));
  return newly;
}

export function unlockedFor(state: Database, participantId: ID) {
  return state.achievements.filter((a) => a.participantId === participantId);
}
