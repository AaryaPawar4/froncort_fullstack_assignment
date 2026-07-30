# Setup

## Prerequisites

- Node.js 18+
- Docker Desktop (for MongoDB and Redis)

## Local development

1. Start MongoDB and Redis:
   ```bash
   docker compose up -d
   ```
2. Install dependencies:
   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend/web
   npm install --prefix frontend/shared-ui
   ```
3. Seed the database:
   ```bash
   npm run seed
   ```
4. Start backend + unified frontend (one command — do not also run `npm run dev` inside `backend/`):
   ```bash
   npm run dev
   ```

Open **http://localhost:5173** — single login for Support Hub and Review Console.

## Demo credentials

| Email | Password | Role |
|-------|----------|------|
| alice@acme.com | password123 | Org Admin @ Acme (full access) |
| bob@acme.com | password123 | Support Agent @ Acme |
| carol@globotech.com | password123 | Org Admin @ Globotech + shared Acme ticket |
| dave@globotech.com | password123 | Reviewer @ Globotech |

## Legacy separate frontends

The older split apps still exist under `frontend/support-hub` and `frontend/review-console` but the unified app at `frontend/web` is the recommended entry point.
