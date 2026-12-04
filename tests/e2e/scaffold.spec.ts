import { expect, test, type Page, type Route } from '@playwright/test';

/**
 * End-to-end coverage for both desktop-chromium and mobile-chromium projects.
 *
 * Every API call is intercepted with page.route, so no test depends on the
 * Render API, Vercel, or a running database. All game answers are deterministic:
 * answering "Don't know" leaves the Bayesian weights untouched, so after 20
 * questions the engine always guesses the same seeded top candidate.
 */

// Windows artifact copies collide when all 40 tests run in parallel workers.
// Screenshots remain enabled; disabling trace recording avoids ENOENT teardown failures.
test.use({ reducedMotion: 'reduce', trace: 'off' });

// Long paths (20 deterministic answers per round) need more than the 30s default
// when several browser projects run in parallel on Windows.
// eslint-disable-next-line no-empty-pattern
test.beforeEach(async ({}, testInfo) => {
  testInfo.setTimeout(90_000);
});

interface StumpRow {
  entryId: string;
  entryName: string;
  stumps: number;
}

type ApiFailure = 'abort' | { status: number; error: string };

interface ApiConfig {
  stats?: ApiFailure;
  plays?: ApiFailure;
  entryStats?: ApiFailure;
  results?: ApiFailure;
  leaderboard?: ApiFailure;
  leaderboardRows?: StumpRow[];
  submissions?: ApiFailure;
  networkJoin?: ApiFailure;
  networkDelete?: ApiFailure;
}

interface ApiMock {
  requests: Array<{ method: string; path: string; body: unknown }>;
}

type ClipboardWindow = Window & { __clipboardStub?: { text: string } };

const STUMP_ROWS: StumpRow[] = [
  { entryId: 'python', entryName: 'Python', stumps: 12 },
  { entryId: 'linux', entryName: 'Linux', stumps: 7 },
  { entryId: 'zig', entryName: 'Zig', stumps: 3 },
];

async function installApiMock(page: Page, config: ApiConfig = {}): Promise<ApiMock> {
  const requests: ApiMock['requests'] = [];
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  };
  const json = (route: Route, status: number, body: unknown) =>
    route.fulfill({ status, contentType: 'application/json', headers, body: JSON.stringify(body) });

  await page.route('**/api/**', async (route) => {
    const method = route.request().method();
    if (method === 'OPTIONS') {
      await route.fulfill({ status: 204, headers });
      return;
    }

    const path = new URL(route.request().url()).pathname;
    let body: unknown = null;
    try {
      body = route.request().postDataJSON();
    } catch {
      // GET/DELETE-without-body requests have no JSON payload.
    }
    requests.push({ method, path, body });

    const fail = async (failure?: ApiFailure): Promise<boolean> => {
      if (!failure) return false;
      if (failure === 'abort') await route.abort('failed');
      else await json(route, failure.status, { error: failure.error });
      return true;
    };

    if (path === '/api/stats' && method === 'GET') {
      if (!(await fail(config.stats))) await json(route, 200, { plays: 1234 });
      return;
    }
    if (path === '/api/plays' && method === 'POST') {
      if (!(await fail(config.plays))) await json(route, 200, { plays: 1235 });
      return;
    }
    if (/^\/api\/entries\/[^/]+\/stats$/.test(path) && method === 'GET') {
      if (!(await fail(config.entryStats))) await json(route, 200, { picks: 7, stumps: 2 });
      return;
    }
    if (path === '/api/results' && method === 'POST') {
      if (!(await fail(config.results))) await json(route, 200, { ok: true });
      return;
    }
    if (path === '/api/leaderboard/stumps' && method === 'GET') {
      if (!(await fail(config.leaderboard))) await json(route, 200, { entries: config.leaderboardRows ?? STUMP_ROWS });
      return;
    }
    if (path === '/api/submissions' && method === 'POST') {
      if (!(await fail(config.submissions))) await json(route, 201, { ok: true, id: 'submission-1' });
      return;
    }
    if (path === '/api/network' && method === 'POST') {
      if (!(await fail(config.networkJoin))) {
        await json(route, 201, { id: 'profile-1', deleteToken: 'delete-token-abc123', message: 'saved' });
      }
      return;
    }
    if (path === '/api/network' && method === 'DELETE') {
      if (!(await fail(config.networkDelete))) await json(route, 200, { ok: true });
      return;
    }

    // Nothing in the app should call an unlisted endpoint; fail loudly if it does.
    await route.abort('failed');
  });

  return { requests };
}

