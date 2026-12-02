# Techinator

Think of a famous technologist, tool, language, company, or product. Techinator asks a few questions and tries to read your mind.

> **Status:** initial scaffold. Live links and complete setup instructions will be added during delivery.

## Architecture

- `web/` — Vite, React, TypeScript, Tailwind CSS, and client-side game engine.
- `api/` — Express API for aggregate game stats, moderated submissions, and explicitly opt-in networking.
- `shared/` — shared TypeScript contracts.
- `data/` — sourced dataset and JSON Schema.
- `tests/e2e/` — Playwright desktop and mobile coverage.

## Local development

Requirements: Node.js 22+ and npm 10+.

```sh
cp .env.example .env
npm ci
npx playwright install chromium
npm run dev
```

The web app runs on `http://localhost:5173`; the API runs on `http://localhost:10000`.

## Quality gates

```sh
npm run verify
npm run validate:data
npm run build
```

## Deployment

The web app targets Vercel and the API targets Render using `render.yaml`. Render's free PostgreSQL database **expires after approximately 30 days**; export important data and recreate or upgrade it before expiry.

See `DECISIONS.md` for architectural and operational decisions and `TODO.md` for delivery progress.
