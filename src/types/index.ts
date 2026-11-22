export type CategoryId = 'QA' | 'DEV' | 'SECURITY';

export type ID = string;

export interface Participant {
  id: ID;
  name: string;
  createdAt: string;
  /** Marca los registros creados por el generador de datos demo. */
  isDemo?: boolean;
  /** Logros que el participante ya vio (para la burbuja de "nuevos"). */
  seenAchievementIds?: string[];
}

export interface NoteEntry {
  id: ID;
  text: string;
  createdAt: string;
}

export interface Contact {
  id: ID;
  participantId: ID;
  /** Código del roster del evento (si se registró por código). */
  code?: string;
  name: string;
  category: CategoryId;
  specialty?: string;
  company?: string;
  technologies: string[];
  linkedin?: string;
  notes?: string;
  noteEntries: NoteEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  id: ID;
  participantId: ID;
  contactId: ID;
  question: string;
  answer: string;
  /** Tema de la pregunta del banco, o 'CUSTOM'. */
  topic: string;
  createdAt: string;
}

export type MissionId = 'beyond-your-stack' | 'indie-spirit' | 'lost-in-translation';

export interface MissionProgress {
  participantId: ID;
  missionId: MissionId;
  completedAt: string;
  contactId?: ID;
}

export interface UnlockedAchievement {
  participantId: ID;
  achievementId: string;
  unlockedAt: string;
}

export interface EventSettings {
  eventName: string;
  rankingsRevealed: boolean;
  revealedAt?: string;
}

/** Estado completo persistido. Cada array equivale a una "tabla" de una futura base de datos (Supabase). */
export interface Database {
  version: number;
  participants: Participant[];
  contacts: Contact[];
  answers: Answer[];
  missions: MissionProgress[];
  achievements: UnlockedAchievement[];
  settings: EventSettings;
}

/** Métricas derivadas de un participante (base de logros, rankings y estadísticas). */
export interface ParticipantStats {
  participantId: ID;
  totalContacts: number;
  byCategory: Record<CategoryId, number>;
  totalAnswers: number;
  contactsWithAnswers: number;
  categoriesCovered: number;
  missionsCompleted: number;
  achievementsUnlocked: number;
}
