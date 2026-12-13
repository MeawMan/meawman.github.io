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
  // Catmull-Rom through points -> smooth SVG path
  function smooth(pts, closed) {
    const P = closed ? [pts[pts.length - 1]].concat(pts, [pts[0], pts[1]]) : [pts[0]].concat(pts, [pts[pts.length - 1]]);
    let d = 'M' + P[1][0].toFixed(1) + ' ' + P[1][1].toFixed(1);
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + [c1, c2, p2].map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    }
    return d + (closed ? 'Z' : '');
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
      case 'catchment': return '<path class="f" d="M40 60 C60 14 140 8 190 20 S300 30 280 60 S120 86 40 60Z"/><path class="a" d="M70 58 C110 48 140 52 170 40 S230 34 260 46"/><path class="a" d="M120 30 C140 40 150 44 170 40"/>';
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
    gap: ['Diagnose: where the gaps are and how long they run', 'The filled record, scored against values it never saw', 'Methods ranked for the gap types found'],
    band: ['Daily minimum–maximum band and average', 'Series Generator: holes filled from the record’s own rhythm'],
    ffa: ['Design floods with a 90% confidence band', 'Trend check: Mann–Kendall test and Sen’s slope', 'Choose distributions and fitting methods'],
    idf: ['IDF curves from 5 minutes to 2 days', 'Design storm hyetograph for SWMM and HEC-HMS', 'Probability plot of the annual maxima'],
    depend: ['Dependable maximum water-level curve', '97% dependable values, ready for a report', 'Dependable minimum curve and its settings'],
    cn: ['Area-weighted CN and runoff for each sub-catchment', 'Land-use sheet pasted straight from Excel'],
    profile: ['Longitudinal thalweg profile with the reach plan', 'Cross-section inspector with editable Y-Z points'],
    catchment: ['Slope, land cover and soil statistics per catchment', 'Polder drainage units: flow model with embankments and khals'],
    ml: ['Observed discharge against the best models’ predictions', 'Look at the record before training'],
    dsbc: ['Bias correction: seasonal cycle and distribution', 'Preview of each station’s series'],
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
  function renderTools() {
    const tools = (D.tools || []).filter((t) => t.name);
    const groups = ['All'].concat([...new Set(tools.map((t) => t.group).filter(Boolean))]);
    $('#toolGroups').innerHTML = groups.map((g, i) => '<button aria-pressed="' + (i === 0) + '" data-g="' + esc(g) + '">' + esc(g) + '<em>' + (g === 'All' ? tools.length : tools.filter((t) => t.group === g).length) + '</em></button>').join('');
    const li = (a) => a.map((x) => '<li>' + esc(x) + '</li>').join('');
    $('#toolGrid').innerHTML = tools.map((t, i) => {
      const io = TOOL_IO[t.icon] || { in: [], out: [] }, caps = SNAPS[t.icon] || [], dir = io.shot;
      const views = caps.length && dir
        ? '<div class="stage" style="--lag:' + (i % 4) * 1.3 + 's">' +
          caps.map((c, k) => '<img class="snap' + (k ? '' : ' on') + '" ' + (k ? 'data-src' : 'src') + '="' + snapSrc(dir, k) + '" ' + (k ? 'data-srcset' : 'srcset') + '="' + snapSrc(dir, k) + ' 800w, ' + snapSrc(dir, k, 1) + ' 1280w" sizes="(min-width: 900px) 600px, 94vw" alt="" decoding="async" loading="lazy" width="1280" height="800">').join('') +
          '<button class="stage-open" data-open aria-label="Enlarge the views of ' + esc(t.name) + '"></button>' +
          '<span class="prog" aria-hidden="true"></span>' +
          '<div class="stage-bar"><svg class="sig k-' + esc(t.icon) + '" viewBox="0 0 320 84" aria-hidden="true">' + toolArt(t.icon) + '</svg>' +
          '<p class="cap">' + esc(caps[0]) + '</p>' +
          (caps.length > 1 ? '<div class="dots" role="group" aria-label="Views of ' + esc(t.name) + '">' + caps.map((c, k) => '<button aria-pressed="' + (k === 0) + '" data-k="' + k + '" aria-label="View ' + (k + 1) + ' of ' + caps.length + ': ' + esc(c) + '"></button>').join('') + '</div>' : '') +
          '</div></div>'
        : '<div class="stage none"><svg class="t-art" viewBox="0 0 320 84" preserveAspectRatio="none" aria-hidden="true">' + toolArt(t.icon) + '</svg><span>Screenshots coming soon</span></div>';
      return '<article class="tool" data-r data-g="' + esc(t.group) + '" data-i="' + i + '" style="--c:' + (ACC[t.accent] || ACC.teal) + ';--d:' + (i % 2) * 90 + 'ms;view-transition-name:tool-' + i + '">' + views +
        '<div class="t-body"><div class="t-top"><span>' + esc(t.group) + '</span><span class="badge' + (t.status === 'beta' ? ' beta' : '') + '">' + (t.status === 'beta' ? 'Beta' : t.status === 'soon' ? 'Soon' : 'Live') + '</span></div>' +
        '<h3>' + esc(t.name) + '</h3><p class="tl">' + esc(t.tagline) + '</p>' +
        (io.in.length ? '<p class="flow"><span><b>Takes</b>' + esc(io.in[0]) + '</span><span class="to" aria-hidden="true"></span><span><b>Gives</b>' + esc(io.out[0]) + '</span></p>' : '') +
        '<details><summary>What it does</summary><p>' + esc(t.description) + '</p>' +
        (io.in.length ? '<div class="io"><div><b>Takes</b><ul>' + li(io.in) + '</ul></div><div><b>Gives</b><ul>' + li(io.out) + '</ul></div></div>' : '') +
        ((t.features || []).length ? '<p class="fh">Features</p><ul>' + li(t.features) + '</ul>' : '') + '</details>' +
        '<div class="t-go"><div class="tags">' + (t.tags || []).slice(0, 2).map((g) => '<span class="tag">' + esc(g) + '</span>').join('') + '</div>' +
        (/^mailto:/.test(accessHref(t))
          ? '<a class="launch" href="' + esc(accessHref(t)) + '" data-access="' + esc(t.name) + '">Request access <span class="ar" aria-hidden="true">→</span><span class="sr"> to ' + esc(t.name) + '</span></a>'
          : '<a class="launch" href="' + esc(accessHref(t)) + '" target="_blank" rel="noopener">Request access <span class="ar" aria-hidden="true">↗</span><span class="sr"> to ' + esc(t.name) + ' on the tools site (opens in a new tab)</span></a>') + '</div></div></article>';
    }).join('');
    stages(tools);
    $$('.t-art .a').forEach((p) => { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) || 600); } catch (e) { p.style.setProperty('--len', 600); } });
    // the mail app may not open (for example inside an embedded viewer), so copy the address as well
    $('#toolGrid').addEventListener('click', (e) => {
      const a = e.target.closest('[data-access]');
      if (a) { copy(primaryEmail(), 'Email copied too, in case your mail app didn’t open'); return; }
      const o = e.target.closest('[data-open]');
      if (o) { const c = o.closest('.tool'), t = tools[+c.dataset.i]; openShot(t, c._k || 0, o); }
    });
    $('#toolGroups').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('#toolGroups button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const g = b.dataset.g;
      const apply = () => { let n = 0; $$('.tool').forEach((c) => { const show = g === 'All' || c.dataset.g === g; c.classList.toggle('gone', !show); if (show) { n++; c.classList.add('in'); } }); $('#toolCount').textContent = n + (n === 1 ? ' tool' : ' tools') + ' shown'; };
      if (document.startViewTransition && !reduced) document.startViewTransition(apply); else apply();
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
    if (fine) {
      const grid = $('#toolGrid'); let raf = 0, card = null, ev = null;
      const paint = () => {
        raf = 0; if (!card) return;
        const r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height, st = card.style;
        st.setProperty('--mx', (x * r.width).toFixed(0) + 'px'); st.setProperty('--my', (y * r.height).toFixed(0) + 'px');
        if (reduced) return;
        card.classList.add('tilt');
        st.setProperty('--sx', (x * 100).toFixed(1) + '%'); st.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg'); st.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
      };
      grid.addEventListener('pointermove', (e) => { const c = e.target.closest('.tool'); if (card && card !== c) card.classList.remove('tilt'); card = c; ev = e; if (card && !raf) raf = requestAnimationFrame(paint); }, { passive: true });
      grid.addEventListener('pointerleave', () => { if (card) card.classList.remove('tilt'); card = null; });
    }
  }
  // ---- the moving views on each tool card: they cross-fade on a timer while the card is on screen,
  // hold still while the pointer or keyboard focus is on the card, and never move under reduced motion
  function stages(tools) {
    const show = (card, k) => {
      const imgs = $$('.snap', card), dots = $$('.dots button', card), caps = SNAPS[tools[+card.dataset.i].icon];
      k = (k + imgs.length) % imgs.length; card._k = k;
      const img = imgs[k];
      if (img.dataset.src) { img.srcset = img.dataset.srcset; img.src = img.dataset.src; delete img.dataset.src; }
      // fetch the one after too, so the next fade never shows an empty frame
      const nx = imgs[(k + 1) % imgs.length]; if (nx.dataset.src && 'IntersectionObserver' in window) { nx.srcset = nx.dataset.srcset; nx.src = nx.dataset.src; delete nx.dataset.src; }
      imgs.forEach((x, n) => x.classList.toggle('on', n === k));
      dots.forEach((d, n) => d.setAttribute('aria-pressed', String(n === k)));
      const cp = $('.cap', card); cp.textContent = caps[k]; cp.style.animation = 'none'; void cp.offsetWidth; cp.style.animation = '';
      const pg = $('.prog', card); pg.classList.remove('run'); void pg.offsetWidth; pg.classList.add('run');
    };
    $$('.tool').forEach((card) => {
      const st = $('.stage:not(.none)', card); if (!st) return;
      const pg = $('.prog', st);
      if ($$('.snap', st).length < 2) { pg.remove(); return; }
      pg.addEventListener('animationend', () => { if (reduced) return; if (card.classList.contains('playing')) show(card, (card._k || 0) + 1); else card._due = true; });
      $$('.dots button', st).forEach((d) => d.addEventListener('click', () => show(card, +d.dataset.k)));
    });
    // a card only runs its timer while it is on screen
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
      const card = e.target; card.classList.toggle('playing', e.isIntersecting);
      const pg = $('.prog', card); if (!pg || !e.isIntersecting) return;
      if (!card._started) { card._started = true; if (!reduced) pg.classList.add('run', 'first'); }
      else if (card._due) { card._due = false; show(card, (card._k || 0) + 1); }
    }), { threshold: 0.35 }) : null;
    $$('.tool').forEach((c) => (io ? io.observe(c) : c.classList.add('playing')));
    // turning motion back on restarts the timers of the cards in view
    addEventListener('motionchange', () => { if (!reduced) $$('.tool.playing').forEach((c) => { const pg = $('.prog', c); if (pg && !pg.classList.contains('run')) { pg.classList.add('run'); } }); });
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
  const BD = [[88.45, 26.63], [88.75, 26.3], [89.05, 26.28], [89.35, 26.0], [89.6, 26.05], [89.85, 25.95], [89.85, 25.3], [90.4, 25.17], [91.2, 25.2], [92.0, 25.15],
    [92.45, 25.0], [92.3, 24.75], [92.2, 24.45], [91.9, 24.25], [91.65, 24.15], [91.4, 24.15], [91.25, 23.95], [91.2, 23.7], [91.3, 23.3], [91.2, 23.05], [91.4, 22.95],
    [91.6, 22.95], [91.75, 23.25], [92.0, 23.6], [92.25, 23.7], [92.35, 23.3], [92.5, 22.9], [92.6, 22.2], [92.6, 21.4], [92.35, 21.1], [92.3, 20.75], [92.05, 21.15],
    [91.95, 21.55], [91.85, 22.2], [91.65, 22.6], [91.45, 22.85], [91.1, 22.7], [90.85, 22.4], [90.6, 22.05], [90.3, 21.85], [89.9, 21.9], [89.5, 21.75], [89.1, 21.65],
    [89.05, 22.1], [88.95, 22.6], [88.85, 23.2], [88.6, 23.6], [88.75, 24.25], [88.3, 24.45], [88.05, 24.7], [88.1, 25.1], [88.45, 25.25], [88.6, 25.5], [88.2, 25.8],
    [88.1, 26.2], [88.35, 26.45]];
  const RIVERS = {
    Padma: [[88.1, 24.55], [88.6, 24.3], [89.0, 24.05], [89.4, 23.95], [89.75, 23.82], [90.2, 23.6], [90.6, 23.25]],
    Jamuna: [[89.68, 25.95], [89.7, 25.4], [89.75, 24.9], [89.72, 24.4], [89.7, 24.0], [89.75, 23.82]],
    Meghna: [[90.98, 24.05], [90.75, 23.6], [90.6, 23.25], [90.7, 22.8], [90.8, 22.45]],
    Surma: [[91.87, 24.9], [91.5, 24.75], [91.2, 24.5], [91.0, 24.2], [90.98, 24.05]],
    Teesta: [[88.95, 26.2], [89.3, 25.9], [89.68, 25.6]],
  };
  const LABEL_AT = { Padma: 2, Jamuna: 2, Meghna: 3, Surma: 2, Teesta: 1 };
  const proj = (lon, lat) => [20 + (lon - 88.0) / 4.7 * 360, 20 + (26.75 - lat) / 6.15 * 440];
  function renderMap() {
    const sites = D.studyAreas || [];
    const svg = $('#bd');
    if (!sites.length) { $('#map').hidden = true; return; }
    const P = (a) => a.map((p) => proj(p[0], p[1]));
    let rivers = '', flows = '', labels = '';
    Object.keys(RIVERS).forEach((k) => {
      const d = smooth(P(RIVERS[k]), false), w = /Padma|Jamuna|Meghna/.test(k) ? 3.4 : 2.2;
      rivers += '<path class="riv draw" stroke-width="' + w + '" d="' + d + '"><title>' + k + '</title></path>';
      flows += '<path class="riv flow" stroke-width="' + (w * 0.6).toFixed(1) + '" d="' + d + '"/>';
      const [x, y] = proj.apply(null, RIVERS[k][LABEL_AT[k]]);
      labels += '<text class="mlab" x="' + (x + 7).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '">' + k + '</text>';
    });
    const [bx, by] = proj(90.55, 21.15), [nx, ny] = proj(90.55, 25.85);
    const pins = sites.map((s, i) => {
      const [x, y] = proj(s.lon, s.lat);
      return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><g class="pin' + (s.current ? ' here' : '') + '" data-i="' + i + '" style="--td:' + (1.2 + i * 0.08).toFixed(2) + 's;--dd:' + (i * 0.21).toFixed(2) + 's">' +
        '<circle class="ring" r="8"/><circle class="core" r="6"/></g></g>';
    }).join('');
    svg.innerHTML = '<path class="land" d="' + smooth(P(BD), true) + '"/>' + rivers + flows + labels +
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
    education: 'SUST, then BUET. Still learning.', tools: 'Each card plays the real tool at work.',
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
