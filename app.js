(function () {
  const BASE = window.ATLAS_DATA;
  const PROGRESS_KEY = 'groundwork-progress-v1';
  const CUSTOM_KEY = 'groundwork-custom-v1';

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

  // Optional Web Audio crystalline micro-acoustics (muted by default!)
  let audioCtx = null;
  function playTone(freq1, freq2, durSec = 0.06, vol = 0.03) {
    if (!state.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      const now = audioCtx.currentTime;
      osc.frequency.setValueAtTime(freq1, now);
      osc.frequency.exponentialRampToValueAtTime(freq2, now + durSec);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + durSec + 0.01);
    } catch { /* ignore */ }
  }

  const customData = loadJson(CUSTOM_KEY, { threads: [], nodes: [], services: [], buzzwords: [] });

  let DATA = null;
  let PILLARS = [];
  let NODE_MAP = new Map();
  let THREAD_MAP = new Map();
  let TRACK_MAP = new Map();
  let SERVICES_BY_NODE = new Map();
  let ROSETTA_BY_THREAD = new Map();
  let ROSETTA_MAP = new Map();
  let TIE_MAP = new Map();
  let BUZZ_MAP = new Map();

  const CLOUD_META = {
    indie: { id: 'indie', label: 'Indie', full: 'Indie / Modern', color: 'var(--primary, #6366f1)' },
    aws: { id: 'aws', label: 'AWS', full: 'Amazon Web Services', color: 'var(--warning, #f59e0b)' },
    azure: { id: 'azure', label: 'Azure', full: 'Microsoft Azure', color: 'var(--info, #38bdf8)' },
    gcp: { id: 'gcp', label: 'GCP', full: 'Google Cloud', color: 'var(--chart-2, #34d399)' }
  };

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
      cloudRosetta: BASE.cloudRosetta || [],
      threads, nodes, services, buzzwords,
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
    ROSETTA_BY_THREAD = new Map();
    ROSETTA_MAP = new Map();
    DATA.cloudRosetta.forEach(r => {
      ROSETTA_MAP.set(r.id, r);
      if (!ROSETTA_BY_THREAD.has(r.thread)) ROSETTA_BY_THREAD.set(r.thread, []);
      ROSETTA_BY_THREAD.get(r.thread).push(r);
    });
  }

  rebuildData();

  const state = {
    mode: 'atlas',              // 'atlas' | 'start' | 'story' | 'quiz' | 'catalog' | 'studio'
    graphView: 'constellation', // 'constellation' | 'grid'
    zoomLevel: 'galaxy',        // 'galaxy' | 'pillar' | 'services'
    cloudLens: 'indie',         // 'indie' | 'aws' | 'azure' | 'gcp'
    selectedRosettaId: null,
    sheetTab: 'understand',     // 'understand' | 'lab' | 'ai'
    startSub: 'blueprint',      // 'day0' | 'blueprint' | 'triage'
    quizSub: 'quiz',            // 'quiz' | 'challenge' | 'mastery'
    catalogSub: 'clouds',       // 'clouds' | 'services' | 'compare' | 'glossary'
    studioTab: 'service',       // 'service' | 'pillar' | 'buzzword' | 'io'
    lang: 'analogy',
    soundOn: false,
    cmdkOpen: false,
    cmdkQuery: '',
    cmdkIdx: 0,
    threadId: 'all',
    trackId: 'all',
    customBlueprintHighlight: null,
    hideCloud: false,
    selectedId: 'var',
    selectedServiceId: 'postgres',
    hoveredId: null,
    demoIdx: 0,
    // Hands-on live lab state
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
    chalSelected: {},
    chalGraded: {},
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

  const INLINE_TERMS = ['SQL Injection', 'TestFlight', 'Idempotency', 'Serverless', 'localhost', 'package.json', 'Webhook', 'CORS', 'IDOR', 'ORM', 'RLS', 'WAF', 'RAG', 'XSS', 'JWT', 'PWA', 'OTA', 'IAP', 'CDN', 'RAM', 'CI/CD'];
  const INLINE_RE = new RegExp(`\\b(${INLINE_TERMS.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g');

  function fmt(s) {
    const escaped = esc(s);
    const parts = escaped.split(/(`[^`]+`)/g);
    const seen = new Set();
    return parts.map(part => {
      if (part.startsWith('`') && part.endsWith('`')) return `<code class="ic">${part.slice(1, -1)}</code>`;
      let out = part.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      out = out.replace(INLINE_RE, (match) => {
        const key = match.toLowerCase();
        if (seen.has(key)) return match;
        seen.add(key);
        return `<button type="button" class="gloss-term" data-inline-term="${esc(match)}" title="Explain ${esc(match)}">${match}</button>`;
      });
      return out;
    }).join('');
  }

  function slug(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('item-' + Date.now());
  }

  function copyText(text, msg) {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => showToast(msg));
    else showToast(msg);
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
    }, 2400);
  }

  function getVisiblePillars() {
    if (state.mode === 'story') return PILLARS;
    const track = TRACK_MAP.get(state.trackId);
    if (track && track.focusThreads) return track.focusThreads.map(id => THREAD_MAP.get(id)).filter(Boolean);
    return PILLARS;
  }

  function getVisibleRows() {
    return (state.mode === 'atlas' && state.hideCloud) ? 2 : 4;
  }

  let shouldRackFocus = false;

  function setZoom(level) {
    if (level === state.zoomLevel) return;
    const order = { galaxy: 0, pillar: 1, services: 2 };
    playTone(order[level] > order[state.zoomLevel] ? 420 : 640, order[level] > order[state.zoomLevel] ? 680 : 400, 0.085, 0.03);
    state.zoomLevel = level;
    shouldRackFocus = true;
    if (level === 'services') {
      const curr = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
      const svcNode = DATA.nodes.find(n => n.thread === curr.thread && n.row === 3);
      if (svcNode) {
        state.selectedId = svcNode.id;
        const svcs = SERVICES_BY_NODE.get(svcNode.id) || [];
        if (svcs.length && !svcs.some(s => s.id === state.selectedServiceId)) state.selectedServiceId = svcs[0].id;
      }
    }
    renderMain();
  }

  function selectNode(nodeId, serviceId = null, zoomOverride = null) {
    const node = NODE_MAP.get(nodeId);
    if (!node) return;
    playTone(860, 1180, 0.045, 0.025);
    state.mode = 'atlas';
    state.selectedId = nodeId;
    state.demoIdx = 0;
    if (zoomOverride && zoomOverride !== state.zoomLevel) {
      state.zoomLevel = zoomOverride;
      shouldRackFocus = true;
    }
    if (node.row >= 2 && state.hideCloud) state.hideCloud = false;
    if (!getVisiblePillars().some(p => p.id === node.thread)) state.trackId = 'all';
    const svcs = SERVICES_BY_NODE.get(nodeId) || [];
    if (svcs.length) {
      state.selectedServiceId = (serviceId && svcs.some(s => s.id === serviceId)) ? serviceId : svcs[0].id;
    }
    // If user is on "Try It Live" tab but new node has no lab/demo, return cleanly to "Understand"
    const hasLab = ['var', 'sec-basics', 'test-basics', 'async'].includes(node.id) || Boolean(node.demo);
    if (state.sheetTab === 'lab' && !hasLab) state.sheetTab = 'understand';
    render();
  }

  function openCloudRosettaItem(rosettaId, lens = 'aws') {
    const r = ROSETTA_MAP.get(rosettaId);
    if (!r) return;
    playTone(880, 1220, 0.055, 0.028);
    state.mode = 'atlas';
    state.graphView = 'constellation';
    state.hideCloud = false;
    state.cloudLens = lens;
    state.selectedRosettaId = r.id;
    state.selectedId = r.nodeId;
    if (state.zoomLevel !== 'services') {
      state.zoomLevel = 'services';
      shouldRackFocus = true;
    }
    if (!getVisiblePillars().some(p => p.id === r.thread)) state.trackId = 'all';
    render();
  }

  function setCloudLens(lens) {
    if (lens === state.cloudLens) return;
    playTone(540, 780, 0.06, 0.025);
    state.cloudLens = lens;
    shouldRackFocus = true;
    const curr = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const items = ROSETTA_BY_THREAD.get(curr.thread) || [];
    if (lens !== 'indie' && items.length && !items.some(r => r.id === state.selectedRosettaId)) {
      state.selectedRosettaId = items[0].id;
    }
    renderMain();
  }

  function applyTrack(trackId) {
    state.trackId = trackId;
    state.customBlueprintHighlight = null;
    state.mode = 'atlas';
    state.zoomLevel = 'galaxy';
    const track = TRACK_MAP.get(trackId);
    if (track) {
      state.hideCloud = Boolean(track.hideCloudByDefault);
      if (track.highlightNodes?.length && NODE_MAP.has(track.highlightNodes[0])) {
        state.selectedId = track.highlightNodes[0];
      }
    }
    render();
  }

  function toggleProgress(nodeId, status) {
    if (state.progress[nodeId] === status) delete state.progress[nodeId];
    else state.progress[nodeId] = status;
    saveJson(PROGRESS_KEY, state.progress);
    playTone(660, 990, 0.06, 0.025);
    render();
  }

  function syncHash() {
    try {
      let hash = `#mode=${state.mode}`;
      if (state.mode === 'atlas') {
        hash += `&node=${state.selectedId}&zoom=${state.zoomLevel}`;
        if (state.selectedServiceId && (SERVICES_BY_NODE.get(state.selectedId) || []).some(s => s.id === state.selectedServiceId)) {
          hash += `&svc=${state.selectedServiceId}`;
        }
      } else if (state.mode === 'story') hash += `&story=${state.storyId}&step=${state.storyStep}`;
      else if (state.mode === 'quiz') hash += `&q=${state.quizIdx}`;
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
      const z = params.get('zoom');
      if (['galaxy', 'pillar', 'services'].includes(z)) state.zoomLevel = z;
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

  // Inline clickable glossary terms
  document.addEventListener('click', (e) => {
    const termBtn = e.target.closest('[data-inline-term]');
    if (!termBtn) return;
    const raw = termBtn.dataset.inlineTerm.toLowerCase();
    const hit = BUZZ_MAP.get(raw) || DATA.buzzwords.find(b => b.term.toLowerCase().includes(raw));
    if (hit) {
      state.activeBuzzword = hit;
      renderBuzzwordBanner();
    }
  });

  // ===== 1. ULTRA-THIN TOP BAR =====
  function renderTopBar() {
    const gotCount = Object.values(state.progress).filter(v => v === 'got').length;
    const total = DATA.nodes.length;
    const circ = 2 * Math.PI * 7;
    const dashOffset = circ * (1 - gotCount / total);

    const bar = document.getElementById('top-bar');
    bar.innerHTML = `
      <button class="brand-btn" id="brand-home" title="Return to Galaxy overview">
        <span class="brand-orb" aria-hidden="true"></span>
        <span class="brand-word">Groundwork</span>
      </button>

      <button class="cmdk-trigger" id="open-cmdk">
        <svg class="cmdk-icon" width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <span class="cmdk-label">Search Postgres, AWS, Azure…</span>
        <span class="kbd">⌘K</span>
      </button>

      <div class="top-right">
        <div class="seg-pill" title="Analogy or Technical phrasing">
          <button class="${state.lang === 'analogy' ? 'active' : ''}" data-lang="analogy">Analogy</button>
          <button class="${state.lang === 'tech' ? 'active' : ''}" data-lang="tech">Tech</button>
        </div>
        <button class="icon-btn ${state.soundOn ? 'active' : ''}" id="toggle-sound" title="Toggle subtle UI micro-acoustics">
          ${state.soundOn ? '♪ On' : '♪'}
        </button>
        <button class="ring-btn" id="open-mastery" title="Mastery Report">
          <svg width="18" height="18" viewBox="0 0 18 18">
            <circle cx="9" cy="9" r="7" fill="none" stroke="var(--border, rgba(128,128,128,0.3))" stroke-width="2"></circle>
            <circle cx="9" cy="9" r="7" fill="none" stroke="var(--success, #22c55e)" stroke-width="2"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
              transform="rotate(-90 9 9)" stroke-linecap="round"></circle>
          </svg>
          <span>${gotCount}/${total}</span>
        </button>
      </div>
    `;

    document.getElementById('brand-home')?.addEventListener('click', () => {
      state.mode = 'atlas'; state.zoomLevel = 'galaxy'; state.trackId = 'all'; state.customBlueprintHighlight = null; state.threadId = 'all';
      render();
    });
    document.getElementById('open-cmdk')?.addEventListener('click', () => openCmdk());
    bar.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { state.lang = b.dataset.lang; render(); }));
    document.getElementById('toggle-sound')?.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      if (state.soundOn) playTone(660, 990, 0.06, 0.03);
      renderTopBar();
    });
    document.getElementById('open-mastery')?.addEventListener('click', () => { state.mode = 'quiz'; state.quizSub = 'mastery'; render(); });
  }

  // ===== 2. FLOATING VISIONOS-STYLE MODE DOCK =====
  function renderDock() {
    const dock = document.getElementById('dock-slot');
    dock.innerHTML = `
      <div class="dock-row">
        <div class="dock" role="tablist" aria-label="Sections">
          <button class="dock-btn ${state.mode === 'atlas' ? 'active' : ''}" data-mode="atlas" role="tab" aria-selected="${state.mode === 'atlas'}">Map</button>
          <button class="dock-btn ${state.mode === 'start' ? 'active' : ''}" data-mode="start" role="tab" aria-selected="${state.mode === 'start'}">Start tonight</button>
          <button class="dock-btn ${state.mode === 'story' ? 'active' : ''}" data-mode="story" role="tab" aria-selected="${state.mode === 'story'}">Stories</button>
          <button class="dock-btn ${state.mode === 'quiz' ? 'active' : ''}" data-mode="quiz" role="tab" aria-selected="${state.mode === 'quiz'}">Practice</button>
          <button class="dock-btn ${state.mode === 'catalog' ? 'active' : ''}" data-mode="catalog" role="tab" aria-selected="${state.mode === 'catalog'}">Clouds</button>
          <button class="dock-btn dock-add ${state.mode === 'studio' ? 'active' : ''}" data-mode="studio" role="tab" aria-selected="${state.mode === 'studio'}" title="Add a pillar, service, or buzzword" aria-label="Add to the map">+</button>
        </div>
      </div>
    `;
    dock.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
      playTone(740, 880, 0.035, 0.02);
      state.mode = btn.dataset.mode;
      render();
    }));
  }

  function renderBuzzwordBanner() {
    const elBanner = document.getElementById('buzzword-banner');
    if (!state.activeBuzzword) { elBanner.classList.remove('open'); elBanner.innerHTML = ''; return; }
    const b = state.activeBuzzword;
    const targetNode = NODE_MAP.get(b.nodeId);
    elBanner.classList.add('open');
    elBanner.innerHTML = `
      <div><strong>${esc(b.term)}:</strong> ${esc(b.meaning)} ${targetNode ? `<button class="btn" style="padding:2px 8px;font-size:12px;margin-left:6px;" id="buzz-jump-btn">Open ${esc(targetNode.title)} →</button>` : ''}</div>
      <button class="close-mini" id="close-buzz" aria-label="Dismiss">&times;</button>
    `;
    document.getElementById('buzz-jump-btn')?.addEventListener('click', () => selectNode(b.nodeId, null, 'galaxy'));
    document.getElementById('close-buzz')?.addEventListener('click', () => { state.activeBuzzword = null; renderBuzzwordBanner(); });
  }

  // ===== 3. COMMAND PALETTE MODAL (⌘K) =====
  function buildCmdkItems(q) {
    const query = q.trim().toLowerCase();
    const out = [];

    // Quick Paths & Tracks
    const actions = [
      { group: 'Quick Start & Tracks', label: '☁ Cloud Rosetta Stone (AWS · Azure · GCP · Indie)', sub: `Translate ${DATA.cloudRosetta.length} core jobs across all 3 clouds`, color: 'var(--warning,#f59e0b)', run: () => { state.mode = 'catalog'; state.catalogSub = 'clouds'; render(); } },
      { group: 'Quick Start & Tracks', label: '🌱 Never coded before (Day 0 + Calm Mode)', sub: '2-row basics + plain-English guide', color: 'var(--success,#22c55e)', run: () => { state.lang = 'analogy'; state.trackId = 'beginner'; state.hideCloud = true; state.mode = 'start'; state.startSub = 'day0'; render(); } },
      { group: 'Quick Start & Tracks', label: '✨ Blueprint My Idea → Custom AGENTS.md', sub: 'Pick features → get minimal stack & AI rules', color: 'var(--primary,#6366f1)', run: () => { state.mode = 'start'; state.startSub = 'blueprint'; render(); } },
      { group: 'Quick Start & Tracks', label: '🚑 My AI App Just Broke (Symptom Triage)', sub: 'Diagnose vanished data, IDOR leaks, timeouts', color: 'var(--warning,#f59e0b)', run: () => { state.mode = 'start'; state.startSub = 'triage'; render(); } },
      ...DATA.tracks.map(tr => ({ group: 'Quick Start & Tracks', label: `Track: ${tr.label}`, sub: tr.desc, color: 'var(--chart-6,#2dd4bf)', run: () => applyTrack(tr.id) }))
    ];
    actions.forEach(a => { if (!query || `${a.label} ${a.sub}`.toLowerCase().includes(query)) out.push(a); });

    // AWS / Azure / Google Cloud Rosetta Translator (indexed directly in ⌘K!)
    if (query) {
      ['aws', 'azure', 'gcp'].forEach(prov => {
        const meta = CLOUD_META[prov];
        DATA.cloudRosetta.forEach(r => {
          const item = r[prov];
          if (!item) return;
          const hay = `${meta.label} ${meta.full} ${item.name} ${item.note} ${r.job} ${r.analogy}`.toLowerCase();
          if (hay.includes(query)) {
            const others = ['aws', 'azure', 'gcp'].filter(k => k !== prov).map(k => `${CLOUD_META[k].label}: ${r[k].name}`).join(' · ');
            out.push({
              group: 'AWS · Azure · Google Cloud',
              label: `[${meta.label}] ${item.name}`,
              sub: `${r.job} · ${others}`,
              color: meta.color,
              run: () => openCloudRosettaItem(r.id, prov)
            });
          }
        });
      });
    }

    // Buzzwords
    DATA.buzzwords.forEach(b => {
      if (!query || `${b.term} ${b.meaning}`.toLowerCase().includes(query)) {
        const n = NODE_MAP.get(b.nodeId);
        out.push({
          group: 'Buzzwords', label: b.term, sub: b.meaning,
          color: n ? (THREAD_MAP.get(n.thread)?.color || 'var(--primary)') : 'var(--primary)',
          run: () => { state.activeBuzzword = b; selectNode(b.nodeId, null, 'galaxy'); }
        });
      }
    });

    // Concepts
    DATA.nodes.forEach(n => {
      if (!query || `${n.title} ${n.analogyTitle || ''} ${n.sub} ${n.summary}`.toLowerCase().includes(query)) {
        out.push({
          group: 'Concepts', label: n.title, sub: `${THREAD_MAP.get(n.thread)?.name} · ${n.sub}`,
          color: THREAD_MAP.get(n.thread)?.color || 'var(--primary)',
          run: () => selectNode(n.id, null, n.row === 3 ? 'services' : 'pillar')
        });
      }
    });

    // Curated Services
    DATA.services.forEach(s => {
      if (!query || `${s.name} ${s.category} ${s.tag} ${s.summary}`.toLowerCase().includes(query)) {
        out.push({
          group: `Curated Services (${DATA.services.length})`, label: s.name, sub: `${s.category} · ${s.tag}`,
          color: THREAD_MAP.get(s.thread)?.color || 'var(--primary)',
          run: () => { state.cloudLens = 'indie'; selectNode(s.nodeId, s.id, 'services'); }
        });
      }
    });

    return out.slice(0, query ? 22 : 12);
  }

  function openCmdk() {
    state.cmdkOpen = true;
    state.cmdkQuery = '';
    state.cmdkIdx = 0;
    renderCmdk();
    setTimeout(() => document.getElementById('cmdk-input')?.focus(), 20);
  }

  function closeCmdk() {
    state.cmdkOpen = false;
    renderCmdk();
  }

  function renderCmdk() {
    const slot = document.getElementById('cmdk-slot');
    if (!state.cmdkOpen) { slot.innerHTML = ''; return; }
    const items = buildCmdkItems(state.cmdkQuery);
    if (state.cmdkIdx >= items.length) state.cmdkIdx = 0;

    let lastGroup = '';
    const listHtml = items.length ? items.map((it, idx) => {
      let hdr = '';
      if (it.group !== lastGroup) { lastGroup = it.group; hdr = `<div class="cmdk-group-lbl">${esc(it.group)}</div>`; }
      return `${hdr}<button class="cmdk-item ${idx === state.cmdkIdx ? 'active' : ''}" data-cidx="${idx}">
        <span style="display:flex;align-items:center;gap:7px;font-weight:600;"><span class="dot" style="background:${it.color}"></span>${esc(it.label)}</span>
        <span class="cmdk-sub">${esc(it.sub)}</span>
      </button>`;
    }).join('') : `<div style="padding:18px;text-align:center;color:var(--muted-foreground,#888);font-size:13.5px;">No matches — add it via the <strong>+</strong> button in the dock!</div>`;

    slot.innerHTML = `
      <div class="cmdk-backdrop open" id="cmdk-bg">
        <div class="cmdk-modal" role="dialog" aria-label="Command palette">
          <div class="cmdk-input-row">
            <span class="kbd">⌘K</span>
            <input id="cmdk-input" class="cmdk-input" placeholder="Search concepts, AWS / Azure / GCP services (EC2, Cosmos, BigQuery...), buzzwords..." value="${esc(state.cmdkQuery)}" autocomplete="off" />
            <button class="close-mini" id="cmdk-x">&times;</button>
          </div>
          <div class="cmdk-list" id="cmdk-list">${listHtml}</div>
        </div>
      </div>
    `;

    const input = document.getElementById('cmdk-input');
    input?.addEventListener('input', (e) => {
      state.cmdkQuery = e.target.value;
      state.cmdkIdx = 0;
      const list = document.getElementById('cmdk-list');
      const nextItems = buildCmdkItems(state.cmdkQuery);
      let lg = '';
      list.innerHTML = nextItems.length ? nextItems.map((it, idx) => {
        let hdr = '';
        if (it.group !== lg) { lg = it.group; hdr = `<div class="cmdk-group-lbl">${esc(it.group)}</div>`; }
        return `${hdr}<button class="cmdk-item ${idx === 0 ? 'active' : ''}" data-cidx="${idx}">
          <span style="display:flex;align-items:center;gap:7px;font-weight:600;"><span class="dot" style="background:${it.color}"></span>${esc(it.label)}</span>
          <span class="cmdk-sub">${esc(it.sub)}</span>
        </button>`;
      }).join('') : `<div style="padding:18px;text-align:center;color:var(--muted-foreground,#888);font-size:13.5px;">No matches.</div>`;
      wireCmdkItems(nextItems);
    });
    input?.addEventListener('keydown', (e) => {
      const curItems = buildCmdkItems(state.cmdkQuery);
      if (e.key === 'Escape') { closeCmdk(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); state.cmdkIdx = (state.cmdkIdx + 1) % Math.max(1, curItems.length); updateCmdkActive(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); state.cmdkIdx = (state.cmdkIdx - 1 + curItems.length) % Math.max(1, curItems.length); updateCmdkActive(); }
      else if (e.key === 'Enter' && curItems[state.cmdkIdx]) { e.preventDefault(); const fn = curItems[state.cmdkIdx].run; closeCmdk(); fn(); }
    });

    function updateCmdkActive() {
      document.querySelectorAll('#cmdk-list .cmdk-item').forEach((elItem, i) => elItem.classList.toggle('active', i === state.cmdkIdx));
    }
    function wireCmdkItems(arr) {
      document.querySelectorAll('#cmdk-list .cmdk-item').forEach(btn => {
        btn.addEventListener('click', () => { const it = arr[Number(btn.dataset.cidx)]; closeCmdk(); if (it) it.run(); });
      });
    }
    wireCmdkItems(items);
    document.getElementById('cmdk-x')?.addEventListener('click', closeCmdk);
    document.getElementById('cmdk-bg')?.addEventListener('click', (e) => { if (e.target.id === 'cmdk-bg') closeCmdk(); });
  }

  // ===== 4. SPATIAL HOLOGRAPHIC GRAPH ENGINE (MONOCHROME GLASS + SELECTIVE IGNITION) =====
  function renderHoloHud(svg, W, H, bottomLeft, bottomRight) {
    const hudG = el('g', { 'pointer-events': 'none' }, svg);
    const bl = el('text', { x: 16, y: H - 10, class: 'hud-mono', opacity: 0.62 }, hudG);
    bl.textContent = bottomLeft;
    const br = el('text', { x: W - 26, y: H - 10, 'text-anchor': 'end', class: 'hud-mono', opacity: 0.72 }, hudG);
    br.textContent = bottomRight;
    const beacon = el('circle', { cx: W - 16, cy: H - 13, r: 2.8, class: 'hud-beacon' }, hudG);
    beacon.style.fill = 'var(--success, #22c55e)';
  }

  function addTargetReticle(parent, x, y, r, color) {
    const ring = el('circle', { cx: x, cy: y, r: r + 6.5, fill: 'none', 'stroke-width': 1.4, 'stroke-dasharray': '6 4', 'stroke-opacity': 0.9 }, parent);
    ring.style.stroke = color;
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${x} ${y}`, to: `360 ${x} ${y}`, dur: '10s', repeatCount: 'indefinite' }, ring);
  }

  // Attach subtle 3-layer pointer parallax + wheel zoom to the holographic stage
  let wheelLock = 0;
  function wireStageSpatialControls(stageEl, svg) {
    stageEl.addEventListener('mousemove', (e) => {
      if (state.graphView !== 'constellation') return;
      const rect = stageEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const l1 = svg.querySelector('[data-parallax="bg"]');
      const l2 = svg.querySelector('[data-parallax="mid"]');
      const l3 = svg.querySelector('[data-parallax="fg"]');
      if (l1) l1.setAttribute('transform', `translate(${(nx * -3.5).toFixed(1)}, ${(ny * -2.5).toFixed(1)})`);
      if (l2) l2.setAttribute('transform', `translate(${(nx * 2.2).toFixed(1)}, ${(ny * 1.6).toFixed(1)})`);
      if (l3) l3.setAttribute('transform', `translate(${(nx * 4.5).toFixed(1)}, ${(ny * 3.2).toFixed(1)})`);
    });
    stageEl.addEventListener('mouseleave', () => {
      ['bg', 'mid', 'fg'].forEach(k => svg.querySelector(`[data-parallax="${k}"]`)?.setAttribute('transform', 'translate(0,0)'));
    });

    // Direct wheel zoom (Shift+scroll or gentle pinch/ctrl+wheel so normal page scroll is never hijacked!)
    stageEl.addEventListener('wheel', (e) => {
      if (state.mode !== 'atlas' || state.graphView !== 'constellation' || !(e.ctrlKey || e.metaKey || e.shiftKey)) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLock < 420) return;
      wheelLock = now;
      if (e.deltaY < 0) {
        if (state.zoomLevel === 'galaxy') setZoom('pillar');
        else if (state.zoomLevel === 'pillar' && !state.hideCloud) setZoom('services');
      } else {
        if (state.zoomLevel === 'services') setZoom('pillar');
        else if (state.zoomLevel === 'pillar') setZoom('galaxy');
      }
    }, { passive: false });
  }

  // LEVEL 1: MONOCHROME-TO-IGNITION GALAXY
  function renderConstellationSvg(svg) {
    const visiblePillars = getVisiblePillars();
    const maxRows = getVisibleRows();
    const W = 700, H = 456;
    const cx = 350, cy = 232;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.width = '100%';
    svg.style.minWidth = '';
    svg.style.height = '';
    svg.innerHTML = '';

    const defs = el('defs', {}, svg);
    const glowF = el('filter', { id: 'orb-glow', x: '-70%', y: '-70%', width: '240%', height: '240%' }, defs);
    el('feGaussianBlur', { stdDeviation: '3.8', result: 'blur' }, glowF);
    const merge = el('feMerge', {}, glowF);
    el('feMergeNode', { in: 'blur' }, merge);
    el('feMergeNode', { in: 'SourceGraphic' }, merge);

    const isStory = state.mode === 'story';
    const story = isStory ? (DATA.stories.find(s => s.id === state.storyId) || DATA.stories[0]) : null;
    const storyNodeIds = story ? story.steps.map(s => s.nodeId) : [];
    const activeStoryStep = story ? (story.steps[state.storyStep] || story.steps[0]) : null;
    const track = TRACK_MAP.get(state.trackId);
    const highlightSet = state.customBlueprintHighlight || (track && track.highlightNodes) || null;
    const focusNode = isStory ? NODE_MAP.get(activeStoryStep.nodeId) : NODE_MAP.get(state.hoveredId || state.selectedId);
    const activeThreadId = focusNode ? focusNode.thread : null;
    const activeColor = activeThreadId ? (THREAD_MAP.get(activeThreadId)?.color || 'var(--primary)') : 'var(--primary)';

    const coreGrad = el('radialGradient', { id: 'core-aura', cx: '50%', cy: '50%', r: '50%' }, defs);
    const s1 = el('stop', { offset: '0%', 'stop-opacity': '0.32' }, coreGrad);
    s1.style.stopColor = activeColor;
    const s2 = el('stop', { offset: '100%', 'stop-opacity': '0' }, coreGrad);
    s2.style.stopColor = activeColor;

    const bgG = el('g', { 'data-parallax': 'bg' }, svg);
    const edgesG = el('g', { 'data-parallax': 'mid' }, svg);
    const animG = el('g', { 'data-parallax': 'mid' }, svg);
    const nodesG = el('g', { 'data-parallax': 'fg' }, svg);
    const labelsG = el('g', { 'data-parallax': 'fg' }, svg);

    // Whisper-quiet starfield & coordinate hairline
    el('line', { x1: cx, y1: 38, x2: cx, y2: H - 22, stroke: 'var(--border, rgba(128,128,128,0.12))', 'stroke-width': 0.7, 'stroke-dasharray': '2 7' }, bgG);
    el('line', { x1: 28, y1: cy, x2: W - 28, y2: cy, stroke: 'var(--border, rgba(128,128,128,0.12))', 'stroke-width': 0.7, 'stroke-dasharray': '2 7' }, bgG);

    for (let i = 0; i < 38; i++) {
      const sx = ((i * 197 + 43) % 676) + 12;
      const sy = ((i * 131 + 37) % 404) + 32;
      if (Math.hypot((sx - cx) / 1.3, sy - cy) < 42) continue;
      el('circle', { cx: sx, cy: sy, r: i % 4 === 0 ? 1.15 : 0.65, fill: 'var(--muted-foreground, #9ca3af)', opacity: (0.1 + (i % 3) * 0.05).toFixed(2) }, bgG);
    }

    el('circle', { cx, cy, r: 104, fill: 'url(#core-aura)' }, bgG);

    // Precision outer compass ticks (monochrome glass)
    const tickRx = 246, tickRy = 182;
    for (let i = 0; i < 36; i++) {
      const a = (i * 10 * Math.PI) / 180;
      const len = i % 3 === 0 ? 5.5 : 2.5;
      el('line', {
        x1: cx + Math.cos(a) * tickRx, y1: cy + Math.sin(a) * tickRy,
        x2: cx + Math.cos(a) * (tickRx + len), y2: cy + Math.sin(a) * (tickRy + len * 0.78),
        stroke: 'var(--muted-foreground, #9ca3af)', 'stroke-opacity': i % 3 === 0 ? 0.28 : 0.12, 'stroke-width': 0.9
      }, bgG);
    }

    const outerScan = el('ellipse', { cx, cy, rx: 242, ry: 179, fill: 'none', stroke: activeColor, 'stroke-opacity': 0.2, 'stroke-width': 1, 'stroke-dasharray': '14 10 3 10' }, bgG);
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${cx} ${cy}`, to: `360 ${cx} ${cy}`, dur: '115s', repeatCount: 'indefinite' }, outerScan);

    const ringSpec = maxRows === 2
      ? [{ rx: 112, ry: 82, label: 'ALT-01 · BASICS' }, { rx: 202, ry: 148, label: 'ALT-02 · APP' }]
      : [
          { rx: 72, ry: 53, label: 'ALT-01 · BASICS' },
          { rx: 125, ry: 93, label: 'ALT-02 · APP' },
          { rx: 178, ry: 132, label: 'ALT-03 · SYSTEMS' },
          { rx: 230, ry: 170, label: 'ALT-04 · SERVICES' }
        ];
    const rimRx = maxRows === 2 ? 268 : 284;
    const rimRy = maxRows === 2 ? 192 : 204;

    ringSpec.forEach((ring, idx) => {
      el('ellipse', {
        cx, cy, rx: ring.rx, ry: ring.ry, fill: 'none',
        stroke: 'var(--border, rgba(128,128,128,0.22))',
        'stroke-width': 0.9, 'stroke-dasharray': idx % 2 === 1 ? '3 5' : 'none', opacity: 0.65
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

    // Active pillar luminous sector wedge
    if (!isStory && activeThreadId && pillarAngle.has(activeThreadId)) {
      const a = pillarAngle.get(activeThreadId);
      const half = (stepDeg * Math.PI) / 360;
      const wedge = el('path', {
        d: `M ${cx} ${cy} L ${cx + Math.cos(a - half) * (rimRx - 18)} ${cy + Math.sin(a - half) * (rimRy - 16)} A ${rimRx - 18} ${rimRy - 16} 0 0 1 ${cx + Math.cos(a + half) * (rimRx - 18)} ${cy + Math.sin(a + half) * (rimRy - 16)} Z`,
        opacity: '0.09'
      }, bgG);
      wedge.style.fill = activeColor;
    }

    // Monochrome radial rays — ONLY the active pillar ignites in full luminous color!
    visiblePillars.forEach(p => {
      const ang = pillarAngle.get(p.id);
      const outer = ringSpec[ringSpec.length - 1];
      const ex = cx + Math.cos(ang) * outer.rx;
      const ey = cy + Math.sin(ang) * outer.ry;
      const isLit = !isStory && (activeThreadId === p.id);
      const rayId = `ray-${p.id}`;

      const ray = el('path', {
        id: rayId, d: `M ${cx} ${cy} L ${ex} ${ey}`, fill: 'none',
        'stroke-width': isLit ? 2.4 : 0.9,
        'stroke-opacity': isStory ? 0.14 : (isLit ? 0.94 : 0.26),
        filter: isLit ? 'url(#orb-glow)' : ''
      }, edgesG);
      ray.style.stroke = isLit ? p.color : 'var(--muted-foreground, #888)';

      if (isLit) {
        [0, 1.3].forEach(delay => {
          const pulse = el('circle', { r: 2.9, filter: 'url(#orb-glow)' }, animG);
          pulse.style.fill = p.color;
          const m = el('animateMotion', { dur: '2.6s', begin: `-${delay}s`, repeatCount: 'indefinite' }, pulse);
          el('mpath', { href: `#${rayId}` }, m);
        });
      }

      const lx = cx + Math.cos(ang) * rimRx;
      const ly = cy + Math.sin(ang) * rimRy;
      const cosA = Math.cos(ang);
      const anchor = cosA > 0.28 ? 'start' : (cosA < -0.28 ? 'end' : 'middle');
      const offsetX = cosA > 0.28 ? -16 : (cosA < -0.28 ? 16 : 0);

      const pl = el('text', {
        x: lx + offsetX, y: Math.max(54, Math.min(H - 30, ly + 4)),
        'text-anchor': anchor, class: 'const-pillar-lbl',
        opacity: isStory ? 0.42 : (isLit ? 1 : 0.64),
        filter: isLit ? 'url(#orb-glow)' : ''
      }, labelsG);
      pl.style.fill = isLit ? p.color : 'var(--muted-foreground, #9ca3af)';
      pl.textContent = p.name;
      pl.addEventListener('click', () => {
        const first = DATA.nodes.find(n => n.thread === p.id && n.row === 0);
        if (first) selectNode(first.id, null, 'pillar');
      });
    });

    // Cross-pillar synergy arcs (invisible until connected to focused node!)
    let synIdx = 0;
    DATA.edges.forEach(([aId, bId]) => {
      const a = NODE_MAP.get(aId), b = NODE_MAP.get(bId);
      if (!a || !b || a.thread === b.thread || a.row >= maxRows || b.row >= maxRows) return;
      const pa = orbPos(a), pb = orbPos(b);
      if (!pa || !pb) return;
      const touchesFocus = !isStory && focusNode && (a.id === focusNode.id || b.id === focusNode.id);
      if (!touchesFocus) return;
      const mx = (pa.x + pb.x) * 0.42 + cx * 0.16;
      const my = (pa.y + pb.y) * 0.42 + cy * 0.16;
      const sArcId = `syn-arc-${synIdx++}`;

      const arc = el('path', {
        id: sArcId, d: `M ${pa.x} ${pa.y} Q ${mx} ${my} ${pb.x} ${pb.y}`,
        fill: 'none', 'stroke-width': 1.8, 'stroke-dasharray': '4 3', 'stroke-opacity': 0.82, filter: 'url(#orb-glow)'
      }, edgesG);
      arc.style.stroke = activeColor;

      const sp = el('circle', { r: 2.2, filter: 'url(#orb-glow)' }, animG);
      sp.style.fill = activeColor;
      const sm = el('animateMotion', { dur: '2.1s', repeatCount: 'indefinite' }, sp);
      el('mpath', { href: `#${sArcId}` }, sm);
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
        const passed = i < state.storyStep, currentEdge = i === state.storyStep - 1;
        const spId = `story-arc-${i}`;

        const path = el('path', {
          id: spId, d: `M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`,
          fill: 'none', 'stroke-width': currentEdge ? 3 : (passed ? 2 : 1.3),
          'stroke-dasharray': passed ? 'none' : '5 4', 'stroke-opacity': passed ? 0.95 : 0.32,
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

    // Center Reactor Core ("Your Idea")
    const coreG = el('g', { style: 'cursor:pointer;' }, nodesG);
    const pulseC = el('circle', { cx, cy, r: 35, fill: 'none', 'stroke-width': 1.4, class: 'core-pulse' }, coreG);
    pulseC.style.stroke = activeColor;
    el('circle', { cx, cy, r: 27, fill: 'var(--card, #13161f)', stroke: activeColor, 'stroke-width': 2, filter: 'url(#orb-glow)' }, coreG);
    const ct1 = el('text', { x: cx, y: cy - 2, 'text-anchor': 'middle', class: 'node-title', 'font-size': 10.4 }, coreG);
    ct1.textContent = 'Your Idea';
    const ct2 = el('text', { x: cx, y: cy + 10, 'text-anchor': 'middle', class: 'node-sub', 'font-size': 8 }, coreG);
    ct2.textContent = maxRows === 2 ? 'Calm mode' : `${DATA.services.length + DATA.cloudRosetta.length * 3} tools`;
    coreG.addEventListener('click', () => { state.mode = 'start'; state.startSub = 'blueprint'; render(); });

    // Star Nodes (Monochrome Glass when idle → Full Luminous Ignition when focused!)
    const orbRadii = [7.2, 8.8, 10.2, 12];
    const pillLabelsToDraw = [];

    DATA.nodes.forEach(n => {
      if (n.row >= maxRows) return;
      const pos = orbPos(n);
      if (!pos) return;
      const tColor = THREAD_MAP.get(n.thread)?.color || 'var(--primary)';
      const r = orbRadii[n.row];
      const isSel = isStory ? (activeStoryStep.nodeId === n.id) : (state.selectedId === n.id);
      const isHov = !isStory && state.hoveredId === n.id;
      const inActivePillar = !isStory && activeThreadId === n.thread;
      const inStory = isStory && storyNodeIds.includes(n.id);
      const inBlueprint = Boolean(state.customBlueprintHighlight && state.customBlueprintHighlight.includes(n.id));
      const ignited = isSel || isHov || inActivePillar || inStory || inBlueprint;

      let dimmed = false;
      if (isStory) dimmed = !inStory;
      else if (highlightSet && !highlightSet.includes(n.id)) dimmed = true;

      const nodeColor = ignited ? tColor : 'var(--muted-foreground, #9ca3af)';
      const g = el('g', { class: `node-g ${dimmed ? 'dim' : ''}` }, nodesG);

      // Orbiting service satellites on Row 4
      if (n.row === 3 && !dimmed) {
        const svcs = SERVICES_BY_NODE.get(n.id) || [];
        const satCount = Math.min(svcs.length, 9);
        const satG = el('g', {}, g);
        for (let k = 0; k < satCount; k++) {
          const sa = (k / satCount) * Math.PI * 2 + pos.ang;
          const sat = el('circle', {
            cx: pos.x + Math.cos(sa) * (r + 6), cy: pos.y + Math.sin(sa) * (r + 6),
            r: ignited ? 2 : 1.2, opacity: ignited ? 0.92 : 0.28
          }, satG);
          sat.style.fill = nodeColor;
        }
        if (ignited) {
          el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${pos.x} ${pos.y}`, to: `360 ${pos.x} ${pos.y}`, dur: '16s', repeatCount: 'indefinite' }, satG);
        }
      }

      if (isSel) addTargetReticle(g, pos.x, pos.y, r, isStory ? 'var(--primary, #6366f1)' : tColor);

      const prog = state.progress[n.id];
      const orb = el('circle', {
        cx: pos.x, cy: pos.y, r,
        fill: isSel ? tColor : 'var(--card, #13161f)',
        'stroke-width': isSel ? 2.2 : (ignited ? 1.8 : 1.15),
        'stroke-opacity': ignited ? 1 : 0.36,
        filter: (isSel || isHov || inActivePillar) ? 'url(#orb-glow)' : ''
      }, g);
      orb.style.stroke = (prog === 'got' && !isStory) ? 'var(--success, #22c55e)' : nodeColor;

      if (!isSel) {
        const inner = el('circle', { cx: pos.x, cy: pos.y, r: r * 0.38, opacity: ignited ? 0.95 : 0.28 }, g);
        inner.style.fill = nodeColor;
      }

      if (isStory && inStory) {
        const sIdx = story.steps.findIndex(st => st.nodeId === n.id);
        const num = el('text', { x: pos.x, y: pos.y + 3.5, 'text-anchor': 'middle', 'font-size': 9.4, 'font-weight': 750, fill: isSel ? '#fff' : 'var(--foreground)' }, g);
        num.textContent = String(sIdx + 1);
        pillLabelsToDraw.push({ node: n, pos, color: tColor, prominent: isSel });
      } else if (prog === 'got') {
        const ck = el('text', { x: pos.x, y: pos.y + 3.5, 'text-anchor': 'middle', 'font-size': 9.2, 'font-weight': 800, fill: isSel ? '#fff' : 'var(--success, #22c55e)' }, g);
        ck.textContent = '✓';
      }

      if (!isStory && (isSel || isHov || inActivePillar || inBlueprint)) {
        pillLabelsToDraw.push({ node: n, pos, color: tColor, prominent: isSel || isHov });
      }

      g.addEventListener('click', () => {
        if (isStory) {
          const idx = story.steps.findIndex(st => st.nodeId === n.id);
          if (idx !== -1) { state.storyStep = idx; renderMain(); }
          else selectNode(n.id, null, 'galaxy');
        } else {
          if (n.row === 3) selectNode(n.id, null, 'services');
          else if (state.selectedId === n.id) setZoom('pillar');
          else selectNode(n.id, null, 'galaxy');
        }
      });
      if (!isStory) {
        g.addEventListener('mouseenter', () => { state.hoveredId = n.id; renderConstellationSvg(svg); });
        g.addEventListener('mouseleave', () => { state.hoveredId = null; renderConstellationSvg(svg); });
      }
    });

    pillLabelsToDraw.forEach(({ node, pos, color, prominent }) => {
      const label = node.title;
      const w = Math.max(60, label.length * 6.2 + 16);
      const h = 19;
      const rightSide = pos.x >= cx;
      const bx = Math.max(8, Math.min(W - w - 8, rightSide ? pos.x + 15 : pos.x - w - 15));
      const by = Math.max(40, Math.min(H - h - 24, pos.y - h / 2));
      const rect = el('rect', { x: bx, y: by, width: w, height: h, rx: 9.5, class: 'const-label-bg', filter: prominent ? 'url(#orb-glow)' : '' }, labelsG);
      if (prominent) { rect.style.stroke = color; rect.setAttribute('stroke-width', '1.5'); }
      const txt = el('text', { x: bx + w / 2, y: by + 13, 'text-anchor': 'middle', 'font-size': prominent ? 10.2 : 9.4, 'font-weight': prominent ? 700 : 600, fill: 'var(--card-foreground, var(--foreground, #f3f4f6))', 'pointer-events': 'none' }, labelsG);
      txt.textContent = label;
    });

    renderHoloHud(svg, W, H, 'CLICK ANY ORB · CLICK RIM OR ROW-4 FOR AWS / AZURE / GCP', `${DATA.services.length + DATA.cloudRosetta.length * 3} CLOUD & INDIE TOOLS`);
  }

  // LEVEL 2: PILLAR SPINE + SERVICE FAN
  function renderPillarZoomSvg(svg) {
    const currNode = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const thread = THREAD_MAP.get(currNode.thread) || PILLARS[0];
    const ladder = DATA.nodes.filter(n => n.thread === thread.id).sort((a, b) => a.row - b.row);
    const svcNode = ladder[3];
    const svcs = svcNode ? (SERVICES_BY_NODE.get(svcNode.id) || []) : [];
    const color = thread.color;

    const W = 700, H = 456;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.width = '100%';
    svg.style.minWidth = '';
    svg.style.height = '';
    svg.innerHTML = '';

    const defs = el('defs', {}, svg);
    const glowF = el('filter', { id: 'p-glow', x: '-70%', y: '-70%', width: '240%', height: '240%' }, defs);
    el('feGaussianBlur', { stdDeviation: '3.6', result: 'blur' }, glowF);
    const merge = el('feMerge', {}, glowF);
    el('feMergeNode', { in: 'blur' }, merge);
    el('feMergeNode', { in: 'SourceGraphic' }, merge);

    const bgG = el('g', { 'data-parallax': 'bg' }, svg);
    const edgesG = el('g', { 'data-parallax': 'mid' }, svg);
    const animG = el('g', { 'data-parallax': 'mid' }, svg);
    const nodesG = el('g', { 'data-parallax': 'fg' }, svg);

    [64, 184, 304, 424].forEach(gx => el('line', { x1: gx, y1: 52, x2: gx, y2: H - 28, stroke: 'var(--border, rgba(128,128,128,0.12))', 'stroke-width': 0.8, 'stroke-dasharray': '2 6' }, bgG));
    for (let i = 0; i < 28; i++) el('circle', { cx: ((i * 193 + 31) % 676) + 12, cy: ((i * 137 + 44) % 386) + 40, r: i % 3 === 0 ? 1 : 0.65, fill: 'var(--muted-foreground)', opacity: 0.14 }, bgG);

    [{ x: 64, t: 'ALT-01 · BASICS' }, { x: 184, t: 'ALT-02 · APP' }, { x: 304, t: 'ALT-03 · SYSTEMS' }, { x: 424, t: 'ALT-04 · HUB' }, { x: 590, t: `SERVICES (${svcs.length})` }]
      .forEach(s => { const lbl = el('text', { x: s.x, y: 52, 'text-anchor': 'middle', class: 'const-ring-lbl' }, bgG); lbl.textContent = s.t; });

    const spineY = 234;
    const ladderPos = ladder.map((n, i) => ({ node: n, x: 64 + i * 120, y: spineY }));
    const spineId = 'pillar-spine';

    const spineGlow = el('path', { d: `M ${ladderPos[0].x} ${spineY} L ${ladderPos[ladderPos.length - 1].x} ${spineY}`, fill: 'none', 'stroke-width': 6, 'stroke-opacity': 0.14 }, edgesG);
    spineGlow.style.stroke = color;
    const spinePath = el('path', { id: spineId, d: `M ${ladderPos[0].x} ${spineY} L ${ladderPos[ladderPos.length - 1].x} ${spineY}`, fill: 'none', 'stroke-width': 2.5, 'stroke-opacity': 0.92, filter: 'url(#p-glow)' }, edgesG);
    spinePath.style.stroke = color;

    [0, 1.25].forEach(delay => {
      const pulse = el('circle', { r: 3.2, filter: 'url(#p-glow)' }, animG);
      pulse.style.fill = color;
      const am = el('animateMotion', { dur: '2.5s', begin: `-${delay}s`, repeatCount: 'indefinite' }, pulse);
      el('mpath', { href: `#${spineId}` }, am);
    });

    // Cross-pillar portals
    const connectedIds = new Set();
    DATA.edges.forEach(([a, b]) => {
      const na = NODE_MAP.get(a), nb = NODE_MAP.get(b);
      if (!na || !nb || na.thread === nb.thread) return;
      if (na.thread === thread.id) connectedIds.add(nb.id);
      if (nb.thread === thread.id) connectedIds.add(na.id);
    });
    Array.from(connectedIds).map(id => NODE_MAP.get(id)).filter(Boolean).slice(0, 4).forEach((pn, idx) => {
      const px = 115 + idx * 102, py = idx % 2 === 0 ? 92 : 390;
      const anchor = ladderPos[Math.min(pn.row, ladderPos.length - 1)];
      const pColor = THREAD_MAP.get(pn.thread)?.color || 'var(--muted-foreground)';
      const curve = el('path', { d: `M ${anchor.x} ${anchor.y} Q ${(anchor.x + px) / 2} ${(anchor.y + py) / 2} ${px} ${py}`, fill: 'none', 'stroke-width': 1.2, 'stroke-dasharray': '4 4', 'stroke-opacity': 0.45 }, edgesG);
      curve.style.stroke = pColor;

      const pg = el('g', { class: 'node-g' }, nodesG);
      const pw = Math.max(92, pn.title.length * 6.2 + 24);
      const rect = el('rect', { x: px - pw / 2, y: py - 12, width: pw, height: 24, rx: 12, class: 'const-label-bg' }, pg);
      rect.style.stroke = pColor;
      const t = el('text', { x: px, y: py + 3.5, 'text-anchor': 'middle', 'font-size': 9.8, 'font-weight': 600, fill: 'var(--foreground, #eee)', 'pointer-events': 'none' }, pg);
      t.textContent = `↔ ${pn.title}`;
      pg.addEventListener('click', () => selectNode(pn.id, null, 'pillar'));
    });

    // Services fan on right
    const hubPos = ladderPos[3];
    const svcCount = svcs.length;
    const topY = 72, botY = 420;
    const stepY = svcCount > 1 ? (botY - topY) / (svcCount - 1) : 0;

    svcs.forEach((s, idx) => {
      const sy = svcCount === 1 ? spineY : topY + idx * stepY;
      const norm = svcCount > 1 ? (idx / (svcCount - 1)) * 2 - 1 : 0;
      const sx = 528 - Math.round((1 - norm * norm) * 18);
      const isActiveSvc = state.selectedId === svcNode.id && state.selectedServiceId === s.id;
      const midX = (hubPos.x + sx) / 2;
      const fId = `fan-e-${idx}`;

      const edge = el('path', { id: fId, d: `M ${hubPos.x} ${hubPos.y} C ${midX} ${hubPos.y}, ${midX} ${sy}, ${sx} ${sy}`, fill: 'none', 'stroke-width': isActiveSvc ? 2.4 : 1.2, 'stroke-opacity': isActiveSvc ? 0.95 : 0.36, filter: isActiveSvc ? 'url(#p-glow)' : '' }, edgesG);
      edge.style.stroke = color;

      if (isActiveSvc || idx === 0) {
        const fp = el('circle', { r: 2.3, filter: 'url(#p-glow)' }, animG);
        fp.style.fill = color;
        const fm = el('animateMotion', { dur: '2.1s', repeatCount: 'indefinite' }, fp);
        el('mpath', { href: `#${fId}` }, fm);
      }

      const sg = el('g', { class: 'node-g' }, nodesG);
      if (isActiveSvc) addTargetReticle(sg, sx, sy, 5, color);
      const dot = el('circle', { cx: sx, cy: sy, r: isActiveSvc ? 6 : 4.8, fill: isActiveSvc ? color : 'var(--card, #13161f)', 'stroke-width': 1.8 }, sg);
      dot.style.stroke = color;
      const labelBox = el('rect', { x: sx + 11, y: sy - 11.5, width: 158, height: 23, rx: 7, class: 'const-label-bg', 'stroke-width': isActiveSvc ? 1.5 : 1 }, sg);
      if (isActiveSvc) labelBox.style.stroke = color;
      const stxt = el('text', { x: sx + 20, y: sy + 3.5, 'font-size': 10.1, 'font-weight': isActiveSvc ? 700 : 600, fill: 'var(--card-foreground, var(--foreground))', 'pointer-events': 'none' }, sg);
      stxt.textContent = s.name.length > 22 ? s.name.slice(0, 21) + '…' : s.name;

      sg.addEventListener('click', () => selectNode(svcNode.id, s.id, 'services'));
    });

    ladderPos.forEach(({ node, x, y }, i) => {
      const isSel = state.selectedId === node.id;
      const r = i === 3 ? 17 : 14;
      const g = el('g', { class: 'node-g' }, nodesG);
      if (isSel) addTargetReticle(g, x, y, r, color);
      const orb = el('circle', { cx: x, cy: y, r, fill: isSel ? color : 'var(--card, #13161f)', 'stroke-width': isSel ? 2.4 : 2, filter: isSel ? 'url(#p-glow)' : '' }, g);
      orb.style.stroke = color;
      const num = el('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 750, fill: isSel ? '#fff' : color, 'pointer-events': 'none' }, g);
      num.textContent = String(i + 1);
      const t1 = el('text', { x, y: y + r + 18, 'text-anchor': 'middle', class: 'node-title', 'font-size': 11 }, g);
      t1.textContent = node.title;
      const t2 = el('text', { x, y: y + r + 31, 'text-anchor': 'middle', class: 'node-sub', 'font-size': 9 }, g);
      t2.textContent = i === 3 ? 'Click to zoom ⊕' : node.sub;

      g.addEventListener('click', () => i === 3 ? selectNode(node.id, null, 'services') : selectNode(node.id, null, 'pillar'));
    });

    renderHoloHud(svg, W, H, 'CLICK ANY SERVICE TO OPEN SOLAR SYSTEM · ↔ PORTALS JUMP PILLARS', `${thread.name.toUpperCase()}`);
  }

  // LEVEL 3: HOLOGRAPHIC SERVICE SOLAR SYSTEM (Supports Indie + AWS + Azure + GCP Cloud Lenses!)
  function renderServiceSolarSvg(svg) {
    const currNode = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const thread = THREAD_MAP.get(currNode.thread) || PILLARS[0];
    const svcNode = DATA.nodes.find(n => n.thread === thread.id && n.row === 3) || currNode;
    const isBigCloud = state.cloudLens !== 'indie';
    const cloudInfo = CLOUD_META[state.cloudLens] || CLOUD_META.indie;
    const color = isBigCloud ? cloudInfo.color : thread.color;

    let items = [];
    let activeItem = null;
    if (isBigCloud) {
      const rList = ROSETTA_BY_THREAD.get(thread.id) || [];
      items = rList.map(r => {
        const p = r[state.cloudLens];
        return { id: r.id, name: p ? p.name : r.job, category: r.job, tag: `${cloudInfo.label} · ${thread.name}`, isRosetta: true };
      });
      activeItem = items.find(x => x.id === state.selectedRosettaId) || items[0] || null;
      if (activeItem) state.selectedRosettaId = activeItem.id;
    } else {
      const svcs = SERVICES_BY_NODE.get(svcNode.id) || [];
      items = svcs.map(s => ({ id: s.id, name: s.name, category: s.category, tag: s.tag, isRosetta: false }));
      activeItem = items.find(x => x.id === state.selectedServiceId) || items[0] || null;
      if (activeItem) state.selectedServiceId = activeItem.id;
    }

    const W = 700, H = 456;
    const cx = 350, cy = 234;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.width = '100%';
    svg.style.minWidth = '';
    svg.style.height = '';
    svg.innerHTML = '';

    const defs = el('defs', {}, svg);
    const glowF = el('filter', { id: 's-glow', x: '-70%', y: '-70%', width: '240%', height: '240%' }, defs);
    el('feGaussianBlur', { stdDeviation: '4', result: 'blur' }, glowF);
    const merge = el('feMerge', {}, glowF);
    el('feMergeNode', { in: 'blur' }, merge);
    el('feMergeNode', { in: 'SourceGraphic' }, merge);

    const sunGrad = el('radialGradient', { id: 'sun-aura', cx: '50%', cy: '50%', r: '50%' }, defs);
    const g1 = el('stop', { offset: '0%', 'stop-opacity': '0.35' }, sunGrad);
    g1.style.stopColor = color;
    const g2 = el('stop', { offset: '100%', 'stop-opacity': '0' }, sunGrad);
    g2.style.stopColor = color;

    const bgG = el('g', { 'data-parallax': 'bg' }, svg);
    const edgesG = el('g', { 'data-parallax': 'mid' }, svg);
    const animG = el('g', { 'data-parallax': 'mid' }, svg);
    const nodesG = el('g', { 'data-parallax': 'fg' }, svg);

    for (let i = 0; i < 34; i++) el('circle', { cx: ((i * 211 + 27) % 676) + 12, cy: ((i * 149 + 42) % 390) + 36, r: i % 3 === 0 ? 1.15 : 0.65, fill: 'var(--muted-foreground)', opacity: 0.14 }, bgG);
    el('circle', { cx, cy, r: 120, fill: 'url(#sun-aura)' }, bgG);

    const orbitRx = 236, orbitRy = 160;
    el('ellipse', { cx, cy, rx: orbitRx, ry: orbitRy, fill: 'none', stroke: 'var(--border, rgba(128,128,128,0.26))', 'stroke-width': 1.1, 'stroke-dasharray': '4 5' }, bgG);
    const rotOrbit = el('ellipse', { cx, cy, rx: orbitRx + 9, ry: orbitRy + 6, fill: 'none', stroke: color, 'stroke-opacity': 0.18, 'stroke-width': 1, 'stroke-dasharray': '16 10 3 10' }, bgG);
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${cx} ${cy}`, to: `360 ${cx} ${cy}`, dur: '110s', repeatCount: 'indefinite' }, rotOrbit);

    if (!activeItem) {
      const empty = el('text', { x: cx, y: cy, 'text-anchor': 'middle', class: 'node-title' }, nodesG);
      empty.textContent = 'No services yet — click "+" in the dock or flip Cloud Lens above!';
      return;
    }

    const others = items.filter(s => s.id !== activeItem.id);
    const count = others.length;
    const step = count > 0 ? (Math.PI * 2) / count : 0;
    const startAngle = -Math.PI / 2 + (count % 2 === 0 ? step / 2 : 0);

    others.forEach((s, i) => {
      const ang = startAngle + i * step;
      const px = cx + Math.cos(ang) * orbitRx;
      const py = cy + Math.sin(ang) * orbitRy;
      const edgeId = `svc-orbit-${i}`;

      const line = el('path', { id: edgeId, d: `M ${cx} ${cy} L ${px} ${py}`, fill: 'none', 'stroke-width': 1.25, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.34 }, edgesG);
      line.style.stroke = color;

      if (i % 2 === 0) {
        const pulse = el('circle', { r: 2.4, filter: 'url(#s-glow)' }, animG);
        pulse.style.fill = color;
        const am = el('animateMotion', { dur: `${2.2 + (i % 3) * 0.5}s`, begin: `-${i * 0.35}s`, repeatCount: 'indefinite' }, pulse);
        el('mpath', { href: `#${edgeId}` }, am);
      }

      const g = el('g', { class: 'node-g' }, nodesG);
      const w = 148, h = 40;
      const bx = Math.max(8, Math.min(W - w - 8, px - w / 2));
      const by = Math.max(46, Math.min(H - h - 24, py - h / 2));

      const card = el('rect', { x: bx, y: by, width: w, height: h, rx: 9, class: 'const-label-bg', 'stroke-width': 1.2 }, g);
      card.style.stroke = `color-mix(in srgb, ${color} 52%, var(--border, #444))`;
      const bar = el('rect', { x: bx + 1.5, y: by + 8, width: 2.8, height: h - 16, rx: 1.4 }, g);
      bar.style.fill = color;

      const t1 = el('text', { x: bx + 11, y: by + 17, class: 'node-title', 'font-size': 10.3 }, g);
      t1.textContent = s.name.length > 20 ? s.name.slice(0, 19) + '…' : s.name;
      const t2 = el('text', { x: bx + 11, y: by + 30.5, class: 'node-sub', 'font-size': 8.6 }, g);
      t2.textContent = s.category.length > 23 ? s.category.slice(0, 22) + '…' : s.category;

      g.addEventListener('click', () => {
        playTone(820, 1100, 0.05, 0.025);
        state.selectedId = svcNode.id;
        if (s.isRosetta) state.selectedRosettaId = s.id;
        else state.selectedServiceId = s.id;
        renderMain();
      });
    });

    // Center Glowing Holographic Reactor Sun
    const sunG = el('g', {}, nodesG);
    const pRing = el('circle', { cx, cy, r: 72, fill: 'none', 'stroke-width': 1.4, class: 'core-pulse' }, sunG);
    pRing.style.stroke = color;
    const rOuter = el('circle', { cx, cy, r: 64, fill: 'none', 'stroke-width': 1.3, 'stroke-dasharray': '10 6 2 6', 'stroke-opacity': 0.72 }, sunG);
    rOuter.style.stroke = color;
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `0 ${cx} ${cy}`, to: `360 ${cx} ${cy}`, dur: '28s', repeatCount: 'indefinite' }, rOuter);
    const rInner = el('circle', { cx, cy, r: 58, fill: 'none', 'stroke-width': 1, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.48 }, sunG);
    rInner.style.stroke = color;
    el('animateTransform', { attributeName: 'transform', type: 'rotate', from: `360 ${cx} ${cy}`, to: `0 ${cx} ${cy}`, dur: '18s', repeatCount: 'indefinite' }, rInner);

    const sun = el('circle', { cx, cy, r: 54, fill: 'var(--card, #13161f)', 'stroke-width': 2.5, filter: 'url(#s-glow)' }, sunG);
    sun.style.stroke = color;

    const catLbl = el('text', { x: cx, y: cy - 17, 'text-anchor': 'middle', 'font-size': 8, 'font-weight': 750, 'letter-spacing': '0.07em' }, sunG);
    catLbl.style.fill = color;
    const catStr = isBigCloud ? `${cloudInfo.label} · ${activeItem.category}` : activeItem.category;
    catLbl.textContent = (catStr.length > 21 ? catStr.slice(0, 20) + '…' : catStr).toUpperCase();

    const words = activeItem.name.split(' ');
    const l1 = words.length > 2 ? words.slice(0, 2).join(' ') : activeItem.name;
    const l2 = words.length > 2 ? words.slice(2).join(' ') : '';
    const st1 = el('text', { x: cx, y: cy + (l2 ? 1 : 5), 'text-anchor': 'middle', class: 'node-title', 'font-size': 11.4 }, sunG);
    st1.textContent = l1.length > 17 ? l1.slice(0, 16) + '…' : l1;
    if (l2) {
      const st2 = el('text', { x: cx, y: cy + 14.5, 'text-anchor': 'middle', class: 'node-title', 'font-size': 10.6 }, sunG);
      st2.textContent = l2.length > 18 ? l2.slice(0, 17) + '…' : l2;
    }
    const tag = el('text', { x: cx, y: cy + (l2 ? 28.5 : 22), 'text-anchor': 'middle', class: 'node-sub', 'font-size': 8.2 }, sunG);
    tag.textContent = activeItem.tag.length > 22 ? activeItem.tag.slice(0, 21) + '…' : activeItem.tag;

    renderHoloHud(svg, W, H, 'CLICK ANY ORBITING PLANET · SWITCH CLOUD LENS ABOVE (INDIE / AWS / AZURE / GCP)', `${cloudInfo.label.toUpperCase()} · ${activeItem.name.toUpperCase()}`);
  }

  // STRUCTURED GRID VIEW (for learners who prefer the 4xN matrix)
  function renderGridSvg(svg) {
    const visiblePillars = getVisiblePillars();
    const maxRows = getVisibleRows();
    const colW = 132, colGap = 12, padX = 12;
    const colIndex = new Map(visiblePillars.map((p, i) => [p.id, i]));
    const svgW = Math.max(700, padX * 2 + visiblePillars.length * colW + Math.max(0, visiblePillars.length - 1) * colGap);
    const svgH = maxRows === 2 ? 228 : 430;
    svg.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);
    svg.style.width = `${svgW}px`;
    svg.style.height = `${svgH}px`;
    svg.innerHTML = '';

    const offsetY = 38;
    const rowYs = [24 + offsetY, 124 + offsetY, 224 + offsetY, 324 + offsetY];
    const rowHs = [56, 56, 56, 62];
    const pos = (n) => {
      const c = colIndex.get(n.thread);
      if (c === undefined || n.row >= maxRows) return null;
      const x = padX + c * (colW + colGap), y = rowYs[n.row], h = rowHs[n.row];
      return { x, y, w: colW, h, cx: x + colW / 2, cy: y + h / 2 };
    };

    const bandsG = el('g', {}, svg), edgesG = el('g', {}, svg), nodesG = el('g', {}, svg);
    DATA.altitudes.slice(0, maxRows).forEach((alt, i) => {
      const by = rowYs[i] - 20;
      el('rect', { x: 4, y: by, width: svgW - 8, height: i === 3 ? 92 : 84, rx: 8, class: 'band-bg' }, bandsG);
      const lbl = el('text', { x: 14, y: by + 13, class: 'band-label' }, bandsG);
      lbl.textContent = alt.label;
    });

    const isStory = state.mode === 'story';
    const story = isStory ? (DATA.stories.find(s => s.id === state.storyId) || DATA.stories[0]) : null;
    const activeStoryStep = story ? (story.steps[state.storyStep] || story.steps[0]) : null;
    const focusNode = isStory ? NODE_MAP.get(activeStoryStep.nodeId) : NODE_MAP.get(state.hoveredId || state.selectedId);

    DATA.edges.forEach(([aId, bId]) => {
      const a = NODE_MAP.get(aId), b = NODE_MAP.get(bId);
      if (!a || !b) return;
      const pa = pos(a), pb = pos(b);
      if (!pa || !pb) return;
      const same = a.thread === b.thread;
      const d = a.row === b.row
        ? `M ${pa.x < pb.x ? pa.x + pa.w : pa.x} ${pa.cy} L ${pa.x < pb.x ? pb.x : pb.x + pb.w} ${pb.cy}`
        : `M ${pa.cx} ${pa.y + pa.h} C ${pa.cx} ${(pa.y + pa.h + pb.y) / 2}, ${pb.cx} ${(pa.y + pa.h + pb.y) / 2}, ${pb.cx} ${pb.y}`;
      const lit = !isStory && focusNode && ((same && a.thread === focusNode.thread) || (!same && (a.id === focusNode.id || b.id === focusNode.id)));
      const path = el('path', { d, class: `edge ${same ? '' : 'cross'} ${lit ? 'lit' : ''}` }, edgesG);
      if (lit) path.style.stroke = THREAD_MAP.get(same ? a.thread : focusNode.thread)?.color || 'var(--primary)';
    });

    DATA.nodes.forEach(n => {
      const p = pos(n);
      if (!p) return;
      const tColor = THREAD_MAP.get(n.thread)?.color || 'var(--primary)';
      const isSel = isStory ? (activeStoryStep.nodeId === n.id) : (state.selectedId === n.id);
      const ignited = isSel || (focusNode && focusNode.thread === n.thread);
      const g = el('g', { class: 'node-g' }, nodesG);
      const rect = el('rect', { x: p.x, y: p.y, width: p.w, height: p.h, rx: 8, fill: isSel ? 'var(--secondary)' : 'var(--card)', 'stroke-width': isSel ? 2 : 1.1 }, g);
      rect.style.stroke = ignited ? tColor : 'var(--border)';
      const bar = el('rect', { x: p.x + 8, y: p.y + 1, width: p.w - 16, height: 3, rx: 1.5 }, g);
      bar.style.fill = ignited ? tColor : 'var(--muted-foreground)';
      bar.style.opacity = ignited ? 1 : 0.25;
      const t1 = el('text', { x: p.x + 10, y: p.y + 24, class: 'node-title' }, g);
      t1.textContent = n.title.length > 17 ? n.title.slice(0, 16) + '…' : n.title;
      const t2 = el('text', { x: p.x + 10, y: p.y + 40, class: 'node-sub' }, g);
      t2.textContent = n.row === 3 ? `${(SERVICES_BY_NODE.get(n.id) || []).length} tools` : (n.sub.length > 22 ? n.sub.slice(0, 21) + '…' : n.sub);
      g.addEventListener('click', () => selectNode(n.id, null, n.row === 3 ? 'services' : 'galaxy'));
    });
  }

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function renderActiveGraph(svg) {
    svg.classList.toggle('is-grid', state.graphView === 'grid');
    if (state.graphView === 'grid') renderGridSvg(svg);
    else if (state.mode === 'story' || state.zoomLevel === 'galaxy') renderConstellationSvg(svg);
    else if (state.zoomLevel === 'pillar') renderPillarZoomSvg(svg);
    else renderServiceSolarSvg(svg);
    if (reduceMotion?.matches) svg.pauseAnimations?.();
    // On narrow screens the map scrolls sideways: start centred on "Your Idea"
    const sc = svg.parentElement;
    if (state.graphView !== 'grid' && sc && sc.scrollWidth > sc.clientWidth) {
      sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
    }
  }

  // ===== 5. HANDS-ON LIVE LABS =====
  function renderInteractiveLab(node, container) {
    if (node.id === 'var') {
      const val = state.labVarVal, inDb = state.labVarInDb;
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Live Lab · Type a value, then click Reload</span>
            <div class="lab-controls">
              <input id="lab-var-in" class="lab-input" style="width:88px;" value="${esc(val)}" />
              <button class="demo-btn ${!inDb ? 'active' : ''}" id="lab-var-ram">RAM</button>
              <button class="demo-btn ${inDb ? 'active' : ''}" id="lab-var-db">Postgres</button>
              <button class="demo-btn" id="lab-var-reload">Reload ↻</button>
            </div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">${inDb ? `await db.insert(scores).values({ value: "${esc(val)}" });` : `let score = "${esc(val)}"; // RAM sticky note`}</pre>
            <div class="output-box">
              <span class="output-label">Live State</span>
              <div class="output-val">${inDb ? `✓ Postgres holds: "${esc(val)}"` : `RAM holds: "${esc(val)}"`}</div>
              <div class="output-note" id="lab-var-note">${inDb ? 'Click Reload ↻ — Postgres survives!' : 'Click Reload ↻ to watch RAM wipe!'}</div>
            </div>
          </div>
        </div>
      `;
      document.getElementById('lab-var-in')?.addEventListener('input', (e) => { state.labVarVal = e.target.value; renderInteractiveLab(node, container); });
      document.getElementById('lab-var-ram')?.addEventListener('click', () => { state.labVarInDb = false; renderInteractiveLab(node, container); });
      document.getElementById('lab-var-db')?.addEventListener('click', () => { state.labVarInDb = true; renderInteractiveLab(node, container); });
      document.getElementById('lab-var-reload')?.addEventListener('click', () => {
        if (!state.labVarInDb) { state.labVarVal = '0 (WIPED!)'; renderInteractiveLab(node, container); document.getElementById('lab-var-note').textContent = 'RAM reset! Switch to Postgres and try again.'; }
        else document.getElementById('lab-var-note').textContent = `✓ Survived reload! Postgres still has "${state.labVarVal}".`;
      });
      return true;
    }

    if (node.id === 'sec-basics') {
      const inp = state.labSqlInput, safe = state.labSqlSafe;
      const isInjected = /or\s+1\s*=\s*1|--|;|drop\s+table/i.test(inp);
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Live Lab · Test SQL Injection vs Parameterized</span>
            <div class="lab-controls">
              <input id="lab-sql-in" class="lab-input" style="width:120px;" value="${esc(inp)}" />
              <button class="demo-btn" id="lab-sql-exploit">Try "1 OR 1=1"</button>
              <button class="demo-btn ${!safe ? 'active' : ''}" id="lab-sql-unsafe">Unsafe</button>
              <button class="demo-btn ${safe ? 'active' : ''}" id="lab-sql-safe">Safe ($1)</button>
            </div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">${safe ? `db.query("SELECT * FROM users WHERE id = $1", ["${esc(inp)}"]);` : `SELECT * FROM users WHERE id = ${esc(inp)};`}</pre>
            <div class="output-box">
              <span class="output-label">Result</span>
              <div class="output-val" style="color:${!safe && isInjected ? 'var(--destructive,#ef4444)' : 'var(--success,#22c55e)'};">${!safe && isInjected ? '⚠ DUMPED ALL 14,200 USERS!' : (safe && isInjected ? '✓ BLOCKED! Treated safely as text.' : '✓ Returned 1 user.')}</div>
              <div class="output-note">${safe ? 'Parameters separate data from SQL commands.' : 'Flip to Safe ($1) to block the injection.'}</div>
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
      const total = Number(state.labBillTotal), people = Number(state.labBillPeople);
      const badEdge = people <= 0 || Number.isNaN(people) || Number.isNaN(total);
      const raw = people === 0 ? 'Infinity (BUG!)' : (total / people).toFixed(2);
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Live Lab · Edge-Case Tester</span>
            <div class="lab-controls">
              <label style="font-size:12.5px;">$<input id="lab-tot" class="lab-input" type="number" style="width:58px;margin-left:3px;" value="${esc(total)}" /></label>
              <label style="font-size:12.5px;">People<input id="lab-ppl" class="lab-input" type="number" style="width:50px;margin-left:3px;" value="${esc(people)}" /></label>
              <button class="demo-btn" id="lab-try-zero">Try 0</button>
              <button class="demo-btn" id="lab-try-4">Try 4</button>
            </div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">function splitBill(total, people) {\n  if (people <= 0) throw Error("Need >= 1");\n  return (total / people).toFixed(2);\n}</pre>
            <div class="output-box">
              <span class="output-label">Assertion</span>
              <div class="output-val" style="color:${badEdge ? 'var(--warning,#f59e0b)' : 'var(--success,#22c55e)'};">${badEdge ? `⚠ Edge caught! Raw: ${raw}` : `✓ Passed: $${raw}/person`}</div>
              <div class="output-note">${badEdge ? 'Testing 0 and negatives catches real crashes!' : 'Set People to 0 to trigger the edge guard.'}</div>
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
      const ms = Number(state.labLatencyMs), seq = ms * 3;
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">Live Lab · Drag API Latency (3 calls)</span>
            <label style="font-size:12.5px;">Each call: <strong>${ms}ms</strong><input id="lab-lat" type="range" min="100" max="1000" step="50" value="${ms}" style="vertical-align:middle;margin-left:6px;" /></label>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            <div class="lab-bar-row"><span style="min-width:124px;">Sequential:</span><span class="lab-bar-track"><span class="lab-bar-fill" style="width:${Math.min(100, Math.round(seq / 30))}%;background:var(--warning,#f59e0b);"></span></span><strong style="min-width:52px;text-align:right;">${seq}ms</strong></div>
            <div class="lab-bar-row"><span style="min-width:124px;">Promise.all:</span><span class="lab-bar-track"><span class="lab-bar-fill" style="width:${Math.min(100, Math.round(ms / 30))}%;background:var(--success,#22c55e);"></span></span><strong style="min-width:52px;text-align:right;">${ms}ms</strong></div>
            <div class="output-note">Parallelizing saves <strong>${seq - ms}ms</strong> on every load (3× faster).</div>
          </div>
        </div>
      `;
      document.getElementById('lab-lat')?.addEventListener('input', (e) => { state.labLatencyMs = Number(e.target.value); renderInteractiveLab(node, container); });
      return true;
    }

    if (node.demo) {
      const st = node.demo.states[state.demoIdx] || node.demo.states[0];
      container.innerHTML = `
        <div class="sandbox-box">
          <div class="sandbox-head">
            <span class="sandbox-title">${esc(node.demo.label)}</span>
            <div class="lab-controls">${node.demo.states.map((s, i) => `<button class="demo-btn ${i === state.demoIdx ? 'active' : ''}" data-demo-idx="${i}">${esc(s.btn)}</button>`).join('')}</div>
          </div>
          <div class="sandbox-body">
            <pre class="code-pre">${esc(st.code)}</pre>
            <div class="output-box"><span class="output-label">Result</span><div class="output-val">${esc(st.out)}</div><div class="output-note">${esc(st.note)}</div></div>
          </div>
        </div>
      `;
      container.querySelectorAll('[data-demo-idx]').forEach(b => b.addEventListener('click', () => { state.demoIdx = Number(b.dataset.demoIdx); renderInteractiveLab(node, container); }));
      return true;
    }
    return false;
  }

  // ===== MAIN ROUTER =====
  function renderMain() {
    const main = document.getElementById('main-content');
    if (state.mode === 'atlas') renderMapMode(main);
    else if (state.mode === 'start') renderStartMode(main);
    else if (state.mode === 'story') renderStoryMode(main);
    else if (state.mode === 'quiz') renderQuizMode(main);
    else if (state.mode === 'catalog') renderCatalogMode(main);
    else if (state.mode === 'studio') renderStudioMode(main);
    syncHash();
  }

  // ===== MAP MODE: HERO STAGE + CALM TABBED FOCUS SHEET =====
  function renderMapMode(main) {
    const currNode = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const currThread = THREAD_MAP.get(currNode.thread) || PILLARS[0];
    const svcNodeForThread = DATA.nodes.find(n => n.thread === currThread.id && n.row === 3);
    const svcCount = svcNodeForThread ? (SERVICES_BY_NODE.get(svcNodeForThread.id) || []).length : 0;
    const activeTrack = TRACK_MAP.get(state.trackId);

    // Floating top-left HUD breadcrumbs INSIDE stage (zero extra toolbar!)
    const leftHud = state.graphView === 'constellation'
      ? `<div class="btn-row">
          <button class="glass-chip ${state.zoomLevel === 'galaxy' ? 'active' : ''}" data-zoom="galaxy">✦ Galaxy</button>
          ${state.zoomLevel !== 'galaxy' ? `<button class="glass-chip ${state.zoomLevel === 'pillar' ? 'active' : ''}" data-zoom="pillar"><span class="dot" style="background:${currThread.color}"></span>${esc(currThread.name)}</button>` : ''}
          ${state.zoomLevel === 'services' ? `<button class="glass-chip active" data-zoom="services">◎ ${svcCount} Services</button>` : ''}
          ${state.zoomLevel === 'galaxy' ? `<button class="glass-chip accent" id="quick-zoom-in">⊕ Zoom ${esc(currThread.name)}</button>` : ''}
          ${state.zoomLevel === 'pillar' && !state.hideCloud ? `<button class="glass-chip accent" id="quick-zoom-in">⊕ ${svcCount} Services</button>` : ''}
        </div>`
      : `<div class="btn-row"><span class="glass-chip active">⊞ Structured Grid</span></div>`;

    // Floating top-right HUD pills INSIDE stage (switches smoothly to Cloud Lens in Level 3!)
    const cloudLensPill = (state.graphView === 'constellation' && state.zoomLevel === 'services')
      ? `<div class="seg-pill" title="Switch Cloud Provider Lens" style="background:color-mix(in srgb, var(--card,#13161f) 84%, transparent);backdrop-filter:blur(10px);">
          ${['indie', 'aws', 'azure', 'gcp'].map(k => `<button class="${state.cloudLens === k ? 'active' : ''}" data-lens="${k}">${CLOUD_META[k].label}</button>`).join('')}
        </div>`
      : '';

    const rightHud = `
      <div class="btn-row">
        ${cloudLensPill}
        ${state.customBlueprintHighlight ? `<button class="glass-chip accent" id="clear-bp-hud">My Stack &times;</button>` : ''}
        ${state.trackId !== 'all' ? `<button class="glass-chip accent" id="clear-track-hud">${esc(activeTrack.label)} &times;</button>` : ''}
        ${state.zoomLevel !== 'services' ? `<button class="glass-chip ${state.hideCloud ? 'accent' : ''}" id="toggle-calm-hud" title="Beginner Calm Mode (Rows 1–2 only)">${state.hideCloud ? '☁ Full' : '🌱 Calm'}</button>` : ''}
        <div class="seg-pill" style="background:color-mix(in srgb, var(--card,#13161f) 78%, transparent);backdrop-filter:blur(10px);">
          <button class="${state.graphView === 'constellation' ? 'active' : ''}" data-gview="constellation" title="Constellation view">✦</button>
          <button class="${state.graphView === 'grid' ? 'active' : ''}" data-gview="grid" title="Grid view">⊞</button>
        </div>
      </div>
    `;

    const animClass = shouldRackFocus ? ' rack-focus' : '';
    shouldRackFocus = false;

    main.innerHTML = `
      <div class="stage-shell" id="hero-stage">
        <div class="stage-hud-top">${leftHud}${rightHud}</div>
        <div class="graph-scroll${animClass}">
          <svg id="atlas-svg" role="img" aria-label="Groundwork spatial software foundations map"></svg>
        </div>
      </div>
      <div class="sheet" id="focus-sheet"></div>
    `;

    const svgEl = document.getElementById('atlas-svg');
    renderActiveGraph(svgEl);
    wireStageSpatialControls(document.getElementById('hero-stage'), svgEl);
    renderFocusSheet(document.getElementById('focus-sheet'));

    main.querySelectorAll('[data-gview]').forEach(b => b.addEventListener('click', () => { state.graphView = b.dataset.gview; renderMapMode(main); }));
    main.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => setZoom(b.dataset.zoom)));
    main.querySelectorAll('[data-lens]').forEach(b => b.addEventListener('click', () => setCloudLens(b.dataset.lens)));
    document.getElementById('quick-zoom-in')?.addEventListener('click', () => setZoom(state.zoomLevel === 'galaxy' ? 'pillar' : 'services'));
    document.getElementById('toggle-calm-hud')?.addEventListener('click', () => {
      state.hideCloud = !state.hideCloud;
      if (state.hideCloud && state.zoomLevel === 'services') state.zoomLevel = 'galaxy';
      if (state.hideCloud && (NODE_MAP.get(state.selectedId)?.row || 0) >= 2) {
        const basic = DATA.nodes.find(n => n.thread === currThread.id && n.row === 0);
        if (basic) state.selectedId = basic.id;
      }
      render();
    });
    document.getElementById('clear-bp-hud')?.addEventListener('click', () => { state.customBlueprintHighlight = null; render(); });
    document.getElementById('clear-track-hud')?.addEventListener('click', () => applyTrack('all'));
  }

  // CALM TABBED FOCUS SHEET (with AWS · Azure · GCP Rosetta Cross-Translator on Row 4!)
  function renderFocusSheet(box) {
    const node = NODE_MAP.get(state.selectedId) || DATA.nodes[0];
    const thread = THREAD_MAP.get(node.thread) || PILLARS[0];
    const alt = DATA.altitudes[node.row];
    const ladder = DATA.nodes.filter(n => n.thread === node.thread).sort((a, b) => a.row - b.row);
    const prog = state.progress[node.id];

    const svcs = SERVICES_BY_NODE.get(node.id) || [];
    const rosettaList = ROSETTA_BY_THREAD.get(thread.id) || [];
    const isSvcRow = node.row === 3;
    const isBigCloud = isSvcRow && state.cloudLens !== 'indie' && rosettaList.length > 0;
    const cloudInfo = CLOUD_META[state.cloudLens] || CLOUD_META.indie;
    const activeRosetta = isBigCloud ? (rosettaList.find(r => r.id === state.selectedRosettaId) || rosettaList[0]) : null;
    const activeCloudSvc = activeRosetta ? activeRosetta[state.cloudLens] : null;
    const activeSvc = (!isBigCloud && isSvcRow && svcs.length) ? (svcs.find(s => s.id === state.selectedServiceId) || svcs[0]) : null;
    const content = activeSvc || node;
    const tie = (isSvcRow && !isBigCloud) ? TIE_MAP.get(node.id) : null;
    const hasLab = ['var', 'sec-basics', 'test-basics', 'async'].includes(node.id) || Boolean(node.demo);

    const headline = isBigCloud && activeCloudSvc
      ? `${activeCloudSvc.name}`
      : (state.lang === 'analogy'
        ? (activeSvc ? activeSvc.name : `${node.title} — ${node.analogyTitle || node.sub}`)
        : (activeSvc ? activeSvc.name : node.title));

    const summaryText = isBigCloud && activeRosetta && activeCloudSvc
      ? (state.lang === 'analogy' ? `${activeRosetta.analogy} ${activeCloudSvc.note}` : activeCloudSvc.note)
      : (state.lang === 'analogy'
        ? (activeSvc ? (activeSvc.analogy || activeSvc.summary) : (node.analogySummary || node.summary))
        : content.summary);

    const whenList = (state.lang === 'analogy' && content.analogyWhen) ? content.analogyWhen : content.when;
    const resources = isBigCloud && activeCloudSvc?.url
      ? [{ label: `${activeCloudSvc.name} Docs`, url: activeCloudSvc.url }]
      : (activeSvc ? (activeSvc.url ? [{ label: `${activeSvc.name} Docs`, url: activeSvc.url }] : []) : (node.resources || []));

    const aiTipText = isBigCloud && activeRosetta && activeCloudSvc
      ? `When directing AI on ${cloudInfo.full}: specify "${activeCloudSvc.name}" for ${activeRosetta.job.toLowerCase()}, request least-privilege IAM permissions, and ask for IaC (Terraform/CDK/Bicep) instead of manual console clicking.`
      : (content.aiTip || 'Explain your constraints clearly to AI before generating code.');

    let tabBody = '';
    if (state.sheetTab === 'lab' && hasLab) {
      tabBody = `<div id="live-lab-slot"></div>`;
    } else if (state.sheetTab === 'ai') {
      tabBody = `
        <div class="ai-banner">
          <span class="insight-lbl" style="color:var(--primary,#6366f1);">Directing AI with this</span>
          <p>${fmt(aiTipText)}</p>
          <div class="btn-row" style="margin-top:4px;">
            <button class="btn primary" id="copy-aitip-btn">Copy AI Tip</button>
            ${resources.map(r => `<a class="link-chip" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)} ↗</a>`).join('')}
            <button class="btn" id="feedback-btn" style="margin-left:auto;">Suggest edit</button>
          </div>
        </div>
        <div class="pill-group">
          <span class="insight-lbl" style="margin-right:4px;">Vertical Ladder:</span>
          ${ladder.map((step, i) => `${i > 0 ? '<span style="color:var(--muted-foreground);font-size:12.5px;">→</span>' : ''}<button class="pill ${step.id === node.id ? 'active' : ''}" data-jump="${step.id}"><span class="dot" style="background:${thread.color}"></span>${esc(step.title)}</button>`).join('')}
        </div>
      `;
    } else if (isBigCloud && activeRosetta) {
      // 4-Cloud Cross-Translator view!
      tabBody = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span class="insight-lbl">Same Job Across All 4 Clouds · ${esc(activeRosetta.job)}</span>
            <div class="btn-row">
              ${activeCloudSvc?.url ? `<a class="link-chip" href="${esc(activeCloudSvc.url)}" target="_blank" rel="noopener noreferrer">Official ${esc(cloudInfo.label)} Docs ↗</a>` : ''}
              <button class="btn" id="open-full-rosetta" style="padding:3px 9px;font-size:12.5px;">Full 40-Job Rosetta Stone →</button>
            </div>
          </div>
          <div class="cloud-strip">
            ${['aws', 'azure', 'gcp', 'indie'].map(prov => {
              const pObj = activeRosetta[prov];
              const m = CLOUD_META[prov];
              const isAct = prov === state.cloudLens;
              return `<button class="cloud-eq-btn ${isAct ? 'active' : ''}" data-eq-lens="${prov}" data-eq-id="${activeRosetta.id}">
                <span class="cloud-prov-tag ${prov}">${m.label}</span>
                <strong style="font-size:13.5px;line-height:1.25;">${esc(pObj?.name || '—')}</strong>
                <span style="font-size:12px;color:var(--muted-foreground);line-height:1.35;">${esc(pObj?.note || '')}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      // Default: Understand (ultra-clean 3-column editorial stripe + optional tie-breaker)
      tabBody = `
        ${whenList?.length ? `
          <div class="insights-clean">
            <div class="insight-col use">
              <span class="insight-lbl">When to use</span>
              <ul>${whenList.map(w => `<li>${fmt(w)}</li>`).join('')}</ul>
            </div>
            <div class="insight-col why">
              <span class="insight-lbl">Why it matters</span>
              <p>${fmt(content.why)}</p>
            </div>
            <div class="insight-col skip">
              <span class="insight-lbl">Skip / Watch out</span>
              <p>${fmt(content.avoid)}</p>
            </div>
          </div>
        ` : `<p class="sheet-summary">No tools in this custom pillar yet — press <strong>+</strong> in the dock to add one.</p>`}
        ${tie ? `
          <div class="tie-box">
            <span class="insight-lbl">Quick Tie-Breaker · ${esc(tie.title)}</span>
            <table class="tie-table">
              <thead><tr><th>Pick</th><th>Best when</th><th>Skip if</th></tr></thead>
              <tbody>${tie.rows.map(r => `<tr><td><strong>${esc(r.pick)}</strong></td><td>${fmt(r.bestFor)}</td><td>${fmt(r.skipIf)}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        ` : ''}
      `;
    }

    const row4Selector = isSvcRow ? `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div class="pill-group">
          ${isBigCloud
            ? rosettaList.map(r => `<button class="pill ${activeRosetta && r.id === activeRosetta.id ? 'active' : ''}" data-rosetta="${r.id}">${esc(r[state.cloudLens]?.name || r.job)}</button>`).join('')
            : svcs.map(s => `<button class="pill ${activeSvc && s.id === activeSvc.id ? 'active' : ''}" data-svc="${s.id}">${esc(s.name)}</button>`).join('')
          }
        </div>
        ${rosettaList.length ? `
          <div class="btn-row">
            <div class="seg-pill" title="Compare AWS, Azure, Google Cloud & Indie">
              ${['indie', 'aws', 'azure', 'gcp'].map(k => `<button class="${state.cloudLens === k ? 'active' : ''}" data-sheet-lens="${k}">${CLOUD_META[k].label}</button>`).join('')}
            </div>
            <button class="btn" id="sheet-rosetta-btn" style="padding:3px 9px;font-size:12.5px;">☁ Rosetta</button>
          </div>
        ` : ''}
      </div>
    ` : '';

    box.innerHTML = `
      <div class="sheet-head">
        <div style="flex:1;min-width:220px;">
          <div class="sheet-kicker">
            <span class="dot" style="background:${isBigCloud ? cloudInfo.color : thread.color}"></span>
            <span>${esc(alt.label)}</span>
            <span>·</span>
            <span>${esc(thread.name)}</span>
            ${isBigCloud && activeRosetta ? `<span>·</span><span style="color:${cloudInfo.color};">${esc(cloudInfo.full)} · ${esc(activeRosetta.job)}</span>` : (activeSvc ? `<span>·</span><span>${esc(activeSvc.category)}</span>` : '')}
          </div>
          <h2 class="sheet-title">${esc(headline)}</h2>
          <p class="sheet-summary">${fmt(summaryText)}</p>
        </div>
        <div class="btn-row">
          <button class="btn ${prog === 'got' ? 'got-it' : ''}" data-prog="got">${prog === 'got' ? '✓ Got it' : '○ Got it'}</button>
          <button class="btn ${prog === 'revisit' ? 'revisit' : ''}" data-prog="revisit">⚑</button>
          <button class="btn" id="copy-link-btn">Share</button>
        </div>
      </div>

      ${row4Selector}

      <div class="sheet-tabs">
        <div class="tab-strip">
          <button class="st-btn ${state.sheetTab === 'understand' ? 'active' : ''}" data-stab="understand">${isBigCloud ? '4-Cloud Equivalents' : 'Understand'}</button>
          ${hasLab ? `<button class="st-btn ${state.sheetTab === 'lab' ? 'active' : ''}" data-stab="lab">▶ Try It Live</button>` : ''}
          <button class="st-btn ${state.sheetTab === 'ai' ? 'active' : ''}" data-stab="ai">Direct AI & Ladder</button>
        </div>
        <div class="btn-row">
          ${ladder[node.row - 1] ? `<button class="btn" style="padding:3.5px 9px;font-size:12.5px;" data-jump="${ladder[node.row - 1].id}">↑ ${esc(ladder[node.row - 1].title)}</button>` : ''}
          ${ladder[node.row + 1] ? `<button class="btn primary" style="padding:3.5px 9px;font-size:12.5px;" data-jump="${ladder[node.row + 1].id}">↓ ${esc(ladder[node.row + 1].title)}</button>` : ''}
        </div>
      </div>

      ${tabBody}
    `;

    if (state.sheetTab === 'lab' && hasLab) renderInteractiveLab(node, document.getElementById('live-lab-slot'));

    box.querySelectorAll('[data-stab]').forEach(b => b.addEventListener('click', () => { state.sheetTab = b.dataset.stab; renderFocusSheet(box); }));
    box.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => selectNode(b.dataset.jump)));
    box.querySelectorAll('[data-svc]').forEach(b => b.addEventListener('click', () => {
      state.cloudLens = 'indie';
      state.selectedServiceId = b.dataset.svc;
      const svgEl = document.getElementById('atlas-svg');
      if (svgEl) renderActiveGraph(svgEl);
      renderFocusSheet(box);
      syncHash();
    }));
    box.querySelectorAll('[data-rosetta]').forEach(b => b.addEventListener('click', () => {
      state.selectedRosettaId = b.dataset.rosetta;
      const svgEl = document.getElementById('atlas-svg');
      if (svgEl) renderActiveGraph(svgEl);
      renderFocusSheet(box);
    }));
    box.querySelectorAll('[data-sheet-lens]').forEach(b => b.addEventListener('click', () => setCloudLens(b.dataset.sheetLens)));
    box.querySelectorAll('[data-eq-lens]').forEach(b => b.addEventListener('click', () => {
      const prov = b.dataset.eqLens;
      state.selectedRosettaId = b.dataset.eqId;
      setCloudLens(prov);
    }));
    document.getElementById('open-full-rosetta')?.addEventListener('click', () => { state.mode = 'catalog'; state.catalogSub = 'clouds'; state.catalogThread = thread.id; render(); });
    document.getElementById('sheet-rosetta-btn')?.addEventListener('click', () => { state.mode = 'catalog'; state.catalogSub = 'clouds'; state.catalogThread = thread.id; render(); });
    box.querySelectorAll('[data-prog]').forEach(b => b.addEventListener('click', () => toggleProgress(node.id, b.dataset.prog)));
    document.getElementById('copy-link-btn')?.addEventListener('click', () => { syncHash(); copyText(window.location.href, 'Link copied!'); });
    document.getElementById('copy-aitip-btn')?.addEventListener('click', () => copyText(aiTipText, 'AI tip copied!'));
    document.getElementById('feedback-btn')?.addEventListener('click', () => copyText(`[Groundwork Feedback] ${node.title} (${node.id}) — `, 'Feedback template copied!'));
  }

  // ===== START TONIGHT (Blueprint My Idea + Day 0 + Symptom Triage) =====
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
        : 'Create `index.html` or run `npm create vite@latest my-idea` → preview on `localhost` → deploy free on Cloudflare Pages.');

    const rules = [
      '1. Keep `.env*` in `.gitignore` and NEVER place secret keys in browser or mobile bundles.',
      '2. Explain every new `package.json` dependency before installing—keep dependencies minimal.',
      '3. NEVER persist user data in server RAM variables (`let items = []`)—use Postgres/storage.'
    ];
    picks.forEach((p, idx) => rules.push(`${idx + 4}. ${p.rule}`));
    rules.push(`${rules.length + 1}. Write a failing edge-case unit test (\`0\`, \`null\`, empty) before fixing bugs.`);

    const agentsMd = `# AGENTS.md — My Custom Project Guardrails\n## Minimal Stack\n${stackItems.map(s => `- ${s}`).join('\n')}\n\n## Engineering Rules\n${rules.join('\n')}`;
    const nodeSet = new Set(['var', 'types', 'func', 'sec-basics', 'test-basics']);
    if (needsBackend) { nodeSet.add('api-routes'); nodeSet.add('json-schemas'); nodeSet.add('test-app'); }
    picks.forEach(p => p.nodes.forEach(nid => nodeSet.add(nid)));
    return { stackItems, firstCmd, agentsMd, highlightNodes: Array.from(nodeSet) };
  }

  function renderStartMode(main) {
    const subNav = `
      <div class="sheet-tabs">
        <div class="tab-strip">
          <button class="st-btn ${state.startSub === 'blueprint' ? 'active' : ''}" data-ssub="blueprint">✨ Blueprint My Idea</button>
          <button class="st-btn ${state.startSub === 'day0' ? 'active' : ''}" data-ssub="day0">🌱 Day 0 Primer</button>
          <button class="st-btn ${state.startSub === 'triage' ? 'active' : ''}" data-ssub="triage">🚑 AI App Broke</button>
        </div>
      </div>
    `;

    let body = '';
    if (state.startSub === 'day0') {
      body = `
        <div><h2 class="sheet-title">Day 0 — Never Written Code Before?</h2><p class="sheet-summary">The 4 physical basics nobody explains before dropping you into cloud jargon.</p></div>
        <div class="grid-2">${DATA.dayZero.map(d => `<div class="mini-box"><strong>${esc(d.title)}</strong><div style="font-size:13px;color:var(--primary,#6366f1);font-weight:600;">${esc(d.analogy)}</div><p>${fmt(d.detail)}</p></div>`).join('')}</div>
      `;
    } else if (state.startSub === 'triage') {
      const sym = DATA.symptoms.find(s => s.id === state.symptomId) || DATA.symptoms[0];
      const symNode = NODE_MAP.get(sym.nodeId);
      body = `
        <div><h2 class="sheet-title">Symptom Triage — What Just Broke?</h2><p class="sheet-summary">Pick your symptom to get the architectural root cause and an exact fix prompt.</p></div>
        <div class="pill-group">${DATA.symptoms.map(s => `<button class="pill ${s.id === sym.id ? 'active' : ''}" data-sym="${s.id}">${esc(s.label)}</button>`).join('')}</div>
        <div class="grid-2">
          <div class="mini-box"><span class="insight-lbl">Root Cause</span><p>${fmt(sym.cause)}</p></div>
          <div class="ai-banner"><span class="insight-lbl" style="color:var(--primary);">Exact Fix Prompt</span><p>${fmt(sym.fixPrompt)}</p></div>
        </div>
        <div class="btn-row">
          <button class="btn primary" id="copy-fix-btn">Copy Fix Prompt</button>
          ${symNode ? `<button class="btn" data-jump-sym="${symNode.id}">Study ${esc(symNode.title)} →</button>` : ''}
        </div>
      `;
    } else {
      const bp = buildCustomBlueprint();
      body = `
        <div class="sheet-head">
          <div><h2 class="sheet-title">Blueprint My Idea</h2><p class="sheet-summary">Check what your idea needs to collapse 59 services into a minimal stack + copyable AGENTS.md.</p></div>
          <div class="btn-row">
            <button class="btn" id="highlight-bp-btn">Show on Map →</button>
            <button class="btn primary" id="copy-bp-agents">Copy AGENTS.md</button>
          </div>
        </div>
        <div class="pill-group">
          <span class="insight-lbl" style="margin-right:4px;">Presets:</span>
          <button class="pill" data-preset="">Creative 1-Pager ($0)</button>
          <button class="pill" data-preset="accounts,private-data">Weekend SaaS</button>
          <button class="pill" data-preset="accounts,private-data,ai-chat,rag-docs,slow-jobs">AI Tutor</button>
          <button class="pill" data-preset="accounts,private-data,uploads,mobile-app,payments">Mobile App</button>
        </div>
        <div class="pill-group">${DATA.blueprintFeatures.map(f => { const on = state.blueprintPicks.includes(f.id); return `<button class="pill ${on ? 'active' : ''}" data-bp="${f.id}">${on ? '✓' : '+'} ${esc(f.label)}</button>`; }).join('')}</div>
        <div class="grid-2">
          <div class="mini-box"><span class="insight-lbl">Your Minimal Stack</span><ul>${bp.stackItems.map(s => `<li>${fmt(s)}</li>`).join('')}</ul></div>
          <div class="mini-box"><span class="insight-lbl">First 5 Minutes Tonight</span><p>${fmt(bp.firstCmd)}</p></div>
        </div>
        <pre class="agents-pre">${esc(bp.agentsMd)}</pre>
      `;
    }

    main.innerHTML = `<div class="sheet">${subNav}${body}</div>`;
    main.querySelectorAll('[data-ssub]').forEach(b => b.addEventListener('click', () => { state.startSub = b.dataset.ssub; renderStartMode(main); }));
    main.querySelectorAll('[data-bp]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.bp; state.blueprintPicks = state.blueprintPicks.includes(id) ? state.blueprintPicks.filter(x => x !== id) : [...state.blueprintPicks, id]; renderStartMode(main); }));
    main.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => { state.blueprintPicks = b.dataset.preset ? b.dataset.preset.split(',') : []; renderStartMode(main); }));
    document.getElementById('copy-bp-agents')?.addEventListener('click', () => copyText(buildCustomBlueprint().agentsMd, 'AGENTS.md copied!'));
    document.getElementById('highlight-bp-btn')?.addEventListener('click', () => {
      const bp = buildCustomBlueprint();
      state.trackId = 'all'; state.hideCloud = false; state.zoomLevel = 'galaxy';
      state.customBlueprintHighlight = bp.highlightNodes;
      state.selectedId = bp.highlightNodes[bp.highlightNodes.length - 1] || 'var';
      state.mode = 'atlas'; render();
    });
    main.querySelectorAll('[data-sym]').forEach(b => b.addEventListener('click', () => { state.symptomId = b.dataset.sym; renderStartMode(main); }));
    document.getElementById('copy-fix-btn')?.addEventListener('click', () => { const s = DATA.symptoms.find(x => x.id === state.symptomId) || DATA.symptoms[0]; copyText(s.fixPrompt, 'Fix prompt copied!'); });
    main.querySelector('[data-jump-sym]')?.addEventListener('click', (e) => selectNode(e.currentTarget.dataset.jumpSym, null, 'pillar'));
  }

  // ===== STORY MODE =====
  function renderStoryMode(main) {
    const story = DATA.stories.find(s => s.id === state.storyId) || DATA.stories[0];
    const step = story.steps[state.storyStep] || story.steps[0];
    const node = NODE_MAP.get(step.nodeId) || DATA.nodes[0];

    main.innerHTML = `
      <div class="stage-shell" id="hero-stage">
        <div class="stage-hud-top">
          <div class="pill-group">${DATA.stories.map(st => `<button class="glass-chip ${st.id === story.id ? 'accent' : ''}" data-story="${st.id}">${esc(st.title)}</button>`).join('')}</div>
          <div class="seg-pill" style="background:color-mix(in srgb, var(--card,#13161f) 78%, transparent);">
            <button class="${state.graphView === 'constellation' ? 'active' : ''}" data-gview="constellation">✦</button>
            <button class="${state.graphView === 'grid' ? 'active' : ''}" data-gview="grid">⊞</button>
          </div>
        </div>
        <div class="graph-scroll rack-focus"><svg id="atlas-svg" role="img" aria-label="Story trace"></svg></div>
      </div>

      <div class="sheet">
        <div class="sheet-head">
          <div>
            <div class="sheet-kicker"><span>Step ${state.storyStep + 1} of ${story.steps.length}</span><span>·</span><span class="dot" style="background:${THREAD_MAP.get(node.thread)?.color}"></span><span>${esc(node.title)}</span></div>
            <h2 class="sheet-title">${esc(step.headline)}</h2>
          </div>
          <div class="btn-row">
            <button class="btn" id="story-prev" ${state.storyStep === 0 ? 'disabled style="opacity:0.4;"' : ''}>← Prev</button>
            <button class="btn primary" id="story-next">${state.storyStep < story.steps.length - 1 ? 'Next Step →' : 'Restart ↻'}</button>
            <button class="btn" data-open-node="${node.id}">Inspect</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="mini-box"><span class="insight-lbl">Technically</span><p>${fmt(step.detail)}</p></div>
          <div class="ai-banner"><span class="insight-lbl" style="color:var(--primary);">Everyday Analogy</span><p>${fmt(step.analogy)}</p></div>
        </div>
      </div>
    `;

    const svgEl = document.getElementById('atlas-svg');
    renderActiveGraph(svgEl);
    wireStageSpatialControls(document.getElementById('hero-stage'), svgEl);
    main.querySelectorAll('[data-story]').forEach(b => b.addEventListener('click', () => { state.storyId = b.dataset.story; state.storyStep = 0; renderStoryMode(main); syncHash(); }));
    main.querySelectorAll('[data-gview]').forEach(b => b.addEventListener('click', () => { state.graphView = b.dataset.gview; renderStoryMode(main); }));
    document.getElementById('story-prev')?.addEventListener('click', () => { if (state.storyStep > 0) { state.storyStep--; renderStoryMode(main); syncHash(); } });
    document.getElementById('story-next')?.addEventListener('click', () => { state.storyStep = (state.storyStep + 1) % story.steps.length; renderStoryMode(main); syncHash(); });
    main.querySelector('[data-open-node]')?.addEventListener('click', (e) => selectNode(e.currentTarget.dataset.openNode, null, 'pillar'));
  }

  // ===== PRACTICE (Quiz + Stack Critique + Mastery Report) =====
  function renderQuizMode(main) {
    const subNav = `
      <div class="sheet-tabs">
        <div class="tab-strip">
          <button class="st-btn ${state.quizSub === 'quiz' ? 'active' : ''}" data-qsub="quiz">Scenario Quiz (${DATA.quizzes.length})</button>
          <button class="st-btn ${state.quizSub === 'challenge' ? 'active' : ''}" data-qsub="challenge">Stack Critique (${DATA.stackChallenges.length})</button>
          <button class="st-btn ${state.quizSub === 'mastery' ? 'active' : ''}" data-qsub="mastery">Mastery Report</button>
        </div>
      </div>
    `;

    let body = '';
    if (state.quizSub === 'challenge') {
      const chal = DATA.stackChallenges[state.chalIdx] || DATA.stackChallenges[0];
      const sel = state.chalSelected[chal.id] || [];
      const graded = Boolean(state.chalGraded[chal.id]);
      const essentials = chal.options.filter(o => o.role === 'essential');
      const hitEss = essentials.filter(o => sel.includes(o.id)).length;
      const badPicks = chal.options.filter(o => (o.role === 'overkill' || o.role === 'trap') && sel.includes(o.id)).length;

      body = `
        <div class="sheet-head">
          <div class="pill-group">${DATA.stackChallenges.map((c, i) => `<button class="pill ${i === state.chalIdx ? 'active' : ''}" data-cidx="${i}">Challenge ${i + 1}</button>`).join('')}</div>
          <div class="btn-row"><button class="btn" id="chal-reset">Reset</button><button class="btn primary" id="chal-grade">Critique My Stack</button></div>
        </div>
        <div><h2 class="sheet-title">${esc(chal.title)}</h2><p class="sheet-summary">${esc(chal.brief)}</p></div>
        <div class="chal-grid">${chal.options.map(o => {
          const isSel = sel.includes(o.id);
          let cls = isSel ? 'selected' : '', tag = isSel ? '✓ Picked' : 'Click to pick';
          if (graded) {
            if ((o.role === 'essential' || o.role === 'good') && isSel) { cls = 'good'; tag = o.role === 'essential' ? '✓ Essential' : '✓ Smart'; }
            else if (o.role === 'essential' && !isSel) { cls = 'missed'; tag = '⚠ Missing'; }
            else if ((o.role === 'overkill' || o.role === 'trap') && isSel) { cls = 'bad'; tag = o.role === 'trap' ? '✗ Trap' : '✗ Overkill'; }
            else { cls = ''; tag = o.role === 'overkill' || o.role === 'trap' ? '✓ Skipped' : 'Optional'; }
          }
          return `<button class="chal-tile ${cls}" data-ctile="${o.id}"><span>${esc(o.label)}</span><span class="chal-note" style="font-weight:600;">${tag}</span>${graded ? `<span class="chal-note">${esc(o.why)}</span>` : ''}</button>`;
        }).join('')}</div>
        ${graded ? `<div class="ai-banner"><span class="insight-lbl" style="color:var(--primary);">Verdict</span><p>Nailed <strong>${hitEss}/${essentials.length} essentials</strong> · <strong>${badPicks} overkill/trap picks</strong>.</p></div>` : ''}
      `;
    } else if (state.quizSub === 'mastery') {
      const gotNodes = DATA.nodes.filter(n => state.progress[n.id] === 'got');
      const qAns = Object.keys(state.quizPicked).length;
      const qCor = DATA.quizzes.filter(q => state.quizPicked[q.id] !== undefined && q.options[state.quizPicked[q.id]]?.correct).length;
      const reportMd = `# Groundwork Mastery Report\n- Concepts Mastered: ${gotNodes.length}/${DATA.nodes.length}${gotNodes.length ? ` (${gotNodes.map(n => n.title).join(', ')})` : ''}\n- Decision Quiz: ${qCor}/${qAns} answered (${DATA.quizzes.length} total)`;
      body = `
        <div class="sheet-head"><div><h2 class="sheet-title">My Mastery Report</h2><p class="sheet-summary">Saved locally — copy as Markdown for a mentor or class check-in.</p></div><button class="btn primary" id="copy-report-btn">Copy Markdown</button></div>
        <pre class="agents-pre">${esc(reportMd)}</pre>
      `;
    } else {
      const q = DATA.quizzes[state.quizIdx] || DATA.quizzes[0];
      const picked = state.quizPicked[q.id], answered = picked !== undefined;
      const relNode = NODE_MAP.get(q.relatedNode);
      body = `
        <div class="sheet-head">
          <div class="pill-group">${DATA.quizzes.map((item, i) => {
            const p = state.quizPicked[item.id];
            const dotC = p === undefined ? 'var(--border,#666)' : (item.options[p].correct ? 'var(--success,#22c55e)' : 'var(--destructive,#ef4444)');
            return `<button class="pill ${i === state.quizIdx ? 'active' : ''}" data-qidx="${i}"><span class="dot" style="background:${dotC}"></span>Q${i + 1}</button>`;
          }).join('')}</div>
          <div class="btn-row"><button class="btn" id="q-prev" ${state.quizIdx === 0 ? 'disabled style="opacity:0.4;"' : ''}>←</button><button class="btn primary" id="q-next">Next →</button></div>
        </div>
        <p style="font-size:15px;font-weight:600;margin:0;">${fmt(q.scenario)}</p>
        <div class="quiz-options">${q.options.map((opt, idx) => {
          let cls = '', pre = '';
          if (answered) { if (opt.correct) { cls = 'correct'; pre = '✓ '; } else if (idx === picked) { cls = 'wrong'; pre = '✗ '; } }
          return `<button class="quiz-opt ${cls}" data-opt="${idx}"><span style="font-weight:600;">${pre}${fmt(opt.label)}</span>${answered ? `<span class="quiz-why">${fmt(opt.why)}</span>` : ''}</button>`;
        }).join('')}</div>
        ${answered && relNode ? `<div><button class="btn" data-jump-atlas="${relNode.id}">Explore ${esc(relNode.title)} on Map →</button></div>` : ''}
      `;
    }

    main.innerHTML = `<div class="sheet">${subNav}${body}</div>`;
    main.querySelectorAll('[data-qsub]').forEach(b => b.addEventListener('click', () => { state.quizSub = b.dataset.qsub; renderQuizMode(main); }));
    main.querySelectorAll('[data-qidx]').forEach(b => b.addEventListener('click', () => { state.quizIdx = Number(b.dataset.qidx); renderQuizMode(main); }));
    main.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => { state.quizPicked[DATA.quizzes[state.quizIdx].id] = Number(b.dataset.opt); playTone(700, 920, 0.05, 0.02); renderQuizMode(main); }));
    document.getElementById('q-prev')?.addEventListener('click', () => { if (state.quizIdx > 0) { state.quizIdx--; renderQuizMode(main); } });
    document.getElementById('q-next')?.addEventListener('click', () => { state.quizIdx = (state.quizIdx + 1) % DATA.quizzes.length; renderQuizMode(main); });
    main.querySelector('[data-jump-atlas]')?.addEventListener('click', (e) => selectNode(e.currentTarget.dataset.jumpAtlas, null, 'pillar'));
    main.querySelectorAll('[data-cidx]').forEach(b => b.addEventListener('click', () => { state.chalIdx = Number(b.dataset.cidx); renderQuizMode(main); }));
    main.querySelectorAll('[data-ctile]').forEach(b => b.addEventListener('click', () => {
      const chal = DATA.stackChallenges[state.chalIdx], sel = state.chalSelected[chal.id] || [], id = b.dataset.ctile;
      state.chalSelected[chal.id] = sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id];
      state.chalGraded[chal.id] = false; renderQuizMode(main);
    }));
    document.getElementById('chal-grade')?.addEventListener('click', () => { state.chalGraded[DATA.stackChallenges[state.chalIdx].id] = true; renderQuizMode(main); });
    document.getElementById('chal-reset')?.addEventListener('click', () => { const id = DATA.stackChallenges[state.chalIdx].id; state.chalSelected[id] = []; state.chalGraded[id] = false; renderQuizMode(main); });
    document.getElementById('copy-report-btn')?.addEventListener('click', () => copyText(document.querySelector('.agents-pre')?.textContent || '', 'Report copied!'));
  }

  // ===== DIRECTORY (Cloud Rosetta Stone + Curated Services + Tie-Breakers + Glossary) =====
  function renderCatalogMode(main) {
    const subNav = `
      <div class="sheet-tabs">
        <div class="tab-strip">
          <button class="st-btn ${state.catalogSub === 'clouds' ? 'active' : ''}" data-csub="clouds">☁ AWS · Azure · GCP (${DATA.cloudRosetta.length * 4})</button>
          <button class="st-btn ${state.catalogSub === 'services' ? 'active' : ''}" data-csub="services">Indie Stack (${DATA.services.length})</button>
          <button class="st-btn ${state.catalogSub === 'compare' ? 'active' : ''}" data-csub="compare">Tie-Breakers (${DATA.tieBreakers.length})</button>
          <button class="st-btn ${state.catalogSub === 'glossary' ? 'active' : ''}" data-csub="glossary">Glossary (${DATA.buzzwords.length})</button>
        </div>
        <input id="dir-filter" class="lab-input" style="width:190px;" placeholder="Filter EC2, Cosmos, BigQuery..." value="${esc(state.catalogQuery)}" />
      </div>
    `;

    const q = state.catalogQuery.trim().toLowerCase();
    let body = '';
    if (state.catalogSub === 'clouds') {
      const rows = DATA.cloudRosetta.filter(r => {
        if (state.catalogThread !== 'all' && r.thread !== state.catalogThread) return false;
        if (!q) return true;
        return `${r.job} ${r.analogy} ${r.aws.name} ${r.aws.note} ${r.azure.name} ${r.azure.note} ${r.gcp.name} ${r.gcp.note} ${r.indie.name} ${r.indie.note}`.toLowerCase().includes(q);
      });
      body = `
        <div>
          <h2 class="sheet-title" style="font-size:16px;">Cloud Rosetta Stone — AWS · Azure · Google Cloud · Indie</h2>
          <p class="sheet-summary">90% of big-cloud complexity is just 3 different brand names for the same ${DATA.cloudRosetta.length} foundational jobs. Click any service to launch its holographic Solar System on that cloud.</p>
        </div>
        <div class="pill-group">${DATA.threads.map(t => `<button class="pill ${state.catalogThread === t.id ? 'active' : ''}" data-cat-thread="${t.id}">${t.id !== 'all' ? `<span class="dot" style="background:${t.color}"></span>` : ''}${t.id === 'all' ? `All ${PILLARS.length}` : esc(t.name)}</button>`).join('')}</div>
        <div class="rosetta-wrap">
          <table class="rosetta-table">
            <thead>
              <tr>
                <th style="width:24%;">Job (Plain English)</th>
                <th style="width:19%;color:var(--warning,#f59e0b);">AWS</th>
                <th style="width:19%;color:var(--info,#38bdf8);">Azure</th>
                <th style="width:19%;color:var(--chart-2,#34d399);">Google Cloud</th>
                <th style="width:19%;color:var(--primary,#6366f1);">Indie / Modern</th>
              </tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map(r => {
                const th = THREAD_MAP.get(r.thread);
                return `<tr>
                  <td>
                    <div class="rosetta-job"><span class="dot" style="background:${th?.color || 'var(--primary)'};margin-right:5px;"></span>${esc(r.job)}</div>
                    <div class="rosetta-analogy">${esc(r.analogy)}</div>
                  </td>
                  <td><button class="rosetta-cell-btn" data-open-rosetta="${r.id}" data-open-lens="aws">${esc(r.aws.name)}</button></td>
                  <td><button class="rosetta-cell-btn" data-open-rosetta="${r.id}" data-open-lens="azure">${esc(r.azure.name)}</button></td>
                  <td><button class="rosetta-cell-btn" data-open-rosetta="${r.id}" data-open-lens="gcp">${esc(r.gcp.name)}</button></td>
                  <td><button class="rosetta-cell-btn" data-open-rosetta="${r.id}" data-open-lens="indie">${esc(r.indie.name)}</button></td>
                </tr>`;
              }).join('') : `<tr><td colspan="5" style="text-align:center;padding:18px;color:var(--muted-foreground);">No cloud services match "${esc(state.catalogQuery)}".</td></tr>`}
            </tbody>
          </table>
        </div>
      `;
    } else if (state.catalogSub === 'compare') {
      body = DATA.tieBreakers.map(tb => `
        <div class="tie-box">
          <div class="svc-top"><strong>${esc(tb.title)}</strong><button class="btn" style="padding:2px 8px;font-size:12px;" data-open-tie="${tb.nodeId}">Open Solar System →</button></div>
          <table class="tie-table"><thead><tr><th>Pick</th><th>Best when</th><th>Skip if</th></tr></thead>
          <tbody>${tb.rows.map(r => `<tr><td><strong>${esc(r.pick)}</strong></td><td>${fmt(r.bestFor)}</td><td>${fmt(r.skipIf)}</td></tr>`).join('')}</tbody></table>
        </div>
      `).join('');
    } else if (state.catalogSub === 'glossary') {
      const buzz = DATA.buzzwords.filter(b => !q || `${b.term} ${b.meaning}`.toLowerCase().includes(q));
      body = `<div class="glossary-grid">${buzz.map(b => {
        const node = NODE_MAP.get(b.nodeId), color = node ? (THREAD_MAP.get(node.thread)?.color || 'var(--primary)') : 'var(--primary)';
        return `<button class="gloss-card" data-gbuzz="${esc(b.term)}" data-gnode="${b.nodeId}"><div class="svc-top"><strong style="display:flex;align-items:center;gap:6px;"><span class="dot" style="background:${color}"></span>${esc(b.term)}</strong><span class="svc-cat">${node ? esc(node.title) : 'Map'}</span></div><span style="font-size:13.5px;color:var(--muted-foreground);">${esc(b.meaning)}</span></button>`;
      }).join('')}</div>`;
    } else {
      const list = DATA.services.filter(s => (state.catalogThread === 'all' || s.thread === state.catalogThread) && (!q || `${s.name} ${s.category} ${s.tag} ${s.summary} ${s.analogy || ''}`.toLowerCase().includes(q)));
      body = `
        <div class="pill-group">${DATA.threads.map(t => `<button class="pill ${state.catalogThread === t.id ? 'active' : ''}" data-cat-thread="${t.id}">${t.id !== 'all' ? `<span class="dot" style="background:${t.color}"></span>` : ''}${t.id === 'all' ? 'All' : esc(t.name)}</button>`).join('')}</div>
        <div class="catalog-grid">${list.map(s => {
          const color = THREAD_MAP.get(s.thread)?.color || 'var(--primary)';
          return `<div class="svc-card" data-open-svc="${s.id}" data-open-node="${s.nodeId}"><div class="svc-top"><strong style="display:flex;align-items:center;gap:6px;"><span class="dot" style="background:${color}"></span>${esc(s.name)}</strong><span class="svc-cat">${esc(s.category)}</span></div><span style="font-size:13.5px;color:var(--muted-foreground);">${fmt(state.lang === 'analogy' ? (s.analogy || s.summary) : s.summary)}</span><span style="font-size:13px;"><strong style="color:var(--success,#22c55e);">Use:</strong> ${fmt(s.when[0])}</span></div>`;
        }).join('')}</div>
      `;
    }

    main.innerHTML = `<div class="sheet">${subNav}${body}</div>`;
    main.querySelectorAll('[data-csub]').forEach(b => b.addEventListener('click', () => { state.catalogSub = b.dataset.csub; renderCatalogMode(main); }));
    document.getElementById('dir-filter')?.addEventListener('input', (e) => { state.catalogQuery = e.target.value; renderCatalogMode(main); document.getElementById('dir-filter')?.focus(); });
    main.querySelectorAll('[data-cat-thread]').forEach(b => b.addEventListener('click', () => { state.catalogThread = b.dataset.catThread; renderCatalogMode(main); }));
    main.querySelectorAll('[data-open-rosetta]').forEach(b => b.addEventListener('click', () => openCloudRosettaItem(b.dataset.openRosetta, b.dataset.openLens)));
    main.querySelectorAll('[data-open-svc]').forEach(c => c.addEventListener('click', () => { state.cloudLens = 'indie'; selectNode(c.dataset.openNode, c.dataset.openSvc, 'services'); }));
    main.querySelectorAll('[data-open-tie]').forEach(b => b.addEventListener('click', () => { state.cloudLens = 'indie'; selectNode(b.dataset.openTie, null, 'services'); }));
    main.querySelectorAll('[data-gnode]').forEach(c => c.addEventListener('click', () => { state.activeBuzzword = DATA.buzzwords.find(x => x.term === c.dataset.gbuzz) || null; selectNode(c.dataset.gnode, null, 'pillar'); }));
  }

  // ===== CREATOR STUDIO (+) =====
  function renderStudioMode(main) {
    const subNav = `
      <div class="sheet-tabs">
        <div class="tab-strip">
          <button class="st-btn ${state.studioTab === 'service' ? 'active' : ''}" data-stab="service">+ Service</button>
          <button class="st-btn ${state.studioTab === 'pillar' ? 'active' : ''}" data-stab="pillar">+ New Pillar</button>
          <button class="st-btn ${state.studioTab === 'buzzword' ? 'active' : ''}" data-stab="buzzword">+ Buzzword</button>
          <button class="st-btn ${state.studioTab === 'io' ? 'active' : ''}" data-stab="io">Export / Import</button>
        </div>
      </div>
    `;

    let body = '';
    if (state.studioTab === 'service') {
      const defThread = NODE_MAP.get(state.selectedId)?.thread || PILLARS[0].id;
      body = `<form class="form-grid" id="add-svc-form">
        <div class="field"><label>Name *</label><input name="name" required placeholder="e.g. Flutter, Cypress..." /></div>
        <div class="field"><label>Pillar *</label><select name="thread">${PILLARS.map(p => `<option value="${p.id}" ${p.id === defThread ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Category *</label><input name="category" required placeholder="e.g. Mobile Framework" /></div>
        <div class="field"><label>Docs URL</label><input name="url" type="url" placeholder="https://..." /></div>
        <div class="field full"><label>Plain-English Analogy *</label><input name="analogy" required placeholder="Explain it simply..." /></div>
        <div class="field"><label>When to use *</label><textarea name="when" required></textarea></div>
        <div class="field"><label>Skip / Watch out *</label><textarea name="avoid" required></textarea></div>
        <div class="field full"><button type="submit" class="btn primary">+ Add Service to Map</button></div>
      </form>`;
    } else if (state.studioTab === 'pillar') {
      body = `<form class="form-grid" id="add-pillar-form">
        <div class="field"><label>New Tech Pillar *</label><input name="name" required placeholder="e.g. Game Dev, Hardware & IoT..." /></div>
        <div class="field"><label>Color</label><select name="color">${PALETTE.map(c => `<option value="${c.value}">${c.label}</option>`).join('')}</select></div>
        <div class="field full"><label>Big Idea Analogy *</label><input name="aha" required placeholder="How does a basic idea scale up?" /></div>
        <div class="field"><label>ALT-01 Basic *</label><input name="r1" required placeholder="e.g. Game Loop" /></div>
        <div class="field"><label>ALT-02 App *</label><input name="r2" required placeholder="e.g. Physics & Input" /></div>
        <div class="field"><label>ALT-03 System *</label><input name="r3" required placeholder="e.g. Engines" /></div>
        <div class="field"><label>First Tool (optional)</label><input name="firstTool" placeholder="e.g. Godot" /></div>
        <div class="field full"><button type="submit" class="btn primary">+ Create 4-Altitude Pillar</button></div>
      </form>`;
    } else if (state.studioTab === 'buzzword') {
      body = `<form class="form-grid" id="add-buzz-form">
        <div class="field"><label>Term *</label><input name="term" required placeholder="e.g. WebAssembly" /></div>
        <div class="field"><label>Linked Node *</label><select name="nodeId">${DATA.nodes.map(n => `<option value="${n.id}">${esc(THREAD_MAP.get(n.thread)?.name)} → ${esc(n.title)}</option>`).join('')}</select></div>
        <div class="field full"><label>1-Sentence Explanation *</label><textarea name="meaning" required></textarea></div>
        <div class="field full"><button type="submit" class="btn primary">+ Add Buzzword</button></div>
      </form>`;
    } else {
      body = `<div class="field full"><label>Custom JSON</label><textarea id="io-json" style="min-height:130px;font-family:var(--font-mono);font-size:12.5px;">${esc(JSON.stringify(customData, null, 2))}</textarea></div>
        <div class="btn-row"><button class="btn primary" id="io-copy">Copy JSON</button><button class="btn" id="io-import">Import JSON</button><button class="btn danger" id="io-reset" style="margin-left:auto;">Reset Custom</button></div>`;
    }

    main.innerHTML = `<div class="sheet"><div><h2 class="sheet-title">Add Anything to Groundwork</h2><p class="sheet-summary">Expand with any tech domain, tool, or term—saved locally and exportable as JSON.</p></div>${subNav}${body}</div>`;
    main.querySelectorAll('[data-stab]').forEach(b => b.addEventListener('click', () => { state.studioTab = b.dataset.stab; renderStudioMode(main); }));
    document.getElementById('add-svc-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), threadId = fd.get('thread');
      const svcNode = DATA.nodes.find(n => n.thread === threadId && n.row === 3);
      if (!svcNode) return;
      const s = { id: 'custom-' + slug(fd.get('name')) + '-' + Date.now().toString(36), nodeId: svcNode.id, thread: threadId, category: String(fd.get('category')).trim(), name: String(fd.get('name')).trim(), tag: String(fd.get('category')).trim(), analogy: String(fd.get('analogy')).trim(), summary: String(fd.get('analogy')).trim(), when: [String(fd.get('when')).trim()], why: 'Fits your chosen architecture cleanly.', avoid: String(fd.get('avoid')).trim(), aiTip: 'Specify constraints when prompting AI with this tool.', url: String(fd.get('url') || '').trim() };
      customData.services.push(s); saveJson(CUSTOM_KEY, customData); rebuildData(); showToast(`Added "${s.name}"!`); selectNode(svcNode.id, s.id, 'services');
    });
    document.getElementById('add-pillar-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), name = String(fd.get('name')).trim(), tid = 'custom-' + slug(name) + '-' + Date.now().toString(36).slice(-3), aha = String(fd.get('aha')).trim();
      const r1 = String(fd.get('r1')).trim(), r2 = String(fd.get('r2')).trim(), r3 = String(fd.get('r3')).trim(), firstTool = String(fd.get('firstTool') || '').trim();
      customData.threads.push({ id: tid, name, color: fd.get('color'), aha, ahaAnalogy: aha });
      const n1 = `${tid}-r1`, n2 = `${tid}-r2`, n3 = `${tid}-r3`, n4 = `${tid}-svc`;
      customData.nodes.push(
        { id: n1, thread: tid, row: 0, title: r1, sub: 'Code foundation', analogyTitle: r1, analogySummary: aha, summary: `${r1} — core building block of ${name}.`, when: [`Learning ${name} basics.`], why: aha, avoid: 'Skipping fundamentals.', aiTip: `Ask AI for a 10-line minimal example of ${r1}.` },
        { id: n2, thread: tid, row: 1, title: r2, sub: 'App layer', analogyTitle: r2, analogySummary: aha, summary: `${r2} in live apps.`, when: [`Applying ${name}.`], why: aha, avoid: 'Over-engineering early.', aiTip: `Ask AI how ${r2} connects cleanly to tests.` },
        { id: n3, thread: tid, row: 2, title: r3, sub: 'System pillar', analogyTitle: r3, analogySummary: aha, summary: `${r3} architecture.`, when: [`Scaling ${name}.`], why: aha, avoid: 'Premature enterprise weight.', aiTip: `Compare 2–3 trade-offs for ${r3}.` },
        { id: n4, thread: tid, row: 3, title: name, sub: firstTool ? '1 tool' : 'Add tools', analogyTitle: `${name} Tools`, analogySummary: `Tools for ${name}.`, summary: `Curated tools for ${name}.` }
      );
      if (firstTool) customData.services.push({ id: 'custom-s-' + slug(firstTool), nodeId: n4, thread: tid, category: name, name: firstTool, tag: name, analogy: `Starter tool in ${name}.`, summary: firstTool, when: [`Building in ${name}.`], why: 'Strong ecosystem.', avoid: 'Using when simpler built-ins work.', aiTip: `Specify ${firstTool} when prompting AI.` });
      saveJson(CUSTOM_KEY, customData); rebuildData(); state.trackId = 'all'; showToast(`Created "${name}"!`); selectNode(n1, null, 'pillar');
    });
    document.getElementById('add-buzz-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), b = { term: String(fd.get('term')).trim(), meaning: String(fd.get('meaning')).trim(), nodeId: fd.get('nodeId') };
      customData.buzzwords.push(b); saveJson(CUSTOM_KEY, customData); rebuildData(); state.activeBuzzword = b; showToast(`Added "${b.term}"!`); selectNode(b.nodeId, null, 'pillar');
    });
    document.getElementById('io-copy')?.addEventListener('click', () => copyText(document.getElementById('io-json').value, 'JSON copied!'));
    document.getElementById('io-import')?.addEventListener('click', () => {
      try { const p = JSON.parse(document.getElementById('io-json').value); customData.threads = p.threads || []; customData.nodes = p.nodes || []; customData.services = p.services || []; customData.buzzwords = p.buzzwords || []; saveJson(CUSTOM_KEY, customData); rebuildData(); showToast('Imported!'); render(); } catch { showToast('Invalid JSON'); }
    });
    document.getElementById('io-reset')?.addEventListener('click', () => { customData.threads = []; customData.nodes = []; customData.services = []; customData.buzzwords = []; saveJson(CUSTOM_KEY, customData); rebuildData(); state.selectedId = 'var'; showToast('Reset complete.'); render(); });
  }

  function renderFooter() {
    document.getElementById('meta-footer').innerHTML = `
      <span>GROUNDWORK v${esc(DATA.meta.version)} · ${PILLARS.length} PILLARS · ${DATA.services.length + DATA.cloudRosetta.length * 3} AWS / AZURE / GCP & INDIE TOOLS · PRESS ⌘K ANYTIME</span>
      <span class="toast" id="toast-el">${esc(state.toastMsg)}</span>
    `;
  }

  // Global keyboard shortcuts (⌘K / Ctrl+K / / for Command Palette, Esc to zoom out, Arrows to navigate!)
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); state.cmdkOpen ? closeCmdk() : openCmdk(); return; }
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && !state.cmdkOpen) { e.preventDefault(); openCmdk(); return; }
    if (state.cmdkOpen || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'Escape' && state.mode === 'atlas' && state.zoomLevel !== 'galaxy') { setZoom(state.zoomLevel === 'services' ? 'pillar' : 'galaxy'); return; }
    if (state.mode === 'atlas') {
      const curr = NODE_MAP.get(state.selectedId), visible = getVisiblePillars(), maxRows = getVisibleRows();
      if (!curr) return;
      const col = visible.findIndex(p => p.id === curr.thread);
      if (col === -1) return;
      let dc = 0, dr = 0;
      if (e.key === 'ArrowRight') dc = 1; else if (e.key === 'ArrowLeft') dc = -1;
      else if (e.key === 'ArrowDown') dr = 1; else if (e.key === 'ArrowUp') dr = -1;
      else return;
      e.preventDefault();
      const nextT = visible[(col + dc + visible.length) % visible.length].id;
      const nextR = (curr.row + dr + maxRows) % maxRows;
      const target = DATA.nodes.find(n => n.thread === nextT && n.row === nextR);
      if (target) selectNode(target.id);
    }
  });

  function render() {
    renderTopBar();
    renderBuzzwordBanner();
    renderMain();
    renderDock();
    renderFooter();
    renderCmdk();
  }

  readHash();
  render();
})();
