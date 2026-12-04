import { describe, expect, it } from 'vitest';
import { buildShareUrl } from './share';

describe('share links', () => {
  it('builds a challenge link with UTM attribution', () => {
    const url = new URL(buildShareUrl('linus-torvalds', 'https://techinator.app/'));
    expect(url.hash).toBe('#/challenge/linus-torvalds');
    expect(url.searchParams.get('utm_source')).toBe('techinator');
    expect(url.searchParams.get('utm_medium')).toBe('challenge-link');
    expect(url.searchParams.get('utm_campaign')).toBe('challenge');
  });

  it('encodes unusual entry ids and keeps existing query parameters', () => {
    const url = new URL(buildShareUrl('c++ 17', 'https://example.com/game?ref=news'));
    expect(url.hash).toBe('#/challenge/c%2B%2B%2017');
    expect(url.searchParams.get('ref')).toBe('news');
  });
});
