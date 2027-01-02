# Hamadryad Documentation

Hamadryad is a full-stack app for planning, visualizing, and tracking residential landscaping across multiple properties. See the [project README](../README.md) for a quick overview.

## Sections

- **[Architecture & Design](architecture/index.md)** — system overview, tech stack, data model, the GraphQL API contract, and visual design.
- **[Developer Guide](developer-guide/index.md)** — running the project locally, code layout, and deployment.
- **[User Guide](user-guide/index.md)** — using the application day to day.

## Other references

- [Product concept](../concept.md) — the original vision document for the full application.
- [Sprint roadmap](../plan.md) — sprint-by-sprint delivery plan for the whole project.
- [AWS deployment plan](developer-guide/aws-deployment-plan.md) — Sprints 14–21: moving to AWS with Cognito sign-in and CI/CD.
- [AWS account and domain setup](developer-guide/aws-account-setup.md) — one-time steps for accounts, sign-in, DNS, email and GitHub access.
- [Deploying to AWS](developer-guide/aws-deploy.md) — how merges reach dev and tags reach prod, migrations, and what to check when it fails.
- [Managing users](developer-guide/users.md) — inviting people, helping them back in, and removing access.
- [Backlog](https://github.com/WerlingM/hamadryad/issues) — GitHub issues for future tasks not yet scheduled in the roadmap.
- [Sprint 1 build notes](../sprint1.md) — implementation record and known gotchas for the foundation sprint.

## Current status

Sprints 1–13 are built: authentication, the GraphQL API, home and yard management with membership-based access control, the home map (street, satellite or plan view, with an imported lot boundary), garden beds drawn on the map with a comment log, a searchable shared plant catalog, plantings in beds with photos and comments, an irrigation sketch layer on the map, reports (maintenance calendar, cross-home planting candidates, purchase history, bed summary), plan symbols for every catalog species, plants arranged in beds on the map, site features (house, paving, lawn, existing trees) drawn around them, and printable planting plans for a property, yard or bed. Sprint 13 readied it for daily use: rate-limited sign-in, clean error messages, a production stack that serves the app and API from one address, and nightly backups. That completes the [roadmap](../plan.md); unscheduled ideas are [GitHub issues](https://github.com/WerlingM/hamadryad/issues).
