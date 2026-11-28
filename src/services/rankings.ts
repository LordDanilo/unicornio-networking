import type { Database, ID, Participant, ParticipantStats } from '../types';
import { nowIso } from '../utils/id';
import * as db from './db';
import { pushRankingsRevealed } from './remote';
import { computeStats } from './stats';

export interface LeaderboardDef {
  id: string;
  name: string;
  description: string;
  unit: string;
  metric: (s: ParticipantStats) => number;
}

/** Rankings secretos. Independientes de cualquier sistema XP. */
export const LEADERBOARDS: LeaderboardDef[] = [
  { id: 'social-explorer', name: 'The Social Explorer', description: 'Mayor cantidad de personas registradas.', unit: 'personas', metric: (s) => s.totalContacts },
  { id: 'qa-hunter', name: 'QA Hunter', description: 'Mayor cantidad de personas de QA.', unit: 'QA', metric: (s) => s.byCategory.QA },
  { id: 'dev-collector', name: 'Dev Collector', description: 'Mayor cantidad de personas de DEV.', unit: 'DEV', metric: (s) => s.byCategory.DEV },
  { id: 'cyber-hunter', name: 'Cyber Hunter', description: 'Mayor cantidad de personas de Seguridad.', unit: 'Seguridad', metric: (s) => s.byCategory.SECURITY },
  { id: 'storyteller', name: 'The Storyteller', description: 'Mayor cantidad de respuestas registradas.', unit: 'respuestas', metric: (s) => s.totalAnswers },
  { id: 'curious-one', name: 'The Curious One', description: 'Mayor cantidad de personas con al menos una respuesta.', unit: 'personas', metric: (s) => s.contactsWithAnswers },
  { id: 'multiverse-master', name: 'The Multiverse Master', description: 'Mayor diversidad de categorías.', unit: 'categorías', metric: (s) => s.categoriesCovered },
];

export interface RankingEntry {
  participant: Participant;
  score: number;
  /** Posición estilo competición: empates comparten posición (1, 1, 3...). */
  rank: number;
  tied: boolean;
}

export interface LeaderboardResult {
  def: LeaderboardDef;
  entries: RankingEntry[];
}

export function computeLeaderboards(state: Database): LeaderboardResult[] {
  const statsById = new Map<ID, ParticipantStats>();
  state.participants.forEach((p) => statsById.set(p.id, computeStats(state, p.id)));

  return LEADERBOARDS.map((def) => {
    const scored = state.participants
      .map((participant) => ({ participant, score: def.metric(statsById.get(participant.id)!) }))
      .filter((e) => e.score > 0)
      .sort((a, b) => b.score - a.score || a.participant.name.localeCompare(b.participant.name));

    const counts = new Map<number, number>();
    scored.forEach((e) => counts.set(e.score, (counts.get(e.score) ?? 0) + 1));

    let rank = 0;
    let prev: number | null = null;
    const entries = scored.map((e, i) => {
      if (e.score !== prev) {
        rank = i + 1;
        prev = e.score;
      }
      return { ...e, rank, tied: (counts.get(e.score) ?? 0) > 1 };
    });
    return { def, entries };
  });
}

/** Cambia la revelación localmente y en la base compartida. Devuelve false si la nube falló. */
export async function setRankingsRevealed(revealed: boolean): Promise<boolean> {
  const revealedAt = revealed ? nowIso() : undefined;
  db.update((s) => ({
    ...s,
    settings: { ...s.settings, rankingsRevealed: revealed, revealedAt },
  }));
  return pushRankingsRevealed(revealed, revealedAt);
}
