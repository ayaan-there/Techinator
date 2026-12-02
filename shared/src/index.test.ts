import { describe, expect, it } from 'vitest';
import { ENTRY_TYPES } from './index.js';

describe('shared contracts', () => {
  it('supports every public entry type', () => {
    expect(ENTRY_TYPES).toHaveLength(7);
    expect(new Set(ENTRY_TYPES).size).toBe(ENTRY_TYPES.length);
  });
});
