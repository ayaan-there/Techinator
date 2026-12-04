import { describe, expect, it } from 'vitest';
import type { TechEntry } from '@techinator/shared';
import { TechinatorEngine } from './engine';
import { generateQuestions } from './questions';
import { simulateDataset } from './simulation';

const fixture = (id: string, type: TechEntry['type'], tags: string[], year: number): TechEntry => ({
  id,
  name: id.replaceAll('-', ' '),
  type,
  aliases: [],
  tags,
  year,
  country: tags.includes('indian') ? 'India' : 'United States',
  open_source: tags.includes('open-source') ? true : null,
  fact: `A sourced fact about ${id}.`,
});

const entries: TechEntry[] = [
  fixture('linus', 'person', ['kernel', 'creator-linux', 'open-source', 'finnish'], 1969),
  fixture('guido', 'person', ['programming-language', 'creator-python', 'dutch'], 1956),
  fixture('linux', 'os', ['kernel', 'open-source', 'operating-system', 'finnish'], 1991),
  fixture('python', 'language', ['programming-language', 'open-source', 'dynamic-typing', 'web-development'], 1991),
  fixture('react', 'framework', ['javascript', 'open-source', 'web-development', 'frontend'], 2013),
  fixture('postgres', 'tool', ['databases', 'open-source', 'sql', 'backend'], 1996),
  fixture('flipkart', 'company', ['indian', 'ecommerce', 'startup', 'consumer'], 2007),
  fixture('zoho', 'company', ['indian', 'saas', 'business-software', 'private-company'], 1996),
];

describe('TechinatorEngine', () => {
  it('generates varied questions and answers without repeating', () => {
    const engine = new TechinatorEngine(entries);
    expect(generateQuestions(entries).length).toBeGreaterThan(25);
    const asked = new Set<string>();
    for (let index = 0; index < 5 && engine.getView().phase === 'question'; index += 1) {
      const view = engine.getView();
      expect(view.question).toBeTruthy();
      expect(asked.has(view.question?.id ?? '')).toBe(false);
      asked.add(view.question?.id ?? '');
      engine.answer('unknown');
    }
  });

  it('supports undo, serialization, wrong guesses, and packs', () => {
    const engine = new TechinatorEngine(entries, { pack: ['indian'] });
    expect(engine.getView().rankedCandidates).toHaveLength(2);
    const initial = engine.getView().question?.id;
    engine.answer('unknown');
    expect(engine.getView().canUndo).toBe(true);
    engine.undo();
    expect(engine.getView().question?.id).toBe(initial);
    const restored = TechinatorEngine.restore(entries, engine.getState());
    expect(restored.getView().rankedCandidates.map(({ entry }) => entry.id)).toEqual(['flipkart', 'zoho']);
  });

  it('simulates every fixture truthfully and with deterministic noise', () => {
    const truthful = simulateDataset(entries, { seed: 'fixtures' });
    expect(truthful.accuracy).toBeGreaterThanOrEqual(0.9);
    expect(truthful.maxQuestions).toBeLessThanOrEqual(20);
    const noisy = simulateDataset(entries, { seed: 'fixtures-noise', noise: 0.1 });
    expect(noisy.results).toHaveLength(entries.length);
    expect(noisy.results.every((result) => result.questionsAsked <= 20)).toBe(true);
  });
});
