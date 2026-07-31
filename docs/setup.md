# Local Development & Setup Guide

This document provides detailed setup instructions, installation commands, database seeding steps, and troubleshooting tips for **UnifiedPlatform**.

---

## Prerequisites

Before starting, ensure you have the following installed:
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB**: v6.0+ running locally on port `27017` or via Docker
- **Docker Desktop** *(Optional, recommended for quick database start)*

---

## Step-by-Step Setup

### 1. Clone & Start Storage Services

If using Docker Desktop for MongoDB and Redis:
```bash
docker compose up -d
```
*(Alternatively, make sure local MongoDB server is running on `mongodb://127.0.0.1:27017`).*

### 2. Install Project Dependencies

Run the following commands from the project root directory:

```bash
# Root dependencies
npm install

# Backend dependencies
npm install --prefix backend

# Frontend Web App dependencies
npm install --prefix frontend/web

# Frontend Sub-apps dependencies
npm install --prefix frontend/support-hub
npm install --prefix frontend/review-console
npm install --prefix frontend/shared-ui
```

### 3. Seed Database

Populate MongoDB with demo organizations, memberships, users, tickets, pull requests, cross-org sharing configurations, and audit log history:

```bash
npm run seed
```

Output confirmation will display the generated Organization IDs and available demo users.

---

## Running the Application

### Option A: Unified App (Recommended)

Run the single root command to launch the Express API and the Unified Frontend concurrently:

```bash
npm run dev
```

- **Unified Web UI**: [http://localhost:5173](http://localhost:5173)
- **Express Backend API**: [http://localhost:4000](http://localhost:4000)

### Option B: Standalone Frontends

If you wish to run the standalone micro-frontends independently:

- **Support Hub Standalone**:
  ```bash
  npm run dev --prefix frontend/support-hub
  ```
- **Review Console Standalone**:
  ```bash
  npm run dev --prefix frontend/review-console
  ```

---

## Demo Accounts

All credentials use the default password: **`password123`**

| User Email | Role | Scope & Permissions |
|---|---|---|
| `alice@acme.com` | Org Admin | Full administrative access to Acme Corp tickets, PRs, and audit logs. |
| `bob@acme.com` | Support Agent | Support Hub ticket creation, assignment, and management. |
| `carol@globotech.com` | Org Admin / Guest | Org Admin at Globotech + Cross-Org Guest access to shared Acme tickets. |
| `dave@globotech.com` | Reviewer / Approver | Review Console PR reviews, approvals, request changes, and audit log viewer. |
| `eve@admin.com` | Super Admin | Platform Super Admin with cross-organization visibility. |

---

## Common Issues & Troubleshooting

### 1. `Port 4000 is already in use`

If `npm run dev` or `nodemon` outputs `EADDRINUSE: address already in use :::4000`, an existing Node process is occupying port 4000.

**Fix on Windows (PowerShell):**
```powershell
# Identify process listening on port 4000
netstat -ano | findstr :4000

# Terminate process by PID
taskkill /F /PID <PID_NUMBER>
```

**Fix on Linux / macOS:**
```bash
lsof -i :4000
kill -9 <PID_NUMBER>
```

### 2. MongoDB Connection Failure

If backend logs `MongoServerError: connect ECONNREFUSED 127.0.0.1:27017`:
- Ensure MongoDB is started: `docker compose up -d` or start local MongoDB service.
- Verify `MONGODB_URI` in `backend/.env` (defaults to `mongodb://localhost:27017/unifiedplatform`).

### 3. Session / Cookie Auth Issues

- Clear browser cookies for `localhost` if switching between different browser tabs or test users.
- HttpOnly JWT access tokens expire after short TTLs; refresh tokens auto-rotate upon valid session API requests.
