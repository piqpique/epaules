import { doseFor, EXERCISES, isSided, type Dose, type Phase } from './exercises';
import { buildSegments, totalSeconds } from './segments';
import { prepSeconds, prepSpeech, type ExplainLevel } from './speech';

export type SessionType = 'complete' | 'courte';
export const SESSION_TYPES: SessionType[] = ['complete', 'courte'];

export const SESSION_LABELS: Record<SessionType, string> = {
  complete: 'Séance complète',
  courte: 'Séance courte',
};

/** Le protocole tient dans 10 minutes par jour, mises en place comprises. */
export const DAILY_LIMIT_SECONDS = 600;

/**
 * Ordre des exercices. Le dos d'abord (l'omoplate repose dessus), l'arrière d'épaule,
 * la porte aux deux angles, puis l'exercice actif juste après l'étirement.
 * La séance courte garde le noyau : la porte et le Y, dans le même ordre.
 */
export const SESSIONS: Record<SessionType, string[]> = {
  complete: ['rouleau', 'croise', 'porte90', 'porte150', 'y'],
  courte: ['porte90', 'porte150', 'y'],
};

export interface PlanItem {
  exerciseId: string;
  dose: Dose;
  /** Secondes de mise en place avant l'exercice. */
  prep: number;
  /** Explication vocale pendant la mise en place. */
  explain: ExplainLevel;
}

/**
 * voice : la voix explique chaque exercice pendant la mise en place, qui dure alors le temps de l'explication.
 * explain : explication complète ou courte selon l'exercice (complète par défaut).
 */
export function buildPlan(
  type: SessionType,
  phase: Phase,
  opts: { voice?: boolean; explain?: (exerciseId: string) => ExplainLevel } = {},
): PlanItem[] {
  return SESSIONS[type].map((id) => {
    const ex = EXERCISES[id];
    const dose = doseFor(ex, phase);
    const explain = opts.explain?.(id) ?? 'full';
    const prep = opts.voice ? prepSeconds(ex.setup, prepSpeech(ex, explain, isSided(dose))) : ex.setup;
    return { exerciseId: id, dose, prep, explain };
  });
}

export const itemSeconds = (i: PlanItem) => totalSeconds(buildSegments(i.dose, i.prep));
export const planSeconds = (items: PlanItem[]) => items.reduce((t, i) => t + itemSeconds(i), 0);
