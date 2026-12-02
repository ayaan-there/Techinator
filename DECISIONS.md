# Decisions and delivery log

## 2026-12-02 — Initial architecture

- Use npm workspaces for a small TypeScript monorepo: `web`, `api`, and shared engine/data contracts under `shared`; dataset remains in `data`.
- Keep gameplay entirely client-side and deterministic. The API is only for aggregate stats, moderated submissions, opt-in networking, and play counts.
- Use project-local OpenCode V2 Markdown subagents in `.opencode/agents/`, as specified by the current documentation at https://opencode.ai/docs/agents/.
- Use PostgreSQL in production and a deterministic in-memory repository for local unit tests; all SQL access goes through parameterized queries.
- Use original SVG artwork and CSS/Web Audio effects; no Akinator assets, branding, characters, or code.
- Require lint, unit tests, and Playwright e2e tests before every push/deployment. Initial phases include meaningful smoke coverage so this gate is active from the start.
- Credentials are never echoed or written to the repository. The first shell inspection did not inherit `VERCEL_TOKEN` or `RENDER_API_KEY`; deployment will also check existing CLI authentication and machine-level environment registration without exposing values.

Status: in progress.
