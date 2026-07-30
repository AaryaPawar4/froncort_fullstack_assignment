# Limitations and future improvements

- The current implementation uses a single shared backend and local development cookies rather than a production parent-domain cookie setup.
- PR sharing and advanced notification scheduling remain simplified compared with a production-grade workflow.
- The AI digest worker is intentionally lightweight and is not yet wired to an external LLM provider.