async function stubClipboard(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const store = { text: '' };
    Object.defineProperty(window, '__clipboardStub', { value: store, configurable: true });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => { store.text = text; },
        readText: async () => store.text,
      },
    });
  });
}

async function copiedText(page: Page): Promise<string> {
  return page.evaluate(() => (window as ClipboardWindow).__clipboardStub?.text ?? '');
}

async function gotoGame(page: Page, hash = '#/play'): Promise<void> {
  await page.goto(`/${hash}`);
  await expect(page.getByTestId('question-panel')).toBeVisible();
  await expect(page.getByTestId('question-counter')).toHaveText('Question 1 of 20');
}

/** Answer "Don't know" until the seeded engine reveals its guess. */
async function answerUntilGuess(page: Page): Promise<string> {
  const maxAnswers = 22; // 20 questions + safety margin; the 20th answer forces a guess.
  for (let step = 0; step < maxAnswers; step += 1) {
    if (await page.getByTestId('guess-panel').isVisible().catch(() => false)) break;
    await expect(page.getByTestId('question-panel')).toBeVisible();
    const before = await page.getByTestId('question-counter').innerText();
    await page.getByTestId('answer-unknown').click();
    await expect.poll(async () => {
      if (await page.getByTestId('guess-panel').isVisible().catch(() => false)) return true;
      const after = await page.getByTestId('question-counter').innerText().catch(() => '');
      return after !== before;
    }, { message: 'answering a question should advance the counter or reveal a guess' }).toBe(true);
  }
  await expect(page.getByTestId('guess-panel')).toBeVisible();
  const name = await page.getByTestId('guess-name').innerText();
  expect(name.trim().length).toBeGreaterThan(0);
  return name.trim();
}

async function reachWin(page: Page): Promise<string> {
  await gotoGame(page);
  const guess = await answerUntilGuess(page);
  await page.getByTestId('guess-yes').click();
  await expect(page.getByRole('heading', { name: /I read you/ })).toBeVisible();
  return guess;
}

async function reachStumped(page: Page): Promise<string> {
  await gotoGame(page);
  let guess = await answerUntilGuess(page);
  for (let wrong = 0; wrong < 3; wrong += 1) {
    await page.getByTestId('guess-no').click();
    if (wrong < 2) {
      await expect(page.getByTestId('guess-name')).not.toHaveText(guess);
      guess = await page.getByTestId('guess-name').innerText();
    }
  }
  await expect(page.getByRole('heading', { name: /You got me/ })).toBeVisible();
  return guess; // The last rejected guess is what the UI records as the stump.
}

