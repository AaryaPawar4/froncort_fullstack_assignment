# Architecture

UnifiedPlatform is a shared-identity workspace with a unified React frontend and Express backend.

## Components

- **frontend/web** — Single unified web application on port 5173 (Support Hub + Review Console)
- **frontend/support-hub** — Standalone Support Hub micro-frontend application
- **frontend/review-console** — Standalone Review & Audit Console micro-frontend application
- **frontend/shared-ui** — Shared auth providers (`AuthContext`), layout (`Layout`), components (`OrgSwitcher`, `NotificationBell`), and UI primitives
- **backend** — Express REST API (identity, tickets, PRs, audit logs, notifications, cross-org connections)
- **MongoDB + Redis** — Database and caching/session store (via Docker Compose locally)

## Runtime Flow

1. User opens `http://localhost:5173` and signs in once.
2. Backend sets `httpOnly` JWT cookies (short-lived access token + rotating refresh token).
3. The application routes to Support Hub or Review Console based on org role.
4. Org switcher re-issues JWT with a new `activeOrgId` context after verifying membership.
5. All tenant-scoped database queries filter by org derived strictly from the verified session.

## Key Modules

| Module | Routes | Purpose |
|--------|--------|---------|
| Identity | `/api/auth`, `/api/session` | Login, refresh, session verification, org switching |
| Tickets | `/api/tickets` | Ticket CRUD, comments, cross-org sharing |
| PRs | `/api/prs` | Pull Request workflow, multi-reviewer approvals, versioning |
| Audit | `/api/audit` | Append-only audit log timeline & CSV export |
| Notifications | `/api/notifications` | In-app bell notifications & AI digest background worker |
| Connections | `/api/connections` | Cross-org connection requests & management |

## Roles & Permissions (RBAC)

- **ORG_ADMIN** — Full access to Support Hub + Review Console within own organization.
- **SUPPORT_AGENT** — Support Hub ticket management only.
- **REVIEWER_APPROVER** — Full access to Support Hub, PR reviews/approvals, and Unified Audit Viewer.
- **CROSS_ORG_GUEST** — Restricted access to explicitly shared tickets/PRs from partner organizations (view & comment only).
- **PLATFORM_SUPER_ADMIN** — Global administrative access across all organizations.
