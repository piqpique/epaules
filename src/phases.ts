import { addDays, daysBetween, isoDate, parseIso } from './dates';
import type { Phase } from './exercises';
import type { SessionType } from './routines';

export interface PhaseInfo {
  name: string;
  /** Durée minimale en semaines (null : phase sans fin). */
  weeks: number | null;
  /** Critère de passage à la phase suivante. */
  criterion: string;
  /** Objectif hebdomadaire : jours avec une séance. */
  goal: number;
  /** Séance proposée en premier. */
  main: SessionType;
  what: string;
}

/**
 * Trois phases. La durée d'une séance ne change jamais : seules l'amplitude et la charge
 * progressent. Les 6 semaines de la phase 2 sont la durée de l'essai sur le
 * contracté-relâché du petit pectoral (Laudner, 2015). En entretien, 3 jours par semaine :
 * 2 à 3 suffisent à garder l'amplitude gagnée (Rancour, 2009).
 */
export const PHASES: Record<Phase, PhaseInfo> = {
  1: {
    name: 'Apprentissage',
    weeks: 2,
    criterion: 'À la porte, l’épaule reste en arrière jusqu’au bout, aux deux angles. Le Y passe à 2 × 8 sans hausser les épaules.',
    goal: 5,
    main: 'complete',
    what: 'Le geste d’abord, sans charge.',
  },
  2: {
    name: 'Progression',
    weeks: 6,
    criterion: 'Y à 2 × 8 avec 1 kg par main, propre. Puis compare ta mesure à celle du départ.',
    goal: 5,
    main: 'complete',
    what: 'Plus d’amplitude à la porte, 0,5 puis 1 kg au Y. Jamais plus long.',
  },
  3: {
    name: 'Entretien',
    weeks: null,
    criterion: 'Retour en phase 2 si ta mesure remonte de plus de 1 cm.',
    goal: 3,
    main: 'courte',
    what: 'Séance courte, 3 jours par semaine.',
  },
};

export const PHASE_LIST: Phase[] = [1, 2, 3];

export const weeksInPhase = (start: string, today: string) => Math.floor(daysBetween(start, today) / 7);

export function phaseWeekLabel(phase: Phase, start: string, today: string): string {
  const w = weeksInPhase(start, today) + 1;
  const total = PHASES[phase].weeks;
  if (!total) return `Semaine ${w}`;
  return w <= total ? `Semaine ${w} sur ${total}` : `Semaine ${w}, durée minimale atteinte`;
}

/** Version courte, pour l'en-tête de l'accueil : « sem. 1/2 ». */
export function phaseWeekShort(phase: Phase, start: string, today: string): string {
  const w = weeksInPhase(start, today) + 1;
  const total = PHASES[phase].weeks;
  return total && w <= total ? `sem. ${w}/${total}` : `sem. ${w}`;
}

/** Propose la phase suivante quand la durée minimale est atteinte (sauf report). */
export function phaseProposal(
  phase: Phase,
  start: string,
  snoozeUntil: string,
  today: string,
): { next: Phase; weeks: number; criterion: string } | null {
  const info = PHASES[phase];
  if (!info.weeks) return null;
  const weeks = weeksInPhase(start, today);
  if (weeks < info.weeks) return null;
  if (snoozeUntil && today < snoozeUntil) return null;
  return { next: (phase + 1) as Phase, weeks, criterion: info.criterion };
}

export const snoozeDate = (today: string, days = 7) => isoDate(addDays(parseIso(today), days));
