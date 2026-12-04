import { describe, expect, it } from 'vitest';
import type { TechEntry } from '@techinator/shared';
import entriesJson from '../../../data/entries.json';
import { generateQuestions } from './questions';
import { simulateDataset } from './simulation';

const entries = entriesJson as TechEntry[];
const sample = entries.filter((_, index) => index % 11 === 0);

describe('dataset and engine integration', () => {
  it('contains at least 300 unique, source-backed entries', () => {
    expect(entries.length).toBeGreaterThanOrEqual(300);
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
    expect(entries.every((entry) => entry.fact.length > 0)).toBe(true);
    expect(entries.every((entry) => entry.tags.length >= 3)).toBe(true);
  });

  it('generates more than 80 distinct questions', () => {
    expect(generateQuestions(entries).length).toBeGreaterThanOrEqual(80);
  });

  it('guesses sampled entries truthfully within 20 questions', () => {
    const summary = simulateDataset(entries, { seed: 'vitest-sample' }, sample);
    expect(summary.results).toHaveLength(sample.length);
    expect(summary.maxQuestions).toBeLessThanOrEqual(20);
    expect(summary.accuracy).toBeGreaterThanOrEqual(0.9);
  }, 60_000);

  it('handles noisy answers on sampled entries', () => {
    const summary = simulateDataset(entries, { seed: 'vitest-sample-noise', noise: 0.1 }, sample);
    expect(summary.results).toHaveLength(sample.length);
    expect(summary.maxQuestions).toBeLessThanOrEqual(20);
    expect(summary.accuracy).toBeGreaterThan(0.35);
  }, 60_000);
});
