import type { MissionId } from '../types';

export interface MissionDef {
  id: MissionId;
  number: string;
  name: string;
  description: string;
}

/** Exactamente tres misiones para la Alpha. Los iconos se resuelven en components/MissionIcon. */
export const MISSIONS: MissionDef[] = [
  {
    id: 'beyond-your-stack',
    number: '01',
    name: 'Beyond Your Stack',
    description: 'Habla con alguien de una tecnología que nunca hayas utilizado.',
  },
  {
    id: 'indie-spirit',
    number: '02',
    name: 'Indie Spirit',
    description: 'Encuentra a alguien que tenga un proyecto propio.',
  },
  {
    id: 'lost-in-translation',
    number: '03',
    name: 'Lost in Translation?',
    description: 'Conversa con alguien que domine o pueda hablar fluidamente en inglés.',
  },
];
