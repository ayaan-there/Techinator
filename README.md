# Techinator

Think of a famous technologist, tool, language, company, or product. Techinator asks yes/no-style questions, follows the evidence, and tries to read your mind.

> **Live web app:** [https://techinator.vercel.app](https://techinator.vercel.app)
>
> **Live API:** not deployed — Render authentication is unavailable in this environment. The `render.yaml` blueprint, migrations, and API are ready; see `DECISIONS.md` and the manual steps below. The web app degrades gracefully while API-backed extras are unavailable.

Techinator is an original project. Its robot-genie mascot, SVG artwork, copy, and code were created for this repository and do not use Akinator assets, branding, characters, or source code.

## What it does

- Client-side probabilistic guessing over **409 source-backed technology entries**, with instant answers and no gameplay round trips.
- Five honest answers: **Yes**, **Probably**, **Don't know**, **Probably not**, **No**.
- Entropy-guided question choice, no repeated questions, undo, wrong-guess recovery, and a 20-question limit.
- Themed packs: Indian Tech, AI Pioneers, Programming Languages, Startup Founders, and Dev Tools.
- Original animated circuit-turban robot-genie, keyboard shortcuts, reduced-motion support, muted-by-default sounds, and mobile-first accessible UI.
- Anonymous play counts, aggregate "people picked this too" stats, a Hall of Stumps, moderated entry submissions, and optional opt-in Tech Circle profiles with one-click deletion.
- Dynamic 1200×630 share images, Web Share/social share links, UTM copy-links, challenge URLs, SEO metadata, sitemap, and robots.txt.

## Architecture

| Path | Responsibility |
| --- | --- |
| `web/` | Vite + React + TypeScript + Tailwind frontend, game engine, SVG mascot, and screens. Deployed to Vercel. |
| `api/` | Express + TypeScript API for counts, aggregate stats, moderation, leaderboards, and opt-in networking. Deployed to Render. `api/og.js` is the Vercel share-image function. |
| `shared/` | Shared TypeScript contracts. |
| `data/` | Sourced dataset, JSON Schema, source map, and generated bibliography. |
| `scripts/` | Dataset build/validation, full engine simulation, and screenshot capture. |
| `tests/e2e/` | Playwright desktop and mobile coverage. |

Game logic runs locally from `data/entries.json`. The API stores only anonymous counts, aggregate results, moderation submissions, and data users explicitly choose to submit.

### API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Liveness probe. |
| `GET` | `/api/stats` | Anonymous play count. |
| `POST` | `/api/plays` | Increment the anonymous play count. |
| `POST` | `/api/results` | Record a win/stump aggregate. |
| `GET` | `/api/entries/:id/stats` | Pick and stump counts for one entry. |
| `GET` | `/api/leaderboard/stumps` | Hall of Stumps. |
| `POST` | `/api/submissions` | Queue a new entry for moderation. |
| `POST` | `/api/network` | Opt in to the Tech Circle. |
| `GET` | `/api/network` | List opted-in profiles with optional filters. |
| `DELETE` | `/api/network` | Delete a profile using the one-time token. |

Writes use strict validation, small JSON bodies, honeypots, and per-IP rate limits. Networking stores only submitted fields; a high-entropy token is returned once, and only its SHA-256 hash is retained.

## Live screenshots

![Techinator landing page](docs/screenshots/landing.png)

![Techinator game screen](docs/screenshots/game.png)

![Techinator stump leaderboard](docs/screenshots/leaderboard.png)

![Techinator mobile landing page](docs/screenshots/mobile-landing.png)

## Run locally

Requirements: Node.js 22+, npm 10+.

```sh
cp .env.example .env
npm ci
npx playwright install chromium
npm run dev
```

- Web: `http://localhost:5173`
- API: `http://localhost:10000`

Without `DATABASE_URL`, the API uses a non-persistent in-memory store for local development. Production requires PostgreSQL and applies idempotent migrations on startup.

## Quality gates

```sh
npm run lint
npm run test:unit
npm run test:simulation
npm run validate:data
npm run test:e2e
npm run build
```

`npm run verify` runs lint, unit tests, the full 409-entry engine simulation, and Playwright e2e tests. The truthful simulation must guess at least 90% of entries within 20 questions; a second pass injects 10% random answer noise.

## Add or correct an entry

1. Add a candidate to the appropriate `scripts/catalog/*.mjs` group with a Wikipedia/Wikidata title, accurate type, aliases, and meaningful tags.
2. Add an official or reputable source URL to `data/SOURCES.md`.
3. Run `npm run build:data` to retrieve and verify source facts.
4. Run `npm run validate:data && npm run test:simulation && npm run verify`.
5. Commit the regenerated `data/entries.json`, source map, and bibliography.

Do not hand-edit generated facts. Unsupported entries are skipped rather than invented.

## Deployment

- Web: the root `vercel.json` builds `web/dist` and deploys the `/api/og` share-image function. The live production alias is `https://techinator.vercel.app`.
- API/database: `render.yaml` defines the `techinator-api` web service and `techinator-db` PostgreSQL database. Render's free database **expires after roughly 30 days**; export important data or upgrade before expiry.
- Source deployment is used because this Windows environment cannot run `vercel build --prod` (`spawn cmd.exe ENOENT`). Vercel runs the identical build command on its Linux builders.

### Manual Render steps still required

Render credentials were unavailable in the build environment, so the API was not deployed. To finish it:

1. Run `render login` (or set `RENDER_API_KEY`) and confirm `render whoami` succeeds.
2. Run `render blueprints validate render.yaml`.
3. Connect this repository to a new Render Blueprint instance (Dashboard → New → Blueprint), or use your available Render CLI blueprint workflow.
4. Set the service's `WEB_ORIGIN` to `https://techinator.vercel.app`.
5. Copy the Render service URL, set `VITE_API_URL` to that URL in Vercel (`vercel env add VITE_API_URL production`), and redeploy the web app.
6. Confirm `GET /health` on the Render URL, then run `node scripts/smoke-live.mjs` against the Vercel URL.

CI runs lint, unit tests, the exhaustive engine simulation, Playwright e2e tests, and a production build on every push to `main`. See `DECISIONS.md` for operational decisions and `TODO.md` for delivery progress.

### Verification scripts

```sh
npm run verify            # lint + unit + simulation + 40 e2e tests
npm run validate:data     # JSON Schema and uniqueness checks
node scripts/capture-screenshots.mjs
node scripts/smoke-live.mjs
```
