import { chromium } from '@playwright/test';

const baseUrl = (process.env.SMOKE_URL ?? 'https://techinator.vercel.app').replace(/\/$/, '');
const browser = await chromium.launch();
const failures = [];

async function playRound(page, label) {
  await page.goto(`${baseUrl}/#/play`);
  await page.getByTestId('question-panel').waitFor({ timeout: 30_000 });
  for (let step = 0; step < 22; step += 1) {
    if (await page.getByTestId('guess-panel').isVisible().catch(() => false)) break;
    await page.getByTestId('answer-unknown').click();
  }
  await page.getByTestId('guess-panel').waitFor({ timeout: 15_000 });
  const guess = (await page.getByTestId('guess-name').innerText()).trim();
  if (!guess) throw new Error(`${label}: blank guess`);
  await page.getByTestId('guess-yes').click();
  await page.getByRole('heading', { name: /I read you/i }).waitFor({ timeout: 15_000 });
  console.log(`${label}: won with ${guess}`);
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const homeResponse = await desktop.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  if (!homeResponse?.ok()) throw new Error(`Home returned ${homeResponse?.status()}`);
  await desktop.getByRole('heading', { name: 'Techinator', exact: true }).waitFor();
  await desktop.getByTestId('play-count').waitFor();
  console.log('Desktop landing: ok');

  await playRound(desktop, 'Desktop game');
  await desktop.goto(`${baseUrl}/#/leaderboard`);
  await desktop.getByRole('heading', { name: /Stump leaderboard/i }).waitFor();
  await desktop.goto(`${baseUrl}/#/about`);
  await desktop.getByRole('heading', { name: /A little math/i }).waitFor();
  console.log('Desktop navigation: ok');

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mobile.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await mobile.getByRole('heading', { name: 'Techinator', exact: true }).waitFor();
  await playRound(mobile, 'Mobile game');
  console.log('Mobile game: ok');

  const og = await fetch(`${baseUrl}/api/og?name=Linus%20Torvalds&questions=8&variant=win`);
  if (!og.ok) throw new Error(`OG endpoint returned ${og.status}`);
  const contentType = og.headers.get('content-type') ?? '';
  const bytes = new Uint8Array(await og.arrayBuffer());
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (!contentType.includes('image/png') || !isPng) throw new Error(`OG endpoint returned ${contentType} instead of PNG`);
  const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
  const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
  if (width !== 1200 || height !== 630) throw new Error(`OG image is ${width}x${height}`);
  console.log(`Share image: ${width}x${height} PNG, ${bytes.length} bytes`);
} catch (error) {
  failures.push(error instanceof Error ? error.message : String(error));
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(`Live smoke failed: ${failures.join('; ')}`);
  process.exitCode = 1;
} else {
  console.log('Live smoke passed.');
}
