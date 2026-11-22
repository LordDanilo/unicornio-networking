import type { Answer, ID } from '../types';
import { createId, nowIso } from '../utils/id';
import { evaluateAchievements } from './achievements';
import * as db from './db';

export interface AnswerInput {
  question: string;
  answer: string;
  topic: string;
}

export function addAnswer(participantId: ID, contactId: ID, input: AnswerInput): Answer {
  const answer: Answer = {
    id: createId(),
    participantId,
    contactId,
    question: input.question.trim(),
    answer: input.answer.trim(),
    topic: input.topic,
    createdAt: nowIso(),
  };
  db.update((s) => ({ ...s, answers: [...s.answers, answer] }));
  evaluateAchievements(participantId);
  return answer;
}

export function updateAnswer(id: ID, text: string): void {
  const existing = db.getSnapshot().answers.find((a) => a.id === id);
  if (!existing) return;
  db.update((s) => ({ ...s, answers: s.answers.map((a) => (a.id === id ? { ...a, answer: text.trim() } : a)) }));
  evaluateAchievements(existing.participantId);
}

export function deleteAnswer(id: ID): void {
  db.update((s) => ({ ...s, answers: s.answers.filter((a) => a.id !== id) }));
}