test.describe('landing and navigation', () => {
  test('landing exposes an accessible primary action, live count and all themed packs', async ({ page }) => {
    await installApiMock(page);
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Techinator', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeEnabled();
    await expect(page.getByRole('link', { name: 'How it works' })).toBeVisible();
    await expect(page.getByTestId('play-count')).toHaveText('1,234 plays and counting');
    await expect(page.getByTestId('genie-status')).toHaveText('Standing by');

    for (const packId of ['indian-tech', 'ai-pioneers', 'programming-languages', 'startup-founders', 'dev-tools']) {
      await expect(page.getByTestId(`pack-${packId}`)).toBeVisible();
    }
    for (const name of ['Indian Tech', 'AI Pioneers', 'Programming Languages', 'Startup Founders', 'Dev Tools']) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
  });

  test('a pack card starts a filtered game and Play starts the full catalog', async ({ page }) => {
    await installApiMock(page);
    await page.goto('/');

    await page.getByTestId('pack-programming-languages').click();
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/play/programming-languages');
    await expect(page.getByTestId('question-panel')).toBeVisible();
    await expect(page.getByText('Programming Languages', { exact: true })).toBeVisible();
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuemax', '20');
    await expect(page.getByRole('link', { name: 'Play' })).toHaveAttribute('aria-current', 'page');

    await page.getByTestId('quit-button').click();
    await expect(page.getByRole('heading', { name: 'Techinator', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/play');
    await expect(page.getByText('Full catalog')).toBeVisible();
  });
});

test.describe('gameplay', () => {
  test('a full deterministic win records the result and can restart', async ({ page }) => {
    const api = await installApiMock(page);
    const guess = await reachWin(page);

    await expect(page.getByText(new RegExp(`Your tech pick was ${guess.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))).toBeVisible();
    await expect(page.getByTestId('entry-fact')).not.toBeEmpty();
    await expect(page.getByTestId('pick-count')).toHaveText('7 people picked this too');
    await expect(page.getByTestId('share-challenge')).toBeEnabled();

    await expect.poll(() => api.requests.some((request) =>
      request.method === 'POST' &&
      request.path === '/api/results' &&
      (request.body as { outcome?: string } | null)?.outcome === 'win',
    )).toBe(true);

    await page.getByTestId('play-again').click();
    await expect(page.getByTestId('question-panel')).toBeVisible();
    await expect(page.getByTestId('question-counter')).toHaveText('Question 1 of 20');
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuenow', '0');
  });

  test('the seeded guess is deterministic across fresh rounds', async ({ page }) => {
    await installApiMock(page);
    const firstGuess = await reachWin(page);

    await page.getByTestId('win-home').click();
    await expect(page.getByRole('heading', { name: 'Techinator', exact: true })).toBeVisible();
    const secondGuess = await reachWin(page);

    expect(secondGuess).toBe(firstGuess);
  });

  test('undo restores the previous question and Quit/browser-back navigate correctly', async ({ page }) => {
    await installApiMock(page);
    await gotoGame(page);

    await expect(page.getByTestId('undo-button')).toBeDisabled();
    const firstQuestion = await page.getByTestId('question-text').innerText();
    await page.getByRole('button', { name: 'Yes', exact: true }).click();
    await expect(page.getByTestId('question-counter')).toHaveText('Question 2 of 20');
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuenow', '1');
    await expect(page.getByTestId('undo-button')).toBeEnabled();

    await page.getByTestId('undo-button').click();
    await expect(page.getByTestId('question-text')).toHaveText(firstQuestion);
    await expect(page.getByTestId('question-counter')).toHaveText('Question 1 of 20');
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuenow', '0');
    await expect(page.getByTestId('undo-button')).toBeDisabled();

    await page.getByTestId('quit-button').click();
    await expect(page.getByRole('heading', { name: 'Techinator', exact: true })).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId('question-panel')).toBeVisible();
  });

  test('a rejected guess resumes play and a later Yes wins', async ({ page }) => {
    await installApiMock(page);
    await gotoGame(page);
    const firstGuess = await answerUntilGuess(page);

    await expect(page.getByTestId('genie-mood')).toHaveText('Recalculating…');
    await page.getByTestId('guess-no').click();
    await expect(page.getByText('Not quite. Back to the circuit board.')).toBeVisible();
    await expect(page.getByText(/1 wrong guess(?!es)/)).toBeVisible();
    await expect(page.getByTestId('guess-panel')).toBeVisible();
    await expect(page.getByTestId('guess-name')).not.toHaveText(firstGuess);
    await expect(page.getByTestId('genie-mood')).toHaveText('Recalculating…');

    await page.getByTestId('guess-yes').click();
    await expect(page.getByRole('heading', { name: /I read you/ })).toBeVisible();
  });

  test('three rejected guesses stump the genie and an entry submission is accepted', async ({ page }) => {
    const api = await installApiMock(page);
    const stumpedGuess = await reachStumped(page);

    await expect(page.getByText('Outcome: stumped')).toBeVisible();
    await expect(page.getByTestId('submit-entry-form')).toBeVisible();
    await expect.poll(() => api.requests.some((request) =>
      request.method === 'POST' &&
      request.path === '/api/results' &&
      (request.body as { outcome?: string; entryName?: string } | null)?.outcome === 'stumped' &&
      (request.body as { entryName?: string } | null)?.entryName === stumpedGuess,
    )).toBe(true);

    await page.getByTestId('submission-name').fill('Zig');
    await page.getByTestId('submission-type').selectOption('language');
    await page.getByTestId('submission-note').fill('A small systems language with a friendly compiler.');
    await page.getByTestId('submit-entry').click();
    await expect(page.getByTestId('submission-success')).toBeVisible();

    await expect.poll(() => api.requests.some((request) => {
      const body = request.body as { name?: string; type?: string; note?: string; website?: string } | null;
      return request.method === 'POST' && request.path === '/api/submissions' &&
        body?.name === 'Zig' && body?.type === 'language' && body?.website === '';
    })).toBe(true);

    await page.getByTestId('submission-play-again').click();
    await expect(page.getByTestId('question-panel')).toBeVisible();
    await expect(page.getByTestId('question-counter')).toHaveText('Question 1 of 20');
  });
});

test.describe('sharing, leaderboard and about', () => {
  test('share copies a UTM challenge link that can be opened and accepted', async ({ page }) => {
    await stubClipboard(page);
    await installApiMock(page);
    await reachWin(page);

    await page.getByTestId('share-challenge').click();
    await expect(page.getByTestId('share-status')).toHaveText('Challenge link copied to your clipboard.');

    const link = await copiedText(page);
    expect(link.length).toBeGreaterThan(0);
    const url = new URL(link);
    expect(url.searchParams.get('utm_source')).toBe('techinator');
    expect(url.searchParams.get('utm_medium')).toBe('share');
    expect(url.searchParams.get('utm_campaign')).toBe('result');
    expect(url.hash).toMatch(/^#\/challenge\/.+/);
    const entryId = decodeURIComponent(url.hash.replace('#/challenge/', ''));

    await page.goto(link);
    await expect(page.getByRole('heading', { name: 'Someone dared you.' })).toBeVisible();
    await expect(page.getByTestId('challenge-id')).toContainText(entryId);
    await page.getByTestId('challenge-accept').click();
    await expect(page.getByTestId('challenge-banner')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Challenge accepted' })).toBeVisible();
    await expect(page.getByTestId('question-panel')).toBeVisible();
  });

  test('challenge links can be declined', async ({ page }) => {
    await installApiMock(page);
    await page.goto('/#/challenge/python');
    await expect(page.getByTestId('challenge-id')).toContainText('python');
    await page.getByTestId('challenge-decline').click();
    await expect(page.getByRole('heading', { name: 'Techinator', exact: true })).toBeVisible();
  });

  test('leaderboard lists stumped entries and links into a challenge', async ({ page }) => {
    await installApiMock(page, { leaderboardRows: STUMP_ROWS });
    await page.goto('/');
    await page.getByTestId('nav-leaderboard').click();

    await expect(page.getByRole('heading', { name: 'Stump leaderboard' })).toBeVisible();
    await expect(page.getByTestId('leaderboard-list')).toBeVisible();
    await expect(page.getByTestId('leaderboard-name-python')).toHaveText('Python');
    await expect(page.getByTestId('leaderboard-stumps-python')).toHaveText('12 stumps');
    await expect(page.getByTestId('leaderboard-name-zig')).toHaveText('Zig');
    await expect(page.getByTestId('leaderboard-stumps-zig')).toHaveText('3 stumps');
    await expect(page.getByTestId('nav-leaderboard')).toHaveAttribute('aria-current', 'page');

    await page.locator('li').filter({ hasText: 'Python' }).getByRole('link', { name: 'Challenge' }).click();
    await expect(page.getByTestId('challenge-id')).toContainText('python');
  });

  test('leaderboard shows a friendly empty state when there are no stumps', async ({ page }) => {
    await installApiMock(page, { leaderboardRows: [] });
    await page.goto('/#/leaderboard');
    await expect(page.getByTestId('leaderboard-empty')).toBeVisible();
    await expect(page.getByText('No stumps yet.')).toBeVisible();
  });

  test('about explains the game, privacy and keyboard controls', async ({ page }) => {
    await installApiMock(page);
    await page.goto('/');
    await page.getByTestId('nav-about').click();

    await expect(page.getByRole('heading', { name: /A little math, a little magic/ })).toBeVisible();
    for (const name of [
      'How the guess works',
      'Where the entries come from',
      'Privacy by default',
      'Original by design',
      'Keyboard and motion',
    ]) {
      await expect(page.getByRole('heading', { name })).toBeVisible();
    }
    await expect(page.getByTestId('nav-about')).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('networking consent', () => {
  test('joining requires explicit consent and the token can be copied and deleted', async ({ page }) => {
    await stubClipboard(page);
    const api = await installApiMock(page);
    await reachWin(page);

    await page.getByTestId('show-join-form').click();
    await expect(page.getByTestId('join-form')).toBeVisible();
    await expect(page.getByTestId('join-submit')).toBeDisabled();

    await page.getByTestId('join-handle').fill('@fan');
    await expect(page.getByTestId('join-submit')).toBeDisabled();
    await page.getByTestId('join-role').fill('Frontend engineer');
    await expect(page.getByTestId('join-submit')).toBeDisabled();
    expect(api.requests.some((request) => request.path === '/api/network')).toBe(false);

    await page.getByTestId('join-mode').selectOption('hiring');
    await page.getByTestId('join-consent').check();
    await expect(page.getByTestId('join-submit')).toBeEnabled();
    await page.getByTestId('join-submit').click();

    await expect(page.getByTestId('delete-token')).toHaveText('delete-token-abc123');
    await expect.poll(() => api.requests.some((request) => {
      const body = request.body as {
        handle?: string; role?: string; mode?: string; consent?: boolean; website?: string;
      } | null;
      return request.method === 'POST' && request.path === '/api/network' &&
        body?.handle === '@fan' && body?.role === 'Frontend engineer' &&
        body?.mode === 'hiring' && body?.consent === true && body?.website === '';
    })).toBe(true);

    await page.getByTestId('copy-delete-token').click();
    await expect(page.getByText('Token copied.')).toBeVisible();
    expect(await copiedText(page)).toBe('delete-token-abc123');

    await page.getByTestId('remove-network-profile').click();
    await expect(page.getByTestId('profile-removed')).toBeVisible();
    await expect(page.getByTestId('remove-network-profile')).toBeDisabled();
    await expect.poll(() => api.requests.some((request) => {
      const body = request.body as { deleteToken?: string } | null;
      return request.method === 'DELETE' && request.path === '/api/network' && body?.deleteToken === 'delete-token-abc123';
    })).toBe(true);
  });

  test('skipping the directory leaves the win screen intact', async ({ page }) => {
    await installApiMock(page);
    await reachWin(page);
    await page.getByTestId('show-join-form').click();
    await page.getByTestId('skip-join').click();
    await expect(page.getByTestId('join-form')).toHaveCount(0);
    await expect(page.getByText('Join the Tech Circle')).toBeVisible();
  });
});

test.describe('offline resilience', () => {
  test('offline landing and leaderboard fail gracefully and recover on retry', async ({ page }) => {
    const config: ApiConfig = {
      stats: 'abort',
      leaderboard: { status: 503, error: 'Leaderboard offline for testing' },
      leaderboardRows: STUMP_ROWS,
    };
    await installApiMock(page, config);
    await page.goto('/');

    await expect(page.getByTestId('play-count')).toHaveText('Live play count unavailable');
    await page.getByTestId('refresh-play-count').click();
    await expect(page.getByTestId('play-count')).toHaveText('Live play count unavailable');

    await page.getByTestId('nav-leaderboard').click();
    await expect(page.getByTestId('leaderboard-error')).toContainText('Leaderboard offline for testing');
    await expect(page.getByTestId('leaderboard-list')).toHaveCount(0);

    config.leaderboard = undefined;
    await page.getByTestId('leaderboard-retry').click();
    await expect(page.getByTestId('leaderboard-error')).toHaveCount(0);
    await expect(page.getByTestId('leaderboard-list')).toBeVisible();
    await expect(page.getByTestId('leaderboard-name-python')).toHaveText('Python');
  });

  test('offline stats and result recording do not break a winning game', async ({ page }) => {
    const config: ApiConfig = {
      stats: 'abort',
      plays: 'abort',
      results: 'abort',
      entryStats: 'abort',
    };
    await installApiMock(page, config);
    await reachWin(page);

    await expect(page.getByTestId('pick-count')).toHaveText('Pick count is unavailable right now.');
    await expect(page.getByTestId('entry-fact')).not.toBeEmpty();
    await expect(page.getByTestId('play-again')).toBeEnabled();
  });

  test('offline submissions surface an error and succeed after recovery', async ({ page }) => {
    const config: ApiConfig = {
      stats: 'abort',
      plays: 'abort',
      results: 'abort',
      submissions: { status: 503, error: 'Submissions offline for testing' },
    };
    await installApiMock(page, config);
    await reachStumped(page);

    await page.getByTestId('submission-name').fill('Zig');
    await page.getByTestId('submission-note').fill('A small systems language with a friendly compiler.');
    await page.getByTestId('submit-entry').click();
    await expect(page.getByTestId('submission-error')).toContainText('Submissions offline for testing');
    await expect(page.getByTestId('submission-success')).toHaveCount(0);

    config.submissions = undefined;
    await page.getByTestId('submit-entry').click();
    await expect(page.getByTestId('submission-success')).toBeVisible();
    await expect(page.getByTestId('submission-error')).toHaveCount(0);
  });

  test('offline network join and deletion surface errors and recover', async ({ page }) => {
    const config: ApiConfig = {
      stats: 'abort',
      plays: 'abort',
      results: 'abort',
      entryStats: 'abort',
      networkJoin: { status: 503, error: 'Directory offline for testing' },
      networkDelete: { status: 503, error: 'Removal failed for testing' },
    };
    await installApiMock(page, config);
    await reachWin(page);

    await page.getByTestId('show-join-form').click();
    await page.getByTestId('join-handle').fill('@fan');
    await page.getByTestId('join-role').fill('Engineer');
    await page.getByTestId('join-consent').check();
    await page.getByTestId('join-submit').click();
    await expect(page.getByTestId('join-error')).toContainText('Directory offline for testing');
    await expect(page.getByTestId('delete-token')).toHaveCount(0);

    config.networkJoin = undefined;
    await page.getByTestId('join-submit').click();
    await expect(page.getByTestId('delete-token')).toHaveText('delete-token-abc123');

    await page.getByTestId('remove-network-profile').click();
    await expect(page.getByTestId('join-error')).toContainText('Removal failed for testing');
    await expect(page.getByTestId('profile-removed')).toHaveCount(0);

    config.networkDelete = undefined;
    await page.getByTestId('remove-network-profile').click();
    await expect(page.getByTestId('profile-removed')).toBeVisible();
  });
});

test.describe('accessibility basics', () => {
  test('focus, semantic progress, toggles and keyboard answers work', async ({ page }) => {
    await installApiMock(page);
    await page.goto('/');

    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeAttached();
    await expect(page.getByRole('main')).toBeFocused();

    const soundToggle = page.getByTestId('sound-toggle');
    await expect(soundToggle).toHaveAttribute('aria-pressed', 'false');
    await soundToggle.click();
    await expect(soundToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(soundToggle).toHaveAccessibleName('Sound on. Turn sound off');

    const motionToggle = page.getByTestId('motion-toggle');
    const initialMotion = await motionToggle.getAttribute('aria-pressed');
    await motionToggle.click();
    await expect(motionToggle).toHaveAttribute('aria-pressed', initialMotion === 'true' ? 'false' : 'true');

    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await expect(page.getByTestId('question-panel')).toBeVisible();
    await expect(page.getByRole('main')).toBeFocused();
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuemin', '0');
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuemax', '20');
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuetext', '0 of 20 questions answered');

    const counter = await page.getByTestId('question-counter').innerText();
    await page.keyboard.press('y');
    await expect(page.getByTestId('question-counter')).not.toHaveText(counter);
    await expect(page.getByTestId('progress-bar')).toHaveAttribute('aria-valuenow', '1');
    await expect(page.getByRole('button', { name: 'Undo last answer' })).toBeEnabled();
  });

  test('skip link should move focus to main content without navigating away', async ({ page }) => {
    await installApiMock(page);
    await page.goto('/');
    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await skipLink.focus();
    await skipLink.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Techinator', exact: true })).toBeVisible();
    await expect(page.getByTestId('not-found')).toHaveCount(0);
  });
});
