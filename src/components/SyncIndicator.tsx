import { Cloud, CloudOff, Loader2 } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { getSyncState, subscribeSync } from '../services/remote';

/** Estado de la sincronización con la base compartida (no se muestra si no está configurada). */
export function SyncIndicator() {
  const { status } = useSyncExternalStore(subscribeSync, getSyncState, getSyncState);
  if (status === 'disabled') return null;
  if (status === 'synced')
    return (
      <span className="inline-flex items-center gap-1 text-xs text-emerald-300/80">
        <Cloud className="h-3.5 w-3.5" /> Guardado en la nube
      </span>
    );
  if (status === 'error')
    return (
      <span className="inline-flex items-center gap-1 text-xs text-amber-300/90">
        <CloudOff className="h-3.5 w-3.5" /> Sin conexión · se enviará después
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-xs text-violet-200/60">
      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando…
    </span>
  );
}
