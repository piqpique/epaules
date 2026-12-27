import { describe, expect, test } from 'vitest';
import { EXERCISES, pecSecondsPerSide, type Phase } from '../src/exercises';
import { buildPlan, DAILY_LIMIT_SECONDS, itemSeconds, planSeconds, SESSION_TYPES, SESSIONS } from '../src/routines';
import { buildSegments, workSeconds } from '../src/segments';
import { SOURCES } from '../src/sources';

const PHASES: Phase[] = [1, 2, 3];
const LEVELS = ['full', 'short'] as const;

describe('10 minutes par jour au plus', () => {
  test('chaque séance, chaque phase, chaque niveau d’explication, voix comprise', () => {
    for (const type of SESSION_TYPES)
      for (const phase of PHASES)
        for (const level of LEVELS)
          for (const voice of [true, false]) {
            const s = planSeconds(buildPlan(type, phase, { voice, explain: () => level }));
            expect(s, `${type}, phase ${phase}, ${level}, voix ${voice} : ${s} s`).toBeLessThanOrEqual(DAILY_LIMIT_SECONDS);
          }
  });

  test('la durée ne grandit pas d’une phase à l’autre', () => {
    for (const type of SESSION_TYPES) {
      const secs = PHASES.map((p) => planSeconds(buildPlan(type, p, { voice: true })));
      expect(new Set(secs).size).toBe(1);
    }
  });

  test('durées (info)', () => {
    for (const type of SESSION_TYPES)
      for (const level of LEVELS) {
        const items = buildPlan(type, 1, { voice: true, explain: () => level });
        console.log(type, level, planSeconds(items), 's =', (planSeconds(items) / 60).toFixed(2), 'min |', items.map((i) => `${i.exerciseId} ${i.prep}+${itemSeconds(i) - i.prep}`).join(' · '));
      }
  });
});

describe('étirement à la porte', () => {
  test('deux angles, 90° et 150°, dans les deux séances', () => {
    for (const type of SESSION_TYPES) expect(SESSIONS[type]).toEqual(expect.arrayContaining(['porte90', 'porte150']));
  });

  test('contracté-relâché : 3 cycles de 5 s de poussée puis 15 s d’étirement, de chaque côté', () => {
    const segs = buildSegments(EXERCISES.porte90.doses[1]).slice(1);
    expect(segs.map((s) => `${s.label} ${s.seconds}`)).toEqual([
      'Pousse 5', 'Étire 15', 'Pousse 5', 'Étire 15', 'Pousse 5', 'Étire 15',
      'Change de côté 8',
      'Pousse 5', 'Étire 15', 'Pousse 5', 'Étire 15', 'Pousse 5', 'Étire 15',
    ]);
    expect(segs[0].counter).toBe('Côté gauche · Cycle 1/3');
    expect(segs.at(-1)!.counter).toBe('Côté droit · Cycle 3/3');
  });

  test('2 min par côté et par séance : 5 jours atteignent le plafond utile de 10 min par semaine', () => {
    for (const type of SESSION_TYPES) {
      const perSide = buildPlan(type, 1).reduce((t, i) => t + pecSecondsPerSide(i.dose), 0);
      expect(perSide).toBe(120);
      expect(perSide * 5).toBe(600);
    }
  });

  test('le travail actif suit l’étirement', () => {
    for (const type of SESSION_TYPES) expect(SESSIONS[type].slice(-3)).toEqual(['porte90', 'porte150', 'y']);
  });
});

describe('autres exercices', () => {
  test('rouleau : 3 niveaux × 3, tenue 3 s, relâche 2 s', () => {
    const work = buildSegments(EXERCISES.rouleau.doses[1]).filter((s) => s.kind === 'work');
    expect(work).toHaveLength(9);
    expect(work.every((s) => s.seconds === 3 && s.label === 'Étends')).toBe(true);
    expect(workSeconds(EXERCISES.rouleau.doses[1])).toBe(3 * 13 + 2 * 5);
  });

  test('bras croisé : 30 s par côté', () => {
    expect(buildSegments(EXERCISES.croise.doses[1]).slice(1).map((s) => `${s.label} ${s.seconds}`)).toEqual(['Tiens 30', 'Change de côté 5', 'Tiens 30']);
  });

  test('Y : 2 × 8, tenue 3 s, relâche 2 s, 5 s entre les séries ; la charge arrive en phase 2, pas le volume', () => {
    expect(EXERCISES.y.doses[1]).toMatchObject({ reps: 8, hold: 3, rest: 2, sets: 2, setRest: 5 });
    expect(EXERCISES.y.doses[2]).toMatchObject({ reps: 8, hold: 3, rest: 2, sets: 2, setRest: 5 });
    expect(EXERCISES.y.doses[2]!.note).toContain('0,5 kg');
  });
});

describe('tout exercice est justifié', () => {
  test('une raison, une alternative écartée, une progression et des sources', () => {
    for (const ex of Object.values(EXERCISES)) {
      expect(ex.why.length, ex.id).toBeGreaterThan(40);
      expect(ex.instead.length, ex.id).toBeGreaterThan(20);
      expect(ex.progress.length, ex.id).toBeGreaterThan(10);
      expect(ex.sources.length, ex.id).toBeGreaterThan(1);
    }
  });

  test('chaque source a un DOI bien formé, sans doublon', () => {
    const dois = Object.values(SOURCES).map((s) => s.doi);
    expect(dois.every((d) => /^10\.\d{4,9}\/\S+$/.test(d))).toBe(true);
    expect(new Set(dois).size).toBe(dois.length);
  });
});
