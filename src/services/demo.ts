/**
 * Datos de demostración para probar el Admin Dashboard.
 * Todos los participantes demo llevan `isDemo: true` y se pueden limpiar sin tocar datos reales.
 */
import { CATEGORY_IDS } from '../data/categories';
import { MISSIONS } from '../data/missions';
import { QUESTION_BANK } from '../data/questions';
import type { Answer, CategoryId, Contact, Database, MissionProgress, Participant } from '../types';
import { createId } from '../utils/id';
import { pendingUnlocks } from './achievements';
import * as db from './db';

const PARTICIPANT_NAMES = ['Ana Torres', 'Luis Pérez', 'Camila Rojas', 'Diego Martínez', 'Valeria Gómez', 'Andrés López', 'Sofía Herrera', 'María Fernández'];
const CONTACT_NAMES = ['Carlos', 'Lucía', 'Jorge', 'Paula', 'Mateo', 'Daniela', 'Sebastián', 'Isabella', 'Tomás', 'Gabriela', 'Nicolás', 'Elena', 'Martín', 'Renata', 'Joaquín', 'Abril', 'Emilio', 'Julieta', 'Bruno', 'Mía'];
const LAST_NAMES = ['Silva', 'Castro', 'Vargas', 'Ríos', 'Mendoza', 'Ortiz', 'Navarro', 'Reyes', 'Cruz', 'Morales'];
const COMPANIES = ['Globant', 'Mercado Libre', 'Startup XYZ', 'Freelance', 'Accenture', 'Banco Digital', 'EPAM', undefined];
const SPECIALTY: Record<CategoryId, string[]> = {
  QA: ['QA Automation', 'Manual Tester', 'Performance Engineer'],
  DEV: ['Frontend Developer', 'Backend Developer', 'Full Stack', 'Mobile Developer'],
  SECURITY: ['Pentester', 'AppSec Engineer', 'SOC Analyst'],
  OTHER: ['UX/UI Designer', 'Product Manager', 'Scrum Master', 'Data Analyst'],
};
const TECH: Record<CategoryId, string[]> = {
  QA: ['Cypress', 'Playwright', 'Selenium', 'JMeter', 'Postman'],
  DEV: ['React', 'Node.js', 'Python', 'Go', 'Flutter', 'TypeScript'],
  SECURITY: ['Burp Suite', 'Kali Linux', 'Wireshark', 'OWASP ZAP'],
  OTHER: ['Figma', 'Jira', 'Notion', 'Power BI'],
};
const SAMPLE_ANSWERS = [
  'Quiere dominar IA aplicada a testing.',
  'Trabaja con microservicios en la nube.',
  'Está construyendo una app para reservar canchas.',
  'Rust, definitivamente.',
  'Migró un monolito a la nube en tres meses.',
  'Aprender a pedir ayuda a tiempo.',
  'Building a mobile app for local events.',
  'Un bot que automatiza reportes de QA.',
];

const pick = <T,>(arr: T[], i: number) => arr[i % arr.length];

export function seedDemoData(): number {
  const base = Date.now() - 1000 * 60 * 90;
  const participants: Participant[] = [];
  const contacts: Contact[] = [];
  const answers: Answer[] = [];
  const missions: MissionProgress[] = [];

  PARTICIPANT_NAMES.forEach((name, pi) => {
    const participant: Participant = { id: createId(), name, createdAt: new Date(base + pi * 60000).toISOString(), isDemo: true };
    participants.push(participant);
    const howMany = 3 + ((pi * 7) % 13); // 3..15 contactos, variados
    for (let ci = 0; ci < howMany; ci++) {
      const category: CategoryId = pick(CATEGORY_IDS, pi + ci * (pi % 3 === 0 ? 1 : 2));
      const createdAt = new Date(base + pi * 60000 + ci * 240000).toISOString();
      const contact: Contact = {
        id: createId(),
        participantId: participant.id,
        name: `${pick(CONTACT_NAMES, pi * 3 + ci)} ${pick(LAST_NAMES, pi + ci)}`,
        category,
        specialty: pick(SPECIALTY[category], ci),
        company: pick(COMPANIES, pi + ci),
        technologies: [pick(TECH[category], ci), pick(TECH[category], ci + 2)].filter((v, i, a) => a.indexOf(v) === i),
        noteEntries: [],
        createdAt,
        updatedAt: createdAt,
      };
      contacts.push(contact);
      const answerCount = (pi + ci) % 3;
      for (let ai = 0; ai < answerCount; ai++) {
        const topic = pick(QUESTION_BANK, pi + ci + ai);
        answers.push({
          id: createId(),
          participantId: participant.id,
          contactId: contact.id,
          topic: topic.id,
          question: pick(topic.questions, ci + ai),
          answer: pick(SAMPLE_ANSWERS, pi + ci + ai),
          createdAt,
        });
      }
    }
    MISSIONS.slice(0, pi % 4).forEach((m) =>
      missions.push({ participantId: participant.id, missionId: m.id, completedAt: new Date(base + pi * 90000).toISOString() }),
    );
  });

  db.update((s) => {
    let next: Database = {
      ...s,
      participants: [...s.participants, ...participants],
      contacts: [...s.contacts, ...contacts],
      answers: [...s.answers, ...answers],
      missions: [...s.missions, ...missions],
    };
    // Logros calculados en silencio (sin notificaciones).
    participants.forEach((p) => {
      const unlockedAt = new Date().toISOString();
      const newly = pendingUnlocks(next, p.id);
      next = { ...next, achievements: [...next.achievements, ...newly.map((a) => ({ participantId: p.id, achievementId: a.id, unlockedAt }))] };
    });
    return next;
  });
  return participants.length;
}

export function clearDemoData(): void {
  db.update((s) => {
    const demoIds = new Set(s.participants.filter((p) => p.isDemo).map((p) => p.id));
    return {
      ...s,
      participants: s.participants.filter((p) => !demoIds.has(p.id)),
      contacts: s.contacts.filter((c) => !demoIds.has(c.participantId)),
      answers: s.answers.filter((a) => !demoIds.has(a.participantId)),
      missions: s.missions.filter((m) => !demoIds.has(m.participantId)),
      achievements: s.achievements.filter((a) => !demoIds.has(a.participantId)),
    };
  });
}

export function hasDemoData(state: Database): boolean {
  return state.participants.some((p) => p.isDemo);
}
