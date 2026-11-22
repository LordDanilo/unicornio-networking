import type { ParticipantStats } from '../types';

export type AchievementGroup = 'PRIMEROS PASOS' | 'EXPLORACIÓN' | 'CONVERSACIÓN' | 'SECRETO';

export type AchievementIcon =
  | 'Sparkles'
  | 'Users'
  | 'Bug'
  | 'Code2'
  | 'ShieldCheck'
  | 'Globe2'
  | 'Orbit'
  | 'MessageCircle'
  | 'MessagesSquare'
  | 'BookOpen'
  | 'Scale'
  | 'Crown';

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  group: AchievementGroup;
  icon: AchievementIcon;
  /** Los logros secretos no se listan hasta que se desbloquean. */
  secret: boolean;
  /** Condición de desbloqueo evaluada sobre métricas reales (sin duplicados). */
  check: (s: ParticipantStats) => boolean;
}

/**
 * Para añadir un logro: agregar un objeto a esta lista. Nada más.
 * Los logros son independientes de cualquier sistema de XP.
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  // PRIMEROS PASOS
  {
    id: 'first-contact',
    name: 'First Contact',
    description: 'Registraste a tu primera persona.',
    group: 'PRIMEROS PASOS',
    icon: 'Sparkles',
    secret: false,
    check: (s) => s.totalContacts >= 1,
  },
  {
    id: 'social-butterfly',
    name: 'Social Butterfly',
    description: 'Registraste a cinco personas.',
    group: 'PRIMEROS PASOS',
    icon: 'Users',
    secret: false,
    check: (s) => s.totalContacts >= 5,
  },
  // EXPLORACIÓN
  {
    id: 'qa-hunter',
    name: 'QA Hunter',
    description: 'Registraste a cinco personas de QA.',
    group: 'EXPLORACIÓN',
    icon: 'Bug',
    secret: false,
    check: (s) => s.byCategory.QA >= 5,
  },
  {
    id: 'dev-explorer',
    name: 'Dev Explorer',
    description: 'Registraste a cinco personas de DEV.',
    group: 'EXPLORACIÓN',
    icon: 'Code2',
    secret: false,
    check: (s) => s.byCategory.DEV >= 5,
  },
  {
    id: 'cyber-hunter',
    name: 'Cyber Hunter',
    description: 'Registraste a cinco personas de Seguridad.',
    group: 'EXPLORACIÓN',
    icon: 'ShieldCheck',
    secret: false,
    check: (s) => s.byCategory.SECURITY >= 5,
  },
  {
    id: 'beyond-borders',
    name: 'Beyond Borders',
    description: 'Registraste a cinco personas de Otro.',
    group: 'EXPLORACIÓN',
    icon: 'Globe2',
    secret: false,
    check: (s) => s.byCategory.OTHER >= 5,
  },
  {
    id: 'multiverse',
    name: 'Multiverse',
    description: 'Registraste al menos una persona de cada categoría.',
    group: 'EXPLORACIÓN',
    icon: 'Orbit',
    secret: false,
    check: (s) => s.categoriesCovered >= 4,
  },
  // CONVERSACIÓN
  {
    id: 'curious-mind',
    name: 'Curious Mind',
    description: 'Registraste tu primera respuesta.',
    group: 'CONVERSACIÓN',
    icon: 'MessageCircle',
    secret: false,
    check: (s) => s.totalAnswers >= 1,
  },
  {
    id: 'deep-talk',
    name: 'Deep Talk',
    description: 'Documentaste diez respuestas.',
    group: 'CONVERSACIÓN',
    icon: 'MessagesSquare',
    secret: false,
    check: (s) => s.totalAnswers >= 10,
  },
  {
    id: 'story-collector',
    name: 'Story Collector',
    description: 'Registraste respuestas de diez personas diferentes.',
    group: 'CONVERSACIÓN',
    icon: 'BookOpen',
    secret: false,
    check: (s) => s.contactsWithAnswers >= 10,
  },
  // SECRETOS
  {
    id: 'perfect-balance',
    name: 'Perfect Balance',
    description: 'Registraste cinco personas de cada categoría. Equilibrio absoluto.',
    group: 'SECRETO',
    icon: 'Scale',
    secret: true,
    check: (s) =>
      s.byCategory.QA >= 5 && s.byCategory.DEV >= 5 && s.byCategory.SECURITY >= 5 && s.byCategory.OTHER >= 5,
  },
  {
    id: 'the-unicorn',
    name: 'The Unicorn',
    description: 'Completaste todos los objetivos básicos del evento. Eres legendario.',
    group: 'SECRETO',
    icon: 'Crown',
    secret: true,
    // Objetivos básicos: 3 misiones, 5+ personas, todas las categorías y al menos 1 respuesta.
    check: (s) => s.missionsCompleted >= 3 && s.totalContacts >= 5 && s.categoriesCovered >= 4 && s.totalAnswers >= 1,
  },
];

export function getAchievement(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
