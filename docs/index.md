# Hamadryad Documentation

Hamadryad is a full-stack app for planning, visualizing, and tracking residential landscaping across multiple properties. See the [project README](../README.md) for a quick overview.

## Sections

- **[Architecture & Design](architecture/index.md)** — system overview, tech stack, data model, the GraphQL API contract, and visual design.
- **[Developer Guide](developer-guide/index.md)** — running the project locally, code layout, and deployment.
- **[User Guide](user-guide/index.md)** — using the application day to day.

## Other references

- [Product concept](../concept.md) — the original vision document for the full application.
- [Sprint roadmap](../plan.md) — sprint-by-sprint delivery plan for the whole project.
- [Backlog](developer-guide/backlog.md) — future tasks not yet scheduled in the roadmap.
- [Sprint 1 build notes](../sprint1.md) — implementation record and known gotchas for the foundation sprint.

## Current status

Sprints 1–11 are built: authentication, the GraphQL API, home and yard management with membership-based access control, the home map (street or satellite base map with an imported lot boundary), garden beds drawn on the map with a comment log, a searchable shared plant catalog, plantings in beds with photos and comments, an irrigation sketch layer on the map, reports (maintenance calendar, cross-home planting candidates, purchase history, bed summary), plan symbols for every catalog species, plants arranged in beds on the map, and site features (house, paving, lawn, existing trees) drawn around them. Next is Sprint 12, the plan view and printable sheet that finish illustrated planting plans, then Sprint 13, polish and production hardening; see the [roadmap](../plan.md). Unscheduled ideas are in the [backlog](developer-guide/backlog.md).
