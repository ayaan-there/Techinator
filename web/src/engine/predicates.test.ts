import { describe, expect, it } from 'vitest';
import type { TechEntry } from '@techinator/shared';
import { evaluatePredicate } from './predicates';

const entry: TechEntry = {
  id: 'python', name: 'Python', type: 'language', aliases: ['py'],
  tags: ['programming-language', 'open-source'], year: 1991, country: 'Netherlands', open_source: true,
  fact: 'Python emphasizes readable syntax.',
};

describe('question predicates', () => {
  it('evaluates all core metadata truthfully', () => {
    expect(evaluatePredicate(entry, { kind: 'tag', value: 'open-source' })).toBe(true);
    expect(evaluatePredicate(entry, { kind: 'type', value: 'language' })).toBe(true);
    expect(evaluatePredicate(entry, { kind: 'year-after', value: 1990 })).toBe(true);
    expect(evaluatePredicate(entry, { kind: 'year-decade', value: 1990 })).toBe(true);
    expect(evaluatePredicate(entry, { kind: 'country', value: 'netherlands' })).toBe(true);
    expect(evaluatePredicate(entry, { kind: 'open-source', value: false })).toBe(false);
  });
});
