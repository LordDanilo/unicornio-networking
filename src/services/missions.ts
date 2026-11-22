import type { ID, MissionId } from '../types';
import { nowIso } from '../utils/id';
import { evaluateAchievements } from './achievements';
import * as db from './db';

export function completeMission(participantId: ID, missionId: MissionId, contactId?: ID): void {
  db.update((s) => ({
    ...s,
    missions: [
      ...s.missions.filter((m) => !(m.participantId === participantId && m.missionId === missionId)),
      { participantId, missionId, completedAt: nowIso(), contactId },
    ],
  }));
  evaluateAchievements(participantId);
}

export function uncompleteMission(participantId: ID, missionId: MissionId): void {
  db.update((s) => ({
    ...s,
    missions: s.missions.filter((m) => !(m.participantId === participantId && m.missionId === missionId)),
  }));
}
