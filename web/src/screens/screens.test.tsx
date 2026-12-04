// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { TechEntry } from '@techinator/shared';
import { PreferencesProvider } from '../lib/preferences';
import Stumped from './Stumped';
import Win from './Win';

const entry: TechEntry = {
  id: 'linus-torvalds',
  name: 'Linus Torvalds',
  type: 'person',
  aliases: [],
  tags: ['linux', 'git'],
  year: 1969,
  country: 'Finland',
  open_source: true,
  fact: 'Created the Linux kernel and Git.',
};

describe('result screens', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() { return []; }
    });
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      if (url.includes('/stats')) return new Response(JSON.stringify({ picks: 7, stumps: 2 }), { status: 200 });
      if (url.includes('/network') && method === 'POST') {
        return new Response(JSON.stringify({ id: 'profile-1', deleteToken: 'delete-token-abc123', message: 'saved' }), { status: 201 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the pick count and records an opted-in network profile with a delete token', async () => {
    render(<PreferencesProvider><Win entry={entry} questions={6} onPlayAgain={vi.fn()} onHome={vi.fn()} /></PreferencesProvider>);
    await waitFor(() => expect(screen.getByTestId('pick-count').textContent).toContain('7 people picked this too'));
    expect(screen.getByTestId('entry-fact').textContent).toBe(entry.fact);

    fireEvent.click(screen.getByTestId('show-join-form'));
    fireEvent.change(screen.getByTestId('join-handle'), { target: { value: '@fan' } });
    fireEvent.change(screen.getByTestId('join-role'), { target: { value: 'Engineer' } });
    fireEvent.click(screen.getByTestId('join-consent'));
    fireEvent.click(screen.getByTestId('join-submit'));
    await waitFor(() => expect(screen.getByTestId('delete-token').textContent).toBe('delete-token-abc123'));
  });

  it('accepts a stumped submission', async () => {
    render(<PreferencesProvider><Stumped questions={9} onPlayAgain={vi.fn()} onHome={vi.fn()} /></PreferencesProvider>);
    fireEvent.change(screen.getByTestId('submission-name'), { target: { value: 'Zig' } });
    fireEvent.change(screen.getByTestId('submission-note'), { target: { value: 'A modern systems language.' } });
    fireEvent.click(screen.getByTestId('submit-entry'));
    await waitFor(() => expect(screen.getByTestId('submission-success')).toBeTruthy());
  });
});
