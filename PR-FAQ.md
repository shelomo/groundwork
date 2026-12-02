# Working Backwards PR/FAQ — Groundwork (Student Edition)

---

## PRESS RELEASE

**FOR IMMEDIATE RELEASE**

### Groundwork Launches Free Visual Learning Map That Helps Students Go From First Idea to Real Software Architecture in the Age of AI

*Instead of months of disconnected syntax drills—or fragile "vibe-coded" apps that break the moment real users show up—Groundwork teaches students the handful of timeless mental models behind every modern app, from a single variable to cloud databases, security, mobile, and AI.*

**SEATTLE — December 2026** — Today, we are launching **Groundwork**, a free, open, interactive learning tool built for students, designers, and aspiring builders learning software development in the age of AI. Groundwork replaces textbook walls of jargon with a zoomable visual map that connects basic programming concepts directly to the real-world services and architectural decisions needed to ship creative projects safely.

For decades, software education forced learners down one of two frustrating paths. Traditional courses spent months drilling isolated syntax and toy algorithms before students ever built something they cared about—killing passion and curiosity early. Today's AI coding assistants swung to the opposite extreme: students can prompt a working prototype in ten minutes, only to watch user data vanish on a refresh, private records leak to the wrong user, or slow AI features time out because they never learned what sits underneath the code.

**Groundwork closes the missing middle: foundational judgment and architectural taste.** Rather than treating "intro to coding" and "cloud architecture" as separate worlds, Groundwork reveals that modern software is just a handful of universal ideas repeating at bigger scales—a variable in memory becomes UI state, which becomes a cache and a database; a single function becomes an API route, a serverless handler, and an AI tool.

> "In a world where AI can write boilerplate in seconds, memorizing syntax is no longer the bottleneck—creative vision and architectural judgment are," said the Groundwork team. "Students don't need to memorize 500 API flags before building something exciting. They need to know *what exists*, *when to reach for it*, *what breaks if they skip it*, and *how to direct AI like a real engineer*."

**How Students Use Groundwork**
1. **Pick a starting point—not a textbook:** Complete beginners start in a calm, jargon-free Analogy view with a 5-minute Day-0 guide (*editor, terminal, `localhost`, Git save points*)—hiding complex cloud tools until they are ready.
2. **Trace how real apps actually work:** Interactive stories animate real everyday moments across the map—*tapping "Like" on a post*, *sending an AI prompt*, *uploading a video*, or *shipping a mobile app to TestFlight*—showing how every piece fits together.
3. **Compare tools without choice paralysis:** Side-by-side tie-breakers cut through 59+ modern services across Data, Files & Search, Compute & AI, Async & Comms, Security, Testing, Mobile & UI, and Ops—highlighting when to *skip* over-engineered tools like Kubernetes or Kafka.
4. **Go from map to building tonight:** Students choose an opinionated Starter Stack (or diagnose a broken AI prototype via Symptom Triage) and copy a ready-to-use `AGENTS.md` guardrail file straight into their AI coding editor.

> "In class I learned loops and classes, and with AI I built a prototype in an hour—until my friend logged in and saw my private notes," said a college sophomore testing Groundwork. "Ten minutes on the AuthN vs. AuthZ map and Symptom Triage showed me *why* it broke, what Postgres RLS actually does, and gave me the exact guardrails to paste into my editor so my project finally felt real."

Groundwork is available immediately for free on the web with no account required, and its open curriculum lets educators, clubs, and students add new technology pillars, tools, and analogies anytime.

---

## FREQUENTLY ASKED QUESTIONS (FAQ)

### Student FAQs

**Q: Do I need to know how to code before using Groundwork?**
No. Starting in `Analogy` mode with the Day-0 primer assumes zero prior coding experience—translating concepts like variables, APIs, and security into everyday analogies (sticky notes, restaurant order counters, passports vs. room keycards).

**Q: Why should I learn fundamentals if AI writes my code?**
Because AI is a fast builder that still makes classic architectural mistakes: storing data in temporary RAM, forgetting ownership checks on private routes, installing bloated libraries, or skipping tests. Understanding the foundations turns you from someone *hoping* AI works into a director who steers it cleanly.

**Q: Why wouldn't I just ask ChatGPT or Claude to explain these concepts?**
Chat is linear and assumes you already know *what to ask*. If you don't know that "Object Storage," "Authorization (IDOR)," or "Background Queues" exist, you won't ask about them until your app breaks. A visual map shows the whole landscape at once—what connects to what, and what you didn't know you were missing.

