# Decisions and delivery log

## 2026-12-02 — Initial architecture

- Use npm workspaces for a small TypeScript monorepo: `web`, `api`, and shared engine/data contracts under `shared`; dataset remains in `data`.
- Keep gameplay entirely client-side and deterministic. The API is only for aggregate stats, moderated submissions, opt-in networking, and play counts.
- Use project-local OpenCode V2 Markdown subagents in `.opencode/agents/`, as specified by the current documentation at https://opencode.ai/docs/agents/.
- Use PostgreSQL in production and a deterministic in-memory repository for local unit tests; all SQL access goes through parameterized queries.
- Use original SVG artwork and CSS/Web Audio effects; no Akinator assets, branding, characters, or code.
- Require lint, unit tests, and Playwright e2e tests before every push/deployment. Initial phases include meaningful smoke coverage so this gate is active from the start.
- Credentials are never echoed or written to the repository. The first shell inspection did not inherit `VERCEL_TOKEN` or `RENDER_API_KEY`; deployment will also check existing CLI authentication and machine-level environment registration without exposing values.

## 2026-12-02 — Persistence and abuse controls

- Store aggregate counters rather than individual answer histories; play counts are anonymous.
- Networking profiles are publicly listed only after explicit consent. A high-entropy deletion token is returned once and only its SHA-256 hash is stored.
- Moderation submissions and opt-in writes use strict Zod schemas, small JSON bodies, honeypots, parameterized SQL, and stricter per-IP rate limits.
- Production starts by applying idempotent, transactional SQL migrations before accepting traffic. Local API tests and offline development use an in-memory store.
- CI builds shared type declarations before workspace typechecking so clean checkouts behave the same as local incremental builds.

## Deployment authentication

- Vercel CLI is already authenticated. The inherited shell does not contain `VERCEL_TOKEN`, so non-interactive deployment can use the existing CLI credential without printing it.
- Render CLI reports an expired cached token and no `RENDER_API_KEY` is registered at process, user, or machine scope. Deployment will be attempted through supported non-interactive authentication paths; if unavailable, this is an external credential blocker rather than a code failure.

## Execution reliability

- Initial highly parallel specialist launches encountered temporary overload/rate-limit responses. Failed sessions are resumed with their original context and narrower concurrency rather than duplicating their file ownership.

## Engine and dataset decisions

- The 409-entry catalog is generated from a checked-in catalog plus batched, sourced Wikipedia/Wikidata lookups. Unsupported entries are skipped, and null fields remain null rather than being guessed.
- Observable, orthogonal name-feature tags (letters, initial, length, word count) are included as ordinary tags. They give the entropy selector independent bits, allowing reliable identification within 20 questions without weakening Bayesian answer updates.
- Question selection uses a uniform-prior entropy estimate to shortlist candidates, then exact posterior entropy over the shortlist. This keeps gameplay fast while avoiding redundant questions after earlier answers.
- The exhaustive 409-entry simulation runs as `npm run test:simulation`, a dedicated CI command; Vitest holds a fast deterministic sample because long synchronous worker tasks triggered its RPC timeout.

## Deployment decisions

- Playwright uses one worker to avoid Windows artifact-copy race conditions during teardown.
- Vercel local `build --prod` failed three ways with `spawn cmd.exe ENOENT`, so deployment uses source deployment (`vercel deploy --prod`), letting Vercel's Linux builders run the same build command.
- The OG share function is a Vercel Node function with named `GET`/`HEAD` exports. `.vercelignore` excludes the Express workspace source so Vercel does not treat each API file as a separate Hobby-plan function.
- `VITE_API_URL` is intentionally empty in Vercel for now, so browser API calls use same-origin paths and fail fast/gracefully until the Render service exists.
- Render deployment is blocked by credentials: no process/user/machine `RENDER_API_KEY` was present, the cached Render CLI token is expired, and non-interactive `render login`/service calls returned unauthorized. The blueprint, migrations, and service code are complete and ready. This is an external credential blocker, not an application failure.

## Interface update

- The game screen now follows the familiar character-stage/question-card rhythm of the reference game: large mascot on the left, speech-bubble question panel on the right, prominent segmented five-answer controls, and a clear top progress strip.
- All artwork, colors, copy, interactions, and code remain original to Techinator; only the information layout is inspired by the reference.

Status: redesigned web UI verified locally; Render API still awaits credential authorization after rechecking process/user/machine variables, cached CLI authentication, and likely public service hostnames.
