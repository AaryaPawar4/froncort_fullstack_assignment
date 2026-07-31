# Limitations and Future Improvements

- **Deployment Status**: The application is configured and verified for **local execution** (`http://localhost:5173`) and local MongoDB/Redis instances. It is not currently deployed to a cloud hosting provider (e.g. Vercel, Render, AWS).
- **Cookie Scope**: The current setup uses a single shared backend domain (`http://localhost:4000`) and local cookies rather than a production parent-domain wildcard cookie setup (`.domain.com`).
- **Notification Scheduling**: The AI digest background worker runs locally on a lightweight interval and is ready to be connected to an external LLM service (e.g. OpenAI / Gemini API).
- **PR Sharing**: PR workflows are scoped to individual org members and reviewers; cross-org PR collaboration can be extended building on the existing `OrgConnection` model.
