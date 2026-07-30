# Architecture — Unified Org Workspace (MERN)

## 1. High-Level Topology

```
                        ┌─────────────────────────┐
                        │   Identity/Org Module    │
                        │  (Express: Auth, Users,  │
                        │   Orgs, Memberships,     │
                        │   Connections, Sessions) │
                        └───────────┬─────────────┘
                                    │  shared MongoDB
              ┌─────────────────────┼─────────────────────┐
              │                                            │
   ┌──────────▼──────────┐                     ┌───────────▼───────────┐
   │  Support Hub (React)  │                     │ Review & Audit Console│
   │  support.app.local     │                     │  (React)              │
   │  Tickets, Comments,   │                     │  review.app.local     │
   │  Attachments, Flags   │                     │  PRs, Versions,       │
   │                       │                     │  Approvals, Audit UI  │
   └──────────┬────────────┘                     └───────────┬───────────┘
              │                                              │
              └───────────────────┬──────────────────────────┘
                                   │  REST API (single Express backend,
                                   │  modularized by domain)
                          ┌────────▼────────┐
                          │  Audit Module    │ (append-only, Mongo collection)
                          └────────┬─────────┘
                                   │
                          ┌────────▼────────┐
                          │  MongoDB          │
                          │  Redis (sessions,  │
                          │  token blocklist,  │
                          │  job queue)        │
                          └───────────────────┘
                                   │
                          ┌────────▼────────┐
                          │ Background Worker │ → AI Digest job (node-cron/Bull)
                          └───────────────────┘
```

**Key principle:** identity, tenant isolation, and audit are cross-cutting modules used by both dashboards — not duplicated logic per dashboard.

## 2. Stack
- **Frontend:** React (Vite recommended over CRA), React Router, Tailwind CSS. Two separate React apps (`frontend/support-hub`, `frontend/review-console`) so they're independently deployable, sharing a component package (`frontend/shared-ui`).
- **Backend:** Node.js + Express, modularized by domain (`identity`, `tickets`, `prs`, `audit`), one shared data-access layer per domain.
- **Database:** MongoDB via Mongoose.
- **Cache/session/queue:** Redis (refresh-token blocklist, session data, BullMQ job queue for the AI digest worker).
- **Auth:** JWT access token (short TTL) + rotating refresh token, httpOnly cookie scoped to the parent domain.
- **AI:** Any LLM API, called only from the background digest worker.

## 3. Folder Structure (as requested: `project/frontend`, `project/backend`)

