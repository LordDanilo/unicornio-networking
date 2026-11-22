import { useSyncExternalStore } from 'react';
import * as db from '../services/db';
import type { Database } from '../types';

/** Suscripción reactiva al almacenamiento central. */
export function useDb(): Database {
  return useSyncExternalStore(db.subscribe, db.getSnapshot, db.getSnapshot);
}
