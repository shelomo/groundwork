// Extensible curriculum data for Groundwork — Software Foundations for Builders (v2026.4).
// Incorporates student-tested upgrades: Day-0 Launchpad, Starter Stack Recipes + copyable AGENTS.md,
// Symptom Triage, Side-by-Side Service Tie-Breakers, real Mobile realities, OOP->SQL demo,
// Localhost->Live URL story, and 34 plain-English Buzzwords.

window.ATLAS_DATA = {
  meta: {
    version: '2026.5',
    lastReviewed: '2026-12-02'
  },

  tracks: [
    {
      id: 'all',
      label: 'All Pillars (9)',
      desc: 'Full 9-pillar, 4-altitude map spanning code basics, networking/VPC, security, testing, mobile, AI, and AWS/Azure/GCP.',
      focusThreads: null,
      hideCloudByDefault: false,
      highlightNodes: null
    },
    {
      id: 'cloud-architect',
      label: 'AWS / Azure / GCP Cloud',
      desc: 'Cloud Rosetta Stone focus: networking (DNS/CDN/VPC/IaC), databases, serverless/K8s, queues, IAM, and observability across all 3 clouds.',
      focusThreads: ['infra', 'state', 'shape', 'logic', 'flow', 'security', 'ops'],
      hideCloudByDefault: false,
      highlightNodes: ['net-basics', 'net-routing', 'net-vpc', 'svc-infra', 'sys-db', 'svc-db', 'sys-files', 'svc-files', 'sys-compute', 'svc-compute', 'sys-queues', 'svc-flow', 'sys-sec', 'svc-sec', 'sys-ops', 'svc-ops']
    },
    {
      id: 'beginner',
      label: 'Complete Beginner',
      desc: 'Calm mode: starts on Rows 1–2 (Code Basics & App Mechanics) and hides cloud tools until you are ready.',
      focusThreads: ['state', 'shape', 'logic', 'flow', 'mobile', 'security', 'testing', 'infra', 'ops'],
      hideCloudByDefault: true,
      highlightNodes: ['var', 'types', 'func', 'async', 'ui-basics', 'sec-basics', 'test-basics', 'net-basics', 'ops-basics', 'ui-state', 'api-routes', 'test-app']
    },
    {
      id: 'builder',
      label: 'Designer / PM with AI',
      desc: 'High-leverage architecture, security, mobile, and testing guardrails for directing AI coding tools safely.',
      focusThreads: ['state', 'shape', 'logic', 'flow', 'security', 'testing', 'mobile', 'ops'],
      hideCloudByDefault: false,
      highlightNodes: ['types', 'json-schemas', 'api-routes', 'sec-basics', 'sec-app', 'test-app', 'ui-app', 'sys-db', 'sys-compute', 'sys-queues', 'sys-sec', 'sys-test', 'sys-mobile', 'sys-ops']
    },
    {
      id: 'ship-ready',
      label: 'Minimum to Ship Safely',
      desc: 'The non-negotiable security, validation, async, testing, and crash-alert checks before real users touch your app.',
      focusThreads: ['state', 'shape', 'logic', 'flow', 'security', 'testing', 'ops'],
      hideCloudByDefault: false,
      highlightNodes: ['sec-basics', 'json-schemas', 'api-routes', 'sec-app', 'test-app', 'ops-basics', 'sys-db', 'sys-queues', 'sys-sec', 'sys-test', 'sys-ops', 'svc-db', 'svc-sec', 'svc-test', 'svc-ops']
    },
    {
      id: 'mobile',
      label: 'Mobile & Product UI',
      desc: 'Focused on responsive/native UI, Expo mobile, media uploads, secure tokens, offline sync, App Store & IAP.',
      focusThreads: ['mobile', 'state', 'shape', 'logic', 'security', 'testing', 'ops'],
      hideCloudByDefault: false,
      highlightNodes: ['ui-basics', 'ui-app', 'sys-mobile', 'svc-mobile', 'ui-state', 'api-routes', 'sys-files', 'sec-app', 'test-app', 'sys-db', 'svc-ops']
    },
    {
      id: 'syllabus',
      label: '4-Week Class Syllabus',
      desc: 'Educator path: Week 1 Basics (1–4) → Week 2 Data & APIs (5–7) → Week 3 Security & Tests (8–10) → Week 4 Ship (11–12).',
      focusThreads: ['state', 'shape', 'logic', 'flow', 'security', 'testing', 'mobile', 'ops'],
      hideCloudByDefault: false,
      highlightNodes: ['var', 'types', 'func', 'async', 'ui-state', 'api-routes', 'sys-db', 'sec-basics', 'sec-app', 'test-app', 'sys-compute', 'sys-ops']
    }
  ],

  // Interactive "Blueprint My Idea" feature toggles -> dynamically builds custom stack + AGENTS.md!
  blueprintFeatures: [
    { id: 'accounts', label: 'User accounts & login', nodes: ['sec-app', 'svc-sec'], stack: 'Better Auth (or Supabase Auth)', rule: 'Verify sessions server-side (`HttpOnly` cookies on web; `expo-secure-store` on mobile). Never trust a client-supplied `userId`.' },
    { id: 'private-data', label: 'Private user / team data', nodes: ['sys-db', 'svc-db', 'sys-sec'], stack: 'PostgreSQL (Neon / Supabase) + RLS', rule: 'Scope EVERY database query by authenticated `userId`/`orgId`, enable Postgres RLS, and add a cross-tenant access test.' },
    { id: 'uploads', label: 'Photo, audio, or PDF uploads', nodes: ['sys-files', 'svc-files'], stack: 'Cloudflare R2 (or S3) via presigned URLs', rule: 'Upload files directly to R2/S3 via short-lived presigned URLs; store ONLY file metadata & URL in Postgres—never raw blobs.' },
    { id: 'ai-chat', label: 'AI chat or smart generation', nodes: ['sys-compute', 'svc-compute', 'streams-hooks'], stack: 'Vercel AI SDK + SSE + Upstash Redis', rule: 'Stream LLM replies over SSE with `AbortSignal`, rate-limit every AI endpoint via Upstash Redis, and use Zod structured outputs.' },
    { id: 'rag-docs', label: 'Search over private docs (RAG)', nodes: ['sys-files', 'svc-files'], stack: 'Postgres + pgvector (hybrid search)', rule: 'Start with `pgvector` + Postgres full-text hybrid search filtered by `orgId` BEFORE ranking similarity.' },
    { id: 'slow-jobs', label: 'Slow tasks (>10s video / AI jobs)', nodes: ['sys-queues', 'svc-flow'], stack: 'Inngest / Trigger.dev durable steps', rule: 'Return `202 Accepted` fast and run >5s work in idempotent `step.run(...)` background jobs—never block serverless HTTP routes.' },
    { id: 'mobile-app', label: 'iOS & Android mobile app', nodes: ['ui-basics', 'ui-app', 'sys-mobile', 'svc-mobile'], stack: 'React Native + Expo + expo-sqlite', rule: 'Use RN `<View>`/`<Text>` Flexbox, cache offline data in `expo-sqlite`, store tokens in `expo-secure-store`, and request OS permissions only on user tap.' },
    { id: 'payments', label: 'Paid plans / subscriptions', nodes: ['sys-ops', 'svc-ops'], stack: 'Stripe (web) / RevenueCat (mobile IAP)', rule: 'Unlock paid plans strictly via cryptographically verified Stripe/RevenueCat webhooks—never on client redirect pages.' }
  ],

  // "Design & Critique a Stack" Architectural Challenges!
  stackChallenges: [
    {
      id: 'chal-voice-study',
      title: 'Voice-to-Flashcards Study App (Web)',
      brief: 'Students record 10-minute lecture audio clips on the web, AI transcribes and turns them into private searchable flashcards, and you expect 500 active students.',
      options: [
        { id: 'postgres', label: 'PostgreSQL + pgvector', role: 'essential', why: 'Stores users, flashcards, and semantic search in one clean DB.' },
        { id: 'r2', label: 'Cloudflare R2 / S3', role: 'essential', why: 'Holds 10-minute audio files cheaply without bloating Postgres.' },
        { id: 'inngest', label: 'Inngest / Durable Job', role: 'essential', why: 'Transcribing 10-min audio + generating cards takes >20s—must run off the HTTP request!' },
        { id: 'auth-rls', label: 'Auth + Owner Scoping (RLS)', role: 'essential', why: 'Keeps each student\'s private recordings and flashcards isolated.' },
        { id: 'ai-sdk', label: 'Vercel AI SDK + Rate Limits', role: 'good', why: 'Clean structured flashcard JSON outputs + protects your LLM bill.' },
        { id: 'sentry', label: 'Sentry + Vitest', role: 'good', why: 'Catches crashes and regressions before exam week.' },
        { id: 'k8s', label: 'Kubernetes (K8s)', role: 'overkill', why: 'Massive operational overkill for 500 students—Vercel/Railway handles this effortlessly.' },
        { id: 'kafka', label: 'Apache Kafka Cluster', role: 'overkill', why: 'Built for millions of events/sec; a lightweight durable job engine is 10× simpler.' },
        { id: 'ram-array', label: 'In-Memory JS Array', role: 'trap', why: 'Wipes every student\'s flashcards on the next server restart!' }
      ]
    },
    {
      id: 'chal-mobile-fitness',
      title: 'Social Workout & Playlist App (iOS + Android)',
      brief: 'You and 2 friends are building a mobile app where users log workouts offline at the gym, share playlists, and pay $4.99/mo for Pro analytics.',
      options: [
        { id: 'expo', label: 'React Native + Expo', role: 'essential', why: '1 TypeScript codebase ships to both iOS and Android fast.' },
        { id: 'sqlite-local', label: 'expo-sqlite (On-Device Offline)', role: 'essential', why: 'Keeps gym workout logging instant even with zero basement cell signal.' },
        { id: 'secure-store', label: 'API + expo-secure-store Auth', role: 'essential', why: 'Keeps DB secrets off the phone bundle and tokens safe in Keychain/Keystore.' },
        { id: 'revenuecat', label: 'RevenueCat (iOS/Android IAP)', role: 'essential', why: 'Handles Apple & Google in-app subscription rules cleanly.' },
        { id: 'postgres', label: 'Supabase / Postgres Backend', role: 'good', why: 'Syncs workouts, friends, and shared playlists reliably.' },
        { id: 'sentry', label: 'Sentry + TestFlight', role: 'good', why: 'Catches native crashes and lets friends beta test before App Store review.' },
        { id: 'swift-kotlin-both', label: 'Separate Swift + Kotlin Apps', role: 'overkill', why: 'Doubles workload for a 3-friend team with no need for two codebases.' },
        { id: 'stripe-ios', label: 'Web Stripe inside iOS App', role: 'trap', why: 'Risks App Store rejection for digital subscriptions unlocked inside native iOS.' },
        { id: 'embedded-db-key', label: 'Direct DB Admin Key in App', role: 'trap', why: 'Anyone can decompile the mobile app and steal full database access!' }
      ]
    },
    {
      id: 'chal-bakery-site',
      title: 'Local Bakery Menu & Story Site',
      brief: 'A friend\'s neighborhood bakery wants a gorgeous mobile-friendly menu, hours, photos, and a link to their existing Square ordering page—updated once a month.',
      options: [
        { id: 'static-web', label: 'Static HTML / Vite + Tailwind', role: 'essential', why: 'Loads instantly, looks sharp on phones, and has zero server maintenance.' },
        { id: 'cf-pages', label: 'Cloudflare Pages / Vercel ($0)', role: 'essential', why: 'Free global CDN, automatic HTTPS, and 30-second updates.' },
        { id: 'sanity', label: 'Headless CMS (Optional)', role: 'good', why: 'Helpful if the baker wants to edit seasonal pastries without calling you.' },
        { id: 'postgres', label: 'PostgreSQL + Redis Cluster', role: 'overkill', why: 'Zero user accounts or live transactions—no database needed at all!' },
        { id: 'k8s', label: 'Docker + Kubernetes', role: 'overkill', why: 'Pure over-engineering for a monthly-updated menu site.' },
        { id: 'pinecone', label: 'Pinecone Vector DB + RAG', role: 'overkill', why: 'A 1-page bakery menu does not need semantic vector search!' }
      ]
    }
  ],

  // Day-0 plain-English launchpad for complete beginners
  dayZero: [
    {
      title: '1. Your Workspace (Editor)',
      analogy: 'Like Figma or Google Docs, but for code files.',
      detail: 'Start with **VS Code** or an AI-native editor like **Cursor** / **T3 Code**. A project is literally just a folder of text files (`.html`, `.ts`, `.py`) on your computer.'
    },
    {
      title: '2. The Terminal (Not Scary!)',
      analogy: 'A text message chat with your computer instead of clicking icons.',
      detail: 'You only need 3 commands to start: `cd my-app` (open folder), `npm install` (download helper libraries), and `npm run dev` (turn on your local preview).'
    },
    {
      title: '3. What is `localhost`?',
      analogy: 'A private rehearsal stage only visible on your own laptop.',
      detail: 'When your editor runs `http://localhost:3000`, your laptop temporarily pretends to be a web server so you can test edits live before anyone on the internet sees them.'
    },
    {
      title: '4. Save Points + AI Rules',
      analogy: 'Save your game before trying a risky move.',
      detail: 'Before prompting AI to change many files, make a **Git commit** (`git commit`) and inspect `package.json` so AI doesn\'t sneak in 12 mystery libraries you don\'t need.'
    }
  ],

  // Opinionated Starter Stack Recipes (collapses 59 tools -> 4-5 defaults + copyable AGENTS.md!)
  recipes: [
    {
      id: 'first-site',
      title: 'My First Creative Web Page',
      audience: 'Complete Beginners & Designers',
      cost: '$0 forever',
      summary: 'Zero backend, zero database, zero terminal pain. Build something visual and publish a real shareable link in 15 minutes.',
      picks: [
        { name: 'HTML / CSS / JS (or Vite)', nodeId: 'ui-basics' },
        { name: 'Tailwind CSS', nodeId: 'svc-mobile', svcId: 'tailwind-shadcn' },
        { name: 'Browser localStorage', nodeId: 'ui-state' },
        { name: 'Cloudflare Pages / Vercel', nodeId: 'svc-compute', svcId: 'vercel-netlify' }
      ],
      firstStep: 'Create a folder with `index.html`, open it in your browser, or run `npm create vite@latest my-idea` → drag folder into Cloudflare Pages / Vercel.',
      agentsMd: `# Project Rules (Starter Creative Web App)
- Keep this 100% static frontend (HTML/CSS/JS or Vite + React) with NO backend server or database yet.
- Store temporary preferences in browser localStorage and use clean responsive CSS (works at 375px phone + desktop).
- Explain every new file you create in 1 plain-English sentence and do NOT install extra npm packages without asking me first.
- Include accessible buttons, keyboard navigation, and dark/light theme support.`
    },
    {
      id: 'weekend-saas',
      title: 'Free Weekend Web App / Portfolio',
      audience: 'CS Students & Self-Taught Devs',
      cost: '$0 free tiers',
      summary: 'The cleanest 80/20 full-stack combo—real accounts, real Postgres database, automated tests, and automatic PR deploys.',
      picks: [
        { name: 'React / Next.js', nodeId: 'svc-mobile', svcId: 'react-nextjs' },
        { name: 'Supabase (Postgres + Auth + Storage)', nodeId: 'svc-db', svcId: 'supabase' },
        { name: 'Zod Validation', nodeId: 'svc-files', svcId: 'zod-pydantic' },
        { name: 'Vercel Hosting', nodeId: 'svc-compute', svcId: 'vercel-netlify' },
        { name: 'Vitest + Playwright + Sentry', nodeId: 'svc-test', svcId: 'vitest' }
      ],
      firstStep: 'Run `npx create-next-app@latest my-app --ts --tailwind`, create a free Supabase project, add `.env.local` (gitignored!), run your first migration, and push to GitHub → Vercel.',
      agentsMd: `# AGENTS.md — Weekend Full-Stack Guardrails
## Stack
- Frontend/API: Next.js (TypeScript) on Vercel (or Python FastAPI on Railway if backend-heavy)
- Data & Auth: PostgreSQL (Supabase/Neon) with migrations + parameterized ORM queries
- Validation & Quality: Zod schemas at every API boundary, Vitest unit tests, Playwright for core flows

## Non-Negotiable Rules
1. NEVER store persistent user data in server RAM variables (\`let items = []\`) — always write to Postgres.
2. NEVER commit \`.env*\` files or put secret keys in client code.
3. AuthN + AuthZ: Derive \`userId\`/\`orgId\` from the verified server session and scope EVERY DB query by owner (plus Postgres RLS).
4. Explain any new \`package.json\` dependency before adding it.
5. Before fixing a bug, write a failing unit test covering edge cases (\`0\`, \`null\`, empty), then fix until green.`
    },
    {
      id: 'ai-product',
      title: 'AI-Powered App / Tutor',
      audience: 'PMs & AI-Native Builders',
      cost: 'Free tiers + ~$5 API credits',
      summary: 'Built to prevent the top 4 vibe-coding disasters: streaming replies, rate limits, background jobs for slow tasks, and evals.',
      picks: [
        { name: 'Next.js + Vercel AI SDK', nodeId: 'svc-compute', svcId: 'ai-sdk' },
        { name: 'Neon Postgres + pgvector', nodeId: 'svc-files', svcId: 'pgvector' },
        { name: 'Better Auth + RLS', nodeId: 'svc-sec', svcId: 'better-auth' },
        { name: 'Upstash Redis (Rate Limits)', nodeId: 'svc-db', svcId: 'upstash' },
        { name: 'Inngest (Long AI Jobs)', nodeId: 'svc-flow', svcId: 'inngest-trigger' },
        { name: 'Langfuse + Sentry', nodeId: 'svc-test', svcId: 'langfuse-braintrust' }
      ],
      firstStep: 'Start with `npx create-next-app@latest ai-app --ts`, install `ai` + `zod`, wire one streaming `/api/chat` route with SSE + rate limiting, and add Langfuse tracing before iterating on prompts.',
      agentsMd: `# AGENTS.md — AI Application Guardrails
## Stack
- App: Next.js (TS) + Vercel AI SDK (streaming SSE + structured Zod outputs)
- Data: Neon Postgres + pgvector (hybrid keyword + vector search, filtered by orgId BEFORE ranking)
- Guardrails: Better Auth + RLS, Upstash Redis rate limiting, Inngest for any AI task >5 seconds, Langfuse traces

## Non-Negotiable Rules
1. AuthN + AuthZ: Derive \`userId\`/\`orgId\` from the verified server session, scope EVERY DB + vector query by owner, and enable Postgres RLS.
2. Stream chat responses via SSE with \`AbortSignal\` and rate-limit every AI route with Upstash Redis + \`maxSteps\`.
3. Move any >5-second AI pipeline into Inngest \`step.run(...)\` — NEVER block a serverless HTTP route.
4. Use structured JSON/Zod output whenever code acts on LLM replies, and keep uploads in R2 via presigned URLs.
5. Explain any new \`package.json\` dependency before installing, keep \`.env*\` gitignored, and write failing tests before fixing bugs.`
    },
    {
      id: 'mobile-friends',
      title: 'iOS & Android Mobile App',
      audience: 'Mobile Builders & Teens',
      cost: '$0 dev ($99/yr Apple only when publishing)',
      summary: 'One TypeScript codebase running natively on your actual phone in 5 minutes via Expo Go—with real mobile auth, offline storage, and IAP.',
      picks: [
        { name: 'React Native + Expo', nodeId: 'svc-mobile', svcId: 'expo-rn' },
        { name: 'Supabase (API + Postgres)', nodeId: 'svc-db', svcId: 'supabase' },
        { name: 'expo-secure-store + expo-sqlite', nodeId: 'ui-app' },
        { name: 'Expo Push Notifications', nodeId: 'svc-mobile', svcId: 'onesignal-fcm' },
        { name: 'RevenueCat (iOS/Android IAP)', nodeId: 'svc-mobile', svcId: 'revenuecat' }
      ],
      firstStep: 'Run `npx create-expo-app@latest my-mobile-app` → `cd my-mobile-app` → `npx expo start` → install **Expo Go** on your phone and scan the QR code to see your app live in 60 seconds!',
      agentsMd: `# AGENTS.md — Mobile App Guardrails (Expo / React Native)
## Stack
- Client: React Native + Expo (Expo Router, TypeScript) — runs on both iOS & Android
- Local Security & Offline: \`expo-secure-store\` (Keychain/Keystore) for auth tokens; \`expo-sqlite\` for offline caching
- Backend & Monetization: Supabase/API routes (never embed DB admin keys in app bundle!); RevenueCat for digital IAP

## Non-Negotiable Rules
1. NEVER store secrets or admin database keys inside the mobile bundle — anyone can decompile an app binary.
2. Store auth tokens in \`expo-secure-store\` (not AsyncStorage or browser cookies).
3. Use React Native \`<View>\`, \`<Text>\`, \`<Pressable>\`, and Flexbox — not web HTML tags or CSS \`@media\`.
4. Ask for Push/Camera/Health OS permissions ONLY at the moment the user taps that feature (Apple rejects upfront spam).
5. Test on iOS Simulator / Android Emulator (and TestFlight beta) before submitting to App Store Review.`
    }
  ],

  // "My AI App Just Broke" Symptom Triage
  symptoms: [
    {
      id: 'sym-vanished',
      label: 'Data vanished after refresh / deploy',
      cause: 'Your app stored data in a RAM variable (`let items = []`) or un-synced client state instead of a persistent database.',
      nodeId: 'var',
      fixPrompt: 'Move this in-memory state into a PostgreSQL table (via Neon/Supabase) with a proper migration so data survives page reloads and server restarts.'
    },
    {
      id: 'sym-idor',
      label: 'One user saw another user\'s private data',
      cause: 'Missing Authorization (AuthZ / IDOR): the route checked `if (!session)` (who logged in) but forgot to filter the query by `userId`/`orgId`.',
      nodeId: 'sec-app',
      fixPrompt: 'Audit every API route: derive `userId` and `orgId` strictly from the verified server session, scope every DB query by owner, enable Postgres RLS, and add a cross-tenant test.'
    },
    {
      id: 'sym-timeout',
      label: 'AI or upload route timed out / froze',
      cause: 'A slow >10s task (LLM workflow, PDF/video processing) ran synchronously inside a short-lived serverless HTTP request.',
      nodeId: 'sys-queues',
      fixPrompt: 'Split this into a fast `202 Accepted` endpoint that triggers an Inngest/Trigger.dev durable step job (or stream chat tokens via SSE with AbortSignal), and upload large files directly to R2/S3 via presigned URLs.'
    },
    {
      id: 'sym-regression',
      label: 'AI fixed one bug & silently broke an old feature',
      cause: 'No automated verification loop (unit + E2E tests) or clean Git save point before refactoring.',
      nodeId: 'test-app',
      fixPrompt: 'First write a failing Vitest unit test (including edge cases like `0` and empty inputs) and a Playwright test for the broken user journey; then fix the code until the whole test suite passes.'
    },
    {
      id: 'sym-bloat',
      label: 'AI installed 12 mystery packages or leaked a key',
      cause: 'Unchecked `package.json` additions or hardcoded keys / un-gitignored `.env` files.',
      nodeId: 'sec-basics',
      fixPrompt: 'Review `package.json` and remove unnecessary third-party libraries; verify `.env*` is in `.gitignore`, move all secret keys server-side, and validate required env vars with Zod at startup.'
    }
  ],

  // Side-by-side Service Tie-Breaker Matrices (kills choice paralysis!)
  tieBreakers: [
    {
      nodeId: 'svc-db',
      title: 'Which Database Should I Pick?',
      rows: [
        { pick: 'Supabase', bestFor: 'Fastest MVP / all-in-one (Postgres + Auth + Storage in 1 dashboard)', skipIf: 'You prefer modular separate vendors' },
        { pick: 'Neon + Better Auth', bestFor: 'Clean modular Postgres with Git-like DB branches & zero per-MAU auth fees', skipIf: 'You want bundled file storage in one console' },
        { pick: 'SQLite / Turso', bestFor: 'Local-first apps, CLIs, single-node projects, or read-heavy edge sites', skipIf: 'Many servers write concurrently to one DB' },
        { pick: 'Redis / Upstash', bestFor: 'Add-on for rate limiting, hot caches & locks (NOT your main DB)', skipIf: 'Traffic is tiny and Postgres already responds in <20ms' }
      ]
    },
    {
      nodeId: 'svc-flow',
      title: 'Which Async / Queue Tool Should I Pick?',
      rows: [
        { pick: 'SSE (Built-in HTTP)', bestFor: 'Streaming AI chat tokens or progress bars one-way to the browser', skipIf: 'You need two-way multiplayer cursors (use WebSockets/Liveblocks)' },
        { pick: 'Inngest / Trigger.dev', bestFor: 'Serverless multi-step workflows, AI pipelines, retries & sleeps', skipIf: 'You just need a dumb 1-step queue on an existing Redis container' },
        { pick: 'Upstash QStash / SQS', bestFor: 'Simple fire-and-forget job buffering & webhook spike absorption', skipIf: 'You need complex resumable multi-step state machines' },
        { pick: 'BullMQ / Kafka', bestFor: 'BullMQ = self-hosted Docker+Redis; Kafka = massive multi-team event logs', skipIf: 'You are a small team or serverless app (skip Kafka!)' }
      ]
    },
    {
      nodeId: 'svc-compute',
      title: 'Where Should I Host My App?',
      rows: [
        { pick: 'Cloudflare Pages / Vercel', bestFor: 'Static learning sites, React/Next.js apps, instant PR previews ($0 start)', skipIf: 'You run long WebSocket daemons or heavy Python ML servers' },
        { pick: 'Railway / Fly.io / Render', bestFor: 'Always-on Docker containers, Python FastAPI, WebSockets, predictable pricing', skipIf: 'A static site or simple serverless route is plenty' },
        { pick: 'Google Cloud Run / Lambda', bestFor: 'Teams already inside GCP/AWS needing enterprise IAM & scale-to-zero containers', skipIf: 'You want zero cloud console configuration' },
        { pick: 'Kubernetes (K8s)', bestFor: 'Large orgs with dedicated platform/SRE teams managing 20+ services', skipIf: 'Almost everyone else — do NOT start here!' }
      ]
    },
    {
      nodeId: 'svc-mobile',
      title: 'Web App vs Cross-Platform vs Pure Native?',
      rows: [
        { pick: 'Responsive Web / PWA', bestFor: 'Instant link sharing, zero App Store review, fastest iteration', skipIf: 'You need background push, Bluetooth, widgets, or App Store discovery' },
        { pick: 'React Native + Expo', bestFor: '90% of iOS & Android apps — 1 TypeScript codebase + Expo Go testing', skipIf: 'Heavy 3D games (Unity/Godot) or Apple-only AR/Metal apps' },
        { pick: 'SwiftUI / Jetpack Compose', bestFor: 'Peak native OS polish, widgets, Watch/VisionOS, or dedicated iOS/Android teams', skipIf: 'Small team needing both iOS & Android without doubling work' }
      ]
    },
    {
      nodeId: 'svc-sec',
      title: 'Which Auth Tool Should I Pick?',
      rows: [
        { pick: 'Better Auth', bestFor: 'TypeScript apps wanting full DB ownership & $0/user scaling', skipIf: 'You want prebuilt drop-in login UI components in 15 minutes' },
        { pick: 'Clerk / Auth0', bestFor: 'Prebuilt sign-in/org UI, MFA, and enterprise SSO out of the box', skipIf: 'You want zero per-MAU fees or auth tables inside your own Postgres' },
        { pick: 'Supabase Auth', bestFor: 'Already using Supabase Postgres + RLS — tight native integration', skipIf: 'Using a completely separate database host' }
      ]
    },
    {
      nodeId: 'svc-files',
      title: 'Files & AI Search: Where Do They Go?',
      rows: [
        { pick: 'Cloudflare R2 vs AWS S3', bestFor: 'R2 = $0 download egress for public media; S3 = standard inside AWS stacks', skipIf: 'Files are tiny static assets shipped in your repo' },
        { pick: 'pgvector vs Pinecone/Qdrant', bestFor: 'pgvector = default if already on Postgres (<10M chunks); Qdrant/Pinecone = massive scale', skipIf: 'Entire doc set is <50 pages (just use long prompt context + caching!)' },
        { pick: 'Meilisearch / Typesense', bestFor: 'Instant typo-tolerant search bars with facets & filters', skipIf: 'Under ~500 items (filter right in the browser for $0!)' }
      ]
    }
  ],

  threads: [
    {
      id: 'all',
      name: 'All Pillars',
      color: 'var(--primary, #6366f1)',
      aha: '9 core technology pillars repeat from 1 line of code to AWS, Azure & GCP — and you can add your own anytime.',
      ahaAnalogy: 'Every piece of tech—from variables and DNS to security, mobile, and big-cloud services—scales up from simple everyday habits.'
    },
    {
      id: 'state',
      name: 'Data & State',
      color: 'var(--chart-1, #60a5fa)',
      aha: 'A variable, UI state, Redis, and Postgres are the same idea — just with longer lifespans.',
      ahaAnalogy: 'From a sticky note (variable) to a whiteboard (UI state) to a locked filing cabinet (database).'
    },
    {
      id: 'shape',
      name: 'Files & Search',
      color: 'var(--chart-6, #2dd4bf)',
      aha: 'Types in code become JSON contracts over HTTP, then object buckets, search indexes, and AI vectors.',
      ahaAnalogy: 'From a labeled form (types) to a sealed envelope (JSON) to a warehouse & smart librarian (S3 + search).'
    },
    {
      id: 'logic',
      name: 'Compute & AI',
      color: 'var(--chart-2, #34d399)',
      aha: 'A function, an API route, a serverless handler, and an AI MCP tool are all: input → work → output.',
      ahaAnalogy: 'From a kitchen recipe (function) to an order counter (API) to cloud kitchens & AI sous-chefs.'
    },
    {
      id: 'flow',
      name: 'Async & Comms',
      color: 'var(--chart-4, #c084fc)',
      aha: 'Async/await, streaming, and message queues solve one problem: never freeze while waiting.',
      ahaAnalogy: 'From a cafe buzzer (async) to a live ticker (streams) to a kitchen ticket rail & post office (queues + email).'
    },
    {
      id: 'security',
      name: 'Security',
      color: 'var(--chart-5, #fb7185)',
      aha: 'Validating input and hiding secrets scale into sessions, tenant isolation (RLS), WAFs, and vaults.',
      ahaAnalogy: 'From locking your diary to checking IDs at the door, keycards per room, and an armored vault.'
    },
    {
      id: 'testing',
      name: 'Testing & QA',
      color: 'var(--chart-3, #fbbf24)',
      aha: 'Checking edge cases in one function scales into unit suites, real-browser E2E tests, CI gates, and AI evals.',
      ahaAnalogy: 'From tasting the soup once to a pilot\'s full automated pre-flight checklist on every single launch.'
    },
    {
      id: 'mobile',
      name: 'Mobile & UI',
      color: 'var(--info, #38bdf8)',
      aha: 'Layout boxes and tap events scale into reusable components, offline-ready mobile apps, and app-store releases.',
      ahaAnalogy: 'From sketching one room on paper to modular blueprints that adapt cleanly to phones, tablets, and desktops.'
    },
    {
      id: 'infra',
      name: 'Network & Infra',
      color: 'var(--warning, #f59e0b)',
      aha: 'IPs & ports on localhost scale into global DNS, CDNs, load balancers, private cloud VPCs, and Infrastructure as Code.',
      ahaAnalogy: 'From your apartment address to a global post office, front-desk traffic cop, gated private office, and repeatable blueprints.'
    },
    {
      id: 'ops',
      name: 'Ops & Money',
      color: 'var(--success, #22c55e)',
      aha: 'Clear error handling and logs scale into crash alerts, tracing, product analytics, and PCI-safe billing.',
      ahaAnalogy: 'From writing down what went wrong to smoke alarms, security cameras, and an armored cash register.'
    }
  ],

  altitudes: [
    { id: 1, label: '1 · CODE BASICS', sub: 'Inside 1 file' },
    { id: 2, label: '2 · APP MECHANICS', sub: 'App & team layer' },
    { id: 3, label: '3 · SYSTEM PILLARS', sub: 'Architecture' },
    { id: 4, label: '4 · CLOUD & TOOLS', sub: 'AWS · Azure · GCP · Indie' }
  ],

  nodes: [
    // ===== COLUMN 0: DATA & STATE =====
    {
      id: 'var', thread: 'state', row: 0,
      title: 'Variable', sub: 'Hold a value in RAM',
      analogyTitle: 'Sticky Note on Your Desk',
      analogySummary: 'A temporary sticky note with a label on it ("score = 10"). Instant to read or erase, but swept away the second the page refreshes or server restarts.',
      summary: 'A labeled slot in short-term memory (RAM) that holds a value while your program runs.',
      analogyWhen: ['Remembering a player\'s score, typed name, or temporary math step while the page is open.', 'Use `const` for labels that stay fixed, and `let` when the number will update.'],
      when: ['Remembering a user\'s name, score, or intermediate value while code executes.', 'Use `const` by default and `let` only when the value will be reassigned.'],
      why: 'Lets code remember and update values dynamically—but short-term memory (RAM) wipes clean on every restart.',
      avoid: 'Keeping real user data in a temporary server list (`let users = []`)—the next restart erases everything.',
      aiTip: 'If AI stores app data in an in-memory object on the server, ask: "What happens when the server restarts?"',
      resources: [
        { label: 'MDN: Variables', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Variables' },
        { label: 'JavaScript.info: Variables', url: 'https://javascript.info/variables' }
      ],
      demo: {
        label: 'Try it: Why RAM variables reset',
        states: [
          { btn: 'Set score = 10', code: 'let score = 0;\nscore = 10;\nconsole.log(score);', out: 'score → 10 (in RAM)', note: 'Lives on your temporary sticky note.' },
          { btn: 'score += 5', code: 'let score = 10;\nscore = score + 5;\nconsole.log(score);', out: 'score → 15 (in RAM)', note: 'Updates in nanoseconds.' },
          { btn: 'Reload Page ↻', code: '// Tab refreshes or server restarts...\nlet score = 0;', out: 'score → 0 (WIPED!)', note: 'RAM resets! That is why Databases exist.' }
        ]
      }
    },
    {
      id: 'ui-state', thread: 'state', row: 1,
      title: 'UI State', sub: 'Live screen memory',
      analogyTitle: 'The Room\'s Live Whiteboard',
      analogySummary: 'Whatever is written on the whiteboard (open tab, typed text, heart count) updates on screen automatically whenever a value changes.',
      summary: 'Reactive frontend state (React state, URL params, `localStorage`) that redraws the screen automatically.',
      when: ['Form inputs, open modals, active filters, and optimistic instant UI updates.', 'Put shareable filters in the URL so links reproduce the exact view.'],
      why: 'Modern UIs follow `UI = function(state)`—change the data once and every dependent view stays in sync.',
      avoid: 'Duplicating your entire server database into complex client state stores unnecessarily.',
      aiTip: 'Tell AI: "Keep shareable navigation in URL params and temporary interactive state local."',
      resources: [
        { label: 'React Docs: Managing State', url: 'https://react.dev/learn/managing-state' },
        { label: 'MDN: Web Storage API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API' }
      ],
      demo: {
        label: 'Try it: Reactive state updates UI',
        states: [
          { btn: 'likes = 0', code: 'const [likes, setLikes] = useState(0);\n// Screen: <button>♥ {likes}</button>', out: 'Screen: [ ♥ 0 ]', note: 'Lives in browser memory while viewing.' },
          { btn: 'Tap ♥ (+1)', code: 'setLikes(1);\nfetch("/api/like", { method: "POST" });', out: 'Screen: [ ♥ 1 ] → saving to DB', note: 'Feels instant locally while syncing permanently.' }
        ]
      }
    },
    {
      id: 'sys-db', thread: 'state', row: 2,
      title: 'Databases', sub: 'Permanent + hot state',
      analogyTitle: 'Filing Cabinet + Countertop Tray',
      analogySummary: 'A relational database (Postgres) is your fireproof filing cabinet remembering records forever. A cache (Redis) is the countertop tray holding your 20 most-grabbed notes.',
      summary: 'Durable storage engines (SQL, NoSQL, OLAP) for permanent records paired with in-memory caches for sub-millisecond hot lookups.',
      when: ['Any accounts, content, or orders that must survive restarts.', 'Add a cache when rate limits or hot repeated reads stress the DB.'],
      why: 'Separating durable truth (disk + ACID) from disposable speed (RAM + TTL) keeps apps fast and reliable.',
      avoid: 'Adding 4 databases on day 1—start with Postgres until a concrete bottleneck demands another.',
      aiTip: 'Tell AI: "Use Postgres as the single source of truth with normalized tables, foreign keys, and clean migrations."',
      resources: [
        { label: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/' },
        { label: 'Use The Index, Luke!', url: 'https://use-the-index-luke.com/' }
      ],
      demo: {
        label: 'Try it: Classroom Class / Object → SQL Tables & Join',
        states: [
          { btn: '1. In-Code Object', code: '// In Java / Python / TS:\nclass User { id; name; }\nclass Post { id; authorId; title; }', out: 'Lives in RAM while running', note: 'Objects reference each other by ID.' },
          { btn: '2. SQL Tables (Postgres)', code: 'CREATE TABLE users (id UUID PRIMARY KEY, name TEXT);\nCREATE TABLE posts (\n  id UUID PRIMARY KEY,\n  author_id UUID REFERENCES users(id),\n  title TEXT\n);', out: 'Saved forever on disk + enforced link!', note: 'Foreign keys stop orphan posts automatically.' },
          { btn: '3. SQL JOIN / ORM Query', code: 'SELECT posts.title, users.name\nFROM posts\nJOIN users ON posts.author_id = users.id\nWHERE posts.author_id = $1;', out: '[{ title: "My App", name: "Devon" }]', note: 'One fast query combines related tables safely.' }
        ]
      }
    },
    {
      id: 'svc-db', thread: 'state', row: 3,
      title: 'Databases & Cache', sub: '9 tools to compare',
      analogyTitle: 'Picking Your Storage Engine',
      analogySummary: 'Compare 9 real-world databases, caches, and analytics warehouses—plus a side-by-side tie-breaker table.',
      summary: 'Production relational databases, serverless SQL, NoSQL document stores, caches, and analytics warehouses.'
    },

    // ===== COLUMN 1: FILES & SEARCH =====
    {
      id: 'types', thread: 'shape', row: 0,
      title: 'Types & Objects', sub: 'Give data a shape',
      analogyTitle: 'A Labeled Form with Boxes',
      analogySummary: 'Instead of messy notes, you use a structured form: Name (text), Age (number), Paid (yes/no). Humans and AI both know exactly what fits each box.',
      summary: 'Structuring data into objects and arrays with explicit types (`string`, `number`, `boolean`).',
      when: ['Modeling real entities (`User`, `Course`, `Order`) cleanly.', 'Catching field typos before running the code.'],
      why: 'Strong types make complex codebases legible and turn the compiler into an automatic proofreader.',
      avoid: 'Passing untyped blobs where nobody knows if `price` is `"$10"`, `10`, or `1000` cents.',
      aiTip: 'Define TypeScript interfaces (or Python dataclasses/Pydantic) first—they catch most AI mistakes early.',
      resources: [
        { label: 'TypeScript in 5 Minutes', url: 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html' },
        { label: 'MDN: Data Structures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures' }
      ],
      demo: {
        label: 'Try it: Catching shape bugs early',
        states: [
          { btn: 'Valid Shape ✓', code: 'type User = { name: string; pro: boolean };\nconst u: User = { name: "Maya", pro: true };', out: '✓ Clean & predictable', note: 'Autocomplete and safety everywhere.' },
          { btn: 'Wrong Type ✗', code: 'type User = { name: string; pro: boolean };\nconst u: User = { name: "Maya", pro: "yes" };', out: '✗ Error: "yes" is text, not boolean', note: 'Bug stopped before users ever see it.' }
        ]
      }
    },
    {
      id: 'json-schemas', thread: 'shape', row: 1,
      title: 'JSON & Zod', sub: 'Contracts over wire',
      analogyTitle: 'A Sealed Shipping Manifest',
      analogySummary: 'Apps pack data into a standard text envelope (JSON) and inspect it at the door with a checklist (Zod/Pydantic) so malformed packages never get inside.',
      summary: 'Serializing objects to JSON across networks and validating runtime payloads with schemas (Zod / Pydantic).',
      when: ['API inputs, webhook payloads, environment variables, and structured LLM outputs.'],
      why: 'Compile-time types vanish over the network; runtime validation blocks corrupt or hostile payloads.',
      avoid: 'Trusting raw incoming request data directly in database queries.',
      aiTip: 'Use one shared Zod (TS) or Pydantic (Python) schema to validate incoming requests and AI tool inputs.',
      resources: [
        { label: 'MDN: Working with JSON', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON' },
        { label: 'Zod Documentation', url: 'https://zod.dev/' }
      ],
      demo: {
        label: 'Try it: Boundary validation',
        states: [
          { btn: 'Valid JSON ✓', code: 'const Signup = z.object({ email: z.string().email() });\nSignup.parse({ email: "alex@school.edu" });', out: '✓ Passed → Safe to save', note: 'Verified data enters your backend.' },
          { btn: 'Bad Payload ✗', code: 'Signup.parse({ email: "not-an-email" });', out: '✗ 400 Rejected: Invalid email', note: 'Stopped cleanly before touching the DB.' }
        ]
      }
    },
    {
      id: 'sys-files', thread: 'shape', row: 2,
      title: 'Files & Search', sub: 'Blobs, CMS & vectors',
      analogyTitle: 'Warehouse + Smart Librarian',
      analogySummary: 'Object Storage (S3/R2) is a giant cheap warehouse for bulky files (videos, PDFs, photos). Search & Vector engines are librarians who find the exact page despite typos or vague wording.',
      summary: 'Object buckets for binary media, headless CMSs for editors, full-text search, and AI vector retrieval (RAG).',
      when: ['User file/video uploads (Object Storage).', 'Typo-tolerant search bars or grounding AI in private docs (RAG).'],
      why: 'Databases bloat on large files and SQL `LIKE` misses typos and semantic meaning.',
      avoid: 'Storing raw images/PDFs in SQL rows or adding a dedicated vector DB before checking `pgvector`.',
      aiTip: 'Ask AI for direct presigned uploads to S3/R2 and hybrid search (keyword + vector) for RAG.',
      resources: [
        { label: 'What is Object Storage?', url: 'https://www.cloudflare.com/learning/cloud/what-is-object-storage/' },
        { label: 'pgvector Guide', url: 'https://github.com/pgvector/pgvector' }
      ]
    },
    {
      id: 'svc-files', thread: 'shape', row: 3,
      title: 'Files, CMS & Search', sub: '8 tools to compare',
      analogyTitle: 'Picking Media & Search Tools',
      analogySummary: 'Compare 8 services for storing files/video, managing content for non-coders, and powering instant or AI search.',
      summary: 'Object buckets, media pipelines, headless CMS studios, vector databases, and typo-tolerant search engines.'
    },

    // ===== COLUMN 2: COMPUTE & AI =====
    {
      id: 'func', thread: 'logic', row: 0,
      title: 'Function', sub: 'Input → Output unit',
      analogyTitle: 'A Reusable Kitchen Recipe',
      analogySummary: 'Put ingredients in (inputs), follow clear steps, get a finished dish out (output). Write it once and reuse it 1,000 times.',
      summary: 'A named, reusable block of logic that takes parameters, runs steps, and returns a result.',
      when: ['Naming reusable rules (tax math, formatting, grading).', 'Breaking a big messy file into small testable units.'],
      why: 'Pure functions (same input → always same output) are the core building block of APIs, serverless handlers, and AI tools.',
      avoid: '300-line mega-functions that mix math, global mutations, network calls, and HTML rendering.',
      aiTip: 'Ask AI: "Keep business logic in small pure functions separate from UI/HTTP glue."',
      resources: [
        { label: 'MDN: Functions', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Functions' },
        { label: 'JavaScript.info: Functions', url: 'https://javascript.info/function-basics' }
      ],
      demo: {
        label: 'Try it: Deterministic recipe',
        states: [
          { btn: 'price(100, 20%)', code: 'function applyDiscount(price, pct) {\n  return price * (1 - pct);\n}\napplyDiscount(100, 0.20);', out: 'Returns → 80', note: 'Same inputs always produce 80.' },
          { btn: 'price(50, 10%)', code: 'applyDiscount(50, 0.10);', out: 'Returns → 45', note: 'Same recipe works locally, in an API, or as an AI tool.' }
        ]
      }
    },
    {
      id: 'api-routes', thread: 'logic', row: 1,
      title: 'API & Routes', sub: 'Callable over HTTP',
      analogyTitle: 'The Restaurant Order Counter',
      analogySummary: 'Customers (browsers/phones) don\'t walk into the kitchen (your DB & secrets). They place structured orders at the counter (`GET /menu`, `POST /order`).',
      summary: 'Backend HTTP endpoints (REST / OpenAPI, FastAPI, or typed TypeScript RPC) exposing trusted server logic.',
      analogyWhen: ['Whenever your screen needs secret API keys, saved database info, payments, or permission checks.'],
      when: ['Anything needing secret keys, database writes, payments, or permission checks.'],
      why: 'Client code runs on the user\'s device and can be modified; API routes form the trusted server boundary.',
      avoid: 'Putting secret AI or database keys in frontend JavaScript or mobile bundles.',
      aiTip: 'Ask AI: "Use standard REST JSON routes (FastAPI / Next.js) for web+mobile apps, or typed RPC for TS-only monorepos."',
      resources: [
        { label: 'MDN: Overview of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview' },
        { label: 'OpenAPI Specification', url: 'https://swagger.io/specification/' }
      ],
      demo: {
        label: 'Try it: Read vs Write routes',
        states: [
          { btn: 'GET (Read)', code: 'GET /api/courses?level=beginner\n→ 200 OK [{ "id": 1, "title": "Foundations" }]', out: 'Read-only fetch (safe & cacheable)', note: 'GET reads; never deletes or charges.' },
          { btn: 'POST (Write)', code: 'POST /api/enroll (Auth + JSON)\n→ 201 Created { "enrolled": true }', out: 'Verified write saved to DB', note: 'Server checks identity + schema first.' }
        ]
      }
    },
    {
      id: 'sys-compute', thread: 'logic', row: 2,
      title: 'Compute & AI', sub: 'Hosting, edge & agents',
      analogyTitle: 'Pop-Up Trucks vs Always-On Kitchen',
      analogySummary: 'Serverless is a pop-up food truck that wakes up when orders arrive. Containers are an always-open kitchen. AI models are smart sous-chefs guided by clear recipes and tools.',
      summary: 'Hosting runtimes (serverless, edge, Docker containers) plus LLM model routing, MCP tools, and code sandboxes.',
      when: ['Serverless for bursty web APIs; containers for WebSockets/long processes/Python; LLMs for language & synthesis.'],
      why: 'Matching workload shape to runtime avoids timeouts and runaway costs.',
      avoid: 'Adopting Kubernetes for a small team or running 5-minute AI loops inside a 10-second serverless route.',
      aiTip: 'Tell AI your runtime up front and enforce Zod/Pydantic schemas + `maxSteps` on every AI agent.',
      resources: [
        { label: 'Model Context Protocol (MCP)', url: 'https://modelcontextprotocol.io/' },
        { label: 'Docker Overview', url: 'https://docs.docker.com/get-started/docker-overview/' }
      ]
    },
    {
      id: 'svc-compute', thread: 'logic', row: 3,
      title: 'Hosting, Edge & AI', sub: '10 tools to compare',
      analogyTitle: 'Picking Where Code & AI Run',
      analogySummary: 'Compare 10 platforms that host your code globally, protect your domain, route AI models, and sandbox agent code.',
      summary: 'Serverless hosts, CDN/Edge networks, containers, model APIs, AI SDKs, MCP tools, and isolated sandboxes.'
    },

    // ===== COLUMN 3: ASYNC & COMMS =====
    {
      id: 'async', thread: 'flow', row: 0,
      title: 'Async / Await', sub: 'Wait without freezing',
      analogyTitle: 'The Cafe Order Buzzer',
      analogySummary: 'You order coffee and get a buzzer instead of freezing at the counter blocking the line. You keep chatting while it brews, then grab it when the buzzer rings.',
      summary: 'Running slow I/O (network, DB, AI calls) without blocking the rest of your app while waiting.',
      when: ['Any fetch, DB query, or LLM call.', 'Run independent requests in parallel with `Promise.all`.'],
      why: 'Network calls are millions of times slower than CPU math; async keeps apps smooth and responsive.',
      avoid: 'Sequential `await` inside loops when calls can run in parallel.',
      aiTip: 'Audit AI code for slow `await` waterfalls and parallelize independent fetches with `Promise.all`.',
      resources: [
        { label: 'MDN: Asynchronous JS', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing' },
        { label: 'JavaScript.info: Async/await', url: 'https://javascript.info/async-await' }
      ],
      demo: {
        label: 'Try it: Waterfall vs Parallel',
        states: [
          { btn: 'Slow Line (400ms)', code: 'const user = await getUser();   // 200ms\nconst posts = await getPosts(); // 200ms', out: 'Total wait: 400ms', note: 'Waits for coffee before ordering food.' },
          { btn: 'Parallel (200ms)', code: 'const [user, posts] = await Promise.all([\n  getUser(), getPosts()\n]);', out: 'Total wait: 200ms (2× faster!)', note: 'Both run simultaneously.' }
        ]
      }
    },
    {
      id: 'streams-hooks', thread: 'flow', row: 1,
      title: 'Streams & Events', sub: 'Live push & triggers',
      analogyTitle: 'Live Ticker & Doorbell',
      analogySummary: 'Streams push live words as they happen (like AI chat), and Webhooks ring your server\'s doorbell the second Stripe or GitHub has news.',
      summary: 'Server-Sent Events (SSE), two-way WebSockets, and server-to-server Webhooks.',
      when: ['Streaming AI tokens (SSE), multiplayer cursors (WebSockets), or external triggers (Webhooks).'],
      why: 'Makes apps feel instantaneous and replaces wasteful polling loops.',
      avoid: 'Using WebSockets when plain HTTP SSE solves one-way streaming in 15 lines.',
      aiTip: 'Verify webhook signatures on raw bodies and pass `AbortSignal` to stop streams when users cancel.',
      resources: [
        { label: 'MDN: Server-Sent Events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events' },
        { label: 'Webhooks.fyi', url: 'https://webhooks.fyi/' }
      ],
      demo: {
        label: 'Try it: Blocking vs Streaming',
        states: [
          { btn: 'Blocking (6s wait)', code: 'const text = await ai.complete(); // 6.0s\nres.json({ text });', out: 'First word: 6,000ms', note: 'User stares at a blank spinner.' },
          { btn: 'SSE Stream ⚡', code: 'for await (const chunk of ai.stream()) {\n  res.write(`data: ${chunk}\\n\\n`);\n}', out: 'First word: 250ms!', note: 'Same model, 24× snappier feel.' }
        ]
      }
    },
    {
      id: 'sys-queues', thread: 'flow', row: 2,
      title: 'Queues & Comms', sub: 'Jobs, events & email',
      analogyTitle: 'Kitchen Ticket Rail & Post Office',
      analogySummary: 'When 500 orders hit at once, the ticket rail (Queue) buffers them neatly so nothing drops—and retries if a stove blips. Email/SMS services act as your reliable post office.',
      summary: 'Message queues, durable workflows, event logs, and transactional email/SMS/webhook delivery.',
      when: ['Tasks >2 seconds, bursty webhooks, multi-step AI workflows, and transactional emails/SMS.'],
      why: 'Decouples fast user responses from reliable background execution.',
      avoid: 'Running Kafka on a tiny app or firing unawaited promises inside serverless routes.',
      aiTip: 'Tell AI: "Return 202 fast, enqueue with an idempotency key, and make every step safe to retry."',
      resources: [
        { label: 'Inngest: Durable Execution', url: 'https://www.inngest.com/docs' },
        { label: 'AWS: Message Queues', url: 'https://aws.amazon.com/message-queue/' }
      ]
    },
    {
      id: 'svc-flow', thread: 'flow', row: 3,
      title: 'Queues & Comms', sub: '9 tools to compare',
      analogyTitle: 'Picking Async & Messaging Tools',
      analogySummary: 'Compare 9 services for live streams, multiplayer rooms, durable workflows, queues, email, SMS, and webhooks.',
      summary: 'Streaming protocols, multiplayer engines, durable workflows, message queues, event logs, and messaging APIs.'
    },

    // ===== COLUMN 4: SECURITY =====
    {
      id: 'sec-basics', thread: 'security', row: 0,
      title: 'Secrets & Input', sub: 'Safe input, keys & deps',
      analogyTitle: 'Locking Keys & Checking Deliveries',
      analogySummary: 'Never paste passwords/keys into code you share on GitHub, never let user-typed text turn into live database commands, and check what extra packages AI tries to install.',
      summary: 'Parameterized queries (stopping SQL injection), escaping HTML (stopping XSS), keeping secrets in gitignored `.env` files, and reviewing `package.json` dependencies.',
      analogyWhen: ['Any time a user types into a form or search box, when you add an API key, or when AI offers to install new libraries.'],
      when: ['Every time user input touches SQL, HTML, or prompts; every API key (`.env` in `.gitignore`); every `package.json` diff.'],
      why: '90% of beginner security incidents come from leaked keys on GitHub, unescaped inputs, or blindly installing mystery packages.',
      avoid: 'Gluing user text straight into SQL (`"SELECT ... " + id`), uploading `.env` secret files, or accepting 12 unexplained AI package installs.',
      aiTip: 'Rule: "Use parameterized queries, keep secrets in gitignored `.env`, and explain every new `package.json` dependency before installing."',
      resources: [
        { label: 'OWASP Top 10 Explained', url: 'https://owasp.org/www-project-top-ten/' },
        { label: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security' }
      ],
      demo: {
        label: 'Try it: Unsafe SQL vs Parameterized Query',
        states: [
          { btn: 'Unsafe String ✗', code: '// User enters: 1 OR 1=1\ndb.query("SELECT * FROM users WHERE id=" + id);', out: '⚠ DUMPS ENTIRE USERS TABLE!', note: 'SQL Injection: user text became live SQL code.' },
          { btn: 'Parameterized ✓', code: '// Input treated strictly as data:\ndb.query("SELECT * FROM users WHERE id=$1", [id]);', out: '✓ Safe! Returns 0 rows for invalid ID', note: 'Parameters separate code from untrusted data.' }
        ]
      }
    },
    {
      id: 'sec-app', thread: 'security', row: 1,
      title: 'AuthN & AuthZ', sub: 'Who vs What allowed',
      analogyTitle: 'Passport at Door vs Room Keycard',
      analogySummary: 'Authentication (AuthN) checks your passport to prove WHO you are. Authorization (AuthZ) checks your keycard to prove WHICH private notes or rooms belong to you.',
      summary: 'Verifying identity (web `HttpOnly` cookies; mobile `expo-secure-store` / Keychain + OAuth PKCE) AND enforcing per-record ownership on every route.',
      when: ['Every multi-user web or mobile app—stopping IDOR bugs where User A reads `/api/notes/user-b-id`.'],
      why: 'AI frequently checks login (`if (!session)`) but forgets ownership (`where userId = session.userId`).',
      avoid: 'Storing tokens in browser `localStorage` or unencrypted mobile `AsyncStorage`, or trusting a `userId` sent from the client.',
      aiTip: 'Tell AI: "Derive `userId`/`orgId` from the verified server session (HttpOnly cookie on web, Keychain/SecureStore token on mobile) and scope every DB query."',
      resources: [
        { label: 'MDN: Web Security Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/Security' },
        { label: 'Expo SecureStore Docs', url: 'https://docs.expo.dev/versions/latest/sdk/securestore/' }
      ],
      demo: {
        label: 'Try it: AuthN-only bug vs AuthN + AuthZ',
        states: [
          { btn: 'AuthN Only (Bug!) ✗', code: 'if (!session) return 401;\n// Forgot owner check!\nreturn db.notes.findById(req.params.id);', out: '⚠ User A reads User B\'s private note!', note: 'Classic IDOR breach—even though User A logged in.' },
          { btn: 'AuthN + AuthZ ✓', code: 'if (!session) return 401;\nreturn db.notes.findFirst({\n  where: { id: req.params.id, userId: session.userId }\n});', out: '✓ 404 Not Found for User B\'s note', note: 'Scoped to the logged-in owner on every query.' }
        ]
      }
    },
    {
      id: 'sys-sec', thread: 'security', row: 2,
      title: 'Defense & Vaults', sub: 'RLS, WAF & supply chain',
      analogyTitle: 'Layered Building Security',
      analogySummary: 'Production apps layer defenses: a perimeter fence (WAF/rate limits), keycards per floor (RLS), a shared safe (secrets vault), and automated package scanners.',
      summary: 'Defense-in-depth across edge WAF/DDoS, database Row-Level Security (RLS), encrypted secret managers, and dependency scanning.',
      when: ['Handling real user accounts, multi-tenant teams, or public endpoints exposed to bots.'],
      why: 'One human or AI oversight shouldn\'t cause a full breach—layered guardrails catch mistakes automatically.',
      avoid: 'Rolling custom cryptography/password hashing or leaving admin endpoints unprotected.',
      aiTip: 'Ask AI to run a pre-launch security checklist: headers, CORS origins, rate limits, RLS policies, and dependency audit.',
      resources: [
        { label: 'Postgres RLS Guide', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' },
        { label: 'Cloudflare Security Learning Center', url: 'https://www.cloudflare.com/learning/security/what-is-web-application-security/' }
      ]
    },
    {
      id: 'svc-sec', thread: 'security', row: 3,
      title: 'Security & Auth', sub: '6 tools to compare',
      analogyTitle: 'Picking Security & Auth Tools',
      analogySummary: 'Compare 6 battle-tested tools for sign-in, tenant permissions, secret vaults, bot/DDoS defense, and vulnerability scanning.',
      summary: 'Authentication frameworks, hosted identity, database/fine-grained AuthZ, secrets vaults, WAF, and dependency scanners.'
    },

    // ===== COLUMN 5: TESTING & QA =====
    {
      id: 'test-basics', thread: 'testing', row: 0,
      title: 'Assertions & Cases', sub: 'Prove logic handles edges',
      analogyTitle: 'Tasting the Dish Before Serving',
      analogySummary: 'An assertion is a 1-line check ("expect 20% off $100 to equal $80")—especially testing weird inputs like `$0`, negative numbers, or blank text before users find them.',
      summary: 'Writing automated `expect(actual).toBe(expected)` checks covering normal inputs and boundary/edge cases.',
      when: ['Any pricing rule, permission check, parser, or calculation—and every bug you fix once so it stays fixed.'],
      why: 'In the AI era, tests are your compass: AI can edit 10 files in seconds, and assertions prove old rules didn\'t break.',
      avoid: 'Only testing one happy input (`100`) and skipping `0`, empty lists, or invalid types.',
      aiTip: 'Prompt: "Before fixing this bug, write a failing unit test covering the edge case—then fix until it passes."',
      resources: [
        { label: 'Vitest Guide', url: 'https://vitest.dev/guide/' },
        { label: 'Testing Trophy Explained', url: 'https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications' }
      ],
      demo: {
        label: 'Try it: Happy path vs Edge-case catch',
        states: [
          { btn: 'Happy Path ✓', code: 'expect(splitBill(100, 4)).toBe(25);', out: '✓ Passed (100 / 4 = 25)', note: 'Normal case works fine.' },
          { btn: 'Edge Case Caught!', code: 'expect(() => splitBill(100, 0)).toThrow("0 people");', out: '✓ Caught divide-by-zero before prod!', note: 'Edge-case tests stop `Infinity` / `NaN` bugs.' }
        ]
      }
    },
    {
      id: 'test-app', thread: 'testing', row: 1,
      title: 'Git, Unit & E2E', sub: 'Save points + real flows',
      analogyTitle: 'Save Points + Robotic Test Driver',
      analogySummary: 'Git branches give you undoable save points; Unit tests check small pieces in milliseconds; End-to-End tests drive the real web browser (Playwright) or phone simulator (Maestro) like a real user.',
      summary: 'Combining Git branches, fast unit/integration tests (Vitest/Pytest), and real E2E tests (Playwright for web, Maestro/Simulators for mobile).',
      when: ['Protect your top 5 critical journeys (sign up, login, core create/save, checkout) with automated E2E tests.'],
      why: 'Unit tests miss broken wiring between frontend, API, and DB; E2E tests prove the whole journey works.',
      avoid: 'Testing brittle CSS class names instead of visible user roles (`getByRole`).',
      aiTip: 'Commit working code before big AI refactors and require AI to run your test suite after every edit.',
      resources: [
        { label: 'Learn Git Branching', url: 'https://learngitbranching.js.org/' },
        { label: 'Playwright Best Practices', url: 'https://playwright.dev/docs/best-practices' }
      ],
      demo: {
        label: 'Try it: Unit vs Real-Browser E2E',
        states: [
          { btn: 'Unit Test (5ms)', code: 'test("discount math", () => {\n  expect(discount(100, 0.2)).toBe(80);\n});', out: '✓ Instant check on pure logic', note: 'Runs hundreds of times per second.' },
          { btn: 'E2E Browser Test', code: 'await page.getByRole("button", { name: "Buy" }).click();\nawait expect(page.getByText("Confirmed")).toBeVisible();', out: '✓ Proves UI + API + DB all work together', note: 'Catches real integration bugs.' }
        ]
      }
    },
    {
      id: 'sys-test', thread: 'testing', row: 2,
      title: 'CI/CD & AI Evals', sub: 'Automated merge gates',
      analogyTitle: 'Automated Factory Inspection Line',
      analogySummary: 'Every time anyone proposes a code change, an automated inspector runs types, tests, load checks, and AI grading rubrics (evals) before letting it reach real users.',
      summary: 'Continuous Integration pipelines, preview environments, visual/accessibility checks, load testing, and automated LLM evals.',
      when: ['Every team repo, and every AI feature where prompt edits need objective grading instead of guessing.'],
      why: 'Turns AI coding speed into calm confidence—deploy 10 times a day without crossing your fingers.',
      avoid: '15-minute flaky CI pipelines that teams start bypassing.',
      aiTip: 'Keep CI under 2 minutes and build a 20-case golden eval set for every AI prompt you ship.',
      resources: [
        { label: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions' },
        { label: 'Demystifying AI Evals', url: 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents' }
      ]
    },
    {
      id: 'svc-test', thread: 'testing', row: 3,
      title: 'Testing & QA', sub: '6 tools to compare',
      analogyTitle: 'Picking Testing & Quality Tools',
      analogySummary: 'Compare 6 essential tools for unit tests, web/mobile E2E, CI merge gates, UI component previews, load tests, and AI evals.',
      summary: 'Unit runners, web & mobile E2E automation, CI/CD pipelines, component sandboxes, load generators, and LLM eval suites.'
    },

    // ===== COLUMN 6: MOBILE & UI =====
    {
      id: 'ui-basics', thread: 'mobile', row: 0,
      title: 'Layout & Events', sub: 'Boxes, taps & accessibility',
      analogyTitle: 'Nested Boxes on a Flexible Grid',
      analogySummary: 'Every web or mobile screen is just boxes inside boxes (Flexbox/Grid) that reshape smoothly from a phone to a monitor, listening for taps, swipes, and keyboard keys—and labeled clearly for screen readers.',
      summary: 'Semantic UI trees (HTML on web; `<View>`/`<Text>` in React Native), responsive Flexbox/Grid layout, touch/click events, and accessibility.',
      when: ['Every user-facing screen—designing phone-first keeps layouts clean and uncluttered everywhere.'],
      why: 'Clean layout fundamentals prevent clipped text, tiny tap targets, and unusable screens.',
      avoid: 'Hardcoding fixed desktop widths (`width: 900px`) that overflow on phones.',
      aiTip: 'Tell AI: "Use responsive flexbox/grid, accessible semantic buttons/labels, and verify at both 375px phone and desktop widths."',
      resources: [
        { label: 'Flexbox Froggy (Interactive Game)', url: 'https://flexboxfroggy.com/' },
        { label: 'web.dev: Responsive Design', url: 'https://web.dev/learn/design' }
      ],
      demo: {
        label: 'Try it: Web Grid vs Mobile Native Flexbox',
        states: [
          { btn: 'Web Desktop (728px)', code: '.grid { display: grid;\n  grid-template-columns: 1fr 1fr; gap: 12px; }', out: '[ Card A ]  [ Card B ]', note: '2 columns side-by-side on desktop web.' },
          { btn: 'Phone / React Native', code: '<View style={{ flexDirection: "column", gap: 12 }}>\n  <Card title="A" /><Card title="B" />\n</View>', out: '[ Card A ]\n[ Card B ]', note: 'Stacks cleanly with thumb-friendly tap targets.' }
        ]
      }
    },
    {
      id: 'ui-app', thread: 'mobile', row: 1,
      title: 'Components & Offline', sub: 'Reusable UI, SQLite & push',
      analogyTitle: 'LEGO Bricks Built for Subway Wi-Fi',
      analogySummary: 'Build reusable bricks (Button, Card, Modal) with shared colors—and on mobile, save workouts/notes locally on the phone (`expo-sqlite`) so the app keeps working in airplane mode and syncs when signal returns.',
      summary: 'Component libraries, navigation, design tokens, on-device offline storage (`expo-sqlite` / MMKV) + sync queues, and timely OS permission requests.',
      when: ['Any multi-screen web or mobile app where consistency, instant open speed, and offline resilience matter.'],
      why: 'Shared tokens stop visual drift across AI edits, and local caching makes mobile apps feel instant even on spotty cellular.',
      avoid: 'Asking for Push/Camera permissions on the very first second of app launch (users tap Deny, and Apple may reject it!).',
      aiTip: 'Tell AI: "Use theme tokens, handle loading/empty/offline states, cache mobile reads in `expo-sqlite`, and request OS permissions only on user tap."',
      resources: [
        { label: 'React Quick Start', url: 'https://react.dev/learn' },
        { label: 'Expo Tutorial (Build a Mobile App)', url: 'https://docs.expo.dev/tutorial/introduction/' }
      ],
      demo: {
        label: 'Try it: Mobile Offline Sync',
        states: [
          { btn: 'Online ✓', code: 'await db.insert(workouts, entry); // expo-sqlite\nawait api.post("/workouts", entry);', out: 'Saved on phone + synced to cloud', note: 'Instant local feel + backed up safely.' },
          { btn: 'Subway Offline ✈', code: 'await db.insert(workouts, { ...entry, synced: 0 });\n// Syncs automatically when signal returns!', out: 'Works 100% offline → queued to sync', note: 'Zero lost workouts on bad cell signal.' }
        ]
      }
    },
    {
      id: 'sys-mobile', thread: 'mobile', row: 2,
      title: 'Web vs Mobile Stores', sub: 'PWA, Expo, Native & Review',
      analogyTitle: 'Website vs Universal App vs Custom-Built',
      analogySummary: 'Web apps launch instantly via a link with zero gatekeepers. Expo/React Native ships iOS + Android from one codebase. Submitting to Apple/Google adds real steps: TestFlight betas, $99/yr Apple fee, and App Store review.',
      summary: 'Choosing Responsive Web/PWA vs Cross-Platform (React Native/Expo) vs Pure Native (SwiftUI/Kotlin), plus Simulators, TestFlight, and App Store / Play review.',
      when: ['Web first for instant discovery; Expo for 90% of mobile apps; pure Native for heavy 3D/AR/OS-deep hardware apps.'],
      why: 'Choosing wisely avoids maintaining two separate codebases and prepares you early for App Store guidelines (IAP, privacy labels, delete-account button).',
      avoid: 'Building separate Swift + Kotlin apps on day 1, or forgetting Apple\'s required in-app account deletion & IAP rules.',
      aiTip: 'Share TypeScript types across web and Expo in one monorepo, and run an App Store checklist (privacy strings, account delete, TestFlight) before submitting.',
      resources: [
        { label: 'Expo EAS Build & Submit', url: 'https://docs.expo.dev/submit/introduction/' },
        { label: 'Apple App Review Guidelines', url: 'https://developer.apple.com/app-store/review/guidelines/' }
      ]
    },
    {
      id: 'svc-mobile', thread: 'mobile', row: 3,
      title: 'Mobile & UI', sub: '6 tools to compare',
      analogyTitle: 'Picking Frontend & Mobile Tools',
      analogySummary: 'Compare 6 leading frameworks and services for web UI, iOS/Android mobile apps, styling systems, push notifications, and in-app purchases.',
      summary: 'Web UI frameworks, cross-platform & native mobile stacks, styling systems, push notifications, and mobile subscriptions.'
    },

    // ===== COLUMN 7: OPS & MONEY =====
    {
      id: 'ops-basics', thread: 'ops', row: 0,
      title: 'Errors & Logs', sub: 'Catch & explain failures',
      analogyTitle: 'Flight Logbook + Safety Net',
      analogySummary: 'Wrap risky calls in `try/catch` so crashes show a polite message, and record clear event notes (what failed, for whom, how long it took) so bugs take minutes instead of hours to trace.',
      summary: 'Graceful `try/catch` boundaries, clear fallback UIs, and structured JSON logging (`requestId`, `durationMs`).',
      analogyWhen: ['Every time your app talks to the internet, reads a file, or calls an AI—so hiccups show a helpful retry button instead of a blank screen.'],
      when: ['Every network call, file parse, and external API boundary from day one.'],
      why: 'Plain `console.log("here")` is useless at scale; structured logs make production bugs searchable in seconds.',
      avoid: 'Empty `catch {}` blocks or logging raw user passwords and tokens.',
      aiTip: 'Tell AI: "Log structured JSON context (`requestId`, `action`, `error`) and render a clean retry UI on failure."',
      resources: [
        { label: 'JavaScript.info: Try...Catch', url: 'https://javascript.info/try-catch' },
        { label: '12-Factor App: Logs', url: 'https://12factor.net/logs' }
      ],
      demo: {
        label: 'Try it: Messy log vs Structured JSON log',
        states: [
          { btn: 'Messy String ✗', code: 'console.log("failed!");', out: 'Output: "failed!" (Which user? Which route?)', note: 'Impossible to search or debug in production.' },
          { btn: 'Structured JSON ✓', code: 'log.error({ reqId: "r9", route: "/pay", ms: 420, err: "Timeout" });', out: 'Searchable by route, latency & error!', note: 'Filterable instantly in Axiom / Datadog / Sentry.' }
        ]
      }
    },
    {
      id: 'ops-app', thread: 'ops', row: 1,
      title: 'Analytics & Flags', sub: 'Measure & roll out safely',
      analogyTitle: 'Dimmer Switches + Visitor Map',
      analogySummary: 'Analytics shows where users smile or get stuck; Feature Flags are dimmer switches letting you turn a new feature on for 5% of users—and flip it off instantly without redeploying.',
      summary: 'Tracking core product milestones, watching anonymized session replays, and gating new features behind remote flags.',
      when: ['Any live product where you want evidence of what helps learners instead of guessing.'],
      why: 'Decouples "deploying code" from "releasing a feature"—eliminating scary big-bang launches.',
      avoid: 'Tracking 150 noisy events nobody opens; focus on 5 meaningful user milestones.',
      aiTip: 'Centralize analytics event names in one typed helper and wrap experimental features behind a flag.',
      resources: [
        { label: 'PostHog Product Analytics', url: 'https://posthog.com/docs/product-analytics' },
        { label: 'Feature Toggles Explained', url: 'https://martinfowler.com/articles/feature-toggles.html' }
      ],
      demo: {
        label: 'Try it: Feature flag safe rollout',
        states: [
          { btn: 'Flag = OFF (Safe)', code: 'if (flags.isEnabled("new-quiz", user)) {\n  return <NewQuiz />;\n}\nreturn <StableQuiz />;', out: 'Code deployed, hidden until ready', note: 'Zero risk while finishing QA.' },
          { btn: 'Flag = 10% Beta', code: '// Toggle in dashboard — no redeploy!\nflags.rollout("new-quiz", 0.10);', out: '10% try it; instant rollback if errors spike', note: 'Safe, calm production launches.' }
        ]
      }
    },
    {
      id: 'sys-ops', thread: 'ops', row: 2,
      title: 'Observability & Pay', sub: 'Alerts, traces & billing',
      analogyTitle: 'Smoke Alarms & Cash Register',
      analogySummary: 'Crash monitors & uptime pings wake you when something breaks; distributed traces spot slow bottlenecks; payment platforms act as your legal armored cash register.',
      summary: 'Error tracking, uptime monitoring, distributed tracing (OpenTelemetry), and PCI-safe billing/subscriptions.',
      when: ['Before onboarding real users or charging the very first dollar.'],
      why: 'Most users quietly leave when things break; observability catches problems early, and Stripe keeps card liability off your servers.',
      avoid: 'Waiting for angry messages to discover your site is down, or rolling custom credit-card forms.',
      aiTip: 'Wire Sentry + uptime pings before launch, and always use verified billing webhooks as your source of truth.',
      resources: [
        { label: 'OpenTelemetry Primer', url: 'https://opentelemetry.io/docs/what-is-opentelemetry/' },
        { label: 'Stripe How Payments Work', url: 'https://docs.stripe.com/payments' }
      ]
    },
    {
      id: 'svc-ops', thread: 'ops', row: 3,
      title: 'Ops & Money', sub: '5 tools to compare',
      analogyTitle: 'Picking Monitoring & Billing',
      analogySummary: 'Compare 5 essential services for crash alerts, product analytics, logs/traces, uptime pages, and web payments.',
      summary: 'Crash monitoring, product analytics & flags, distributed tracing/logs, uptime alerts, and Stripe web billing.'
    },

    // --- 9. NETWORK & INFRA ---
    {
      id: 'net-basics', thread: 'infra', row: 0,
      title: 'IPs, Ports & DNS', sub: 'Addresses & phonebook',
      analogyTitle: 'Street Address & Phonebook',
      analogySummary: 'Every server has a numeric street address (IP), each app sits behind a numbered apartment door (Port like :3000 or :443), and DNS is the phonebook mapping `myapp.com` to that address.',
      summary: 'IP addresses identify machines, TCP ports route traffic to the right process, TLS encrypts traffic over HTTPS (:443), and DNS translates domain names into IPs.',
      when: ['Buying your first custom domain, running `localhost:3000`, or debugging why a live URL fails to connect.'],
      why: 'Understanding DNS records (`A`, `CNAME`, `TXT`), ports, and HTTPS turns "deployment magic" into simple predictable plumbing.',
      avoid: 'Exposing database ports (`5432`, `6379`) to the public internet (`0.0.0.0`) or serving login pages over unencrypted HTTP.',
      aiTip: 'Ask AI: "Generate the exact DNS records (`A`/`CNAME`) needed to point my domain to Cloudflare/Vercel with HTTPS enforced."',
      demo: {
        title: 'Localhost vs Live Domain (DNS → HTTPS)',
        states: [
          {
            label: 'Local Laptop',
            code: 'http://localhost:3000\n// Loops straight back to 127.0.0.1\n// Only your laptop can reach port 3000',
            out: 'Private preview on your own machine',
            note: 'Great for development—invisible to friends or users.'
          },
          {
            label: 'Live Domain',
            code: 'https://groundwork.dev\n// 1. DNS lookup -> 104.21.14.88\n// 2. TLS handshake -> encrypted :443\n// 3. Edge CDN -> responds in 18ms',
            out: '✓ Encrypted global HTTPS via DNS + Edge',
            note: 'DNS finds the IP, TLS encrypts packets, port 443 serves HTTPS.'
          }
        ]
      },
      resources: [
        { label: 'How DNS Works (Comic)', url: 'https://howdns.works/' },
        { label: 'Cloudflare Learning: DNS', url: 'https://www.cloudflare.com/learning/dns/what-is-dns/' }
      ]
    },
    {
      id: 'net-routing', thread: 'infra', row: 1,
      title: 'CDN & Load Balancer', sub: 'Edge cache & routing',
      analogyTitle: 'Local Branches & Front Desk',
      analogySummary: 'A CDN keeps copies of your images/scripts in 300 cities near users, while a Load Balancer acts as a smart front desk directing live traffic only to healthy app servers.',
      summary: 'Reverse proxies, global Content Delivery Networks (CDNs), TLS termination, and Layer-7 load balancers that route requests across multiple healthy instances.',
      when: ['Serving global users fast, running >1 server instance, or shipping zero-downtime rolling deploys.'],
      why: 'Cuts page load latency by 5–10× worldwide and automatically routes around crashed servers without users noticing.',
      avoid: 'Caching personalized private API JSON responses on a public CDN without `Cache-Control: private, no-store`.',
      aiTip: 'Prompt: "Configure safe `Cache-Control` headers: immutable caching for hashed static assets, `no-store` for authenticated API routes."',
      resources: [
        { label: 'MDN HTTP Caching', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching' }
      ]
    },
    {
      id: 'net-vpc', thread: 'infra', row: 2,
      title: 'VPC, Subnets & IaC', sub: 'Private cloud & blueprints',
      analogyTitle: 'Gated Building & Blueprints',
      analogySummary: 'A VPC is your private gated office park in AWS/Azure/GCP: your load balancer sits in the public lobby, your databases hide in locked back rooms (private subnets), and IaC (Terraform/Bicep) is the exact blueprint.',
      summary: 'Virtual Private Clouds (VPC/VNet), public vs private subnets, security groups/firewalls, NAT gateways, and Infrastructure as Code (Terraform, OpenTofu, Pulumi, AWS CDK, Azure Bicep).',
      when: ['Deploying production workloads on AWS, Azure, or Google Cloud—or preparing for cloud engineering interviews.'],
      why: 'Private subnets prevent internet scanners from ever touching your database, and IaC makes recreating staging/prod reproducible in minutes.',
      avoid: '"ClickOps" (manually clicking 40 AWS/Azure console screens with no record) or putting a database directly in a public subnet.',
      aiTip: 'Ask AI: "Write a minimal Terraform (or AWS CDK / Bicep) module placing the ALB in public subnets and Postgres in private subnets with least-privilege security groups."',
      resources: [
        { label: 'AWS VPC Basics', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html' },
        { label: 'Terraform / OpenTofu Intro', url: 'https://opentofu.org/docs/' }
      ]
    },
    {
      id: 'svc-infra', thread: 'infra', row: 3,
      title: 'Network & Cloud Infra', sub: '6 tools + AWS/Azure/GCP',
      analogyTitle: 'Picking DNS, Edge, VPC & IaC',
      analogySummary: 'Compare modern edge/IaC tools—or flip the Cloud Lens to compare AWS (Route 53, CloudFront, VPC, CDK), Azure (Front Door, VNet, Bicep), and Google Cloud (Cloud CDN, Cloud VPC).',
      summary: 'DNS, global CDN, reverse proxies, private mesh VPNs, VPC networking, and Infrastructure as Code across AWS, Azure, GCP, and indie stacks.'
    }
  ],

  // Complete 59-service catalog across all 8 pillars
  services: [
    // --- DATA & STATE (9) ---
    { id: 'postgres', nodeId: 'svc-db', thread: 'state', category: 'Relational SQL', name: 'PostgreSQL', tag: 'Default workhorse DB', analogy: 'The gold-standard organized filing cabinet—handles almost everything cleanly and grows with you.', summary: 'Open-source relational SQL database with ACID transactions, JSONB, full-text search, and extensions like pgvector.', when: ['90% of new web apps, SaaS tools, marketplaces, and APIs.', 'When entities relate to each other and consistency matters.'], why: 'Unmatched reliability and extensions mean you rarely need a second database early on.', avoid: 'Tiny single-user local CLI/desktop tools where SQLite is simpler.', aiTip: 'Prompt: "Use PostgreSQL with migrations, foreign keys, and composite indexes."', url: 'https://www.postgresql.org/docs/' },
    { id: 'neon', nodeId: 'svc-db', thread: 'state', category: 'Serverless SQL', name: 'Neon', tag: 'Branching serverless Postgres', analogy: 'Postgres with Git-like branches—spin up a safe copy of your database for every PR preview.', summary: 'Managed serverless PostgreSQL that scales to zero when idle and supports instant copy-on-write branching.', when: ['Serverless apps wanting standard Postgres with zero server upkeep and PR preview branches.'], why: 'Pure Postgres underneath (zero lock-in) plus instant branching.', avoid: 'Air-gapped self-hosted enterprise networks.', aiTip: 'Use the pooled connection string for runtime queries and direct string for migrations.', url: 'https://neon.tech/docs' },
    { id: 'supabase', nodeId: 'svc-db', thread: 'state', category: 'Backend-in-a-Box', name: 'Supabase', tag: 'Postgres + Auth + Storage', analogy: 'An all-in-one starter toolkit built on standard Postgres so you ship fast without gluing 5 vendors.', summary: 'Open-source platform on PostgreSQL bundling database, auth, file storage, realtime subscriptions, and edge functions.', when: ['Shipping fast from prototype to production while keeping standard SQL underneath.'], why: 'One dashboard covers DB, auth, and uploads without NoSQL lock-in.', avoid: 'Teams already standardized on separate dedicated providers.', aiTip: 'Always enable Row-Level Security (RLS) policies on every exposed Supabase table.', url: 'https://supabase.com/docs' },
    { id: 'sqlite-turso', nodeId: 'svc-db', thread: 'state', category: 'Embedded / Edge SQL', name: 'SQLite / Turso', tag: 'Single-file & edge SQL', analogy: 'A lightning-fast pocket notebook right beside your code—no separate database server required.', summary: 'Single-file embedded SQL database (SQLite) and globally replicated edge distribution (Turso / libSQL).', when: ['Local-first apps, CLIs, mobile on-device storage (`expo-sqlite`), or database-per-tenant designs.'], why: 'Microsecond local reads and effortless file backups.', avoid: 'Heavy concurrent writes across many app servers.', aiTip: 'Enable WAL mode (`PRAGMA journal_mode=WAL`) so reads don\'t block on writes.', url: 'https://docs.turso.tech/' },
    { id: 'mongodb', nodeId: 'svc-db', thread: 'state', category: 'Document NoSQL', name: 'MongoDB', tag: 'Flexible JSON document store', analogy: 'Manila folders where every folder can hold a different mix of papers without fitting one rigid table.', summary: 'NoSQL document database storing nested JSON records with flexible schemas and aggregation pipelines.', when: ['Catalogs, event payloads, or deeply nested objects whose structure genuinely varies per item.'], why: 'Fetches a whole nested aggregate in one read without multi-table joins.', avoid: 'Highly relational billing, permissions, or cross-entity reporting.', aiTip: 'Enforce a strict Zod schema at the app boundary so document shapes don\'t drift.', url: 'https://www.mongodb.com/docs/' },
    { id: 'firestore', nodeId: 'svc-db', thread: 'state', category: 'Realtime NoSQL', name: 'Firebase Firestore', tag: 'Client-synced realtime docs', analogy: 'Shared cloud folders that magically update on everyone\'s phone the second someone edits—even offline.', summary: 'Managed NoSQL database with live client listeners and automatic offline sync for mobile & web SDKs.', when: ['Mobile/web apps needing offline sync and live updates without building a custom sync backend.'], why: 'Ships collaborative mobile state fast with minimal backend boilerplate.', avoid: 'Complex relational joins or heavy analytics reporting.', aiTip: 'Write strict Firestore Security Rules alongside every client query.', url: 'https://firebase.google.com/docs/firestore' },
    { id: 'redis', nodeId: 'svc-db', thread: 'state', category: 'In-Memory Cache', name: 'Redis / Valkey', tag: 'Sub-millisecond hot store', analogy: 'A countertop tray holding your 20 most-grabbed notes so you don\'t walk to the filing cabinet every second.', summary: 'In-memory key-value store supporting caches, atomic counters, rate limits, locks, leaderboards, and queues.', when: ['Caching expensive queries, rate limiting, sessions, and backing BullMQ job queues.'], why: 'RAM is 100× faster than disk; atomic operations make concurrency-safe counters trivial.', avoid: 'Using it as your sole permanent store for irreplaceable business data.', aiTip: 'Define explicit key prefixes, TTL expiries, and cache invalidation rules.', url: 'https://redis.io/docs/' },
    { id: 'upstash', nodeId: 'svc-db', thread: 'state', category: 'Serverless Cache', name: 'Upstash Redis', tag: 'Pay-per-request HTTP Redis', analogy: 'Redis you rent by the sip over plain HTTP—ideal for serverless apps that wake up and sleep.', summary: 'Serverless Redis accessed via REST/HTTP with zero idle cost and global replication.', when: ['Rate limiting AI routes or caching in Vercel / Cloudflare Workers with zero cluster ops.'], why: 'Never exhausts TCP connections in serverless functions and costs $0 when idle.', avoid: 'Massive internal microservice loops where local TCP Redis is cheaper.', aiTip: 'Use `@upstash/ratelimit` with a sliding window on public and AI endpoints.', url: 'https://upstash.com/docs/redis' },
    { id: 'clickhouse', nodeId: 'svc-db', thread: 'state', category: 'Analytics / OLAP', name: 'ClickHouse / Snowflake', tag: 'Billion-row analytics warehouse', analogy: 'A giant census-counting hall built to sum millions of events in milliseconds—not for editing one user\'s profile.', summary: 'Columnar analytics databases built to aggregate billions of events, logs, and BI metrics fast.', when: ['Customer-facing analytics dashboards, high-volume telemetry, or company-wide data warehousing.'], why: 'Prevents heavy `GROUP BY` reporting queries from slowing down your live transactional database.', avoid: 'Small apps under a few million rows where Postgres handles reporting easily.', aiTip: 'Keep live writes in Postgres and stream analytics events asynchronously to ClickHouse.', url: 'https://clickhouse.com/docs' },

    // --- FILES & SEARCH (8) ---
    { id: 's3', nodeId: 'svc-files', thread: 'shape', category: 'Object Storage', name: 'Amazon S3', tag: 'Universal cloud file bucket', analogy: 'The universal self-storage warehouse for unlimited photos, PDFs, videos, and backups.', summary: 'AWS object storage with 11-nines durability, cold archive tiers, and the universal API every cloud tool speaks.', when: ['AWS stacks, backups, datasets, and any app needing standard S3 interoperability.'], why: 'Industry standard with lifecycle policies that archive old files for pennies per TB.', avoid: 'High-bandwidth public media/video streaming without watching AWS egress charges.', aiTip: 'Keep buckets private and issue short-lived presigned upload URLs from your backend.', url: 'https://docs.aws.amazon.com/s3/' },
    { id: 'r2', nodeId: 'svc-files', thread: 'shape', category: 'Zero-Egress Storage', name: 'Cloudflare R2', tag: 'S3-compatible, $0 egress', analogy: 'An S3 warehouse that never charges you a toll fee when users download files.', summary: 'S3-compatible object storage on Cloudflare\'s edge with zero bandwidth egress fees.', when: ['User images, podcasts, course PDFs, and AI media served globally on a predictable budget.'], why: 'Eliminates surprise bandwidth bills while using standard AWS S3 SDKs.', avoid: 'Workloads tightly tied to AWS-native S3 triggers.', aiTip: 'Use `@aws-sdk/client-s3` configured with an R2 endpoint so storage stays portable.', url: 'https://developers.cloudflare.com/r2/' },
    { id: 'uploadthing-mux', nodeId: 'svc-files', thread: 'shape', category: 'Media Pipelines', name: 'UploadThing / Mux', tag: 'Turnkey uploads & video', analogy: 'Hiring a specialist courier + film studio instead of wiring video encoding plumbing yourself.', summary: 'UploadThing simplifies authenticated file uploads; Mux handles video transcoding, thumbnails, and adaptive HLS streaming.', when: ['User uploads (UploadThing) or any course/social video playback (Mux).'], why: 'Video codecs, mobile buffering, and upload security are deep rabbit holes best delegated.', avoid: 'Static images deployed right inside your repo.', aiTip: 'Validate MIME types and max file sizes on the server before signing uploads.', url: 'https://docs.mux.com/' },
    { id: 'pgvector', nodeId: 'svc-files', thread: 'shape', category: 'Vector Search (SQL)', name: 'pgvector', tag: 'AI embeddings inside Postgres', analogy: 'Giving your existing filing cabinet a semantic index so it finds related ideas right next to your records.', summary: 'PostgreSQL extension storing AI embedding vectors with fast HNSW indexes right beside relational rows.', when: ['Adding RAG / semantic search to any app already using Postgres (up to tens of millions of chunks).'], why: 'Filter by `org_id` and user permissions in the exact same SQL query—zero sync drift.', avoid: 'Billion-vector dedicated ML search clusters.', aiTip: 'Combine `pgvector` with Postgres full-text search (hybrid) and filter by tenant first.', url: 'https://github.com/pgvector/pgvector' },
    { id: 'pinecone-qdrant', nodeId: 'svc-files', thread: 'shape', category: 'Dedicated Vector DB', name: 'Pinecone / Qdrant', tag: 'Purpose-built vector scale', analogy: 'A specialized semantic library built solely to search hundreds of millions of meaning-fingerprints fast.', summary: 'Dedicated vector databases (Pinecone managed serverless; Qdrant open-source Rust) with hybrid sparse+dense vectors.', when: ['Huge multi-million/billion-chunk RAG corpora or recommendation engines.'], why: 'Tuned for low-latency high-dimensional search and independent scaling.', avoid: 'Small corpora (<50 docs fit in a cached prompt; <10M chunks fit easily in Postgres + pgvector).', aiTip: 'Always attach `tenantId` metadata filters and delete stale vectors when docs change.', url: 'https://qdrant.tech/documentation/' },
    { id: 'meilisearch', nodeId: 'svc-files', thread: 'shape', category: 'Full-Text Search', name: 'Meilisearch / Typesense / Algolia', tag: 'Instant typo-tolerant search', analogy: 'A lightning-fast librarian who knows what you meant even when you type "postgrs".', summary: 'Sub-50ms search engines built for instant search-as-you-type bars with typo tolerance, synonyms, and facets.', when: ['Catalogs, course directories, documentation hubs, and marketplaces.'], why: 'Great search UX out of the box without Elasticsearch\'s operational weight.', avoid: 'Tiny lists (<500 items) where instant client-side filtering needs zero infrastructure.', aiTip: 'Treat the search index as a derived copy updated asynchronously when your DB changes.', url: 'https://www.meilisearch.com/docs' },
    { id: 'sanity', nodeId: 'svc-files', thread: 'shape', category: 'Headless CMS', name: 'Sanity / Contentful', tag: 'Structured content studio', analogy: 'An editor\'s desk so teachers, writers, and marketers update lessons without asking a developer to deploy.', summary: 'API-first headless CMS platforms with visual editing studios, drafts, and CDN-cached JSON APIs.', when: ['Courses, blogs, marketing sites, and docs edited regularly by non-engineers.'], why: 'Decouples content publishing from code deploys while keeping structured schemas.', avoid: 'User-generated transactional app data (orders, messages)—keep those in your DB.', aiTip: 'Cache CMS responses with webhook-triggered revalidation so pages stay instant.', url: 'https://www.sanity.io/docs' },
    { id: 'zod-pydantic', nodeId: 'svc-files', thread: 'shape', category: 'Schema Validation', name: 'Zod / Pydantic', tag: 'Runtime contract guardrails', analogy: 'The customs inspector checking every incoming package against an exact manifest before entry.', summary: 'Schema libraries (Zod for TS, Pydantic for Python) validating runtime JSON, env vars, and LLM outputs.', when: ['Every API route, form submission, env config, and AI structured output.'], why: 'One schema powers runtime safety, compile-time types, and AI tool contracts.', avoid: 'Never skip boundary validation—one of the highest-ROI tools in software.', aiTip: 'Validate `process.env` and every API payload with Zod/Pydantic at startup and entry.', url: 'https://zod.dev/' },

    // --- COMPUTE & AI (10) ---
    { id: 'vercel-netlify', nodeId: 'svc-compute', thread: 'logic', category: 'Web & Serverless PaaS', name: 'Vercel / Netlify', tag: 'Git-push web + serverless', analogy: 'Push to GitHub and a global storefront + pop-up kitchen opens automatically in 30 seconds.', summary: 'Zero-config frontend and serverless hosting with global CDN, HTTPS, and unique preview URLs per PR.', when: ['Web apps, static learning tools, Next.js/Vite sites, and bursty APIs.'], why: 'Instant PR previews make collaborating with colleagues effortless.', avoid: 'Heavy continuous CPU jobs or persistent WebSocket servers.', aiTip: 'Use streaming responses and explicit timeouts on routes calling LLMs.', url: 'https://vercel.com/docs' },
    { id: 'cloudflare', nodeId: 'svc-compute', thread: 'logic', category: 'CDN, DNS & Edge', name: 'Cloudflare (Pages + Workers)', tag: 'Global front door & edge compute', analogy: 'Express booths sitting 20 milliseconds from every user on Earth with built-in security guards.', summary: 'Global DNS, CDN caching, static Pages hosting, V8 edge Workers, and stateful Durable Objects.', when: ['Front door for any domain, $0 static hosting, and ultra-low-latency edge APIs.'], why: 'Generous free tier, fastest DNS, and sub-millisecond cold starts across 300+ cities.', avoid: 'Heavy native C++ Node binaries or giant Python ML packages inside Workers.', aiTip: 'Audit `Cache-Control` headers so static files cache hard while private API data never leaks.', url: 'https://developers.cloudflare.com/' },
    { id: 'docker', nodeId: 'svc-compute', thread: 'logic', category: 'Containers', name: 'Docker', tag: 'Portable app shipping container', analogy: 'A standard shipping container—pack your app + exact OS dependencies once, run identically anywhere.', summary: 'Standard container format bundling code, runtime, and system libraries into one portable image.', when: ['Local dev parity (Postgres + Redis via Compose) and shipping non-trivial backends anywhere.'], why: 'Kills "works on my machine" forever and prevents cloud lock-in.', avoid: 'Pure static HTML/JS sites that need zero server customization.', aiTip: 'Ask AI for a lean multi-stage `Dockerfile` and local `docker-compose.yml`.', url: 'https://docs.docker.com/' },
    { id: 'railway-fly-render', nodeId: 'svc-compute', thread: 'logic', category: 'Container PaaS', name: 'Railway / Fly.io / Render', tag: 'Zero-ops always-on servers', analogy: 'Renting a managed turnkey kitchen—bring your Dockerfile and they handle power and routing.', summary: 'Modern container clouds running always-on backends, Python FastAPI, workers, WebSockets, and databases with zero VPC pain.', when: ['Always-on servers, Python backends, WebSockets, or predictable monthly pricing.'], why: '90% of cloud power with 5% of the DevOps complexity.', avoid: 'Enterprises mandated to run inside an existing AWS/GCP account.', aiTip: 'Bind servers to `0.0.0.0`, read `process.env.PORT`, and expose a `/health` endpoint.', url: 'https://docs.railway.com/' },
    { id: 'aws-lambda-cloudrun', nodeId: 'svc-compute', thread: 'logic', category: 'Cloud-Native Serverless', name: 'AWS Lambda / Cloud Run', tag: 'Hyperscale cloud compute', analogy: 'Plugging straight into the city power grid—infinite capacity inside AWS or Google Cloud.', summary: 'AWS Lambda (event functions) and Google Cloud Run (scale-to-zero containers) integrated into enterprise clouds.', when: ['Teams inside AWS/GCP needing IAM, VPC access, or massive scale.'], why: 'Cloud Run gives full Docker portability with scale-to-zero billing.', avoid: 'Beginners just getting a first project online—start with Vercel, Cloudflare, or Railway.', aiTip: 'Prefer Cloud Run over raw Lambda when you want normal HTTP containers.', url: 'https://cloud.google.com/run/docs' },
    { id: 'kubernetes', nodeId: 'svc-compute', thread: 'logic', category: 'Orchestration', name: 'Kubernetes (K8s)', tag: 'Enterprise fleet orchestrator', analogy: 'An air-traffic control tower for 500 planes—vital for JFK airport, absurd for flying one Cessna.', summary: 'Cluster orchestrator scheduling, auto-healing, and scaling large microservice fleets.', when: ['Large orgs with dedicated platform/SRE teams managing dozens of services.'], why: 'Standardized control plane across huge fleets and hybrid clouds.', avoid: 'Startups, students, and small teams—almost always premature complexity!', aiTip: 'If AI suggests Kubernetes for a new MVP, push back and ask for Cloud Run or Railway.', url: 'https://kubernetes.io/docs/home/' },
    { id: 'foundation-models', nodeId: 'svc-compute', thread: 'logic', category: 'Foundation LLMs', name: 'Gemini / Claude / OpenAI', tag: 'Reasoning & multimodal APIs', analogy: 'Choosing between a fast junior assistant (cheap/fast tier) and a senior specialist (reasoning tier) per task.', summary: 'Direct LLM APIs spanning fast/cheap tiers for extraction and frontier tiers for coding, vision, and deep reasoning.', when: ['Turning messy human text/images/audio into structured actions, explanations, or creations.'], why: 'Right-sizing the model tier cuts cost and latency 10× without sacrificing quality.', avoid: 'Burning a slow frontier model on simple regex, math, or basic classification.', aiTip: 'Use prompt caching for large shared docs and structured JSON outputs when code acts on the reply.', url: 'https://ai.google.dev/gemini-api/docs' },
    { id: 'ai-sdk', nodeId: 'svc-compute', thread: 'logic', category: 'AI App Toolkit', name: 'Vercel AI SDK', tag: 'Unified streaming & tool kit', analogy: 'A universal power adapter letting your app plug into Gemini, Claude, or OpenAI with one clean API.', summary: 'Open-source TS toolkit for streaming text, Zod-typed structured outputs, and tool calling across providers.', when: ['Building chat UIs, tutors, or agent workflows in JavaScript/TypeScript.'], why: 'Swap providers in 1 line while getting battle-tested streaming hooks.', avoid: 'Pure Python stacks (use PydanticAI or LiteLLM).', aiTip: 'Use `streamText` with typed Zod `tools` and explicit `maxSteps` bounds.', url: 'https://ai-sdk.dev/docs/introduction' },
    { id: 'openrouter', nodeId: 'svc-compute', thread: 'logic', category: 'Model Gateway', name: 'OpenRouter / LiteLLM', tag: 'Multi-provider routing & failover', analogy: 'A travel broker that automatically rebooks you on another airline if one carrier has an outage.', summary: 'Unified gateways providing one API key across dozens of LLM vendors with automatic fallbacks and spend caps.', when: ['Preventing single-vendor outages or letting users pick models.'], why: 'Centralizes fallbacks, rate limits, and spend budgets in one place.', avoid: 'Strict single-vendor zero-data-retention enterprise contracts.', aiTip: 'Set per-user spend caps and fallback models so vendor hiccups never break UX.', url: 'https://openrouter.ai/docs' },
    { id: 'mcp-sandboxes', nodeId: 'svc-compute', thread: 'logic', category: 'Agent Tools & Sandboxes', name: 'MCP & E2B / Modal', tag: 'Standard tools + safe code exec', analogy: 'MCP is USB-C for plugging tools into AI; E2B/Modal are blast-proof booths where AI runs code safely.', summary: 'MCP standardizes tool/data integrations for AI; E2B & Modal provide fast isolated cloud microVMs and serverless GPUs.', when: ['Wiring tools to agents (MCP), running user/AI code safely (E2B), or GPU jobs (Modal).'], why: 'Reusable tool contracts plus hard security isolation from your production server.', avoid: 'NEVER run `eval()` on AI-generated code directly inside your main backend!', aiTip: 'Keep MCP tool schemas concise and cap sandbox CPU, memory, and timeouts.', url: 'https://e2b.dev/docs' },

    // --- ASYNC & COMMS (9) ---
    { id: 'sse', nodeId: 'svc-flow', thread: 'flow', category: 'One-Way Streaming', name: 'Server-Sent Events (SSE)', tag: 'Simple HTTP live streaming', analogy: 'A one-way radio broadcast from server to browser—simple, reliable, and works over normal HTTP.', summary: 'Built-in browser standard for streaming text/JSON chunks from server to client with auto-reconnect.', when: ['AI token streaming, build logs, progress bars, and live notifications.'], why: 'Works through firewalls and serverless hosts without WebSocket complexity.', avoid: 'Two-way sub-50ms games or collaborative canvas cursors.', aiTip: 'Listen to `AbortSignal` so closing a tab immediately stops LLM generation.', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events' },
    { id: 'liveblocks-ws', nodeId: 'svc-flow', thread: 'flow', category: 'Two-Way Realtime', name: 'WebSockets / Liveblocks', tag: 'Multiplayer & live chat', analogy: 'An open two-way phone call where both sides speak simultaneously—Liveblocks adds Figma-style cursors.', summary: 'Full-duplex connections (WebSockets / PartyKit) or managed multiplayer primitives (Liveblocks) with CRDT sync.', when: ['Collaborative whiteboards, live cursors, shared docs, and realtime chat rooms.'], why: 'Handles offline merges, presence, and conflict resolution cleanly.', avoid: 'One-way AI streaming where SSE is 10× simpler.', aiTip: 'Authenticate room permissions on the server before issuing room tokens.', url: 'https://liveblocks.io/docs' },
    { id: 'inngest-trigger', nodeId: 'svc-flow', thread: 'flow', category: 'Durable Workflows', name: 'Inngest / Trigger.dev', tag: 'Resumable step-by-step jobs', analogy: 'A recipe with bookmarks after every step—if step 4 fails, it resumes at step 4 instead of restarting.', summary: 'Code-first durable workflow engines with automatic retries, sleeps, concurrency caps, and step replay.', when: ['Multi-step AI agent pipelines, media processing, onboarding drips, and long serverless tasks.'], why: 'Write normal async code and get queues, retries, and a replay timeline automatically.', avoid: 'Sub-millisecond raw telemetry firehoses.', aiTip: 'Wrap each external API or LLM call in its own `step.run(...)`.', url: 'https://www.inngest.com/docs' },
    { id: 'sqs-qstash', nodeId: 'svc-flow', thread: 'flow', category: 'Managed Queues', name: 'AWS SQS / Upstash QStash', tag: 'Cloud & serverless HTTP queues', analogy: 'A shock-absorbing waiting room holding bursts of work and feeding workers at a steady safe pace.', summary: 'Managed durable queues with retries and DLQs (QStash delivers jobs as signed HTTP requests).', when: ['Webhook spikes, delayed jobs, and decoupling slow side effects cleanly.'], why: 'Virtually impossible to lose a message; pennies per million jobs.', avoid: 'Work where the user must wait synchronously for the answer.', aiTip: 'Make every consumer idempotent—queues guarantee "at-least-once" delivery.', url: 'https://upstash.com/docs/qstash' },
    { id: 'bullmq', nodeId: 'svc-flow', thread: 'flow', category: 'Self-Hosted Queue', name: 'BullMQ', tag: 'Redis-backed Node job queue', analogy: 'Running your own fast ticket rail right on top of the Redis server you already operate.', summary: 'Mature Node.js job queue built on Redis supporting priorities, delays, rate limits, and cron jobs.', when: ['Containerized backends already running Redis wanting full control with zero per-job SaaS cost.'], why: 'Fast, mature, and gives deep control over worker concurrency.', avoid: 'Pure serverless architectures with no always-on worker process.', aiTip: 'Configure exponential backoff and dead-letter queues for poison jobs.', url: 'https://docs.bullmq.io/' },
    { id: 'kafka', nodeId: 'svc-flow', thread: 'flow', category: 'Event Streaming', name: 'Apache Kafka / Redpanda', tag: 'High-scale replayable log', analogy: 'An immutable flight recorder capturing millions of events/sec that any team can rewind and replay.', summary: 'Distributed append-only streaming log for massive throughput and decoupled multi-team architectures.', when: ['Large orgs with many services subscribing to shared events, financial ledgers, or huge telemetry.'], why: 'New services can rewind to day 1 and rebuild state from the event log.', avoid: 'Early startups and small apps—way too heavy before high scale.', aiTip: 'Pick partition keys carefully; they govern ordering and consumer parallelism.', url: 'https://kafka.apache.org/documentation/' },
    { id: 'resend', nodeId: 'svc-flow', thread: 'flow', category: 'Transactional Email', name: 'Resend / Postmark', tag: 'Reliable app email delivery', analogy: 'A certified courier ensuring login codes and receipts land in the inbox instead of Spam.', summary: 'Developer email APIs handling SPF/DKIM deliverability, bounces, and React email templates.', when: ['Magic login links, password resets, receipts, invites, and digests.'], why: 'Sending email from a raw server lands in spam; dedicated senders protect domain reputation.', avoid: 'Mixing bulk cold marketing blasts with critical login emails.', aiTip: 'Send emails from a background queue so slow email APIs never delay signups.', url: 'https://resend.com/docs' },
    { id: 'twilio', nodeId: 'svc-flow', thread: 'flow', category: 'SMS & Voice', name: 'Twilio', tag: 'Programmable SMS, voice & WhatsApp', analogy: 'A global telephone switchboard you dial with a 3-line API call.', summary: 'Communications platform for SMS alerts, voice calls, WhatsApp, and phone routing.', when: ['SMS notifications, appointment reminders, or voice AI phone assistants.'], why: 'Handles messy global telecom carrier compliance for you.', avoid: 'Using SMS for 2FA when passkeys/authenticator apps are safer and cheaper.', aiTip: 'Put strict per-IP and per-phone rate limits on SMS routes to block pumping bots.', url: 'https://www.twilio.com/docs' },
    { id: 'svix', nodeId: 'svc-flow', thread: 'flow', category: 'Outbound Webhooks', name: 'Svix', tag: 'Webhooks-as-a-service', analogy: 'A courier service reliably knocking on your customers\' servers and retrying when they\'re offline.', summary: 'Managed outbound webhook delivery with cryptographic signing, exponential retries, and customer debug logs.', when: ['When YOUR app sends webhooks to customers\' servers.'], why: 'Prevents webhook delivery from turning into a distributed-systems side quest.', avoid: 'Apps that only receive inbound webhooks from Stripe/GitHub.', aiTip: 'Include a unique `eventId` in every payload so receivers deduplicate cleanly.', url: 'https://docs.svix.com/' },

    // --- SECURITY & AUTH (6) ---
    { id: 'better-auth', nodeId: 'svc-sec', thread: 'security', category: 'Open-Source Auth', name: 'Better Auth', tag: 'TypeScript auth inside your DB', analogy: 'An audited lock-and-key system installed right on your own doors—no monthly fee per guest.', summary: 'Open-source TypeScript auth framework storing users, sessions, passkeys, OAuth, and orgs directly in your DB.', when: ['TS apps wanting full user-table ownership, zero per-MAU fees, and clean Postgres integration.'], why: 'Users live right next to your tables—zero vendor sync webhooks.', avoid: 'Non-TypeScript backends (use framework-native auth like Django Auth).', aiTip: 'Enable `HttpOnly` secure cookies on web and secure token storage on mobile.', url: 'https://www.better-auth.com/docs' },
    { id: 'clerk', nodeId: 'svc-sec', thread: 'security', category: 'Hosted Auth + UI', name: 'Clerk / Auth0', tag: 'Drop-in sign-in, MFA & SSO', analogy: 'A uniformed security concierge with prebuilt sign-in desks, badge printing, and enterprise ID scanning.', summary: 'Managed identity platforms with prebuilt auth UI, MFA, passkeys, bot defense, and enterprise SAML SSO.', when: ['Moving fast on a B2B/B2C SaaS without spending a week building auth UI and org switching.'], why: 'Handles tricky edge cases (account linking, SAML SSO, session revocation) out of the box.', avoid: 'Apps requiring zero per-MAU pricing or single-DB user ownership.', aiTip: 'Always read `userId`/`orgId` from server-side `auth()`—never trust client JSON.', url: 'https://clerk.com/docs' },
    { id: 'rls-openfga', nodeId: 'svc-sec', thread: 'security', category: 'Authorization (AuthZ)', name: 'Postgres RLS / OpenFGA', tag: 'Tenant & fine-grained permissions', analogy: 'Electronic keycards that physically block opening any room you aren\'t assigned to.', summary: 'Postgres Row-Level Security isolates tenants at the DB layer; OpenFGA models Google-Docs-style nested sharing graphs.', when: ['Multi-tenant SaaS defense-in-depth (RLS) or complex folder/doc sharing trees (OpenFGA).'], why: 'Stops IDOR data leaks even if a developer or AI forgets a `WHERE org_id = ...` clause.', avoid: 'Adding OpenFGA for simple `Admin/Member` roles where RLS + a role column is plenty.', aiTip: 'Write an automated test confirming User A gets 0 rows when requesting User B\'s ID.', url: 'https://openfga.dev/docs' },
    { id: 'doppler', nodeId: 'svc-sec', thread: 'security', category: 'Secrets Vault', name: 'Doppler / AWS Secrets', tag: 'Encrypted API key vault', analogy: 'A shared combination safe for API keys so nobody pastes secrets in Slack or commits `.env`.', summary: 'Centralized encrypted secret stores injecting env vars across local dev, CI, and production with audit trails.', when: ['Teams sharing keys across dev, staging, and production environments.'], why: 'Rotate a leaked key once and update every environment in seconds.', avoid: 'Pure static sites with zero API keys.', aiTip: 'Add `.env*` to `.gitignore` immediately and validate required keys at startup.', url: 'https://docs.doppler.com/' },
    { id: 'cf-waf', nodeId: 'svc-sec', thread: 'security', category: 'Edge Defense', name: 'Cloudflare WAF & Turnstile', tag: 'Bot, DDoS & firewall shield', analogy: 'Security gates outside your building that stop crowds of bots before they even reach your lobby.', summary: 'Web Application Firewall blocking common exploits/DDoS plus Turnstile (invisible CAPTCHA alternative) stopping signup bots.', when: ['Any public signup form, login route, or production API exposed to the open internet.'], why: 'Blocks credential stuffing, scrapers, and DDoS spikes before they hit your compute bill.', avoid: 'Over-aggressive rules that accidentally block legitimate webhooks or API clients.', aiTip: 'Put Turnstile on public signup/contact forms instead of frustrating image-grid CAPTCHAs.', url: 'https://developers.cloudflare.com/turnstile/' },
    { id: 'snyk-dependabot', nodeId: 'svc-sec', thread: 'security', category: 'Supply Chain', name: 'Dependabot / Snyk', tag: 'Dependency & secret scanner', analogy: 'An automated inspector checking every ingredient delivery for recalls or spoiled packages.', summary: 'Automated GitHub/CI scanners detecting vulnerable npm/Python dependencies and accidentally committed API keys.', when: ['Every GitHub repo—takes 2 clicks to enable and runs silently in the background.'], why: 'Modern apps pull hundreds of open-source packages; automated alerts catch known CVEs fast.', avoid: 'Auto-merging major breaking version bumps without CI tests passing.', aiTip: 'Turn on GitHub Secret Scanning + Push Protection so leaked keys are blocked before pushing.', url: 'https://docs.github.com/en/code-security' },

    // --- TESTING & QA (6) ---
    { id: 'vitest', nodeId: 'svc-test', thread: 'testing', category: 'Unit & Integration', name: 'Vitest / Jest / Pytest', tag: 'Fast logic & API test runner', analogy: 'A workbench tester checking individual gears in milliseconds every time you hit Save.', summary: 'Fast modern test runners (Vitest/Jest for JS/TS, Pytest for Python) with watch mode, mocks, and coverage.', when: ['Testing pure functions, pricing rules, schema validation, and API handlers.'], why: 'Gives sub-second feedback loops—making both humans and AI agents dramatically more accurate.', avoid: 'Over-mocking everything so tests pass even when the real database query is broken.', aiTip: 'Tell AI: "Run `vitest run` (or `pytest`) after every logic edit and include boundary cases (`0`, `null`, empty)."', url: 'https://vitest.dev/' },
    { id: 'playwright', nodeId: 'svc-test', thread: 'testing', category: 'Web & Mobile E2E', name: 'Playwright / Maestro', tag: 'Real browser & phone E2E tests', analogy: 'A robotic QA user tapping through your real browser (Playwright) or mobile app (Maestro) before every release.', summary: 'Playwright drives real Chrome/Safari/Firefox browsers; Maestro runs reliable end-to-end UI flows on iOS Simulators & Android Emulators.', when: ['Verifying your top 5–10 core user flows (signup, login, create, checkout, permissions).'], why: 'Catches broken UI-to-API-to-DB wiring that unit tests never see.', avoid: 'Writing E2E tests for every minor copy tweak or relying on brittle CSS class selectors.', aiTip: 'Use accessible locators (`getByRole`, `getByLabel`) so tests double as accessibility checks.', url: 'https://playwright.dev/docs/intro' },
    { id: 'gh-actions', nodeId: 'svc-test', thread: 'testing', category: 'CI/CD Pipeline', name: 'GitHub Actions', tag: 'Automated PR merge gate', analogy: 'The automated pre-flight checklist that runs on every single pull request before takeoff.', summary: 'Built-in GitHub workflow runner executing typechecks, lint, unit tests, E2E, and deploys automatically.', when: ['Every GitHub repository—even solo projects.'], why: 'Guarantees broken code can never silently slip into `main`.', avoid: '15-minute uncached builds that teams start bypassing.', aiTip: 'Cache dependencies and run typecheck, unit tests, and E2E in parallel jobs.', url: 'https://docs.github.com/en/actions' },
    { id: 'langfuse-braintrust', nodeId: 'svc-test', thread: 'testing', category: 'AI Evals & Tracing', name: 'Langfuse / Braintrust', tag: 'LLM quality grading & traces', analogy: 'A grading rubric + flight recorder for AI features so prompt edits measurably improve quality.', summary: 'Evaluation and tracing platforms scoring AI outputs across golden datasets while logging token cost and latency.', when: ['Any production AI feature where prompt or model changes must be verified objectively.'], why: 'Replaces guessing after testing 2 examples with real accuracy benchmarks.', avoid: 'Deterministic apps with zero LLM components.', aiTip: 'Turn real user thumbs-up/down feedback into your permanent regression eval dataset.', url: 'https://langfuse.com/docs' },
    { id: 'storybook', nodeId: 'svc-test', thread: 'testing', category: 'UI Component QA', name: 'Storybook', tag: 'Isolated component workbench', analogy: 'A showroom displaying every button, card, and modal in light, dark, loading, and error states side by side.', summary: 'Frontend workshop for building, documenting, and visually regression-testing UI components in isolation.', when: ['Design systems, shared component libraries, and multi-developer frontend teams.'], why: 'Makes edge states (long names, empty lists, dark mode) easy to inspect without clicking through 6 app screens.', avoid: 'Tiny 1-page prototypes where inspecting the live page is faster.', aiTip: 'Create stories for empty, loading, and error states—not just the perfect happy state.', url: 'https://storybook.js.org/docs' },
    { id: 'k6', nodeId: 'svc-test', thread: 'testing', category: 'Load Testing', name: 'Grafana k6', tag: 'Traffic spike simulator', analogy: 'A controlled fire drill simulating 1,000 simultaneous shoppers before launch day.', summary: 'Scriptable JavaScript load-testing tool that stresses APIs and measures p95 latency and failure points.', when: ['Before a big launch, viral campaign, or classroom cohort all logging in at 9:00 AM.'], why: 'Finds database connection-pool exhaustion and slow queries before real users hit them.', avoid: 'Running load tests against production without warning your hosting/API providers!', aiTip: 'Run k6 against a staging environment with realistic auth tokens and check p95 latency.', url: 'https://grafana.com/docs/k6/latest/' },

    // --- MOBILE & UI (6) ---
    { id: 'react-nextjs', nodeId: 'svc-mobile', thread: 'mobile', category: 'Web UI Framework', name: 'React / Next.js / Vite', tag: 'Modern interactive web apps', analogy: 'The most widely supported workshop for building fast interactive web apps—every AI knows it deeply.', summary: 'Component-based web UI stack (Vite for pure SPAs/learning tools; Next.js for full-stack SSR, SEO, and API routes).', when: ['Almost any interactive web product, SaaS dashboard, or learning platform.'], why: 'Huge ecosystem, strong TypeScript patterns, and top-tier AI code generation quality.', avoid: 'Simple content/blog sites where plain HTML or Astro ships 10× less JavaScript.', aiTip: 'Start pure client/static tools with Vite or plain HTML; reach for Next.js when you need SSR/backend routes.', url: 'https://react.dev/' },
    { id: 'expo-rn', nodeId: 'svc-mobile', thread: 'mobile', category: 'Cross-Platform Mobile', name: 'React Native + Expo', tag: 'One codebase → iOS & Android', analogy: 'Write your mobile app once in TypeScript, preview it on your phone in 60 seconds with Expo Go, and ship native iOS & Android.', summary: 'Cross-platform native mobile framework (React Native) + Expo Router, `expo-secure-store`, `expo-sqlite`, EAS Build, and OTA updates.', when: ['90% of mobile apps built by web/TypeScript teams, students, or startups.'], why: 'Shares TypeScript skills and types with web while rendering real native UI.', avoid: 'Heavy 3D games (Unity/Godot) or ultra-specialized Apple-only VisionOS/Metal apps.', aiTip: 'Use Expo Router, `expo-secure-store` for tokens, and TestFlight via EAS Submit.', url: 'https://docs.expo.dev/' },
    { id: 'swift-kotlin', nodeId: 'svc-mobile', thread: 'mobile', category: 'Pure Native Mobile', name: 'SwiftUI / Jetpack Compose', tag: 'First-party iOS & Android', analogy: 'Custom-tailored apps built in Apple\'s and Google\'s native languages for peak feel and hardware speed.', summary: 'Apple\'s SwiftUI (iOS/macOS) and Google\'s Jetpack Compose (Android) for first-party native performance and APIs.', when: ['OS-deep apps (widgets, camera/AR, audio/Bluetooth, watchOS) or teams dedicated to one platform.'], why: 'Day-1 access to brand-new OS features and unmatched native polish.', avoid: 'Small teams trying to maintain two separate codebases for a standard CRUD/content app.', aiTip: 'Keep business rules and API schemas documented in OpenAPI so iOS and Android never diverge.', url: 'https://developer.apple.com/tutorials/swiftui' },
    { id: 'tailwind-shadcn', nodeId: 'svc-mobile', thread: 'mobile', category: 'Styling & Design System', name: 'Tailwind CSS / shadcn/ui', tag: 'Utility CSS + owned accessible UI', analogy: 'A disciplined box of matching design tokens and accessible UI blueprints you actually own in your repo.', summary: 'Utility-first styling (Tailwind) paired with copy-in accessible components (shadcn/ui).', when: ['Shipping clean, consistent, dark/light-ready interfaces rapidly with AI assistance.'], why: 'Zero fighting opaque third-party CSS overrides and built-in keyboard/screen-reader accessibility.', avoid: 'Inconsistent ad-hoc arbitrary pixel/hex values everywhere—stick to theme variables.', aiTip: 'Define semantic CSS theme variables once (`--card`, `--border`, `--primary`) so dark & light modes work automatically.', url: 'https://tailwindcss.com/docs' },
    { id: 'revenuecat', nodeId: 'svc-mobile', thread: 'mobile', category: 'Mobile Subscriptions', name: 'RevenueCat', tag: 'iOS & Android IAP unified', analogy: 'One clean translator for Apple App Store and Google Play\'s notoriously tricky subscription rules.', summary: 'Mobile subscription backend unifying Apple StoreKit, Google Play Billing, and Stripe web paywalls.', when: ['Any native or Expo mobile app selling digital subscriptions or upgrades.'], why: 'Saves months of debugging receipt validation, grace periods, and cross-platform entitlements.', avoid: 'Web-only apps (use Stripe directly).', aiTip: 'Sync RevenueCat webhooks to your backend database to verify paid entitlements securely.', url: 'https://www.revenuecat.com/docs/' },
    { id: 'onesignal-fcm', nodeId: 'svc-mobile', thread: 'mobile', category: 'Push Notifications', name: 'Expo Push / OneSignal / FCM', tag: 'Mobile & web push delivery', analogy: 'A smart intercom gently tapping a user\'s phone screen at the right moment—without spamming them.', summary: 'Push notification infrastructure bridging Apple APNs, Firebase Cloud Messaging (Android), and Web Push.', when: ['Timely user-requested alerts: chat replies, reminders, or completed long-running jobs.'], why: 'Abstracts Apple/Google token rotation, delivery receipts, and notification scheduling.', avoid: 'Asking for push permission the very first second someone opens your app (wait until they see value!).', aiTip: 'Store per-device push tokens in Postgres and prune expired tokens returned by push receipts.', url: 'https://docs.expo.dev/push-notifications/overview/' },

    // --- OPS & MONEY (5) ---
    { id: 'sentry', nodeId: 'svc-ops', thread: 'ops', category: 'Error Monitoring', name: 'Sentry', tag: 'Crash alerts & stack traces', analogy: 'A smoke alarm texting you the exact room, line of code, and replay clip of what broke.', summary: 'Real-time error tracking capturing frontend/backend/mobile exceptions, source-mapped stack traces, and session replays.', when: ['Day 1 of launching any live web or mobile app.'], why: '95% of users who hit a crash leave silently—Sentry alerts you immediately.', avoid: 'Logging raw passwords, tokens, or PII inside error breadcrumbs.', aiTip: 'Upload source maps in CI so production stack traces point to readable lines.', url: 'https://docs.sentry.io/' },
    { id: 'posthog', nodeId: 'svc-ops', thread: 'ops', category: 'Analytics & Flags', name: 'PostHog', tag: 'Funnels, replays & feature flags', analogy: 'Observing how visitors walk through your museum so you fix confusing signs instead of guessing.', summary: 'Open-source product OS combining analytics, conversion funnels, session replays, feature flags, and A/B tests.', when: ['Measuring which lessons/features engage users and rolling out changes safely behind flags.'], why: 'Watching 5 real session replays reveals UX confusion faster than hours of debate.', avoid: 'Tracking 100 vanity events nobody reads—track 5 key milestones.', aiTip: 'Centralize event names in one typed `track()` helper so typos never split funnels.', url: 'https://posthog.com/docs' },
    { id: 'otel-axiom', nodeId: 'svc-ops', thread: 'ops', category: 'Logs & Traces', name: 'OpenTelemetry / Axiom / Datadog', tag: 'Deep system observability', analogy: 'An X-ray timeline showing a request\'s exact milliseconds spent in API, DB, queue, and AI.', summary: 'Vendor-neutral OTel instrumentation paired with log/trace backends (Axiom, Better Stack, Grafana, Datadog).', when: ['Finding slow SQL queries, debugging distributed queues, and searching structured JSON logs.'], why: 'Shows exact latency bottlenecks instead of guessing.', avoid: 'Expensive enterprise Datadog contracts on a tiny MVP—Axiom/Grafana start lean.', aiTip: 'Propagate a `requestId` across API → Queue → Worker so every log line links together.', url: 'https://opentelemetry.io/docs/' },
    { id: 'betterstack', nodeId: 'svc-ops', thread: 'ops', category: 'Uptime & Status', name: 'Better Stack / Checkly', tag: 'Uptime pings & status pages', analogy: 'A watchman checking your front door every 60 seconds and paging you the instant it jams.', summary: 'Global uptime monitoring, synthetic browser checks, incident paging, and public status pages.', when: ['Any live app or learning platform people rely on daily.'], why: 'You learn your site is down in 60 seconds—not 4 hours later from an email.', avoid: 'Monitoring only the static homepage instead of a `/api/health` check that verifies DB connectivity.', aiTip: 'Expose a lightweight `/api/health` endpoint checking database reachability and monitor it.', url: 'https://betterstack.com/docs' },
    { id: 'stripe', nodeId: 'svc-ops', thread: 'ops', category: 'Web Payments', name: 'Stripe', tag: 'Checkout, billing & usage metering', analogy: 'An armored cash register and accountant handling cards, taxes, invoices, and retries legally.', summary: 'Web payments platform for Checkout, subscriptions, AI token metering, global tax, and billing portals.', when: ['Charging money on the web—courses, SaaS plans, or usage-based AI credits.'], why: 'Keeps credit cards completely off your servers (PCI compliance) and automates dunning.', avoid: 'Digital in-app subscriptions inside native iOS/Android apps (use RevenueCat).', aiTip: 'Use verified Stripe webhooks—never client redirect URLs—to unlock paid plans.', url: 'https://docs.stripe.com/' },

    // --- NETWORK & INFRA (6) ---
    { id: 'cf-dns-cdn', nodeId: 'svc-infra', thread: 'infra', category: 'DNS & Global CDN', name: 'Cloudflare DNS + CDN', tag: 'Fastest DNS, SSL & edge cache', analogy: 'A global front desk in 300+ cities giving every user instant directions, HTTPS locks, and cached pages.', summary: 'Anycast DNS, automatic HTTPS certificates, global edge caching, and zero-config DDoS mitigation.', when: ['The default front door for almost any domain—indie apps, startups, and multi-cloud sites alike.'], why: 'Fastest global DNS resolution, free SSL, and slashes origin bandwidth bills.', avoid: 'Proxying raw non-HTTP TCP database ports through Cloudflare\'s free HTTP proxy.', aiTip: 'Enable "Full (Strict)" TLS mode and verify cache rules never cache personalized API cookies.', url: 'https://developers.cloudflare.com/dns/' },
    { id: 'caddy-nginx', nodeId: 'svc-infra', thread: 'infra', category: 'Reverse Proxy', name: 'Caddy / Nginx / Traefik', tag: 'HTTP routing & auto-HTTPS', analogy: 'The building receptionist inside your server routing `/api` to one room and `/` to another with automatic SSL locks.', summary: 'High-performance reverse proxies handling TLS certificates (Caddy automates Let\'s Encrypt), compression, and load balancing.', when: ['Self-hosting on a VPS (Hetzner/EC2/DO) or routing multiple Docker containers on one host.'], why: 'Caddy gives automatic HTTPS in a 4-line config; Nginx is the battle-tested industry standard.', avoid: 'Manually managing reverse proxy configs when Vercel, Cloud Run, or Railway already handle TLS.', aiTip: 'For a single VPS, ask AI for a 6-line `Caddyfile` reverse proxy instead of 80 lines of manual SSL config.', url: 'https://caddyserver.com/docs/' },
    { id: 'tailscale', nodeId: 'svc-infra', thread: 'infra', category: 'Private Mesh VPN', name: 'Tailscale / WireGuard', tag: 'Zero-config private network', analogy: 'Encrypted secret tunnels linking your laptop, staging server, and database without exposing any public ports.', summary: 'Identity-aware WireGuard mesh VPN giving devices private encrypted IPs across clouds, offices, and home labs.', when: ['Reaching internal admin dashboards, private databases, or self-hosted dev servers safely without bastion headaches.'], why: 'Eliminates open SSH/DB ports on the public internet in 2 minutes.', avoid: 'Public consumer traffic—Tailscale is for your team and internal services.', aiTip: 'Restrict database/admin access to your Tailscale/VPC CIDR instead of opening `0.0.0.0/0`.', url: 'https://tailscale.com/kb' },
    { id: 'terraform', nodeId: 'svc-infra', thread: 'infra', category: 'Infrastructure as Code', name: 'Terraform / OpenTofu', tag: 'Multi-cloud infra blueprints', analogy: 'Architectural blueprints in Git—run one command and AWS, Azure, or GCP builds the exact network and servers.', summary: 'Declarative IaC standard (HCL) managing VPCs, databases, IAM roles, and clusters consistently across AWS, Azure, and GCP.', when: ['Any team managing AWS, Azure, or GCP infrastructure beyond a tiny prototype.'], why: 'Every cloud change goes through Git PR review and reproduces staging identically to production.', avoid: 'Overkill for a 1-file static site on Vercel/GitHub Pages.', aiTip: 'Store Terraform state remotely with locking (S3/GCS/Terraform Cloud) and run `plan` in CI.', url: 'https://opentofu.org/docs/' },
    { id: 'pulumi-cdk', nodeId: 'svc-infra', thread: 'infra', category: 'Code-Native IaC', name: 'Pulumi / AWS CDK / Bicep', tag: 'TypeScript/Python cloud infra', analogy: 'Writing your cloud blueprints in the same TypeScript or Python you already know—with autocomplete and unit tests.', summary: 'Programmatic IaC tools: Pulumi (multi-cloud TS/Python/Go), AWS CDK (AWS native), and Azure Bicep (clean Azure DSL).', when: ['Engineers who prefer real TypeScript/Python abstractions over HCL or raw JSON templates.'], why: 'Reuse functions, loops, and types to define whole environments cleanly.', avoid: 'Mixing 3 different IaC tools inside the same repository—pick one per team.', aiTip: 'Use AWS CDK for AWS-only orgs, Bicep for Azure-only orgs, and Terraform/Pulumi for multi-cloud.', url: 'https://www.pulumi.com/docs/' },
    { id: 'cloud-vpc', nodeId: 'svc-infra', thread: 'infra', category: 'Cloud VPC & Routing', name: 'AWS VPC / Azure VNet / GCP VPC', tag: 'Enterprise private cloud perimeter', analogy: 'Your own private walled neighborhood inside AWS, Azure, or Google Cloud with public lobbies and private vaults.', summary: 'Software-defined virtual networks with subnets, route tables, NAT gateways, private endpoints, and firewall rules.', when: ['Enterprise compliance, SOC2/HIPAA workloads, and production AWS/Azure/GCP deployments.'], why: 'Keeps databases, caches, and internal microservices completely unreachable from the public internet.', avoid: 'Creating overly complex multi-VPC peering webs before you even need two environments.', aiTip: 'Flip the Cloud Lens (AWS / Azure / GCP) above to compare VPC, DNS, CDN, and API Gateway side by side!', url: 'https://docs.aws.amazon.com/vpc/' }
  ],

  edges: [
    ['var', 'ui-state'], ['ui-state', 'sys-db'], ['sys-db', 'svc-db'],
    ['types', 'json-schemas'], ['json-schemas', 'sys-files'], ['sys-files', 'svc-files'],
    ['func', 'api-routes'], ['api-routes', 'sys-compute'], ['sys-compute', 'svc-compute'],
    ['async', 'streams-hooks'], ['streams-hooks', 'sys-queues'], ['sys-queues', 'svc-flow'],
    ['sec-basics', 'sec-app'], ['sec-app', 'sys-sec'], ['sys-sec', 'svc-sec'],
    ['test-basics', 'test-app'], ['test-app', 'sys-test'], ['sys-test', 'svc-test'],
    ['ui-basics', 'ui-app'], ['ui-app', 'sys-mobile'], ['sys-mobile', 'svc-mobile'],
    ['net-basics', 'net-routing'], ['net-routing', 'net-vpc'], ['net-vpc', 'svc-infra'],
    ['ops-basics', 'ops-app'], ['ops-app', 'sys-ops'], ['sys-ops', 'svc-ops'],
    ['json-schemas', 'api-routes'], ['api-routes', 'sys-db'], ['api-routes', 'sec-app'],
    ['sys-db', 'sys-files'], ['sys-compute', 'sys-queues'], ['sys-compute', 'sys-files'],
    ['ui-app', 'ui-state'], ['ui-app', 'api-routes'], ['test-app', 'api-routes'], ['sec-app', 'sys-db'],
    ['net-routing', 'api-routes'], ['net-vpc', 'sys-sec'], ['net-vpc', 'sys-db'], ['net-vpc', 'sys-compute']
  ],

  stories: [
    {
      id: 'localhost-to-live',
      title: 'Localhost → Live URL',
      tagline: 'How code on your laptop becomes a real HTTPS website anyone on Earth can open.',
      steps: [
        { nodeId: 'sec-basics', headline: '1. Local Folder + `.env` Secrets', detail: 'Your code runs on `localhost:3000`. Secret keys live in `.env.local` (listed in `.gitignore` so they never upload to GitHub).', analogy: 'Rehearsing backstage with your house keys safely in your pocket.' },
        { nodeId: 'sys-db', headline: '2. Run First Database Migration', detail: 'An ORM migration creates your `users` and `posts` tables in Neon/Supabase Postgres—turning code models into permanent storage.', analogy: 'Setting up the labeled drawers in your filing cabinet before customers arrive.' },
        { nodeId: 'test-app', headline: '3. Commit to Git Branch & Open PR', detail: 'Pushing a branch triggers GitHub Actions to run typechecks, Vitest unit tests, and Playwright before merging.', analogy: 'Saving your game and letting the automated inspector check everything.' },
        { nodeId: 'svc-compute', headline: '4. Deploy + DNS + HTTPS (TLS)', detail: 'Vercel/Cloudflare builds your app globally, DNS maps `myapp.com` to edge servers, and automatic TLS encrypts traffic (`https://`).', analogy: 'Opening the storefront doors, hanging your street address sign, and locking the windows.' },
        { nodeId: 'sys-ops', headline: '5. Live Health & Crash Alerts', detail: 'Sentry watches for runtime errors and Better Stack pings `/api/health` every 60 seconds so you know immediately if anything breaks.', analogy: 'Turning on the smoke alarms before welcoming your first guests.' }
      ]
    },
    {
      id: 'tap-like',
      title: 'Tap "Like" on a Post',
      tagline: 'How one tap travels from UI through security into permanent storage in 120ms.',
      steps: [
        { nodeId: 'ui-state', headline: '1. Instant optimism in UI State', detail: 'The heart turns red immediately (`likes + 1`) in local UI state so the screen feels snappy before the network responds.', analogy: 'You pencil the new tally on your whiteboard right away.' },
        { nodeId: 'api-routes', headline: '2. Sends POST /api/likes', detail: 'An `async` HTTP POST carries the `postId` as JSON alongside your verified auth credential (cookie on web, SecureStore token on mobile).', analogy: 'A waiter carries your written order ticket to the counter.' },
        { nodeId: 'sec-app', headline: '3. Security checks AuthN + Rate Limit', detail: 'Server verifies WHO you are from the session/token and Redis rate-limits spam bots.', analogy: 'The host checks your wristband and ensures you aren\'t tapping 500×/sec.' },
        { nodeId: 'sys-db', headline: '4. Saved permanently in Postgres', detail: 'A relational row `(user_id, post_id)` with a unique constraint records the like permanently and prevents duplicates.', analogy: 'Filed in ink inside the permanent cabinet.' },
        { nodeId: 'svc-db', headline: '5. Redis updates the fast counter', detail: 'Redis increments the hot count so 10,000 viewers read the total in <1ms without stressing Postgres.', analogy: 'Updated total copied onto the front countertop tray.' }
      ]
    },
    {
      id: 'ai-prompt',
      title: 'Send an AI Prompt (RAG)',
      tagline: 'How an AI tutor answers securely from private docs and streams words live.',
      steps: [
        { nodeId: 'ui-state', headline: '1. Prompt sent over an open stream', detail: 'UI calls `/api/chat` expecting a streaming response instead of waiting for one giant JSON blob.', analogy: 'You ask a question and tune into a live radio broadcast.' },
        { nodeId: 'sec-app', headline: '2. Auth & Token Budget Check', detail: 'Server verifies your `orgId` and Upstash Redis enforces per-user rate limits.', analogy: 'Checks your library card and daily checkout limit.' },
        { nodeId: 'sys-files', headline: '3. Hybrid Search retrieves private chunks', detail: '`pgvector` + keyword search pull the top 5 matching paragraphs—strictly filtered by your `orgId`.', analogy: 'The smart librarian pulls only 5 relevant pages from YOUR locked cabinet.' },
        { nodeId: 'sys-compute', headline: '4. LLM generates a grounded reply', detail: 'Vercel AI SDK sends your question + those 5 snippets to Gemini/Claude with citation instructions.', analogy: 'The specialist reads those 5 pages and explains clearly.' },
        { nodeId: 'streams-hooks', headline: '5. Tokens stream via SSE + Evals log', detail: 'Server-Sent Events push words in 250ms while Langfuse logs latency, cost, and quality.', analogy: 'You hear the answer word-by-word instead of waiting in silence.' }
      ]
    },
    {
      id: 'ship-mobile',
      title: 'Ship a Mobile App Safely',
      tagline: 'From `npx create-expo-app` and offline storage to TestFlight and App Store review.',
      steps: [
        { nodeId: 'ui-app', headline: '1. Build in Expo + Offline `expo-sqlite`', detail: 'One React Native codebase renders native views, caches data on-device in `expo-sqlite`, and previews live via Expo Go QR code.', analogy: 'Snapping LEGO bricks together and testing them directly in your hand.' },
        { nodeId: 'sec-app', headline: '2. Mobile Auth (`expo-secure-store`)', detail: 'Auth tokens live inside iOS Keychain / Android Keystore via `expo-secure-store`—never in plain AsyncStorage or hardcoded keys.', analogy: 'Storing your keycard in the phone\'s built-in biometric safe.' },
        { nodeId: 'test-app', headline: '3. Unit + Simulator / Maestro E2E', detail: 'Vitest tests pure logic while iOS Simulator, Android Emulator, and Maestro test real taps, push prompts, and offline mode.', analogy: 'Test-driving the app on both iPhone and Android before inviting friends.' },
        { nodeId: 'svc-mobile', headline: '4. TestFlight Beta + RevenueCat IAP', detail: 'EAS Build ships a TestFlight beta ($99/yr Apple Dev account) with RevenueCat handling iOS/Android subscriptions cleanly for App Store Review.', analogy: 'A soft opening with beta testers before putting it on the main store shelves.' },
        { nodeId: 'sys-ops', headline: '5. Sentry Crashes + PostHog Flags', detail: 'Sentry catches native/JS crashes with source maps while feature flags and Expo OTA updates fix UI bugs without waiting days for re-review.', analogy: 'Smoke alarms + remote dimmer switches keeping launch week calm.' }
      ]
    },
    {
      id: 'video-upload',
      title: 'Upload a 100MB Course Video',
      tagline: 'Why large media bypasses your API server and processes in the background.',
      steps: [
        { nodeId: 'api-routes', headline: '1. Issue a temporary Upload Pass', detail: 'Server validates auth + Zod file metadata and returns a 5-minute presigned bucket URL.', analogy: 'A loading-dock pass so a 100MB crate never enters the front lobby.' },
        { nodeId: 'svc-files', headline: '2. Direct upload to R2 / S3', detail: 'The browser streams 100MB straight into Cloudflare R2 / S3—zero server memory load.', analogy: 'The delivery truck unloads right at the warehouse bay.' },
        { nodeId: 'sys-queues', headline: '3. Durable job transcodes & transcribes', detail: 'Inngest / Trigger.dev runs video encoding (Mux) and AI transcription off the request path.', analogy: 'Ticket goes on the back-kitchen rail for slow roasting.' },
        { nodeId: 'sys-db', headline: '4. Save lightweight record in Postgres', detail: 'Postgres stores only `video_id`, `title`, `url`, and `status = "ready"`—never raw video bytes.', analogy: 'Only the index card goes in the filing cabinet.' }
      ]
    },
    {
      id: 'upgrade-pro',
      title: 'Upgrade to a Paid Plan',
      tagline: 'Taking credit cards safely without ever touching card numbers.',
      steps: [
        { nodeId: 'api-routes', headline: '1. Create Stripe Checkout Session', detail: 'Backend requests a hosted Stripe Checkout URL tagged with your `orgId`.', analogy: 'Walk the customer over to the armored bank window.' },
        { nodeId: 'svc-ops', headline: '2. Stripe handles cards & PCI rules', detail: 'User pays on Stripe\'s hosted page; your servers never see a card number.', analogy: 'The bank handles cash, fraud, and tax compliance.' },
        { nodeId: 'streams-hooks', headline: '3. Signed Webhook confirms payment', detail: 'Stripe POSTs `checkout.session.completed`—your backend verifies its HMAC signature first!', analogy: 'Bank sends a wax-sealed receipt to your back office.' },
        { nodeId: 'sys-db', headline: '4. Unlock Pro + Queue Receipt Email', detail: 'Postgres updates `plan = "pro"` idempotently and Resend emails a crisp receipt.', analogy: 'Filing cabinet upgrades their VIP badge and mails the receipt.' }
      ]
    }
  ],

  quizzes: [
    {
      id: 'q1',
      scenario: 'Users upload 25MB PDF textbooks and lecture audio to your app. Where should the actual file bytes live?',
      options: [
        { label: 'Inside a PostgreSQL `BYTEA` column', correct: false, why: 'Bloats your DB, slows backups, and costs 10× more per GB than object storage.' },
        { label: 'Object Storage (Cloudflare R2 or Amazon S3) + save only the URL in Postgres', correct: true, why: 'Spot on! Buckets store gigabytes cheaply while Postgres stays fast tracking metadata.' },
        { label: 'Inside a server JavaScript variable (`const files = {}`)', correct: false, why: 'RAM vanishes on restart and crashes out-of-memory fast.' },
        { label: 'Inside Redis cache', correct: false, why: 'Redis is expensive RAM that evicts keys—meant for tiny hot values, not 25MB files.' }
      ],
      relatedNode: 'sys-files'
    },
    {
      id: 'q2',
      scenario: 'An AI agent wrote `GET /api/notes/42` with `if (!session) return 401`. What critical security bug can still exist?',
      options: [
        { label: 'It used REST instead of GraphQL', correct: false, why: 'API style isn\'t the vulnerability here.' },
        { label: 'Missing Authorization (AuthZ): logged-in User A could read User B\'s note #42', correct: true, why: 'Exactly! `session` proves WHO logged in (AuthN). You must ALSO scope every query by `userId`/`orgId` or Postgres RLS!' },
        { label: 'It needs Kubernetes', correct: false, why: 'Orchestration doesn\'t fix access-control bugs.' },
        { label: 'It should store notes in `localStorage`', correct: false, why: 'Multi-device user data belongs safely on the server DB.' }
      ],
      relatedNode: 'sec-app'
    },
    {
      id: 'q3',
      scenario: 'A small 2-person web/TypeScript team wants to launch an iOS AND Android mobile app with subscriptions. What\'s the smartest starting stack?',
      options: [
        { label: 'Build two completely separate apps in Swift and Kotlin from scratch', correct: false, why: 'Doubles development and maintenance effort for a tiny team.' },
        { label: 'React Native + Expo (one TS codebase) paired with RevenueCat for App Store / Play Billing', correct: true, why: 'Smartest fit! Shares TypeScript skills across both stores and avoids months of native receipt-validation pain.' },
        { label: 'Use Stripe Checkout inside iOS for digital app unlocks', correct: false, why: 'App Store rules generally require Apple IAP for digital goods unlocked inside native iOS apps.' },
        { label: 'Put the database directly inside the mobile app bundle with admin credentials', correct: false, why: 'Anyone can decompile a mobile app and steal embedded secrets—always talk through your API!' }
      ],
      relatedNode: 'sys-mobile'
    },
    {
      id: 'q4',
      scenario: 'Your AI coding assistant just refactored 8 files around checkout discounts. What is the strongest way to know nothing broke?',
      options: [
        { label: 'Read the diff quickly and deploy straight to production', correct: false, why: 'Human eyes easily miss subtle regressions across 8 files.' },
        { label: 'Run fast automated Unit tests (edge cases like `$0`) + an E2E checkout test in CI', correct: true, why: 'Yes! Unit tests verify math/edges in ms, and E2E confirms UI + API + DB still complete checkout end-to-end.' },
        { label: 'Ask the AI "Are you sure this works?"', correct: false, why: 'LLMs can confidently hallucinate that buggy code works—always verify with real execution!' },
        { label: 'Delete Git history so it looks clean', correct: false, why: 'Git history is your safety net for rolling back mistakes.' }
      ],
      relatedNode: 'test-app'
    },
    {
      id: 'q5',
      scenario: 'Your AI feature takes 40 seconds to summarize a podcast into flashcards. How should you run it?',
      options: [
        { label: 'Block for 40 seconds inside a normal serverless HTTP endpoint', correct: false, why: 'Serverless routes often time out or drop connections, stranding the user.' },
        { label: 'Return `202 Accepted` immediately and run it as a Durable Background Job (Inngest / Trigger.dev)', correct: true, why: 'Yes! Stays snappy, retries safely per step if an API blips, and updates status when done.' },
        { label: 'Provision a multi-region Apache Kafka cluster', correct: false, why: 'Huge over-engineering for a background AI task.' },
        { label: 'Call the LLM API key straight from browser JavaScript', correct: false, why: 'Leaks your secret API key to anyone opening DevTools.' }
      ],
      relatedNode: 'sys-queues'
    },
    {
      id: 'q6',
      scenario: 'You want an AI tutor\'s reply to stream word-by-word from your server to the browser. Which transport fits cleanest?',
      options: [
        { label: 'Server-Sent Events (SSE) over standard HTTP', correct: true, why: 'Cleanest choice! Built into browsers, works over serverless HTTP, and handles one-way streaming in ~15 lines.' },
        { label: 'Wait until the full 600-word reply finishes, then send JSON', correct: false, why: 'Makes learners stare at a blank screen for 6–10 seconds.' },
        { label: 'Poll `GET /api/status` every 100ms', correct: false, why: 'Floods your server with wasted requests.' },
        { label: 'Build a custom WebSocket + Redis Pub/Sub cluster', correct: false, why: 'Overkill when only the server streams to the client.' }
      ],
      relatedNode: 'streams-hooks'
    },
    {
      id: 'q7',
      scenario: 'You already use PostgreSQL and want semantic AI search over 50,000 lesson chunks. What should you try FIRST?',
      options: [
        { label: 'Enable the `pgvector` extension right inside your existing PostgreSQL database', correct: true, why: 'Best default! Zero extra infrastructure and you filter by permissions + vector similarity in one query.' },
        { label: 'Migrate to MongoDB + Pinecone + Kafka', correct: false, why: 'Adds 3 systems to sync when Postgres handles 50k chunks in milliseconds.' },
        { label: 'Use SQL `WHERE body LIKE "%word%"`', correct: false, why: 'Misses synonyms, concepts, and typos.' },
        { label: 'Fine-tune a custom 70B LLM every night', correct: false, why: 'Fine-tuning is costly and bad for fresh facts—use retrieval (RAG) instead.' }
      ],
      relatedNode: 'svc-files'
    },
    {
      id: 'q8',
      scenario: 'A user completes a Stripe payment and lands on `/checkout/success`. How should your app unlock Pro?',
      options: [
        { label: 'Unlock Pro whenever `/checkout/success` loads', correct: false, why: 'Anyone can type that URL for free—or close the tab before redirecting!' },
        { label: 'Wait for Stripe\'s cryptographically signed webhook (`checkout.session.completed`) on your backend', correct: true, why: 'Always! Verified webhooks are tamper-proof and run even if the browser crashes.' },
        { label: 'Set `localStorage.isPro = true`', correct: false, why: 'Editable in browser DevTools in 2 seconds.' },
        { label: 'Manually flip a flag in the DB after reading email', correct: false, why: 'Leaves paying users waiting and doesn\'t scale.' }
      ],
      relatedNode: 'svc-ops'
    },
    {
      id: 'q9',
      scenario: 'You fetch user profile (200ms), courses (200ms), and notifications (200ms)—none depend on each other. How do you cut wait time to 200ms?',
      options: [
        { label: 'Run them concurrently with `Promise.all([getUser(), getCourses(), getNotifs()])`', correct: true, why: 'Right! Parallelizing independent async requests eliminates the 600ms waterfall.' },
        { label: 'Switch `const` to `let`', correct: false, why: 'Variable declarations don\'t affect network timing.' },
        { label: 'Remove `await` completely', correct: false, why: 'Returns unresolved Promise objects instead of your data.' },
        { label: 'Add a bigger CSS file', correct: false, why: 'Unrelated to backend fetch sequencing.' }
      ],
      relatedNode: 'async'
    },
    {
      id: 'q10',
      scenario: 'A bot starts hitting your public AI endpoint 300 times per minute. What protects your bill cleanly?',
      options: [
        { label: 'Per-user / per-IP rate limiting via Upstash Redis + Cloudflare WAF/Turnstile', correct: true, why: 'Yes! Rejects floods in <2ms before they ever call a paid LLM.' },
        { label: 'Disable the submit button in frontend JavaScript', correct: false, why: 'Bots call your API URL directly and ignore frontend JS.' },
        { label: 'Upgrade to a larger PostgreSQL plan', correct: false, why: 'Doesn\'t stop bots from burning your LLM API credits.' },
        { label: 'Log `console.log("too fast")`', correct: false, why: 'Logging without rejecting still executes the expensive LLM call.' }
      ],
      relatedNode: 'svc-sec'
    },
    {
      id: 'q11',
      scenario: 'You are deploying a PostgreSQL database and web API on AWS / Azure / GCP. Where should the database live?',
      options: [
        { label: 'Inside a private VPC/VNet subnet with no public IP, reachable only by your backend security group', correct: true, why: 'Exactly right! Public load balancer in the public subnet, app & database shielded inside private subnets.' },
        { label: 'With a public IP and port 5432 open to `0.0.0.0/0` so teammates can connect quickly', correct: false, why: 'Exposes your database to automated brute-force bots within seconds.' },
        { label: 'Stored inside a public Amazon S3 / Azure Blob bucket', correct: false, why: 'Object storage is for files/blobs, not live transactional SQL queries.' },
        { label: 'Inside a DNS TXT record on Route 53', correct: false, why: 'DNS is a phonebook for domain lookups, not a database.' }
      ],
      relatedNode: 'net-vpc'
    },
    {
      id: 'q12',
      scenario: 'A job interviewer asks: "We run on AWS using S3, Lambda, SQS, and Cognito. What are the Google Cloud equivalents?"',
      options: [
        { label: 'Cloud Storage (GCS), Cloud Run Functions, Cloud Tasks / Pub/Sub, and Identity Platform', correct: true, why: 'Spot on! Same 4 architectural jobs—just Google Cloud\'s brand names.' },
        { label: 'BigQuery, Compute Engine, Cloud Armor, and Cloud DNS', correct: false, why: 'Those are warehouse, VMs, WAF, and DNS—completely different jobs.' },
        { label: 'Azure Blob, Azure Functions, Service Bus, and Entra ID', correct: false, why: 'Those are the Microsoft Azure equivalents, not Google Cloud.' },
        { label: 'Cloud Spanner, GKE, Apigee, and Cloud Trace', correct: false, why: 'Those are distributed SQL, Kubernetes, API Gateway, and tracing.' }
      ],
      relatedNode: 'svc-infra'
    }
  ],

  // 42 browsable plain-English Buzzwords!
  buzzwords: [
    { term: 'localhost', meaning: 'Your own laptop acting as a private preview server (`http://localhost:3000`) while you build—invisible to the public internet.', nodeId: 'api-routes' },
    { term: 'Terminal / CLI', meaning: 'The text-command window where you run short instructions like `npm run dev` or `git commit` instead of clicking menus.', nodeId: 'test-app' },
    { term: 'RAM', meaning: 'Your computer\'s ultra-fast short-term memory where variables live—wiped clean the second a page reloads or server restarts.', nodeId: 'var' },
    { term: 'package.json', meaning: 'The shopping list of helper libraries and scripts in a JS/TS project—always review what AI adds here!', nodeId: 'sec-basics' },
    { term: '.env file', meaning: 'A private local file holding secret API keys and database passwords—MUST be listed in `.gitignore` so it never uploads to GitHub.', nodeId: 'sec-basics' },
    { term: 'a11y (Accessibility)', meaning: 'Shorthand for Accessibility (11 letters between a and y): making apps usable with keyboards, screen readers, and clear contrast.', nodeId: 'ui-basics' },
    { term: 'ORM', meaning: 'Library (Drizzle, Prisma, SQLAlchemy) letting you query SQL databases with typed objects instead of raw SQL strings.', nodeId: 'sys-db' },
    { term: 'CORS', meaning: 'Browser rule deciding which websites are allowed to call your backend API from JavaScript.', nodeId: 'api-routes' },
    { term: 'Webhook', meaning: 'Automated HTTP POST "doorbell" one service sends your server when an event occurs (like a Stripe payment).', nodeId: 'streams-hooks' },
    { term: 'Serverless', meaning: 'Cloud functions that spin up on demand and scale to zero when idle—no servers to patch.', nodeId: 'sys-compute' },
    { term: 'RAG', meaning: 'Retrieval-Augmented Generation: fetching relevant private snippets and giving them to an AI so answers stay accurate.', nodeId: 'sys-files' },
    { term: 'CI/CD', meaning: 'Automated pipelines (GitHub Actions) that run tests, checks, and deploys on every commit.', nodeId: 'sys-test' },
    { term: 'API Key', meaning: 'Secret credential your backend sends to external services—never place it in client browser or mobile bundles.', nodeId: 'sec-basics' },
    { term: 'JWT', meaning: 'Signed token carrying identity claims; store in `HttpOnly` cookies on web or `expo-secure-store` on mobile.', nodeId: 'sec-app' },
    { term: 'SQL Injection', meaning: 'Attack where untrusted input alters a database query; prevented completely by parameterized queries/ORMs.', nodeId: 'sec-basics' },
    { term: 'XSS', meaning: 'Cross-Site Scripting: injecting malicious JS into a page; stopped by escaping HTML and `HttpOnly` cookies.', nodeId: 'sec-basics' },
    { term: 'IDOR', meaning: 'Common security bug where User A changes an ID in a URL (`/invoice/42`) and sees User B\'s data.', nodeId: 'sec-app' },
    { term: 'RLS', meaning: 'Row-Level Security: Postgres policies enforcing per-tenant data isolation directly inside the database.', nodeId: 'svc-sec' },
    { term: 'WAF', meaning: 'Web Application Firewall (Cloudflare, AWS WAF, Cloud Armor) blocking bots, DDoS floods, and exploit patterns at the edge.', nodeId: 'svc-sec' },
    { term: 'Unit vs E2E Test', meaning: 'Unit tests check one small function in milliseconds; E2E tests drive a real browser or mobile simulator end-to-end.', nodeId: 'test-app' },
    { term: 'Evals', meaning: 'Automated grading suites for AI features measuring accuracy across real examples when prompts or models change.', nodeId: 'sys-test' },
    { term: 'PWA', meaning: 'Progressive Web App: a website enhanced with offline caching and home-screen install—no App Store review.', nodeId: 'sys-mobile' },
    { term: 'OTA Update', meaning: 'Over-the-Air update (e.g. Expo Updates) shipping JS/UI fixes to mobile apps without waiting for App Store review.', nodeId: 'svc-mobile' },
    { term: 'TestFlight', meaning: 'Apple\'s beta-testing app letting friends and testers install your iOS app before public App Store review.', nodeId: 'sys-mobile' },
    { term: 'IAP', meaning: 'In-App Purchase: digital subscriptions inside iOS/Android apps governed by Apple/Google billing rules.', nodeId: 'svc-mobile' },
    { term: 'Latency', meaning: 'Milliseconds a user waits for a response—driven by distance, sequential awaits, and slow queries.', nodeId: 'async' },
    { term: 'Rate Limit', meaning: 'Capping requests per user/IP (via Redis) to prevent abuse and runaway cloud/AI bills.', nodeId: 'svc-db' },
    { term: 'Idempotency', meaning: 'Ensuring running an action twice (like a retried webhook) produces the exact same result—never double-charging.', nodeId: 'sys-queues' },
    { term: 'Cold Start', meaning: 'Brief wake-up delay on the first request to an idle serverless function.', nodeId: 'svc-compute' },
    { term: 'DNS', meaning: 'Domain Name System — the internet\'s phonebook translating `myapp.com` into a numeric server IP address.', nodeId: 'net-basics' },
    { term: 'CDN', meaning: 'Content Delivery Network (Cloudflare, CloudFront, Front Door, Cloud CDN) caching files worldwide near users.', nodeId: 'net-routing' },
    { term: 'Load Balancer', meaning: 'Front-desk traffic cop (ALB, Azure App Gateway, Cloud Load Balancing) spreading requests across healthy servers.', nodeId: 'net-routing' },
    { term: 'VPC / VNet', meaning: 'Virtual Private Cloud — your isolated private cloud network hiding databases inside non-public subnets.', nodeId: 'net-vpc' },
    { term: 'IAM', meaning: 'Identity & Access Management — fine-grained permissions deciding which humans and cloud services can touch which resources.', nodeId: 'sys-sec' },
    { term: 'IaC / Terraform', meaning: 'Infrastructure as Code (Terraform, OpenTofu, CDK, Bicep) defining cloud networks & servers as Git-tracked code.', nodeId: 'net-vpc' },
    { term: 'Egress', meaning: 'Data leaving a cloud provider to the internet — often the #1 hidden cloud bill (why Cloudflare R2 offers $0 egress!).', nodeId: 'svc-files' },
    { term: 'Multi-Region', meaning: 'Running copies of your app/DB in multiple geographic regions so a whole data-center outage won\'t take you offline.', nodeId: 'net-vpc' },
    { term: 'FinOps', meaning: 'Cloud financial operations: setting budget alerts, right-sizing servers, and catching runaway AWS/Azure/GCP bills early.', nodeId: 'svc-ops' },
    { term: 'Migration', meaning: 'Versioned script safely updating database tables/columns without losing live data.', nodeId: 'svc-db' },
    { term: 'Schema', meaning: 'Exact blueprint defining field names, types, and rules for a DB table or JSON payload.', nodeId: 'json-schemas' },
    { term: 'Embedding / Vector', meaning: 'List of numbers capturing semantic meaning so similar concepts sit close together mathematically.', nodeId: 'svc-files' },
    { term: 'Feature Flag', meaning: 'Remote switch toggling a feature on/off for subsets of users without redeploying code.', nodeId: 'ops-app' }
  ],

  // Cloud Rosetta Stone: 40 foundational jobs translated across AWS, Azure, Google Cloud & Indie/Modern (~160 services!)
  cloudRosetta: [
    // --- DATA & STATE (6) ---
    {
      id: 'cr-sql', thread: 'state', nodeId: 'svc-db', job: 'Relational SQL Database',
      analogy: 'Managed organized filing cabinet (Postgres/MySQL/SQL) with automated backups & failover.',
      aws: { name: 'Amazon RDS / Aurora', note: 'Managed Postgres/MySQL; Aurora adds fast storage auto-scaling & Serverless v2.', url: 'https://aws.amazon.com/rds/' },
      azure: { name: 'Azure SQL / Flexible Postgres', note: 'Enterprise SQL Server plus managed Flexible Server for PostgreSQL & MySQL.', url: 'https://azure.microsoft.com/en-us/products/postgresql' },
      gcp: { name: 'Cloud SQL / AlloyDB', note: 'Managed Postgres/MySQL; AlloyDB is Google\'s high-throughput Postgres-compatible engine.', url: 'https://cloud.google.com/sql' },
      indie: { name: 'Neon / Supabase', note: 'Zero-ops branching serverless Postgres with instant setup and generous free tiers.', url: 'https://neon.tech/docs' }
    },
    {
      id: 'cr-global-sql', thread: 'state', nodeId: 'svc-db', job: 'Global Distributed SQL',
      analogy: 'One strongly consistent SQL ledger synchronized across continents with five-nines uptime.',
      aws: { name: 'Amazon Aurora DSQL', note: 'Serverless multi-region active-active PostgreSQL-compatible distributed SQL.', url: 'https://aws.amazon.com/rds/aurora/dsql/' },
      azure: { name: 'Cosmos DB for PostgreSQL', note: 'Citus-powered horizontally sharded Postgres across multi-node clusters.', url: 'https://azure.microsoft.com/en-us/products/cosmos-db' },
      gcp: { name: 'Cloud Spanner', note: 'Google\'s atomic-clock distributed SQL engine with unlimited horizontal scale & 99.999% SLA.', url: 'https://cloud.google.com/spanner' },
      indie: { name: 'CockroachDB / Turso', note: 'Multi-region distributed SQL (CockroachDB) or edge-replicated SQLite (Turso).', url: 'https://www.cockroachlabs.com/docs/' }
    },
    {
      id: 'cr-nosql', thread: 'state', nodeId: 'svc-db', job: 'NoSQL Document & Key-Value',
      analogy: 'Flexible JSON folders built for single-digit millisecond lookups at massive scale.',
      aws: { name: 'Amazon DynamoDB', note: 'Serverless single-digit-ms key-value & document store scaling effortlessly to millions of req/sec.', url: 'https://aws.amazon.com/dynamodb/' },
      azure: { name: 'Azure Cosmos DB', note: 'Turnkey globally distributed multi-model NoSQL (JSON, MongoDB, Cassandra, Gremlin APIs).', url: 'https://azure.microsoft.com/en-us/products/cosmos-db' },
      gcp: { name: 'Firestore / Cloud Bigtable', note: 'Firestore for realtime mobile/web JSON docs; Bigtable for massive petabyte wide-column workloads.', url: 'https://cloud.google.com/firestore' },
      indie: { name: 'MongoDB Atlas', note: 'Managed document database with flexible JSON schemas and built-in vector/text search.', url: 'https://www.mongodb.com/atlas' }
    },
    {
      id: 'cr-cache', thread: 'state', nodeId: 'svc-db', job: 'In-Memory Cache & KV',
      analogy: 'Countertop RAM tray for hot queries, sessions, leaderboards, and rate limits.',
      aws: { name: 'Amazon ElastiCache', note: 'Managed Valkey, Redis, and Memcached clusters with serverless auto-scaling.', url: 'https://aws.amazon.com/elasticache/' },
      azure: { name: 'Azure Managed Redis', note: 'Managed Redis Enterprise with active geo-replication and vector/JSON modules.', url: 'https://azure.microsoft.com/en-us/products/cache' },
      gcp: { name: 'Cloud Memorystore', note: 'Managed Redis Cluster, Valkey, and Memcached inside your Google VPC.', url: 'https://cloud.google.com/memorystore' },
      indie: { name: 'Upstash Redis', note: 'Serverless HTTP Redis with per-request billing—zero idle cost for Vercel/Workers.', url: 'https://upstash.com/docs/redis' }
    },
    {
      id: 'cr-warehouse', thread: 'state', nodeId: 'svc-db', job: 'Data Warehouse & Analytics',
      analogy: 'Giant census-counting hall crunching billions of events without slowing your live app DB.',
      aws: { name: 'Amazon Redshift / Athena', note: 'Redshift for columnar warehousing; Athena for serverless SQL directly over S3 Parquet files.', url: 'https://aws.amazon.com/redshift/' },
      azure: { name: 'Microsoft Fabric / Synapse', note: 'Unified lakehouse, SQL analytics, Spark, and Power BI reporting suite.', url: 'https://www.microsoft.com/en-us/microsoft-fabric' },
      gcp: { name: 'Google BigQuery', note: 'Serverless petabyte-scale SQL warehouse — pay per TB scanned with built-in BigQuery ML.', url: 'https://cloud.google.com/bigquery' },
      indie: { name: 'ClickHouse / Snowflake', note: 'Sub-second customer-facing analytics (ClickHouse) or multi-cloud enterprise BI (Snowflake).', url: 'https://clickhouse.com/' }
    },
    {
      id: 'cr-graph', thread: 'state', nodeId: 'svc-db', job: 'Graph Database',
      analogy: 'A corkboard of red-string connections built for fraud rings, social networks, and knowledge graphs.',
      aws: { name: 'Amazon Neptune', note: 'Managed graph engine supporting Gremlin, openCypher, and RDF SPARQL queries.', url: 'https://aws.amazon.com/neptune/' },
      azure: { name: 'Cosmos DB for Gremlin', note: 'Globally distributed graph API running inside Azure Cosmos DB.', url: 'https://learn.microsoft.com/en-us/azure/cosmos-db/gremlin/' },
      gcp: { name: 'Spanner Graph', note: 'Property graph queries (GQL) combined directly with Cloud Spanner\'s relational tables.', url: 'https://cloud.google.com/spanner/docs/graph/overview' },
      indie: { name: 'Neo4j Aura', note: 'Developer-favorite native graph DB with Cypher query language and GraphRAG integrations.', url: 'https://neo4j.com/cloud/aura/' }
    },

    // --- FILES & SEARCH (4) ---
    {
      id: 'cr-object', thread: 'shape', nodeId: 'svc-files', job: 'Object & Blob Storage',
      analogy: 'Infinite self-storage warehouse for images, videos, PDFs, backups, and AI datasets.',
      aws: { name: 'Amazon S3', note: 'Universal object storage standard with 11-nines durability and Glacier cold archival tiers.', url: 'https://aws.amazon.com/s3/' },
      azure: { name: 'Azure Blob Storage', note: 'Hot, Cool, Cold, and Archive object tiers with native Data Lake Gen2 support.', url: 'https://azure.microsoft.com/en-us/products/storage/blobs' },
      gcp: { name: 'Cloud Storage (GCS)', note: 'Multi-region buckets with Autoclass automatic cost tiering and tight BigQuery integration.', url: 'https://cloud.google.com/storage' },
      indie: { name: 'Cloudflare R2', note: 'S3-compatible API with $0 egress bandwidth fees — unbeatable for media-heavy apps.', url: 'https://developers.cloudflare.com/r2/' }
    },
    {
      id: 'cr-block-fs', thread: 'shape', nodeId: 'svc-files', job: 'Block Disks & Shared File Systems',
      analogy: 'Hard drives plugged directly into servers (Block) or a shared office network drive (NFS).',
      aws: { name: 'Amazon EBS & EFS', note: 'EBS attaches SSD volumes to EC2; EFS provides elastic NFS folders shared across containers.', url: 'https://aws.amazon.com/ebs/' },
      azure: { name: 'Azure Managed Disks & Files', note: 'High-IOPS VM block storage plus serverless SMB/NFS cloud file shares.', url: 'https://azure.microsoft.com/en-us/products/storage/files' },
      gcp: { name: 'Hyperdisk & Filestore', note: 'Ultra-low-latency VM block storage plus managed NFS file shares for GKE & VMs.', url: 'https://cloud.google.com/filestore' },
      indie: { name: 'Fly Volumes / Railway Volumes', note: 'Simple persistent SSD mounts attached straight to indie container deployments.', url: 'https://fly.io/docs/volumes/' }
    },
    {
      id: 'cr-search', thread: 'shape', nodeId: 'svc-files', job: 'Full-Text & Log Search',
      analogy: 'A high-speed librarian handling typo-tolerant filters, facets, and millions of log lines.',
      aws: { name: 'Amazon OpenSearch Service', note: 'Managed OpenSearch & Elasticsearch clusters with serverless vector/search collections.', url: 'https://aws.amazon.com/opensearch-service/' },
      azure: { name: 'Azure AI Search', note: 'Hybrid BM25 full-text + semantic reranker + vector index built for enterprise RAG.', url: 'https://azure.microsoft.com/en-us/products/ai-services/ai-search' },
      gcp: { name: 'Vertex AI Search', note: 'Google-quality enterprise search and grounding over private websites and docs.', url: 'https://cloud.google.com/enterprise-search' },
      indie: { name: 'Meilisearch / Typesense', note: 'Sub-50ms typo-tolerant search bars without heavy cluster ops.', url: 'https://www.meilisearch.com/docs' }
    },
    {
      id: 'cr-vector', thread: 'shape', nodeId: 'svc-files', job: 'Vector & RAG Knowledge Store',
      analogy: 'Meaning-based semantic index matching questions to relevant private document chunks.',
      aws: { name: 'Bedrock Knowledge Bases / S3 Vectors', note: 'Turnkey RAG chunking, embedding, and vector retrieval wired straight into Amazon Bedrock.', url: 'https://aws.amazon.com/bedrock/knowledge-bases/' },
      azure: { name: 'Azure AI Search (Vector)', note: 'Integrated hybrid vector + keyword retrieval wired directly into Azure AI Foundry.', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-overview' },
      gcp: { name: 'Vertex AI Vector Search', note: 'Billion-scale low-latency ANN vector matching powered by Google\'s ScaNN algorithm.', url: 'https://cloud.google.com/vertex-ai/docs/vector-search/overview' },
      indie: { name: 'pgvector / Pinecone / Qdrant', note: 'Start with `pgvector` inside Postgres; scale out to Qdrant or Pinecone at massive volume.', url: 'https://github.com/pgvector/pgvector' }
    },

    // --- COMPUTE & AI (6) ---
    {
      id: 'cr-vm', thread: 'logic', nodeId: 'svc-compute', job: 'Virtual Machines (IaaS)',
      analogy: 'Renting a full Linux or Windows computer in the cloud with root access.',
      aws: { name: 'Amazon EC2', note: 'Hundreds of CPU, ARM Graviton, and GPU instance types with Spot & Savings Plans.', url: 'https://aws.amazon.com/ec2/' },
      azure: { name: 'Azure Virtual Machines', note: 'Linux & Windows VMs with deep enterprise Active Directory and Hybrid Benefit pricing.', url: 'https://azure.microsoft.com/en-us/products/virtual-machines' },
      gcp: { name: 'Compute Engine', note: 'Fast-booting custom-sized VMs with live migration during host maintenance.', url: 'https://cloud.google.com/compute' },
      indie: { name: 'Hetzner / DigitalOcean Droplets', note: 'Clean predictable monthly VPS pricing — often 3–5× cheaper than hyperscaler VMs.', url: 'https://www.hetzner.com/cloud' }
    },
    {
      id: 'cr-faas', thread: 'logic', nodeId: 'svc-compute', job: 'Serverless Functions (FaaS)',
      analogy: 'Pop-up chefs who wake up per event, finish in milliseconds, and cost $0 when idle.',
      aws: { name: 'AWS Lambda', note: 'The original event-driven serverless engine wired into S3, SQS, API Gateway & EventBridge.', url: 'https://aws.amazon.com/lambda/' },
      azure: { name: 'Azure Functions', note: 'Event-driven functions with Durable Functions extension for stateful workflows.', url: 'https://azure.microsoft.com/en-us/products/functions' },
      gcp: { name: 'Cloud Run Functions', note: 'Unified functions running on Cloud Run with automatic concurrency and Eventarc triggers.', url: 'https://cloud.google.com/functions' },
      indie: { name: 'Cloudflare Workers', note: 'V8 isolates running across 300+ global edge cities with near-0ms cold starts.', url: 'https://developers.cloudflare.com/workers/' }
    },
    {
      id: 'cr-containers', thread: 'logic', nodeId: 'svc-compute', job: 'Serverless Containers',
      analogy: 'Bring any Docker container; the cloud scales it from 0 to 1,000 copies with zero servers to patch.',
      aws: { name: 'AWS Fargate / App Runner', note: 'Serverless container compute for ECS/EKS (Fargate) or dead-simple web containers (App Runner).', url: 'https://aws.amazon.com/fargate/' },
      azure: { name: 'Azure Container Apps', note: 'Managed Envoy + KEDA serverless containers scaling cleanly to zero on HTTP or queue events.', url: 'https://azure.microsoft.com/en-us/products/container-apps' },
      gcp: { name: 'Google Cloud Run', note: 'Developer gold standard: deploy any stateless Docker image (or GPU container) in 1 command.', url: 'https://cloud.google.com/run' },
      indie: { name: 'Railway / Fly.io / Render', note: 'Zero-VPC container hosting with instant Git deploys and built-in Postgres.', url: 'https://railway.com/' }
    },
    {
      id: 'cr-k8s', thread: 'logic', nodeId: 'svc-compute', job: 'Managed Kubernetes',
      analogy: 'Air-traffic control tower orchestrating massive enterprise fleets of microservices.',
      aws: { name: 'Amazon EKS', note: 'Managed Kubernetes control plane with EKS Auto Mode & Fargate/EC2 worker nodes.', url: 'https://aws.amazon.com/eks/' },
      azure: { name: 'Azure Kubernetes Service (AKS)', note: 'Managed K8s tightly integrated with Entra ID, Azure Monitor, and GitHub Actions.', url: 'https://azure.microsoft.com/en-us/products/kubernetes-service' },
      gcp: { name: 'Google Kubernetes Engine (GKE)', note: 'Built by Kubernetes\' creators; GKE Autopilot removes node management completely.', url: 'https://cloud.google.com/kubernetes-engine' },
      indie: { name: 'DigitalOcean DOKS / Coolify', note: 'Simpler Kubernetes (DOKS) or self-hosted PaaS (Coolify) for small teams.', url: 'https://www.digitalocean.com/products/kubernetes' }
    },
    {
      id: 'cr-llm', thread: 'logic', nodeId: 'svc-compute', job: 'Managed Foundation Models (LLMs)',
      analogy: 'Enterprise-private AI gateway with VPC security, SOC2 compliance, and unified billing.',
      aws: { name: 'Amazon Bedrock', note: 'Serverless API hosting Claude, Nova, Llama & Mistral inside your AWS VPC with Guardrails.', url: 'https://aws.amazon.com/bedrock/' },
      azure: { name: 'Azure AI Foundry (OpenAI)', note: 'Enterprise-compliant OpenAI GPT/o-series, DeepSeek & open models with private endpoints.', url: 'https://azure.microsoft.com/en-us/products/ai-foundry' },
      gcp: { name: 'Vertex AI (Gemini + Model Garden)', note: 'First-party Gemini models plus Claude & open models with context caching & grounding.', url: 'https://cloud.google.com/vertex-ai' },
      indie: { name: 'Vercel AI SDK / OpenRouter', note: 'Direct APIs + unified TypeScript streaming & automatic multi-model failover.', url: 'https://ai-sdk.dev/' }
    },
    {
      id: 'cr-ml', thread: 'logic', nodeId: 'svc-compute', job: 'Custom ML Training & GPUs',
      analogy: 'Industrial GPU foundry for fine-tuning models, video generation, and Python notebooks.',
      aws: { name: 'Amazon SageMaker AI', note: 'End-to-end notebooks, distributed GPU/Trainium training, feature store & model endpoints.', url: 'https://aws.amazon.com/sagemaker/' },
      azure: { name: 'Azure Machine Learning', note: 'Managed GPU compute clusters, MLflow tracking, and enterprise model registries.', url: 'https://azure.microsoft.com/en-us/products/machine-learning' },
      gcp: { name: 'Vertex AI Workbench & TPUs', note: 'Managed Jupyter + NVIDIA GPUs & custom Google TPUs for large-scale training.', url: 'https://cloud.google.com/vertex-ai/docs/workbench/introduction' },
      indie: { name: 'Modal / RunPod / Replicate', note: 'Serverless Python GPUs that boot in seconds and bill purely per GPU-second.', url: 'https://modal.com/' }
    },

    // --- ASYNC & COMMS (5) ---
    {
      id: 'cr-queue', thread: 'flow', nodeId: 'svc-flow', job: 'Message Queues',
      analogy: 'Shock-absorbing waiting room holding bursts of background jobs with automatic retries & DLQs.',
      aws: { name: 'Amazon SQS', note: 'Rock-solid Standard & FIFO queues — virtually impossible to lose a message.', url: 'https://aws.amazon.com/sqs/' },
      azure: { name: 'Azure Service Bus / Storage Queues', note: 'Enterprise FIFO sessions & dead-lettering (Service Bus) or ultra-cheap simple queues.', url: 'https://azure.microsoft.com/en-us/products/service-bus' },
      gcp: { name: 'Cloud Tasks', note: 'HTTP-targeted task queues with built-in rate limits, scheduling, and retry backoff.', url: 'https://cloud.google.com/tasks' },
      indie: { name: 'Upstash QStash / BullMQ', note: 'Serverless HTTP queues (QStash) or Redis-backed Node queues (BullMQ).', url: 'https://upstash.com/docs/qstash' }
    },
    {
      id: 'cr-pubsub', thread: 'flow', nodeId: 'svc-flow', job: 'Event Bus & Pub/Sub',
      analogy: 'Building PA system broadcasting one event ("OrderPaid") to 5 independent listener services.',
      aws: { name: 'Amazon EventBridge & SNS', note: 'Rule-based serverless event bus (EventBridge) plus high-fanout pub/sub topics (SNS).', url: 'https://aws.amazon.com/eventbridge/' },
      azure: { name: 'Azure Event Grid', note: 'High-scale reactive event routing across Azure resources and custom webhooks.', url: 'https://azure.microsoft.com/en-us/products/event-grid' },
      gcp: { name: 'Cloud Pub/Sub & Eventarc', note: 'Global at-least-once messaging backbone powering decoupled Google Cloud microservices.', url: 'https://cloud.google.com/pubsub' },
      indie: { name: 'Inngest / Svix', note: 'Typed event-driven workflows (Inngest) and customer-facing webhooks (Svix).', url: 'https://www.inngest.com/' }
    },
    {
      id: 'cr-stream', thread: 'flow', nodeId: 'svc-flow', job: 'High-Throughput Event Streaming',
      analogy: 'Replayable flight recorder ingesting millions of real-time telemetry & clickstream events/sec.',
      aws: { name: 'Amazon Kinesis / MSK', note: 'Serverless real-time streams (Kinesis) or Managed Streaming for Apache Kafka (MSK).', url: 'https://aws.amazon.com/kinesis/' },
      azure: { name: 'Azure Event Hubs', note: 'Kafka-compatible streaming platform ingesting millions of IoT & telemetry events/sec.', url: 'https://azure.microsoft.com/en-us/products/event-hubs' },
      gcp: { name: 'Managed Kafka & Dataflow', note: 'Managed Apache Kafka plus Apache Beam serverless stream processing (Dataflow).', url: 'https://cloud.google.com/dataflow' },
      indie: { name: 'Redpanda / Confluent Cloud', note: 'Fast C++ Kafka-compatible streaming without ZooKeeper/JVM ops weight.', url: 'https://www.redpanda.com/' }
    },
    {
      id: 'cr-workflow', thread: 'flow', nodeId: 'svc-flow', job: 'Durable Workflows & Cron',
      analogy: 'Bookmarkable state machine coordinating multi-step jobs, retries, and scheduled crons.',
      aws: { name: 'AWS Step Functions & EventBridge Scheduler', note: 'Visual JSON state machines orchestrating Lambda, ECS, and Bedrock with exact retries.', url: 'https://aws.amazon.com/step-functions/' },
      azure: { name: 'Azure Durable Functions / Logic Apps', note: 'Code-first durable orchestrations or low-code SaaS connector workflows.', url: 'https://learn.microsoft.com/en-us/azure/azure-functions/durable/' },
      gcp: { name: 'Cloud Workflows & Cloud Scheduler', note: 'Serverless YAML step orchestration paired with fully managed cron triggers.', url: 'https://cloud.google.com/workflows' },
      indie: { name: 'Inngest / Trigger.dev / Temporal', note: 'Normal TypeScript `step.run(...)` durable workflows without JSON/YAML state machines.', url: 'https://trigger.dev/' }
    },
    {
      id: 'cr-comms', thread: 'flow', nodeId: 'svc-flow', job: 'Transactional Email & SMS',
      analogy: 'Certified post office delivering login codes, receipts, and SMS alerts reliably.',
      aws: { name: 'Amazon SES & End User Messaging', note: 'Ultra-low-cost transactional email ($0.10 per 1,000 emails) & programmable SMS.', url: 'https://aws.amazon.com/ses/' },
      azure: { name: 'Azure Communication Services', note: 'Managed email, SMS, voice, and Microsoft Teams-grade video/chat SDKs.', url: 'https://azure.microsoft.com/en-us/products/communication-services' },
      gcp: { name: 'Firebase Trigger Email / SendGrid', note: 'Google Cloud partners with SendGrid / Mailgun with native Firebase extensions.', url: 'https://cloud.google.com/compute/docs/tutorials/sending-mail' },
      indie: { name: 'Resend / Postmark / Twilio', note: 'Modern React email APIs (Resend) and global SMS/voice (Twilio) with great DX.', url: 'https://resend.com/' }
    },

    // --- SECURITY (5) ---
    {
      id: 'cr-iam', thread: 'security', nodeId: 'svc-sec', job: 'Cloud IAM & Permissions',
      analogy: 'Master keycard authority deciding which engineers and servers can touch which cloud resources.',
      aws: { name: 'AWS IAM & IAM Identity Center', note: 'Granular JSON policies, short-lived roles, and organization-wide SSO.', url: 'https://aws.amazon.com/iam/' },
      azure: { name: 'Microsoft Entra ID (Azure AD)', note: 'Enterprise identity backbone with Conditional Access, RBAC, and Managed Identities.', url: 'https://www.microsoft.com/en-us/security/business/identity-access/microsoft-entra-id' },
      gcp: { name: 'Cloud IAM & Workload Identity', note: 'Clean project/folder/org permission hierarchy with keyless Workload Identity Federation.', url: 'https://cloud.google.com/iam' },
      indie: { name: 'WorkOS / OpenFGA / RLS', note: 'App-level enterprise SSO (WorkOS) and fine-grained resource permissions (OpenFGA/RLS).', url: 'https://workos.com/' }
    },
    {
      id: 'cr-auth', thread: 'security', nodeId: 'svc-sec', job: 'End-User App Authentication',
      analogy: 'Lobby ID check-in handling passwords, Google/Apple login, passkeys, and MFA for your users.',
      aws: { name: 'Amazon Cognito', note: 'Managed user pools, OAuth/OIDC, SAML federation, and hosted sign-in flows.', url: 'https://aws.amazon.com/cognito/' },
      azure: { name: 'Microsoft Entra External ID', note: 'Customer-facing CIAM login, social providers, and MFA (successor to Azure AD B2C).', url: 'https://www.microsoft.com/en-us/security/business/identity-access/microsoft-entra-external-id' },
      gcp: { name: 'Identity Platform / Firebase Auth', note: 'Drop-in email, passkey, OAuth, and enterprise SAML auth for web and mobile apps.', url: 'https://cloud.google.com/identity-platform' },
      indie: { name: 'Better Auth / Clerk / Supabase Auth', note: 'Far smoother developer experience and cleaner UI kits than raw cloud auth consoles.', url: 'https://www.better-auth.com/' }
    },
    {
      id: 'cr-secrets', thread: 'security', nodeId: 'svc-sec', job: 'Secrets & Encryption Keys (KMS)',
      analogy: 'Armored combination safe rotating database passwords, API keys, and encryption certificates.',
      aws: { name: 'AWS Secrets Manager & KMS', note: 'Automatic RDS password rotation plus hardware-backed envelope encryption keys (KMS).', url: 'https://aws.amazon.com/secrets-manager/' },
      azure: { name: 'Azure Key Vault', note: 'Unified vault storing secrets, TLS certificates, and HSM encryption keys.', url: 'https://azure.microsoft.com/en-us/products/key-vault' },
      gcp: { name: 'Secret Manager & Cloud KMS', note: 'Versioned secret payloads injected cleanly into Cloud Run/GKE plus Cloud KMS.', url: 'https://cloud.google.com/secret-manager' },
      indie: { name: 'Doppler / Infisical', note: 'Developer-friendly secret syncing across local dev, GitHub Actions, Vercel, and clouds.', url: 'https://www.doppler.com/' }
    },
    {
      id: 'cr-waf', thread: 'security', nodeId: 'svc-sec', job: 'WAF & DDoS Shield',
      analogy: 'Perimeter security gates filtering SQLi bots and volumetric DDoS floods before they hit your servers.',
      aws: { name: 'AWS WAF & AWS Shield', note: 'Managed OWASP rules, bot control, and L3/L4/L7 DDoS defense on CloudFront & ALB.', url: 'https://aws.amazon.com/waf/' },
      azure: { name: 'Azure WAF & DDoS Protection', note: 'Edge firewall rules on Azure Front Door & Application Gateway with adaptive DDoS tuning.', url: 'https://azure.microsoft.com/en-us/products/web-application-firewall' },
      gcp: { name: 'Google Cloud Armor', note: 'Global edge WAF, rate limiting, and adaptive ML DDoS defense on Cloud Load Balancing.', url: 'https://cloud.google.com/armor' },
      indie: { name: 'Cloudflare WAF & Turnstile', note: 'Industry-leading edge bot/DDoS shield plus frictionless invisible Turnstile challenges.', url: 'https://www.cloudflare.com/application-services/products/waf/' }
    },
    {
      id: 'cr-posture', thread: 'security', nodeId: 'svc-sec', job: 'Threat Detection & Security Posture',
      analogy: '24/7 security patrol flagging exposed S3 buckets, stolen keys, and vulnerable container images.',
      aws: { name: 'Amazon GuardDuty & Inspector', note: 'ML threat detection across CloudTrail/VPC logs plus automated CVE scanning.', url: 'https://aws.amazon.com/guardduty/' },
      azure: { name: 'Microsoft Defender for Cloud', note: 'Cloud security posture score (CSPM) and runtime threat defense across Azure & multi-cloud.', url: 'https://azure.microsoft.com/en-us/products/defender-for-cloud' },
      gcp: { name: 'Security Command Center', note: 'Centralized misconfiguration scanner, vulnerability finder, and runtime threat detection.', url: 'https://cloud.google.com/security-command-center' },
      indie: { name: 'Snyk / GitHub Advanced Security', note: 'Automated dependency CVEs, secret push protection, and container scanning in PRs.', url: 'https://snyk.io/' }
    },

    // --- TESTING & QA (3) ---
    {
      id: 'cr-cicd', thread: 'testing', nodeId: 'svc-test', job: 'CI/CD Build & Deploy Pipelines',
      analogy: 'Automated assembly line running tests and shipping verified builds on every Git push.',
      aws: { name: 'AWS CodePipeline & CodeBuild', note: 'Native AWS CI/CD runners deploying cleanly to ECS, Lambda, and CloudFormation.', url: 'https://aws.amazon.com/codepipeline/' },
      azure: { name: 'Azure Pipelines (Azure DevOps)', note: 'Full enterprise CI/CD pipelines, boards, and release approvals (plus GitHub Actions).', url: 'https://azure.microsoft.com/en-us/products/devops/pipelines' },
      gcp: { name: 'Cloud Build & Cloud Deploy', note: 'Fast serverless container builds and staged canary rollouts to Cloud Run & GKE.', url: 'https://cloud.google.com/build' },
      indie: { name: 'GitHub Actions', note: 'Lives right inside your repo — the #1 universal CI/CD choice even when deploying to AWS/Azure/GCP.', url: 'https://docs.github.com/en/actions' }
    },
    {
      id: 'cr-registry', thread: 'testing', nodeId: 'svc-test', job: 'Container & Package Registry',
      analogy: 'Private warehouse storing verified Docker images and internal npm/Python packages.',
      aws: { name: 'Amazon ECR & CodeArtifact', note: 'Private Docker image registry with automatic vulnerability scanning & pull-through cache.', url: 'https://aws.amazon.com/ecr/' },
      azure: { name: 'Azure Container Registry (ACR)', note: 'Geo-replicated private OCI container & Helm chart registry integrated with AKS.', url: 'https://azure.microsoft.com/en-us/products/container-registry' },
      gcp: { name: 'Artifact Registry', note: 'Unified private store for Docker images, npm, Python, Maven, and Go packages.', url: 'https://cloud.google.com/artifact-registry' },
      indie: { name: 'GitHub Container Registry (ghcr.io)', note: 'Free public/private container registry wired natively into GitHub Actions.', url: 'https://docs.github.com/en/packages' }
    },
    {
      id: 'cr-qa-lab', thread: 'testing', nodeId: 'svc-test', job: 'Device Farm & Cloud Load Testing',
      analogy: 'Racks of real phones and simulated traffic crowds stress-testing your app before launch.',
      aws: { name: 'AWS Device Farm', note: 'Run automated mobile UI tests on hundreds of physical iOS and Android devices in the cloud.', url: 'https://aws.amazon.com/device-farm/' },
      azure: { name: 'Azure Load Testing & Playwright Testing', note: 'High-scale cloud JMeter/Locust load tests plus parallel cloud Playwright browser runners.', url: 'https://azure.microsoft.com/en-us/products/load-testing' },
      gcp: { name: 'Firebase Test Lab', note: 'Automated crash crawls and Espresso/XCTest runs across physical Android & iOS devices.', url: 'https://firebase.google.com/docs/test-lab' },
      indie: { name: 'Playwright / Maestro / Grafana k6', note: 'Open-source browser E2E, mobile UI flows, and scriptable JS load testing.', url: 'https://playwright.dev/' }
    },

    // --- MOBILE & UI (3) ---
    {
      id: 'cr-frontend', thread: 'mobile', nodeId: 'svc-mobile', job: 'Frontend & Full-Stack Hosting',
      analogy: 'Git-connected storefront publishing web UIs, SSR routes, and PR previews globally.',
      aws: { name: 'AWS Amplify Hosting', note: 'Git-based hosting for Next.js, React, and Vue apps backed directly by CloudFront & SSR.', url: 'https://aws.amazon.com/amplify/' },
      azure: { name: 'Azure Static Web Apps', note: 'Global static + serverless API hosting with GitHub PR staging environments.', url: 'https://azure.microsoft.com/en-us/products/app-service/static' },
      gcp: { name: 'Firebase App Hosting', note: 'Git-integrated global CDN + Cloud Run SSR built specifically for Next.js & Angular.', url: 'https://firebase.google.com/docs/app-hosting' },
      indie: { name: 'Vercel / Netlify / Cloudflare Pages', note: 'Gold-standard frontend DX with instant global previews and zero config.', url: 'https://vercel.com/' }
    },
    {
      id: 'cr-push', thread: 'mobile', nodeId: 'svc-mobile', job: 'Mobile Push Notifications',
      analogy: 'Global intercom bridging Apple APNs & Android devices for timely notifications.',
      aws: { name: 'Amazon SNS Mobile Push', note: 'Direct high-throughput fanout to Apple APNs, Firebase FCM, and Baidu endpoints.', url: 'https://docs.aws.amazon.com/sns/latest/dg/sns-mobile-application-as-subscriber.html' },
      azure: { name: 'Azure Notification Hubs', note: 'Cross-platform push broadcast engine supporting tags, templates, and millions of devices.', url: 'https://azure.microsoft.com/en-us/products/notification-hubs' },
      gcp: { name: 'Firebase Cloud Messaging (FCM)', note: 'The universal free push backbone used by nearly every Android & cross-platform app.', url: 'https://firebase.google.com/docs/cloud-messaging' },
      indie: { name: 'Expo Push / OneSignal', note: 'Simplified push tokens, scheduling, and analytics layered cleanly over APNs & FCM.', url: 'https://docs.expo.dev/push-notifications/overview/' }
    },
    {
      id: 'cr-realtime', thread: 'mobile', nodeId: 'svc-mobile', job: 'Realtime Sync & Managed WebSockets',
      analogy: 'Live two-way connections syncing mobile screens, chat rooms, and collaborative state.',
      aws: { name: 'AWS AppSync', note: 'Managed serverless GraphQL & WebSocket pub/sub APIs with offline mobile sync.', url: 'https://aws.amazon.com/appsync/' },
      azure: { name: 'Azure Web PubSub / SignalR', note: 'Managed real-time WebSocket hubs scaling to hundreds of thousands of concurrent sockets.', url: 'https://azure.microsoft.com/en-us/products/web-pubsub' },
      gcp: { name: 'Firebase Realtime DB & App Check', note: 'Low-latency JSON state sync paired with App Check attestation blocking rogue mobile clients.', url: 'https://firebase.google.com/docs/database' },
      indie: { name: 'Liveblocks / PartyKit / Supabase Realtime', note: 'Drop-in multiplayer cursors, CRDT presence, and Postgres change broadcasts.', url: 'https://liveblocks.io/' }
    },

    // --- NETWORK & INFRA (5) ---
    {
      id: 'cr-vpc', thread: 'infra', nodeId: 'svc-infra', job: 'Private Cloud Network (VPC)',
      analogy: 'Your gated private office park separating public load balancers from locked database subnets.',
      aws: { name: 'Amazon VPC', note: 'Regional isolated networks with public/private subnets, NAT Gateways, PrivateLink & Transit Gateway.', url: 'https://aws.amazon.com/vpc/' },
      azure: { name: 'Azure Virtual Network (VNet)', note: 'Private subnets, Network Security Groups (NSGs), Private Endpoints & VNet Peering.', url: 'https://azure.microsoft.com/en-us/products/virtual-network' },
      gcp: { name: 'Google Cloud VPC', note: 'Unique global VPC spanning all regions natively with fine-grained firewall tags & Private Service Connect.', url: 'https://cloud.google.com/vpc' },
      indie: { name: 'Tailscale / WireGuard', note: 'Encrypted private mesh network connecting dev laptops and servers across any cloud in 2 minutes.', url: 'https://tailscale.com/' }
    },
    {
      id: 'cr-dns', thread: 'infra', nodeId: 'svc-infra', job: 'Managed DNS & Traffic Routing',
      analogy: 'Global phonebook steering users to the closest healthy region automatically.',
      aws: { name: 'Amazon Route 53', note: '100% SLA authoritative DNS with latency-based, geo-routing, and health-check failover.', url: 'https://aws.amazon.com/route53/' },
      azure: { name: 'Azure DNS & Traffic Manager', note: 'Public/private DNS zones paired with DNS-level global traffic failover.', url: 'https://azure.microsoft.com/en-us/products/dns' },
      gcp: { name: 'Cloud DNS', note: 'Low-latency global anycast DNS for public domains and private VPC split-horizon zones.', url: 'https://cloud.google.com/dns' },
      indie: { name: 'Cloudflare DNS', note: 'Fastest global DNS on Earth with free DNSSEC and instant propagation.', url: 'https://developers.cloudflare.com/dns/' }
    },
    {
      id: 'cr-cdn', thread: 'infra', nodeId: 'svc-infra', job: 'Global CDN & Edge Caching',
      analogy: '300+ neighborhood branches caching assets right next to your users.',
      aws: { name: 'Amazon CloudFront', note: 'Global edge network with zero-egress transfer from S3 origins and Lambda@Edge functions.', url: 'https://aws.amazon.com/cloudfront/' },
      azure: { name: 'Azure Front Door', note: 'Global Layer-7 entry point combining CDN caching, SSL offload, global routing, and WAF.', url: 'https://azure.microsoft.com/en-us/products/frontdoor' },
      gcp: { name: 'Cloud CDN', note: 'Google\'s massive global fiber edge caching content straight from GCS and Cloud Run.', url: 'https://cloud.google.com/cdn' },
      indie: { name: 'Cloudflare CDN / Fastly', note: 'Zero-config global caching, image optimization, and edge compute in front of any origin.', url: 'https://www.cloudflare.com/application-services/products/cdn/' }
    },
    {
      id: 'cr-gateway', thread: 'infra', nodeId: 'svc-infra', job: 'API Gateway & Load Balancing',
      analogy: 'Front desk verifying API keys, enforcing rate limits, and balancing requests across healthy servers.',
      aws: { name: 'API Gateway & ALB', note: 'Managed REST/WebSocket API Gateway (auth/throttling) plus Application Load Balancer (L7 routing).', url: 'https://aws.amazon.com/api-gateway/' },
      azure: { name: 'API Management & App Gateway', note: 'Enterprise API developer portal, policies & throttling plus regional Layer-7 load balancing.', url: 'https://azure.microsoft.com/en-us/products/api-management' },
      gcp: { name: 'Apigee & Cloud Load Balancing', note: 'Global single-anycast-IP load balancing (zero pre-warming) plus Apigee API governance.', url: 'https://cloud.google.com/load-balancing' },
      indie: { name: 'Caddy / Kong / Traefik', note: 'Clean self-hosted reverse proxies and API gateways with automatic TLS.', url: 'https://caddyserver.com/' }
    },
    {
      id: 'cr-iac', thread: 'infra', nodeId: 'svc-infra', job: 'Infrastructure as Code (IaC)',
      analogy: 'Git-tracked building blueprints that spin up identical staging & production clouds cleanly.',
      aws: { name: 'AWS CloudFormation & AWS CDK', note: 'Native declarative templates (CloudFormation) or TypeScript/Python constructs (AWS CDK).', url: 'https://aws.amazon.com/cdk/' },
      azure: { name: 'Azure Bicep & ARM', note: 'Clean, concise Azure-native DSL (Bicep) compiling cleanly to ARM deployment templates.', url: 'https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview' },
      gcp: { name: 'Infrastructure Manager', note: 'Google Cloud\'s managed Terraform-powered deployment service with native IAM integration.', url: 'https://cloud.google.com/infrastructure-manager/docs/overview' },
      indie: { name: 'Terraform / OpenTofu / Pulumi', note: 'Write once and manage AWS, Azure, GCP, Cloudflare, and Neon together in one repo.', url: 'https://opentofu.org/' }
    },

    // --- OPS & MONEY (3) ---
    {
      id: 'cr-obs', thread: 'ops', nodeId: 'svc-ops', job: 'Logs, Metrics & Distributed Traces',
      analogy: 'X-ray dashboard & smoke alarm pinpointing crashes and slow queries across every service.',
      aws: { name: 'Amazon CloudWatch & AWS X-Ray', note: 'Default AWS logs, alarms, dashboards, and service-map distributed request tracing.', url: 'https://aws.amazon.com/cloudwatch/' },
      azure: { name: 'Azure Monitor & App Insights', note: 'Unified KQL Log Analytics, APM traces, live metrics, and automated alert rules.', url: 'https://azure.microsoft.com/en-us/products/monitor' },
      gcp: { name: 'Cloud Logging, Monitoring & Trace', note: 'Zero-config structured logs, Prometheus metrics, error reporting, and OpenTelemetry traces.', url: 'https://cloud.google.com/products/operations' },
      indie: { name: 'Sentry / Axiom / Datadog', note: 'Superior developer UX for stack traces (Sentry), fast log search (Axiom), and OTel traces.', url: 'https://sentry.io/' }
    },
    {
      id: 'cr-finops', thread: 'ops', nodeId: 'svc-ops', job: 'Cloud Cost Control & Budgets (FinOps)',
      analogy: 'Real-time utility meter texting you BEFORE an accidental loop causes a $2,000 cloud bill.',
      aws: { name: 'AWS Cost Explorer & Budgets', note: 'Daily spend breakdowns, anomaly alerts, and automated budget notifications.', url: 'https://aws.amazon.com/aws-cost-management/' },
      azure: { name: 'Microsoft Cost Management', note: 'Subscription budgets, Advisor right-sizing tips, and automated spend threshold alerts.', url: 'https://azure.microsoft.com/en-us/products/cost-management' },
      gcp: { name: 'Cloud Billing & FinOps Hub', note: 'Project budgets, idle-resource recommender, and BigQuery billing export.', url: 'https://cloud.google.com/billing/docs' },
      indie: { name: 'Vantage / Infracost', note: 'Multi-cloud spend dashboards (Vantage) and PR-level Terraform cost estimates (Infracost).', url: 'https://www.infracost.io/' }
    },
    {
      id: 'cr-flags', thread: 'ops', nodeId: 'svc-ops', job: 'Feature Flags & Remote Config',
      analogy: 'Remote dimmer switches letting you roll out features safely to 5% of users first.',
      aws: { name: 'AWS AppConfig', note: 'Validated feature flags and dynamic runtime config with automatic rollback on alarms.', url: 'https://aws.amazon.com/systems-manager/features/appconfig/' },
      azure: { name: 'Azure App Configuration', note: 'Centralized key-value config and percentage-based feature flags across services.', url: 'https://azure.microsoft.com/en-us/products/app-configuration' },
      gcp: { name: 'Firebase Remote Config', note: 'Instant remote app/web flags, A/B experiments, and personalized rollouts without redeploys.', url: 'https://firebase.google.com/docs/remote-config' },
      indie: { name: 'PostHog / LaunchDarkly', note: 'Flags paired directly with product funnels & session replays (PostHog).', url: 'https://posthog.com/' }
    }
  ]
};
