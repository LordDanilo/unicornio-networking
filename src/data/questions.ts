export interface QuestionTopic {
  id: string;
  label: string;
  emoji: string;
  questions: string[];
}

export const QUESTION_BANK: QuestionTopic[] = [
  {
    id: 'TECHNOLOGY',
    label: 'Technology',
    emoji: '⚡',
    questions: [
      '¿Qué tecnología te gustaría dominar durante los próximos años?',
      '¿Qué tecnología utilizas actualmente?',
      '¿Cuál es la herramienta que más utilizas en tu trabajo?',
      '¿Qué tecnología te gustaría aprender?',
    ],
  },
  {
    id: 'EXPERIENCE',
    label: 'Experience',
    emoji: '🧭',
    questions: [
      '¿Cuál fue el problema técnico más difícil que resolviste?',
      '¿Cuál fue el proyecto más interesante en el que trabajaste?',
      '¿Qué aprendiste de tu mayor error profesional?',
    ],
  },
  {
    id: 'PERSONAL',
    label: 'Personal Projects',
    emoji: '🚀',
    questions: [
      '¿Tienes algún proyecto personal?',
      'Si tuvieras tiempo y recursos ilimitados, ¿qué desarrollarías?',
      '¿Qué idea te gustaría convertir en realidad?',
    ],
  },
  {
    id: 'FUN',
    label: 'Fun',
    emoji: '🎲',
    questions: [
      '¿Qué habilidad tecnológica poco común tienes?',
      '¿Cuál es tu lenguaje de programación favorito?',
      '¿Qué consejo le darías a alguien que comienza en tecnología?',
    ],
  },
  {
    id: 'ENGLISH',
    label: 'English',
    emoji: '🌎',
    questions: [
      'Can you tell me about your most interesting project?',
      'What technology are you currently learning?',
      'What would you like to build in the future?',
    ],
  },
];

export const CUSTOM_TOPIC = 'CUSTOM';

export function topicLabel(id: string): string {
  if (id === CUSTOM_TOPIC) return 'Personalizada';
  return QUESTION_BANK.find((t) => t.id === id)?.label ?? id;
}
