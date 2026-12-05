/* AI Engineer Path — client app. Hash-routed, no dependencies, works from file://. */
(function () {
  'use strict';
  const C = window.COURSE;
  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#main');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- progress (localStorage, always optional) ---------- */
  const KEY = 'aiep-progress-v1';
  let P = { done: {}, quiz: {}, name: '', last: null, bm: [], recent: [] };
  try { P = Object.assign(P, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage unavailable */ }
  if (!Array.isArray(P.bm)) P.bm = [];
  if (!Array.isArray(P.recent)) P.recent = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* ignore */ } };
  const PASS = 0.7;
  const lessonKey = (m, l) => m.id + '/' + l.id;
  const isDone = (m, l) => !!P.done[lessonKey(m, l)];
  const quizPassed = m => (P.quiz[m.id] || 0) >= PASS;
  const modProgress = m => {
    const total = m.lessons.length + 1;
    return (m.lessons.filter(l => isDone(m, l)).length + (quizPassed(m) ? 1 : 0)) / total;
  };
  const totalItems = C.modules.reduce((n, m) => n + m.lessons.length + 1, 0);
  const overall = () => C.modules.reduce((n, m) => n + modProgress(m) * (m.lessons.length + 1), 0) / totalItems;
  const allDone = () => C.modules.every(m => modProgress(m) === 1);
  const findMod = id => C.modules.find(m => m.id === id);
  const flat = [];
  C.modules.forEach(m => { m.lessons.forEach(l => flat.push({ m, l })); flat.push({ m, quiz: true }); });
  const href = it => it.quiz ? `#/m/${it.m.id}/quiz` : `#/m/${it.m.id}/${it.l.id}`;
  const nextUndone = () => flat.find(it => it.quiz ? !quizPassed(it.m) : !isDone(it.m, it.l));

  /* ---------- icons (inline SVG, no emoji) ---------- */
  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="m12 3 2.8 5.8 6.2.8-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.8z"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    folder: '<path d="M3 6.5h6l2 2.5h10V19H3z"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    book: '<path d="M5 4h9a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a4 4 0 0 1 4-4h9"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
    down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17.5h.01"/>',
    thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0zM12 9v7"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    angle: '<path d="M4 20h16M4 20 16 6M9 20a6 6 0 0 0-1.8-4.3"/>',
    scissors: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5 20 18M8.5 15.5 20 6"/>'
  };
  // Each module gets its own icon and colour, keyed by id so reordering never shuffles them.
  const MOD_STYLE = {
    'foundations': [226, '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'],
    'python-math': [262, '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'],
    'classic-ai': [40, '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="12" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2v9.6M10.6 6.8 6.2 17M13.4 6.8l4.4 10.2"/>'],
    'machine-learning': [152, '<path d="M4 20V11M10 20V5M16 20v-6M3 20h18"/>'],
    'ml-in-depth': [172, '<circle cx="7" cy="8" r="1.6"/><circle cx="10" cy="6" r="1.6"/><circle cx="8" cy="11" r="1.6"/><circle cx="16" cy="15" r="1.6"/><circle cx="18" cy="18" r="1.6"/><circle cx="15" cy="19" r="1.6"/><path d="M3 21 21 3" stroke-dasharray="2 3"/>'],
    'deep-learning': [276, '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M10 10h4v4h-4z"/>'],
    'computer-vision': [198, '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'],
    'nlp-sequences': [320, '<path d="M4 6h10M4 10h16M4 14h7M4 18h12"/><path d="M17 14l2 2 3-4"/>'],
    'generative-models': [300, '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>'],
    'reinforcement-learning': [14, '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'],
    'llms': [206, '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.4A8 8 0 1 1 20 12z"/>'],
    'prompt-engineering': [340, '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>'],
    'llm-apis': [184, '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>'],
    'rag': [22, '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8M8 10.5h5M10.5 8v5"/>'],
    'agents': [128, '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13.5h.01M15 13.5h.01M9.5 17h5"/>'],
    'evals': [288, '<path d="M9 3h6M10 3v6.5L4.5 19a1 1 0 0 0 .9 1.5h13.2a1 1 0 0 0 .9-1.5L14 9.5V3M7.5 15h9"/>'],
    'harness': [168, '<path d="M14.7 6.3a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.9-5.9a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.5-.5-.5-2.5z"/>'],
    'finetuning-open-models': [244, '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"/>'],
    'applied-ml': [92, '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 18h7M17.5 14.5v7"/>'],
    'mlops-scaling': [214, '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>'],
    'trustworthy-ai': [46, '<path d="M12 3v18M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0zM8 21h8"/>'],
    'production-safety': [350, '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6zM9 12l2 2 4-4"/>'],
    'agi-career': [262, '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 14.5 6.5 12c1-4.5 5.5-9 13.5-9 0 8-4.5 12.5-9 13.5zM15 9h.01"/>']
  };
  const FALLBACK_ICON = '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>';
  const svg = (paths, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${paths}</svg>`;
  const tileVars = h => `--tile-bg:linear-gradient(135deg,hsl(${h} 90% 62%),hsl(${(h + 40) % 360} 85% 52%));--tile-fg:#fff;--tile-soft:hsl(${h} 90% 95%);--tile-ink:hsl(${h} 70% 32%)`;
  const tile = (m, lg) => { const [h, ico] = MOD_STYLE[m.id] || [HUES[(m.n - 1) % HUES.length], FALLBACK_ICON]; return `<span class="tile${lg ? ' lg' : ''}" style="${tileVars(h)}">${svg(ico)}</span>`; };
  const pageTile = (ico, h) => `<span class="tile" style="${tileVars(h)}">${svg(ico)}</span>`;
  const findLesson = key => { const [mid, lid] = key.split('/'); const m = findMod(mid); const l = m && m.lessons.find(x => x.id === lid); return l ? { m, l } : null; };
  const isBm = (m, l) => P.bm.includes(lessonKey(m, l));
  const toggleBm = (m, l) => { const k = lessonKey(m, l); P.bm = isBm(m, l) ? P.bm.filter(x => x !== k) : [k].concat(P.bm); save(); };

  /* ---------- theme / menu ---------- */
  $('#theme-btn').onclick = () => {
    const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('aiep-theme', t); } catch (e) { /* ignore */ }
  };
  const setMenu = open => { document.body.classList.toggle('menu-open', open); $('#menu-btn').setAttribute('aria-expanded', open); };
  $('#menu-btn').onclick = () => setMenu(!document.body.classList.contains('menu-open'));
  $('#scrim').onclick = () => setMenu(false);

  /* ---------- sidebar ---------- */
  const PAGES = [
    ['projects', 'Projects', I.folder, 32, () => C.projects.length],
    ['playground', 'Playground', I.sliders, 186, () => 4],
    ['glossary', 'Glossary', I.book, 268, () => C.glossary.length],
    ['resources', 'Resources', I.link, 142, () => C.resources.reduce((n, g) => n + g.items.length, 0)],
    ['certificate', 'Certificate', I.award, 42, () => '']
  ];
  function renderSidebar(route) {
    const on = v => route.view === v ? ' on' : '';
    const next = nextUndone();
    $('#side-nav').innerHTML =
      `<div class="nav-group">
        <a class="nav-item${on('home')}" href="#/">${svg(I.home)}Home</a>
        <a class="nav-item" href="${href(next || flat[0])}">${svg(I.play)}Continue<span class="count">${Math.round(overall() * 100)}%</span></a>
        <a class="nav-item${on('recent')}" href="#/recent">${svg(I.clock)}Recent<span class="count">${P.recent.length || ''}</span></a>
        <a class="nav-item${on('bookmarks')}" href="#/bookmarks">${svg(I.star)}Bookmarks<span class="count">${P.bm.length || ''}</span></a>
      </div>
      <div class="nav-group"><span class="nav-label mono-label">Modules</span>` +
      C.modules.map(m => {
        const here = route.mod === m.id;
        const done = m.lessons.filter(l => isDone(m, l)).length;
        return `<details class="nav-mod"${here ? ' open' : ''}><summary class="nav-item${here && !route.lesson ? ' on' : ''}">${tile(m)}<span class="title">${esc(m.title)}</span><span class="count">${done ? done + '/' : ''}${m.lessons.length}</span>${svg(I.chev, 'chev')}</summary>
          <ul class="sub-list"><li><a href="#/m/${m.id}" class="${here && !route.lesson ? 'on' : ''}"><span class="tick"></span>Overview</a></li>` +
          m.lessons.map(l => `<li><a href="#/m/${m.id}/${l.id}" class="${here && route.lesson === l.id ? 'on' : ''}"><span class="tick">${isDone(m, l) ? '✓' : ''}</span>${esc(l.title)}</a></li>`).join('') +
          `<li><a href="#/m/${m.id}/quiz" class="${here && route.lesson === 'quiz' ? 'on' : ''}"><span class="tick">${quizPassed(m) ? '✓' : ''}</span>Module quiz</a></li></ul></details>`;
      }).join('') +
      `</div><div class="nav-group"><span class="nav-label mono-label">Practice &amp; reference</span>` +
      PAGES.map(([id, name, ico, h, n]) => `<a class="nav-item${on(id)}" href="#/${id}">${pageTile(ico, h)}${name}<span class="count">${n()}</span></a>`).join('') +
      `</div><div class="side-foot"><button type="button" class="btn ghost sm" id="backup">${svg(I.down)}Back up progress</button><label class="btn ghost sm linkish">${svg(I.up)}Restore progress<input type="file" id="restore" accept="application/json" hidden></label><small>Progress, bookmarks and history live in this browser only. Back up to move devices.</small></div>`;
    $('#backup').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(P, null, 2)], { type: 'application/json' }));
      a.download = 'ai-engineer-path-progress.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $('#restore').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => {
        const d = JSON.parse(t);
        if (!d || typeof d.done !== 'object' || typeof d.quiz !== 'object') throw new Error('not a progress file');
        const keys = a => Array.isArray(a) ? a.filter(k => typeof k === 'string' && findLesson(k)).slice(0, 200) : [];
        P = { done: d.done, quiz: d.quiz, name: String(d.name || ''), last: d.last || null, bm: keys(d.bm), recent: keys(d.recent).slice(0, 12) };
        save(); route(); alert('Progress restored.');
      }).catch(() => alert('That file is not a valid AI Engineer Path progress backup.'));
    };
    const cur = $('#side-nav .sub-list a.on');
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function renderTop(route, crumb) {
    const p = Math.round(overall() * 100);
    $('#top-progress').innerHTML = `<i></i><span class="txt">Saved locally ·</span> ${p}%`;
    $('#crumb').textContent = crumb;
    const lesson = route.view === 'm' && route.lesson && route.lesson !== 'quiz';
    $('#hints').innerHTML = `<button class="hint" type="button" data-open-palette><kbd>Ctrl</kbd><kbd>K</kbd> search</button>` +
      (lesson ? `<span class="hint"><kbd>B</kbd> bookmark</span><span class="hint"><kbd>M</kbd> mark complete</span><span class="hint"><kbd>N</kbd> next lesson</span>`
        : `<span class="hint"><kbd>/</kbd> also search</span><span class="hint"><kbd>T</kbd> theme</span>`);
  }

  /* ---------- views ---------- */
  const footer = '<footer class="site">AI Engineer Path — a free, self-contained curriculum. Your progress is saved in this browser only.</footer>';
  const lessonTotal = C.modules.reduce((n, m) => n + m.lessons.length, 0);
  const hours = Math.round(C.modules.reduce((n, m) => n + (parseFloat(m.time) || 0), 0));   // study time incl. exercises and projects, from module estimates
  const readHours = Math.round(C.modules.reduce((n, m) => n + m.lessons.reduce((a, l) => a + l.mins, 0), 0) / 6) / 10;   // reading time only

  const START_HERE = () => [
    ['foundations', 0], ['foundations', 4], ['python-math', 0], ['python-math', 1], ['machine-learning', 0],
    ['deep-learning', 0], ['llms', 0], ['prompt-engineering', 0], ['rag', 0]
  ].map(([id, li]) => { const m = findMod(id); return m && m.lessons[li] ? { m, l: m.lessons[li] } : null; }).filter(Boolean);
  // Roadmap phases are defined by module ids, so adding or reordering modules never breaks them.
  const PHASES = [
    ['Foundations', 'What AI is, the Python and maths you need, and classic AI: search, logic and planning.', ['foundations', 'python-math', 'classic-ai']],
    ['Machine & deep learning', 'Classic ML in depth, neural networks, vision, language, generative models and reinforcement learning.', ['machine-learning', 'ml-in-depth', 'deep-learning', 'computer-vision', 'nlp-sequences', 'generative-models', 'reinforcement-learning']],
    ['Build with LLMs', 'How LLMs work, prompting, APIs, structured output, tool use and retrieval-augmented generation.', ['llms', 'prompt-engineering', 'llm-apis', 'rag']],
    ['Agents & reliability', 'Build agents, measure them with evals, and wrap them in the harness that makes them dependable.', ['agents', 'evals', 'harness']],
    ['Ship, scale & grow', 'Fine-tuning, applied ML, training at scale, trustworthy and responsible AI, and your career.', ['finetuning-open-models', 'applied-ml', 'mlops-scaling', 'trustworthy-ai', 'production-safety', 'agi-career']]
  ];
  const QUICK = [
    ['#/playground/temperature', 'Temperature demo', 'See sampling change', I.thermo, 12],
    ['#/playground/tokens', 'Token & cost calculator', 'Estimate a bill', I.coins, 42],
    ['#/playground/cosine', 'Cosine similarity', 'Compare vectors', I.angle, 212],
    ['#/playground/chunking', 'Chunking visualiser', 'Split text for RAG', I.scissors, 142],
    ['#/projects', 'Projects', '9 builds with rubrics', I.folder, 32],
    ['#/glossary', 'Glossary', 'Every term explained', I.book, 268]
  ];

  function lessonRow(x) {
    return `<li><a href="#/m/${x.m.id}/${x.l.id}">${tile(x.m)}<span><b>${esc(x.l.title)}</b><small>Module ${x.m.n} · ${esc(x.m.title)}</small></span>${svg(I.arrow, 'arr')}</a></li>`;
  }

  function viewHome() {
    const next = nextUndone();
    const started = Object.keys(P.done).length || Object.keys(P.quiz).length;
    const pct = Math.round(overall() * 100);
    const doneLessons = Object.keys(P.done).length;
    const recent = P.recent.map(findLesson).filter(Boolean).slice(0, 4);
    const bms = P.bm.map(findLesson).filter(Boolean).slice(0, 4);
    const nextText = next ? (next.quiz ? `Quiz · ${next.m.title}` : next.l.title) : 'Everything complete';
    const phases = PHASES.map(([name, desc, ids], k) => {
      const ns = ids.map(findMod).filter(Boolean).map(m => m.n);
      return [`Phase ${k + 1}`, name, ns.length ? `Modules ${Math.min(...ns)}–${Math.max(...ns)}` : '', desc];
    }).filter(p => p[2]);
    main.innerHTML = `<div class="wrap">
      <div class="dash">
        <section>
          <div class="eyebrow"><span class="dot-live"></span><span class="mono-label">AI Engineer Path · runs in your browser</span><span class="pill-yellow">Free · no sign-up</span></div>
          <h1 class="display">Learn AI <span class="l2">from zero to <span class="hl">job-ready</span></span></h1>
          <p class="lede">Foundations, Python, ML, LLMs, RAG, agents, evals and production — <b>one path, in order, with code that runs right here</b>, exercises with solutions, quizzes and real projects.</p>
          <div class="cta"><a class="btn" href="${href(next || flat[0])}">${svg(I.play)}${started ? 'Continue learning' : 'Start learning'}</a><a class="btn ghost" href="#/m/${C.modules[0].id}">${svg(I.book)}View curriculum</a></div>
          <div class="start-card">
            <span class="corner">${started ? 'Up next' : 'Start here'}</span>
            <svg class="net" viewBox="0 0 220 120" aria-hidden="true">${(() => {
              const L = [[30, [30, 60, 90]], [110, [20, 47, 74, 101]], [190, [45, 75]]];
              let e = '', n = '';
              for (let a = 0; a < L.length - 1; a++) for (const y1 of L[a][1]) for (const y2 of L[a + 1][1]) e += `<line x1="${L[a][0]}" y1="${y1}" x2="${L[a + 1][0]}" y2="${y2}"/>`;
              L.forEach(([x, ys]) => ys.forEach((y, k) => { n += `<circle cx="${x}" cy="${y}" r="7" style="animation-delay:${(x / 60 + k * .3).toFixed(2)}s"/>`; }));
              return `<g class="edges">${e}</g><g class="nodes">${n}</g>`;
            })()}</svg>
            <div class="big-ico">${svg(I.play)}</div>
            <h2>${started ? 'Pick up where you left off' : 'Start with lesson one'}</h2>
            <p class="sub">${esc(nextText)}${next ? ` · Module ${next.m.n}` : ''}</p>
            <div class="chips">${['Python', 'ML', 'Transformers', 'LLMs', 'Prompts', 'RAG', 'Agents', 'Evals', 'Safety'].map(c => `<span class="chip">${c}</span>`).join('')}</div>
            <div class="row"><a class="btn dark" href="${href(next || flat[0])}">${started ? 'Resume' : 'Open lesson 1'}</a><button class="btn ghost" type="button" data-open-palette>${svg(I.search)}Search <kbd>Ctrl</kbd><kbd>K</kbd></button></div>
            <div class="note"><span class="dot-live"></span>No account · progress stays on this device</div>
          </div>
          <div class="statstrip">
            <div><span class="mono-label">Modules</span><b>${C.modules.length}</b></div>
            <div><span class="mono-label">Lessons</span><b>${lessonTotal}</b></div>
            <div><span class="mono-label">Reading</span><b>~${readHours}h</b></div>
            <div><span class="mono-label">With practice</span><b>~${hours}h</b></div>
          </div>
        </section>
        <aside>
          <div class="panel">
            <div class="panel-head"><span class="mono-label">Your progress</span><a href="#/certificate">Certificate →</a></div>
            <div class="big-pct">${pct}%</div>
            <div class="bar" style="margin:10px 0 8px"><i style="width:${pct}%"></i></div>
            <p class="meta">${doneLessons} of ${lessonTotal} lessons · ${C.modules.filter(quizPassed).length} of ${C.modules.length} quizzes passed</p>
          </div>
          <div class="panel">
            <div class="panel-head"><span class="mono-label">Recent</span><a href="#/recent">All →</a></div>
            ${recent.length ? `<ul class="mini-list">${recent.map(lessonRow).join('')}</ul>` : `<div class="empty"><b>Nothing here yet</b>Lessons you open show up here so you can pick up where you left off.</div>`}
          </div>
          <div class="panel">
            <div class="panel-head"><span class="mono-label">Your bookmarks</span><a href="#/bookmarks">All →</a></div>
            ${bms.length ? `<ul class="mini-list">${bms.map(lessonRow).join('')}</ul>` : `<div class="empty"><b>Pin your favourites</b>Press the star on any lesson (or <kbd>B</kbd>) to keep it here.</div>`}
          </div>
        </aside>
      </div>

      <div class="sec-head"><h2>Quick actions</h2></div>
      <div class="qa-grid">${QUICK.map(([u, t, d, ico, h]) => `<a class="qa" href="${u}">${pageTile(ico, h)}<span>${t}<small>${d}</small></span></a>`).join('')}</div>

      <div class="sec-head"><h2>Start here</h2></div>
      <p class="sec-sub">New to all of this? These nine lessons give you the core ideas fast. Hand-picked — nothing is tracked.</p>
      <ol class="ranked">${START_HERE().map((x, i) => `<li><a href="#/m/${x.m.id}/${x.l.id}"><span class="num">${String(i + 1).padStart(2, '0')}</span><span><b>${esc(x.l.title)}</b><small>${esc(x.m.title)}</small></span></a></li>`).join('')}</ol>

      <div class="sec-head"><h2>All modules</h2></div>
      <p class="sec-sub">No prerequisites — the course teaches the Python you need. Each module ends with a quiz; a module is complete when every lesson is read and the quiz is passed.</p>
      <div class="mod-grid">${C.modules.map(m => `<a class="mod-card" href="#/m/${m.id}"><div class="top">${tile(m, true)}<div><span class="n">MODULE ${String(m.n).padStart(2, '0')}</span><h3>${esc(m.title)}</h3></div></div><p>${esc(m.summary)}</p><div class="bar"><i style="width:${Math.round(modProgress(m) * 100)}%"></i></div><div class="meta-row"><span class="tag ${m.level}">${m.level}</span><span>${m.lessons.length} lessons · ${esc(m.time)}</span></div></a>`).join('')}</div>

      <div class="sec-head"><h2>The roadmap</h2></div>
      <div class="phases">${phases.map(p => `<div class="phase"><span class="mono-label">${p[0]} · ${p[2]}</span><h3>${p[1]}</h3><p>${p[3]}</p></div>`).join('')}</div>
      ${footer}</div>`;
  }

  function viewSaved(kind) {
    const isB = kind === 'bookmarks';
    const list = (isB ? P.bm : P.recent).map(findLesson).filter(Boolean);
    main.innerHTML = `<div class="narrow"><div class="crumbs"><a href="#/">Home</a> / ${isB ? 'Bookmarks' : 'Recent'}</div>
      <h1 class="page-title">${isB ? 'Bookmarks' : 'Recent lessons'}</h1>
      <p class="section-sub">${isB ? 'Lessons you starred. Press the star on a lesson, or <kbd>B</kbd>, to add or remove one.' : 'The last lessons you opened, newest first. Only lesson names are kept, in this browser.'}</p>
      ${list.length ? `<ul class="lesson-list">${list.map(x => `<li><a href="#/m/${x.m.id}/${x.l.id}">${tile(x.m)}<span>${esc(x.l.title)}<br><span class="meta">Module ${x.m.n} · ${esc(x.m.title)}</span></span><small>${isDone(x.m, x.l) ? '✓ done' : x.l.mins + ' min'}</small></a></li>`).join('')}</ul>
        ${list.length ? `<p style="margin-top:16px"><button class="btn ghost sm" type="button" id="clear-saved">Clear ${isB ? 'bookmarks' : 'history'}</button></p>` : ''}`
        : `<div class="empty"><b>Nothing here yet</b>${isB ? 'Bookmark lessons you want to come back to.' : 'Open a lesson and it will appear here.'}</div>`}${footer}</div>`;
    const c = $('#clear-saved');
    if (c) c.onclick = () => { if (isB) P.bm = []; else P.recent = []; save(); route(); };
  }

  function viewModule(m) {
    main.innerHTML = `<div class="narrow"><div class="crumbs"><a href="#/">Home</a> / Module ${String(m.n).padStart(2, '0')}</div>
      <div class="mod-head">${tile(m, true)}<div><h1 class="page-title" style="margin:0">${esc(m.title)}</h1><div class="tags"><span class="tag ${m.level}">${m.level}</span><span class="tag" title="Reading plus exercises">${esc(m.time)} incl. practice</span><span class="tag">${m.lessons.length} lessons</span></div></div></div>
      <p style="color:var(--muted);margin:.8rem 0">${esc(m.summary)}</p>
      <div class="bar"><i style="width:${Math.round(modProgress(m) * 100)}%"></i></div>
      <h2 class="section-title" style="font-size:1.2rem">After this module you can</h2><ul class="outcomes article" style="padding-left:1.3rem">${m.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
      <h2 class="section-title" style="font-size:1.2rem">Lessons</h2>
      <ul class="lesson-list">${m.lessons.map((l, i) => `<li><a href="#/m/${m.id}/${l.id}"><span class="num${isDone(m, l) ? ' ok' : ''}">${isDone(m, l) ? '✓' : i + 1}</span>${esc(l.title)}<small>${isBm(m, l) ? '★ ' : ''}${l.mins} min</small></a></li>`).join('')}
      <li><a href="#/m/${m.id}/quiz"><span class="num${quizPassed(m) ? ' ok' : ''}">${quizPassed(m) ? '✓' : '?'}</span>Module quiz (${m.quiz.length} questions)<small>${P.quiz[m.id] != null ? Math.round(P.quiz[m.id] * 100) + '% best' : ''}</small></a></li></ul>${footer}</div>`;
  }

  function neighbors(it) {
    const i = flat.findIndex(x => x.m === it.m && (it.quiz ? x.quiz : x.l === it.l));
    return { prev: flat[i - 1], next: flat[i + 1] };
  }
  const label = it => it ? (it.quiz ? `${it.m.title}: quiz` : it.l.title) : '';

  function viewLesson(m, l) {
    const it = { m, l }, { prev, next } = neighbors(it), done = isDone(m, l);
    main.innerHTML = `<div class="lesson-grid"><article class="article"><div class="crumbs"><a href="#/">Home</a> / <a href="#/m/${m.id}">${m.n}. ${esc(m.title)}</a></div>
      <h1>${esc(l.title)}</h1>
      <div class="lesson-tools"><span class="meta">${l.mins} min read (plus exercises) · Lesson ${m.lessons.indexOf(l) + 1} of ${m.lessons.length}</span><span class="spacer"></span><button id="bm" class="btn sm ${isBm(m, l) ? '' : 'ghost'}" type="button" aria-pressed="${isBm(m, l)}">${svg(I.star)}${isBm(m, l) ? 'Bookmarked' : 'Bookmark'}</button></div>${l.html}
      <div class="lesson-foot">${prev ? `<a class="btn ghost" href="${href(prev)}">← ${esc(label(prev))}</a>` : ''}<span class="spacer"></span>
      <button id="complete" class="btn ${done ? 'done' : 'ghost'}" type="button">${done ? '✓ Completed' : 'Mark complete'}</button>
      ${next ? `<a id="next" class="btn" href="${href(next)}">${esc(label(next))} →</a>` : ''}</div>${footer}</article>
      <nav class="toc" aria-label="On this page"><h4>On this page</h4>${l.toc.map(t => `<a href="#/m/${m.id}/${l.id}" data-id="${t.id}">${esc(t.text)}</a>`).join('')}</nav></div>`;
    $('#complete').onclick = () => { P.done[lessonKey(m, l)] = !P.done[lessonKey(m, l)]; if (!P.done[lessonKey(m, l)]) delete P.done[lessonKey(m, l)]; save(); renderChrome(); viewLesson(m, l); };
    const nx = $('#next');
    if (nx) nx.addEventListener('click', () => { if (!isDone(m, l)) { P.done[lessonKey(m, l)] = true; save(); } });
    main.querySelectorAll('.toc a').forEach(a => a.onclick = e => { e.preventDefault(); const t = document.getElementById(a.dataset.id); if (t) t.scrollIntoView({ behavior: 'smooth' }); });
    $('#bm').onclick = () => { toggleBm(m, l); renderChrome(); const b = $('#bm'), on = isBm(m, l); b.classList.toggle('ghost', !on); b.setAttribute('aria-pressed', on); b.innerHTML = svg(I.star) + (on ? 'Bookmarked' : 'Bookmark'); };
    P.last = lessonKey(m, l);
    P.recent = [lessonKey(m, l)].concat(P.recent.filter(k => k !== lessonKey(m, l))).slice(0, 12);
    save();
  }

  function viewQuiz(m) {
    const prevBest = P.quiz[m.id];
    // Shuffle option order on every attempt so answer position can't be guessed.
    const order = m.quiz.map(q => {
      const idx = q.options.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      return idx;
    });
    main.innerHTML = `<div class="narrow"><div class="crumbs"><a href="#/">Home</a> / <a href="#/m/${m.id}">${m.n}. ${esc(m.title)}</a> / Quiz</div>
      <h1 class="page-title">Quiz: ${esc(m.title)}</h1><p class="meta">${m.quiz.length} questions · answer every question · score ${Math.round(PASS * 100)}% or more to pass${prevBest != null ? ` · your best: ${Math.round(prevBest * 100)}%` : ''}</p>
      <form id="quiz">${m.quiz.map((q, i) => `<div class="q" data-i="${i}"><h3>${i + 1}. ${esc(q.q)}</h3>${order[i].map(j => `<label class="opt"><input type="radio" name="q${i}" value="${j}"><span>${esc(q.options[j])}</span></label>`).join('')}<div class="why" hidden></div></div>`).join('')}
      <div class="lesson-foot"><button class="btn" type="submit">Check answers</button><a class="btn ghost" href="#/m/${m.id}">Back to module</a></div><div id="result"></div></form>${footer}</div>`;
    $('#quiz').onsubmit = e => {
      e.preventDefault();
      const missing = m.quiz.map((_, i) => i).filter(i => !main.querySelector(`.q[data-i="${i}"] input:checked`));
      main.querySelectorAll('.q').forEach(b => b.classList.toggle('missing', missing.includes(+b.dataset.i)));
      if (missing.length) {
        $('#result').innerHTML = `<p class="score fail">Answer every question before checking — ${missing.length} still unanswered (question ${missing.map(i => i + 1).join(', ')}).</p>`;
        main.querySelector(`.q[data-i="${missing[0]}"]`).scrollIntoView({ block: 'center' });
        return;
      }
      let right = 0;
      m.quiz.forEach((q, i) => {
        const box = main.querySelector(`.q[data-i="${i}"]`);
        const chosen = box.querySelector('input:checked');
        const c = chosen ? +chosen.value : -1;
        if (c === q.answer) right++;
        box.querySelectorAll('.opt').forEach(o => { const v = +o.querySelector('input').value; o.classList.toggle('right', v === q.answer); o.classList.toggle('wrong', v === c && c !== q.answer); o.querySelector('input').disabled = true; });
        const why = box.querySelector('.why');
        why.hidden = false;
        why.textContent = (c === q.answer ? '✓ Correct. ' : c === -1 ? 'Unanswered. ' : '✗ Not quite. ') + q.why;
      });
      const score = right / m.quiz.length, pass = score >= PASS;
      if (score > (P.quiz[m.id] || 0)) { P.quiz[m.id] = score; save(); }
      renderChrome();
      const nx = flat[flat.findIndex(x => x.m === m && x.quiz) + 1];
      const left = m.lessons.filter(l => !isDone(m, l)).length;
      const verdict = !pass ? `You need ${Math.ceil(PASS * m.quiz.length)} to pass. Read the explanations above, review the lessons and try again.`
        : left ? `Quiz passed. Finish the ${left} remaining lesson${left > 1 ? 's' : ''} to complete this module.` : 'Quiz passed — module complete.';
      $('#result').innerHTML = `<div class="score ${pass ? 'pass' : 'fail'}">${right}/${m.quiz.length} — ${verdict}</div>
        <button class="btn ghost" type="button" id="retry">Retry with new order</button> <a class="btn ghost" href="#/m/${m.id}">Back to lessons</a>
        ${pass ? (nx ? `<a class="btn" href="${href(nx)}">Next: ${esc(nx.m.title)} →</a>` : `<a class="btn" href="#/certificate">Get your certificate →</a>`) : ''}`;
      $('#retry').onclick = () => { viewQuiz(m); window.scrollTo({ top: 0, behavior: 'instant' }); };
      $('#result').scrollIntoView({ block: 'center' });
    };
  }

  function viewGlossary() {
    main.innerHTML = `<div class="narrow"><h1 class="page-title">Glossary</h1><p class="section-sub">${C.glossary.length} terms you will meet in AI engineering.</p>
      <input class="filter" id="gf" type="search" placeholder="Filter terms…" aria-label="Filter glossary"><dl class="gloss" id="gl"></dl>${footer}</div>`;
    const draw = q => {
      q = q.toLowerCase();
      $('#gl').innerHTML = C.glossary.filter(g => !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)).map(g => `<div><dt>${esc(g.term)}</dt><dd>${g.def}</dd></div>`).join('') || '<p>No matching terms.</p>';
    };
    draw(''); $('#gf').oninput = e => draw(e.target.value);
  }

  function viewResources() {
    main.innerHTML = `<div class="narrow"><h1 class="page-title">Resources</h1>
      <p class="section-sub">This portal is designed to be complete on its own. These are primary sources and official docs for when you want to go deeper or check what has changed — AI moves fast, and official docs are always the source of truth for model names, prices and limits.</p>
      ${C.resources.map(g => `<section class="res-group"><h2 class="section-title" style="font-size:1.2rem">${esc(g.group)}</h2><ul class="res-list">${g.items.map(i => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.title)}${i.note ? `<span>${esc(i.note)}</span>` : ''}</a></li>`).join('')}</ul></section>`).join('')}${footer}</div>`;
  }

  function viewProjects() {
    main.innerHTML = `<div class="narrow"><h1 class="page-title">Hands-on projects</h1><p class="section-sub">Reading builds understanding; building builds skill. Do these in order. Put them on GitHub — they are your portfolio.</p>
      ${C.projects.map((p, i) => `<section class="proj" id="${p.id}"><h2>${String(i + 1).padStart(2, '0')} · ${esc(p.title)}</h2><div class="row"><span class="tag ${p.level}">${esc(p.level || '')}</span><span class="tag">${esc(p.time || '')}</span><span class="tag">After: ${esc(p.after || '')}</span></div><div class="article">${p.html}</div></section>`).join('')}${footer}</div>`;
  }

  function viewCertificate() {
    const ok = allDone(), pct = Math.round(overall() * 100);
    main.innerHTML = `<div class="narrow"><h1 class="page-title no-print">Completion certificate</h1>
      ${ok ? `<p class="no-print section-sub">You finished every lesson and passed every quiz. Enter your name and print or save as PDF.</p><input class="filter no-print" id="nm" placeholder="Your name" maxlength="60" value="${esc(P.name || '')}" aria-label="Your name">
      <div class="cert"><h1>Certificate of Completion</h1><p>This certifies that</p><div class="name" id="cname"></div><p>has completed all ${C.modules.length} modules of the<br><b style="color:var(--text)">AI Engineer Path</b><br>covering foundations, machine learning, LLMs, RAG, agents, evals, harness engineering and responsible AI.</p><p style="margin-top:1.5rem" id="cdate"></p></div>
      <p class="no-print"><button class="btn" id="print" type="button">Print / Save as PDF</button></p><p class="no-print" style="color:var(--muted);font-size:.85rem;margin-top:1rem">This is a self-issued certificate of completion for personal motivation. It is not an accredited credential — your projects are the real proof of skill.</p>`
      : `<p class="section-sub">Finish all lessons and pass every quiz to unlock your certificate. You are at <b>${pct}%</b>.</p><div class="bar" style="max-width:400px"><i style="width:${pct}%"></i></div><p style="margin-top:1rem"><a class="btn" href="${href(nextUndone() || flat[0])}">Continue learning</a></p>`}${footer}</div>`;
    if (ok) {
      const upd = () => { $('#cname').textContent = $('#nm').value.trim() || 'Your Name'; P.name = $('#nm').value.trim(); save(); };
      $('#cdate').textContent = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      $('#nm').oninput = upd; upd();
      $('#print').onclick = () => window.print();
    }
  }

  function view404() {
    main.innerHTML = `<div class="narrow"><h1 class="page-title">Page not found</h1><p class="section-sub" style="margin-top:.6rem">There is no page at <code>${esc(location.hash || '/')}</code>. It may have been renamed, or the link has a typo.</p>
      <p style="display:flex;gap:.8rem;flex-wrap:wrap"><a class="btn" href="#/">Go to home</a><a class="btn ghost" href="#/m/${C.modules[0].id}">Start the course</a></p>
      <p style="margin-top:1rem;color:var(--muted)">Tip: press <kbd>Ctrl</kbd><kbd>K</kbd> to search every lesson.</p>${footer}</div>`;
  }

  /* ---------- playground ---------- */
  function viewPlayground() {
    main.innerHTML = `<div class="narrow"><h1 class="page-title">Playground</h1><p class="section-sub">Small interactive demos of ideas from the course. Everything runs in your browser.</p>
      <section class="play" id="pg-temperature"><h2>1 · Temperature and sampling</h2><p>A model scores every possible next token; temperature reshapes those scores into probabilities. Prompt: <i>“The capital of France is”</i></p>
        <label>Temperature: <b id="t-val">1.0</b></label><input type="range" id="temp" min="0.05" max="3" step="0.05" value="1"><div class="bars" id="t-bars"></div>
        <p style="margin-top:.6rem;font-size:.88rem">Low temperature → the top token dominates (predictable, repeatable). High temperature → probability spreads out (varied, riskier). See module 5.</p></section>
      <section class="play" id="pg-tokens"><h2>2 · Token &amp; cost estimator</h2><p>Models bill per token. English averages roughly 4 characters per token — this is an estimate; real tokenizers differ by model and language.</p>
        <label>Your prompt text</label><textarea id="tk-text" rows="4">Summarise the following support ticket in two sentences and classify its urgency as low, medium or high.</textarea>
        <div class="two"><div><label>Expected output tokens</label><input type="number" id="tk-out" value="300" min="0"></div><div><label>Requests per day</label><input type="number" id="tk-n" value="1000" min="0"></div>
        <div><label>Input price ($ per 1M tokens) — enter your model's price</label><input type="number" id="tk-pi" value="3" min="0" step="0.01"></div><div><label>Output price ($ per 1M tokens)</label><input type="number" id="tk-po" value="15" min="0" step="0.01"></div></div>
        <div class="pill-row" id="tk-res"></div><p style="font-size:.8rem;color:var(--muted);margin-top:.5rem">Default prices are placeholders. Check your provider's pricing page.</p></section>
      <section class="play" id="pg-cosine"><h2>3 · Cosine similarity</h2><p>Embeddings turn text into vectors; similarity search compares their direction. Enter vectors as comma-separated numbers.</p>
        <div class="two"><div><label>Vector A</label><input type="text" id="cs-a" value="0.9, 0.1, 0.3"></div><div><label>Vector B</label><input type="text" id="cs-b" value="0.8, 0.2, 0.4"></div></div><div class="pill-row" id="cs-res"></div>
        <p style="font-size:.88rem;margin-top:.6rem">1 = same direction (very similar meaning), 0 = unrelated, −1 = opposite. Try <code>1,0</code> and <code>0,1</code>.</p></section>
      <section class="play" id="pg-chunking"><h2>4 · Chunking visualiser (for RAG)</h2><p>Split text into overlapping chunks before embedding. Overlap (highlighted) protects sentences that straddle a boundary.</p>
        <label>Text</label><textarea id="ch-text" rows="4">Retrieval-augmented generation looks up relevant documents and gives them to the model as context. Good chunking matters: chunks that are too small lose meaning, and chunks that are too large dilute the signal and waste tokens. Overlap keeps ideas from being cut in half.</textarea>
        <div class="two"><div><label>Chunk size (characters)</label><input type="number" id="ch-size" value="120" min="20"></div><div><label>Overlap (characters)</label><input type="number" id="ch-ov" value="30" min="0"></div></div><p id="ch-warn" class="warn-text" role="status"></p><div class="chunks" id="ch-out"></div></section>${footer}</div>`;

    const logits = [['" Paris"', 6.0], ['" Lyon"', 3.4], ['" the"', 3.0], ['" a"', 2.0], ['" Berlin"', 1.2]];
    const temp = $('#temp');
    const drawT = () => {
      const t = +temp.value; $('#t-val').textContent = t.toFixed(2);
      const ex = logits.map(l => Math.exp(l[1] / t)), s = ex.reduce((a, b) => a + b, 0);
      $('#t-bars').innerHTML = logits.map((l, i) => { const p = ex[i] / s; return `<div class="brow"><span>${esc(l[0])}</span><div class="bar"><i style="width:${(p * 100).toFixed(1)}%"></i></div><span>${(p * 100).toFixed(1)}%</span></div>`; }).join('');
    };
    temp.oninput = drawT; drawT();

    const drawK = () => {
      const chars = $('#tk-text').value.length, tin = Math.ceil(chars / 4), tout = +$('#tk-out').value || 0, n = +$('#tk-n').value || 0;
      const per = (tin * (+$('#tk-pi').value || 0) + tout * (+$('#tk-po').value || 0)) / 1e6;
      $('#tk-res').innerHTML = `<span class="pill">Input ≈ <b>${tin}</b> tokens</span><span class="pill">Per request ≈ <b>$${per.toFixed(5)}</b></span><span class="pill">Per day ≈ <b>$${(per * n).toFixed(2)}</b></span><span class="pill">Per month ≈ <b>$${(per * n * 30).toFixed(2)}</b></span>`;
    };
    ['tk-text', 'tk-out', 'tk-n', 'tk-pi', 'tk-po'].forEach(id => $('#' + id).oninput = drawK); drawK();

    const drawC = () => {
      const parse = s => s.split(',').map(x => parseFloat(x)).filter(x => !isNaN(x));
      const a = parse($('#cs-a').value), b = parse($('#cs-b').value);
      if (!a.length || a.length !== b.length) { $('#cs-res').innerHTML = '<span class="pill">Vectors must be the same length (and not empty).</span>'; return; }
      const dot = a.reduce((s, x, i) => s + x * b[i], 0), na = Math.hypot(...a), nb = Math.hypot(...b);
      $('#cs-res').innerHTML = na && nb ? `<span class="pill">dot = <b>${dot.toFixed(3)}</b></span><span class="pill">|A| = <b>${na.toFixed(3)}</b></span><span class="pill">|B| = <b>${nb.toFixed(3)}</b></span><span class="pill">cosine = <b>${(dot / (na * nb)).toFixed(4)}</b></span>` : '<span class="pill">A zero vector has no direction.</span>';
    };
    $('#cs-a').oninput = $('#cs-b').oninput = drawC; drawC();

    const drawH = () => {
      const t = $('#ch-text').value, size = Math.max(20, +$('#ch-size').value || 20), asked = Math.max(0, +$('#ch-ov').value || 0), maxOv = Math.floor(size / 2), ov = Math.min(asked, maxOv), out = [];
      $('#ch-ov').max = maxOv;
      $('#ch-warn').textContent = asked > maxOv ? `Overlap must be less than the chunk size — at most half of it (${maxOv}) in practice. Using ${maxOv}.` : '';
      for (let s = 0; s < t.length; s += size - ov) { out.push([s, t.slice(s, s + size)]); if (s + size >= t.length) break; }
      $('#ch-out').innerHTML = `<p style="font-size:.85rem;color:var(--muted);margin-top:.6rem">${out.length} chunks</p>` + out.map(([s, c], i) => {
        const o = i ? Math.min(ov, c.length) : 0;
        return `<div class="chunk"><small>chunk ${i + 1} · chars ${s}–${s + c.length}</small><mark>${esc(c.slice(0, o))}</mark>${esc(c.slice(o))}</div>`;
      }).join('');
    };
    ['ch-text', 'ch-size', 'ch-ov'].forEach(id => $('#' + id).oninput = drawH); drawH();
  }

  /* ---------- command palette (Ctrl/Cmd+K or /) ---------- */
  let index = null;
  const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
  const buildIndex = () => {
    index = [];
    PAGES.forEach(([id, name, ico]) => index.push({ t: name, sub: 'Page', kind: 'Page', url: '#/' + id, text: name, ico }));
    [['#/', 'Home', I.home], ['#/bookmarks', 'Bookmarks', I.star], ['#/recent', 'Recent lessons', I.clock]].forEach(([u, t, ico]) => index.push({ t, sub: 'Page', kind: 'Page', url: u, text: t, ico }));
    C.modules.forEach(m => {
      index.push({ t: m.title, sub: `Module ${m.n} · ${m.lessons.length} lessons`, kind: 'Module', url: '#/m/' + m.id, text: m.summary, m });
      m.lessons.forEach(l => index.push({ t: l.title, sub: `Module ${m.n} · ${m.title}`, kind: 'Lesson', url: `#/m/${m.id}/${l.id}`, text: strip(l.html), m }));
      index.push({ t: `${m.title}: quiz`, sub: `${m.quiz.length} questions`, kind: 'Quiz', url: `#/m/${m.id}/quiz`, text: '', ico: I.quiz });
    });
    C.glossary.forEach(g => index.push({ t: g.term, sub: strip(g.def).slice(0, 90).trim() + '…', kind: 'Glossary', url: '#/glossary', text: strip(g.def), ico: I.book }));
    QUICK.slice(0, 4).forEach(([u, t, d, ico]) => index.push({ t, sub: 'Playground · ' + d, kind: 'Tool', url: u, text: d, ico }));
  };
  const pal = $('#palette'), pq = $('#palette-q'), plist = $('#palette-list');
  let hits = [], sel = 0, lastFocus = null;
  const icoFor = e => e.m ? tile(e.m) : `<span class="ico-box">${svg(e.ico || I.arrow)}</span>`;
  function palRender() {
    if (!index) buildIndex();
    const q = pq.value.trim().toLowerCase();
    let groups;
    if (!q) {
      const next = nextUndone();
      const cont = next ? [{ t: next.quiz ? `${next.m.title}: quiz` : next.l.title, sub: 'Continue where you left off', kind: 'Next', url: href(next), m: next.m }] : [];
      const rec = P.recent.map(findLesson).filter(Boolean).slice(0, 4).map(x => ({ t: x.l.title, sub: `Module ${x.m.n} · ${x.m.title}`, kind: 'Recent', url: `#/m/${x.m.id}/${x.l.id}`, m: x.m }));
      groups = [['Jump back in', cont.concat(rec)], ['Pages', index.filter(e => e.kind === 'Page')], ['Modules', index.filter(e => e.kind === 'Module')]];
    } else {
      const words = q.split(/\s+/);
      const scored = index.map(e => {
        const title = e.t.toLowerCase(), text = (e.text || '').toLowerCase();
        let sc = 0;
        for (const w of words) { const inT = title.includes(w), inX = text.includes(w); if (!inT && !inX) return null; sc += (inT ? 10 : 0) + (inX ? 2 : 0); }
        if (title.startsWith(words[0])) sc += 6;
        if (e.kind === 'Module' || e.kind === 'Page') sc += 3;
        return { e, sc };
      }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 12).map(h => {
        const e = h.e, text = e.text || '', i0 = text.toLowerCase().indexOf(words[0]);
        const snip = e.kind === 'Lesson' && i0 >= 0 && !e.t.toLowerCase().includes(words[0]) ? '…' + text.slice(Math.max(0, i0 - 30), i0 + 70) + '…' : e.sub;
        return Object.assign({}, e, { snip });
      });
      groups = [['Results', scored]];
    }
    hits = [];
    const re = q ? new RegExp('(' + q.split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi') : null;
    const hl = t => re ? esc(t).replace(re, '<mark>$1</mark>') : esc(t);
    plist.innerHTML = groups.filter(g => g[1].length).map(([name, list]) => `<div class="palette-group mono-label">${name}</div>` + list.map(e => {
      hits.push(e);
      return `<a class="palette-item" role="option" href="${e.url}" data-i="${hits.length - 1}">${icoFor(e)}<span><b>${hl(e.t)}</b><small>${hl(e.snip || e.sub || '')}</small></span><span class="tag kind">${e.kind}</span></a>`;
    }).join('')).join('') || `<div class="palette-empty">No results for “${esc(pq.value)}”. Try fewer or different words.</div>`;
    sel = 0; palSel();
  }
  function palSel() {
    plist.querySelectorAll('.palette-item').forEach((a, i) => { a.classList.toggle('sel', i === sel); a.setAttribute('aria-selected', i === sel); if (i === sel) a.scrollIntoView({ block: 'nearest' }); });
  }
  function openPalette(prefill) {
    lastFocus = document.activeElement; pal.hidden = false; pq.value = prefill || ''; palRender(); pq.focus();
  }
  function closePalette() { pal.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function palGo(i) {
    const e = hits[i]; if (!e) return;
    closePalette();
    if (location.hash === e.url) route(); else location.hash = e.url;
  }
  pq.oninput = palRender;
  pq.onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(hits.length - 1, sel + 1); palSel(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); palSel(); }
    else if (e.key === 'Enter') { e.preventDefault(); palGo(sel); }
    else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
  };
  plist.addEventListener('click', e => { const a = e.target.closest('.palette-item'); if (a) { e.preventDefault(); palGo(+a.dataset.i); } });
  plist.addEventListener('mousemove', e => { const a = e.target.closest('.palette-item'); if (a && +a.dataset.i !== sel) { sel = +a.dataset.i; palSel(); } });
  pal.addEventListener('mousedown', e => { if (e.target === pal) closePalette(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-open-palette]')) { e.preventDefault(); setMenu(false); openPalette(); } });

  /* ---------- keyboard shortcuts ---------- */
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPalette() : closePalette(); return; }
    if (typing || !pal.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); openPalette(); return; }
    const k = e.key.toLowerCase();
    if (k === 't') { $('#theme-btn').click(); return; }
    const r = parse();
    if (r.view === 'm' && r.lesson && r.lesson !== 'quiz') {
      if (k === 'b') $('#bm').click();
      else if (k === 'm') $('#complete').click();
      else if (k === 'n') { const n = $('#next'); if (n) n.click(); }
    }
  });

  /* in-browser Python runner (Pyodide, loaded on first use) */
  const PY = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  let pyReady = null;
  function loadPy() {
    if (!pyReady) {
      pyReady = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = PY + 'pyodide.js';
        s.onload = () => window.loadPyodide({ indexURL: PY }).then(res, rej);
        s.onerror = () => rej(new Error('Could not download the Python runtime. Check your internet connection and try again.'));
        document.head.appendChild(s);
      });
      pyReady.catch(() => { pyReady = null; });
    }
    return pyReady;
  }
  const original = new WeakMap();
  document.addEventListener('focusin', e => { const c = e.target.closest && e.target.closest('.runnable code'); if (c && !original.has(c)) original.set(c, c.innerHTML); });
  document.addEventListener('input', e => { const c = e.target.closest && e.target.closest('.runnable code'); if (c) c.closest('.code').querySelector('.reset').hidden = false; });
  document.addEventListener('click', async e => {
    const reset = e.target.closest('.reset');
    if (reset) { const c = reset.closest('.code').querySelector('code'); if (original.has(c)) c.innerHTML = original.get(c); reset.hidden = true; return; }
    const b = e.target.closest('.run');
    if (!b) return;
    const box = b.closest('.code'), out = box.querySelector('.out'), code = box.querySelector('code').textContent;
    out.hidden = false; out.classList.remove('err'); b.disabled = true;
    out.textContent = pyReady ? 'Running…' : 'Loading Python into your browser — the first run takes 10–30 seconds…';
    try {
      const py = await loadPy();
      out.textContent = 'Running…';
      await py.loadPackagesFromImports(code);
      let buf = '';
      py.setStdout({ batched: t => { buf += t + '\n'; } });
      py.setStderr({ batched: t => { buf += t + '\n'; } });
      const ns = py.globals.get('dict')();
      await py.runPythonAsync(code, { globals: ns });
      ns.destroy();
      out.textContent = buf.trimEnd() || '(The code ran without printing anything.)';
    } catch (err) {
      const msg = String(err && err.message || err).split('\n');
      const i = msg.findIndex(l => l.includes('File "<exec>"'));
      out.classList.add('err');
      out.textContent = (i >= 0 ? ['Traceback (most recent call last):'].concat(msg.slice(i)) : msg.slice(-6)).join('\n').trim();
    }
    b.disabled = false;
  });

  /* copy buttons (delegated) */
  document.addEventListener('click', e => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const code = b.closest('.code').querySelector('code').textContent;
    const done = () => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => { });
    else { const ta = document.createElement('textarea'); ta.value = code; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (er) { /* ignore */ } ta.remove(); }
  });

  /* ---------- router ---------- */
  function parse() {
    const p = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
    if (p[0] === 'm' && p[1]) return { view: 'm', mod: p[1], lesson: p[2] };
    return { view: p[0] || 'home', sub: p[1] };
  }
  let tocObs = null;
  let crumbText = 'Dashboard';
  function renderChrome() { const r = parse(); renderSidebar(r); renderTop(r, crumbText); }
  function route() {
    const r = parse();
    setMenu(false);
    if (tocObs) { tocObs.disconnect(); tocObs = null; }
    let title = 'AI Engineer Path';
    if (r.view === 'm') {
      const m = findMod(r.mod);
      if (!m) { view404(); title = 'Page not found'; }
      else if (!r.lesson) { viewModule(m); title = m.title; }
      else if (r.lesson === 'quiz') { viewQuiz(m); title = 'Quiz · ' + m.title; }
      else {
        const l = m.lessons.find(x => x.id === r.lesson);
        if (l) { viewLesson(m, l); title = l.title + ' · ' + m.title; } else { view404(); title = 'Page not found'; }
      }
    }
    if (r.view === 'home') viewHome();
    else if (r.view === 'bookmarks' || r.view === 'recent') { viewSaved(r.view); title = r.view === 'bookmarks' ? 'Bookmarks' : 'Recent lessons'; }
    else if (r.view === 'glossary') { viewGlossary(); title = 'Glossary'; }
    else if (r.view === 'resources') { viewResources(); title = 'Resources'; }
    else if (r.view === 'projects') { viewProjects(); title = 'Projects'; }
    else if (r.view === 'playground') { viewPlayground(); title = 'Playground'; }
    else if (r.view === 'certificate') { viewCertificate(); title = 'Certificate'; }
    else if (r.view !== 'm') { view404(); title = 'Page not found'; }
    document.title = title + (title === 'AI Engineer Path' ? ' — Learn AI from zero to production' : ' — AI Engineer Path');
    const m = r.view === 'm' && findMod(r.mod);
    crumbText = r.view === 'home' ? 'Dashboard' : title === 'Page not found' ? title : m ? `Module ${String(m.n).padStart(2, '0')} · ${r.lesson === 'quiz' ? 'Quiz' : r.lesson ? 'Lesson' : 'Overview'}` : title;
    renderChrome();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (r.view === 'playground' && r.sub) { const t = document.getElementById('pg-' + r.sub); if (t) t.scrollIntoView(); }
    main.focus({ preventScroll: true });
    const links = main.querySelectorAll('.toc a');
    if (links.length && 'IntersectionObserver' in window) {
      tocObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.dataset.id === en.target.id)); }), { rootMargin: '-10% 0px -80% 0px' });
      main.querySelectorAll('.article h2').forEach(h => tocObs.observe(h));
    }
  }
  window.addEventListener('hashchange', route);
  route();
})();
