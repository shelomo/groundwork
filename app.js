(function () {
  const BASE = window.ATLAS_DATA;
  const PROGRESS_KEY = 'dev-atlas-progress-v2';
  const CUSTOM_KEY = 'dev-atlas-custom-v1';
  const WELCOME_KEY = 'dev-atlas-welcome-dismissed-v1';

  const PALETTE = [
    { label: 'Blue', value: 'var(--chart-1, #60a5fa)' },
    { label: 'Green', value: 'var(--chart-2, #34d399)' },
    { label: 'Amber', value: 'var(--chart-3, #fbbf24)' },
    { label: 'Purple', value: 'var(--chart-4, #c084fc)' },
    { label: 'Rose', value: 'var(--chart-5, #fb7185)' },
    { label: 'Teal', value: 'var(--chart-6, #2dd4bf)' },
    { label: 'Sky', value: 'var(--info, #38bdf8)' }
  ];

  function loadJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
    catch { return fallback; }
  }

  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); }
    catch { /* sandboxed iframe */ }
  }

  const customData = loadJson(CUSTOM_KEY, { threads: [], nodes: [], services: [], buzzwords: [] });

  let DATA = null;
  let PILLARS = [];
  let NODE_MAP = new Map();
  let THREAD_MAP = new Map();
  let TRACK_MAP = new Map();
  let SERVICES_BY_NODE = new Map();
  let TIE_MAP = new Map();
  let BUZZ_MAP = new Map();

  function rebuildData() {
    const threads = [...BASE.threads, ...(customData.threads || [])];
    const nodes = [...BASE.nodes, ...(customData.nodes || [])];
    const services = [...BASE.services, ...(customData.services || [])];
    const buzzwords = [...BASE.buzzwords, ...(customData.buzzwords || [])];

    const customEdges = [];
    (customData.threads || []).forEach(t => {
      const tNodes = nodes.filter(n => n.thread === t.id).sort((a, b) => a.row - b.row);
      for (let i = 0; i < tNodes.length - 1; i++) customEdges.push([tNodes[i].id, tNodes[i + 1].id]);
    });

    DATA = {
      meta: BASE.meta,
      tracks: BASE.tracks,
      altitudes: BASE.altitudes,
      stories: BASE.stories,
      quizzes: BASE.quizzes,
      dayZero: BASE.dayZero,
      recipes: BASE.recipes,
      symptoms: BASE.symptoms,
      tieBreakers: BASE.tieBreakers,
      blueprintFeatures: BASE.blueprintFeatures,
      stackChallenges: BASE.stackChallenges,
      threads,
      nodes,
      services,
      buzzwords,
      edges: [...BASE.edges, ...customEdges]
    };

    PILLARS = threads.filter(t => t.id !== 'all');
    NODE_MAP = new Map(DATA.nodes.map(n => [n.id, n]));
    THREAD_MAP = new Map(DATA.threads.map(t => [t.id, t]));
    TRACK_MAP = new Map(DATA.tracks.map(t => [t.id, t]));
    TIE_MAP = new Map(DATA.tieBreakers.map(tb => [tb.nodeId, tb]));
    BUZZ_MAP = new Map();
    DATA.buzzwords.forEach(b => {
      BUZZ_MAP.set(b.term.toLowerCase(), b);
      const shortKey = b.term.split(' ')[0].replace(/[()]/g, '').toLowerCase();
      if (shortKey.length >= 3 && !BUZZ_MAP.has(shortKey)) BUZZ_MAP.set(shortKey, b);
    });
    SERVICES_BY_NODE = new Map();
    DATA.services.forEach(s => {
      if (!SERVICES_BY_NODE.has(s.nodeId)) SERVICES_BY_NODE.set(s.nodeId, []);
      SERVICES_BY_NODE.get(s.nodeId).push(s);
    });
  }

  rebuildData();

  const state = {
    mode: 'atlas',            // 'atlas' | 'start' | 'story' | 'quiz' | 'catalog' | 'studio'
    graphView: 'constellation', // 'constellation' | 'grid'
    zoomLevel: 'galaxy',        // 'galaxy' | 'pillar' | 'services'
    startSub: 'blueprint',    // 'blueprint' | 'day0' | 'triage'
    quizSub: 'quiz',          // 'quiz' | 'challenge' | 'mastery'
    catalogSub: 'services',   // 'services' | 'compare' | 'glossary'
    studioTab: 'service',     // 'service' | 'pillar' | 'buzzword' | 'io'
    lang: 'analogy',
    showWelcome: !loadJson(WELCOME_KEY, false),
    threadId: 'all',
    trackId: 'all',
    customBlueprintHighlight: null, // array of nodeIds when coming from Blueprint My Idea
    focusTrackOnly: true,
    hideCloud: false,
    selectedId: 'var',
    selectedServiceId: 'postgres',
    hoveredId: null,
    demoIdx: 0,
    // Live hands-on micro-lab states
    labSqlInput: '1 OR 1=1',
    labSqlSafe: false,
    labBillTotal: 100,
    labBillPeople: 0,
    labLatencyMs: 300,
    labVarVal: '42',
    labVarInDb: false,
    // Modes
    storyId: DATA.stories[0].id,
    storyStep: 0,
    quizIdx: 0,
    quizPicked: {},
    chalIdx: 0,
    chalSelected: {},         // { [chalId]: string[] }
    chalGraded: {},           // { [chalId]: boolean }
    blueprintPicks: ['accounts', 'private-data'],
    symptomId: DATA.symptoms[0].id,
    catalogThread: 'all',
    catalogQuery: '',
    activeBuzzword: null,
    progress: loadJson(PROGRESS_KEY, {}),
    toastMsg: ''
  };

  const svgNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs = {}, parent = null) {
    const n = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (parent) parent.appendChild(n);
    return n;
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Auto-link clickable inline glossary terms (without breaking code tags!)
  const INLINE_TERMS = ['SQL Injection', 'TestFlight', 'Idempotency', 'Serverless', 'localhost', 'package.json', 'Webhook', 'CORS', 'IDOR', 'ORM', 'RLS', 'WAF', 'RAG', 'XSS', 'JWT', 'PWA', 'OTA', 'IAP', 'CDN', 'RAM', 'CI/CD'];
  const INLINE_RE = new RegExp(`\\b(${INLINE_TERMS.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g');

  function fmt(s) {
    const escaped = esc(s);
    // Split on inline backticks so we don't inject buttons inside <code>
    const parts = escaped.split(/(`[^`]+`)/g);
    const seen = new Set();
    return parts.map(part => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return `<code class="ic">${part.slice(1, -1)}</code>`;
      }
      let out = part.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      out = out.replace(INLINE_RE, (match) => {
        const key = match.toLowerCase();
        if (seen.has(key)) return match;
        seen.add(key);
        return `<button type="button" class="gloss-term" data-inline-term="${esc(match)}" title="Click to explain ${esc(match)}">${match}</button>`;
      });
      return out;
    }).join('');
  }

  function slug(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('item-' + Date.now());
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => showToast(successMsg));
    } else {
      showToast(successMsg);
    }
  }

  const COL_W = 132, COL_GAP = 12, PAD_X = 12;

  function getVisiblePillars() {
    if (state.mode === 'story') return PILLARS;
    const track = TRACK_MAP.get(state.trackId);
    if (track && track.focusThreads && state.focusTrackOnly) {
      return track.focusThreads.map(id => THREAD_MAP.get(id)).filter(Boolean);
    }
    return PILLARS;
  }

  function getVisibleRows() {
    if (state.mode === 'atlas' && state.hideCloud) return 2;
    return 4;
  }

  function getLayout(visiblePillars) {
    const colIndex = new Map(visiblePillars.map((p, i) => [p.id, i]));
    const count = visiblePillars.length;
    const svgW = Math.max(700, PAD_X * 2 + count * COL_W + Math.max(0, count - 1) * COL_GAP);
    const rows = getVisibleRows();
    const svgH = rows === 2 ? 206 : 408;
    return { colIndex, svgW, svgH, rows };
  }

  function nodePosInLayout(node, layout) {
    const col = layout.colIndex.get(node.thread);
    if (col === undefined) return null;
    const rowYs = [24, 124, 224, 324];
    const rowHs = [56, 56, 56, 62];
    const x = PAD_X + col * (COL_W + COL_GAP);
    const y = rowYs[node.row];
    const h = rowHs[node.row];
    return { x, y, w: COL_W, h, cx: x + COL_W / 2, cy: y + h / 2 };
  }

  function scrollNodeIntoView(nodeId) {
    const scrollBox = document.querySelector('.graph-scroll');
    const node = NODE_MAP.get(nodeId);
    if (!scrollBox || !node) return;
    const layout = getLayout(getVisiblePillars());
    const p = nodePosInLayout(node, layout);
    if (!p) return;
    scrollBox.scrollTo({ left: Math.max(0, p.cx - scrollBox.clientWidth / 2), behavior: 'smooth' });
  }

  function syncHash() {
    try {
      let hash = `#mode=${state.mode}`;
      if (state.mode === 'atlas') {
        hash += `&node=${state.selectedId}`;
        if (state.selectedServiceId && (SERVICES_BY_NODE.get(state.selectedId) || []).some(s => s.id === state.selectedServiceId)) {
          hash += `&svc=${state.selectedServiceId}`;
        }
      } else if (state.mode === 'story') {
        hash += `&story=${state.storyId}&step=${state.storyStep}`;
      } else if (state.mode === 'quiz') {
        hash += `&q=${state.quizIdx}`;
      }
      if (window.location.hash !== hash) history.replaceState(null, '', hash);
    } catch { /* ignore */ }
  }

  function readHash() {
    try {
      const raw = (window.location.hash || '').replace(/^#/, '');
      if (!raw) return;
      const params = new URLSearchParams(raw);
      const m = params.get('mode');
      if (['atlas', 'start', 'story', 'quiz', 'catalog', 'studio'].includes(m)) state.mode = m;
      const node = params.get('node');
      if (node && NODE_MAP.has(node)) state.selectedId = node;
      const svc = params.get('svc');
      if (svc && DATA.services.some(s => s.id === svc)) state.selectedServiceId = svc;
      const story = params.get('story');
      if (story && DATA.stories.some(s => s.id === story)) state.storyId = story;
      const step = Number(params.get('step'));
      if (!Number.isNaN(step) && step >= 0) state.storyStep = step;
      const q = Number(params.get('q'));
      if (!Number.isNaN(q) && q >= 0 && q < DATA.quizzes.length) state.quizIdx = q;
    } catch { /* ignore */ }
  }

  function showToast(msg) {
    state.toastMsg = msg;
    const t = document.getElementById('toast-el');
    if (t) t.textContent = msg;
    setTimeout(() => {
      if (state.toastMsg === msg) {
        state.toastMsg = '';
        const t2 = document.getElementById('toast-el');
        if (t2) t2.textContent = '';
      }
    }, 2600);
  }

  function selectNode(nodeId, serviceId = null, shouldScroll = true) {
    const node = NODE_MAP.get(nodeId);
    if (!node) return;
    state.mode = 'atlas';
    state.selectedId = nodeId;
    state.demoIdx = 0;
    if (node.row >= 2 && state.hideCloud) state.hideCloud = false;
    if (!getVisiblePillars().some(p => p.id === node.thread)) state.trackId = 'all';
    const svcs = SERVICES_BY_NODE.get(nodeId) || [];
    if (svcs.length) {
      state.selectedServiceId = (serviceId && svcs.some(s => s.id === serviceId)) ? serviceId : svcs[0].id;
    }
    render();
    if (shouldScroll) setTimeout(() => scrollNodeIntoView(nodeId), 20);
  }

  function applyTrack(trackId) {
    state.trackId = trackId;
    state.customBlueprintHighlight = null;
    const track = TRACK_MAP.get(trackId);
    if (!track) return;
    state.hideCloud = Boolean(track.hideCloudByDefault);
    state.threadId = 'all';
    if (track.highlightNodes && track.highlightNodes.length) {
      const firstId = track.highlightNodes[0];
      if (NODE_MAP.has(firstId)) state.selectedId = firstId;
    }
    render();
    setTimeout(() => scrollNodeIntoView(state.selectedId), 25);
  }

  function toggleProgress(nodeId, status) {
    if (state.progress[nodeId] === status) delete state.progress[nodeId];
    else state.progress[nodeId] = status;
    saveJson(PROGRESS_KEY, state.progress);
    render();
  }

  // Global click delegation for inline glossary terms!
  document.addEventListener('click', (e) => {
    const termBtn = e.target.closest('[data-inline-term]');
    if (!termBtn) return;
    const raw = termBtn.dataset.inlineTerm.toLowerCase();
    const hit = BUZZ_MAP.get(raw) || DATA.buzzwords.find(b => b.term.toLowerCase().includes(raw));
    if (hit) {
      state.activeBuzzword = hit;
      renderBuzzwordBanner();
      document.getElementById('buzzword-banner')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  // ===== FIRST-VISIT CALM WELCOME STRIP =====
  function renderWelcome() {
    const slot = document.getElementById('welcome-slot');
    if (!slot) return;
    if (!state.showWelcome) { slot.innerHTML = ''; return; }
    slot.innerHTML = `
      <div class="welcome-card">
        <div class="welcome-top">
          <strong style="font-size:12.5px;">Where are you starting today? Pick a path (zero login required):</strong>
          <button class="close-mini" id="dismiss-welcome" title="Hide starter guide">&times;</button>
        </div>
        <div class="welcome-doors">
          <button class="door-btn" id="door-beginner">
            <span class="door-title">🌱 Never coded before</span>
            <span class="door-sub">Day-0 primer + calm 2-row basics (hides cloud jargon)</span>
          </button>
          <button class="door-btn" id="door-idea">
            <span class="door-title">✨ Blueprint my own idea</span>
            <span class="door-sub">Pick features → get your custom stack & AGENTS.md</span>
          </button>
          <button class="door-btn" id="door-story">
            <span class="door-title">🗺️ See how real apps work</span>
            <span class="door-sub">Trace "Tap Like", AI prompts, or Localhost → Live URL</span>
          </button>
        </div>
      </div>
    `;

    const dismiss = () => {
      state.showWelcome = false;
      saveJson(WELCOME_KEY, true);
      renderWelcome();
    };
    document.getElementById('dismiss-welcome')?.addEventListener('click', dismiss);
    document.getElementById('door-beginner')?.addEventListener('click', () => {
      dismiss();
      state.lang = 'analogy';
      state.trackId = 'beginner';
      state.hideCloud = true;
      state.mode = 'start';
      state.startSub = 'day0';
      render();
    });
    document.getElementById('door-idea')?.addEventListener('click', () => {
      dismiss();
      state.mode = 'start';
      state.startSub = 'blueprint';
      render();
    });
    document.getElementById('door-story')?.addEventListener('click', () => {
      dismiss();
      state.mode = 'story';
      state.storyId = 'localhost-to-live';
      state.storyStep = 0;
      render();
    });
  }

  // ===== TOP NAV =====
  function renderNav() {
    const gotCount = Object.values(state.progress).filter(v => v === 'got').length;
    const totalNodes = DATA.nodes.length;
    const pct = Math.round((gotCount / totalNodes) * 100);

    const nav = document.getElementById('nav-bar');
    nav.innerHTML = `
      <div class="mode-tabs" role="tablist">
        <button class="mode-tab ${state.mode === 'atlas' ? 'active' : ''}" data-mode="atlas">Map <span class="mode-count">${PILLARS.length}</span></button>
        <button class="mode-tab ${state.mode === 'start' ? 'active' : ''}" data-mode="start">Start Tonight</button>
        <button class="mode-tab ${state.mode === 'story' ? 'active' : ''}" data-mode="story">Stories <span class="mode-count">${DATA.stories.length}</span></button>
        <button class="mode-tab ${state.mode === 'quiz' ? 'active' : ''}" data-mode="quiz">Practice</button>
        <button class="mode-tab ${state.mode === 'catalog' ? 'active' : ''}" data-mode="catalog">Directory</button>
        <button class="mode-tab ${state.mode === 'studio' ? 'active' : ''}" data-mode="studio">+ Add</button>
      </div>
      <div class="nav-right">
        <div class="lens-toggle" title="Switch between everyday analogies and technical phrasing">
          <button class="${state.lang === 'analogy' ? 'active' : ''}" data-lang="analogy">Analogy</button>
          <button class="${state.lang === 'tech' ? 'active' : ''}" data-lang="tech">Technical</button>
        </div>
        <button class="progress-pill" id="open-mastery-pill" style="cursor:pointer;" title="View Mastery Summary & Export Report">
          <span>${gotCount}/${totalNodes}</span>
          <span class="progress-bar"><span class="progress-fill" style="width:${pct}%"></span></span>
        </button>
      </div>
    `;

    nav.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => { state.mode = btn.dataset.mode; render(); }));
    nav.querySelectorAll('[data-lang]').forEach(btn => btn.addEventListener('click', () => { state.lang = btn.dataset.lang; render(); }));
    document.getElementById('open-mastery-pill')?.addEventListener('click', () => { state.mode = 'quiz'; state.quizSub = 'mastery'; render(); });
  }

  // ===== SUB-TOOLBAR =====
  function renderSubBar() {
    const bar = document.getElementById('sub-bar');
    let leftHtml = '';

    if (state.mode === 'atlas') {
      const visiblePillars = getVisiblePillars();
      leftHtml = `
        <div class="pill-group">
          <select id="track-select" class="track-select" aria-label="Starting learning track">
            ${DATA.tracks.map(tr => `<option value="${tr.id}" ${tr.id === state.trackId ? 'selected' : ''}>Track: ${esc(tr.label)}</option>`).join('')}
          </select>
          <button class="pill ${state.hideCloud ? 'active' : ''}" id="toggle-cloud-btn">
            ${state.hideCloud ? '☁ Show Cloud (Rows 3–4)' : '🌱 Beginner Calm (Rows 1–2)'}
          </button>
          ${state.customBlueprintHighlight ? `<button class="pill active" id="clear-bp-btn">My Blueprint (${state.customBlueprintHighlight.length}) &times;</button>` : ''}
          <button class="pill ${state.threadId === 'all' ? 'active' : ''}" data-thread="all">All</button>
          ${visiblePillars.map(t => `
            <button class="pill ${state.threadId === t.id ? 'active' : ''}" data-thread="${t.id}">
              <span class="dot" style="background:${t.color}"></span>${esc(t.name)}
            </button>
          `).join('')}
        </div>
      `;
    } else if (state.mode === 'start') {
      leftHtml = `
        <div class="pill-group">
          <button class="pill ${state.startSub === 'day0' ? 'active' : ''}" data-ssub="day0">🌱 Day 0 Primer</button>
          <button class="pill ${state.startSub === 'blueprint' ? 'active' : ''}" data-ssub="blueprint">✨ Blueprint My Idea + AGENTS.md</button>
          <button class="pill ${state.startSub === 'triage' ? 'active' : ''}" data-ssub="triage">🚑 My AI App Just Broke</button>
        </div>
      `;
    } else if (state.mode === 'story') {
      leftHtml = `
        <div class="pill-group">
          ${DATA.stories.map(st => `<button class="pill ${state.storyId === st.id ? 'active' : ''}" data-story="${st.id}">${esc(st.title)}</button>`).join('')}
        </div>
      `;
    } else if (state.mode === 'catalog') {
      leftHtml = `
        <div class="pill-group">
          <button class="pill ${state.catalogSub === 'services' ? 'active' : ''}" data-csub="services">All Services (${DATA.services.length})</button>
          <button class="pill ${state.catalogSub === 'compare' ? 'active' : ''}" data-csub="compare">Compare Tie-Breakers (${DATA.tieBreakers.length})</button>
          <button class="pill ${state.catalogSub === 'glossary' ? 'active' : ''}" data-csub="glossary">Buzzword Glossary (${DATA.buzzwords.length})</button>
        </div>
      `;
    } else if (state.mode === 'quiz') {
      leftHtml = `
        <div class="pill-group">
          <button class="pill ${state.quizSub === 'quiz' ? 'active' : ''}" data-qsub="quiz">Scenario Quiz (${DATA.quizzes.length})</button>
          <button class="pill ${state.quizSub === 'challenge' ? 'active' : ''}" data-qsub="challenge">Stack Critique (${DATA.stackChallenges.length})</button>
          <button class="pill ${state.quizSub === 'mastery' ? 'active' : ''}" data-qsub="mastery">My Mastery Report</button>
        </div>
      `;
    } else if (state.mode === 'studio') {
      leftHtml = `
        <div class="pill-group">
          <button class="pill ${state.studioTab === 'service' ? 'active' : ''}" data-stab="service">+ Service / Tool</button>
          <button class="pill ${state.studioTab === 'pillar' ? 'active' : ''}" data-stab="pillar">+ New Tech Pillar</button>
          <button class="pill ${state.studioTab === 'buzzword' ? 'active' : ''}" data-stab="buzzword">+ Buzzword</button>
          <button class="pill ${state.studioTab === 'io' ? 'active' : ''}" data-stab="io">Export / Import JSON</button>
        </div>
      `;
    }

    bar.innerHTML = `
      ${leftHtml}
      <div class="search-wrap">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input id="global-search" class="search-input" type="text" placeholder="Search concept, service, or buzzword..." autocomplete="off" value="${state.mode === 'catalog' ? esc(state.catalogQuery) : ''}" />
        <div id="search-results" class="search-results"></div>
      </div>
    `;

    bar.querySelectorAll('[data-thread]').forEach(btn => btn.addEventListener('click', () => {
      state.threadId = btn.dataset.thread;
      let focusId = state.selectedId;
      if (state.threadId !== 'all') {
        const first = DATA.nodes.find(n => n.thread === state.threadId && n.row === 0) || DATA.nodes.find(n => n.thread === state.threadId);
        if (first) { state.selectedId = first.id; focusId = first.id; }
      }
      render();
      setTimeout(() => scrollNodeIntoView(focusId), 20);
    }));
    document.getElementById('track-select')?.addEventListener('change', (e) => applyTrack(e.target.value));
    document.getElementById('clear-bp-btn')?.addEventListener('click', () => { state.customBlueprintHighlight = null; render(); });
    document.getElementById('toggle-cloud-btn')?.addEventListener('click', () => {
      state.hideCloud = !state.hideCloud;
      if (state.hideCloud && (NODE_MAP.get(state.selectedId)?.row || 0) >= 2) {
        const basic = DATA.nodes.find(n => n.thread === NODE_MAP.get(state.selectedId).thread && n.row === 0);
        if (basic) state.selectedId = basic.id;
      }
      render();
    });
    bar.querySelectorAll('[data-ssub]').forEach(btn => btn.addEventListener('click', () => { state.startSub = btn.dataset.ssub; renderSubBar(); renderMain(); }));
    bar.querySelectorAll('[data-story]').forEach(btn => btn.addEventListener('click', () => {
      state.storyId = btn.dataset.story; state.storyStep = 0; render();
      const st = DATA.stories.find(s => s.id === state.storyId);
      if (st?.steps[0]) setTimeout(() => scrollNodeIntoView(st.steps[0].nodeId), 20);
    }));
    bar.querySelectorAll('[data-csub]').forEach(btn => btn.addEventListener('click', () => { state.catalogSub = btn.dataset.csub; renderSubBar(); renderMain(); }));
    bar.querySelectorAll('[data-qsub]').forEach(btn => btn.addEventListener('click', () => { state.quizSub = btn.dataset.qsub; renderSubBar(); renderMain(); }));
    bar.querySelectorAll('[data-stab]').forEach(btn => btn.addEventListener('click', () => { state.studioTab = btn.dataset.stab; renderSubBar(); renderMain(); }));

    wireSearch();
  }

  function wireSearch() {
    const input = document.getElementById('global-search');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    const entries = [];
    DATA.buzzwords.forEach(b => {
      const node = NODE_MAP.get(b.nodeId) || DATA.nodes[0];
      entries.push({ kind: 'Buzzword', label: b.term, sub: b.meaning, color: THREAD_MAP.get(node.thread)?.color || 'var(--primary)', buzzword: b, nodeId: node.id, hay: `${b.term} ${b.meaning}`.toLowerCase() });
    });
    DATA.nodes.forEach(n => {
      entries.push({ kind: DATA.altitudes[n.row].label, label: n.title, sub: n.sub, color: THREAD_MAP.get(n.thread)?.color || 'var(--primary)', nodeId: n.id, hay: `${n.title} ${n.analogyTitle || ''} ${n.sub} ${n.summary}`.toLowerCase() });
    });
    DATA.services.forEach(s => {
      entries.push({ kind: s.category, label: s.name, sub: s.tag, color: THREAD_MAP.get(s.thread)?.color || 'var(--primary)', nodeId: s.nodeId, serviceId: s.id, hay: `${s.name} ${s.category} ${s.tag} ${s.summary} ${s.analogy || ''}`.toLowerCase() });
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (state.mode === 'catalog') { state.catalogQuery = input.value; renderMain(); }
      if (!q) { results.classList.remove('open'); return; }
      const hits = entries.filter(e => e.hay.includes(q)).slice(0, 10);
      if (!hits.length) {
        results.innerHTML = `<div class="search-item" style="cursor:default;color:var(--muted-foreground,#888);">No match for "${esc(q)}" — add it via "+ Add"!</div>`;
        results.classList.add('open');
        return;
      }
      results.innerHTML = hits.map((h, idx) => `
        <button class="search-item" data-hit="${idx}">
          <span class="search-item-top">
            <span style="display:flex;align-items:center;gap:6px;font-weight:600;"><span class="dot" style="background:${h.color}"></span>${esc(h.label)}</span>
            <span style="font-size:10px;color:var(--muted-foreground,#888);">${esc(h.kind)}</span>
          </span>
          <span class="search-item-sub">${esc(h.sub.length > 90 ? h.sub.slice(0, 88) + '…' : h.sub)}</span>
        </button>
      `).join('');
      results.classList.add('open');

      results.querySelectorAll('[data-hit]').forEach(btn => btn.addEventListener('click', () => {
        const hit = hits[Number(btn.dataset.hit)];
        state.threadId = 'all'; state.trackId = 'all'; state.hideCloud = false;
        state.activeBuzzword = hit.buzzword || null;
        selectNode(hit.nodeId, hit.serviceId || null, true);
        input.value = '';
        results.classList.remove('open');
      }));
    });

    document.addEventListener('click', (e) => { if (!e.target.closest('.search-wrap')) results.classList.remove('open'); });
  }

  function renderBuzzwordBanner() {
    const elBanner = document.getElementById('buzzword-banner');
    if (!state.activeBuzzword) { elBanner.classList.remove('open'); elBanner.innerHTML = ''; return; }
    const b = state.activeBuzzword;
    const targetNode = NODE_MAP.get(b.nodeId);
    elBanner.classList.add('open');
    elBanner.innerHTML = `
      <div><strong>${esc(b.term)}:</strong> ${esc(b.meaning)} ${targetNode ? `<button class="btn" style="padding:2px 7px;font-size:10.5px;margin-left:6px;" id="buzz-jump-btn">See ${esc(targetNode.title)} →</button>` : ''}</div>
      <button class="close-mini" id="close-buzz" aria-label="Dismiss">&times;</button>
    `;
    document.getElementById('buzz-jump-btn')?.addEventListener('click', () => selectNode(b.nodeId, null, true));
    document.getElementById('close-buzz')?.addEventListener('click', () => { state.activeBuzzword = null; renderBuzzwordBanner(); });
  }

  // Shared futuristic HUD telemetry frame + subtle holo grid for all Constellation zoom levels
  function renderHoloHud(svg, W, H, levelTag, focusText, bottomHint) {
    const hudG = el('g', { 'pointer-events': 'none' }, svg);

    // Subtle precision crosshairs & corner micro-ticks
    el('line', { x1: 14, y1: 30, x2: 112, y2: 30, stroke: 'var(--primary, #6366f1)', 'stroke-opacity': 0.25, 'stroke-width': 1 }, hudG);
    el('line', { x1: W - 14, y1: 30, x2: W - 120, y2: 30, stroke: 'var(--primary, #6366f1)', 'stroke-opacity': 0.25, 'stroke-width': 1 }, hudG);

    const tl = el('text', { x: 16, y: 22, class: 'hud-mono' }, hudG);
    tl.textContent = `GROUNDWORK // ${levelTag}`;

    const tr = el('text', { x: W - 16, y: 22, 'text-anchor': 'end', class: 'hud-mono' }, hudG);
    tr.textContent = focusText;

    const bl = el('text', { x: 16, y: H - 10, class: 'hud-mono', opacity: 0.72 }, hudG);
    bl.textContent = bottomHint;

    const br = el('text', { x: W - 26, y: H - 10, 'text-anchor': 'end', class: 'hud-mono', opacity: 0.8 }, hudG);
    br.textContent = `${DATA.services.length} MODULES LIVE`;
    const beacon = el('circle', { cx: W - 16, cy: H - 13, r: 3, class: 'hud-beacon' }, hudG);
    beacon.style.fill = 'var(--success, #22c55e)';
  }

  // Spinning target-lock reticle around the selected orb!
  function addTargetReticle(parent, x, y, r, color) {
    const g = el('g', {}, parent);
    const ring = el('circle', {
      cx: x, cy: y, r: r + 6.5,
      fill: 'none', 'stroke-width': 1.4, 'stroke-dasharray': '6 4', 'stroke-opacity': 0.85
    }, g);
    ring.style.stroke = color;
    el('animateTransform', {
      attributeName: 'transform', type: 'rotate',
      from: `0 ${x} ${y}`, to: `360 ${x} ${y}`,
      dur: '10s', repeatCount: 'indefinite'
    }, ring);
  }

  // ===== CONSTELLATION GRAPHIC VIEW (Futuristic Orbital HUD) =====
  function renderConstellationSvg(svg) {
    const visiblePillars = getVisiblePillars();
    const maxRows = getVisibleRows();
    const W = 700, H = 468;
    const cx = 350, cy = 236;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.width = '100%';
    svg.style.minWidth = '560px';
    svg.style.height = '468px';
    svg.innerHTML = '';

    const defs = el('defs', {}, svg);
    const glowF = el('filter', { id: 'orb-glow', x: '-70%', y: '-70%', width: '240%', height: '240%' }, defs);
    el('feGaussianBlur', { stdDeviation: '3.6', result: 'blur' }, glowF);
    const merge = el('feMerge', {}, glowF);
    el('feMergeNode', { in: 'blur' }, merge);
    el('feMergeNode', { in: 'SourceGraphic' }, merge);

    const coreGrad = el('radialGradient', { id: 'core-aura', cx: '50%', cy: '50%', r: '50%' }, defs);
    const s1 = el('stop', { offset: '0%', 'stop-opacity': '0.34' }, coreGrad);
    s1.style.stopColor = 'var(--primary, #6366f1)';
    const s1b = el('stop', { offset: '55%', 'stop-opacity': '0.1' }, coreGrad);
    s1b.style.stopColor = 'var(--chart-6, #2dd4bf)';
    const s2 = el('stop', { offset: '100%', 'stop-opacity': '0' }, coreGrad);
    s2.style.stopColor = 'var(--primary, #6366f1)';

    const scanGrad = el('linearGradient', { id: 'radar-sweep', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
    const sc1 = el('stop', { offset: '0%', 'stop-opacity': '0.16' }, scanGrad);
    sc1.style.stopColor = 'var(--primary, #6366f1)';
    const sc2 = el('stop', { offset: '100%', 'stop-opacity': '0' }, scanGrad);
    sc2.style.stopColor = 'var(--chart-6, #2dd4bf)';

    const bgG = el('g', {}, svg);
    const edgesG = el('g', {}, svg);
    const animG = el('g', {}, svg);
    const nodesG = el('g', {}, svg);
    const labelsG = el('g', {}, svg);

    // Subtle deep-space starfield + fine coordinate crosshairs
    el('line', { x1: cx, y1: 34, x2: cx, y2: H - 24, stroke: 'var(--border, rgba(128,128,128,0.14))', 'stroke-width': 0.75, 'stroke-dasharray': '2 6' }, bgG);
    el('line', { x1: 24, y1: cy, x2: W - 24, y2: cy, stroke: 'var(--border, rgba(128,128,128,0.14))', 'stroke-width': 0.75, 'stroke-dasharray': '2 6' }, bgG);

    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 + 43) % 676) + 12;
      const sy = ((i * 131 + 37) % 416) + 28;
      if (Math.hypot((sx - cx) / 1.3, sy - cy) < 44) continue;
      el('circle', {
        cx: sx, cy: sy, r: (i % 4 === 0 ? 1.35 : 0.75),
        fill: i % 5 === 0 ? 'var(--primary, #6366f1)' : 'var(--muted-foreground, #9ca3af)',
        opacity: (0.14 + (i % 4) * 0.06).toFixed(2)
      }, bgG);
    }

    // Center ambient plasma halo
    el('circle', { cx, cy, r: 108, fill: 'url(#core-aura)' }, bgG);

    // Rotating translucent radar scan beam
    const sweepG = el('g', { opacity: '0.55' }, bgG);
    el('path', {
      d: `M ${cx} ${cy} L ${cx + 225} ${cy - 45} A 232 174 0 0 1 ${cx + 195} ${cy + 78} Z`,
      fill: 'url(#radar-sweep)'
    }, sweepG);
    el('animateTransform', {
      attributeName: 'transform', type: 'rotate',
      from: `0 ${cx} ${cy}`, to: `360 ${cx} ${cy}`,
      dur: '18s', repeatCount: 'indefinite'
    }, sweepG);

    // Outer tactical degree ticks (36 precision ticks around orbital perimeter)
    const tickRx = 248, tickRy = 186;
    for (let i = 0; i < 36; i++) {
      const a = (i * 10 * Math.PI) / 180;
      const len = i % 3 === 0 ? 6 : 3;
      const x1 = cx + Math.cos(a) * tickRx;
      const y1 = cy + Math.sin(a) * tickRy;
      const x2 = cx + Math.cos(a) * (tickRx + len);
      const y2 = cy + Math.sin(a) * (tickRy + len * 0.8);
      el('line', {
        x1, y1, x2, y2,
        stroke: 'var(--primary, #6366f1)',
        'stroke-opacity': i % 3 === 0 ? 0.36 : 0.16,
        'stroke-width': i % 3 === 0 ? 1.2 : 0.8
      }, bgG);
    }

    // Counter-rotating dashed holographic scanner rings
    const outerScan = el('ellipse', {
      cx, cy, rx: 244, ry: 183, fill: 'none',
      stroke: 'var(--primary, #6366f1)', 'stroke-opacity': 0.22,
      'stroke-width': 1, 'stroke-dasharray': '14 8 3 8'
    }, bgG);
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${cx} ${cy}`, to: `360 ${cx} ${cy}`, dur: '120s', repeatCount: 'indefinite' }, outerScan);

    const innerScan = el('circle', {
      cx, cy, r: 44, fill: 'none',
      stroke: 'var(--chart-6, #2dd4bf)', 'stroke-opacity': 0.34,
      'stroke-width': 1, 'stroke-dasharray': '4 6'
    }, bgG);
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `360 ${cx} ${cy}`, to: `0 ${cx} ${cy}`, dur: '42s', repeatCount: 'indefinite' }, innerScan);

    const ringSpec = maxRows === 2
      ? [
          { rx: 112, ry: 84, label: 'ALT-01 · BASICS' },
          { rx: 204, ry: 152, label: 'ALT-02 · APP' }
        ]
      : [
          { rx: 72, ry: 54, label: 'ALT-01 · BASICS' },
          { rx: 126, ry: 95, label: 'ALT-02 · APP' },
          { rx: 180, ry: 136, label: 'ALT-03 · SYSTEMS' },
          { rx: 232, ry: 174, label: 'ALT-04 · SERVICES' }
        ];

    const rimRx = maxRows === 2 ? 270 : 288;
    const rimRy = maxRows === 2 ? 196 : 208;

    ringSpec.forEach((ring, idx) => {
      el('ellipse', {
        cx, cy, rx: ring.rx, ry: ring.ry,
        fill: 'none',
        stroke: 'var(--border, rgba(128,128,128,0.26))',
        'stroke-width': idx === 0 ? 1.2 : 0.95,
        'stroke-dasharray': idx % 2 === 1 ? '3 5' : 'none',
        opacity: 0.78
      }, bgG);

      const rl = el('text', { x: cx, y: cy - ring.ry - 4, 'text-anchor': 'middle', class: 'const-ring-lbl' }, bgG);
      rl.textContent = ring.label;
    });

    const nPillars = visiblePillars.length;
    const stepDeg = 360 / nPillars;
    const startDeg = -90 + stepDeg / 2;
    const pillarAngle = new Map();
    visiblePillars.forEach((p, i) => pillarAngle.set(p.id, ((startDeg + i * stepDeg) * Math.PI) / 180));

    function orbPos(node) {
      const ang = pillarAngle.get(node.thread);
      const ring = ringSpec[node.row];
      if (ang === undefined || !ring) return null;
      return { x: cx + Math.cos(ang) * ring.rx, y: cy + Math.sin(ang) * ring.ry, ang };
    }

    const isStory = state.mode === 'story';
    const story = isStory ? (DATA.stories.find(s => s.id === state.storyId) || DATA.stories[0]) : null;
    const storyNodeIds = story ? story.steps.map(s => s.nodeId) : [];
    const activeStoryStep = story ? (story.steps[state.storyStep] || story.steps[0]) : null;
    const track = TRACK_MAP.get(state.trackId);
    const highlightSet = state.customBlueprintHighlight || (track && track.highlightNodes) || null;
    const focusNode = isStory ? NODE_MAP.get(activeStoryStep.nodeId) : NODE_MAP.get(state.hoveredId || state.selectedId);
    const activeThreadId = focusNode ? focusNode.thread : null;

    // Glowing sector highlight for active pillar
    if (!isStory && activeThreadId && pillarAngle.has(activeThreadId)) {
      const a = pillarAngle.get(activeThreadId);
      const half = (stepDeg * Math.PI) / 360;
      const x1 = cx + Math.cos(a - half) * (rimRx - 16);
      const y1 = cy + Math.sin(a - half) * (rimRy - 14);
      const x2 = cx + Math.cos(a + half) * (rimRx - 16);
      const y2 = cy + Math.sin(a + half) * (rimRy - 14);
      const wedge = el('path', {
        d: `M ${cx} ${cy} L ${x1} ${y1} A ${rimRx - 16} ${rimRy - 14} 0 0 1 ${x2} ${y2} Z`,
        opacity: '0.095'
      }, bgG);
      wedge.style.fill = THREAD_MAP.get(activeThreadId)?.color || 'var(--primary)';
    }

    // Radial pillar conduits + dual staggered plasma pulses
    visiblePillars.forEach(p => {
      const ang = pillarAngle.get(p.id);
      const outer = ringSpec[ringSpec.length - 1];
      const ex = cx + Math.cos(ang) * outer.rx;
      const ey = cy + Math.sin(ang) * outer.ry;
      const isLit = !isStory && (state.threadId === p.id || activeThreadId === p.id);
      const dimmed = !isStory && state.threadId !== 'all' && state.threadId !== p.id;
      const rayId = `ray-${p.id}`;

      const ray = el('path', {
        id: rayId,
        d: `M ${cx} ${cy} L ${ex} ${ey}`,
        fill: 'none',
        'stroke-width': isLit ? 2.4 : 1.1,
        'stroke-opacity': isStory ? 0.14 : (isLit ? 0.92 : (dimmed ? 0.08 : 0.28)),
        filter: isLit ? 'url(#orb-glow)' : ''
      }, edgesG);
      ray.style.stroke = isLit ? p.color : 'var(--border, rgba(128,128,128,0.4))';

      if (isLit) {
        [0, 1.35].forEach(delay => {
          const pulse = el('circle', { r: 2.9, filter: 'url(#orb-glow)' }, animG);
          pulse.style.fill = p.color;
          const m = el('animateMotion', { dur: '2.7s', begin: `${delay}s`, repeatCount: 'indefinite' }, pulse);
          el('mpath', { href: `#${rayId}` }, m);
        });
      }

      const lx = cx + Math.cos(ang) * rimRx;
      const ly = cy + Math.sin(ang) * rimRy;
      const cosA = Math.cos(ang);
      const anchor = cosA > 0.28 ? 'start' : (cosA < -0.28 ? 'end' : 'middle');
      const offsetX = cosA > 0.28 ? -18 : (cosA < -0.28 ? 18 : 0);

      const pl = el('text', {
        x: lx + offsetX,
        y: Math.max(42, Math.min(H - 22, ly + 4)),
        'text-anchor': anchor,
        class: 'const-pillar-lbl',
        opacity: isStory ? 0.55 : (dimmed ? 0.28 : (isLit ? 1 : 0.86)),
        filter: isLit ? 'url(#orb-glow)' : ''
      }, labelsG);
      pl.style.fill = p.color;
      pl.textContent = p.name;
      pl.addEventListener('click', () => {
        const first = DATA.nodes.find(n => n.thread === p.id && n.row === 0);
        if (first) { state.zoomLevel = 'pillar'; selectNode(first.id, null, false); }
      });
    });

    // Cross-pillar plasma synergy arcs
    let synIdx = 0;
    DATA.edges.forEach(([aId, bId]) => {
      const a = NODE_MAP.get(aId), b = NODE_MAP.get(bId);
      if (!a || !b || a.thread === b.thread || a.row >= maxRows || b.row >= maxRows) return;
      const pa = orbPos(a), pb = orbPos(b);
      if (!pa || !pb) return;
      const mx = (pa.x + pb.x) * 0.42 + cx * 0.16;
      const my = (pa.y + pb.y) * 0.42 + cy * 0.16;
      const touchesFocus = !isStory && focusNode && (a.id === focusNode.id || b.id === focusNode.id);
      const sArcId = `syn-arc-${synIdx++}`;

      const arc = el('path', {
        id: sArcId,
        d: `M ${pa.x} ${pa.y} Q ${mx} ${my} ${pb.x} ${pb.y}`,
        fill: 'none',
        'stroke-width': touchesFocus ? 2 : 0.9,
        'stroke-dasharray': touchesFocus ? '4 3' : '2 4',
        'stroke-opacity': isStory ? 0.06 : (touchesFocus ? 0.88 : 0.16),
        filter: touchesFocus ? 'url(#orb-glow)' : ''
      }, edgesG);
      const focusColor = touchesFocus ? (THREAD_MAP.get(focusNode.thread)?.color || 'var(--primary)') : 'var(--muted-foreground, #888)';
      arc.style.stroke = focusColor;

      if (touchesFocus) {
        const sp = el('circle', { r: 2.3, filter: 'url(#orb-glow)' }, animG);
        sp.style.fill = focusColor;
        const sm = el('animateMotion', { dur: '2.2s', repeatCount: 'indefinite' }, sp);
        el('mpath', { href: `#${sArcId}` }, sm);
      }
    });

    // Story Mode glowing flight arcs
    if (isStory && story) {
      for (let i = 0; i < story.steps.length - 1; i++) {
        const n1 = NODE_MAP.get(story.steps[i].nodeId), n2 = NODE_MAP.get(story.steps[i + 1].nodeId);
        if (!n1 || !n2) continue;
        const p1 = orbPos(n1), p2 = orbPos(n2);
        if (!p1 || !p2) continue;
        const mx = (p1.x + p2.x) * 0.5 + (cy - (p1.y + p2.y) / 2) * 0.18;
        const my = (p1.y + p2.y) * 0.5 + ((p1.x + p2.x) / 2 - cx) * 0.18;
        const passed = i < state.storyStep;
        const currentEdge = i === state.storyStep - 1;
        const spId = `story-arc-${i}`;

        const path = el('path', {
          id: spId,
          d: `M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`,
          fill: 'none',
          'stroke-width': currentEdge ? 3 : (passed ? 2.1 : 1.4),
          'stroke-dasharray': passed ? 'none' : '5 4',
          'stroke-opacity': passed ? 0.96 : 0.35,
          filter: currentEdge ? 'url(#orb-glow)' : ''
        }, edgesG);
        path.style.stroke = 'var(--primary, #6366f1)';

        if (currentEdge || (state.storyStep === 0 && i === 0)) {
          const pulse = el('circle', { r: 3.4, filter: 'url(#orb-glow)' }, animG);
          pulse.style.fill = 'var(--primary, #6366f1)';
          const m = el('animateMotion', { dur: '1.7s', repeatCount: 'indefinite' }, pulse);
          el('mpath', { href: `#${spId}` }, m);
        }
      }
    }

    // Center Holographic Reactor Core ("Your Idea")
    const coreG = el('g', { style: 'cursor:pointer;' }, nodesG);
    const pulseC = el('circle', { cx, cy, r: 35, fill: 'none', 'stroke-width': 1.5, class: 'core-pulse' }, coreG);
    pulseC.style.stroke = 'var(--primary, #6366f1)';
    el('circle', {
      cx, cy, r: 28,
      fill: 'var(--card, #13161f)',
      stroke: 'var(--primary, #6366f1)',
      'stroke-width': 2.2,
      filter: 'url(#orb-glow)'
    }, coreG);
    el('circle', {
      cx, cy, r: 23, fill: 'none',
      stroke: 'var(--chart-6, #2dd4bf)', 'stroke-opacity': 0.45,
      'stroke-width': 0.9, 'stroke-dasharray': '3 3'
    }, coreG);
    const ct1 = el('text', { x: cx, y: cy - 2, 'text-anchor': 'middle', class: 'node-title', 'font-size': 10.6 }, coreG);
    ct1.textContent = 'Your Idea';
    const ct2 = el('text', { x: cx, y: cy + 10, 'text-anchor': 'middle', class: 'node-sub', 'font-size': 8.2 }, coreG);
    ct2.textContent = maxRows === 2 ? 'Calm mode' : `${DATA.services.length} modules`;
    coreG.addEventListener('click', () => { state.mode = 'start'; state.startSub = 'blueprint'; render(); });

    // Glowing Star Nodes + Rotating Service Satellites
    const orbRadii = [7.5, 9, 10.5, 12.2];
    const pillLabelsToDraw = [];

    DATA.nodes.forEach(n => {
      if (n.row >= maxRows) return;
      const pos = orbPos(n);
      if (!pos) return;
      const tColor = THREAD_MAP.get(n.thread)?.color || 'var(--primary)';
      const r = orbRadii[n.row];
      const isSel = isStory ? (activeStoryStep.nodeId === n.id) : (state.selectedId === n.id);
      const isHov = !isStory && state.hoveredId === n.id;

      let dimmed = false;
      if (isStory) dimmed = !storyNodeIds.includes(n.id);
      else {
        const outThread = state.threadId !== 'all' && state.threadId !== n.thread;
        const outHighlight = highlightSet && !highlightSet.includes(n.id);
        dimmed = outThread || outHighlight;
      }

      const inActivePillar = !isStory && activeThreadId === n.thread;
      const g = el('g', { class: `node-g ${dimmed ? 'dim' : ''}` }, nodesG);

      // Orbiting live service moons around Row 4 hubs!
      if (n.row === 3 && !dimmed) {
        const svcs = SERVICES_BY_NODE.get(n.id) || [];
        const satCount = Math.min(svcs.length, 9);
        const satG = el('g', {}, g);
        for (let k = 0; k < satCount; k++) {
          const sa = (k / satCount) * Math.PI * 2 + pos.ang;
          const sx = pos.x + Math.cos(sa) * (r + 6.4);
          const sy = pos.y + Math.sin(sa) * (r + 6.4);
          const sat = el('circle', { cx: sx, cy: sy, r: isSel || inActivePillar ? 2.1 : 1.45, opacity: isSel || inActivePillar ? 0.95 : 0.52 }, satG);
          sat.style.fill = tColor;
        }
        el('animateTransform', {
          attributeName: 'transform', type: 'rotate',
          from: `0 ${pos.x} ${pos.y}`, to: `360 ${pos.x} ${pos.y}`,
          dur: `${16 + (n.thread.length % 5) * 3}s`, repeatCount: 'indefinite'
        }, satG);
      }

      // Spinning tactical reticle on selected orb
      if (isSel) addTargetReticle(g, pos.x, pos.y, r, isStory ? 'var(--primary, #6366f1)' : tColor);
      else if (isHov) {
        const halo = el('circle', { cx: pos.x, cy: pos.y, r: r + 5.5, fill: 'none', 'stroke-width': 1.8, 'stroke-opacity': 0.55, filter: 'url(#orb-glow)' }, g);
        halo.style.stroke = tColor;
      }

      const prog = state.progress[n.id];
      const orb = el('circle', {
        cx: pos.x, cy: pos.y, r,
        fill: isSel ? tColor : 'var(--card, #13161f)',
        'stroke-width': isSel ? 2.2 : (inActivePillar ? 2 : 1.5),
        filter: (isSel || isHov || inActivePillar) ? 'url(#orb-glow)' : ''
      }, g);
      orb.style.stroke = prog === 'got' && !isStory ? 'var(--success, #22c55e)' : tColor;

      if (!isSel) {
        const inner = el('circle', { cx: pos.x, cy: pos.y, r: r * 0.44, opacity: inActivePillar ? 1 : 0.7 }, g);
        inner.style.fill = tColor;
      }

      if (isStory) {
        const sIdx = story.steps.findIndex(st => st.nodeId === n.id);
        if (sIdx !== -1) {
          const num = el('text', { x: pos.x, y: pos.y + 3.5, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 750, fill: isSel ? '#fff' : 'var(--foreground, #f3f4f6)' }, g);
          num.textContent = String(sIdx + 1);
          pillLabelsToDraw.push({ node: n, pos, color: tColor, prominent: isSel });
        }
      } else if (prog === 'got') {
        const ck = el('text', { x: pos.x, y: pos.y + 3.5, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 800, fill: isSel ? '#fff' : 'var(--success, #22c55e)' }, g);
        ck.textContent = '✓';
      }

      if (!isStory && (isSel || isHov || inActivePillar || (state.customBlueprintHighlight && !dimmed))) {
        pillLabelsToDraw.push({ node: n, pos, color: tColor, prominent: isSel || isHov });
      }

      g.addEventListener('click', () => {
        if (isStory) {
          const idx = story.steps.findIndex(st => st.nodeId === n.id);
          if (idx !== -1) { state.storyStep = idx; renderMain(); }
          else selectNode(n.id, null, false);
        } else {
          if (n.row === 3) { state.zoomLevel = 'services'; selectNode(n.id, null, false); }
          else if (state.selectedId === n.id) { state.zoomLevel = 'pillar'; render(); }
          else selectNode(n.id, null, false);
        }
      });
      if (!isStory) {
        g.addEventListener('mouseenter', () => { state.hoveredId = n.id; renderConstellationSvg(svg); });
        g.addEventListener('mouseleave', () => { state.hoveredId = null; renderConstellationSvg(svg); });
      }
    });

    // Frosted Glass HUD Pill Labels
    pillLabelsToDraw.forEach(({ node, pos, color, prominent }) => {
      const label = node.title;
      const w = Math.max(60, label.length * 6.2 + 16);
      const h = 19;
      const rightSide = pos.x >= cx;
      const bx = Math.max(8, Math.min(W - w - 8, rightSide ? pos.x + 16 : pos.x - w - 16));
      const by = Math.max(34, Math.min(H - h - 24, pos.y - h / 2));

      const rect = el('rect', { x: bx, y: by, width: w, height: h, rx: 9.5, class: 'const-label-bg', filter: prominent ? 'url(#orb-glow)' : '' }, labelsG);
      if (prominent) { rect.style.stroke = color; rect.setAttribute('stroke-width', '1.6'); }
      const txt = el('text', {
        x: bx + w / 2, y: by + 13, 'text-anchor': 'middle',
        'font-size': prominent ? 10.2 : 9.5, 'font-weight': prominent ? 700 : 600,
        fill: 'var(--card-foreground, var(--foreground, #f3f4f6))', 'pointer-events': 'none'
      }, labelsG);
      txt.textContent = label;
    });

    const focusLabel = focusNode
      ? `FOCUS // ${focusNode.title.toUpperCase()} · ALT-0${focusNode.row + 1}`
      : 'FOCUS // READY';
    renderHoloHud(svg, W, H, isStory ? 'STORY TRACE' : 'LVL-01 GALAXY', focusLabel, 'CLICK ORB TO INSPECT · CLICK RIM OR ROW-4 TO ZOOM ⊕');
  }

  // ===== ZOOM LEVEL 2: PILLAR NEURAL SPINE + RADIAL SERVICE FAN =====
  function renderPillarZoomSvg(svg) {
    const currNode = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const thread = THREAD_MAP.get(currNode.thread) || PILLARS[0];
    const ladder = DATA.nodes.filter(n => n.thread === thread.id).sort((a, b) => a.row - b.row);
    const svcNode = ladder[3];
    const svcs = svcNode ? (SERVICES_BY_NODE.get(svcNode.id) || []) : [];
    const color = thread.color;

    const W = 700, H = 468;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.width = '100%';
    svg.style.minWidth = '560px';
    svg.style.height = '468px';
    svg.innerHTML = '';

    const defs = el('defs', {}, svg);
    const glowF = el('filter', { id: 'p-glow', x: '-70%', y: '-70%', width: '240%', height: '240%' }, defs);
    el('feGaussianBlur', { stdDeviation: '3.6', result: 'blur' }, glowF);
    const merge = el('feMerge', {}, glowF);
    el('feMergeNode', { in: 'blur' }, merge);
    el('feMergeNode', { in: 'SourceGraphic' }, merge);

    const bgG = el('g', {}, svg);
    const edgesG = el('g', {}, svg);
    const animG = el('g', {}, svg);
    const nodesG = el('g', {}, svg);

    // Subtle futuristic coordinate lines & starfield
    [64, 184, 304, 424].forEach(gx => {
      el('line', { x1: gx, y1: 44, x2: gx, y2: H - 28, stroke: 'var(--border, rgba(128,128,128,0.14))', 'stroke-width': 0.8, 'stroke-dasharray': '2 6' }, bgG);
    });
    for (let i = 0; i < 30; i++) {
      el('circle', {
        cx: ((i * 193 + 31) % 676) + 12, cy: ((i * 137 + 39) % 404) + 34,
        r: i % 3 === 0 ? 1.1 : 0.7, fill: 'var(--muted-foreground, #9ca3af)', opacity: 0.14
      }, bgG);
    }

    const stages = [
      { x: 64, t: 'ALT-01 · BASICS' },
      { x: 184, t: 'ALT-02 · APP' },
      { x: 304, t: 'ALT-03 · SYSTEMS' },
      { x: 424, t: 'ALT-04 · HUB' },
      { x: 590, t: `SERVICES (${svcs.length})` }
    ];
    stages.forEach(s => {
      const lbl = el('text', { x: s.x, y: 44, 'text-anchor': 'middle', class: 'const-ring-lbl' }, bgG);
      lbl.textContent = s.t;
    });

    const spineY = 236;
    const ladderPos = ladder.map((n, i) => ({ node: n, x: 64 + i * 120, y: spineY }));

    // Dual-layer glowing plasma backbone + staggered data packets
    const spineId = 'pillar-spine';
    const spineGlow = el('path', {
      d: `M ${ladderPos[0].x} ${spineY} L ${ladderPos[ladderPos.length - 1].x} ${spineY}`,
      fill: 'none', 'stroke-width': 6, 'stroke-opacity': 0.16
    }, edgesG);
    spineGlow.style.stroke = color;
    const spinePath = el('path', {
      id: spineId,
      d: `M ${ladderPos[0].x} ${spineY} L ${ladderPos[ladderPos.length - 1].x} ${spineY}`,
      fill: 'none', 'stroke-width': 2.6, 'stroke-opacity': 0.92, filter: 'url(#p-glow)'
    }, edgesG);
    spinePath.style.stroke = color;

    [0, 1.25].forEach(delay => {
      const pulse = el('circle', { r: 3.3, filter: 'url(#p-glow)' }, animG);
      pulse.style.fill = color;
      const am = el('animateMotion', { dur: '2.5s', begin: `${delay}s`, repeatCount: 'indefinite' }, pulse);
      el('mpath', { href: `#${spineId}` }, am);
    });

    // Cross-pillar portal links
    const connectedIds = new Set();
    DATA.edges.forEach(([a, b]) => {
      const na = NODE_MAP.get(a), nb = NODE_MAP.get(b);
      if (!na || !nb || na.thread === nb.thread) return;
      if (na.thread === thread.id) connectedIds.add(nb.id);
      if (nb.thread === thread.id) connectedIds.add(na.id);
    });
    const portals = Array.from(connectedIds).map(id => NODE_MAP.get(id)).filter(Boolean).slice(0, 4);
    portals.forEach((pn, idx) => {
      const px = 115 + idx * 102;
      const py = idx % 2 === 0 ? 84 : 396;
      const anchor = ladderPos[Math.min(pn.row, ladderPos.length - 1)];
      const pColor = THREAD_MAP.get(pn.thread)?.color || 'var(--muted-foreground)';

      const curve = el('path', {
        d: `M ${anchor.x} ${anchor.y} Q ${(anchor.x + px) / 2} ${(anchor.y + py) / 2} ${px} ${py}`,
        fill: 'none', 'stroke-width': 1.3, 'stroke-dasharray': '4 4', 'stroke-opacity': 0.58
      }, edgesG);
      curve.style.stroke = pColor;

      const pg = el('g', { class: 'node-g' }, nodesG);
      const pw = Math.max(92, pn.title.length * 6.2 + 24);
      const rect = el('rect', { x: px - pw / 2, y: py - 12, width: pw, height: 24, rx: 12, class: 'const-label-bg' }, pg);
      rect.style.stroke = pColor;
      const t = el('text', { x: px, y: py + 3.5, 'text-anchor': 'middle', 'font-size': 9.8, 'font-weight': 600, fill: 'var(--foreground, #eee)', 'pointer-events': 'none' }, pg);
      t.textContent = `↔ ${pn.title}`;
      pg.addEventListener('click', () => { state.zoomLevel = 'pillar'; selectNode(pn.id, null, false); });
    });

    // Fan all real-world services cleanly on right
    const hubPos = ladderPos[3];
    const svcCount = svcs.length;
    const topY = 66, botY = 426;
    const stepY = svcCount > 1 ? (botY - topY) / (svcCount - 1) : 0;

    svcs.forEach((s, idx) => {
      const sy = svcCount === 1 ? spineY : topY + idx * stepY;
      const norm = svcCount > 1 ? (idx / (svcCount - 1)) * 2 - 1 : 0;
      const sx = 528 - Math.round((1 - norm * norm) * 18);
      const isActiveSvc = state.selectedId === svcNode.id && state.selectedServiceId === s.id;
      const midX = (hubPos.x + sx) / 2;
      const fId = `fan-e-${idx}`;

      const edge = el('path', {
        id: fId,
        d: `M ${hubPos.x} ${hubPos.y} C ${midX} ${hubPos.y}, ${midX} ${sy}, ${sx} ${sy}`,
        fill: 'none',
        'stroke-width': isActiveSvc ? 2.5 : 1.35,
        'stroke-opacity': isActiveSvc ? 0.96 : 0.44,
        filter: isActiveSvc ? 'url(#p-glow)' : ''
      }, edgesG);
      edge.style.stroke = color;

      if (isActiveSvc || idx === 0) {
        const fp = el('circle', { r: 2.4, filter: 'url(#p-glow)' }, animG);
        fp.style.fill = color;
        const fm = el('animateMotion', { dur: '2.1s', repeatCount: 'indefinite' }, fp);
        el('mpath', { href: `#${fId}` }, fm);
      }

      const sg = el('g', { class: 'node-g' }, nodesG);
      if (isActiveSvc) addTargetReticle(sg, sx, sy, 5, color);
      const dot = el('circle', { cx: sx, cy: sy, r: isActiveSvc ? 6.5 : 5, fill: isActiveSvc ? color : 'var(--card, #13161f)', 'stroke-width': 1.8 }, sg);
      dot.style.stroke = color;

      const labelBox = el('rect', { x: sx + 11, y: sy - 12, width: 158, height: 24, rx: 7, class: 'const-label-bg', 'stroke-width': isActiveSvc ? 1.6 : 1 }, sg);
      if (isActiveSvc) labelBox.style.stroke = color;
      const lBar = el('rect', { x: sx + 12, y: sy - 7, width: 2.5, height: 14, rx: 1.2 }, sg);
      lBar.style.fill = color;
      lBar.style.opacity = isActiveSvc ? 1 : 0.55;

      const stxt = el('text', { x: sx + 20, y: sy + 3.5, 'font-size': 10.2, 'font-weight': isActiveSvc ? 700 : 600, fill: 'var(--card-foreground, var(--foreground, #f3f4f6))', 'pointer-events': 'none' }, sg);
      stxt.textContent = s.name.length > 22 ? s.name.slice(0, 21) + '…' : s.name;

      sg.addEventListener('click', () => { state.zoomLevel = 'services'; selectNode(svcNode.id, s.id, false); });
    });

    // 4 Altitude Orbs along horizontal spine
    ladderPos.forEach(({ node, x, y }, i) => {
      const isSel = state.selectedId === node.id;
      const r = i === 3 ? 17 : 14;
      const g = el('g', { class: 'node-g' }, nodesG);

      if (isSel) addTargetReticle(g, x, y, r, color);

      const orb = el('circle', { cx: x, cy: y, r, fill: isSel ? color : 'var(--card, #13161f)', 'stroke-width': isSel ? 2.4 : 2, filter: isSel ? 'url(#p-glow)' : '' }, g);
      orb.style.stroke = color;

      const num = el('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 750, fill: isSel ? '#fff' : color, 'pointer-events': 'none' }, g);
      num.textContent = String(i + 1);

      const lblY = y + r + 18;
      const t1 = el('text', { x, y: lblY, 'text-anchor': 'middle', class: 'node-title', 'font-size': 11 }, g);
      t1.textContent = node.title;
      const t2 = el('text', { x, y: lblY + 13, 'text-anchor': 'middle', class: 'node-sub', 'font-size': 9.1 }, g);
      t2.textContent = i === 3 ? 'Click to zoom in ⊕' : node.sub;

      g.addEventListener('click', () => {
        if (i === 3) { state.zoomLevel = 'services'; selectNode(node.id, null, false); }
        else selectNode(node.id, null, false);
      });
    });

    renderHoloHud(svg, W, H, `LVL-02 ${thread.name.toUpperCase()}`, `NODE // ${currNode.title.toUpperCase()}`, 'CLICK ANY SERVICE TO OPEN SOLAR SYSTEM · ↔ PORTALS JUMP PILLARS');
  }

  // ===== ZOOM LEVEL 3: HOLOGRAPHIC SERVICE SOLAR SYSTEM =====
  function renderServiceSolarSvg(svg) {
    const currNode = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const thread = THREAD_MAP.get(currNode.thread) || PILLARS[0];
    const svcNode = DATA.nodes.find(n => n.thread === thread.id && n.row === 3) || currNode;
    const svcs = SERVICES_BY_NODE.get(svcNode.id) || [];
    const activeSvc = svcs.find(s => s.id === state.selectedServiceId) || svcs[0] || null;
    const color = thread.color;

    const W = 700, H = 468;
    const cx = 350, cy = 236;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.width = '100%';
    svg.style.minWidth = '560px';
    svg.style.height = '468px';
    svg.innerHTML = '';

    const defs = el('defs', {}, svg);
    const glowF = el('filter', { id: 's-glow', x: '-70%', y: '-70%', width: '240%', height: '240%' }, defs);
    el('feGaussianBlur', { stdDeviation: '4', result: 'blur' }, glowF);
    const merge = el('feMerge', {}, glowF);
    el('feMergeNode', { in: 'blur' }, merge);
    el('feMergeNode', { in: 'SourceGraphic' }, merge);

    const sunGrad = el('radialGradient', { id: 'sun-aura', cx: '50%', cy: '50%', r: '50%' }, defs);
    const g1 = el('stop', { offset: '0%', 'stop-opacity': '0.36' }, sunGrad);
    g1.style.stopColor = color;
    const g2 = el('stop', { offset: '100%', 'stop-opacity': '0' }, sunGrad);
    g2.style.stopColor = color;

    const bgG = el('g', {}, svg);
    const edgesG = el('g', {}, svg);
    const animG = el('g', {}, svg);
    const nodesG = el('g', {}, svg);

    for (let i = 0; i < 36; i++) {
      el('circle', {
        cx: ((i * 211 + 27) % 676) + 12, cy: ((i * 149 + 37) % 404) + 32,
        r: i % 3 === 0 ? 1.2 : 0.7, fill: 'var(--muted-foreground, #9ca3af)', opacity: 0.15
      }, bgG);
    }

    el('circle', { cx, cy, r: 124, fill: 'url(#sun-aura)' }, bgG);

    const orbitRx = 238, orbitRy = 166;
    el('ellipse', { cx, cy, rx: orbitRx, ry: orbitRy, fill: 'none', stroke: 'var(--border, rgba(128,128,128,0.28))', 'stroke-width': 1.2, 'stroke-dasharray': '4 5' }, bgG);
    const rotOrbit = el('ellipse', { cx, cy, rx: orbitRx + 10, ry: orbitRy + 7, fill: 'none', stroke: color, 'stroke-opacity': 0.18, 'stroke-width': 1, 'stroke-dasharray': '16 10 3 10' }, bgG);
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${cx} ${cy}`, to: `360 ${cx} ${cy}`, dur: '110s', repeatCount: 'indefinite' }, rotOrbit);

    if (!activeSvc) {
      const empty = el('text', { x: cx, y: cy, 'text-anchor': 'middle', class: 'node-title' }, nodesG);
      empty.textContent = 'No services yet — click "+ Add tool" below!';
      renderHoloHud(svg, W, H, 'LVL-03 SOLAR', `${thread.name.toUpperCase()}`, 'ADD SERVICES IN STUDIO');
      return;
    }

    const others = svcs.filter(s => s.id !== activeSvc.id);
    const count = others.length;
    const step = count > 0 ? (Math.PI * 2) / count : 0;
    const startAngle = -Math.PI / 2 + (count % 2 === 0 ? step / 2 : 0);

    others.forEach((s, i) => {
      const ang = startAngle + i * step;
      const px = cx + Math.cos(ang) * orbitRx;
      const py = cy + Math.sin(ang) * orbitRy;
      const edgeId = `svc-orbit-${i}`;

      const line = el('path', {
        id: edgeId, d: `M ${cx} ${cy} L ${px} ${py}`,
        fill: 'none', 'stroke-width': 1.35, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.38
      }, edgesG);
      line.style.stroke = color;

      if (i % 2 === 0) {
        const pulse = el('circle', { r: 2.5, filter: 'url(#s-glow)' }, animG);
        pulse.style.fill = color;
        const am = el('animateMotion', { dur: `${2.2 + (i % 3) * 0.5}s`, begin: `${i * 0.35}s`, repeatCount: 'indefinite' }, pulse);
        el('mpath', { href: `#${edgeId}` }, am);
      }

      const g = el('g', { class: 'node-g' }, nodesG);
      const w = 140, h = 42;
      const bx = Math.max(8, Math.min(W - w - 8, px - w / 2));
      const by = Math.max(38, Math.min(H - h - 24, py - h / 2));

      const card = el('rect', { x: bx, y: by, width: w, height: h, rx: 9, class: 'const-label-bg', 'stroke-width': 1.25 }, g);
      card.style.stroke = `color-mix(in srgb, ${color} 58%, var(--border, #444))`;
      const bar = el('rect', { x: bx + 1.5, y: by + 8, width: 3, height: h - 16, rx: 1.5 }, g);
      bar.style.fill = color;

      const t1 = el('text', { x: bx + 12, y: by + 18, class: 'node-title', 'font-size': 10.6 }, g);
      t1.textContent = s.name.length > 18 ? s.name.slice(0, 17) + '…' : s.name;
      const t2 = el('text', { x: bx + 12, y: by + 32, class: 'node-sub', 'font-size': 8.9 }, g);
      t2.textContent = s.category;

      g.addEventListener('click', () => { state.selectedId = svcNode.id; state.selectedServiceId = s.id; renderMain(); });
    });

    // Multi-Ring Counter-Rotating Holographic Sun Core!
    const sunG = el('g', {}, nodesG);
    const pRing = el('circle', { cx, cy, r: 74, fill: 'none', 'stroke-width': 1.4, class: 'core-pulse' }, sunG);
    pRing.style.stroke = color;
    const rOuter = el('circle', { cx, cy, r: 66, fill: 'none', 'stroke-width': 1.3, 'stroke-dasharray': '10 6 2 6', 'stroke-opacity': 0.7 }, sunG);
    rOuter.style.stroke = color;
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${cx} ${cy}`, to: `360 ${cx} ${cy}`, dur: '28s', repeatCount: 'indefinite' }, rOuter);

    const rInner = el('circle', { cx, cy, r: 59, fill: 'none', 'stroke-width': 1, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.5 }, sunG);
    rInner.style.stroke = color;
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `360 ${cx} ${cy}`, to: `0 ${cx} ${cy}`, dur: '18s', repeatCount: 'indefinite' }, rInner);

    const sun = el('circle', { cx, cy, r: 54, fill: 'var(--card, #13161f)', 'stroke-width': 2.6, filter: 'url(#s-glow)' }, sunG);
    sun.style.stroke = color;

    const catLbl = el('text', { x: cx, y: cy - 16, 'text-anchor': 'middle', 'font-size': 8.3, 'font-weight': 750, 'letter-spacing': '0.07em' }, sunG);
    catLbl.style.fill = color;
    catLbl.textContent = activeSvc.category.toUpperCase();

    const words = activeSvc.name.split(' ');
    const l1 = words.length > 2 ? words.slice(0, 2).join(' ') : activeSvc.name;
    const l2 = words.length > 2 ? words.slice(2).join(' ') : '';
    const st1 = el('text', { x: cx, y: cy + (l2 ? 1 : 5), 'text-anchor': 'middle', class: 'node-title', 'font-size': 12.2 }, sunG);
    st1.textContent = l1;
    if (l2) {
      const st2 = el('text', { x: cx, y: cy + 15, 'text-anchor': 'middle', class: 'node-title', 'font-size': 11.2 }, sunG);
      st2.textContent = l2;
    }
    const tag = el('text', { x: cx, y: cy + (l2 ? 30 : 22), 'text-anchor': 'middle', class: 'node-sub', 'font-size': 8.5 }, sunG);
    tag.textContent = activeSvc.tag.length > 21 ? activeSvc.tag.slice(0, 20) + '…' : activeSvc.tag;

    renderHoloHud(svg, W, H, `LVL-03 SOLAR · ${thread.name.toUpperCase()}`, `ACTIVE // ${activeSvc.name.toUpperCase()}`, 'CLICK ANY ORBITING SERVICE TO ROTATE INTO CENTER CORE');
  }

  function renderActiveGraph(svg) {
    if (state.graphView === 'constellation') {
      if (state.mode === 'story' || state.zoomLevel === 'galaxy') renderConstellationSvg(svg);
      else if (state.zoomLevel === 'pillar') renderPillarZoomSvg(svg);
      else renderServiceSolarSvg(svg);
    } else {
      renderAtlasSvg(svg);
    }
  }

  // ===== DYNAMIC GRID SVG GRAPH =====
  function renderAtlasSvg(svg) {
    const visiblePillars = getVisiblePillars();
    const layout = getLayout(visiblePillars);
    svg.setAttribute('viewBox', `0 0 ${layout.svgW} ${layout.svgH}`);
    svg.style.width = `${layout.svgW}px`;
    svg.style.height = `${layout.svgH}px`;
    svg.innerHTML = '';

    const bandsG = el('g', {}, svg);
    const edgesG = el('g', {}, svg);
    const nodesG = el('g', {}, svg);
    const overlayG = el('g', {}, svg);

    const bandY = [4, 104, 204, 304];
    const bandH = [86, 86, 86, 94];
    DATA.altitudes.slice(0, layout.rows).forEach((alt, i) => {
      el('rect', { x: 4, y: bandY[i], width: layout.svgW - 8, height: bandH[i], rx: 8, class: 'band-bg' }, bandsG);
      const lbl = el('text', { x: 14, y: bandY[i] + 13, class: 'band-label' }, bandsG);
      lbl.textContent = alt.label;
      const sub = el('text', { x: layout.svgW - 14, y: bandY[i] + 13, 'text-anchor': 'end', class: 'band-sub' }, bandsG);
      sub.textContent = i === 3 ? `${DATA.services.length} real-world tools` : alt.sub;
    });

    const isStory = state.mode === 'story';
    const story = isStory ? (DATA.stories.find(s => s.id === state.storyId) || DATA.stories[0]) : null;
    const storyNodeIds = story ? story.steps.map(s => s.nodeId) : [];
    const activeStoryStep = story ? (story.steps[state.storyStep] || story.steps[0]) : null;
    const track = TRACK_MAP.get(state.trackId);
    const highlightSet = state.customBlueprintHighlight || (track && track.highlightNodes) || null;
    const focusNode = isStory ? NODE_MAP.get(activeStoryStep.nodeId) : NODE_MAP.get(state.hoveredId || state.selectedId);

    DATA.edges.forEach(([aId, bId]) => {
      const a = NODE_MAP.get(aId), b = NODE_MAP.get(bId);
      if (!a || !b || a.row >= layout.rows || b.row >= layout.rows) return;
      const pa = nodePosInLayout(a, layout), pb = nodePosInLayout(b, layout);
      if (!pa || !pb) return;
      const sameThread = a.thread === b.thread;

      let d;
      if (a.row === b.row) {
        const x1 = pa.x < pb.x ? pa.x + pa.w : pa.x;
        const x2 = pa.x < pb.x ? pb.x : pb.x + pb.w;
        d = `M ${x1} ${pa.cy} L ${x2} ${pb.cy}`;
      } else {
        const y1 = pa.y + pa.h, y2 = pb.y, midY = (y1 + y2) / 2;
        d = `M ${pa.cx} ${y1} C ${pa.cx} ${midY}, ${pb.cx} ${midY}, ${pb.cx} ${y2}`;
      }

      if (isStory) {
        el('path', { d, class: 'edge dim' }, edgesG);
      } else {
        const inThread = state.threadId === 'all' || (a.thread === state.threadId && b.thread === state.threadId);
        const touchesFocus = focusNode && ((sameThread && a.thread === focusNode.thread) || (!sameThread && (a.id === focusNode.id || b.id === focusNode.id)));
        const path = el('path', { d, class: `edge ${sameThread ? '' : 'cross'} ${touchesFocus && inThread ? 'lit' : ''} ${!inThread ? 'dim' : ''}` }, edgesG);
        if (touchesFocus && inThread) path.style.stroke = THREAD_MAP.get(sameThread ? a.thread : focusNode.thread)?.color || 'var(--primary)';
      }
    });

    if (isStory && story) {
      for (let i = 0; i < story.steps.length - 1; i++) {
        const n1 = NODE_MAP.get(story.steps[i].nodeId), n2 = NODE_MAP.get(story.steps[i + 1].nodeId);
        if (!n1 || !n2) continue;
        const p1 = nodePosInLayout(n1, layout), p2 = nodePosInLayout(n2, layout);
        if (!p1 || !p2) continue;
        const mx = (p1.cx + p2.cx) / 2, my = (p1.cy + p2.cy) / 2 - (n1.row === n2.row ? 28 : 0);
        const passed = i < state.storyStep, currentEdge = i === state.storyStep - 1;
        const path = el('path', {
          d: `M ${p1.cx} ${p1.cy} Q ${mx} ${my} ${p2.cx} ${p2.cy}`,
          fill: 'none', 'stroke-width': currentEdge ? 3 : (passed ? 2.2 : 1.6),
          'stroke-dasharray': passed ? 'none' : '5 4', 'stroke-opacity': passed ? 0.92 : 0.42
        }, edgesG);
        path.style.stroke = 'var(--primary, #6366f1)';
      }
    }

    DATA.nodes.forEach(n => {
      if (n.row >= layout.rows) return;
      const p = nodePosInLayout(n, layout);
      if (!p) return;
      const tColor = THREAD_MAP.get(n.thread)?.color || 'var(--primary)';
      const isSel = isStory ? (activeStoryStep.nodeId === n.id) : (state.selectedId === n.id);
      const isHov = !isStory && state.hoveredId === n.id;

      let dimmed = false;
      if (isStory) dimmed = !storyNodeIds.includes(n.id);
      else {
        const outThread = state.threadId !== 'all' && state.threadId !== n.thread;
        const outHighlight = highlightSet && !highlightSet.includes(n.id);
        dimmed = outThread || outHighlight;
      }

      const inSameThreadAsSel = !isStory && NODE_MAP.get(state.selectedId)?.thread === n.thread;
      const g = el('g', { class: `node-g ${dimmed ? 'dim' : ''}` }, nodesG);

      if (isSel || isHov) {
        const glow = el('rect', { x: p.x - 2.5, y: p.y - 2.5, width: p.w + 5, height: p.h + 5, rx: 10, fill: 'none', 'stroke-width': 2.2, 'stroke-opacity': isSel ? 0.6 : 0.3 }, g);
        glow.style.stroke = isStory ? 'var(--primary, #6366f1)' : tColor;
      }

      const rect = el('rect', {
        x: p.x, y: p.y, width: p.w, height: p.h, rx: 8,
        fill: isSel ? 'var(--secondary, rgba(128,128,128,0.22))' : 'var(--card, #18181b)',
        'stroke-width': isSel ? 2 : (inSameThreadAsSel ? 1.45 : 1.1)
      }, g);
      rect.style.stroke = isSel ? (isStory ? 'var(--primary, #6366f1)' : tColor)
        : (isHov || (state.threadId !== 'all' && !dimmed) || (state.customBlueprintHighlight && !dimmed)) ? tColor
        : (inSameThreadAsSel ? `color-mix(in srgb, ${tColor} 50%, var(--border, #444))` : 'var(--border, rgba(128,128,128,0.32))');

      const bar = el('rect', { x: p.x + 8, y: p.y + 1, width: p.w - 16, height: 3, rx: 1.5 }, g);
      bar.style.fill = tColor;
      bar.style.opacity = isSel || inSameThreadAsSel ? 1 : 0.55;

      const title = el('text', { x: p.x + 10, y: p.y + 24, class: 'node-title' }, g);
      title.textContent = n.title.length > 17 ? n.title.slice(0, 16) + '…' : n.title;

      const sub = el('text', { x: p.x + 10, y: p.y + 40, class: 'node-sub' }, g);
      if (n.row === 3) {
        const svcs = SERVICES_BY_NODE.get(n.id) || [];
        sub.textContent = `${svcs.length} ${svcs.length === 1 ? 'tool' : 'tools'} to compare`;
        const rawPreview = svcs.slice(0, 2).map(s => s.name.split(' / ')[0].replace(/\s*\([^)]*\)/g, '')).join(' · ');
        const preview = rawPreview ? (rawPreview.length > 21 ? rawPreview.slice(0, 20) + '…' : rawPreview) : '+ Add tools';
        const pTxt = el('text', { x: p.x + 10, y: p.y + 53, class: 'node-sub', 'font-size': 8.6 }, g);
        pTxt.textContent = preview;
      } else {
        sub.textContent = n.sub.length > 23 ? n.sub.slice(0, 22) + '…' : n.sub;
      }

      const prog = state.progress[n.id];
      if (!isStory && prog) {
        const mark = el('text', { x: p.x + p.w - 8, y: p.y + 23, 'text-anchor': 'end', 'font-size': 10.5, 'font-weight': 700 }, g);
        mark.style.fill = prog === 'got' ? 'var(--success, #22c55e)' : 'var(--warning, #f59e0b)';
        mark.textContent = prog === 'got' ? '✓' : '⚑';
      } else if (!isStory && (n.demo || ['var', 'sec-basics', 'test-basics', 'async'].includes(n.id))) {
        const play = el('text', { x: p.x + p.w - 7, y: p.y + 23, 'text-anchor': 'end', 'font-size': 8.5 }, g);
        play.style.fill = tColor;
        play.textContent = '▶';
      }

      if (isStory) {
        const sIdx = story.steps.findIndex(st => st.nodeId === n.id);
        if (sIdx !== -1) {
          const isCurrent = sIdx === state.storyStep;
          const badgeG = el('g', {}, overlayG);
          const c = el('circle', { cx: p.x + p.w - 4, cy: p.y + 4, r: 10, 'stroke-width': 1.5, stroke: 'var(--card, #18181b)' }, badgeG);
          c.style.fill = isCurrent ? 'var(--primary, #6366f1)' : (sIdx < state.storyStep ? 'var(--success, #22c55e)' : 'var(--secondary, #333)');
          const num = el('text', { x: p.x + p.w - 4, y: p.y + 7.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: isCurrent || sIdx < state.storyStep ? '#fff' : 'var(--foreground, #ddd)' }, badgeG);
          num.textContent = String(sIdx + 1);
        }
      } else if (highlightSet && !state.customBlueprintHighlight) {
        const tIdx = highlightSet.indexOf(n.id);
        if (tIdx !== -1 && tIdx < 12) {
          const badgeG = el('g', {}, overlayG);
          const c = el('circle', { cx: p.x + 3, cy: p.y + 3, r: 8.5, 'stroke-width': 1.2, stroke: 'var(--card, #18181b)' }, badgeG);
          c.style.fill = tColor;
          const num = el('text', { x: p.x + 3, y: p.y + 6.2, 'text-anchor': 'middle', 'font-size': 8.4, 'font-weight': 700, fill: '#fff' }, badgeG);
          num.textContent = String(tIdx + 1);
        }
      }

      g.addEventListener('click', () => {
        if (isStory) {
          const idx = story.steps.findIndex(st => st.nodeId === n.id);
          if (idx !== -1) { state.storyStep = idx; renderMain(); }
          else selectNode(n.id);
        } else selectNode(n.id, null, false);
      });
      if (!isStory) {
        g.addEventListener('mouseenter', () => { state.hoveredId = n.id; renderAtlasSvg(svg); });
        g.addEventListener('mouseleave', () => { state.hoveredId = null; renderAtlasSvg(svg); });
      }
    });
  }

  // ===== HANDS-ON LIVE INTERACTIVE MICRO-LABS =====
  function renderInteractiveLab(node, container) {
    if (node.id === 'var') {
      const val = state.labVarVal;
      const inDb = state.labVarInDb;
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Hands-on Lab: Type a value, then click "Reload Page"</span>
            <div class="lab-controls">
              <input id="lab-var-in" class="lab-input" style="width:92px;" value="${esc(val)}" placeholder="value" />
              <button class="demo-btn ${!inDb ? 'active' : ''}" id="lab-var-ram">Store in RAM</button>
              <button class="demo-btn ${inDb ? 'active' : ''}" id="lab-var-db">Save in Postgres</button>
              <button class="demo-btn" id="lab-var-reload">Reload Page ↻</button>
            </div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">${inDb
              ? `await db.insert(scores).values({ value: "${esc(val)}" });\n// Persisted on disk in PostgreSQL`
              : `let score = "${esc(val)}";\n// Stored temporarily in RAM (sticky note)`}</pre>
            <div class="output-box">
              <span class="output-label">Live Memory State</span>
              <div class="output-val">${inDb ? `✓ Database holds: "${esc(val)}"` : `RAM holds: "${esc(val)}"`}</div>
              <div class="output-note" id="lab-var-note">${inDb ? 'Try Reload Page ↻ — Postgres keeps your value!' : 'Try Reload Page ↻ to watch RAM wipe clean!'}</div>
            </div>
          </div>
        </div>
      `;
      document.getElementById('lab-var-in')?.addEventListener('input', (e) => { state.labVarVal = e.target.value; renderInteractiveLab(node, container); });
      document.getElementById('lab-var-ram')?.addEventListener('click', () => { state.labVarInDb = false; renderInteractiveLab(node, container); });
      document.getElementById('lab-var-db')?.addEventListener('click', () => { state.labVarInDb = true; renderInteractiveLab(node, container); });
      document.getElementById('lab-var-reload')?.addEventListener('click', () => {
        if (!state.labVarInDb) {
          state.labVarVal = '0 (WIPED!)';
          renderInteractiveLab(node, container);
          document.getElementById('lab-var-note').textContent = 'Page refreshed — RAM reset to 0! Switch to "Save in Postgres" and try again.';
        } else {
          document.getElementById('lab-var-note').textContent = `✓ Survived reload! Postgres still returns "${state.labVarVal}".`;
        }
      });
      return true;
    }

    if (node.id === 'sec-basics') {
      const inp = state.labSqlInput;
      const safe = state.labSqlSafe;
      const isInjected = /or\s+1\s*=\s*1|--|;|drop\s+table/i.test(inp);
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Hands-on Lab: Try breaking SQL with live input</span>
            <div class="lab-controls">
              <input id="lab-sql-in" class="lab-input" style="width:128px;" value="${esc(inp)}" />
              <button class="demo-btn" id="lab-sql-exploit">Try "1 OR 1=1"</button>
              <button class="demo-btn ${!safe ? 'active' : ''}" id="lab-sql-unsafe">Unsafe String</button>
              <button class="demo-btn ${safe ? 'active' : ''}" id="lab-sql-safe">Parameterized ($1)</button>
            </div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">${safe
              ? `db.query("SELECT * FROM users WHERE id = $1", [\n  "${esc(inp)}"\n]);`
              : `// Executed SQL:\nSELECT * FROM users WHERE id = ${esc(inp)};`}</pre>
            <div class="output-box">
              <span class="output-label">Database Result</span>
              <div class="output-val" style="color:${!safe && isInjected ? 'var(--destructive,#ef4444)' : 'var(--success,#22c55e)'};">
                ${!safe && isInjected ? '⚠ BREACH! Returned ALL 14,200 user rows!' : (safe && isInjected ? '✓ BLOCKED! Input treated as plain text → 0 rows.' : '✓ Normal lookup → 1 matching user.')}
              </div>
              <div class="output-note">${safe ? 'Parameters keep untrusted text separated from SQL commands.' : 'Try typing "1 OR 1=1" then flip to Parameterized ($1)!'}</div>
            </div>
          </div>
        </div>
      `;
      document.getElementById('lab-sql-in')?.addEventListener('input', (e) => { state.labSqlInput = e.target.value; renderInteractiveLab(node, container); });
      document.getElementById('lab-sql-exploit')?.addEventListener('click', () => { state.labSqlInput = '1 OR 1=1'; renderInteractiveLab(node, container); });
      document.getElementById('lab-sql-unsafe')?.addEventListener('click', () => { state.labSqlSafe = false; renderInteractiveLab(node, container); });
      document.getElementById('lab-sql-safe')?.addEventListener('click', () => { state.labSqlSafe = true; renderInteractiveLab(node, container); });
      return true;
    }

    if (node.id === 'test-basics') {
      const total = Number(state.labBillTotal);
      const people = Number(state.labBillPeople);
      const badEdge = people <= 0 || Number.isNaN(people) || Number.isNaN(total);
      const rawResult = people === 0 ? 'Infinity (BUG!)' : (total / people).toFixed(2);
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Hands-on Lab: Break ` + '`splitBill(total, people)`' + ` with edge cases</span>
            <div class="lab-controls">
              <label style="font-size:11px;">Total $<input id="lab-tot" class="lab-input" type="number" style="width:62px;margin-left:4px;" value="${esc(total)}" /></label>
              <label style="font-size:11px;">People <input id="lab-ppl" class="lab-input" type="number" style="width:52px;margin-left:4px;" value="${esc(people)}" /></label>
              <button class="demo-btn" id="lab-try-zero">Test 0 people</button>
              <button class="demo-btn" id="lab-try-4">Test 4 people</button>
            </div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">function splitBill(total, people) {\n  if (people <= 0) throw Error("Need >= 1 person");\n  return (total / people).toFixed(2);\n}</pre>
            <div class="output-box">
              <span class="output-label">Live Assertion Runner</span>
              <div class="output-val" style="color:${badEdge ? 'var(--warning,#f59e0b)' : 'var(--success,#22c55e)'};">
                ${badEdge ? `⚠ Guard caught edge case! Without it: ${rawResult}` : `✓ Passed: $${rawResult} per person`}
              </div>
              <div class="output-note">${badEdge ? 'That is why testing 0 and negative inputs beats only testing happy paths!' : 'Now change People to 0 or -1 to see the edge-case guard fire.'}</div>
            </div>
          </div>
        </div>
      `;
      document.getElementById('lab-tot')?.addEventListener('input', (e) => { state.labBillTotal = e.target.value; renderInteractiveLab(node, container); });
      document.getElementById('lab-ppl')?.addEventListener('input', (e) => { state.labBillPeople = e.target.value; renderInteractiveLab(node, container); });
      document.getElementById('lab-try-zero')?.addEventListener('click', () => { state.labBillPeople = 0; renderInteractiveLab(node, container); });
      document.getElementById('lab-try-4')?.addEventListener('click', () => { state.labBillPeople = 4; renderInteractiveLab(node, container); });
      return true;
    }

    if (node.id === 'async') {
      const ms = Number(state.labLatencyMs);
      const seq = ms * 3;
      const seqPct = Math.min(100, Math.round((seq / 3000) * 100));
      const parPct = Math.min(100, Math.round((ms / 3000) * 100));
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Hands-on Lab: Drag API latency (3 independent calls)</span>
            <div class="lab-controls">
              <label style="font-size:11px;">Each API call: <strong>${ms}ms</strong>
                <input id="lab-lat" type="range" min="100" max="1000" step="50" value="${ms}" style="vertical-align:middle;margin-left:6px;" />
              </label>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            <div class="lab-bar-row">
              <span style="min-width:130px;">Sequential awaits:</span>
              <span class="lab-bar-track"><span class="lab-bar-fill" style="width:${seqPct}%;background:var(--warning,#f59e0b);"></span></span>
              <strong style="min-width:56px;text-align:right;">${seq}ms</strong>
            </div>
            <div class="lab-bar-row">
              <span style="min-width:130px;">Promise.all([...]):</span>
              <span class="lab-bar-track"><span class="lab-bar-fill" style="width:${parPct}%;background:var(--success,#22c55e);"></span></span>
              <strong style="min-width:56px;text-align:right;">${ms}ms</strong>
            </div>
            <div class="output-note">Running 3 independent requests in parallel saves <strong>${seq - ms}ms</strong> on every page load (3× faster!).</div>
          </div>
        </div>
      `;
      document.getElementById('lab-lat')?.addEventListener('input', (e) => { state.labLatencyMs = Number(e.target.value); renderInteractiveLab(node, container); });
      return true;
    }

    return false;
  }

  // ===== MAIN ROUTER =====
  function renderMain() {
    const main = document.getElementById('main-content');
    if (state.mode === 'atlas') renderAtlasMode(main);
    else if (state.mode === 'start') renderStartMode(main);
    else if (state.mode === 'story') renderStoryMode(main);
    else if (state.mode === 'quiz') renderQuizMode(main);
    else if (state.mode === 'catalog') renderCatalogMode(main);
    else if (state.mode === 'studio') renderStudioMode(main);
    syncHash();
  }

  // ===== ATLAS / MAP MODE =====
  function renderAtlasMode(main) {
    const activeThread = THREAD_MAP.get(state.threadId) || DATA.threads[0];
    const activeTrack = TRACK_MAP.get(state.trackId);
    const visiblePillars = getVisiblePillars();
    const bannerText = state.customBlueprintHighlight
      ? 'Highlighting the exact nodes needed for YOUR custom Blueprint stack.'
      : (state.trackId !== 'all' ? activeTrack.desc : (state.lang === 'analogy' ? activeThread.ahaAnalogy : activeThread.aha));

    const currNode = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const currThread = THREAD_MAP.get(currNode.thread) || PILLARS[0];
    const svcNodeForThread = DATA.nodes.find(n => n.thread === currThread.id && n.row === 3);
    const svcCountForThread = svcNodeForThread ? (SERVICES_BY_NODE.get(svcNodeForThread.id) || []).length : 0;

    const zoomBarHtml = state.graphView === 'constellation' ? `
      <div class="zoom-bar">
        <div class="zoom-crumbs">
          <button class="z-crumb ${state.zoomLevel === 'galaxy' ? 'active' : ''}" data-zoom="galaxy">✦ Galaxy (${visiblePillars.length} Pillars)</button>
          <span class="z-sep">›</span>
          <button class="z-crumb ${state.zoomLevel === 'pillar' ? 'active' : ''}" data-zoom="pillar">
            <span class="dot" style="background:${currThread.color}"></span>${esc(currThread.name)} Ladder
          </button>
          ${!state.hideCloud ? `
            <span class="z-sep">›</span>
            <button class="z-crumb ${state.zoomLevel === 'services' ? 'active' : ''}" data-zoom="services">
              ◎ ${svcCountForThread} Services
            </button>
          ` : ''}
        </div>
        <div class="btn-row">
          ${state.zoomLevel !== 'galaxy' ? `<button class="z-crumb" id="zoom-out-btn">⊖ Zoom Out</button>` : ''}
          ${state.zoomLevel === 'galaxy' ? `<button class="z-crumb active" id="zoom-in-btn">⊕ Zoom into ${esc(currThread.name)}</button>` : ''}
          ${state.zoomLevel === 'pillar' && !state.hideCloud ? `<button class="z-crumb active" id="zoom-in-btn">⊕ Zoom into ${svcCountForThread} Services</button>` : ''}
        </div>
      </div>
    ` : '';

    main.innerHTML = `
      <div class="card">
        <div class="graph-header">
          <div class="aha-banner">
            <span class="tag-pill">${state.customBlueprintHighlight ? 'My Blueprint' : (state.trackId !== 'all' ? esc(activeTrack.label) : (state.threadId === 'all' ? 'Big Idea' : esc(activeThread.name)))}</span>
            <span>${esc(bannerText)}</span>
          </div>
          <div class="view-switch" role="group" aria-label="Graph layout view">
            <button class="${state.graphView === 'constellation' ? 'active' : ''}" data-gview="constellation">✦ Constellation</button>
            <button class="${state.graphView === 'grid' ? 'active' : ''}" data-gview="grid">⊞ Grid</button>
          </div>
        </div>
        ${zoomBarHtml}
        <div class="${state.graphView === 'constellation' ? 'holo-stage holo-animate' : ''}">
          <div class="graph-scroll">
            <svg id="atlas-svg" role="img" aria-label="Groundwork interactive software foundations map"></svg>
          </div>
        </div>
      </div>
      <div class="card inspector" id="inspector"></div>
    `;

    main.querySelectorAll('[data-gview]').forEach(btn => btn.addEventListener('click', () => {
      state.graphView = btn.dataset.gview;
      renderAtlasMode(main);
    }));
    main.querySelectorAll('[data-zoom]').forEach(btn => btn.addEventListener('click', () => {
      state.zoomLevel = btn.dataset.zoom;
      if (state.zoomLevel === 'services' && svcNodeForThread) {
        state.selectedId = svcNodeForThread.id;
        const svcs = SERVICES_BY_NODE.get(svcNodeForThread.id) || [];
        if (svcs.length && !svcs.some(s => s.id === state.selectedServiceId)) state.selectedServiceId = svcs[0].id;
      }
      renderAtlasMode(main);
    }));
    document.getElementById('zoom-in-btn')?.addEventListener('click', () => {
      if (state.zoomLevel === 'galaxy') state.zoomLevel = 'pillar';
      else if (state.zoomLevel === 'pillar' && svcNodeForThread) {
        state.zoomLevel = 'services';
        state.selectedId = svcNodeForThread.id;
        const svcs = SERVICES_BY_NODE.get(svcNodeForThread.id) || [];
        if (svcs.length && !svcs.some(s => s.id === state.selectedServiceId)) state.selectedServiceId = svcs[0].id;
      }
      renderAtlasMode(main);
    });
    document.getElementById('zoom-out-btn')?.addEventListener('click', () => {
      if (state.zoomLevel === 'services') state.zoomLevel = 'pillar';
      else state.zoomLevel = 'galaxy';
      renderAtlasMode(main);
    });

    renderActiveGraph(document.getElementById('atlas-svg'));
    renderInspector(document.getElementById('inspector'));
  }

  function renderInspector(box) {
    const node = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const thread = THREAD_MAP.get(node.thread) || DATA.threads[0];
    const alt = DATA.altitudes[node.row];
    const ladder = DATA.nodes.filter(n => n.thread === node.thread).sort((a, b) => a.row - b.row);
    const prevNode = ladder[node.row - 1] || null;
    const nextNode = ladder[node.row + 1] || null;
    const prog = state.progress[node.id];

    const svcs = SERVICES_BY_NODE.get(node.id) || [];
    const isSvcRow = node.row === 3;
    const activeSvc = (isSvcRow && svcs.length) ? (svcs.find(s => s.id === state.selectedServiceId) || svcs[0]) : null;
    const content = activeSvc || node;
    const tie = isSvcRow ? TIE_MAP.get(node.id) : null;

    const headline = state.lang === 'analogy'
      ? (activeSvc ? activeSvc.name : `${node.title} — ${node.analogyTitle || node.sub}`)
      : (activeSvc ? activeSvc.name : node.title);

    const summaryText = state.lang === 'analogy'
      ? (activeSvc ? (activeSvc.analogy || activeSvc.summary) : (node.analogySummary || node.summary))
      : content.summary;

    const whenList = (state.lang === 'analogy' && content.analogyWhen) ? content.analogyWhen : content.when;
    const hasCustomLab = ['var', 'sec-basics', 'test-basics', 'async'].includes(node.id);

    const svcTabsHtml = isSvcRow ? `
      <div class="svc-tabs">
        ${svcs.map(s => `<button class="svc-tab ${activeSvc && s.id === activeSvc.id ? 'active' : ''}" data-svc="${s.id}">${esc(s.name)}</button>`).join('')}
        <button class="svc-tab" id="quick-add-svc" style="border-style:dashed;">+ Add tool</button>
      </div>
    ` : '';

    let demoHtml = '';
    if (hasCustomLab) {
      demoHtml = `<div id="live-lab-slot"></div>`;
    } else if (node.demo) {
      const st = node.demo.states[state.demoIdx] || node.demo.states[0];
      demoHtml = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">${esc(node.demo.label)}</span>
            <div class="btn-row">
              ${node.demo.states.map((s, i) => `<button class="demo-btn ${i === state.demoIdx ? 'active' : ''}" data-demo-idx="${i}">${esc(s.btn)}</button>`).join('')}
            </div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">${esc(st.code)}</pre>
            <div class="output-box">
              <span class="output-label">What happens</span>
              <div class="output-val">${esc(st.out)}</div>
              <div class="output-note">${esc(st.note)}</div>
            </div>
          </div>
        </div>
      `;
    }

    const tieHtml = tie ? `
      <div class="tie-box">
        <div class="tie-title">Quick Tie-Breaker · ${esc(tie.title)}</div>
        <table class="tie-table">
          <thead><tr><th>Pick</th><th>Best when</th><th>Skip if</th></tr></thead>
          <tbody>
            ${tie.rows.map(r => `<tr><td><strong>${esc(r.pick)}</strong></td><td>${fmt(r.bestFor)}</td><td>${fmt(r.skipIf)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    ` : '';

    const resources = activeSvc
      ? (activeSvc.url ? [{ label: `${activeSvc.name} Docs`, url: activeSvc.url }] : [])
      : (node.resources || []);
    const hasDetails = Boolean(whenList && whenList.length);

    box.innerHTML = `
      <div class="ins-head">
        <div style="flex:1;min-width:220px;">
          <div class="ins-badges">
            <span class="badge"><span class="dot" style="background:${thread.color}"></span>${esc(alt.label)}</span>
            <span class="badge">${esc(thread.name)}</span>
            ${activeSvc ? `<span class="badge">${esc(activeSvc.category)}</span>` : ''}
            ${state.lang === 'analogy' ? `<span class="badge">Everyday Analogy</span>` : ''}
          </div>
          <h2 class="ins-title">${esc(headline)}</h2>
          <p class="ins-summary">${fmt(summaryText)}</p>
        </div>
        <div class="btn-row">
          <button class="btn ${prog === 'got' ? 'got-it' : ''}" data-prog="got">${prog === 'got' ? '✓ Got it' : '○ Got it'}</button>
          <button class="btn ${prog === 'revisit' ? 'revisit' : ''}" data-prog="revisit">⚑ Revisit</button>
          <button class="btn" id="copy-link-btn">Share</button>
        </div>
      </div>

      ${svcTabsHtml}
      ${demoHtml}

      ${hasDetails ? `
        <div class="grid-2">
          <div class="mini-box">
            <div class="mini-h"><span class="dot" style="background:var(--success,#22c55e)"></span>When you use it</div>
            <ul>${whenList.map(w => `<li>${fmt(w)}</li>`).join('')}</ul>
          </div>
          <div class="mini-box">
            <div class="mini-h"><span class="dot" style="background:var(--info,#38bdf8)"></span>Why it matters</div>
            <p>${fmt(content.why)}</p>
          </div>
          <div class="mini-box">
            <div class="mini-h"><span class="dot" style="background:var(--warning,#f59e0b)"></span>When to skip / watch out</div>
            <p>${fmt(content.avoid)}</p>
          </div>
          <div class="mini-box ai">
            <div class="mini-h"><span class="dot" style="background:var(--primary,#6366f1)"></span>Directing AI with this</div>
            <p>${fmt(content.aiTip)}</p>
          </div>
        </div>
      ` : `<p class="ins-summary">No tools added to this custom pillar yet — click <strong>+ Add tool</strong> above!</p>`}

      ${tieHtml}

      <div class="footer-strip">
        <div class="strip-row">
          <span class="strip-label">Vertical ladder</span>
          ${ladder.map((step, i) => `
            ${i > 0 ? '<span style="color:var(--muted-foreground,#888);font-size:11px;">→</span>' : ''}
            <button class="step-chip ${step.id === node.id ? 'current' : ''}" data-jump="${step.id}">
              <span class="dot" style="background:${thread.color}"></span>${esc(step.title)}
            </button>
          `).join('')}
        </div>
        <div class="strip-row">
          ${resources.length ? `<span class="strip-label">Go deeper</span>` + resources.map(r => `<a class="link-chip" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)} ↗</a>`).join('') : ''}
          <button class="btn" id="feedback-btn" style="font-size:11px;">Confusing? Copy feedback note</button>
          ${prevNode ? `<button class="btn" style="margin-left:auto;" data-jump="${prevNode.id}">↑ ${esc(prevNode.title)}</button>` : ''}
          ${nextNode ? `<button class="btn primary" ${!prevNode ? 'style="margin-left:auto;"' : ''} data-jump="${nextNode.id}">↓ ${esc(nextNode.title)}</button>` : ''}
        </div>
      </div>
    `;

    if (hasCustomLab) renderInteractiveLab(node, document.getElementById('live-lab-slot'));

    box.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => selectNode(b.dataset.jump, null, false)));
    box.querySelectorAll('[data-svc]').forEach(b => b.addEventListener('click', () => {
      state.selectedServiceId = b.dataset.svc;
      const svgEl = document.getElementById('atlas-svg');
      if (svgEl) renderActiveGraph(svgEl);
      renderInspector(box);
      syncHash();
    }));
    document.getElementById('quick-add-svc')?.addEventListener('click', () => { state.mode = 'studio'; state.studioTab = 'service'; render(); });
    box.querySelectorAll('[data-demo-idx]').forEach(b => b.addEventListener('click', () => { state.demoIdx = Number(b.dataset.demoIdx); renderInspector(box); }));
    box.querySelectorAll('[data-prog]').forEach(b => b.addEventListener('click', () => toggleProgress(node.id, b.dataset.prog)));
    document.getElementById('copy-link-btn')?.addEventListener('click', () => { syncHash(); copyText(window.location.href, 'Link copied!'); });
    document.getElementById('feedback-btn')?.addEventListener('click', () => {
      copyText(`[Groundwork Feedback] Node: ${node.title} (${node.id})${activeSvc ? ` / ${activeSvc.name}` : ''} — Suggestion: `, 'Feedback template copied — paste into Slack or GitHub!');
    });
  }

  // ===== START TONIGHT (Day 0 + Dynamic Blueprint My Idea + Symptom Triage) =====
  function buildCustomBlueprint() {
    const picks = DATA.blueprintFeatures.filter(f => state.blueprintPicks.includes(f.id));
    const isMobile = state.blueprintPicks.includes('mobile-app');
    const needsBackend = picks.length > 0;

    const stackItems = isMobile
      ? ['React Native + Expo (iOS & Android)']
      : [needsBackend ? 'Next.js / React + TypeScript on Vercel' : 'Static HTML / Vite + Tailwind on Cloudflare Pages ($0)'];

    picks.forEach(p => { if (!stackItems.includes(p.stack)) stackItems.push(p.stack); });
    if (needsBackend) stackItems.push('Vitest + Playwright/Maestro + Sentry');

    const firstCmd = isMobile
      ? 'Run `npx create-expo-app@latest my-app` → `npx expo start` → scan QR in **Expo Go** on your phone.'
      : (needsBackend
        ? 'Run `npx create-next-app@latest my-app --ts --tailwind` → add `.env.local` (gitignored!) → `npm run dev` on `localhost:3000`.'
        : 'Create an `index.html` or run `npm create vite@latest my-idea` → open `localhost:5173` → deploy free on Cloudflare Pages.');

    const rules = [
      '1. Keep `.env*` in `.gitignore` and NEVER place secret keys in browser or mobile app bundles.',
      '2. Explain every new `package.json` dependency before installing it—keep dependencies minimal.',
      '3. NEVER persist user data in server RAM variables (`let items = []`)—use Postgres/storage.'
    ];
    picks.forEach((p, idx) => rules.push(`${idx + 4}. ${p.rule}`));
    rules.push(`${rules.length + 1}. Before fixing any bug, write a failing unit test covering edge cases (\`0\`, \`null\`, empty), then fix until green.`);

    const agentsMd = `# AGENTS.md — My Custom Project Guardrails\n## Recommended Minimal Stack\n${stackItems.map(s => `- ${s}`).join('\n')}\n\n## Non-Negotiable Engineering Rules\n${rules.join('\n')}`;

    const nodeSet = new Set(['var', 'types', 'func', 'sec-basics', 'test-basics']);
    if (needsBackend) { nodeSet.add('api-routes'); nodeSet.add('json-schemas'); nodeSet.add('test-app'); }
    picks.forEach(p => p.nodes.forEach(nid => nodeSet.add(nid)));

    return { stackItems, firstCmd, agentsMd, highlightNodes: Array.from(nodeSet) };
  }

  function renderStartMode(main) {
    if (state.startSub === 'day0') {
      main.innerHTML = `
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div class="story-top">
            <div>
              <h2 class="ins-title">Day 0 Primer — Never Written Code Before?</h2>
              <p class="ins-summary">The 4 physical basics nobody explains before dropping you into cloud jargon.</p>
            </div>
            <button class="btn primary" id="go-bp-from-day0">Next: Blueprint My Idea →</button>
          </div>
          <div class="day0-grid">
            ${DATA.dayZero.map(d => `
              <div class="day0-card">
                <div class="day0-title">${esc(d.title)}</div>
                <div class="day0-analogy">${esc(d.analogy)}</div>
                <p class="day0-detail">${fmt(d.detail)}</p>
              </div>
            `).join('')}
          </div>
          <div class="mini-box ai">
            <div class="mini-h"><span class="dot" style="background:var(--primary,#6366f1)"></span>Your Calm First 15 Minutes</div>
            <p>1. Open the <strong>Map</strong> in 🌱 <strong>Beginner Calm (Rows 1–2)</strong> mode and try the interactive Variable & Function labs.<br/>2. Switch to <strong>Blueprint My Idea</strong> and uncheck all boxes to get a $0 single-page creative site starter prompt.</p>
          </div>
        </div>
      `;
      document.getElementById('go-bp-from-day0')?.addEventListener('click', () => { state.startSub = 'blueprint'; renderSubBar(); renderStartMode(main); });
      return;
    }

    if (state.startSub === 'triage') {
      const sym = DATA.symptoms.find(s => s.id === state.symptomId) || DATA.symptoms[0];
      const symNode = NODE_MAP.get(sym.nodeId);
      main.innerHTML = `
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <h2 class="ins-title">"My AI App Just Broke" — Symptom Triage</h2>
            <p class="ins-summary">Pick what went wrong to see the root architectural cause and copy the exact fix prompt.</p>
          </div>
          <div class="symptom-grid">
            ${DATA.symptoms.map(s => `<button class="symptom-btn ${s.id === sym.id ? 'active' : ''}" data-sym="${s.id}">${esc(s.label)}</button>`).join('')}
          </div>
          <div class="grid-2">
            <div class="mini-box">
              <div class="mini-h"><span class="dot" style="background:var(--warning,#f59e0b)"></span>Root Cause</div>
              <p>${fmt(sym.cause)}</p>
            </div>
            <div class="mini-box ai">
              <div class="mini-h"><span class="dot" style="background:var(--primary,#6366f1)"></span>Exact Fix Prompt to Paste</div>
              <p>${fmt(sym.fixPrompt)}</p>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn primary" id="copy-fix-btn">Copy Fix Prompt</button>
            ${symNode ? `<button class="btn" data-jump-sym="${symNode.id}">Study ${esc(symNode.title)} on Map →</button>` : ''}
          </div>
        </div>
      `;
      document.getElementById('copy-fix-btn')?.addEventListener('click', () => copyText(sym.fixPrompt, 'Fix prompt copied!'));
      main.querySelectorAll('[data-sym]').forEach(btn => btn.addEventListener('click', () => { state.symptomId = btn.dataset.sym; renderStartMode(main); }));
      main.querySelector('[data-jump-sym]')?.addEventListener('click', (e) => selectNode(e.currentTarget.dataset.jumpSym, null, true));
      return;
    }

    // Default: Blueprint My Idea (Dynamic Custom Stack + AGENTS.md + 4 Quick Presets)
    const bp = buildCustomBlueprint();
    main.innerHTML = `
      <div class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="story-top">
          <div>
            <h2 class="ins-title">Blueprint My Idea — Custom Stack & AGENTS.md</h2>
            <p class="ins-summary">Check what YOUR creative idea needs (or tap a preset below). We\'ll trim 59 services down to your minimal stack and generate custom AI guardrails.</p>
          </div>
          <div class="btn-row">
            <button class="btn" id="highlight-bp-btn">Show on Map →</button>
            <button class="btn primary" id="copy-bp-agents">Copy AGENTS.md</button>
          </div>
        </div>

        <div class="strip-row">
          <span class="strip-label">Quick Presets</span>
          <button class="step-chip" data-preset="">Creative 1-Pager ($0)</button>
          <button class="step-chip" data-preset="accounts,private-data">Weekend SaaS</button>
          <button class="step-chip" data-preset="accounts,private-data,ai-chat,rag-docs,slow-jobs">AI Tutor / App</button>
          <button class="step-chip" data-preset="accounts,private-data,uploads,mobile-app,payments">Mobile App w/ Friends</button>
        </div>

        <div class="bp-grid">
          ${DATA.blueprintFeatures.map(f => {
            const on = state.blueprintPicks.includes(f.id);
            return `<button class="bp-chip ${on ? 'active' : ''}" data-bp="${f.id}">${on ? '✓' : '+'} ${esc(f.label)}</button>`;
          }).join('')}
        </div>

        <div class="grid-2">
          <div class="mini-box">
            <div class="mini-h"><span class="dot" style="background:var(--success,#22c55e)"></span>Your Minimal Sensible Stack</div>
            <ul>${bp.stackItems.map(s => `<li>${fmt(s)}</li>`).join('')}</ul>
          </div>
          <div class="mini-box">
            <div class="mini-h"><span class="dot" style="background:var(--info,#38bdf8)"></span>Your 5-Minute First Step Tonight</div>
            <p>${fmt(bp.firstCmd)}</p>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:5px;">
          <div class="mini-h"><span class="dot" style="background:var(--primary,#6366f1)"></span>Your Tailored AGENTS.md (Paste into Cursor / Claude / T3 Code)</div>
          <pre class="agents-pre">${esc(bp.agentsMd)}</pre>
        </div>
      </div>
    `;

    main.querySelectorAll('[data-bp]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.dataset.bp;
      if (state.blueprintPicks.includes(id)) state.blueprintPicks = state.blueprintPicks.filter(x => x !== id);
      else state.blueprintPicks = [...state.blueprintPicks, id];
      renderStartMode(main);
    }));
    main.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
      const raw = btn.dataset.preset;
      state.blueprintPicks = raw ? raw.split(',') : [];
      renderStartMode(main);
    }));
    document.getElementById('copy-bp-agents')?.addEventListener('click', () => copyText(bp.agentsMd, 'Custom AGENTS.md copied!'));
    document.getElementById('highlight-bp-btn')?.addEventListener('click', () => {
      state.trackId = 'all';
      state.threadId = 'all';
      state.hideCloud = false;
      state.customBlueprintHighlight = bp.highlightNodes;
      state.selectedId = bp.highlightNodes[bp.highlightNodes.length - 1] || 'var';
      state.mode = 'atlas';
      render();
      setTimeout(() => scrollNodeIntoView(state.selectedId), 25);
    });
  }

  // ===== STORY MODE =====
  function renderStoryMode(main) {
    const story = DATA.stories.find(s => s.id === state.storyId) || DATA.stories[0];
    const step = story.steps[state.storyStep] || story.steps[0];
    const node = NODE_MAP.get(step.nodeId) || DATA.nodes[0];

    main.innerHTML = `
      <div class="card">
        <div class="graph-header">
          <div class="aha-banner">
            <span class="tag-pill">Story</span>
            <span><strong>${esc(story.title)}:</strong> ${esc(story.tagline)}</span>
          </div>
          <div class="btn-row">
            <div class="view-switch">
              <button class="${state.graphView === 'constellation' ? 'active' : ''}" data-gview="constellation">✦ Constellation</button>
              <button class="${state.graphView === 'grid' ? 'active' : ''}" data-gview="grid">⊞ Grid</button>
            </div>
            <div class="story-step-pills">
              ${story.steps.map((_, i) => `<button class="story-step-btn ${i === state.storyStep ? 'active' : (i < state.storyStep ? 'done' : '')}" data-sstep="${i}">${i + 1}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="${state.graphView === 'constellation' ? 'holo-stage holo-animate' : ''}">
          <div class="graph-scroll"><svg id="atlas-svg" role="img" aria-label="Story walkthrough path"></svg></div>
        </div>
      </div>

      <div class="card story-card">
        <div class="story-top">
          <div>
            <div class="ins-badges">
              <span class="badge">Step ${state.storyStep + 1} of ${story.steps.length}</span>
              <span class="badge"><span class="dot" style="background:${THREAD_MAP.get(node.thread)?.color || 'var(--primary)'}"></span>${esc(node.title)}</span>
            </div>
            <h2 class="ins-title">${esc(step.headline)}</h2>
          </div>
          <div class="btn-row">
            <button class="btn" id="story-prev" ${state.storyStep === 0 ? 'disabled style="opacity:0.4;cursor:default;"' : ''}>← Prev</button>
            <button class="btn primary" id="story-next">${state.storyStep < story.steps.length - 1 ? 'Next Step →' : 'Restart Story ↻'}</button>
            <button class="btn" data-open-node="${node.id}">Inspect ${esc(node.title)}</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="mini-box"><div class="mini-h"><span class="dot" style="background:var(--info,#38bdf8)"></span>What happens technically</div><p>${fmt(step.detail)}</p></div>
          <div class="mini-box ai"><div class="mini-h"><span class="dot" style="background:var(--primary,#6366f1)"></span>Everyday analogy</div><p>${fmt(step.analogy)}</p></div>
        </div>
      </div>
    `;

    main.querySelectorAll('[data-gview]').forEach(btn => btn.addEventListener('click', () => {
      state.graphView = btn.dataset.gview;
      renderStoryMode(main);
    }));
    renderActiveGraph(document.getElementById('atlas-svg'));
    if (state.graphView === 'grid') setTimeout(() => scrollNodeIntoView(step.nodeId), 20);

    main.querySelectorAll('[data-sstep]').forEach(b => b.addEventListener('click', () => { state.storyStep = Number(b.dataset.sstep); renderStoryMode(main); syncHash(); }));
    document.getElementById('story-prev')?.addEventListener('click', () => { if (state.storyStep > 0) { state.storyStep--; renderStoryMode(main); syncHash(); } });
    document.getElementById('story-next')?.addEventListener('click', () => { state.storyStep = (state.storyStep + 1) % story.steps.length; renderStoryMode(main); syncHash(); });
    main.querySelector('[data-open-node]')?.addEventListener('click', (e) => selectNode(e.currentTarget.dataset.openNode));
  }

  // ===== QUIZ, STACK CRITIQUE CHALLENGES & MASTERY REPORT =====
  function renderQuizMode(main) {
    if (state.quizSub === 'challenge') {
      const chal = DATA.stackChallenges[state.chalIdx] || DATA.stackChallenges[0];
      const sel = state.chalSelected[chal.id] || [];
      const graded = Boolean(state.chalGraded[chal.id]);

      const essentials = chal.options.filter(o => o.role === 'essential');
      const hitEss = essentials.filter(o => sel.includes(o.id)).length;
      const badPicks = chal.options.filter(o => (o.role === 'overkill' || o.role === 'trap') && sel.includes(o.id)).length;

      main.innerHTML = `
        <div class="card quiz-wrap">
          <div class="story-top">
            <div class="pill-group">
              ${DATA.stackChallenges.map((c, i) => `<button class="pill ${i === state.chalIdx ? 'active' : ''}" data-cidx="${i}">Challenge ${i + 1}: ${esc(c.title.split(' ')[0])}</button>`).join('')}
            </div>
            <div class="btn-row">
              <button class="btn" id="chal-reset">Reset</button>
              <button class="btn primary" id="chal-grade">${graded ? 'Re-Critique' : 'Critique My Stack'}</button>
            </div>
          </div>

          <div>
            <h2 class="ins-title">${esc(chal.title)}</h2>
            <p class="ins-summary">${esc(chal.brief)}</p>
          </div>

          <div class="chal-grid">
            ${chal.options.map(o => {
              const isSel = sel.includes(o.id);
              let cls = isSel ? 'selected' : '';
              let tag = isSel ? '✓ Picked' : 'Click to pick';
              if (graded) {
                if ((o.role === 'essential' || o.role === 'good') && isSel) { cls = 'good'; tag = o.role === 'essential' ? '✓ Essential!' : '✓ Smart add'; }
                else if (o.role === 'essential' && !isSel) { cls = 'missed'; tag = '⚠ Missing essential'; }
                else if ((o.role === 'overkill' || o.role === 'trap') && isSel) { cls = 'bad'; tag = o.role === 'trap' ? '✗ Dangerous trap' : '✗ Overkill'; }
                else { cls = ''; tag = o.role === 'overkill' || o.role === 'trap' ? '✓ Rightly skipped' : 'Optional'; }
              }
              return `
                <button class="chal-tile ${cls}" data-ctile="${o.id}">
                  <span>${esc(o.label)}</span>
                  <span class="chal-note" style="font-weight:600;">${tag}</span>
                  ${graded ? `<span class="chal-note">${esc(o.why)}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>

          ${graded ? `
            <div class="mini-box ai">
              <div class="mini-h"><span class="dot" style="background:var(--primary,#6366f1)"></span>Architecture Verdict</div>
              <p>You nailed <strong>${hitEss}/${essentials.length} essential primitives</strong> and triggered <strong>${badPicks} overkill/trap pick${badPicks === 1 ? '' : 's'}</strong>. ${hitEss === essentials.length && badPicks === 0 ? 'Clean, proportional architecture—ready to ship!' : 'Check the amber (missing) and red (overkill/trap) notes above, then refine your stack.'}</p>
            </div>
          ` : ''}
        </div>
      `;

      main.querySelectorAll('[data-cidx]').forEach(b => b.addEventListener('click', () => { state.chalIdx = Number(b.dataset.cidx); renderQuizMode(main); }));
      main.querySelectorAll('[data-ctile]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.ctile;
        const next = sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id];
        state.chalSelected[chal.id] = next;
        state.chalGraded[chal.id] = false;
        renderQuizMode(main);
      }));
      document.getElementById('chal-grade')?.addEventListener('click', () => { state.chalGraded[chal.id] = true; renderQuizMode(main); });
      document.getElementById('chal-reset')?.addEventListener('click', () => { state.chalSelected[chal.id] = []; state.chalGraded[chal.id] = false; renderQuizMode(main); });
      return;
    }

    if (state.quizSub === 'mastery') {
      const gotNodes = DATA.nodes.filter(n => state.progress[n.id] === 'got');
      const revNodes = DATA.nodes.filter(n => state.progress[n.id] === 'revisit');
      const qAnswered = Object.keys(state.quizPicked).length;
      const qCorrect = DATA.quizzes.filter(q => state.quizPicked[q.id] !== undefined && q.options[state.quizPicked[q.id]]?.correct).length;
      const cPassed = DATA.stackChallenges.filter(c => {
        if (!state.chalGraded[c.id]) return false;
        const s = state.chalSelected[c.id] || [];
        const essOk = c.options.filter(o => o.role === 'essential').every(o => s.includes(o.id));
        const noBad = c.options.filter(o => o.role === 'overkill' || o.role === 'trap').every(o => !s.includes(o.id));
        return essOk && noBad;
      }).length;

      const reportMd = `# Groundwork Mastery Report\n- Concepts Mastered ("Got it"): ${gotNodes.length}/${DATA.nodes.length}${gotNodes.length ? ` (${gotNodes.map(n => n.title).join(', ')})` : ''}\n- Flagged to Revisit: ${revNodes.length}${revNodes.length ? ` (${revNodes.map(n => n.title).join(', ')})` : ''}\n- Decision Quiz Score: ${qCorrect}/${qAnswered} answered (${DATA.quizzes.length} total)\n- Stack Critique Challenges Passed: ${cPassed}/${DATA.stackChallenges.length}`;

      main.innerHTML = `
        <div class="card quiz-wrap">
          <div class="story-top">
            <div>
              <h2 class="ins-title">My Learning & Mastery Report</h2>
              <p class="ins-summary">Track progress across concepts, judgment quizzes, and stack critiques—exportable for mentors or class check-ins.</p>
            </div>
            <button class="btn primary" id="copy-report-btn">Copy Markdown Report</button>
          </div>
          <div class="grid-2">
            <div class="mini-box"><div class="mini-h"><span class="dot" style="background:var(--success,#22c55e)"></span>Concepts Marked "Got it"</div><p><strong>${gotNodes.length} / ${DATA.nodes.length}</strong> nodes explored & understood.</p></div>
            <div class="mini-box"><div class="mini-h"><span class="dot" style="background:var(--info,#38bdf8)"></span>Judgment & Challenges</div><p>Quiz: <strong>${qCorrect}/${qAnswered}</strong> · Stack Critiques Passed: <strong>${cPassed}/${DATA.stackChallenges.length}</strong></p></div>
          </div>
          <pre class="agents-pre">${esc(reportMd)}</pre>
        </div>
      `;
      document.getElementById('copy-report-btn')?.addEventListener('click', () => copyText(reportMd, 'Mastery report copied!'));
      return;
    }

    // Default: Scenario Quiz
    const q = DATA.quizzes[state.quizIdx] || DATA.quizzes[0];
    const picked = state.quizPicked[q.id];
    const answered = picked !== undefined;
    const relNode = NODE_MAP.get(q.relatedNode);
    const qAnswered = Object.keys(state.quizPicked).length;
    const qCorrect = DATA.quizzes.filter(x => state.quizPicked[x.id] !== undefined && x.options[state.quizPicked[x.id]]?.correct).length;

    main.innerHTML = `
      <div class="card quiz-wrap">
        <div class="story-top">
          <div class="pill-group">
            ${DATA.quizzes.map((item, i) => {
              const p = state.quizPicked[item.id];
              const dotColor = p === undefined ? 'var(--border,#666)' : (item.options[p].correct ? 'var(--success,#22c55e)' : 'var(--destructive,#ef4444)');
              return `<button class="pill ${i === state.quizIdx ? 'active' : ''}" data-qidx="${i}"><span class="dot" style="background:${dotColor}"></span>Q${i + 1}</button>`;
            }).join('')}
            <span class="tag-pill">Score: ${qCorrect}/${qAnswered}</span>
          </div>
          <div class="btn-row">
            <button class="btn" id="q-prev" ${state.quizIdx === 0 ? 'disabled style="opacity:0.4;cursor:default;"' : ''}>← Prev</button>
            <button class="btn primary" id="q-next">${state.quizIdx < DATA.quizzes.length - 1 ? 'Next →' : 'Q1 ↻'}</button>
          </div>
        </div>

        <p class="quiz-scenario">${fmt(q.scenario)}</p>

        <div class="quiz-options">
          ${q.options.map((opt, idx) => {
            let cls = '', prefix = '';
            if (answered) {
              if (opt.correct) { cls = 'correct'; prefix = '✓ '; }
              else if (idx === picked) { cls = 'wrong'; prefix = '✗ '; }
            }
            return `
              <button class="quiz-opt ${cls}" data-opt="${idx}">
                <span style="font-weight:600;">${prefix}${fmt(opt.label)}</span>
                ${answered ? `<span class="quiz-why">${fmt(opt.why)}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        ${answered && relNode ? `
          <div class="strip-row" style="padding-top:6px;border-top:1px solid var(--border,rgba(128,128,128,0.16));">
            <span class="strip-label">Explore on Map</span>
            <button class="btn" data-jump-atlas="${relNode.id}">Open ${esc(relNode.title)} →</button>
          </div>
        ` : ''}
      </div>
    `;

    main.querySelectorAll('[data-qidx]').forEach(btn => btn.addEventListener('click', () => { state.quizIdx = Number(btn.dataset.qidx); renderQuizMode(main); syncHash(); }));
    main.querySelectorAll('[data-opt]').forEach(btn => btn.addEventListener('click', () => { state.quizPicked[q.id] = Number(btn.dataset.opt); renderQuizMode(main); }));
    document.getElementById('q-prev')?.addEventListener('click', () => { if (state.quizIdx > 0) { state.quizIdx--; renderQuizMode(main); syncHash(); } });
    document.getElementById('q-next')?.addEventListener('click', () => { state.quizIdx = (state.quizIdx + 1) % DATA.quizzes.length; renderQuizMode(main); syncHash(); });
    main.querySelector('[data-jump-atlas]')?.addEventListener('click', (e) => selectNode(e.currentTarget.dataset.jumpAtlas));
  }

  // ===== SERVICES, TIE-BREAKERS & BUZZWORD GLOSSARY =====
  function renderCatalogMode(main) {
    const q = state.catalogQuery.trim().toLowerCase();

    if (state.catalogSub === 'compare') {
      main.innerHTML = `
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div class="story-top">
            <div>
              <h2 class="ins-title">Side-by-Side Decision Tie-Breakers</h2>
              <p class="ins-summary">Stop second-guessing overlapping tools—use these quick rules to pick one default and build.</p>
            </div>
            <button class="btn primary" id="go-recipes-btn">Blueprint My Idea →</button>
          </div>
          ${DATA.tieBreakers.map(tb => `
            <div class="tie-box">
              <div class="story-top">
                <span class="tie-title">${esc(tb.title)}</span>
                <button class="btn" style="font-size:11px;padding:3px 8px;" data-open-tie="${tb.nodeId}">Open Pillar →</button>
              </div>
              <table class="tie-table">
                <thead><tr><th>Pick</th><th>Best when</th><th>Skip if</th></tr></thead>
                <tbody>${tb.rows.map(r => `<tr><td><strong>${esc(r.pick)}</strong></td><td>${fmt(r.bestFor)}</td><td>${fmt(r.skipIf)}</td></tr>`).join('')}</tbody>
              </table>
            </div>
          `).join('')}
        </div>
      `;
      document.getElementById('go-recipes-btn')?.addEventListener('click', () => { state.mode = 'start'; state.startSub = 'blueprint'; render(); });
      main.querySelectorAll('[data-open-tie]').forEach(btn => btn.addEventListener('click', () => selectNode(btn.dataset.openTie, null, true)));
      return;
    }

    if (state.catalogSub === 'glossary') {
      const buzz = DATA.buzzwords.filter(b => !q || `${b.term} ${b.meaning}`.toLowerCase().includes(q));
      main.innerHTML = `
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div class="story-top">
            <div>
              <h2 class="ins-title">Plain-English Buzzword Glossary (${buzz.length} terms)</h2>
              <p class="ins-summary">Click any card to jump straight to where it lives on the Map.</p>
            </div>
            <button class="btn" id="gloss-add-btn">+ Add Buzzword</button>
          </div>
          <div class="glossary-grid">
            ${buzz.map(b => {
              const node = NODE_MAP.get(b.nodeId);
              const color = node ? (THREAD_MAP.get(node.thread)?.color || 'var(--primary)') : 'var(--primary)';
              return `
                <button class="gloss-card" data-gbuzz="${esc(b.term)}" data-gnode="${b.nodeId}">
                  <div class="svc-card-top">
                    <span class="svc-card-name" style="display:flex;align-items:center;gap:6px;"><span class="dot" style="background:${color}"></span>${esc(b.term)}</span>
                    <span class="svc-card-cat">${node ? esc(node.title) : 'Map'}</span>
                  </div>
                  <p class="svc-card-desc">${esc(b.meaning)}</p>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
      document.getElementById('gloss-add-btn')?.addEventListener('click', () => { state.mode = 'studio'; state.studioTab = 'buzzword'; render(); });
      main.querySelectorAll('[data-gnode]').forEach(card => card.addEventListener('click', () => {
        state.activeBuzzword = DATA.buzzwords.find(x => x.term === card.dataset.gbuzz) || null;
        selectNode(card.dataset.gnode, null, true);
      }));
      return;
    }

    const list = DATA.services.filter(s => {
      const okThread = state.catalogThread === 'all' || s.thread === state.catalogThread;
      const okQuery = !q || `${s.name} ${s.category} ${s.tag} ${s.summary} ${s.analogy || ''}`.toLowerCase().includes(q);
      return okThread && okQuery;
    });

    main.innerHTML = `
      <div class="card" style="display:flex;flex-direction:column;gap:11px;">
        <div class="story-top">
          <div>
            <h2 class="ins-title">Service Decision Directory (${list.length} of ${DATA.services.length})</h2>
            <p class="ins-summary">Filter by pillar, switch to Compare Tie-Breakers above, or click any service for full trade-offs.</p>
          </div>
          <button class="btn primary" id="cat-add-btn">+ Add Service</button>
        </div>
        <div class="pill-group">
          ${DATA.threads.map(t => `<button class="pill ${state.catalogThread === t.id ? 'active' : ''}" data-cat-thread="${t.id}">${t.id !== 'all' ? `<span class="dot" style="background:${t.color}"></span>` : ''}${t.id === 'all' ? 'All Pillars' : esc(t.name)}</button>`).join('')}
        </div>
        <div class="catalog-grid">
          ${list.map(s => {
            const color = THREAD_MAP.get(s.thread)?.color || 'var(--primary)';
            return `
              <div class="svc-card" data-open-svc="${s.id}" data-open-node="${s.nodeId}">
                <div class="svc-card-top">
                  <span class="svc-card-name" style="display:flex;align-items:center;gap:6px;"><span class="dot" style="background:${color}"></span>${esc(s.name)}</span>
                  <span class="svc-card-cat">${esc(s.category)}</span>
                </div>
                <p class="svc-card-desc">${fmt(state.lang === 'analogy' ? (s.analogy || s.summary) : s.summary)}</p>
                <div class="svc-card-rule"><strong style="color:var(--success,#22c55e);">Use when:</strong> ${fmt(s.when[0])}</div>
                <div class="svc-card-rule"><strong style="color:var(--warning,#f59e0b);">Skip when:</strong> ${fmt(s.avoid)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.getElementById('cat-add-btn')?.addEventListener('click', () => { state.mode = 'studio'; state.studioTab = 'service'; render(); });
    main.querySelectorAll('[data-cat-thread]').forEach(btn => btn.addEventListener('click', () => { state.catalogThread = btn.dataset.catThread; renderCatalogMode(main); }));
    main.querySelectorAll('[data-open-svc]').forEach(card => card.addEventListener('click', () => selectNode(card.dataset.openNode, card.dataset.openSvc, true)));
  }

  // ===== CREATOR STUDIO =====
  function renderStudioMode(main) {
    let bodyHtml = '';
    if (state.studioTab === 'service') {
      const currentNode = NODE_MAP.get(state.selectedId);
      const defaultThread = currentNode ? currentNode.thread : PILLARS[0].id;
      bodyHtml = `
        <form class="studio-form" id="add-svc-form">
          <div class="form-grid">
            <div class="field"><label>Service / Tool Name *</label><input name="name" required placeholder="e.g. Flutter, Cypress, GraphQL..." /></div>
            <div class="field"><label>Pillar / Vertical *</label><select name="thread">${PILLARS.map(p => `<option value="${p.id}" ${p.id === defaultThread ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
            <div class="field"><label>Category Tag *</label><input name="category" required placeholder="e.g. Mobile Framework, Security Scanner" /></div>
            <div class="field"><label>Docs URL (optional)</label><input name="url" type="url" placeholder="https://..." /></div>
            <div class="field full"><label>Everyday Analogy / Summary *</label><input name="analogy" required placeholder="Explain clearly for a beginner..." /></div>
            <div class="field"><label>When to use it *</label><textarea name="when" required placeholder="What problem triggers reaching for this?"></textarea></div>
            <div class="field"><label>When to skip / watch out *</label><textarea name="avoid" required placeholder="When a simpler tool wins..."></textarea></div>
            <div class="field"><label>Why it matters</label><input name="why" placeholder="Core trade-off or benefit" /></div>
            <div class="field"><label>Directing AI with this</label><input name="aiTip" placeholder="Best instruction for AI agents" /></div>
          </div>
          <div class="btn-row"><button type="submit" class="btn primary">+ Add Service to Map</button></div>
        </form>
      `;
    } else if (state.studioTab === 'pillar') {
      bodyHtml = `
        <form class="studio-form" id="add-pillar-form">
          <div class="form-grid">
            <div class="field"><label>New Tech Pillar Name *</label><input name="name" required placeholder="e.g. Game Dev, Hardware & IoT, Data Eng..." /></div>
            <div class="field"><label>Accent Color</label><select name="color">${PALETTE.map(c => `<option value="${c.value}">${c.label}</option>`).join('')}</select></div>
            <div class="field full"><label>One-Line "Big Idea" Analogy *</label><input name="aha" required placeholder="How does a beginner idea scale up to production?" /></div>
            <div class="field"><label>Row 1 · Code Basic *</label><input name="r1" required placeholder="e.g. Game Loop & FPS" /></div>
            <div class="field"><label>Row 2 · App Mechanic *</label><input name="r2" required placeholder="e.g. Physics & Input" /></div>
            <div class="field"><label>Row 3 · System Pillar *</label><input name="r3" required placeholder="e.g. Engines & Multiplayer" /></div>
            <div class="field"><label>First Service / Tool (optional)</label><input name="firstTool" placeholder="e.g. Godot / Unity" /></div>
          </div>
          <div class="btn-row"><button type="submit" class="btn primary">+ Create 4-Altitude Pillar</button></div>
        </form>
      `;
    } else if (state.studioTab === 'buzzword') {
      bodyHtml = `
        <form class="studio-form" id="add-buzz-form">
          <div class="form-grid">
            <div class="field"><label>Buzzword / Acronym *</label><input name="term" required placeholder="e.g. GraphQL, Zero Trust, WebAssembly..." /></div>
            <div class="field"><label>Links to Concept Node *</label><select name="nodeId">${DATA.nodes.map(n => `<option value="${n.id}">${esc(THREAD_MAP.get(n.thread)?.name)} → ${esc(n.title)}</option>`).join('')}</select></div>
            <div class="field full"><label>Plain-English Explanation *</label><textarea name="meaning" required placeholder="Demystify it in one crisp sentence..."></textarea></div>
          </div>
          <div class="btn-row"><button type="submit" class="btn primary">+ Add to Buzzword Glossary</button></div>
        </form>
      `;
    } else if (state.studioTab === 'io') {
      bodyHtml = `
        <div class="studio-form">
          <p class="ins-summary" style="margin:0;">Export custom pillars, services, and buzzwords as JSON to share with colleagues or commit into <code>data/curriculum.js</code>.</p>
          <div class="field full"><label>Custom Curriculum JSON</label><textarea id="io-json" style="min-height:140px;font-family:var(--font-mono,monospace);font-size:11px;">${esc(JSON.stringify(customData, null, 2))}</textarea></div>
          <div class="btn-row">
            <button class="btn primary" id="io-copy">Copy JSON</button>
            <button class="btn" id="io-import">Import Pasted JSON</button>
            <button class="btn danger" id="io-reset" style="margin-left:auto;">Reset Custom Additions</button>
          </div>
        </div>
      `;
    }

    const customCount = customData.threads.length + customData.services.length + customData.buzzwords.length;
    const customListHtml = customCount ? `
      <div class="footer-strip">
        <span class="strip-label">Your Custom Additions (${customCount})</span>
        <div class="custom-list">
          ${customData.threads.map(t => `<div class="custom-row"><span><strong>Pillar:</strong> ${esc(t.name)}</span><button class="btn danger" data-del-thread="${t.id}">Remove</button></div>`).join('')}
          ${customData.services.map(s => `<div class="custom-row"><span><strong>Service:</strong> ${esc(s.name)} <span style="color:var(--muted-foreground,#888);">(${esc(s.category)})</span></span><button class="btn danger" data-del-svc="${s.id}">Remove</button></div>`).join('')}
          ${customData.buzzwords.map((b, i) => `<div class="custom-row"><span><strong>Buzzword:</strong> ${esc(b.term)}</span><button class="btn danger" data-del-buzz="${i}">Remove</button></div>`).join('')}
        </div>
      </div>
    ` : '';

    main.innerHTML = `
      <div class="card studio-wrap">
        <div>
          <h2 class="ins-title">Extensible Curriculum Studio</h2>
          <p class="ins-summary">Add any tech topic, vertical pillar, service, or buzzword—saved locally in your browser and exportable as JSON.</p>
        </div>
        ${bodyHtml}
        ${customListHtml}
      </div>
    `;

    document.getElementById('add-svc-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const threadId = fd.get('thread');
      const svcNode = DATA.nodes.find(n => n.thread === threadId && n.row === 3);
      if (!svcNode) return;
      const newSvc = {
        id: 'custom-svc-' + slug(fd.get('name')) + '-' + Date.now().toString(36),
        nodeId: svcNode.id, thread: threadId,
        category: String(fd.get('category')).trim(), name: String(fd.get('name')).trim(), tag: String(fd.get('category')).trim(),
        analogy: String(fd.get('analogy')).trim(), summary: String(fd.get('analogy')).trim(),
        when: [String(fd.get('when')).trim()],
        why: String(fd.get('why') || 'Chosen for clear fit with the problem shape.').trim(),
        avoid: String(fd.get('avoid')).trim(),
        aiTip: String(fd.get('aiTip') || 'Explain constraints to AI before adopting this tool.').trim(),
        url: String(fd.get('url') || '').trim()
      };
      customData.services.push(newSvc);
      saveJson(CUSTOM_KEY, customData);
      rebuildData();
      showToast(`Added "${newSvc.name}"!`);
      selectNode(svcNode.id, newSvc.id, true);
    });

    document.getElementById('add-pillar-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = String(fd.get('name')).trim();
      const tid = 'custom-' + slug(name) + '-' + Date.now().toString(36).slice(-3);
      const aha = String(fd.get('aha')).trim();
      const r1 = String(fd.get('r1')).trim(), r2 = String(fd.get('r2')).trim(), r3 = String(fd.get('r3')).trim();
      const firstTool = String(fd.get('firstTool') || '').trim();
      customData.threads.push({ id: tid, name, color: fd.get('color'), aha, ahaAnalogy: aha });
      const n1 = `${tid}-r1`, n2 = `${tid}-r2`, n3 = `${tid}-r3`, n4 = `${tid}-svc`;
      customData.nodes.push(
        { id: n1, thread: tid, row: 0, title: r1, sub: 'Code foundation', analogyTitle: r1, analogySummary: aha, summary: `${r1} — foundational building block of ${name}.`, when: [`Learning the core basics of ${name}.`], why: aha, avoid: 'Skipping straight to heavy frameworks.', aiTip: `Ask AI for a 10-line minimal example of ${r1}.` },
        { id: n2, thread: tid, row: 1, title: r2, sub: 'App layer', analogyTitle: r2, analogySummary: aha, summary: `${r2} — how ${name} shows up inside apps.`, when: [`Applying ${name} in a live project.`], why: aha, avoid: 'Over-complicating before you have users.', aiTip: `Ask AI how ${r2} connects cleanly to APIs and tests.` },
        { id: n3, thread: tid, row: 2, title: r3, sub: 'System architecture', analogyTitle: r3, analogySummary: aha, summary: `${r3} — architectural trade-offs for ${name}.`, when: [`Making structural choices for ${name}.`], why: aha, avoid: 'Copying enterprise scale too early.', aiTip: `Ask AI to compare 2–3 trade-offs for ${r3}.` },
        { id: n4, thread: tid, row: 3, title: name, sub: firstTool ? '1 tool to compare' : 'Add tools here', analogyTitle: `${name} Tools`, analogySummary: `Real-world tools in ${name}.`, summary: `Curated tools for ${name}.` }
      );
      if (firstTool) {
        customData.services.push({ id: 'custom-svc-' + slug(firstTool) + '-' + Date.now().toString(36), nodeId: n4, thread: tid, category: name, name: firstTool, tag: `${name} starter tool`, analogy: `A go-to tool in ${name}.`, summary: `${firstTool} — curated tool for ${name}.`, when: [`Building projects in ${name}.`], why: 'Strong ecosystem.', avoid: 'Using when simpler built-ins work.', aiTip: `Specify ${firstTool} when prompting AI.` });
      }
      saveJson(CUSTOM_KEY, customData);
      rebuildData();
      state.trackId = 'all';
      showToast(`Created new pillar "${name}"!`);
      selectNode(n1, null, true);
    });

    document.getElementById('add-buzz-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const b = { term: String(fd.get('term')).trim(), meaning: String(fd.get('meaning')).trim(), nodeId: fd.get('nodeId') };
      customData.buzzwords.push(b);
      saveJson(CUSTOM_KEY, customData);
      rebuildData();
      state.activeBuzzword = b;
      showToast(`Added buzzword "${b.term}"!`);
      selectNode(b.nodeId, null, true);
    });

    document.getElementById('io-copy')?.addEventListener('click', () => copyText(document.getElementById('io-json').value, 'Custom JSON copied!'));
    document.getElementById('io-import')?.addEventListener('click', () => {
      try {
        const parsed = JSON.parse(document.getElementById('io-json').value);
        customData.threads = Array.isArray(parsed.threads) ? parsed.threads : [];
        customData.nodes = Array.isArray(parsed.nodes) ? parsed.nodes : [];
        customData.services = Array.isArray(parsed.services) ? parsed.services : [];
        customData.buzzwords = Array.isArray(parsed.buzzwords) ? parsed.buzzwords : [];
        saveJson(CUSTOM_KEY, customData);
        rebuildData();
        showToast('Imported custom curriculum!');
        render();
      } catch { showToast('Invalid JSON format.'); }
    });
    document.getElementById('io-reset')?.addEventListener('click', () => {
      customData.threads = []; customData.nodes = []; customData.services = []; customData.buzzwords = [];
      saveJson(CUSTOM_KEY, customData);
      rebuildData();
      state.selectedId = 'var';
      showToast('Reset to built-in 8-pillar curriculum.');
      render();
    });
    main.querySelectorAll('[data-del-thread]').forEach(btn => btn.addEventListener('click', () => {
      const tid = btn.dataset.delThread;
      customData.threads = customData.threads.filter(t => t.id !== tid);
      customData.nodes = customData.nodes.filter(n => n.thread !== tid);
      customData.services = customData.services.filter(s => s.thread !== tid);
      saveJson(CUSTOM_KEY, customData);
      rebuildData();
      if (!NODE_MAP.has(state.selectedId)) state.selectedId = 'var';
      render();
    }));
    main.querySelectorAll('[data-del-svc]').forEach(btn => btn.addEventListener('click', () => { customData.services = customData.services.filter(s => s.id !== btn.dataset.delSvc); saveJson(CUSTOM_KEY, customData); rebuildData(); render(); }));
    main.querySelectorAll('[data-del-buzz]').forEach(btn => btn.addEventListener('click', () => { customData.buzzwords.splice(Number(btn.dataset.delBuzz), 1); saveJson(CUSTOM_KEY, customData); rebuildData(); render(); }));
  }

  function renderFooter() {
    const f = document.getElementById('meta-footer');
    f.innerHTML = `
      <span>v${esc(DATA.meta.version)} · ${PILLARS.length} pillars · ${DATA.nodes.length} concepts · ${DATA.services.length} services · ${DATA.buzzwords.length} buzzwords · <button type="button" class="gloss-term" id="reopen-welcome">Starter Guide</button></span>
      <span class="toast" id="toast-el">${esc(state.toastMsg)}</span>
    `;
    document.getElementById('reopen-welcome')?.addEventListener('click', () => { state.showWelcome = true; renderWelcome(); });
  }

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (state.mode === 'atlas') {
      const curr = NODE_MAP.get(state.selectedId);
      const visible = getVisiblePillars();
      const maxRows = getVisibleRows();
      if (!curr) return;
      const currCol = visible.findIndex(p => p.id === curr.thread);
      if (currCol === -1) return;
      let dc = 0, dr = 0;
      if (e.key === 'ArrowRight') dc = 1;
      else if (e.key === 'ArrowLeft') dc = -1;
      else if (e.key === 'ArrowDown') dr = 1;
      else if (e.key === 'ArrowUp') dr = -1;
      else return;
      e.preventDefault();
      const nextThread = visible[(currCol + dc + visible.length) % visible.length].id;
      const nextRow = (curr.row + dr + maxRows) % maxRows;
      const target = DATA.nodes.find(n => n.thread === nextThread && n.row === nextRow);
      if (target) selectNode(target.id, null, true);
    } else if (state.mode === 'story') {
      const story = DATA.stories.find(s => s.id === state.storyId) || DATA.stories[0];
      if (e.key === 'ArrowRight') { state.storyStep = (state.storyStep + 1) % story.steps.length; renderMain(); }
      else if (e.key === 'ArrowLeft' && state.storyStep > 0) { state.storyStep--; renderMain(); }
    }
  });

  function render() {
    renderWelcome();
    renderNav();
    renderSubBar();
    renderBuzzwordBanner();
    renderMain();
    renderFooter();
  }

  readHash();
  render();
})();
