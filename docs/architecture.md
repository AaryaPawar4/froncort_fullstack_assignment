# Architecture

UnifiedPlatform is a shared-identity workspace with a unified React frontend and Express backend.

## Components

- **frontend/web** — single app on port 5173 (Support Hub + Review Console)
- **frontend/shared-ui** — shared auth, layout, and UI components
- **backend** — Express API (identity, tickets, PRs, audit, notifications)
- **MongoDB + Redis** — data stores (via Docker Compose locally)

## Runtime flow

1. User opens http://localhost:5173 and signs in once.
2. Backend sets httpOnly JWT cookies (access + refresh tokens).
3. The unified app routes to Support or Review modules based on org role.
4. Org switcher re-issues JWT with a new active org context.
5. All tenant-scoped queries filter by org from the verified session.

## Key modules

| Module | Routes | Purpose |
|--------|--------|---------|
| Identity | `/api/auth`, `/api/session` | Login, refresh, org switch |
| Tickets | `/api/tickets` | CRUD, comments, sharing |
| PRs | `/api/prs` | Review workflow, approvals |
| Audit | `/api/audit` | Unified audit log + CSV export |
| Notifications | `/api/notifications` | In-app bell + digest worker |
| Connections | `/api/connections` | Cross-org org connections |

## Roles

- **ORG_ADMIN** — full access to Support + Review
- **SUPPORT_AGENT** — Support Hub only
- **REVIEWER_APPROVER** — Support + Review + Audit
- **CROSS_ORG_GUEST** — shared tickets only (view + comment)
- **PLATFORM_SUPER_ADMIN** — full access in all orgs
