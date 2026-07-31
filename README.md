# UnifiedPlatform

UnifiedPlatform is a secure multi-tenant workspace combining **Support Hub** (ticketing & cross-org sharing), **Review Console** (PR workflows & multi-reviewer approvals), and a **Unified Audit Log**.

---

## 🌟 What is Included

- **Unified Web Application (`frontend/web`)**: Single entry point at `http://localhost:5173` with single sign-on across all workspace modules.
- **Standalone Frontends**:
  - `frontend/support-hub`: Dedicated Support Hub portal.
  - `frontend/review-console`: Dedicated Review & Audit portal.
- **Shared UI Library (`frontend/shared-ui`)**: Reusable AuthContext, Layout, OrgSwitcher, NotificationBell, and UI primitives.
- **Express Backend (`backend`)**: Multi-tenant REST API with JWT httpOnly cookie auth, BOLA isolation, audit logging, and AI digest background worker.
- **Seed Data**: Pre-configured demo data for two organizations (Acme Corp & Globotech Industries), active cross-org connection, shared tickets, PRs, and audit trails.

> [!NOTE]
> **Deployment Status**: The application is fully built, tested, and configured for **local development execution** (`http://localhost:5173`). It is not yet deployed to a cloud hosting environment (e.g. Render / Vercel / AWS). Instructions for local execution and staging readiness are detailed below.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: v18+ installed
- **MongoDB**: Local instance running on `mongodb://localhost:27017` (or via Docker Compose)
- **Redis** *(Optional)*: Running on `redis://localhost:6379` for session tracking

### 2. Installation & Setup
From the project root directory:

```bash
# Start MongoDB & Redis (if using Docker)
docker compose up -d

# Install all dependencies across workspaces
npm install
npm install --prefix backend
npm install --prefix frontend/web
npm install --prefix frontend/support-hub
npm install --prefix frontend/review-console
npm install --prefix frontend/shared-ui

# Seed the database with demo users, orgs, tickets, PRs, and audit logs
npm run seed
```

### 3. Start Development Server
Run the unified startup command from the root directory:

```bash
npm run dev
```

- **Frontend App**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:4000](http://localhost:4000)

---

## 🔑 Demo Credentials

All demo accounts use the password: `password123`

| Email | Password | Organization | Role & Capabilities |
|---|---|---|---|
| `alice@acme.com` | `password123` | Acme Corp | **Org Admin** (Full access to Support + Review) |
| `bob@acme.com` | `password123` | Acme Corp | **Support Agent** (Support Hub only) |
| `carol@globotech.com` | `password123` | Globotech | **Org Admin** @ Globotech, **Cross-Org Guest** @ Acme |
| `dave@globotech.com` | `password123` | Globotech | **Reviewer / Approver** (PR Reviews & Audit Viewer) |
| `eve@admin.com` | `password123` | Global | **Platform Super Admin** (Access across all orgs) |

---

## 📚 Documentation

Detailed documentation is available in the [`/docs`](docs/) directory:
- [Setup & Installation Guide](docs/setup.md)
- [Architecture & Design](docs/architecture.md)
- [Limitations & Future Improvements](docs/limitations.md)
- [PRD & Specifications](docs/specs/01-PRD-MERN.md)

---

## 🛠️ Troubleshooting

### "Port 4000 is already in use" Error
If nodemon crashes with `EADDRINUSE`, an existing node process is running in the background.

**On Windows (PowerShell):**
```powershell
# Find process on port 4000
netstat -ano | findstr :4000

# Terminate process by PID (e.g. 8392)
taskkill /F /PID <PID>
```

Then run `npm run dev` again.
