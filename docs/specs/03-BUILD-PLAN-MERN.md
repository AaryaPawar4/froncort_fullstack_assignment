# Build Plan — Phased Execution Order (MERN)

Give this to your AI coding tool as the execution sequence, alongside `01-PRD-MERN.md` and `02-ARCHITECTURE-MERN.md`. Each phase should end with something runnable/testable before the next phase starts — don't let the agent build Dashboard 2 before Phases 0–3 are solid, since everything depends on identity + isolation being correct first.

## Phase 0 — Scaffolding
- Create the folder structure exactly as in `02-ARCHITECTURE-MERN.md` §3 (`project/backend`, `project/frontend/support-hub`, `project/frontend/review-console`, `project/frontend/shared-ui`).
- Root `package.json` with npm/pnpm workspaces (or keep it simple: three independent `package.json`s if you don't want workspaces).
- `docker-compose.yml` for local MongoDB + Redis.
- Mongoose models from §4 of the architecture doc.
- Seed script (`backend/src/scripts/seed.js`): 2 organizations, 1 accepted `OrgConnection`, 4–5 users spanning all roles, a handful of tickets/PRs, at least one ticket explicitly shared cross-org.

## Phase 1 — Identity Module (Express)
- `POST /api/auth/signup`, `POST /api/auth/login` (bcrypt hash/compare).
- JWT access token (short TTL) + refresh token issuance; refresh rotation; Redis (or Mongo `RefreshToken` collection) tracks valid/revoked tokens.
- Cookie set on the parent domain so both frontend apps can read it.
- `POST /api/session/switch-org` — validates membership, re-issues JWT with new `activeOrgId`.
- `POST /api/auth/logout-all` — revokes all refresh tokens for the user (logout-everywhere).
- **Tests (`identity.test.js`):** login/logout, refresh rotation, revoked token rejected on reuse, org-switch rejects non-member org.

## Phase 2 — Shared Auth/RBAC Middleware
- `requireAuth.js` — verifies JWT, attaches `req.user`.
- `requireOrgContext.js` — derives `orgId` strictly from the verified session, never from `req.params`/`req.body`.
- `requireRole.js` — checks org role (and app-specific role) against the route's requirement.
- **Tests:** middleware rejects missing/expired/invalid tokens; rejects role mismatch.

## Phase 3 — Support Hub Backend + Isolation (the mandatory BOLA phase)
- Ticket CRUD, comments, attachments (local disk storage is fine for the assignment).
- All reads/writes go through `tickets.service.js`, always scoped by `orgId` from `requireOrgContext`.
- Audit log write (via `audit.service.js`) on every mutation.
- Feature flags per org, checked in middleware.
- **`tickets.bola.test.js` (mandatory):** authenticate as Org A, attempt GET/PATCH/DELETE on an Org B ticket's `_id` → expect 403/404 on every verb.

## Phase 4 — Support Hub Frontend (React)
- `frontend/support-hub`: Login page (talks to Identity module), ticket list/detail, comments, org switcher UI, feature-flag-gated UI elements.
- Pull shared components (org switcher, tables, buttons) from `frontend/shared-ui`.
- Confirm the app runs and is deployable independently (`npm run build && npm run preview` from within `frontend/support-hub` alone).

## Phase 5 — Cross-Org Sharing (Tickets)
- `OrgConnection` request/approve/revoke endpoints.
- Explicit ticket-share endpoint to a user in a connected org.
- Cross-Org Guest role wired: view + comment only, scoped strictly to shared tickets.
- **Tests:** guest cannot see non-shared tickets; guest cannot edit/delete; revoking a connection removes access as documented (decide + document whether revoking also revokes existing shares).

## Phase 6 — Review & Audit Console Backend (PRs)
- PR model + status state machine (`draft → in-review → approved/rejected → merged`).
- Multi-reviewer approval flow, configurable N-approvals, "request changes" blocks approval.
- Versioning: new `PRVersion` document on edit-after-review-started; diff (a simple JSON/text diff library is enough).
- Reviewer/Approver role wired to both PR actions and ticket review access.
- **Tests:** approval-count logic, request-changes blocks merge, version created correctly.

## Phase 7 — Review & Audit Console Frontend (React)
- `frontend/review-console`: Login (shared identity), PR list/detail with diff view, approval UI, unified audit viewer (filters: org, user, date range, action type; CSV export).
- Confirm independently deployable/startable, same as Phase 4.

## Phase 8 — Unified Audit Viewer Backend + Append-Only Enforcement
- Query endpoint combining ticket and PR audit events with filters + CSV export.
- Enforce append-only at the MongoDB level (custom role with only `insert`/`find` on `auditlogs`) plus a Mongoose pre-hook guard as a second layer.
- **`audit.appendonly.test.js` (mandatory):** attempt a raw update/delete against the `auditlogs` collection using the app's DB credentials and assert it's rejected — not just blocked by application code.

## Phase 9 — Cross-Org PR Sharing
- Same pattern as Phase 5, applied to PRs.
- **Tests:** same isolation guarantees, applied to PRs.

## Phase 10 — AI Progress Tracker
- `workers/digest.worker.js`: scheduled job (node-cron or BullMQ repeatable job against Redis) — not computed on page load.
- Digest content strictly scoped to the user's own org(s) + explicitly shared items.
- In-app notification bell (list + mark-as-read) in both frontend apps or a shared component.
- **`digest.leak.test.js` (mandatory):** seed Org A/B data, generate an Org A user's digest, assert zero Org B identifiers appear anywhere in the digest output or the LLM prompt text.

## Phase 11 — Polish, Deployability, Docs
- Confirm both `frontend/support-hub` and `frontend/review-console` can be built/started/deployed independently of each other.
- `project/docs/`: architecture.md (reuse the diagram from `02-ARCHITECTURE-MERN.md`), setup.md (exact local run steps: docker-compose up, seed script, start backend, start each frontend), limitations.md.
- Record ~2 min demo video (login → org switch → ticket → BOLA 403 demo → PR approval → unified audit → digest/notification bell).
- Write the required note on which AI/agentic coding tool was used, with reasoning + pros/cons.

## Suggested Time-Boxing
| Phases | Focus | Est. effort |
|---|---|---|
| 0–2 | Identity, auth, RBAC | 20% |
| 3–5 | Support Hub backend + frontend + sharing | 30% |
| 6–9 | Review Console backend + frontend + PR sharing | 30% |
| 10 | AI digest | 10% |
| 11 | Docs, deploy, video | 10% |

## Non-Negotiables Checklist
- [ ] `tickets.bola.test.js` passing.
- [ ] `digest.leak.test.js` passing.
- [ ] Audit log append-only enforced at the MongoDB permission level (not just app code).
- [ ] Logout-everywhere verified by test.
- [ ] `frontend/support-hub` and `frontend/review-console` independently buildable/deployable.
- [ ] Seed data ships out of the box (2 orgs, 1 connection, sample tickets/PRs, one shared item).
