---
name: project-status
description: Where development left off (as of 2026-11-08) and what to pick up next
metadata:
  type: project
---
**As of 2026-11-08:** Sprints 1–3 merged to `main`. Sprint 4 (bed drawing) committed on branch `feature/sprint4-beds` (not pushed, not merged): API verified via scripted GraphQL calls; next step is the user's browser walkthrough of the drawing flow, then merge to `main`. Open question: whether to strip the Co-Authored-By line from the pushed Sprint 3 commit (needs a force-push of `main`).

**New machine setup gotchas:**
- `.env` is gitignored — recreate from `.env.example` (DB credentials, JWT secrets, SEED_ADMIN_*).
- Use podman / podman compose, not docker.
- Run `pnpm install`, start db, `pnpm db:migrate`, `pnpm seed`. If Prisma client is missing (pnpm `allowBuilds` blocks postinstall), run `pnpm --filter @hamadryad/api exec prisma generate`.

**Why:** Development is moving between computers; this is the handoff point.
**How to apply:** Read alongside [[project_overview]] and [[project_stack]] before starting Sprint 2 work.