```
project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                  # mongoose connection
│   │   │   └── redis.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Organization.js
│   │   │   ├── Membership.js
│   │   │   ├── OrgConnection.js
│   │   │   ├── Ticket.js
│   │   │   ├── TicketShare.js
│   │   │   ├── Comment.js
│   │   │   ├── PullRequest.js
│   │   │   ├── PRVersion.js
│   │   │   ├── AuditLog.js
│   │   │   ├── FeatureFlag.js
│   │   │   └── RefreshToken.js
│   │   ├── modules/
│   │   │   ├── identity/
│   │   │   │   ├── identity.routes.js
│   │   │   │   ├── identity.controller.js
│   │   │   │   ├── identity.service.js       # login, signup, org-switch, logout-everywhere
│   │   │   │   └── identity.test.js
│   │   │   ├── tickets/
│   │   │   │   ├── tickets.routes.js
│   │   │   │   ├── tickets.controller.js
│   │   │   │   ├── tickets.service.js        # org-scoped queries live here
│   │   │   │   ├── tickets.share.js
│   │   │   │   └── tickets.bola.test.js      # the mandatory BOLA test
│   │   │   ├── prs/
│   │   │   │   ├── prs.routes.js
│   │   │   │   ├── prs.controller.js
│   │   │   │   ├── prs.service.js
│   │   │   │   ├── prs.versioning.js
│   │   │   │   └── prs.test.js
│   │   │   └── audit/
│   │   │       ├── audit.routes.js
│   │   │       ├── audit.controller.js
│   │   │       ├── audit.service.js          # writeAudit(event) — the only write path
│   │   │       └── audit.appendonly.test.js
│   │   ├── middleware/
│   │   │   ├── requireAuth.js
│   │   │   ├── requireOrgContext.js
│   │   │   ├── requireRole.js
│   │   │   └── errorHandler.js
│   │   ├── workers/
│   │   │   ├── digest.worker.js              # scheduled job, not on page load
│   │   │   ├── digest.service.js
│   │   │   └── digest.leak.test.js           # the mandatory cross-org leak test
│   │   ├── utils/
│   │   │   ├── jwt.js
│   │   │   └── password.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── docker-compose.yml                    # mongo + redis for local dev
│
├── frontend/
│   ├── shared-ui/
│   │   ├── src/
│   │   │   ├── components/                  # Button, Table, Modal, OrgSwitcher, AuditFilterBar...
│   │   │   ├── hooks/                        # useAuth, useActiveOrg
│   │   │   └── index.js
│   │   └── package.json
│   ├── support-hub/
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── TicketList.jsx
│   │   │   │   ├── TicketDetail.jsx
│   │   │   │   └── FeatureFlags.jsx
│   │   │   ├── api/
│   │   │   │   └── ticketsApi.js
│   │   │   ├── App.jsx
│   │   │   └── main.jsx
│   │   ├── vite.config.js
│   │   └── package.json
│   └── review-console/
│       ├── src/
│       │   ├── pages/
│       │   │   ├── Login.jsx
│       │   │   ├── PRList.jsx
│       │   │   ├── PRDetail.jsx
│       │   │   └── UnifiedAuditViewer.jsx
│       │   ├── api/
│       │   │   └── prsApi.js
│       │   ├── App.jsx
│       │   └── main.jsx
│       ├── vite.config.js
│       └── package.json
│
├── docs/
│   ├── architecture.md
│   ├── setup.md
│   └── limitations.md
├── package.json                              # root, npm workspaces (or turborepo)
└── README.md
```

> Both dashboards live under `frontend/` as **separate apps** (each with its own `package.json`, own build/start scripts) so they satisfy "independently deployable" while still sharing `frontend/shared-ui`. If you'd rather have a single React app instead of two, that's fine too, but then you must clearly document how you're achieving independent deployability (e.g. two separate build configs/entry points) since the assignment calls this out explicitly.

## 4. Core Data Model (Mongoose sketch)

```js
// models/Organization.js
const OrganizationSchema = new Schema({
  name: String,
  createdAt: { type: Date, default: Date.now },
});

// models/User.js
const UserSchema = new Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// models/Membership.js
const MembershipSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  orgId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
  orgRole: {
    type: String,
    enum: ["ORG_ADMIN", "SUPPORT_AGENT", "REVIEWER_APPROVER", "CROSS_ORG_GUEST", "PLATFORM_SUPER_ADMIN"],
    required: true,
  },
});
MembershipSchema.index({ userId: 1, orgId: 1 }, { unique: true });

// models/OrgConnection.js
const OrgConnectionSchema = new Schema({
  orgAId: { type: Schema.Types.ObjectId, ref: "Organization" },
  orgBId: { type: Schema.Types.ObjectId, ref: "Organization" },
  status: { type: String, enum: ["REQUESTED", "APPROVED", "REVOKED"], default: "REQUESTED" },
  requestedBy: { type: Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

// models/Ticket.js
const TicketSchema = new Schema({
  orgId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true }, // ALWAYS filter by this
  title: String,
  description: String,
  status: String,
  priority: String,
  assigneeId: { type: Schema.Types.ObjectId, ref: "User" },
  createdById: { type: Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

// models/TicketShare.js
const TicketShareSchema = new Schema({
  ticketId: { type: Schema.Types.ObjectId, ref: "Ticket", required: true },
  sharedWithUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  sharedWithOrgId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
  createdAt: { type: Date, default: Date.now },
});

// models/PullRequest.js
const PullRequestSchema = new Schema({
  orgId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  title: String,
  description: String,
  status: { type: String, enum: ["draft", "in-review", "approved", "rejected", "merged"], default: "draft" },
  authorId: { type: Schema.Types.ObjectId, ref: "User" },
  requiredApprovals: { type: Number, default: 1 },
  reviewers: [{ userId: Schema.Types.ObjectId, decision: String }], // decision: pending/approved/changes-requested
});

// models/PRVersion.js
const PRVersionSchema = new Schema({
  prId: { type: Schema.Types.ObjectId, ref: "PullRequest", required: true },
  versionNum: Number,
  diff: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});

// models/AuditLog.js  — append-only, NO updatedAt, write path only through audit.service.js
const AuditLogSchema = new Schema({
  orgId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  actorUserId: { type: Schema.Types.ObjectId, ref: "User" },
  action: String,        // e.g. "ticket.create", "pr.approve", "org.connect"
  entityType: String,
  entityId: Schema.Types.ObjectId,
  metadata: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});

// models/FeatureFlag.js
const FeatureFlagSchema = new Schema({
  orgId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
  key: String,
  enabled: { type: Boolean, default: false },
});
```

