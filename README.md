# Hamadryad

A full-stack app for planning, visualizing, and tracking residential landscaping across multiple properties — replacing notebooks and spreadsheets with a shareable, map-first, queryable tool. Built around a visual yard map (MapLibre), a shared native-plant catalog, and per-bed planting logs with photos and comments.

Node.js/TypeScript (Apollo Server + Pothos + Prisma) backend, React (Vite + Apollo Client) frontend, PostgreSQL + PostGIS, all wired together as a pnpm workspaces monorepo.

## Status

Sprints 1–13 are built: homes and yards on a map, garden beds, a shared native-plant catalog, plantings with photos, irrigation and site sketches, reports, printable planting plans, and a production setup with backups. See the [documentation index](docs/index.md#current-status) for details.

## Quick start

```bash
cp .env.example .env    # then fill in real secrets
pnpm install
podman compose -f docker-compose.yml -f docker-compose.dev.yml up db
pnpm db:migrate && pnpm seed
pnpm dev
```

For prerequisites, the full setup walkthrough, and day-to-day scripts, see the [Developer Guide](docs/developer-guide/index.md). To run it for real (environment variables, seeding accounts, upgrades, backups), see [Deployment](docs/developer-guide/deployment.md).

## Documentation

Start at the [documentation index](docs/index.md) — it covers architecture and data model, the developer guide, and the user guide. See also the [product concept](concept.md) and [sprint roadmap](plan.md).
