import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { getRemoteState, mergeWithSnapshots, refreshRemote, remoteEnabled, subscribeRemote } from '../services/remote';
import type { Database } from '../types';
import { useDb } from './useDb';

/**
 * Datos de TODO el evento: locales + los que subieron los demás celulares (Supabase).
 * Se refresca solo cada `refreshMs` mientras la pantalla está abierta.
 */
export function useEventData(refreshMs = 15000) {
  const local = useDb();
  const remote = useSyncExternalStore(subscribeRemote, getRemoteState, getRemoteState);

  useEffect(() => {
    if (!remoteEnabled) return;
    void refreshRemote();
    const t = setInterval(() => void refreshRemote(), refreshMs);
    return () => clearInterval(t);
  }, [refreshMs]);

  const data: Database = useMemo(() => mergeWithSnapshots(local, remote.snapshots), [local, remote.snapshots]);

  return {
    data,
    remoteEnabled,
    loading: remote.loading,
    loadedAt: remote.loadedAt,
    error: remote.error,
    refresh: () => void refreshRemote(),
  };
}
