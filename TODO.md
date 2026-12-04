# Techinator delivery checklist

- [x] Phase 0 — Inspect environment, current OpenCode agent docs, repository, CLIs, and available credentials; record decisions.
- [x] Phase 1 — Scaffold monorepo, tooling, CI, README skeleton, baseline lint/unit/e2e tests; commit and push.
- [x] Phase 2 — Research and validate 300+ entry dataset; build and test probabilistic question engine; commit and push.
- [x] Phase 3 — Build accessible responsive UI, mascot, screens, sounds, and themed packs; verify and push.
- [x] Phase 4 — Build API, Render Postgres migrations, opt-in networking, viral/share/SEO features, and launch copy; verify and push.
- [x] Phase 5 — Complete unit/e2e suites and security review; fix all failures; verify and push.
- [ ] Phase 6 — Deploy Render API/Postgres and Vercel web, configure CORS, and smoke-test live URLs. Vercel deployed and smoke-tested; Render blocked by missing/expired credentials (documented in DECISIONS.md).
- [x] Phase 7 — Finalize README with live links, architecture, local development, entry contributions, and screenshots; final verification and push.

## Quality gates

- Lint, unit tests, and e2e tests must pass before every push and deployment.
- Dataset: 300+ validated entries; truthful simulation success >=90% within 20 questions, plus noisy-answer coverage.
- Never print or commit secrets. Keep credentials out of logs and source control.
