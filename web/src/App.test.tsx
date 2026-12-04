// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

describe('Techinator UI', () => {
  beforeEach(() => {
    window.location.hash = '';
    window.localStorage.clear();
    window.scrollTo = vi.fn();
    vi.stubGlobal('IntersectionObserver', class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() { return []; }
    });
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const body = url.includes('/api/stats')
        ? { plays: 1234 }
        : url.includes('/api/plays')
          ? { plays: 1235 }
          : { ok: true };
      return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the accessible landing page with live play count and themed packs', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Techinator' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    for (const name of ['Indian Tech', 'AI Pioneers', 'Programming Languages', 'Startup Founders', 'Dev Tools']) {
      expect(screen.getByRole('heading', { name })).toBeTruthy();
    }
    await waitFor(() => expect(screen.getByTestId('play-count').textContent).toContain('1,234'));
    expect(screen.getByTestId('sound-toggle').getAttribute('aria-pressed')).toBe('false');
  });

  it('starts a game, accepts keyboard answers, and supports undo', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('play-button'));
    await waitFor(() => expect(screen.getByTestId('question-text')).toBeTruthy());
    expect(screen.getByTestId('progress-bar').getAttribute('aria-valuemax')).toBe('20');
    expect(screen.getByTestId('undo-button')).toHaveProperty('disabled', true);

    const firstQuestion = screen.getByTestId('question-text').textContent;
    const firstCounter = screen.getByTestId('question-counter').textContent;
    fireEvent.keyDown(window, { key: 'y' });
    await waitFor(() => expect(screen.getByTestId('question-counter').textContent).not.toBe(firstCounter));
    expect(screen.getByTestId('undo-button')).toHaveProperty('disabled', false);

    fireEvent.click(screen.getByTestId('undo-button'));
    await waitFor(() => expect(screen.getByTestId('question-text')?.textContent).toBe(firstQuestion));
  });
});