**Q: Will I get overwhelmed by 59+ cloud services?**
No. Beginner mode collapses the cloud layers out of sight until you're ready, and when you *are* ready to build, Starter Stack Recipes narrow 59 services down to 4–5 free-tier defaults.

### Internal / Educator FAQs

**Q: How do we know a student actually understands architecture versus just clicking through cards?**
Today, self-checkmarks (`Got it`) and the 10-question Decision Quiz provide lightweight self-assessment—**which is a key gap** (see Gap Audit below) for formal classrooms or portfolios.

**Q: How do we keep 59+ tools and services accurate as the AI/cloud ecosystem shifts?**
All content lives in one structured, versioned curriculum file (`data/curriculum.js`) stamped with `lastReviewed`, keeping every category tightly curated to 3–6 representative picks rather than an unmaintainable directory.

---

## WORKING BACKWARDS GAP AUDIT (Press Release vs. Current v2026.3 Prototype)

Holding the Press Release honestly against what we built in `dev-atlas/` exposes **6 real gaps** we would need to close to fully deliver on the promise:

| # | Gap | What the PR Promises | What v2026.3 Actually Does Today | Concrete Fix |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Overwhelming First Landing** | *"Pick a starting point—not a textbook. Complete beginners start calm."* | Drops every first-time visitor directly onto an 8-pillar, 32-node grid with 6 top tabs (`Atlas`, `Start Tonight`, `Stories`, `Quiz`, `Tools & Glossary`, `+ Add`) and `Day 0` buried at the bottom of `Start Tonight`. | Add a 10-second **"Who are you / What do you want today?"** first-visit welcome bar (*Never coded* → Beginner Calm + Day 0; *Building with AI* → Start Tonight; *Curious about architecture* → Trace a Story). |
| **2** | **Passion & Creativity Bridge ("Build *My* Idea")** | *"Bring creative ideas to life... go from first idea to real architecture."* | Offers only 4 static preset recipes (`First Site`, `Weekend SaaS`, `AI App`, `Mobile App`). Doesn't adapt to a student's *own* creative idea. | Add an interactive **"Blueprint My Idea"** checklist (*Needs login? Uploads photos/audio? Uses AI? Runs on phones? Takes payments?*) that dynamically highlights their custom stack on the Atlas and generates a **tailored `AGENTS.md`** with every matching guardrail. |
| **3** | **True Hands-On "Feel It Break" Interactivity** | *"Makes mental models click through experience, not static reading."* | `Try it:` boxes are pre-scripted 2–3 button code toggles (`<pre>`), not editable/runnable micro-experiments. | Make 4–5 flagship Row 1–2 demos genuinely interactive (type your own input into the SQL injection box, edit discount math & watch the assertion pass/fail live, toggle latency sliders on waterfall vs `Promise.all`). |
| **4** | **Proof of Comprehension (Not Just Self-Checkmarks)** | *"Students build real judgment and architectural taste."* | `Got it` is an honor-system toggle in `localStorage`; quizzes aren't tied to mastery or shareable with an instructor. | Add a **"Stack Critique Challenge"** (give a brief like *"Voice-to-flashcards study app"*, let students pick 4 primitives, and score proportionality/missing guardrails) + exportable progress summary for teachers/mentors. |
| **5** | **Inline Jargon & Small Content Polish** | *"Jargon-free Analogy experience from click one."* | `Analogy` mode only swaps headlines/summaries on most cards; terms like `ORM`, `RLS`, `.env`, `CORS` aren't clickable inline tooltips; `ai-product` `AGENTS.md` omits AuthZ & `package.json` rules; `sys-db` demo lacks the 3rd `JOIN` tab; `Mobile` track omits `Files & Search` and caps badges at `#9`. | Auto-link known glossary terms inline with hover/click popovers, unify core security/dependency rules across all `AGENTS.md` templates, and clean up the 3 small node/track nits. |
| **6** | **Educator Workflow & Freshness Loop** | *"Educators and clubs can adapt and trust the curriculum."* | `+ Add` Studio is great for adding items locally, but there's no per-card *"Confusing? / Flag outdated"* feedback hook or syllabus/week view (*Week 1: Basics → Week 2: Data → Week 3: Ship*). | Add a lightweight per-node feedback link (`mailto:` or GitHub Issue prefill) and allow Tracks to group nodes into ordered milestones (*Step 1 → Step 2 → Step 3*). |
