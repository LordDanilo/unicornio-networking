import type { CategoryId } from '../types';

export interface RosterEntry {
  /** Código que la persona comparte durante el evento. */
  code: string;
  name: string;
  category: CategoryId;
  specialty?: string;
}

/**
 * Personas conocidas del evento. Al registrar, el participante solo escribe el código
 * y el nombre y el área se completan desde aquí.
 * Para agregar personas: añadir objetos a esta lista (código único).
 */
export const ROSTER: RosterEntry[] = [
  { code: '01', name: "Mauricio Castro Ugarte", category: 'SECURITY' },
  { code: '02', name: "Juan Andres Chavez Jaldin", category: 'DEV' },
  { code: '03', name: "Jhonnu Rojas Flores", category: 'DEV' },
  { code: '04', name: "Daniela Alejandra Irigoyen Vargas", category: 'DEV' },
  { code: '05', name: "Yessica Nikol Alvarez Vasquez", category: 'SECURITY' },
  { code: '06', name: "Miguel Tapia Espada", category: 'SECURITY' },
  { code: '07', name: "Daniel Alexander Franco Ruiz", category: 'SECURITY' },
  { code: '08', name: "Marvin Dayson Issa Copatiti", category: 'SECURITY' },
  { code: '09', name: "Joel Carlos Viraca Pacolla", category: 'QA' },
  { code: '10', name: "Jose Brayan Cruz Muruchi", category: 'SECURITY' },
  { code: '11', name: "Gabriel Fernando Gutierrez Sejas", category: 'DEV' },
  { code: '12', name: "Brenda Calizaya Antezana", category: 'QA' },
  { code: '13', name: "Maite Suarez Arraya", category: 'SECURITY' },
  { code: '14', name: "Quiroz Quiroz Giovani", category: 'DEV' },
  { code: '15', name: "Fernando Perez Zabalaga", category: 'DEV' },
  { code: '16', name: "Jurgen Yerko Verastegui Rodriguez", category: 'SECURITY' },
  { code: '17', name: "Ali Ronal Vasquez Montan", category: 'DEV' },
  { code: '18', name: "Gabriela Abril Cardenas Calizaya", category: 'QA' },
  { code: '19', name: "Adan Alberto Llanos Zela", category: 'SECURITY' },
  { code: '20', name: "Stefany Saavedra Garcia", category: 'DEV' },
  { code: '21', name: "André Helian Aldunate Guzmán", category: 'DEV' },
  { code: '22', name: "Viviana Laura Bermudez Torrico", category: 'QA' },
  { code: '23', name: "Marcia Briza Lafuente Paniagua", category: 'SECURITY' },
  { code: '24', name: "Paul Rodrigo Larico Viscarra", category: 'QA' },
  { code: '25', name: "Mauricio Uzeda Rocha", category: 'SECURITY' },
  { code: '26', name: "Camila Magne Hinojosa", category: 'SECURITY' },
  { code: '27', name: "Mayely Lorena Lazcano Figueroa", category: 'SECURITY' },
  { code: '30', name: "Abel", category: 'SECURITY' },
  { code: '31', name: "Stephany", category: 'QA' },
  { code: '32', name: "Alejandro", category: 'DEV' },
  { code: '33', name: "Danilo", category: 'DEV' },
];

/** Normaliza el código: sin espacios y con al menos 2 dígitos ("1" → "01"). */
export function normalizeCode(raw: string): string {
  const v = raw.trim().toUpperCase();
  return /^\d$/.test(v) ? v.padStart(2, '0') : v;
}

export function findByCode(raw: string): RosterEntry | undefined {
  const code = normalizeCode(raw);
  if (!code) return undefined;
  return ROSTER.find((r) => normalizeCode(r.code) === code);
}