**Append-only enforcement in MongoDB (two layers, both recommended):**
1. **DB-level:** create a dedicated Mongo user/role for the app that has `insert` and `find` on the `auditlogs` collection but not `update`/`remove` (MongoDB supports collection-level action grants via custom roles — use `db.createRole` with `actions: ["insert", "find"]` scoped to that collection).
2. **App-level (belt & suspenders):** a Mongoose pre-hook on `updateOne`/`findOneAndUpdate`/`deleteOne` for the AuditLog model that always throws.

## 5. Tenant Isolation Pattern (what graders will actually probe)
Centralize all org-scoped queries through one service function per domain, e.g.:
```js
// tickets.service.js
async function getTicketsForOrg(orgId) {
  return Ticket.find({ orgId });
}
async function getTicketByIdScoped(ticketId, orgId) {
  return Ticket.findOne({ _id: ticketId, orgId }); // orgId always from verified session, never from params/body
}
```
Never accept `orgId` from the client. Every controller must first call `requireOrgContext(req)` to derive `orgId` from the verified JWT, then pass it into the service layer. This is exactly what the mandatory BOLA test (`tickets.bola.test.js`) verifies: authenticate as Org A, call `GET /api/tickets/:id` with an Org B ticket's `_id`, assert 403/404.

## 6. Session Sync & Logout-Everywhere
- Cookie scoped to `.app.local` (parent domain) so both `support.app.local` and `review.app.local` read the same cookie.
- Refresh tokens tracked in Redis (`refresh:<userId>:<tokenId>` → valid/revoked) or a Mongo `RefreshToken` collection if you skip Redis for this part.
- Logout-everywhere = revoke all refresh token IDs for that user; short-lived access tokens expire quickly regardless.
- Org switch: `POST /api/session/switch-org` verifies membership, then re-issues JWT with new `activeOrgId` claim.

## 7. AI Digest Job — Isolation Safety
The worker (`workers/digest.worker.js`, scheduled via node-cron or BullMQ repeatable job) must build each user's digest strictly from:
1. Tickets/PRs where `orgId ∈ (user's org memberships)`, **plus**
2. Items explicitly shared with the user via `TicketShare`/PR-equivalent — never a blanket org join across all orgs.

`digest.leak.test.js` must seed Org A and Org B data, generate an Org A user's digest, and assert zero Org B identifiers appear anywhere in the output — including in the raw prompt text sent to the LLM.

## 8. Independent Deployability
- `frontend/support-hub` and `frontend/review-console` each have their own `package.json`, `vite.config.js`, build/start scripts, and can be deployed to separate hosting targets (e.g. two Vercel/Netlify projects, or two Docker containers behind different subdomains).
- `backend` is one Express service (or split later if you want extra credit) that both frontends call.
- Document exact deploy/start commands per app in `docs/setup.md`.
