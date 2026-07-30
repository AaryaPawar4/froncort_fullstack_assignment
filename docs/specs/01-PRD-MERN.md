# PRD — Unified Org Workspace (MERN Stack)
### Support Hub + Review & Audit Console, shared identity layer

## 1. Purpose
Build a single product experience made of two dashboards that share one identity layer:
- **Dashboard 1: Support Hub** — ticketing system.
- **Dashboard 2: Review & Audit Console** — PR review workflow + unified audit trail.

Stack: **MongoDB, Express, React, Node.js**. Both dashboards read from one Identity/Org service (an Express module/service). Neither dashboard owns identity data directly. Treat every bullet below as a testable requirement.

## 2. Actors / Roles
| Role | Scope |
|---|---|
| Org Admin | Full control within own org, both dashboards |
| Support Agent | Dashboard 1 only, own org's tickets |
| Reviewer / Approver | Both dashboards — PR review, ticket review, unified audit viewer |
| Cross-Org Guest | Only explicitly shared tickets/PRs from a partner org, view+comment only |
| Platform Super Admin | Manages orgs, cross-org connections, global settings |

A user can belong to multiple organizations. Each membership carries an **org role**; app-specific behavior is layered on top (RBAC = org role × app context).

## 3. Shared Identity & Auth
- Email + password auth (bcrypt hash, never plaintext).
- Central Identity/Org Express service/module is the single source of truth for `User`, `Organization`, `Membership` documents.
- Both dashboards are subdomains of one parent domain (e.g. `support.app.local`, `review.app.local`). A cookie set on the parent domain (`.app.local`) is readable by both — this is the session-sync mechanism. Use httpOnly, secure, SameSite=Lax cookies carrying a JWT access token (short TTL, ~15 min) + a rotating refresh token tracked server-side in Redis (or a Mongo `RefreshToken` collection if you skip Redis) so it can be revoked.
- **Org switcher**: endpoint/UI to change "active org" context; re-issues JWT with new `activeOrgId` claim after verifying membership.
- **Logout-everywhere**: single action invalidates all refresh tokens for that user server-side, so both dashboards lose access immediately.

## 4. Dashboard 1 — Support Hub
- Ticket CRUD: title, description, status, priority, assignee, comments, attachments (local disk or S3-compatible mock is fine).
- **Tenant isolation at the query layer** — every Mongoose query filtered by `orgId` derived from the authenticated session/JWT, never from client input. Enforced through one shared data-access layer, not repeated per-route.
- **BOLA test is mandatory**: authenticate as Org A, attempt to fetch/update/delete a ticket `_id` belonging to Org B via direct API call → must return 403/404, never data.
- Append-only audit log entry on every mutation (create/update/delete/comment/status-change/share).
- Per-tenant feature flags (simple `FeatureFlag` collection keyed by org, checked in middleware).
- **Ticket sharing across orgs**: a ticket can be explicitly shared with specific user(s) from another (connected) org. Shared users can view/comment on *only that ticket*.
- Reviewer/Approver role can view & act on tickets in Support Hub in addition to PR duties.

## 5. Dashboard 2 — Review & Audit Console
- PR entity: title, description, status (`draft → in-review → approved/rejected → merged`), organization, author, reviewers[].
- Approval workflow: multiple reviewers, configurable "requires N approvals," reviewers can "request changes" (blocks approval until addressed).
- **Versioning**: edits made after review has started create a new version document, with a diff view against the previous version.
- **Unified audit viewer**: searchable/filterable (org, user, date range, action type) timeline spanning both dashboards, exportable as CSV.
- Reviewer/Approver has access to both PR workflow and unified audit viewer.

## 6. Cross-Org Collaboration
- `OrgConnection` document: requested → approved/rejected → revocable by either side at any time.
- Once connected, either org can share **individual** tickets or PRs — never blanket workspace access.
- Cross-Org Guest sees only what's explicitly shared; view + comment only, no edit/delete, no access to unshared content.
- All sharing/connection actions are audit-logged.

## 7. AI Progress Tracker
- Per-user personalized digest, e.g. "You have 4 tickets assigned to you, 1 overdue," "2 PRs waiting on your review, oldest 3 days idle."
- Computed by a **background job** (node-cron or Bull/BullMQ + Redis) on a schedule (e.g. every morning, or every N hours) — never computed on page load.
- In-app notification bell (minimum: list of digest/notification items, mark-as-read).
- Digest scoping: only the user's own org(s) data + anything explicitly shared with them — **never** cross-org data. Needs a dedicated automated test.

## 8. Non-Functional Requirements (mandatory, each needs an automated test)
1. Org-scoping isolation holds under direct API calls with manipulated IDs (BOLA test).
2. AI digest generation never leaks cross-org data.
3. Audit log is append-only, enforced at the database level — in MongoDB: a dedicated DB user/role granted only `insert` (and `find`) on the `auditlogs` collection, no `update`/`remove`; or a Mongoose pre-hook + schema-level guard as a second layer.
4. Both dashboards independently deployable (separate `frontend/support-hub` and `frontend/review-console` builds; backend can stay one Express service or split into modules run independently).
5. Session sync and token revocation both need automated tests.

## 9. Extended / Optional Scope (only after core is solid)
- GitHub webhook integration mirroring a real PR's status.
- Email/push delivery of AI digests.
- Advanced audit analytics / anomaly detection.
- Custom org onboarding / admin console.

## 10. Deliverables Checklist
- [ ] Source repo (GitHub) with seed data: ≥1 sample org (ideally 2+), 1 accepted cross-org connection, sample tickets/PRs demonstrating isolation and sharing out of the box.
- [ ] Hosted public URL for both dashboards + test credentials for ≥2 organizations.
- [ ] `/docs` folder: architecture diagram, local setup guide, known limitations & future improvements.
- [ ] ~2 min demo video.
- [ ] Note on which AI/agentic coding tool was used, with reasoning + pros/cons.

## 11. Evaluation Focus
- Secure multi-tenant architecture with shared identity.
- Correct session sync + token lifecycle.
- Verified tenant/cross-org isolation (automated).
- Production-grade audit logging + RBAC.
- Clear reasoning/communication, ability to work under open-ended constraints.
