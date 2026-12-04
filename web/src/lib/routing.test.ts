import { describe, expect, it } from 'vitest';
import { parseHash, routeToHash } from './routing';

describe('hash routing', () => {
  it('treats an empty hash as the landing screen', () => {
    expect(parseHash('')).toEqual({ name: 'landing' });
    expect(parseHash('#/')).toEqual({ name: 'landing' });
  });

  it('reads pack and challenge routes', () => {
    expect(parseHash('#/play/ai-pioneers')).toEqual({ name: 'play', packId: 'ai-pioneers' });
    expect(parseHash('#/challenge/linus-torvalds')).toEqual({ name: 'challenge', id: 'linus-torvalds' });
    expect(parseHash('#/leaderboard')).toEqual({ name: 'leaderboard' });
    expect(parseHash('#/about')).toEqual({ name: 'about' });
  });

  it('round-trips routes through hashes', () => {
    for (const route of [
      { name: 'landing' },
      { name: 'play' },
      { name: 'play', packId: 'dev-tools' },
      { name: 'challenge', id: 'a%20pick' },
      { name: 'leaderboard' },
      { name: 'about' },
    ] as const) {
      expect(parseHash(routeToHash(route))).toEqual(route);
    }
  });
});
