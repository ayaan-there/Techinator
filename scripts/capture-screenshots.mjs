import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const baseUrl = process.env.SCREENSHOT_URL ?? 'http://127.0.0.1:4173';
const outputDirectoryUrl = new URL('../docs/screenshots/', import.meta.url);
const outputDirectory = fileURLToPath(outputDirectoryUrl);
const screenshotPath = (name) => fileURLToPath(new URL(name, outputDirectoryUrl));
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const server = process.env.SCREENSHOT_URL ? null : spawn(npmCommand, ['run', 'dev', '-w', '@techinator/web', '--', '--host', '127.0.0.1', '--port', '4173'], {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  stdio: 'ignore',
  shell: true,
});

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {
      // The dev server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Web server did not start for screenshots.');
}

try {
  await mkdir(outputDirectory, { recursive: true });
  await waitForServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(baseUrl);
  await page.getByRole('heading', { name: 'Techinator', exact: true }).waitFor();
  await page.screenshot({ path: screenshotPath('landing.png'), fullPage: true });

  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.getByRole('progressbar').waitFor();
  await page.screenshot({ path: screenshotPath('game.png'), fullPage: true });

  await page.goto(`${baseUrl}/#/leaderboard`);
  await page.getByRole('heading', { name: /Stump leaderboard/i }).waitFor();
  await page.screenshot({ path: screenshotPath('leaderboard.png'), fullPage: true });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await mobile.goto(baseUrl);
  await mobile.getByRole('heading', { name: 'Techinator', exact: true }).waitFor();
  await mobile.screenshot({ path: screenshotPath('mobile-landing.png'), fullPage: true });

  await browser.close();
  console.log('Captured landing, game, leaderboard and mobile screenshots in docs/screenshots/.');
} finally {
  if (server && !server.killed) server.kill('SIGTERM');
}
