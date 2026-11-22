import { useMemo } from 'react';
import { computeStats } from '../services/stats';
import type { Answer, Contact, MissionProgress, Participant, ParticipantStats, UnlockedAchievement } from '../types';
import { useDb } from './useDb';

export interface ParticipantData {
  contacts: Contact[];
  answers: Answer[];
  missions: MissionProgress[];
  achievements: UnlockedAchievement[];
  stats: ParticipantStats;
}

/** Todos los registros que pertenecen a un participante, ya filtrados. */
export function useParticipantData(participant: Participant): ParticipantData {
  const state = useDb();
  return useMemo(() => {
    const id = participant.id;
    return {
      contacts: state.contacts
        .filter((c) => c.participantId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      answers: state.answers.filter((a) => a.participantId === id),
      missions: state.missions.filter((m) => m.participantId === id),
      achievements: state.achievements.filter((a) => a.participantId === id),
      stats: computeStats(state, id),
    };
  }, [state, participant.id]);
}
