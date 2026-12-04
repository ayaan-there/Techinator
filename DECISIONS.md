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

Status: phases 1–4 implementation in progress.
