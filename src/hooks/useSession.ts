import { useSyncExternalStore } from 'react';
import { getActiveParticipantId, isAdminSession, subscribeSession } from '../services/session';
import type { Participant } from '../types';
import { useDb } from './useDb';

export function useActiveParticipantId(): string | null {
  return useSyncExternalStore(subscribeSession, getActiveParticipantId, getActiveParticipantId);
}

/** Participante activo (undefined si no hay sesión o si su registro ya no existe). */
export function useActiveParticipant(): Participant | undefined {
  const id = useActiveParticipantId();
  const state = useDb();
  return id ? state.participants.find((p) => p.id === id) : undefined;
}

export function useIsAdmin(): boolean {
  return useSyncExternalStore(subscribeSession, isAdminSession, isAdminSession);
}
