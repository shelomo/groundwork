# Groundwork — Software Foundations for Builders

**Live site:** https://shelomo.github.io/groundwork/

An interactive, zero-backend learning map built for students, designers, and aspiring developers in the age of AI—connecting foundational programming concepts (`Variable`, `Types`, `Function`, `Async/Await`, `Security`, `Testing`, `Mobile UI`, `Errors & Logs`) all the way up to 59+ real-world services and architectural decisions.

## What's Included
- **8 Extensible Tech Pillars × 4 Altitudes:** Data & State, Files & Search, Compute & AI, Async & Comms, Security, Testing & QA, Mobile & UI, and Ops & Money.
- **Analogy ↔ Technical Mode + Beginner Calm View:** Switch between plain-English everyday analogies and technical phrasing, or hide cloud layers (Rows 3–4) until ready.
- **Hands-On Micro-Labs:** Live interactive experiments for RAM vs. Postgres persistence, SQL injection vs. parameterized queries, edge-case assertions, and `Promise.all` latency.
- **Start Tonight Launchpad:** Day-0 Primer, interactive **Blueprint My Idea** stack builder with dynamic copyable `AGENTS.md` guardrails, and **"My AI App Just Broke"** Symptom Triage.
- **Stories, Practice & Directory:** 6 animated real-action stories (including *Localhost → Live URL* and *Ship a Mobile App Safely*), 10 Decision Quizzes, 3 Stack Critique Challenges, Side-by-Side Service Tie-Breakers, and a 34-term Buzzword Glossary.
- **Extensible Studio (`+ Add`):** Add new tech pillars, services, or buzzwords directly in the browser with JSON export/import.

## Editing the Curriculum
All concepts, analogies, services, stories, buzzwords, and quizzes live in [`data/curriculum.js`](./data/curriculum.js). Edit that file and push to `main`—GitHub Pages automatically updates the live site.

To regenerate the single-file offline bundle ([`standalone.html`](./standalone.html)):
```bash
node build-standalone.mjs
```

See [`PR-FAQ.md`](./PR-FAQ.md) for the Working Backwards product vision and educator FAQs.
