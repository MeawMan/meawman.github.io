/* Portfolio v2 — renders data/content.json (the same file admin.html edits) */
{
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const safeUrl = (u) => (u && !/^\s*(javascript|data|vbscript):/i.test(u) ? u : '#');
  const rmq = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  try { paused = localStorage.getItem('mrj_motion') === 'off'; } catch (e) { /* storage blocked */ }
  let reduced = rmq.matches || paused;
  if (paused) document.documentElement.classList.add('no-motion');
  const NEW_TAB = '<span class="sr"> (opens in a new tab)</span>';
  // one rAF-batched scroll dispatcher for everything that follows the page
  const scrollTasks = new Set();
  let scrollQueued = false;
  addEventListener('scroll', () => { if (scrollQueued) return; scrollQueued = true; requestAnimationFrame(() => { scrollQueued = false; scrollTasks.forEach((f) => f()); }); }, { passive: true });
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Tool pages live on the main site; resolve them there when this page is shown somewhere else (a preview)
  const ROOT = /(^|\.)github\.io$/.test(location.hostname) || location.hostname === 'localhost' ? '' : 'https://meawman.github.io/';
  const abs = (u) => (/^[a-z]+:/i.test(u) || !u ? u : ROOT + u);
  let D = null;

  const ICONS = {
    github: '<path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.850v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/>',
    linkedin: '<path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.3-.02-3-1.83-3-1.84 0-2.12 1.43-2.12 2.9V21H9z"/>',
    scholar: '<path fill="currentColor" d="M12 3 1 9.5l4 2.6V17c0 1 3.1 3 7 3s7-2 7-3v-4.9l2-1.3V16h2V9.5zM12 5.3l7.3 4.2L12 13.8 4.7 9.5z"/>',
    researchgate: '<path fill="currentColor" d="M3 3h18v18H3zm4.5 4v10h2v-4h1.2l2.3 4h2.3l-2.6-4.4A3 3 0 0 0 10.5 7zm2 2h1a1 1 0 1 1 0 2h-1z"/>',
    orcid: '<path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 7.2a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM7.2 10h1.6v7H7.2zm3 0h3.1c2.6 0 3.8 1.9 3.8 3.5 0 1.8-1.4 3.5-3.8 3.5h-3.1zm1.6 1.4v4.2h1.4c1.8 0 2.3-1.3 2.3-2.1 0-1.2-.8-2.1-2.3-2.1z"/>',
    mail: '<path fill="currentColor" d="M3 5h18v14H3zm2 2v.5l7 4.5 7-4.5V7zm14 2.9-7 4.5-7-4.5V17h14z"/>',
    link: '<path fill="currentColor" d="M14 3h7v7h-2V6.4l-8.3 8.3-1.4-1.4L17.6 5H14zM5 5h6v2H5v12h12v-6h2v8H3V5z"/>',
  };
  const svgI = (p, s) => '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" aria-hidden="true">' + p + '</svg>';
  const STATUS = { published: ['Published', 'ok'], accepted: ['Accepted', 'acc'], revision: ['In revision', ''], review: ['Under review', ''], preprint: ['Preprint', ''] };
  const SECTIONS = [['about', 'About'], ['experience', 'Experience'], ['education', 'Education'], ['tools', 'Tools'], ['map', 'Map'], ['research', 'Research'], ['skills', 'Skills'], ['leadership', 'Leadership'], ['contact', 'Contact']];

  // ------------------------------------------------------------ helpers
  function monthLabel(ym) {
    if (!ym) return 'Present';
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, (m || 1) - 1, 1).toLocaleString('en', { month: 'short' }) + ' ' + y;
  }
  function duration(start, end) {
    if (!start) return '';
    const [sy, sm] = start.split('-').map(Number);
    const now = new Date();
    const e = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
    const months = Math.max(1, (e[0] - sy) * 12 + (e[1] - sm) + 1);
    const y = Math.floor(months / 12), m = months % 12;
    return [y ? y + ' yr' + (y > 1 ? 's' : '') : '', m ? m + ' mo' + (m > 1 ? 's' : '') : ''].filter(Boolean).join(' ');
  }
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
  }
  async function copy(text, label) {
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (er) { ok = false; }
      ta.remove();
    }
    toast(ok ? (label || 'Copied') : 'Copy failed: select the text instead');
  }
  const primaryEmail = () => D.profile.personalEmail || D.profile.workEmail;
  const on = (id) => !D.settings || !D.settings.sections || D.settings.sections[id] !== false;
  function onView(el, fn, opts) {
    if (!el) return;
    if (reduced || !('IntersectionObserver' in window)) { fn(el); return; }
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); fn(en.target); } }), opts || { threshold: 0.2 });
    io.observe(el);
  }

  // ------------------------------------------------------------ citations
  function splitName(full) { const parts = full.replace(/\s+/g, ' ').trim().split(' '); const last = parts.pop(); return { last, given: parts }; }
  function apaAuthor(full) { const n = splitName(full); const ini = n.given.map((g) => g.replace(/\./g, '')[0].toUpperCase() + '.').join(' '); return n.last + (ini ? ', ' + ini : ''); }
  function apa(p) {
    const a = p.authors.map(apaAuthor);
    const authors = a.length === 1 ? a[0] : a.length === 2 ? a[0] + ', & ' + a[1] : a.slice(0, -1).join(', ') + ', & ' + a[a.length - 1];
    let s = authors + ' (' + p.year + '). ' + p.title + '. ' + p.venue.replace(/\s+—.*$/, '');
    if (p.volume) s += ', ' + p.volume + (p.issue ? '(' + p.issue + ')' : '');
    if (p.pages) s += ', ' + p.pages;
    s += '.';
    if (p.doi) s += ' https://doi.org/' + p.doi; else if (p.url) s += ' ' + p.url;
    return s;
  }
  function bibtex(p) {
    const first = splitName(p.authors[0] || 'anon').last.toLowerCase().replace(/[^a-z]/g, '');
    const word = (p.title.split(/\s+/).find((w) => w.length > 3 && !/^(the|and|with|using|under|from|into)$/i.test(w)) || 'paper').toLowerCase().replace(/[^a-z]/g, '');
    const conf = p.type === 'conference';
    const b = (v) => String(v).replace(/&/g, '\\&');
    const lines = ['  title={' + b(p.title) + '}', '  author={' + p.authors.map((n) => { const s = splitName(n); return s.last + ', ' + s.given.join(' '); }).join(' and ') + '}',
      '  ' + (conf ? 'booktitle' : 'journal') + '={' + b(p.venue.replace(/\s+—.*$/, '')) + '}', '  year={' + p.year + '}'];
    if (p.volume) lines.push('  volume={' + p.volume + '}');
    if (p.issue) lines.push('  number={' + p.issue + '}');
    if (p.pages) lines.push('  pages={' + p.pages + '}');
    if (p.doi) lines.push('  doi={' + p.doi + '}');
    return '@' + (conf ? 'inproceedings' : 'article') + '{' + first + p.year + word + ',\n' + lines.join(',\n') + '\n}';
  }

  // ------------------------------------------------------------ load
  async function load() {
    if (new URLSearchParams(location.search).has('preview')) {
      try { const d = localStorage.getItem('mrj_draft'); if (d) return JSON.parse(d); } catch (e) { /* ignore */ }
    }
    const res = await fetch('data/content.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  // ------------------------------------------------------------ nav
  function renderNav() {
    const list = SECTIONS.filter(([id]) => on(id) && document.getElementById(id) && !document.getElementById(id).hidden);
    $('#links').insertAdjacentHTML('beforeend', list.map(([id, l]) => '<a href="#' + id + '" data-s="' + id + '">' + l + '</a>').join(''));
    $('#sheetLinks').innerHTML = list.map(([id, l], i) => '<a href="#' + id + '" style="--i:' + i + '">' + l + '</a>').join('');
    const nav = $('#nav'), pill = $('#pill'), btn = $('#menuBtn'), sheet = $('#sheet');
    const setSheet = (open) => {
      sheet.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Close' : 'Menu'; nav.classList.toggle('solid', open || scrollY > 40); document.body.style.overflow = open ? 'hidden' : '';
      ['#main', '.foot'].forEach((q) => { const el = $(q); if (el) el.inert = open; });
      if (open) { const f = $('a', sheet); if (f) f.focus(); } else if (sheet.contains(document.activeElement) || document.activeElement === document.body) btn.focus();
    };
    btn.addEventListener('click', () => setSheet(sheet.hidden));
    sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setSheet(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) setSheet(false); });

    const secs = list.map(([id]) => document.getElementById(id));
    let lastY = scrollY, current = null;
    function movePill(a) {
      if (!a) { pill.style.opacity = 0; return; }
      pill.style.opacity = 1; pill.style.width = a.offsetWidth + 'px'; pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    }
    function onScroll() {
      const y = scrollY;
      nav.classList.toggle('solid', y > 40 || !sheet.hidden);
      nav.classList.toggle('hide', y > lastY && y > innerHeight * 0.9 && sheet.hidden && !nav.contains(document.activeElement));
      lastY = y;
      let cur = null;
      for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id;
      if (cur !== current) {
        current = cur;
        let act = null;
        $$('#links a').forEach((a) => { const m = a.dataset.s === cur; a.classList.toggle('on', m); if (m) act = a; });
        movePill(act);
        const box = $('#links'); if (act && box.scrollWidth > box.clientWidth) box.scrollTo({ left: act.offsetLeft - box.clientWidth / 2 + act.offsetWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
      }
      gauge();
    }
    scrollTasks.add(onScroll);
    let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => movePill($('#links a.on'))); });
    onScroll();
  }

  // Reading progress: a thin water line along the top edge
  function gauge() {
    const f = $('#xpFill'); if (!f) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    f.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  // ------------------------------------------------------------ hero
  function renderHero() {
    const p = D.profile;
    $('#heroStatus').textContent = p.status || '';
    const words = p.name.split(' ');
    const nm = $('#heroName');
    nm.innerHTML = '<span class="sr">' + esc(p.name) + '</span>' + words.map((w, i) => '<span class="ln" aria-hidden="true"><span style="--i:' + i + '">' + esc(w) + '</span></span>').join('');
    $('#heroBio').innerHTML = md(p.bio);
    if (p.cvUrl) { const b = $('#cvBtn'); b.hidden = false; b.href = safeUrl(p.cvUrl); }
    const links = [{ label: 'Email', url: 'mailto:' + primaryEmail(), icon: 'mail' }].concat((D.links || []).filter((l) => l.url));
    $('#socials').innerHTML = links.map((l) => '<a href="' + esc(safeUrl(l.url)) + '"' + (l.icon === 'mail' ? '' : ' target="_blank" rel="noopener"') + '>' + svgI(ICONS[l.icon] || ICONS.link, 16) + '<span>' + esc(l.label) + '</span>' + (l.icon === 'mail' ? '' : NEW_TAB) + '</a>').join('');
    // "Now" card: current quest, its organisation and coordinates from the current study site
    const job = (D.experience || []).find((e) => !e.end);
    const site = (D.studyAreas || []).find((s) => s.current);
    if (p.currentQuest) {
      $('#nowTitle').textContent = p.currentQuest;
      $('#nowMeta').textContent = [job && job.org.replace(/^.*\(([^)]+)\).*$/, '$1'), site && site.lat.toFixed(2) + '°N ' + site.lon.toFixed(2) + '°E'].filter(Boolean).join(' · ');
    } else $('#nowCard').hidden = true;
    $$('.hero-in > :not(.name)').forEach((el, i) => el.style.setProperty('--d', (380 + i * 110) + 'ms'));
    rotateRoles(p.roles || []);
  }
  function rotateRoles(roles) {
    const el = $('#role');
    if (!roles.length) return;
    let i = 0; el.textContent = roles[0];
    if (reduced || roles.length < 2) return;
    let hold = false;
    const box = el.closest('.hero-in');
    box.addEventListener('pointerenter', () => { hold = true; }); box.addEventListener('pointerleave', () => { hold = false; });
    box.addEventListener('focusin', () => { hold = true; }); box.addEventListener('focusout', () => { hold = false; });
    setInterval(() => {
      if (hold || document.hidden || reduced) return;
      el.classList.add('out');
      setTimeout(() => { i = (i + 1) % roles.length; el.textContent = roles[i]; el.classList.remove('out'); }, 450);
    }, 3000);
  }

  // The river: particles riding braided, slowly migrating channels. Moving the pointer stirs eddies; a click drops a ripple.
  function river() {
    const cv = $('#river'), hero = $('#home');
    if (!cv || (D.settings && D.settings.flowBackground === false)) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, parts = [], running = false, last = 0, t = Math.random() * 100;
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };
    const ripples = [];
    const CH = [
      { b: 0.30, a: 0.07, k: 1.3, w: 0.07, s: 0.05, ph: 0.0 },
      { b: 0.52, a: 0.10, k: 1.0, w: 0.10, s: 0.035, ph: 2.1 },
      { b: 0.74, a: 0.06, k: 1.7, w: 0.06, s: 0.06, ph: 4.0 },
    ];
    // wide screens: channels sit to the right of the text; phones: across the whole hero
    const yc = (c, x) => {
      const u = x / W * Math.PI * 2;
      return H * (c.b + c.a * Math.sin(c.k * u + c.ph + t * c.s) + 0.025 * Math.sin(2.7 * c.k * u - t * c.s * 1.7 + c.ph));
    };
    function spawn(p, anyX) {
      p.c = CH[(Math.random() * CH.length) | 0];
      const g = (Math.random() + Math.random() + Math.random()) / 1.5 - 1; // ~normal in [-1,1]
      p.o = g;
      p.x = anyX ? Math.random() * W : -20 - Math.random() * 60;
      p.v = (0.45 + 0.9 * (1 - g * g)) * (W / 8) * (0.8 + Math.random() * 0.4);
      p.dy = 0;
      p.gold = Math.random() < 0.05;
      p.y = yc(p.c, p.x) + p.o * p.c.w * H;
    }
    function size() {
      const r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(devicePixelRatio || 1, W < 700 ? 1 : 1.6);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#06292d'; ctx.fillRect(0, 0, W, H);
      const n = Math.round(Math.min((navigator.hardwareConcurrency || 8) <= 4 ? 700 : 1500, Math.max(320, W * H / 850)));
      parts = Array.from({ length: n }, () => { const p = {}; spawn(p, true); return p; });
    }
    function step(dt) {
      t += dt;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(6,41,45,0.075)';
      ctx.fillRect(0, 0, W, H);
      mouse.vx *= 0.9; mouse.vy *= 0.9;
      const paths = [new Path2D(), new Path2D(), new Path2D()];
      for (const p of parts) {
        const ox = p.x, oy = p.y;
        p.x += p.v * dt;
        // pointer eddy: push water sideways around the cursor, plus a swirl
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, R = 130;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R);
          p.dy += (dy / d) * f * 90 * dt + (-dx / d) * f * 60 * dt + mouse.vy * f * 0.02;
          p.x += (dx / d) * f * 40 * dt + mouse.vx * f * 0.02;
        }
        p.dy *= 0.985;
        p.y = yc(p.c, p.x) + p.o * p.c.w * H + p.dy;
        if (p.x > W + 20) { spawn(p, false); continue; }
        const k = Math.abs(p.o) < 0.35 ? 0 : 1;
        const path = p.gold ? paths[2] : paths[k];
        path.moveTo(ox, oy); path.lineTo(p.x, p.y);
      }
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(143,224,213,0.55)'; ctx.stroke(paths[0]);
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(63,179,180,0.42)'; ctx.stroke(paths[1]);
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(242,193,78,0.7)'; ctx.stroke(paths[2]);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]; r.r += 160 * dt; r.a -= 0.9 * dt;
        if (r.a <= 0) { ripples.splice(i, 1); continue; }
        ctx.strokeStyle = 'rgba(233,246,244,' + r.a.toFixed(3) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        // nudge particles outward from the ripple front
        for (const p of parts) { const dx = p.x - r.x, dy = p.y - r.y; const d = Math.hypot(dx, dy * 2.2); if (Math.abs(d - r.r) < 12) p.dy += dy / (d || 1) * 18 * r.a; }
      }
    }
    function frame(ts) {
      if (!running || reduced) { running = false; return; }
      const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
      step(dt);
      requestAnimationFrame(frame);
    }
    const start = () => { if (!running && !reduced && !document.hidden) { running = true; last = 0; requestAnimationFrame(frame); } };
    const stop = () => { running = false; };
    size();
    // warm up so the first paint already shows the channels
    for (let i = 0; i < (reduced ? 140 : 70); i++) step(1 / 60);
    addEventListener('motionchange', () => (reduced ? stop() : start()));
    new ResizeObserver(() => { const r = hero.getBoundingClientRect(); if (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 60) { size(); for (let i = 0; i < 40; i++) step(1 / 60); } }).observe(hero);
    const heroObs = new IntersectionObserver((es) => (es[0].isIntersecting ? start() : stop()));
    heroObs.observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (mouse.x > -999) { mouse.vx = x - mouse.x; mouse.vy = y - mouse.y; }
      mouse.x = x; mouse.y = y;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    hero.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a,button,.now')) return;
      const r = hero.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 4, a: 0.9 });
    });
  }

  // ------------------------------------------------------------ numbers
  function renderStats() {
    const pubs = D.publications || [];
    const starts = (D.experience || []).map((e) => e.start).filter(Boolean).sort();
    let years = 0;
    if (starts[0]) { const [y, m] = starts[0].split('-').map(Number); const n = new Date(); years = Math.max(1, Math.round(((n.getFullYear() - y) * 12 + n.getMonth() + 1 - m) / 12)); }
    const stats = [
      [pubs.filter((p) => p.status === 'published').length, 'Published papers', 'research'],
      [(D.tools || []).filter((t) => t.name && t.status !== 'soon').length, 'Tools built', 'tools'],
      [(D.studyAreas || []).length, 'Study areas', 'map'],
      [(D.experience || []).length, 'Roles in research and engineering', 'experience'],
    ].filter(([n, , id]) => n && (!id || on(id)));
    $('#stats').innerHTML = stats.map(([n, l, id], i) => {
      const inner = '<b data-n="' + n + '">' + (reduced ? n : 0) + '</b><span>' + esc(l) + '</span>';
      return id ? '<a class="stat" data-r style="--d:' + i * 80 + 'ms" href="#' + id + '">' + inner + '</a>' : '<div class="stat" data-r style="--d:' + i * 80 + 'ms">' + inner + '</div>';
    }).join('');
    if (!reduced) onView($('#stats'), () => $$('#stats b').forEach((b, i) => {
      const n = +b.dataset.n, t0 = performance.now() + i * 90, dur = 1400;
      const tick = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); b.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: 0.4 });
  }

  // ------------------------------------------------------------ focus areas (each card has a small moving picture)
  const FOCUS_ART = {
    wave: () => { let d = 'M0 52'; for (let x = 0; x <= 400; x += 10) d += ' L' + x + ' ' + (52 + 14 * Math.sin(x / 40 * Math.PI)).toFixed(1); let d2 = 'M0 66'; for (let x = 0; x <= 400; x += 10) d2 += ' L' + x + ' ' + (66 + 8 * Math.sin(x / 40 * Math.PI + 1.2)).toFixed(1);
      return '<g class="flowx"><path class="fa-line" d="' + d + '"/><path class="fa-soft" d="' + d2 + '"/></g><rect x="20" y="18" width="6" height="66" class="fa-dot" opacity=".35"/><g fill="currentColor" font-size="9" opacity=".6"></g>'; },
    satellite: () => '<path class="fa-soft" d="M0 80 C60 60 90 86 150 70 S250 50 320 74"/><rect class="scan" x="0" y="8" width="3" height="88" fill="var(--accent)" opacity=".7"/><g class="orbit"><circle cx="150" cy="10" r="5" class="fa-acc"/><rect x="138" y="7" width="8" height="6" class="fa-dot"/><rect x="154" y="7" width="8" height="6" class="fa-dot"/></g><circle cx="150" cy="48" r="38" fill="none" stroke="var(--line)" stroke-dasharray="3 5"/>',
    cloud: () => '<path d="M110 40a18 18 0 0 1 34-8 14 14 0 0 1 24 10 12 12 0 0 1-2 24h-54a14 14 0 0 1-2-26z" class="fa-dot" opacity=".85"/>' +
      [118, 132, 146, 160].map((x, i) => '<line class="drop" style="--dd:' + i * 0.33 + 's" x1="' + x + '" y1="70" x2="' + (x - 3) + '" y2="80" stroke="var(--river)" stroke-width="2" stroke-linecap="round"/>').join('') +
      '<path class="fa-line" d="M200 80 L230 72 L260 76 L290 60 L320 64" stroke-dasharray="4 4"/><circle class="fa-acc" cx="320" cy="64" r="4"/>',
    chip: () => { const L = [[60, [20, 48, 76]], [150, [30, 62]], [240, [20, 48, 76]], [320, [48]]]; let s = '';
      for (let a = 0; a < L.length - 1; a++) for (const y1 of L[a][1]) for (const y2 of L[a + 1][1]) s += '<line class="edge" x1="' + L[a][0] + '" y1="' + y1 + '" x2="' + L[a + 1][0] + '" y2="' + y2 + '"/>';
      let k = 0; L.forEach(([x, ys]) => ys.forEach((y) => { s += '<circle class="fa-dot node" style="--dd:' + (k++ * 0.22) + 's" cx="' + x + '" cy="' + y + '" r="5"/>'; })); return s; },
  };
  function renderFocus() {
    $('#focus').innerHTML = (D.focusAreas || []).map((f, i) =>
      '<article class="fcard" data-r style="--d:' + i * 90 + 'ms"><svg viewBox="0 0 400 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (FOCUS_ART[f.icon] || FOCUS_ART.chip)() + '</svg>' +
      '<h3>' + esc(f.title) + '</h3><p>' + esc(f.text) + '</p></article>').join('');
  }

  // ------------------------------------------------------------ experience
  function renderExperience() {
    const ex = D.experience || [];
    $('#expNote').textContent = ex.length + ' roles across research, consulting and engineering design. Newest first.';
    $('#jobs').innerHTML = ex.map((e, i) => {
      const cur = !e.end;
      return '<li class="job" data-r><article class="jcard">' +
        '<h3 class="jt"><button class="jhead" aria-expanded="false" aria-controls="job-' + i + '"><span class="jmain"><span class="jrole">' + esc(e.role) + (cur ? '<span class="live">Current</span>' : '') + '</span><span class="org">' + esc(e.org) + '</span></span>' +
        '<span class="when"><b>' + monthLabel(e.start) + ' – ' + monthLabel(e.end) + '</b>' + esc([duration(e.start, e.end), e.mode, e.location].filter(Boolean).join(' · ')) + '</span>' +
        '<span class="chev">Details</span></button></h3>' +
        '<div class="jbody" id="job-' + i + '"><div><div class="jin">' +
        (e.orgNote ? '<p class="org">' + esc(e.orgNote) + '</p>' : '') +
        (e.project ? '<div class="proj"><b>Project</b>' + esc(e.project) + '</div>' : '') +
        (e.people ? '<p class="org">' + esc(e.people) + '</p>' : '') +
        '<ul>' + (e.bullets || []).map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' +
        ((e.tools || []).length ? '<div class="tags">' + e.tools.map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' : '') +
        '</div></div></div></article></li>';
    }).join('');
    $('#jobs').addEventListener('click', (ev) => {
      const b = ev.target.closest('.jhead'); if (!b) return;
      const li = b.closest('.job'), open = !li.classList.contains('open');
      li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); $('.chev', b).textContent = open ? 'Less' : 'Details';
    });
    course();
  }
  // The timeline line is a meandering river that fills as you scroll past it
  function course() {
    const wrap = $('.flow-line'), svg = $('#course'), base = $('#coursePath'), draw = $('#courseDraw');
    let len = 0, H = 0, cx = 32, amp = 12;
    const xAt = (y) => cx + amp * Math.sin(y / 85);
    let tops = [], jobs = [];
    function build() {
      H = wrap.offsetHeight; cx = parseFloat(getComputedStyle(wrap).getPropertyValue('--pad')) / 2 || 32; amp = cx * 0.38;
      svg.setAttribute('viewBox', '0 0 ' + cx * 2 + ' ' + H); svg.setAttribute('height', H);
      let d = 'M' + xAt(0).toFixed(1) + ' 0'; for (let y = 8; y <= H; y += 8) d += ' L' + xAt(y).toFixed(1) + ' ' + y;
      base.setAttribute('d', d); draw.setAttribute('d', d);
      len = draw.getTotalLength(); draw.style.strokeDasharray = len; update();
      jobs = $$('.job', wrap); tops = jobs.map((j) => j.offsetTop + 33);
      jobs.forEach((j, k) => j.style.setProperty('--nx', xAt(tops[k]).toFixed(1) + 'px'));
    }
    function update() {
      const r = wrap.getBoundingClientRect();
      const p = reduced ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height));
      draw.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
      const lim = p * H;
      jobs.forEach((j, k) => j.classList.toggle('lit', tops[k] <= lim + 2));
    }
    build();
    let busy = false, rq = 0;
    new ResizeObserver(() => { if (busy) return; cancelAnimationFrame(rq); rq = requestAnimationFrame(build); }).observe(wrap);
    wrap.addEventListener('transitionstart', (e) => { if (e.propertyName === 'grid-template-rows') busy = true; });
    wrap.addEventListener('transitionend', (e) => { if (e.propertyName === 'grid-template-rows') { busy = false; build(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { if (en.isIntersecting) scrollTasks.add(update); else { update(); scrollTasks.delete(update); } }).observe(wrap);
    else scrollTasks.add(update);
  }

  function renderEducation() {
    $('#edu').innerHTML = (D.education || []).map((e, i) =>
      '<article class="ecard' + (e.status === 'ongoing' ? ' cur' : '') + '" data-r style="--d:' + i * 80 + 'ms"><p class="per"><span>' + esc(e.period) + '</span><span>' + (e.status === 'ongoing' ? 'In progress' : 'Completed') + '</span></p>' +
      '<h3>' + esc(e.degree) + '</h3><p class="org">' + esc(e.institution) + (e.location ? ' · ' + esc(e.location) : '') + '</p>' +
      (e.grade ? '<p class="muted">' + esc(e.grade) + '</p>' : '') + '</article>').join('');
  }

  // ------------------------------------------------------------ tools
  const ACC = { pink: '#ff7aa8', cyan: '#5fd8e6', orange: '#ff9a52', blue: '#79a8ff', lime: '#a8e05f', rose: '#ff8f8f', teal: '#4fd1b5', earth: '#d9a86c', amber: '#f2c14e' };
  // Little charts drawn from each tool's subject, in its accent colour
  const artBox = (kind) => kind === 'catchment' ? '120 2 80 80' : '0 0 320 84';
  function toolArt(kind) {
    const W = 320, H = 84, X = (i, n) => 10 + i / (n - 1) * (W - 20);
    const line = (f, n) => { let d = ''; for (let i = 0; i < n; i++) d += (i ? 'L' : 'M') + X(i, n).toFixed(1) + ' ' + f(i / (n - 1)).toFixed(1); return d; };
    const ser = (u) => 46 - 18 * Math.sin(u * 9) * Math.exp(-((u - 0.5) ** 2) * 2) - 8 * Math.sin(u * 23);
    switch (kind) {
      case 'gap': { // a record with a missing stretch, and the filled-in values dashed across it
        const seg = (a, b, n) => { let d = ''; for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; d += (i ? 'L' : 'M') + (10 + u * (W - 20)).toFixed(1) + ' ' + ser(u).toFixed(1); } return d; };
        return '<path class="a" d="' + seg(0, 0.42, 25) + seg(0.6, 1, 24) + '"/><path class="b" d="' + seg(0.42, 0.6, 10) + '"/>'; }
      case 'band': return '<path class="f" d="' + line((u) => 30 - 10 * Math.sin(u * 6.3), 40) + 'L' + X(39, 40) + ' 74 L10 74Z"/><path class="a" d="' + line((u) => 50 - 12 * Math.sin(u * 6.3), 40) + '"/>';
      case 'ffa': return '<path class="b" d="M10 76 L310 14"/><path class="a" d="' + line((u) => 74 - 60 * u ** 0.8, 30) + '"/>' + [0.1, 0.25, 0.4, 0.55, 0.7, 0.85].map((u) => '<circle cx="' + X(u * 29, 30) + '" cy="' + (74 - 60 * u ** 0.8 + (u * 37 % 7) - 3).toFixed(1) + '" r="3" fill="var(--c)"/>').join('');
      case 'idf': return [0, 1, 2].map((k) => '<path class="a" d="' + line((u) => 14 + k * 14 + 52 / (1 + u * 9), 30) + '"/>').join('');
      case 'depend': return '<path class="a" d="' + line((u) => 12 + 62 * u ** 1.7, 30) + '"/><path class="b" d="M' + X(18, 30) + ' 8 L' + X(18, 30) + ' 78"/>';
      case 'cn': return '<path class="f" d="M10 74 L80 74 L80 40 L150 40 L150 24 L230 24 L230 52 L310 52 L310 74Z"/><path class="a" d="M10 74 L80 74 L80 40 L150 40 L150 24 L230 24 L230 52 L310 52"/>';
      case 'profile': return '<path class="f" d="' + line((u) => 20 + 50 * Math.exp(-((u - 0.5) ** 2) * 14), 40) + 'L310 10 L10 10Z"/><path class="a" d="' + line((u) => 20 + 50 * Math.exp(-((u - 0.5) ** 2) * 14), 40) + '"/><path class="b" d="M10 34 L310 34"/>';
      case 'catchment': // Polder 35/1, traced from its surveyed embankment centre line
        return '<path class="f" d="M178.7 5.8 L183.1 11.6 L183.4 20.6 L173.7 37.1 L167.9 37.2 L168.3 38.6 L169.5 37.5 L172.8 38.3 L164.4 57.0 L165.2 59.0 L163.4 73.3 L164.7 77.5 L163.3 78.7 L157.3 77.6 L154.3 78.7 L153.4 72.3 L151.9 65.6 L152.2 52.4 L147.3 48.4 L138.7 36.4 L138.8 28.8 L136.8 20.7 L141.9 18.7 L141.4 14.6 L148.7 13.6 L148.1 9.9 L154.9 7.0 L162.0 7.9 L166.3 5.0 L170.8 6.7 L178.7 5.8Z"/><path class="e" d="M178.7 5.8 L183.1 11.6 L183.4 20.6 L173.7 37.1 L167.9 37.2 L168.3 38.6 L169.5 37.5 L172.8 38.3 L164.4 57.0 L165.2 59.0 L163.4 73.3 L164.7 77.5 L163.3 78.7 L157.3 77.6 L154.3 78.7 L153.4 72.3 L151.9 65.6 L152.2 52.4 L147.3 48.4 L138.7 36.4 L138.8 28.8 L136.8 20.7 L141.9 18.7 L141.4 14.6 L148.7 13.6 L148.1 9.9 L154.9 7.0 L162.0 7.9 L166.3 5.0 L170.8 6.7 L178.7 5.8Z"/><path class="a" d="M146 22 C152 30 160 30 166 36 S158 52 158 64 S160 72 159 77"/>';
      case 'ml': return '<path class="b" d="' + line(ser, 50) + '"/><path class="a" d="' + line((u) => ser(u) + 3 * Math.sin(u * 40), 50) + '"/>';
      case 'dsbc': return '<path class="b" d="' + line((u) => 60 - 30 * u - 6 * Math.sin(u * 14), 40) + '"/><path class="a" d="' + line((u) => 52 - 34 * u - 5 * Math.sin(u * 14 + 0.6), 40) + '"/>';
      default: return '<path class="a" d="' + line(ser, 50) + '"/>';
    }
  }
  // What each tool takes in and gives back, from each tool's own page (Dec 2026)
  const TOOL_IO = {
    gap: { shot: 'gaplens', in: ['CSV, TXT, TSV or Excel (XLSX, XLSM, XLS)', 'BWDB-style files; title rows skipped'], out: ['Filled series as CSV', 'Rating table as CSV'] },
    band: { shot: 'hydro-series', in: ['Excel, CSV, TSV or TXT, or pasted rows', 'One date column and one value column'], out: ['Daily, monthly and yearly tables (copy or .xlsx)', 'Plots as PNG'] },
    ffa: { shot: 'openffa', in: ['Annual maxima or daily flows', 'Paste, CSV/TXT, Excel or a project file'], out: ['Design floods with confidence intervals', 'Figures (PNG/SVG), report tables, CSV/XLSX'] },
    idf: { shot: 'brishti-idf', in: ['Rainfall from 1-minute to daily, tipping-bucket logs', 'Annual-max tables, BMD-style sheets, multi-station CSV/XLSX'], out: ['IDF curves, tables and equations', 'Design storms for SWMM and HEC-HMS, HTML methods report'] },
    depend: { shot: 'dependability', in: ['Excel or CSV: daily, monthly or yearly values', 'Date column, Year + Month, or Year × Jan…Dec table'], out: ['Dependable value curves (PNG)', 'Dependability tables and Excel export'] },
    cn: { shot: 'cn-calculator', in: ['Land-use table pasted from Excel (area, soil group A–D)', 'λ, AMC and design rainfall'], out: ['CN for AMC I, II and III', 'Retention S, Ia, runoff depth and volume'] },
    profile: { shot: 'river-profile', in: ['Surveyed cross-section points (Excel/CSV)', 'Optional section-line shapefile or existing PROFILE.DEF'], out: ['SOBEK 2.1x Y-Z PROFILE.DEF', 'Report CSV, thalweg CSV, 3D GeoJSON'] },
    catchment: { shot: 'ababahika', in: ['GeoTIFF, shapefile, GeoJSON, KML, GeoPackage and more', 'Catchment polygons, DEM, land-cover and soil maps'], out: ['Slope, land-cover and soil statistics per catchment', 'Flow direction, accumulation and filled-DEM rasters'] },
    ml: { shot: 'hydro-ml', in: ['Excel, CSV, TSV or TXT, paste, or a project file', 'A target series and the inputs to learn from'], out: ['Model leaderboard (NSE, KGE, PBIAS, RMSE)', 'Copyable results and model details'] },
    dsbc: { shot: 'dsbc', in: ['Observations, reanalysis and GCM series', 'CSV, TXT or Excel; daily, weekly or monthly'], out: ['Downscaled and bias-corrected series', 'Excel export'] }
  };
  // Real views of each tool, captured from the tool running on its own example data (Dec 2026)
  const SNAPS = {
    gap: ['Diagnose: gap lengths and the months they fall in', 'Methods ranked for the gap types found', 'Hold-out test: error by method on your own data', 'The filled record, observed against filled', 'Rating curve: segments fitted to the gaugings'],
    band: ['Daily minimum–maximum band, with the table beneath', 'Series Generator: the real record and its filled holes'],
    ffa: ['Record checks: annual maxima with Sen’s slope', 'Pick the distributions and estimation methods to compare', 'Frequency curve on probability paper', 'Non-stationary GEV: return levels that move with a covariate'],
    idf: ['Annual maxima over time, for each duration', 'L-moment ratio diagram to choose a distribution', 'IDF equations compared by AICc', 'IDF curves from 5 minutes to 2 days', 'Design storm: alternating-block hyetograph'],
    depend: ['Dependable maximum water-level curve', 'Dependable values at a glance, from a 39-year record', 'Dependable minimum curve with its settings'],
    cn: ['Input sheet pasted straight from Excel', 'Area-weighted CN, runoff and volume per sub-catchment', 'Editable CN lookup by land cover and soil group'],
    profile: ['Cross-section inspector: edit Y-Z points by hand', 'Longitudinal thalweg profile with bank crests', 'Plan map and the selected section'],
    catchment: ['Polder 35/1: surveyed embankment, sluices and DEM', 'Flow model: drainage lines traced inside the embankment', 'Catchments coloured by slope, with statistics', 'Slope, land cover and soil per catchment'],
    ml: ['Lag analysis: how far back each input matters', 'Leaderboard: NSE, KGE and PBIAS for every model', 'Observed against predicted hydrograph', 'Scatter of observed against predicted', 'Feature importance'],
    dsbc: ['Calibration and test years for bias correction', 'Change in the climate signal kept, method by method', 'Distribution of daily values after correction', 'Annual means through calibration and the future run'],
  };
  const snapSrc = (dir, k, big) => 'assets/shots/' + dir + '/' + (k + 1) + (big ? '' : '-800') + '.jpg';

  // Request access: the tools site's request page when its address is set (settings.toolsSiteUrl), otherwise an email
  const toolSlug = (t) => ((t.url || '').match(/tools\/([^/]+)/) || [])[1] || '';
  function accessHref(t) {
    const site = (D.settings && D.settings.toolsSiteUrl || '').trim();
    if (site && toolSlug(t)) return safeUrl(site.replace(/\/?$/, '/') + 'request.html?tool=' + encodeURIComponent(toolSlug(t)));
    return accessMail(t);
  }
  function accessMail(t) {
    const subject = 'Access request: ' + t.name;
    const body = 'Hi Joy,\n\nI would like access to ' + t.name + '.\n\nWhat I would use it for:\n\nName and organisation:\n';
    return 'mailto:' + primaryEmail() + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  // The tool section is a workbench: a short index of every tool on one side, and one large preview on the other
  // that plays real views of the selected tool. Picking a tool (click or arrow keys) swaps the preview.
  function renderTools() {
    const tools = (D.tools || []).filter((t) => t.name);
    const groups = ['All'].concat([...new Set(tools.map((t) => t.group).filter(Boolean))]);
    $('#toolGroups').innerHTML = groups.map((g, i) => '<button aria-pressed="' + (i === 0) + '" data-g="' + esc(g) + '">' + esc(g) + '<em>' + (g === 'All' ? tools.length : tools.filter((t) => t.group === g).length) + '</em></button>').join('');
    const accent = (t) => ACC[t.accent] || ACC.teal;
    const badge = (t) => '<span class="badge' + (t.status === 'beta' ? ' beta' : '') + '">' + (t.status === 'beta' ? 'Beta' : t.status === 'soon' ? 'Soon' : 'Live') + '</span>';
    const grid = $('#toolGrid');
    grid.className = 'bench';
    grid.innerHTML = '<div class="t-index" data-r role="tablist" aria-orientation="vertical" aria-label="Tools">' + tools.map((t, i) =>
      '<button class="t-row" role="tab" id="tt-' + i + '" aria-selected="' + (i === 0) + '" aria-controls="toolPane" tabindex="' + (i ? -1 : 0) + '" data-i="' + i + '" data-g="' + esc(t.group) + '" style="--c:' + accent(t) + ';--d:' + i * 45 + 'ms">' +
      '<svg class="sig k-' + esc(t.icon) + '" viewBox="' + artBox(t.icon) + '" aria-hidden="true">' + toolArt(t.icon) + '</svg>' +
      '<span class="t-nm"><b>' + esc(t.name) + '</b><small>' + esc(t.tagline) + '</small></span>' + badge(t) + '</button>').join('') + '</div>' +
      '<article class="tool t-pane" data-r style="--d:120ms" id="toolPane" role="tabpanel" tabindex="-1"></article>';
    const pane = $('#toolPane'), rows = $$('.t-row', grid);
    let cur = -1, k = 0, due = false;
    const li = (a) => a.map((x) => '<li>' + esc(x) + '</li>').join('');

    function paneHTML(t) {
      const io = TOOL_IO[t.icon] || { in: [], out: [] }, caps = SNAPS[t.icon] || [], dir = io.shot;
      const views = caps.length && dir
        ? '<div class="stage">' + caps.map((c, n) => '<img class="snap' + (n ? '' : ' on') + '" ' + (n ? 'data-src' : 'src') + '="' + snapSrc(dir, n) + '" ' + (n ? 'data-srcset' : 'srcset') + '="' + snapSrc(dir, n) + ' 800w, ' + snapSrc(dir, n, 1) + ' 1600w" sizes="(min-width: 960px) 720px, 94vw" alt="' + esc(t.name + ': ' + c) + '" decoding="async" width="1600" height="1000">').join('') +
          '<button class="stage-open" data-open aria-label="Enlarge the views of ' + esc(t.name) + '"></button>' +
          (caps.length > 1 ? '<span class="prog" aria-hidden="true"></span>' : '') +
          '</div><div class="stage-bar"><svg class="sig k-' + esc(t.icon) + '" viewBox="' + artBox(t.icon) + '" aria-hidden="true">' + toolArt(t.icon) + '</svg>' +
          '<p class="cap">' + esc(caps[0]) + '</p>' +
          (caps.length > 1 ? '<div class="dots" role="group" aria-label="Views of ' + esc(t.name) + '">' + caps.map((c, n) => '<button aria-pressed="' + (n === 0) + '" data-k="' + n + '" aria-label="View ' + (n + 1) + ' of ' + caps.length + ': ' + esc(c) + '"></button>').join('') + '</div>' : '') +
          '</div>'
        : '<div class="stage none"><svg class="t-art" viewBox="0 0 320 84" preserveAspectRatio="none" aria-hidden="true">' + toolArt(t.icon) + '</svg><span>Screenshots coming soon</span></div>';
      return views + '<div class="t-body"><div class="t-head"><h3>' + esc(t.name) + '</h3>' + badge(t) + '</div>' +
        '<p class="tl">' + esc(t.tagline) + ' <span class="t-grp">' + esc(t.group) + '</span></p>' +
        (io.in.length ? '<p class="flow"><span><b>Takes</b>' + esc(io.in[0]) + '</span><span class="to" aria-hidden="true"></span><span><b>Gives</b>' + esc(io.out[0]) + '</span></p>' : '') +
        '<div class="t-go"><details><summary>What it does</summary><p>' + esc(t.description) + '</p>' +
        (io.in.length ? '<div class="io"><div><b>Takes</b><ul>' + li(io.in) + '</ul></div><div><b>Gives</b><ul>' + li(io.out) + '</ul></div></div>' : '') +
        ((t.features || []).length ? '<p class="fh">Features</p><ul>' + li(t.features) + '</ul>' : '') + '</details>' +
        (/^mailto:/.test(accessHref(t))
          ? '<a class="launch" href="' + esc(accessHref(t)) + '" data-access="' + esc(t.name) + '">Request access <span class="ar" aria-hidden="true">→</span><span class="sr"> to ' + esc(t.name) + '</span></a>'
          : '<a class="launch" href="' + esc(accessHref(t)) + '" target="_blank" rel="noopener">Request access <span class="ar" aria-hidden="true">↗</span><span class="sr"> to ' + esc(t.name) + ' on the tools site (opens in a new tab)</span></a>') + '</div></div>';
    }

    // one view after another; the timer only runs while the preview is on screen and the pointer is not on it
    function view(n) {
      const t = tools[cur], imgs = $$('.snap', pane); if (imgs.length < 2) return;
      k = (n + imgs.length) % imgs.length;
      [imgs[k], imgs[(k + 1) % imgs.length]].forEach((img) => { if (img.dataset.src) { img.srcset = img.dataset.srcset; img.src = img.dataset.src; delete img.dataset.src; } });
      imgs.forEach((x, m) => x.classList.toggle('on', m === k));
      $$('.dots button', pane).forEach((d, m) => d.setAttribute('aria-pressed', String(m === k)));
      const cp = $('.cap', pane); cp.textContent = SNAPS[t.icon][k]; cp.style.animation = 'none'; void cp.offsetWidth; cp.style.animation = '';
      restart();
    }
    function restart() {
      const pg = $('.prog', pane); if (!pg) return;
      pg.classList.remove('run'); void pg.offsetWidth; if (!reduced) pg.classList.add('run');
    }
    function select(i, focus) {
      if (i === cur) return;
      cur = i; k = 0; due = false;
      rows.forEach((r, n) => { const on = n === i; r.setAttribute('aria-selected', String(on)); r.tabIndex = on ? 0 : -1; r.classList.toggle('playing', on); });
      pane.style.setProperty('--c', accent(tools[i])); pane.dataset.i = i; pane.setAttribute('aria-labelledby', 'tt-' + i);
      const paint = () => {
        pane.innerHTML = paneHTML(tools[i]);
        const pg = $('.prog', pane);
        if (pg) pg.addEventListener('animationend', () => { if (reduced) return; if (pane.classList.contains('playing')) view(k + 1); else due = true; });
        $$('.dots button', pane).forEach((d) => d.addEventListener('click', () => view(+d.dataset.k)));
        restart();
      };
      if (reduced || !pane.firstChild) paint();
      else { pane.classList.add('swap-out'); clearTimeout(pane._t); pane._t = setTimeout(() => { paint(); pane.classList.remove('swap-out'); pane.classList.remove('swap-in'); void pane.offsetWidth; pane.classList.add('swap-in'); }, 160); }
      if (focus) rows[i].focus();
    }
    select(0);

    // the index: click or Enter picks a tool; arrows move through the list
    const visible = () => rows.filter((r) => !r.classList.contains('gone'));
    grid.addEventListener('click', (e) => {
      const r = e.target.closest('.t-row'); if (r) { select(+r.dataset.i); return; }
      const a = e.target.closest('[data-access]');
      if (a) { copy(primaryEmail(), 'Email copied too, in case your mail app didn’t open'); return; }
      const o = e.target.closest('[data-open]'); if (o) openShot(tools[cur], k, o);
    });
    $('.t-index', grid).addEventListener('keydown', (e) => {
      const v = visible(), at = v.indexOf(document.activeElement); if (at < 0) return;
      const to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: v.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); const r = v[(to + v.length) % v.length]; select(+r.dataset.i, true); r.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    // pause on the preview while someone reads it
    pane.addEventListener('pointerenter', () => pane.classList.add('held'));
    pane.addEventListener('pointerleave', () => pane.classList.remove('held'));
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => {
      pane.classList.toggle('playing', e.isIntersecting);
      if (e.isIntersecting && due) { due = false; view(k + 1); }
    }, { threshold: 0.35 }).observe(pane);
    else pane.classList.add('playing');
    addEventListener('motionchange', restart);

    $('#toolGroups').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('#toolGroups button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const g = b.dataset.g; let n = 0, first = -1;
      rows.forEach((r) => { const show = g === 'All' || r.dataset.g === g; r.classList.toggle('gone', !show); if (show) { n++; if (first < 0) first = +r.dataset.i; } });
      if (rows[cur].classList.contains('gone') && first >= 0) select(first);
      $('#toolCount').textContent = n + (n === 1 ? ' tool' : ' tools') + ' shown';
    });
    const ov = $('#shotView');
    ov.addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.closest('[data-close]')) closeShot();
      const n = e.target.closest('[data-step]'); if (n) paintShot(shotK + +n.dataset.step);
    });
    document.addEventListener('keydown', (e) => {
      if (ov.hidden) return;
      if (e.key === 'Escape') closeShot();
      if (e.key === 'ArrowRight') paintShot(shotK + 1);
      if (e.key === 'ArrowLeft') paintShot(shotK - 1);
    });
  }
  let shotFrom = null, shotTool = null, shotK = 0;
  function openShot(t, k, from) {
    shotFrom = from; shotTool = t; $('#shotTitle').textContent = t.name;
    paintShot(k);
    $('#shotView').hidden = false; trap(true); $('#shotView [data-close]').focus();
  }
  function paintShot(k) {
    const caps = SNAPS[shotTool.icon], dir = TOOL_IO[shotTool.icon].shot;
    shotK = (k + caps.length) % caps.length;
    $('#shotImg').src = snapSrc(dir, shotK, 1); $('#shotImg').alt = shotTool.name + ': ' + caps[shotK];
    $('#shotCap').textContent = caps[shotK] + (caps.length > 1 ? ' (' + (shotK + 1) + ' of ' + caps.length + ')' : '');
    $$('#shotView .m-nav').forEach((b) => { b.hidden = caps.length < 2; });
  }
  function closeShot() { $('#shotView').hidden = true; trap(false); if (shotFrom) shotFrom.focus(); }
  // while a dialog is open, everything behind it is inert, so Tab stays inside
  function trap(open) { ['#main', '.nav', '.foot', '.xp', '#buddy'].forEach((q) => { const el = $(q); if (el) el.inert = open; }); document.body.style.overflow = open ? 'hidden' : ''; }

  // ------------------------------------------------------------ map
  // Bangladesh outline from the national boundary (BBS/OCHA admin-0, 2023) and smoothed river centre lines traced from
  // the BWDB 2010 major-river layer (braided channels reduced to one line), both in an equirectangular projection true at 23.7°N (so the shape is not stretched)
  const BD_PATH = 'M72.4 23.3 L72.8 27.8 L73.6 29.4 L74.6 30.2 L75.1 30.1 L75.3 29.4 L76.9 29.8 L77.3 32.0 L78.4 31.6 L79.3 32.1 L79.2 32.7 L79.7 34.2 L81.7 33.9 L81.4 34.5 L81.9 34.7 L81.9 35.8 L84.0 36.4 L84.2 34.9 L86.0 34.9 L86.1 37.5 L87.8 37.8 L87.9 38.4 L87.5 38.6 L88.5 38.8 L89.0 39.5 L90.2 39.0 L90.3 39.9 L89.2 40.2 L90.4 40.3 L90.3 40.9 L91.3 40.8 L89.9 41.4 L90.9 42.7 L90.8 43.9 L91.4 44.2 L91.4 44.8 L92.0 44.0 L93.4 43.6 L93.3 43.3 L94.4 43.3 L95.2 44.7 L95.1 47.1 L97.4 46.4 L99.0 47.5 L98.4 48.9 L98.6 50.4 L99.6 50.8 L99.5 51.5 L100.3 51.6 L100.5 52.2 L101.1 51.9 L102.8 52.0 L102.9 51.4 L102.5 51.5 L101.8 50.6 L101.8 49.2 L103.2 48.1 L106.0 48.4 L107.8 51.4 L108.5 51.6 L110.4 51.1 L112.2 51.4 L112.5 50.9 L112.6 51.3 L113.3 51.4 L113.4 51.0 L114.3 51.4 L114.3 50.4 L115.1 50.5 L115.0 49.4 L114.5 48.9 L115.0 48.7 L114.8 47.7 L114.0 47.5 L113.9 49.0 L113.5 48.8 L113.5 48.2 L112.3 48.1 L112.7 46.7 L111.9 47.2 L112.1 48.0 L111.4 46.9 L110.9 47.9 L110.7 47.2 L109.9 47.2 L109.9 46.0 L110.7 46.3 L110.3 45.7 L111.0 45.1 L109.9 44.8 L109.9 43.6 L109.5 43.9 L108.4 43.5 L108.4 44.6 L108.0 45.1 L107.7 44.4 L108.2 44.1 L107.4 44.1 L108.2 43.1 L107.8 42.5 L107.4 43.2 L106.1 42.5 L105.6 43.0 L105.7 42.5 L105.1 42.5 L105.1 42.0 L105.8 41.7 L104.9 41.5 L105.4 41.1 L105.5 40.0 L104.7 39.4 L106.1 39.6 L106.4 39.0 L105.8 38.4 L106.5 38.2 L106.1 37.7 L107.3 38.2 L107.2 37.8 L107.8 37.6 L107.4 36.6 L108.7 36.3 L108.2 35.8 L109.8 36.7 L109.7 38.3 L110.5 39.2 L110.9 39.1 L110.5 38.4 L111.1 38.4 L111.4 39.1 L112.4 39.0 L112.2 39.7 L112.9 39.5 L113.2 40.3 L113.6 40.0 L114.7 40.3 L115.1 39.9 L115.8 40.6 L116.7 40.2 L116.3 40.7 L117.2 40.7 L116.7 42.4 L116.2 42.7 L117.4 42.9 L117.1 43.4 L117.6 44.5 L116.4 45.6 L117.0 45.7 L117.3 45.1 L118.4 45.9 L119.9 45.6 L119.5 46.3 L119.9 46.6 L119.1 46.8 L119.7 47.3 L118.9 48.1 L117.9 46.0 L117.5 46.9 L118.0 47.2 L118.0 47.8 L117.5 48.7 L117.9 48.6 L117.9 49.1 L119.2 49.8 L118.9 50.7 L120.0 51.0 L119.5 51.3 L120.1 51.7 L120.3 53.3 L120.8 53.8 L119.8 55.7 L120.2 56.6 L121.3 57.1 L120.7 57.4 L121.1 58.8 L123.6 59.9 L124.2 59.6 L126.0 59.8 L126.0 60.5 L127.5 61.5 L127.6 62.2 L128.5 62.1 L127.7 64.1 L128.8 64.4 L129.4 64.0 L129.1 65.2 L130.5 65.5 L130.7 65.1 L132.4 66.2 L133.9 68.0 L136.9 68.2 L136.7 67.1 L137.8 66.5 L137.8 65.8 L138.9 65.4 L139.6 66.5 L139.1 67.8 L142.6 69.0 L142.1 70.1 L143.3 68.3 L144.4 68.7 L145.2 68.2 L147.1 68.8 L146.2 69.6 L146.7 70.0 L146.6 71.0 L147.7 71.3 L148.3 70.3 L148.4 71.1 L149.0 71.1 L148.9 70.2 L149.5 70.6 L149.6 70.3 L149.0 67.0 L149.4 67.0 L149.6 66.0 L150.3 66.1 L149.9 65.6 L151.2 65.0 L150.8 64.2 L151.6 64.5 L151.7 65.0 L152.4 64.3 L153.8 64.2 L152.7 63.1 L153.0 62.3 L152.4 61.1 L152.0 61.0 L151.8 61.6 L151.3 61.4 L151.6 62.0 L151.1 61.9 L151.0 62.5 L150.1 61.5 L150.5 61.4 L150.3 60.7 L151.5 61.1 L152.4 60.3 L152.1 59.6 L151.7 60.2 L151.2 59.6 L150.8 60.4 L150.5 60.0 L151.0 59.8 L150.2 59.1 L150.4 57.8 L149.9 57.5 L150.4 57.2 L151.2 57.6 L151.7 56.7 L151.2 56.7 L151.5 56.2 L151.1 55.8 L152.0 55.9 L152.0 56.5 L152.9 55.9 L152.6 56.4 L153.7 57.0 L154.3 56.1 L154.1 55.8 L152.3 55.6 L152.5 54.7 L153.4 55.5 L153.8 55.1 L152.6 53.7 L152.7 52.4 L154.2 53.0 L155.2 53.0 L155.7 51.7 L156.4 52.8 L155.7 52.7 L155.7 53.4 L156.0 53.8 L156.5 53.5 L156.1 53.9 L155.5 53.7 L155.3 54.4 L156.1 54.6 L156.2 55.6 L157.2 56.3 L156.0 56.6 L155.8 57.0 L157.1 57.9 L158.0 56.7 L158.4 57.6 L160.3 57.5 L160.7 58.8 L161.5 59.4 L160.8 61.0 L162.7 61.3 L162.5 62.8 L163.3 62.4 L163.0 63.3 L163.5 63.3 L163.6 64.5 L162.7 64.7 L162.9 65.2 L162.0 66.1 L163.0 65.9 L163.1 66.3 L163.2 65.7 L163.8 65.9 L163.0 67.5 L164.2 65.6 L164.9 66.9 L165.0 69.0 L164.7 69.0 L165.0 69.7 L166.1 70.0 L165.7 68.5 L166.0 67.8 L167.0 69.5 L168.3 70.1 L168.5 70.6 L168.0 70.9 L166.2 71.1 L166.9 72.5 L165.6 72.0 L165.3 72.7 L166.5 73.1 L169.4 72.7 L168.8 74.3 L165.8 78.1 L166.0 80.3 L164.8 82.1 L165.4 82.5 L166.4 86.0 L165.5 88.1 L166.0 89.3 L167.0 89.5 L166.8 90.7 L168.4 93.1 L169.1 96.4 L168.0 101.5 L167.1 102.0 L167.6 103.6 L166.9 105.3 L167.1 107.2 L165.8 109.2 L165.0 113.4 L165.2 115.7 L166.4 118.1 L165.9 119.6 L168.7 120.2 L170.8 118.6 L172.8 119.3 L173.2 118.9 L173.5 119.7 L174.7 118.9 L175.5 119.5 L175.8 120.6 L177.3 120.6 L179.3 122.0 L180.6 122.0 L181.8 123.2 L184.6 124.7 L188.3 124.8 L191.9 126.4 L192.6 126.1 L197.3 127.2 L198.6 126.9 L201.3 129.1 L203.6 129.3 L206.0 130.4 L209.8 128.4 L210.5 128.6 L210.4 128.2 L219.2 128.2 L219.1 127.6 L219.6 127.8 L219.9 127.3 L219.6 126.8 L220.3 127.5 L220.6 126.6 L220.8 128.9 L221.4 128.1 L222.1 128.2 L221.9 129.0 L222.9 129.5 L223.7 128.7 L225.1 129.7 L225.8 129.3 L225.3 128.8 L226.9 128.7 L227.2 128.0 L228.3 127.4 L228.6 127.9 L229.2 127.7 L230.1 128.9 L233.4 129.4 L235.1 128.7 L238.0 129.0 L244.1 127.3 L247.4 127.0 L247.6 126.5 L251.5 126.8 L255.8 126.3 L259.3 126.8 L260.4 126.0 L262.1 127.0 L261.7 127.4 L262.1 127.6 L263.8 127.6 L266.1 128.4 L266.8 128.0 L267.1 128.6 L269.0 129.0 L269.9 129.0 L270.1 128.5 L271.8 130.0 L273.7 129.9 L273.8 130.7 L273.4 131.0 L273.9 131.2 L275.8 131.0 L276.3 130.2 L279.4 130.0 L279.9 129.2 L280.8 129.3 L280.5 128.9 L280.8 128.4 L283.1 128.1 L283.4 128.5 L282.3 129.3 L282.5 130.6 L283.7 130.5 L283.8 131.6 L284.8 131.9 L286.1 131.3 L286.6 131.5 L286.9 130.9 L288.4 130.9 L289.2 129.3 L292.0 130.7 L291.9 128.6 L292.6 128.0 L292.8 128.7 L293.9 129.0 L297.3 128.0 L300.8 128.3 L304.1 127.7 L307.4 128.4 L308.9 127.4 L309.8 127.3 L310.4 127.9 L312.8 127.3 L315.6 128.1 L317.5 129.3 L317.9 129.7 L317.6 130.5 L318.3 130.7 L317.7 130.8 L319.6 131.0 L319.2 131.2 L319.5 131.9 L320.1 131.5 L320.8 132.3 L321.4 131.1 L321.5 131.8 L323.3 132.4 L321.9 132.2 L321.7 133.0 L323.4 133.3 L323.7 134.0 L329.1 135.8 L330.7 135.1 L331.7 135.5 L331.1 137.2 L332.6 137.2 L333.0 137.9 L334.0 137.8 L335.0 138.4 L336.7 138.7 L336.2 141.5 L336.6 141.6 L336.4 143.1 L339.0 142.9 L339.6 143.4 L338.5 144.3 L338.3 145.2 L340.9 144.6 L340.6 145.8 L341.5 147.9 L341.2 149.8 L340.0 150.3 L338.0 150.0 L337.6 151.1 L336.8 151.4 L335.5 150.9 L335.0 151.6 L334.1 151.4 L333.4 150.0 L332.6 150.0 L331.7 148.8 L331.0 149.6 L330.2 148.3 L328.9 148.0 L328.5 146.9 L326.7 147.6 L325.0 147.4 L324.1 147.9 L325.0 149.1 L325.0 150.4 L324.5 150.3 L324.2 150.8 L324.7 152.3 L325.5 152.5 L325.2 153.1 L326.7 153.2 L326.7 155.2 L327.8 156.3 L327.2 157.6 L327.8 158.0 L327.2 159.1 L328.2 159.8 L325.9 163.3 L325.0 165.6 L325.1 166.6 L324.1 170.9 L323.8 176.7 L322.0 176.3 L319.8 174.5 L319.1 174.7 L318.8 176.0 L319.2 176.3 L318.7 177.5 L319.8 182.1 L319.5 182.5 L318.9 182.1 L317.7 182.1 L317.6 183.4 L316.5 184.7 L316.7 185.2 L315.4 185.2 L314.7 185.9 L311.6 185.7 L310.2 184.9 L309.2 185.3 L308.5 184.4 L307.8 185.6 L306.9 185.1 L306.5 185.4 L306.9 185.4 L307.7 186.7 L307.3 187.0 L308.5 188.3 L308.4 189.5 L307.5 189.4 L306.6 187.6 L305.8 187.1 L304.8 188.1 L303.4 188.5 L304.8 193.4 L302.5 202.7 L301.1 202.8 L300.4 200.2 L298.7 199.4 L298.3 198.3 L299.2 197.5 L298.5 196.5 L296.9 197.6 L292.0 195.0 L292.8 202.6 L290.7 202.4 L290.3 201.8 L289.4 201.7 L289.2 201.0 L288.5 201.3 L288.0 200.9 L287.6 198.9 L286.8 197.7 L286.7 196.0 L285.5 197.4 L286.2 199.6 L286.0 200.1 L285.4 200.2 L285.5 201.6 L284.7 203.0 L285.1 204.7 L284.8 205.6 L283.2 206.3 L282.1 205.9 L281.9 206.2 L282.3 206.8 L281.5 207.7 L280.7 207.1 L280.6 207.5 L278.8 207.5 L275.7 206.6 L275.5 206.0 L274.0 205.6 L272.0 205.9 L271.9 205.5 L271.2 205.7 L271.1 205.0 L267.5 205.1 L267.7 207.1 L268.9 209.3 L268.6 211.0 L267.4 212.6 L267.8 214.6 L266.6 213.8 L265.3 214.1 L264.5 213.4 L263.6 213.5 L262.8 213.0 L262.5 214.8 L261.7 215.1 L261.6 214.1 L260.2 216.7 L260.9 218.2 L258.2 218.1 L259.0 219.1 L257.9 220.1 L257.9 221.4 L259.6 224.5 L258.1 226.4 L257.7 227.8 L257.7 230.8 L257.2 231.7 L256.4 230.8 L253.8 230.8 L253.1 231.8 L252.6 233.5 L252.9 235.2 L255.7 235.0 L256.4 235.4 L255.9 238.2 L255.4 238.2 L255.5 237.7 L254.8 237.3 L254.1 237.5 L253.1 236.5 L253.3 241.0 L253.6 242.0 L254.4 242.0 L254.3 242.6 L255.1 243.2 L255.6 245.4 L256.8 245.1 L256.0 247.3 L256.5 247.9 L257.5 247.7 L257.1 248.8 L258.3 248.6 L258.4 249.5 L259.2 249.5 L259.7 253.0 L260.6 253.9 L260.2 254.3 L261.0 255.0 L261.2 257.7 L262.1 257.6 L262.1 258.1 L261.5 258.1 L262.2 258.8 L262.0 259.5 L263.9 258.9 L263.3 260.1 L262.3 260.3 L261.9 261.8 L263.2 262.1 L263.5 262.9 L263.6 263.3 L263.0 263.2 L262.6 263.7 L263.7 264.5 L263.3 265.2 L263.7 266.5 L264.3 266.6 L263.8 267.1 L264.1 267.7 L264.1 273.3 L264.7 273.8 L265.3 276.3 L265.7 276.3 L265.7 277.5 L267.1 279.8 L268.9 280.8 L270.2 280.2 L269.9 280.0 L270.2 278.8 L269.6 278.8 L269.5 277.8 L269.1 277.8 L269.3 276.6 L267.7 271.5 L268.2 270.1 L267.8 269.8 L268.5 269.0 L268.2 268.4 L269.1 268.3 L268.6 267.0 L269.6 267.0 L269.0 265.7 L269.8 266.4 L269.7 264.3 L270.2 264.5 L270.4 266.4 L270.5 265.9 L272.7 266.1 L272.3 267.2 L273.0 267.1 L273.8 268.4 L272.5 269.0 L273.0 269.4 L274.1 268.9 L274.7 269.7 L274.6 270.5 L273.8 270.7 L274.8 271.2 L276.0 271.0 L275.8 271.5 L276.2 271.6 L275.2 272.0 L275.6 272.4 L275.2 273.4 L275.4 273.8 L276.2 273.7 L275.4 274.2 L275.7 274.5 L276.8 274.4 L276.0 275.6 L276.9 275.8 L277.1 276.6 L276.6 276.7 L276.5 277.3 L277.2 277.3 L277.0 278.0 L277.8 278.2 L277.4 278.8 L278.1 280.2 L277.4 280.8 L278.2 280.9 L277.8 282.0 L279.1 282.0 L278.3 283.4 L278.9 283.4 L278.6 284.9 L279.5 285.0 L279.5 286.3 L280.8 287.2 L281.7 286.4 L282.7 286.8 L283.2 287.8 L282.7 287.5 L282.4 288.0 L283.0 287.9 L282.8 288.3 L283.3 288.2 L283.8 289.0 L283.9 287.6 L284.7 287.5 L285.3 285.9 L285.8 286.5 L287.4 285.9 L287.7 286.4 L288.8 285.5 L289.8 285.9 L293.6 282.4 L293.4 281.8 L293.8 282.0 L293.8 282.8 L294.2 282.6 L294.4 282.0 L293.9 279.8 L294.9 279.7 L295.2 280.3 L295.9 280.2 L296.6 279.5 L296.5 279.0 L297.8 278.0 L296.3 277.8 L296.6 277.2 L296.2 276.1 L296.4 275.2 L296.0 275.1 L296.4 274.3 L295.9 273.5 L296.1 273.0 L294.7 270.0 L294.4 267.5 L293.9 267.3 L293.9 265.5 L292.9 264.5 L293.2 263.2 L291.8 262.7 L294.7 260.4 L294.5 259.5 L295.4 258.6 L294.8 256.2 L296.3 257.1 L296.6 256.1 L297.2 255.9 L297.4 257.8 L296.9 258.9 L298.0 258.9 L298.8 255.9 L303.4 252.2 L304.7 252.4 L305.5 251.3 L306.4 251.3 L306.3 249.0 L306.8 248.6 L305.8 247.2 L306.4 246.3 L304.4 235.4 L304.9 234.8 L305.9 234.8 L305.3 233.4 L305.9 232.0 L307.3 232.0 L309.3 237.0 L310.3 237.1 L310.2 237.4 L311.4 238.1 L312.9 238.3 L314.0 238.1 L314.2 235.8 L315.2 236.1 L315.8 235.2 L316.8 234.7 L318.3 232.0 L319.3 231.6 L320.1 231.7 L319.9 232.8 L320.4 233.8 L321.9 233.9 L322.6 234.9 L322.8 235.5 L322.3 236.4 L322.7 237.8 L323.6 237.7 L324.0 236.8 L324.0 235.5 L324.7 234.7 L324.3 233.5 L324.6 233.0 L326.2 232.6 L327.8 234.3 L327.8 236.2 L326.7 238.4 L327.3 238.8 L327.1 239.7 L327.2 239.3 L328.3 239.9 L327.7 240.3 L327.6 241.8 L328.2 242.5 L328.5 242.0 L329.0 243.1 L329.3 244.8 L329.0 246.2 L329.6 246.8 L329.4 247.5 L329.7 247.5 L330.0 249.5 L329.6 249.7 L330.3 250.4 L329.7 251.0 L330.4 251.2 L330.1 251.7 L330.6 252.1 L330.3 252.5 L330.5 254.0 L331.4 253.7 L331.6 255.1 L332.2 255.4 L332.1 257.3 L332.8 257.5 L332.3 258.1 L332.7 258.4 L333.1 258.0 L333.7 258.6 L333.8 259.6 L332.8 261.5 L333.6 261.7 L334.2 262.8 L333.9 264.2 L335.1 267.5 L331.8 267.9 L332.0 271.4 L332.4 271.7 L332.1 271.9 L332.7 273.6 L332.2 275.1 L332.9 275.7 L332.3 277.1 L333.7 278.6 L334.6 281.0 L333.9 282.1 L334.1 286.0 L333.4 286.8 L333.6 288.6 L333.2 289.5 L333.5 289.9 L334.9 289.8 L335.2 291.1 L336.5 290.6 L337.3 293.0 L338.2 292.3 L338.2 293.6 L339.0 294.1 L338.7 294.4 L339.3 295.2 L338.9 295.5 L339.3 296.2 L338.6 296.1 L339.2 296.9 L338.8 297.7 L339.7 299.3 L340.2 302.8 L342.5 304.0 L342.6 305.8 L343.6 308.9 L343.3 310.7 L343.8 311.2 L343.5 312.1 L344.3 314.4 L343.8 314.5 L344.2 315.4 L343.5 315.5 L343.1 316.5 L344.3 317.9 L344.6 319.9 L345.0 319.9 L344.5 321.0 L345.3 325.8 L345.0 326.6 L347.0 333.9 L346.7 337.2 L347.6 338.5 L347.9 344.2 L348.8 344.5 L348.9 347.0 L348.2 347.9 L347.7 347.5 L347.7 346.7 L346.9 346.5 L345.7 347.6 L346.5 348.3 L347.7 352.0 L348.2 352.5 L347.7 353.9 L348.2 354.9 L348.1 356.2 L349.0 357.3 L348.6 358.3 L350.4 365.8 L350.3 366.7 L349.6 366.8 L349.1 367.6 L349.7 369.4 L348.9 370.0 L348.7 371.0 L349.0 373.0 L348.3 378.3 L348.7 379.2 L348.4 381.5 L348.9 384.0 L348.8 386.8 L350.0 395.5 L351.5 400.6 L351.7 403.1 L353.5 408.0 L350.6 409.2 L349.6 410.8 L348.0 411.2 L345.5 401.2 L343.3 402.1 L342.1 401.6 L342.3 402.8 L341.5 403.5 L340.7 403.1 L340.0 403.3 L338.9 402.2 L337.7 402.5 L336.9 401.4 L337.2 399.5 L336.8 397.7 L333.7 394.2 L332.9 394.3 L331.9 395.5 L331.4 395.2 L330.9 397.4 L330.3 397.7 L330.4 398.6 L329.2 398.8 L328.6 398.3 L328.3 398.6 L327.9 397.8 L326.5 398.0 L326.1 399.4 L326.5 400.0 L325.4 401.0 L325.8 402.6 L324.0 403.7 L323.5 403.5 L321.7 405.2 L321.8 406.5 L323.0 408.8 L323.2 410.3 L322.7 410.9 L323.3 412.0 L321.9 414.3 L320.2 415.6 L320.1 416.6 L320.4 417.3 L321.9 417.2 L322.0 419.9 L323.5 420.1 L324.1 421.8 L325.8 423.1 L326.2 424.3 L325.5 427.1 L326.6 430.2 L326.6 433.1 L329.5 437.1 L333.0 449.1 L331.5 448.9 L329.4 447.3 L327.2 441.3 L323.0 434.1 L320.9 428.0 L312.3 416.8 L311.8 415.5 L311.9 408.2 L311.5 406.9 L309.9 402.4 L305.2 395.5 L306.2 394.7 L307.1 394.6 L307.1 394.2 L306.2 392.8 L305.0 392.5 L303.6 393.5 L303.3 394.7 L301.7 394.6 L298.6 391.4 L298.3 390.4 L298.8 389.6 L299.0 387.7 L298.6 386.5 L298.4 382.2 L300.3 376.8 L299.2 376.1 L302.4 366.9 L303.1 367.0 L303.0 365.5 L302.6 361.8 L302.0 361.0 L300.7 360.8 L301.1 355.9 L299.3 349.0 L298.0 348.4 L296.3 344.3 L296.3 341.8 L294.1 340.1 L293.8 337.9 L292.6 336.3 L291.7 329.9 L292.3 329.6 L291.9 328.0 L291.5 327.4 L285.2 327.5 L284.6 324.3 L283.4 321.0 L279.5 315.1 L277.1 312.3 L276.9 311.3 L272.7 307.1 L267.9 305.2 L267.8 306.1 L268.6 306.1 L269.6 307.6 L269.2 308.5 L267.5 307.4 L266.9 309.7 L264.7 309.3 L263.7 309.6 L263.3 309.2 L261.6 309.9 L260.7 310.9 L262.5 313.2 L264.1 316.6 L265.1 316.1 L266.0 316.5 L265.6 316.9 L266.2 317.1 L266.1 318.9 L265.4 318.5 L265.5 317.6 L265.2 318.6 L264.9 318.5 L265.4 319.6 L264.5 319.3 L264.3 319.6 L264.9 320.2 L264.4 320.7 L263.2 320.3 L263.8 320.9 L262.0 322.0 L260.3 319.3 L260.6 317.7 L258.5 317.7 L260.1 319.4 L259.4 320.3 L254.9 320.3 L255.3 323.7 L256.9 323.8 L257.4 324.2 L257.8 330.8 L255.1 329.8 L256.5 337.4 L255.2 337.2 L255.3 339.3 L253.9 343.7 L251.1 346.5 L249.5 347.0 L245.9 350.5 L244.3 349.4 L244.2 348.3 L242.3 348.0 L239.9 354.8 L233.3 353.3 L233.4 368.4 L216.1 368.0 L216.2 364.4 L212.1 366.2 L208.9 371.0 L208.2 371.3 L205.6 370.0 L204.1 370.1 L197.7 368.9 L197.1 369.3 L193.4 369.1 L191.3 370.7 L188.5 371.6 L186.6 371.4 L183.7 370.4 L182.0 368.0 L179.5 367.7 L178.0 366.9 L177.3 364.6 L177.7 361.5 L178.3 360.4 L180.7 358.9 L178.9 358.5 L178.6 357.8 L175.8 358.2 L173.8 359.2 L170.0 359.6 L170.7 363.2 L170.8 372.6 L168.9 372.8 L165.7 372.2 L160.6 368.3 L158.1 373.9 L156.8 375.2 L153.8 376.3 L152.0 375.1 L151.3 378.0 L153.0 381.0 L146.6 381.0 L144.4 379.9 L143.7 378.9 L141.8 380.1 L139.5 380.4 L133.9 380.5 L132.4 379.5 L132.1 380.3 L128.5 381.7 L123.9 381.5 L121.6 382.3 L119.9 382.2 L112.8 372.2 L113.9 367.0 L112.5 364.8 L112.5 363.5 L113.0 362.4 L115.7 362.0 L116.4 356.6 L116.2 355.5 L114.2 352.7 L113.5 349.8 L114.5 348.2 L117.0 346.4 L117.4 345.7 L116.9 345.3 L116.1 346.2 L115.6 346.1 L115.0 344.5 L115.6 342.6 L113.6 340.3 L113.2 338.2 L111.8 338.5 L112.2 337.4 L110.6 336.3 L110.9 335.4 L112.5 335.4 L111.0 333.5 L110.0 333.3 L110.2 330.6 L109.8 329.8 L110.4 328.7 L109.0 327.3 L110.9 325.8 L110.2 324.7 L110.7 323.0 L109.3 321.1 L108.4 317.1 L105.6 316.0 L107.3 315.9 L106.9 314.2 L108.2 312.8 L106.7 311.8 L106.2 310.1 L107.3 309.1 L107.5 308.0 L108.4 307.5 L108.4 306.9 L107.8 306.0 L106.2 305.1 L105.4 303.8 L105.7 302.6 L105.0 302.2 L105.5 301.3 L106.0 301.4 L105.9 300.7 L106.7 300.5 L106.8 299.7 L108.2 299.4 L108.0 298.4 L108.8 296.1 L107.3 293.5 L106.2 294.0 L105.8 293.5 L105.0 293.5 L104.0 291.1 L104.9 290.6 L103.5 289.6 L103.9 288.2 L102.3 288.3 L101.7 288.9 L101.5 287.1 L102.4 286.4 L102.1 284.9 L100.8 284.1 L102.8 284.5 L103.1 284.2 L102.5 283.5 L103.3 281.9 L102.7 281.6 L102.6 280.1 L101.8 279.2 L102.7 278.3 L102.2 277.5 L103.2 277.3 L103.2 276.8 L103.8 277.0 L105.0 275.5 L105.5 275.5 L105.9 274.4 L106.4 274.4 L106.2 273.1 L106.6 273.1 L106.9 272.1 L108.0 271.7 L108.4 270.9 L109.2 270.9 L109.6 271.6 L110.1 270.1 L109.6 269.5 L110.6 269.4 L109.8 268.9 L109.6 269.2 L109.3 268.6 L109.5 269.3 L109.0 268.8 L107.1 269.9 L106.1 269.1 L105.4 269.0 L105.7 269.2 L105.3 269.5 L105.3 268.3 L104.7 267.8 L103.5 268.1 L103.4 268.5 L102.6 267.9 L100.7 268.2 L100.2 267.2 L99.4 268.0 L99.6 267.1 L98.5 266.3 L98.1 267.6 L98.5 268.8 L97.1 269.1 L96.1 268.6 L96.3 267.9 L95.7 267.1 L94.6 267.5 L92.4 266.5 L92.7 265.2 L91.9 264.8 L91.7 263.9 L91.0 263.8 L90.9 263.0 L91.9 262.3 L91.6 262.9 L92.8 263.3 L93.1 261.8 L93.2 262.6 L94.1 262.7 L94.4 261.6 L93.3 261.2 L93.7 260.1 L93.2 259.5 L94.2 259.7 L94.3 258.8 L95.0 258.9 L95.4 258.4 L95.2 256.9 L94.6 256.8 L94.4 255.9 L95.2 255.4 L94.7 254.8 L95.4 252.5 L96.0 252.5 L96.6 253.0 L96.3 253.3 L96.8 252.8 L97.4 252.9 L97.0 252.5 L96.9 251.0 L97.8 250.1 L97.8 248.9 L97.4 248.6 L96.7 248.9 L96.9 248.3 L95.8 249.0 L96.1 250.2 L95.2 249.5 L95.2 250.3 L93.9 250.3 L92.8 247.9 L92.1 248.2 L90.9 247.6 L90.0 245.8 L88.1 244.8 L87.9 242.8 L87.1 242.2 L87.6 241.0 L84.9 241.6 L85.0 240.8 L84.4 241.5 L83.3 241.4 L83.6 240.4 L84.1 240.4 L84.1 238.7 L82.1 238.9 L81.8 238.0 L82.9 236.7 L82.3 233.4 L83.0 232.0 L82.6 230.9 L83.3 230.1 L83.2 229.0 L81.7 228.3 L83.0 228.2 L83.3 227.4 L84.3 226.8 L83.6 226.2 L84.2 226.5 L84.7 226.0 L83.7 224.9 L84.0 223.4 L83.1 223.5 L83.0 222.7 L83.7 222.1 L85.0 222.7 L85.2 221.9 L85.8 221.7 L86.4 222.5 L87.0 222.1 L88.1 222.5 L89.0 222.2 L88.8 221.3 L90.0 220.8 L90.4 219.9 L91.4 220.0 L91.1 219.3 L91.6 218.8 L93.5 219.0 L93.5 217.6 L94.0 217.8 L93.9 216.3 L93.3 215.6 L93.6 214.1 L95.7 214.1 L95.0 212.4 L93.0 213.0 L93.9 210.4 L92.7 209.7 L92.7 209.3 L93.6 209.3 L92.9 208.9 L93.6 208.3 L92.7 207.8 L93.0 205.6 L92.5 205.3 L91.2 206.0 L91.2 205.1 L90.8 204.8 L91.1 204.2 L91.7 204.2 L94.2 202.2 L93.2 200.4 L93.9 194.6 L93.4 192.5 L92.7 191.3 L90.9 190.1 L88.5 190.2 L88.0 190.8 L87.8 190.4 L86.5 190.8 L86.1 190.1 L84.5 190.4 L83.8 190.2 L83.7 189.4 L82.7 189.3 L81.6 191.7 L79.7 188.0 L78.5 188.1 L74.2 185.5 L73.2 185.2 L70.7 186.0 L67.2 185.5 L63.9 182.5 L63.1 181.2 L58.1 179.5 L56.3 177.2 L54.3 176.0 L51.1 172.4 L47.7 166.5 L45.5 164.7 L49.1 160.8 L49.7 159.3 L49.4 158.7 L49.9 158.0 L49.5 157.4 L50.1 157.4 L50.9 156.4 L52.0 156.6 L51.9 155.2 L53.1 153.5 L53.6 154.8 L54.0 154.8 L53.7 152.6 L54.3 152.7 L54.6 151.5 L55.6 151.7 L55.7 151.0 L56.6 150.8 L56.0 150.6 L55.5 150.0 L55.8 149.6 L55.1 149.1 L55.4 148.5 L56.0 148.8 L56.1 148.5 L54.2 147.0 L54.1 145.4 L55.4 145.6 L56.2 144.4 L56.6 144.7 L57.1 144.1 L59.9 143.6 L62.3 146.8 L62.4 148.4 L62.0 149.6 L62.6 149.6 L62.7 148.6 L63.2 148.2 L63.3 148.9 L64.9 149.0 L64.9 150.0 L66.1 149.2 L66.7 150.1 L67.9 148.5 L67.7 148.0 L66.9 148.2 L66.4 146.9 L67.2 146.7 L67.4 145.1 L68.4 144.9 L69.1 144.2 L69.1 144.7 L70.2 145.2 L71.2 144.8 L71.0 143.1 L71.7 142.3 L72.5 142.6 L72.2 140.9 L72.7 140.8 L73.0 139.6 L73.2 140.2 L73.8 140.3 L73.7 139.8 L74.1 139.8 L73.9 139.1 L74.8 138.2 L73.9 137.7 L73.7 136.8 L74.9 135.1 L74.4 134.9 L74.1 131.6 L75.2 131.1 L75.4 130.0 L75.1 128.9 L74.1 128.2 L74.0 125.7 L73.8 126.5 L75.5 126.7 L76.1 126.5 L76.4 125.4 L77.9 125.6 L78.0 126.1 L80.4 126.5 L80.2 127.3 L80.8 126.8 L81.7 126.9 L81.7 127.9 L82.2 128.2 L83.2 128.0 L84.0 126.9 L85.1 126.7 L85.4 126.1 L87.4 125.9 L89.1 126.5 L89.8 125.7 L91.9 125.8 L93.3 126.5 L93.4 127.5 L94.5 127.6 L94.4 128.0 L95.9 127.1 L96.0 127.8 L98.1 128.5 L98.9 127.2 L99.5 127.0 L99.8 125.9 L100.6 125.4 L101.1 126.4 L102.0 126.4 L102.0 127.1 L102.7 126.7 L102.7 127.9 L103.6 127.9 L103.7 127.5 L105.0 127.8 L105.1 128.6 L105.9 129.0 L106.6 127.7 L107.1 128.3 L107.5 128.1 L107.2 127.6 L107.5 126.8 L106.6 126.5 L106.8 125.4 L107.4 125.8 L108.5 125.6 L107.6 123.8 L108.0 122.5 L109.7 121.8 L110.1 121.1 L111.4 121.8 L111.4 119.0 L110.7 119.5 L110.0 119.3 L110.0 118.8 L106.9 119.2 L106.3 118.9 L106.2 118.0 L105.4 118.3 L104.8 116.5 L103.6 116.5 L103.4 117.3 L102.2 116.1 L102.3 115.4 L100.4 114.6 L100.4 112.2 L98.6 111.2 L99.0 110.7 L99.7 110.8 L100.0 109.7 L99.4 108.9 L100.3 107.8 L99.7 105.5 L98.6 105.5 L98.4 103.1 L97.2 103.1 L96.6 103.7 L95.0 103.0 L95.1 104.0 L95.8 104.5 L95.4 105.2 L94.0 105.6 L93.9 104.4 L92.0 105.1 L91.6 104.8 L91.8 106.2 L91.0 106.9 L88.7 106.7 L88.5 106.1 L87.6 106.4 L87.4 105.3 L87.7 105.1 L86.1 105.0 L85.4 104.1 L85.0 104.2 L85.1 103.6 L84.3 104.4 L81.7 103.8 L81.5 103.3 L81.0 104.2 L80.6 104.2 L80.6 102.3 L80.1 102.5 L79.8 101.7 L79.4 102.3 L79.1 101.5 L78.5 101.6 L77.5 100.5 L78.0 98.8 L76.0 98.8 L75.2 97.7 L74.3 97.8 L74.5 96.1 L75.0 95.5 L74.9 92.9 L71.5 92.4 L71.6 91.5 L70.7 91.6 L70.8 90.9 L69.5 90.6 L69.7 89.2 L68.5 88.9 L68.7 88.4 L67.7 88.3 L67.3 87.7 L66.2 87.7 L65.9 86.6 L64.0 85.5 L64.1 85.1 L62.7 84.6 L62.8 82.7 L61.4 82.2 L61.3 82.8 L60.5 82.6 L60.2 83.4 L59.2 83.1 L58.7 84.1 L57.7 83.1 L57.1 83.1 L56.4 84.1 L55.5 84.1 L55.2 84.8 L54.7 84.9 L54.5 83.7 L52.6 83.3 L52.9 82.3 L52.1 82.1 L52.3 81.6 L51.6 81.1 L52.1 80.5 L51.7 80.1 L52.5 79.3 L52.3 78.3 L51.8 78.8 L51.7 78.0 L51.2 77.9 L51.8 76.8 L51.0 76.3 L51.2 75.2 L50.7 74.8 L51.4 73.5 L52.3 73.6 L52.4 72.9 L53.1 72.5 L52.6 71.5 L53.2 71.2 L52.9 70.8 L53.4 70.5 L53.5 69.0 L54.5 68.7 L54.2 67.9 L57.0 66.9 L56.3 66.5 L56.5 65.9 L56.2 65.6 L56.8 65.5 L56.6 64.6 L57.3 64.2 L57.1 63.6 L56.1 62.8 L55.6 63.2 L55.9 62.6 L55.4 62.0 L56.8 59.9 L56.7 58.1 L57.9 57.8 L57.9 57.1 L58.5 57.4 L59.2 57.1 L59.1 56.6 L60.0 56.7 L61.0 55.2 L62.8 55.4 L63.9 54.4 L66.1 54.2 L66.9 53.2 L68.1 52.9 L68.7 51.4 L67.9 50.8 L68.0 48.4 L70.3 46.2 L72.3 46.1 L72.4 45.5 L71.6 45.1 L72.2 44.5 L73.7 44.6 L74.4 42.5 L75.2 41.7 L75.5 43.0 L76.4 43.0 L76.8 43.6 L77.4 43.5 L77.2 42.9 L78.3 42.6 L78.3 43.7 L79.2 43.5 L79.5 42.9 L79.0 42.5 L79.6 41.8 L79.1 42.1 L78.8 41.6 L79.2 40.7 L78.8 40.9 L78.3 40.1 L78.6 39.5 L78.2 39.8 L77.6 39.3 L78.1 38.7 L77.6 38.8 L77.8 38.1 L77.2 37.8 L77.7 37.5 L76.5 36.3 L76.9 35.7 L73.9 35.3 L73.2 34.7 L72.7 35.3 L71.6 33.8 L70.6 34.3 L69.6 33.6 L68.8 34.0 L69.0 35.0 L68.3 36.7 L67.9 35.1 L66.9 34.1 L66.9 33.3 L68.1 32.0 L68.6 29.7 L69.5 28.4 L69.8 25.9 L71.3 25.4 L70.6 24.7 L71.3 23.6ZM279.6 322.3 L280.9 326.3 L280.1 328.0 L277.9 328.9 L276.8 329.0 L274.2 328.0 L272.3 328.4 L269.6 326.4 L269.6 326.0 L268.2 325.4 L268.0 325.0 L269.1 324.9 L268.0 321.8 L268.1 316.9 L268.5 316.1 L270.1 316.1 L269.8 315.0 L270.7 313.1 L271.8 312.3 L273.4 313.1 L277.0 317.6ZM300.2 362.3 L300.8 362.5 L301.6 364.3 L301.8 366.8 L298.5 375.5 L298.5 376.7 L297.5 376.8 L297.5 375.6 L297.7 374.1 L298.5 373.0 L298.3 370.8 L298.9 369.5 L298.2 367.0 L298.6 364.0ZM245.0 350.8 L245.7 350.8 L246.1 351.5 L245.2 353.7 L244.5 354.4 L244.0 354.2 L244.4 353.6 L243.6 354.3 L242.3 355.1 L241.5 354.6 L241.2 351.4 L243.0 349.6ZM106.1 44.9 L107.0 44.8 L106.7 46.2 L107.8 46.0 L107.8 46.9 L108.5 46.9 L108.3 47.5 L109.6 47.1 L109.9 47.4 L109.6 48.4 L107.6 48.9 L106.7 47.8 L106.0 47.7 L106.2 46.7 L105.6 44.8ZM267.6 331.5 L266.8 330.1 L268.8 328.8 L268.9 330.0ZM248.2 352.9 L246.6 354.6 L246.5 353.1 L246.0 353.3 L246.0 352.9 L247.9 352.2 L248.4 352.4ZM266.1 313.6 L266.1 314.6 L265.4 314.8 L264.5 313.4 L264.1 312.9 L264.9 312.8 L265.0 313.7 L265.5 312.8ZM259.7 327.3 L259.0 326.0 L259.5 325.5 L260.0 325.7 L260.3 326.3ZM330.0 454.9 L330.4 455.0 L330.2 456.2 L330.6 457.5 L330.5 458.3 L330.1 457.6 L330.1 456.3 L329.5 455.6Z';
  const RIVERS = {
    'Jamuna': { w: 3.2, d: 'M173.3 66.2C172.8 66.9 171.6 68.1 170.6 70.2C169.7 72.4 169.0 75.5 167.5 79.0C166.0 82.5 162.6 87.5 161.4 91.3C160.1 95.2 160.5 99.0 159.8 102.2C159.1 105.4 158.2 106.3 157.0 110.5C155.8 114.6 153.3 123.0 152.7 127.2C152.0 131.4 153.1 133.0 152.9 135.7C152.7 138.4 151.7 141.3 151.4 143.3C151.2 145.2 150.7 144.9 151.5 147.6C152.2 150.2 154.9 156.0 156.0 159.3C157.1 162.5 157.2 164.3 158.2 167.0C159.2 169.6 161.4 173.2 162.2 175.0C163.0 176.9 163.2 175.4 163.0 178.1C162.7 180.8 161.3 187.4 160.9 191.3C160.4 195.1 160.8 196.9 160.4 201.0C160.0 205.2 158.8 212.7 158.5 216.2C158.2 219.6 158.4 219.7 158.5 221.7C158.6 223.6 159.2 226.7 159.3 227.7' },
    'Padma': { w: 3.2, d: 'M43.7 165.2C44.6 165.5 47.8 166.5 49.3 167.2C50.9 167.9 51.2 167.6 53.0 169.4C54.8 171.2 57.2 175.1 60.1 177.8C62.9 180.5 67.8 184.1 70.1 185.6C72.4 187.1 72.2 186.6 74.1 187.0C76.1 187.4 80.2 187.6 81.9 188.0C83.7 188.3 83.8 188.5 84.7 189.2C85.7 189.9 86.4 190.6 87.4 192.3C88.3 193.9 89.5 197.5 90.6 199.1C91.6 200.7 92.1 201.0 93.6 201.8C95.2 202.7 97.4 203.6 99.9 204.0C102.4 204.4 106.8 203.9 108.7 204.1C110.5 204.4 109.5 204.2 110.8 205.5C112.1 206.8 114.7 210.7 116.3 212.2C117.8 213.7 117.2 213.4 120.0 214.6C122.9 215.8 128.6 217.4 133.3 219.3C138.0 221.2 144.2 224.6 148.3 226.1C152.5 227.6 156.0 227.8 158.2 228.4C160.3 229.0 159.1 228.1 161.2 229.6C163.2 231.1 167.0 235.1 170.5 237.2C173.9 239.3 179.6 240.9 182.0 242.0C184.4 243.0 183.0 242.0 184.8 243.6C186.7 245.3 189.0 249.6 193.2 252.1C197.5 254.5 206.6 256.5 210.5 258.3C214.4 260.1 215.1 261.5 216.6 262.9C218.1 264.3 218.9 266.0 219.3 266.6' },
    'Meghna': { w: 3.2, d: 'M249.1 191.8C249.1 192.2 249.5 193.0 248.8 194.4C248.2 195.8 246.3 198.0 245.3 200.2C244.4 202.4 243.9 206.0 243.3 207.7C242.7 209.4 242.7 209.4 241.8 210.6C241.0 211.8 240.1 213.2 238.3 214.8C236.6 216.4 233.2 218.4 231.3 220.2C229.5 222.1 228.8 222.9 227.4 225.8C226.0 228.6 223.9 233.8 222.7 237.3C221.6 240.8 221.4 243.8 220.5 246.5C219.6 249.3 217.7 250.8 217.4 253.9C217.1 257.0 219.1 261.5 218.9 265.2C218.7 269.0 216.8 273.6 216.3 276.4C215.9 279.2 216.0 280.4 216.3 282.0C216.5 283.6 216.8 284.1 217.9 286.0C219.0 287.8 221.7 291.1 222.8 293.2C223.9 295.3 224.3 297.9 224.6 298.8' },
    'Teesta': { w: 1.5, d: 'M99.8 38.4C100.8 39.9 103.4 43.9 105.9 47.1C108.5 50.3 112.7 54.0 115.1 57.7C117.6 61.3 119.3 66.8 120.6 69.1C121.8 71.5 121.7 71.1 122.4 71.9C123.1 72.8 121.9 72.0 124.9 74.2C127.8 76.4 136.9 82.6 140.0 85.0C143.0 87.3 142.3 87.0 143.2 88.2C144.2 89.4 144.3 89.5 145.6 92.1C146.8 94.7 149.9 102.0 150.8 104.0' },
    'Dharla': { w: 1.5, d: 'M105.7 39.2C107.4 40.2 112.7 43.6 115.8 45.3C118.9 46.9 122.3 48.2 124.2 49.2C126.0 50.1 123.3 47.0 126.9 51.0C130.4 55.0 140.1 67.2 145.5 73.1C150.9 79.0 157.1 84.1 159.5 86.4' },
    'Old Brahmaputra': { w: 1.5, d: 'M160.4 121.4C161.3 123.1 164.5 128.4 166.0 131.5C167.6 134.6 168.7 138.0 169.9 140.2C171.1 142.5 172.7 144.3 173.3 145.1M190.6 151.4C191.8 152.0 195.5 153.5 198.0 155.0C200.4 156.5 203.5 159.1 205.1 160.6C206.7 162.2 206.3 162.0 207.6 164.3C208.8 166.6 211.0 171.6 212.7 174.6C214.3 177.6 216.2 179.5 217.6 182.3C219.0 185.1 220.1 189.4 221.1 191.3C222.0 193.2 221.7 192.4 223.2 193.6C224.8 194.9 227.5 196.0 230.5 199.0C233.4 201.9 239.3 209.4 241.0 211.4' },
    'Surma': { w: 1.5, d: 'M253.6 143.7C254.3 143.3 255.9 141.7 257.6 141.3C259.2 140.9 262.0 141.7 263.3 141.5C264.7 141.3 264.6 141.1 265.6 140.1C266.6 139.1 268.4 136.4 269.5 135.5C270.6 134.6 270.8 134.5 272.1 134.6C273.3 134.6 275.0 134.9 276.9 135.7C278.7 136.6 281.5 139.2 283.1 139.7C284.7 140.2 285.6 139.0 286.3 138.9C287.1 138.8 287.1 138.7 287.3 139.1C287.6 139.5 287.6 140.7 287.9 141.4C288.2 142.0 288.9 142.2 289.2 142.9C289.4 143.6 289.2 144.8 289.5 145.5C289.9 146.1 290.0 146.6 291.2 147.0C292.3 147.3 294.3 146.9 296.6 147.5C298.9 148.1 302.9 150.2 304.9 150.7C306.9 151.2 307.3 151.0 308.5 150.6C309.8 150.3 311.2 149.1 312.6 148.6C314.0 148.1 315.8 148.1 316.9 147.6C318.1 147.1 318.5 146.0 319.5 145.5C320.4 145.0 321.8 145.0 322.8 144.6C323.8 144.1 324.6 143.4 325.3 142.6C326.0 141.8 326.5 140.5 327.0 139.9C327.5 139.4 327.3 139.2 328.4 139.3C329.6 139.4 332.1 140.0 333.8 140.7C335.5 141.4 337.5 142.7 338.7 143.5C339.9 144.4 340.4 144.8 340.8 145.8C341.3 146.8 341.3 148.9 341.4 149.5' },
    'Kushiyara': { w: 1.5, d: 'M253.4 188.3C253.4 187.9 252.9 187.1 253.2 186.2C253.5 185.3 254.9 183.5 255.2 182.8C255.6 182.1 255.5 182.4 255.3 182.1C255.2 181.7 254.2 181.3 254.3 180.5C254.3 179.7 254.8 178.6 255.5 177.3C256.1 176.0 257.1 174.0 258.2 172.8C259.3 171.5 261.0 170.9 261.9 169.7C262.9 168.6 263.3 166.9 264.1 165.9C265.0 164.8 264.8 163.8 267.0 163.3C269.1 162.7 274.7 162.7 276.8 162.6C278.9 162.5 278.3 162.6 279.4 162.9C280.5 163.3 281.9 163.7 283.5 164.7C285.2 165.7 288.0 168.1 289.3 168.9C290.6 169.7 290.1 169.8 291.2 169.4C292.2 169.1 293.9 167.4 295.7 166.7C297.4 166.1 300.1 166.3 301.6 165.6C303.2 164.9 303.5 163.5 305.1 162.6C306.6 161.6 309.8 160.6 310.9 160.0C312.0 159.4 311.2 160.2 311.8 158.9C312.4 157.5 313.9 153.4 314.6 152.1C315.3 150.8 315.2 151.3 316.0 151.1C316.8 150.8 318.2 151.2 319.4 150.8C320.7 150.4 322.1 149.0 323.4 148.4C324.7 147.9 326.3 147.6 327.2 147.5C328.1 147.4 327.7 147.2 329.0 147.8C330.3 148.4 333.1 150.7 335.1 151.1C337.1 151.4 340.0 150.2 341.0 150.0M253.4 188.3C253.9 188.2 255.9 187.7 256.5 187.6C257.1 187.6 257.0 187.6 257.3 187.9C257.5 188.1 258.3 188.6 257.9 189.0C257.6 189.4 255.9 189.6 255.1 190.2C254.3 190.8 253.7 192.7 253.1 192.7C252.5 192.6 251.6 190.7 251.3 190.0C251.1 189.4 251.5 189.0 251.7 188.6C251.9 188.3 252.5 188.0 252.7 187.9' },
    'Atrai': { w: 1.5, d: 'M94.1 116.2C94.4 117.4 95.8 121.6 95.9 123.4C96.0 125.2 95.0 125.2 94.9 127.0C94.8 128.8 95.6 131.6 95.4 134.0C95.1 136.5 93.5 139.3 93.3 141.6C93.0 143.9 94.2 145.7 94.0 147.8C93.7 149.8 92.0 152.5 91.6 153.9C91.3 155.3 91.6 155.5 91.8 156.2C91.9 156.9 92.1 157.5 92.6 158.2C93.1 158.9 93.4 159.7 94.8 160.4C96.2 161.1 99.2 161.8 100.8 162.4C102.4 163.1 103.0 163.5 104.4 164.4C105.7 165.4 107.7 167.0 108.9 168.3C110.1 169.6 110.6 171.1 111.5 172.1C112.5 173.1 113.9 173.5 114.5 174.3C115.1 175.2 114.4 176.6 115.1 177.2C115.8 177.8 117.7 177.1 118.8 177.7C120.0 178.4 121.0 180.3 122.0 180.9C123.0 181.6 123.9 181.0 124.9 181.7C125.9 182.5 127.0 184.6 128.1 185.5C129.1 186.3 130.4 185.6 131.2 186.9C131.9 188.2 131.2 191.8 132.6 193.5C133.9 195.2 137.3 195.6 139.3 197.0C141.3 198.5 143.6 201.4 144.8 202.4C145.9 203.4 145.7 203.0 146.2 203.1C146.8 203.2 147.7 203.0 148.0 203.0M94.1 116.2C94.0 114.8 93.1 109.5 93.1 107.8C93.2 106.1 93.8 106.6 94.2 106.1C94.6 105.7 95.4 105.2 95.7 105.1' },
    'Madhumati': { w: 1.5, d: 'M171.3 293.6C170.8 293.4 169.6 293.5 168.5 292.8C167.4 292.2 166.5 291.8 164.9 289.6C163.4 287.4 160.5 281.6 159.1 279.5C157.7 277.4 156.9 277.7 156.4 277.2C155.9 276.6 155.7 276.4 156.1 276.1C156.5 275.8 158.2 275.7 158.8 275.3C159.3 275.0 159.5 274.4 159.5 274.0C159.6 273.7 159.8 273.8 159.2 273.4C158.7 273.1 156.9 272.9 156.3 272.2C155.8 271.5 155.9 270.0 155.9 269.2C155.9 268.3 156.7 267.5 156.5 267.2C156.2 266.9 154.8 267.3 154.3 267.2C153.8 267.1 153.3 267.0 153.2 266.5C153.2 265.9 154.2 264.6 154.0 263.9C153.9 263.2 152.9 263.1 152.3 262.3C151.8 261.5 150.8 260.1 150.6 259.3C150.5 258.4 151.3 258.3 151.3 257.1C151.3 255.8 151.2 253.0 150.7 251.7C150.3 250.4 149.8 250.0 148.8 249.3C147.8 248.6 145.2 248.2 144.7 247.7C144.2 247.2 145.7 246.5 145.9 246.2' },
    'Arial Khan': { w: 1.5, d: 'M185.3 247.6C185.1 248.3 184.2 250.1 184.0 251.4C183.7 252.7 183.4 253.3 183.8 255.4C184.1 257.5 185.2 261.9 185.9 264.0C186.7 266.0 186.9 265.9 188.2 267.6C189.6 269.3 192.6 272.4 194.0 274.2C195.4 275.9 194.9 274.1 196.3 278.0C197.7 281.9 200.0 292.9 202.3 297.7C204.6 302.5 208.9 305.4 210.2 307.0' },
    'Tetulia': { w: 1.5, d: 'M76.8 78.5C77.1 80.8 78.3 89.3 78.5 92.3C78.6 95.2 78.1 94.8 77.8 96.1C77.4 97.3 76.5 99.1 76.2 99.7M216.5 296.5C216.2 298.8 214.8 307.2 214.5 309.9C214.3 312.6 214.4 311.4 215.0 312.7C215.5 313.9 217.2 316.1 217.8 317.3C218.4 318.4 218.4 317.7 218.7 319.7C219.0 321.8 219.5 326.8 219.5 329.6C219.5 332.3 219.0 334.5 218.6 336.1C218.3 337.7 217.9 338.2 217.4 339.1C216.9 340.1 218.3 338.6 215.6 341.8C212.8 344.9 203.3 355.4 200.9 358.1' },
    'Baleswar': { w: 1.5, d: 'M175.6 324.4C175.5 324.0 175.6 322.4 175.1 321.6C174.7 320.8 173.1 320.7 172.9 319.6C172.7 318.6 174.4 316.9 174.0 315.2C173.6 313.4 170.8 310.4 170.4 309.3C170.0 308.2 171.3 308.9 171.5 308.6C171.7 308.3 172.0 308.0 171.6 307.7C171.2 307.3 169.2 306.8 169.0 306.4C168.8 305.9 169.6 305.3 170.5 305.1C171.5 304.9 173.7 305.4 174.7 305.3C175.7 305.1 176.4 304.2 176.7 304.0M175.6 324.4C175.1 324.8 173.7 325.8 172.9 326.6C172.1 327.5 171.8 327.5 170.9 329.5C169.9 331.4 167.5 335.3 167.3 338.1C167.1 341.0 169.5 343.5 169.8 346.4C170.2 349.3 169.2 352.7 169.5 355.6C169.9 358.5 171.3 362.3 171.7 363.7' },
    'Karnafuli': { w: 1.5, d: 'M323.8 309.2C324.1 308.7 324.5 307.5 325.4 306.3C326.3 305.2 328.5 303.0 329.3 302.4C330.1 301.8 329.9 302.3 330.4 302.6C330.9 302.9 331.6 304.0 332.2 304.2C332.9 304.5 334.0 306.4 334.4 304.1C334.7 301.8 334.3 292.9 334.5 290.7C334.8 288.5 335.1 290.5 335.8 290.9C336.5 291.2 338.1 292.6 338.6 293.0M324.3 321.3C324.2 321.5 324.5 322.3 324.0 322.3C323.6 322.2 322.2 321.4 321.5 321.2C320.8 320.9 320.7 320.5 319.7 321.0C318.7 321.5 316.9 323.4 315.5 324.0C314.1 324.7 312.6 324.3 311.4 324.7C310.2 325.2 309.4 326.4 308.3 326.7C307.1 327.1 305.5 326.6 304.6 326.8C303.7 327.0 303.5 326.8 302.7 327.7C301.9 328.6 300.7 331.2 299.7 332.4C298.7 333.7 297.1 334.5 296.6 335.1C296.0 335.7 296.2 335.3 296.3 335.9C296.5 336.5 297.3 338.1 297.4 338.8C297.5 339.5 297.1 339.7 297.0 339.9' },
    'Sangu': { w: 1.5, d: 'M349.9 407.3C349.7 406.7 349.0 405.0 348.8 403.8C348.6 402.7 348.8 401.2 348.5 400.3C348.2 399.5 347.5 399.3 347.2 398.7C347.0 398.0 347.5 397.6 347.2 396.3C347.0 395.0 346.0 392.3 345.8 391.0C345.6 389.6 346.3 389.5 346.1 388.3C345.9 387.1 345.1 385.3 344.5 383.8C343.9 382.3 343.3 380.7 342.4 379.3C341.6 378.0 340.3 377.6 339.2 375.6C338.2 373.5 337.1 369.1 336.0 366.9C334.9 364.6 333.2 363.1 332.6 362.1C332.1 361.1 332.2 362.1 332.7 361.0C333.2 359.8 335.3 356.6 335.7 355.3C336.1 354.0 335.6 353.9 335.0 353.4C334.4 352.8 332.9 352.6 332.1 351.9C331.2 351.2 331.0 349.9 330.0 349.1C329.1 348.2 327.4 347.7 326.3 346.7C325.2 345.6 324.2 343.7 323.3 342.8C322.4 341.9 321.9 341.4 321.0 341.4C320.1 341.4 318.8 341.9 318.1 342.8C317.3 343.6 317.0 345.9 316.4 346.4C315.8 346.9 315.6 345.8 314.5 345.8C313.3 345.8 310.5 346.3 309.5 346.3C308.4 346.3 308.6 346.1 308.1 345.8C307.6 345.5 307.2 344.7 306.7 344.5C306.1 344.2 305.3 344.2 304.6 344.3C303.8 344.5 302.6 344.9 302.1 345.4C301.7 345.9 302.2 347.0 301.7 347.3C301.2 347.5 299.6 346.7 299.2 346.7C298.7 346.7 299.0 347.2 298.9 347.3' },
    'Dhaleswari': { w: 1.5, d: 'M165.8 185.1C165.8 186.8 166.1 193.1 166.3 195.6C166.5 198.1 166.1 197.7 167.1 199.9C168.1 202.0 170.7 205.6 172.2 208.5C173.6 211.4 174.9 215.3 175.9 217.3C176.9 219.4 177.9 220.1 178.3 220.7M185.6 223.1C187.7 225.2 193.6 232.3 198.0 235.9C202.3 239.5 209.4 243.3 211.7 244.7' }
  };
  const proj = (lon, lat) => [45 + (lon - 88.0) * 72 * 0.91566, 22 + (26.65 - lat) * 72];
  function renderMap() {
    const sites = D.studyAreas || [];
    const svg = $('#bd');
    if (!sites.length) { $('#map').hidden = true; return; }
    let rivers = '', flows = '';
    Object.keys(RIVERS).forEach((k) => {
      const { d, w } = RIVERS[k], main = w > 2;
      rivers += '<path class="riv draw' + (main ? '' : ' minor') + '" stroke-width="' + w + '" d="' + d + '"><title>' + k + '</title></path>';
      if (main) flows += '<path class="riv flow" stroke-width="' + (w * 0.6).toFixed(1) + '" d="' + d + '"/>';
    });
    const [bx, by] = proj(90.55, 21.15), [nx, ny] = proj(90.72, 24.93);
    const pins = sites.map((s, i) => {
      const [x, y] = proj(s.lon, s.lat);
      return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><g class="pin' + (s.current ? ' here' : '') + '" data-i="' + i + '" style="--td:' + (1.2 + i * 0.08).toFixed(2) + 's;--dd:' + (i * 0.21).toFixed(2) + 's">' +
        '<circle class="ring" r="8"/><circle class="core" r="6"/></g></g>';
    }).join('');
    svg.innerHTML = '<path class="land" d="' + BD_PATH + '"/>' + rivers + flows +
      '<text class="mlab big" x="' + nx.toFixed(1) + '" y="' + ny.toFixed(1) + '" text-anchor="middle">Bangladesh</text>' +
      '<text class="mlab big" x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" text-anchor="middle">Bay of Bengal</text>' + pins;

    const num = (i) => String(i + 1).padStart(2, '0');
    const sel0 = Math.max(0, sites.findIndex((s) => s.current));
    $('#siteList').innerHTML = sites.map((s, i) => '<button data-i="' + i + '" aria-pressed="' + (i === sel0) + '" class="' + (s.current ? 'here' : '') + '"><i></i><span>' + esc(s.name) + '</span></button>').join('');
    const card = $('#site');
    let sel = Math.max(0, sites.findIndex((s) => s.current)), touched = false, tour = null;
    function show(i) {
      const s = sites[i];
      card.classList.remove('swap'); void card.offsetWidth; if (!reduced) card.classList.add('swap');
      card.innerHTML = '<p class="k"><span>Site ' + num(i) + ' of ' + sites.length + '</span>' + (s.current ? '<span>Current project</span>' : '') + '</p><h3>' + esc(s.name) + '</h3><p class="w">' + esc(s.what) + '</p>' +
        '<p class="m"><span>' + esc([s.org, s.year].filter(Boolean).join(' · ')) + '</span><span>' + Number(s.lat).toFixed(2) + '°N, ' + Number(s.lon).toFixed(2) + '°E</span></p>';
      $$('[data-i]', $('#map')).forEach((el) => { el.classList.toggle('on', +el.dataset.i === i); if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(+el.dataset.i === i)); });
    }
    const idx = (e) => { const el = e.target.closest('[data-i]'); return el ? +el.dataset.i : -1; };
    const stopTour = () => { if (!touched) card.setAttribute('aria-live', 'polite'); touched = true; clearInterval(tour); };
    const box = $('.map');
    box.addEventListener('pointerover', (e) => { const i = idx(e); if (i >= 0) { stopTour(); show(i); } });
    box.addEventListener('pointerleave', () => { if (touched) show(sel); });
    box.addEventListener('click', (e) => { const i = idx(e); if (i >= 0) { stopTour(); sel = i; show(i); } });
    box.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && idx(e) >= 0) { e.preventDefault(); stopTour(); sel = idx(e); show(sel); } });
    box.addEventListener('focusin', (e) => { const i = idx(e); if (i >= 0) { stopTour(); show(i); } });
    // hold the card at its tallest so the list below doesn't jump during the tour
    const fit = () => { card.style.minHeight = ''; let m = 0; sites.forEach((_, i) => { show(i); m = Math.max(m, card.offsetHeight); }); card.style.minHeight = m + 'px'; show(sel); };
    fit();
    let ft = 0; addEventListener('resize', () => { clearTimeout(ft); ft = setTimeout(fit, 200); });
    // draw the rivers in, drop the pins, then walk through the sites until someone takes over
    const lines = $$('.riv.draw', svg);
    if (!reduced) lines.forEach((l) => { const n = l.getTotalLength(); l.style.strokeDasharray = n; l.style.strokeDashoffset = n; });
    onView(svg, () => {
      lines.forEach((l, i) => { l.style.transition = 'stroke-dashoffset 1.6s var(--ease-in-out) ' + (i * 0.18) + 's'; l.style.strokeDashoffset = '0'; });
      svg.classList.add('drawn');
      if (!reduced) setTimeout(() => { if (!touched) tour = setInterval(() => { if (touched || reduced || document.hidden) return; sel = (sel + 1) % sites.length; show(sel); }, 3800); }, 2600);
    }, { threshold: 0.35 });
  }

  // ------------------------------------------------------------ publications
  const state = { type: 'all', q: '' };
  function renderPubTabs() {
    const pubs = D.publications || [];
    const types = [['all', 'All', pubs.length], ['journal', 'Journal', pubs.filter((p) => p.type === 'journal').length], ['conference', 'Conference', pubs.filter((p) => p.type === 'conference').length]];
    $('#pubTypes').innerHTML = types.map(([k, l, n]) => '<button data-t="' + k + '" aria-pressed="' + (state.type === k) + '">' + l + '<em>' + n + '</em></button>').join('');
    const pub = pubs.filter((p) => p.status === 'published').length;
    $('#pubNote').textContent = pub + ' published' + (pubs.length > pub ? ', and ' + (pubs.length - pub) + ' accepted, in revision or in preprint.' : '.');
  }
  function renderPubs() {
    const q = state.q.toLowerCase();
    const self = D.profile.name.toLowerCase();
    const list = (D.publications || []).map((p, i) => Object.assign({ _i: i }, p))
      .filter((p) => state.type === 'all' || p.type === state.type)
      .filter((p) => !q || [p.title, p.venue, p.authors.join(' '), (p.tags || []).join(' '), p.year].join(' ').toLowerCase().includes(q));
    const el = $('#pubs');
    $('#pubCount').textContent = list.length + (list.length === 1 ? ' publication' : ' publications') + ' shown';
    if (!list.length) { el.innerHTML = '<p class="empty">No results. Try “CMIP6”, “flood” or “Nury”.</p>'; return; }
    const pipeline = list.filter((p) => p.status !== 'published').sort((a, b) => b.year - a.year || a._i - b._i);
    const done = list.filter((p) => p.status === 'published').sort((a, b) => b.year - a.year || b.featured - a.featured || a._i - b._i);
    const card = (p, i) => {
      const st = STATUS[p.status] || [p.status, ''];
      const link = p.doi ? 'https://doi.org/' + p.doi : p.url;
      return '<article class="pub" data-r style="--d:' + Math.min(i, 5) * 60 + 'ms;view-transition-name:pub-' + p._i + '"><div class="meta"><span class="st ' + st[1] + '">' + esc(st[0]) + '</span><span class="st">' + (p.type === 'journal' ? 'Journal' : 'Conference') + '</span>' + (p.featured ? '<span class="st star">Featured</span>' : '') + '</div>' +
        '<div><h4>' + (link ? '<a href="' + esc(safeUrl(link)) + '" target="_blank" rel="noopener">' + esc(p.title) + NEW_TAB + '</a>' : esc(p.title)) + '</h4>' +
        '<p class="au">' + p.authors.map((a) => (a.toLowerCase() === self ? '<b>' + esc(a) + '</b>' : esc(a))).join(', ') + '</p>' +
        '<p class="ve">' + esc(p.venue) + (p.volume ? ', Vol. ' + esc(p.volume) : '') + (p.issue ? '(' + esc(p.issue) + ')' : '') + (p.pages ? ', ' + esc(p.pages) : '') + '</p></div>' +
        '<div class="pact">' + (link ? '<a class="mini" href="' + esc(safeUrl(link)) + '" target="_blank" rel="noopener">' + (p.doi ? 'DOI' : /researchgate\.net/.test(link) ? 'ResearchGate' : 'Read') + ' <span aria-hidden="true">↗</span><span class="sr">: ' + esc(p.title) + ' (opens in a new tab)</span></a>' : '') + '<button class="mini" data-cite="' + p._i + '">Cite<span class="sr"> ' + esc(p.title) + '</span></button></div>' +
        '<div class="tags">' + (p.tags || []).map((t) => '<button class="tag" data-tag="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div></article>';
    };
    let html = '', y = null;
    done.forEach((p, i) => {
      if (p.year !== y) { const n = done.filter((q2) => q2.year === p.year).length; html += '<h3 class="yr">' + esc(p.year) + '<small>' + n + (n === 1 ? ' paper' : ' papers') + '</small></h3>'; y = p.year; }
      html += card(p, i);
    });
    if (pipeline.length) html += '<h3 class="yr">In the pipeline<small>' + pipeline.length + '</small></h3>' + pipeline.map(card).join('');
    el.innerHTML = html;
    if (renderPubs.done) $$('[data-r]', el).forEach((x) => x.classList.add('in')); else reveal($$('[data-r]', el));
    renderPubs.done = true;
  }
  function bindPubs() {
    const swap = (f) => (document.startViewTransition && !reduced ? document.startViewTransition(f) : f());
    $('#pubTypes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state.type = b.dataset.t; $$('#pubTypes button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); swap(renderPubs); });
    let t; $('#pubSearch').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value.trim(); renderPubs(); }, 150); });
    $('#pubs').addEventListener('click', (e) => {
      const tag = e.target.closest('[data-tag]');
      if (tag) { $('#pubSearch').value = tag.dataset.tag; state.q = tag.dataset.tag; swap(renderPubs); return; }
      const c = e.target.closest('[data-cite]');
      if (c) openCite(D.publications[+c.dataset.cite], c);
    });
  }
  let citeFrom = null;
  function openCite(p, from) {
    citeFrom = from; $('#apa').textContent = apa(p); $('#bib').textContent = bibtex(p);
    $('#cite').hidden = false; trap(true); $('#cite [data-close]').focus();
  }
  function closeCite() { $('#cite').hidden = true; trap(false); if (citeFrom) citeFrom.focus(); }
  function bindCite() {
    $('#cite').addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.closest('[data-close]')) closeCite();
      const cp = e.target.closest('[data-copy]'); if (cp) copy($('#' + cp.dataset.copy).textContent, cp.textContent.replace('Copy ', '') + ' copied');
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#cite').hidden) closeCite(); });
  }

  // ------------------------------------------------------------ skills, leadership, contact
  function renderSkills() {
    $('#skillRows').innerHTML = (D.skills || []).map((g) => {
      const items = g.items || [];
      return '<div class="srow" data-r><h3>' + esc(g.group) + '<small>' + items.length + (items.length === 1 ? ' skill' : ' skills') + '</small></h3><ul>' + items.map((s, i) => '<li style="--i:' + i + '">' + esc(s) + '</li>').join('') + '</ul></div>';
    }).join('');
    const certs = D.certifications || [];
    $('#certCount').textContent = certs.length ? '· ' + certs.length : '';
    $('#certs').innerHTML = certs.map((c, i) => '<article class="cert" data-r style="--d:' + (i % 3) * 70 + 'ms"><p class="is">' + esc(c.issuer) + ' · ' + esc(c.date) + '</p><h4>' + esc(c.title) + '</h4>' +
      (c.credentialId ? '<button class="cred" data-copytext="' + esc(c.credentialId) + '" aria-label="Copy credential ID ' + esc(c.credentialId) + '">ID ' + esc(c.credentialId) + '</button>' : '') +
      (c.url ? ' <a class="mini" href="' + esc(safeUrl(c.url)) + '" target="_blank" rel="noopener">Verify <span aria-hidden="true">↗</span><span class="sr"> ' + esc(c.title) + ' (opens in a new tab)</span></a>' : '') + '</article>').join('');
    $('#certs').addEventListener('click', (e) => { const b = e.target.closest('[data-copytext]'); if (b) copy(b.dataset.copytext, 'Credential ID copied'); });
  }
  function renderLeadership() {
    $('#lead').innerHTML = (D.leadership || []).map((l, i) => '<li data-r style="--d:' + i * 50 + 'ms"><b>' + esc(l.role) + '</b><span class="p">' + esc(l.period) + '</span><span>' + esc(l.org) + (l.location ? ' · ' + esc(l.location) : '') + '</span></li>').join('');
    if (!on('references') || !(D.references || []).length) { $('#refsWrap').hidden = true; return; }
    $('#refs').innerHTML = D.references.map((r, i) => '<article class="ref" data-r style="--d:' + i * 80 + 'ms"><h3>' + esc(r.name) + '</h3><p>' + esc(r.title) + '</p><p>' + esc(r.org) + '</p></article>').join('');
  }
  function renderContact() {
    const p = D.profile, mail = primaryEmail();
    $('#avail').textContent = p.availability || '';
    const a = $('#mailLink'); a.href = 'mailto:' + mail; a.textContent = mail;
    $('#copyMail').addEventListener('click', () => copy(mail, 'Email copied'));
    const rows = [['Personal email', p.personalEmail, 'mail'], ['Work email', p.workEmail, 'mail'], ['Office', p.office], ['Phone', D.settings && D.settings.showPhone ? p.phone : '', 'tel'], ['Based in', p.location]]
      .filter((r) => r[1] && !(r[0] === 'Personal email' && r[1] === mail && !p.workEmail));
    $('#cdl').innerHTML = rows.map(([k, v, kind]) => '<div data-r><dt>' + k + '</dt><dd>' + (kind === 'mail' ? '<a href="mailto:' + esc(v) + '">' + esc(v) + '</a>' : kind === 'tel' ? '<a href="tel:' + esc(v.replace(/[^+\d]/g, '')) + '">' + esc(v) + '</a>' : esc(v)) + '</dd></div>').join('');
    waves();
  }
  // The tide along the top of the contact band takes the colour of the band above it
  function waves() {
    const sec = $('#contact');
    let prev = sec.previousElementSibling; while (prev && prev.hidden) prev = prev.previousElementSibling;
    if (prev) sec.style.setProperty('--tide', getComputedStyle(prev).backgroundColor);
  }

  // ------------------------------------------------------------ effects
  let revObs = null;
  function reveal(els) {
    if (reduced || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    if (!revObs) revObs = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => revObs.observe(e));
  }
  function ripples() {
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.btn,.launch'); if (!b || reduced) return;
      const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, i = document.createElement('i');
      i.className = 'rip'; i.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      b.appendChild(i); setTimeout(() => i.remove(), 700);
    });
  }

  // the current: a slow strip of what I work with, between the numbers and the work
  function renderCurrent() {
    const items = (D.focusAreas || []).map((f) => f.title).concat(...(D.skills || []).map((g) => (g.items || []).slice(0, 4)));
    if (!items.length) { $('#current').hidden = true; return; }
    const row = items.map((x) => '<span>' + esc(x) + '</span><i>≈</i>').join('');
    $('#currentTrack').innerHTML = row + row;
  }
  // a soft light follows the pointer across cards
  function cardLight() {
    if (!fine) return;
    $$('.fcard,.pub,.cert,.ref,.jcard,.ecard:not(.cur),.stat').forEach((c) => c.classList.add('lit-card'));
    let raf = 0, ev = null;
    document.addEventListener('pointermove', (e) => {
      ev = e; if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0; const c = ev.target.closest && ev.target.closest('.lit-card'); if (!c) return;
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (ev.clientX - r.left).toFixed(0) + 'px'); c.style.setProperty('--my', (ev.clientY - r.top).toFixed(0) + 'px');
      });
    }, { passive: true });
  }
  // looping decoration only runs while its section is on screen
  function onScreen() {
    const els = $$('main > section, #current');
    if (!('IntersectionObserver' in window)) { els.forEach((x) => x.classList.add('on-screen')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('on-screen', e.isIntersecting)), { rootMargin: '80px 0px' });
    els.forEach((x) => io.observe(x));
  }
  // "Pause motion" in the footer: stops every loop and remembers the choice
  function motionToggle() {
    const b = $('#motionToggle'); if (!b) return;
    const set = (off) => {
      paused = off; reduced = rmq.matches || off;
      document.documentElement.classList.toggle('no-motion', off);
      b.setAttribute('aria-pressed', String(off)); b.textContent = off ? 'Play motion' : 'Pause motion';
      try { localStorage.setItem('mrj_motion', off ? 'off' : 'on'); } catch (e) { /* storage blocked */ }
      dispatchEvent(new Event('motionchange'));
    };
    set(paused);
    b.addEventListener('click', () => set(!paused));
    if (rmq.addEventListener) rmq.addEventListener('change', () => set(paused));
  }

  // A small pixel Joy docks in the corner once the hero has scrolled away and says one line per section
  const BUDDY_LINES = {
    about: 'This is what I work on, day to day.', experience: 'Newest first. Open Details for the full story.',
    education: 'SUST, then BUET. Still learning.', tools: 'Pick a tool on the left to watch it work.',
    map: 'Every dot is a place I’ve studied.', research: 'Papers and preprints. Try the Cite button.',
    skills: 'My toolbox. Google Earth Engine is my favourite.', leadership: 'Teams I’ve helped run.',
    contact: 'Say hello! I usually reply within a few days.',
  };
  function buddy() {
    const el = $('#buddy');
    if (!el || !window.PixelAvatar || (D.buddy && D.buddy.enabled === false)) { if (el) el.remove(); return; }
    const pal = new window.PixelAvatar($('#buddyCanvas'), $('#buddyBubble'), { mini: true, autoTalk: false });
    pal.setMotion(reduced); pal.paused = true;
    addEventListener('motionchange', () => pal.setMotion(reduced));
    const hero = $('#home');
    if (!('IntersectionObserver' in window) || !hero) { el.classList.add('show'); pal.paused = false; return; }
    new IntersectionObserver(([en]) => { const shown = !en.isIntersecting; el.classList.toggle('show', shown); pal.paused = !shown; }, { threshold: 0.15 }).observe(hero);
    // phones: step aside while the page moves, so it never sits on text being read
    if (matchMedia('(max-width: 640px)').matches) {
      let t = 0;
      addEventListener('scroll', () => { el.classList.add('quiet'); clearTimeout(t); t = setTimeout(() => el.classList.remove('quiet'), 700); }, { passive: true });
    }
    // step aside at the very bottom, so the footer links stay clear
    const foot = $('.foot'); if (foot) new IntersectionObserver(([en]) => el.classList.toggle('away', en.isIntersecting)).observe(foot);
    const said = {};
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      const id = en.target.id;
      if (!en.isIntersecting || !el.classList.contains('show') || said[id] || !BUDDY_LINES[id]) return;
      said[id] = true; pal.react(id === 'contact' ? 'smile' : 'wink', 1200); pal.say(BUDDY_LINES[id]);
    }), { threshold: 0.35 });
    $$('main > section[id]').forEach((x) => { if (!x.hidden) io.observe(x); });
    $('#buddyBtn').addEventListener('click', () => pal.poke());
  }
  // Section headings get a short wave underline that draws in once, then keeps flowing while on screen
  function heads() {
    const hs = $$('main .head');
    if (!('IntersectionObserver' in window)) { hs.forEach((h) => h.classList.add('wet')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('wet'); io.unobserve(e.target); } }), { threshold: 0.6 });
    hs.forEach((h) => io.observe(h));
  }

  function applySections() {
    SECTIONS.forEach(([id]) => { if (!on(id)) { const s = document.getElementById(id); if (s) s.hidden = true; } });
  }

  // ------------------------------------------------------------ boot
  async function init() {
    try { D = await load(); } catch (e) {
      document.documentElement.classList.add('ready');
      $('#heroName').textContent = 'Mahfujur Rahman Joy';
      $('#heroBio').textContent = 'The page content could not load just now. Please refresh, or reach me at mahfuj2sust@gmail.com.';
      return;
    }
    applySections();
    const steps = [renderHero, renderStats, renderCurrent, renderFocus, renderExperience, renderEducation, renderTools, renderMap, renderPubTabs, renderPubs, bindPubs, bindCite, renderSkills, renderLeadership, renderContact, renderNav];
    steps.forEach((f) => { try { f(); } catch (err) { console.error(f.name, err); } });
    $('#year').textContent = new Date().getFullYear();
    if (D.meta && D.meta.updated) $('#updated').textContent = new Date(D.meta.updated + 'T00:00:00').toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });
    reveal($$('[data-r]'));
    ripples(); cardLight(); onScreen(); motionToggle(); heads();
    try { buddy(); } catch (err) { console.error('buddy', err); }
    try { river(); } catch (err) { console.error('river', err); }
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }
  }
  init();
}
