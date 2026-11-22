import type { CategoryId } from '../types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
  /** Clases Tailwind para la identidad visual de la categoría. */
  gradient: string;
  text: string;
  border: string;
  bg: string;
  dot: string;
  hex: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'QA',
    label: 'QA',
    description: 'Quality Assurance, testing manual, automation, performance y software quality.',
    gradient: 'from-cyan-500/25 via-teal-500/10 to-transparent',
    text: 'text-cyan-300',
    border: 'border-cyan-400/30',
    bg: 'bg-cyan-500/15',
    dot: 'bg-cyan-400',
    hex: '#22d3ee',
  },
  {
    id: 'DEV',
    label: 'DEV',
    description: 'Frontend, backend, full stack, mobile, arquitectura y programación.',
    gradient: 'from-violet-500/30 via-indigo-500/10 to-transparent',
    text: 'text-violet-300',
    border: 'border-violet-400/30',
    bg: 'bg-violet-500/15',
    dot: 'bg-violet-400',
    hex: '#a78bfa',
  },
  {
    id: 'SECURITY',
    label: 'Seguridad',
    description: 'Cybersecurity, ethical hacking, application security y network security.',
    gradient: 'from-rose-500/25 via-pink-500/10 to-transparent',
    text: 'text-rose-300',
    border: 'border-rose-400/30',
    bg: 'bg-rose-500/15',
    dot: 'bg-rose-400',
    hex: '#fb7185',
  },
];

export const CATEGORY_IDS: CategoryId[] = CATEGORIES.map((c) => c.id);

export function getCategory(id: CategoryId): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function isCategoryId(value: string | undefined): value is CategoryId {
  return !!value && (CATEGORY_IDS as string[]).includes(value);
}
