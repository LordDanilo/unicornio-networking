import { getCategory } from '../data/categories';
import { getAchievement } from '../data/achievements';
import { MISSIONS } from '../data/missions';
import { topicLabel } from '../data/questions';
import type { Database } from '../types';
import { downloadCsv, toCsv } from '../utils/csv';
import { computeLeaderboards } from './rankings';
import { computeGlobalStats, computeStats } from './stats';

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

export function exportParticipants(db: Database) {
  const rows = db.participants.map((p) => {
    const s = computeStats(db, p.id);
    const missions = db.missions
      .filter((m) => m.participantId === p.id)
      .map((m) => MISSIONS.find((d) => d.id === m.missionId)?.name ?? m.missionId)
      .join(' | ');
    const achievements = db.achievements
      .filter((a) => a.participantId === p.id)
      .map((a) => getAchievement(a.achievementId)?.name ?? a.achievementId)
      .join(' | ');
    return [p.id, p.name, p.createdAt, p.isDemo ? 'sí' : 'no', s.totalContacts, s.byCategory.QA, s.byCategory.DEV, s.byCategory.SECURITY, s.byCategory.OTHER, s.totalAnswers, s.contactsWithAnswers, s.missionsCompleted, missions, s.achievementsUnlocked, achievements];
  });
  downloadCsv(
    `participantes-${stamp()}.csv`,
    toCsv(['id', 'nombre', 'creado', 'demo', 'personas', 'qa', 'dev', 'seguridad', 'otro', 'respuestas', 'personas_con_respuesta', 'misiones', 'misiones_detalle', 'logros', 'logros_detalle'], rows),
  );
}

export function exportContacts(db: Database) {
  const names = new Map(db.participants.map((p) => [p.id, p.name]));
  const rows = db.contacts.map((c) => [
    c.id, names.get(c.participantId) ?? '', c.participantId, c.name, getCategory(c.category).label, c.specialty, c.company,
    c.technologies.join(' | '), c.linkedin, [c.notes, ...c.noteEntries.map((n) => n.text)].filter(Boolean).join(' | '), c.createdAt,
  ]);
  downloadCsv(
    `personas-${stamp()}.csv`,
    toCsv(['id', 'participante', 'participante_id', 'nombre', 'categoria', 'especialidad', 'empresa', 'tecnologias', 'linkedin', 'notas', 'creado'], rows),
  );
}

export function exportAnswers(db: Database) {
  const names = new Map(db.participants.map((p) => [p.id, p.name]));
  const contacts = new Map(db.contacts.map((c) => [c.id, c.name]));
  const rows = db.answers.map((a) => [a.id, names.get(a.participantId) ?? '', contacts.get(a.contactId) ?? '', topicLabel(a.topic), a.question, a.answer, a.createdAt]);
  downloadCsv(`respuestas-${stamp()}.csv`, toCsv(['id', 'participante', 'persona', 'tema', 'pregunta', 'respuesta', 'creado'], rows));
}

export function exportGlobalStats(db: Database) {
  const g = computeGlobalStats(db);
  const rows: (string | number)[][] = [
    ['Participantes', g.participants],
    ['Personas registradas', g.contacts],
    ['Respuestas', g.answers],
    ['Personas QA', g.byCategory.QA],
    ['Personas DEV', g.byCategory.DEV],
    ['Personas Seguridad', g.byCategory.SECURITY],
    ['Personas Otro', g.byCategory.OTHER],
    ['Misiones completadas', g.missionsCompleted],
    ['Logros desbloqueados', g.achievementsUnlocked],
  ];
  downloadCsv(`estadisticas-${stamp()}.csv`, toCsv(['metrica', 'valor'], rows));
}

export function exportRankings(db: Database) {
  const rows: (string | number)[][] = [];
  computeLeaderboards(db).forEach(({ def, entries }) =>
    entries.forEach((e) => rows.push([def.name, e.rank, e.tied ? 'sí' : 'no', e.participant.name, e.score, def.unit])),
  );
  downloadCsv(`rankings-${stamp()}.csv`, toCsv(['ranking', 'posicion', 'empate', 'participante', 'puntaje', 'unidad'], rows));
}
