/* Portfolio app — loads data/content.json and renders every section.
   Content is edited from admin.html and committed to GitHub. */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Allow normal web, mail, phone and relative links; block script/data URLs
  const safeUrl = (u) => (u && !/^\s*(javascript|data|vbscript):/i.test(u) ? u : '#');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onView(el, fn, threshold) {
    if (!el) return;
    if (reduced || !('IntersectionObserver' in window)) { fn(el); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { io.disconnect(); fn(el); } }), { threshold: threshold || 0.25 });
    io.observe(el);
  }

  const SECTIONS = [
    ['about', 'About'], ['education', 'Education'], ['experience', 'Experience'], ['tools', 'Tools'], ['map', 'Map'],
    ['research', 'Research'], ['skills', 'Skills'], ['leadership', 'Leadership'], ['contact', 'Contact'],
  ];

  const ICONS = {
    github: '<path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/>',
    linkedin: '<path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.3-.02-3-1.83-3-1.84 0-2.12 1.43-2.12 2.9V21H9z"/>',
    scholar: '<path fill="currentColor" d="M12 3 1 9.5l4 2.6V17c0 1 3.1 3 7 3s7-2 7-3v-4.9l2-1.3V16h2V9.5zM12 5.3l7.3 4.2L12 13.8 4.7 9.5z"/>',
    researchgate: '<path fill="currentColor" d="M3 3h18v18H3zm4.5 4v10h2v-4h1.2l2.3 4h2.3l-2.6-4.4A3 3 0 0 0 10.5 7zm2 2h1a1 1 0 1 1 0 2h-1z"/>',
    orcid: '<path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 7.2a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM7.2 10h1.6v7H7.2zm3 0h3.1c2.6 0 3.8 1.9 3.8 3.5 0 1.8-1.4 3.5-3.8 3.5h-3.1zm1.6 1.4v4.2h1.4c1.8 0 2.3-1.3 2.3-2.1 0-1.2-.8-2.1-2.3-2.1z"/>',
    mail: '<path fill="currentColor" d="M3 5h18v14H3zm2 2v.5l7 4.5 7-4.5V7zm14 2.9-7 4.5-7-4.5V17h14z"/>',
    link: '<path fill="currentColor" d="M10.6 13.4a1 1 0 0 0 1.4 0l4-4a3 3 0 0 0-4.2-4.2l-1.5 1.5 1.4 1.4 1.5-1.5a1 1 0 0 1 1.4 1.4l-4 4a1 1 0 0 0 0 1.4zm2.8-2.8a1 1 0 0 0-1.4 0l-4 4a3 3 0 0 0 4.2 4.2l1.5-1.5-1.4-1.4-1.5 1.5a1 1 0 0 1-1.4-1.4l4-4a1 1 0 0 0 0-1.4z"/>',
  };
  const FOCUS_ICONS = {
    wave: 'M2 8h2v2h2v2h4V10h2V8h2v2h2v2h4v2h-4v-2h-2v-2h-2v2h-2v2H6v-2H4v-2H2zm0 6h2v2h2v2h4v-2h2v-2h2v2h2v2h4v2h-4v-2h-2v-2h-2v2h-2v2H6v-2H4v-2H2z',
    satellite: 'M10 2h4v2h-4zM8 4h2v2H8zm6 0h2v2h-2zM2 10h6v4H2zm14 0h6v4h-6zm-6-4h4v12h-4zm-2 14h8v2H8z',
    cloud: 'M8 4h6v2h2v2h2v2h2v6h-2v2H4v-2H2v-4h2V8h2V6h2zm-1 16h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z',
    chip: 'M7 7h10v10H7zm2 2v6h6V9zM9 3h2v3H9zm4 0h2v3h-2zM9 18h2v3H9zm4 0h2v3h-2zM3 9h3v2H3zm0 4h3v2H3zm15-4h3v2h-3zm0 4h3v2h-3z',
  };
  const STATUS = {
    published: ['Published', 'ok'], accepted: ['Accepted', 'acc'], revision: ['In revision', 'rev'],
    review: ['Under review', 'rev'], preprint: ['Preprint', 'pre'],
  };
  const svg = (p, s) => '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" aria-hidden="true">' + p + '</svg>';

  let DATA = null, avatar = null;
  const state = { pubType: 'all', query: '' };

  // ------------------------------------------------------------------ load
  async function load() {
    const params = new URLSearchParams(location.search);
    if (params.has('preview')) {
      try {
        const draft = localStorage.getItem('mrj_draft');
        if (draft) { document.body.classList.add('is-preview'); return JSON.parse(draft); }
      } catch (e) { /* ignore */ }
    }
    // the page starts this download in <head>, so it runs alongside the styles and scripts
    if (window.__content) { try { return await window.__content; } catch (e) { /* fall through and try again */ } }
    const res = await fetch('data/content.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  // ---------------------------------------------------------------- helpers
  function monthLabel(ym) {
    if (!ym) return 'Present';
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, (m || 1) - 1, 1).toLocaleString('en', { month: 'short' }) + ' ' + y;
  }
  function duration(start, end) {
    if (!start) return '';
    const [sy, sm] = start.split('-').map(Number);
    const e = end ? end.split('-').map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1];
    const months = Math.max(1, (e[0] - sy) * 12 + (e[1] - sm) + 1);
    const y = Math.floor(months / 12), m = months % 12;
    return [y ? y + ' yr' + (y > 1 ? 's' : '') : '', m ? m + ' mo' + (m > 1 ? 's' : '') : ''].filter(Boolean).join(' ');
  }
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }
  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (er) { /* ignore */ }
      ta.remove();
    }
    toast((label || 'Copied') + ' ✓');
  }
  function highlightSelf(name) {
    const self = DATA.profile.name.toLowerCase();
    return name.toLowerCase() === self ? '<b class="self">' + esc(name) + '</b>' : esc(name);
  }
  function primaryEmail() { return DATA.profile.personalEmail || DATA.profile.workEmail; }

  // ------------------------------------------------------------- citations
  function splitName(full) {
    const parts = full.replace(/\s+/g, ' ').trim().split(' ');
    const last = parts.pop();
    return { last, given: parts };
  }
  function apaAuthor(full) {
    const n = splitName(full);
    const ini = n.given.map((g) => g.replace(/\./g, '')[0].toUpperCase() + '.').join(' ');
    return n.last + (ini ? ', ' + ini : '');
  }
  function apa(p) {
    const a = p.authors.map(apaAuthor);
    const authors = a.length === 1 ? a[0] : a.length === 2 ? a[0] + ', & ' + a[1] : a.slice(0, -1).join(', ') + ', & ' + a[a.length - 1];
    let s = authors + ' (' + p.year + '). ' + p.title + '. ' + p.venue.replace(/\s+—.*$/, '');
    if (p.volume) s += ', ' + p.volume + (p.issue ? '(' + p.issue + ')' : '');
    if (p.pages) s += ', ' + p.pages;
    s += '.';
    if (p.doi) s += ' https://doi.org/' + p.doi;
    else if (p.url) s += ' ' + p.url;
    return s;
  }
  function bibtex(p) {
    const first = splitName(p.authors[0] || 'anon').last.toLowerCase().replace(/[^a-z]/g, '');
    const word = (p.title.split(/\s+/).find((w) => w.length > 3 && !/^(the|and|with|using|under|from|into)$/i.test(w)) || 'paper').toLowerCase().replace(/[^a-z]/g, '');
    const kind = p.type === 'conference' ? 'inproceedings' : 'article';
    const venueKey = p.type === 'conference' ? 'booktitle' : 'journal';
    const b = (v) => String(v).replace(/&/g, '\\&');
    const lines = [
      '  title={' + b(p.title) + '}',
      '  author={' + p.authors.map((n) => { const s = splitName(n); return s.last + ', ' + s.given.join(' '); }).join(' and ') + '}',
      '  ' + venueKey + '={' + b(p.venue.replace(/\s+—.*$/, '')) + '}',
      '  year={' + p.year + '}',
    ];
    if (p.volume) lines.push('  volume={' + p.volume + '}');
    if (p.issue) lines.push('  number={' + p.issue + '}');
    if (p.pages) lines.push('  pages={' + p.pages + '}');
    if (p.doi) lines.push('  doi={' + p.doi + '}');
    return '@' + kind + '{' + first + p.year + word + ',\n' + lines.join(',\n') + '\n}';
  }

  // ---------------------------------------------------------------- render
  function renderMeta() {
    const m = DATA.meta || {};
    if (m.title) document.title = m.title;
    const d = $('meta[name="description"]'); if (d && m.description) d.setAttribute('content', m.description);
    const p = DATA.profile;
    const ld = {
      '@context': 'https://schema.org', '@type': 'Person', name: p.name,
      jobTitle: (DATA.experience[0] || {}).role, email: primaryEmail(),
      worksFor: (DATA.experience[0] || {}).org ? { '@type': 'Organization', name: DATA.experience[0].org } : undefined,
      url: m.siteUrl,
      alumniOf: DATA.education.map((e) => ({ '@type': /university/i.test(e.institution) ? 'CollegeOrUniversity' : 'EducationalOrganization', name: e.institution })),
      sameAs: DATA.links.filter((l) => l.url).map((l) => l.url),
      address: { '@type': 'PostalAddress', addressLocality: p.location },
    };
    let s = document.getElementById('ld-person');
    if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld-person'; document.head.appendChild(s); }
    s.textContent = JSON.stringify(ld);
  }

  function renderNav() {
    const on = DATA.settings.sections || {};
    $('#navLinks').innerHTML = SECTIONS.filter(([id]) => on[id] !== false)
      .map(([id, label]) => '<a href="#' + id + '" data-sec="' + id + '">' + label + '</a>').join('');
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el && on[id] === false) el.hidden = true; });
    if (on.references === false) $('#refs').hidden = true;
    // Number the visible sections 01, 02, … so hiding/adding sections never needs renumbering
    let n = 0;
    SECTIONS.forEach(([id]) => {
      const el = document.getElementById(id);
      const idx = el && !el.hidden && el.querySelector('.sec-idx');
      if (idx) idx.textContent = String(++n).padStart(2, '0');
    });
  }

  // ------------------------------------------------------------ tools
  const TOOL_COLORS = { cyan: 'var(--accent)', violet: 'var(--violet)', amber: 'var(--accent-2)', lime: 'var(--accent-3)', pink: 'var(--pink)', blue: 'var(--blue, #4f8cff)', teal: 'var(--teal, #2dd4bf)', orange: 'var(--orange, #fb923c)', earth: 'var(--earth, #d6a066)', rose: 'var(--rose, #fb7185)' };
  const TOOL_ICONS = {
    band: '<path d="M3 15c2-3 4-6 7-4s4 4 7 1 3-5 4-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3 19c2-2 4-4 7-3s4 2 7 0 3-3 4-4M3 11c2-4 4-7 7-6s4 3 7 0 3-5 4-6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/>',
    extend: '<path d="M3 16c1.5-2 3-5 5-4s3 3 4 1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 13c2-3 3-6 5-4s2 3 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 2.5"/><path d="M12 4v16" stroke="currentColor" stroke-width="1" opacity=".5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    ml: '<path d="M5 6l7 6-7 6M12 12h7M19 5l0 0M19 19l0 0" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".55"/><circle cx="5" cy="6" r="2.2" fill="currentColor"/><circle cx="5" cy="18" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><circle cx="19" cy="6" r="2.2" fill="currentColor"/><circle cx="19" cy="18" r="2.2" fill="currentColor"/><path d="M12 12l7-6M12 12l7 6" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".55"/>',
    map: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.5" fill="currentColor"/>',
    wave: '<path d="M2 9c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3M2 16c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    depend: '<path d="M3 4c3 1 5 4 8 7s5 5 10 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 3v18" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M3 21h18" stroke="currentColor" stroke-width="1.2" opacity=".55"/>',
    gap: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.5 14l2.5-3.5 2 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 11.5l2 3.5 2.5-2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 13l4-1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="1.6 1.6" opacity=".7"/>',
    dsbc: '<rect x="2.5" y="5.5" width="8" height="8" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6.5 5.5v8M2.5 9.5h8" stroke="currentColor" stroke-width="1.2" opacity=".6"/><path d="M11.5 9.5h1.8m0 0-1.4-1.4m1.4 1.4-1.4 1.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><rect x="14.5" y="4.5" width="7" height="10" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16.8 4.5v10M19.2 4.5v10M14.5 7.8h7M14.5 11.2h7" stroke="currentColor" stroke-width=".9" opacity=".6"/><path d="M3 20c2-2.2 4-2.2 6 0s4 2.2 6 0 4-2.2 6 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    cn: '<path d="M7 2.5c-1.3 2-2 3.1-2 4a2 2 0 0 0 4 0c0-.9-.7-2-2-4zM15 4.5c-1 1.5-1.5 2.3-1.5 3a1.5 1.5 0 0 0 3 0c0-.7-.5-1.5-1.5-3z" fill="currentColor" opacity=".8"/><path d="M2.5 13h19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3 17h18M3 20.5h18" stroke="currentColor" stroke-width="1.3" opacity=".5"/><path d="M14 13l4.5-3.2M18.5 9.8l-.4 2.1M18.5 9.8l-2.1-.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    catchment: '<path d="M4.5 9.5C5 5.5 9 3 13 3.6c4.2.6 7 3.8 6.6 7.6-.3 3.4-2.8 4.4-4 6.6-1.1 2-3.2 3.6-5.6 3-3.4-.8-6.1-6.4-5.5-11.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9.5c1.6-2.2 5-2.6 7.2-.8M8.6 13.2c1.3-1.4 3.7-1.6 5.4-.3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/><path d="M12.5 5.5c-.6 3.4.4 6.6-.6 10.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    ffa: '<path d="M3 3v18h18" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/><path d="M5 18C9 15.5 13 11 20 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7" cy="16.3" r="1.3" fill="currentColor"/><circle cx="10.5" cy="14.6" r="1.3" fill="currentColor"/><circle cx="13" cy="11.2" r="1.3" fill="currentColor"/><circle cx="16.5" cy="8.6" r="1.3" fill="currentColor"/><path d="M15 20.5c1-.9 2-.9 3 0s2 .9 3 0" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>',
    idf: '<path d="M4 5c1 6 3 9 7 11s7 2.5 10 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 10c1.5 4 3.5 6.5 7 7.5s6 1.6 10 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><path d="M8 2.5c-1.2 1.8-1.8 2.9-1.8 3.7a1.8 1.8 0 0 0 3.6 0c0-.8-.6-1.9-1.8-3.7z" fill="currentColor"/>',
    profile: '<path d="M3 6 C 5 7, 7 16, 12 17 S 19 7, 21 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6 10 h 12" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 1.5" opacity=".7"/><circle cx="12" cy="17" r="1.5" fill="currentColor"/>',
  };
  // Small decorative preview drawn from a seeded pseudo-random series
  function toolArt(kind) {
    let s = 7;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const N = 48, W = 320, H = 150, pad = 12;
    const pts = Array.from({ length: N }, (_, i) => 0.5 + 0.28 * Math.sin(i / 5.5) + 0.12 * Math.sin(i / 1.7) + (rnd() - 0.5) * 0.08);
    const x = (i) => (pad + (i / (N - 1)) * (W - 2 * pad)).toFixed(1);
    const y = (v) => (H - pad - v * (H - 2 * pad)).toFixed(1);
    const line = (arr, from, to) => arr.slice(from, to).map((v, k) => (k ? 'L' : 'M') + x(from + k) + ' ' + y(v)).join(' ');
    let g = '';
    for (let i = 1; i < 4; i++) g += '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + (pad + i * (H - 2 * pad) / 4) + '" y2="' + (pad + i * (H - 2 * pad) / 4) + '" class="ta-grid"/>';
    if (kind === 'ml') {
      // observed series with a model prediction tracking it, plus a train/test divider
      const pred = pts.map((v, i) => v + Math.sin(i * 1.3) * 0.025 + (rnd() - 0.5) * 0.05);
      const cut = 30;
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        '<rect x="' + pad + '" y="' + pad + '" width="' + (x(cut) - pad) + '" height="' + (H - 2 * pad) + '" class="ta-train"/>' +
        '<text x="' + (pad + 6) + '" y="' + (pad + 12) + '" class="ta-lbl2">train</text><text x="' + (+x(cut) + 6) + '" y="' + (pad + 12) + '" class="ta-lbl2">test</text>' +
        '<path d="' + line(pts, 0, N) + '" class="ta-obs"/><path d="' + line(pred, 0, N) + '" class="ta-avg"/></svg>';
    }
    if (kind === 'depend') {
      // dependability curve: values ranked high to low with plotting position, and the target line at P
      const ranked = pts.slice().sort((a, b) => b - a), cut = Math.round(0.88 * (N - 1));
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        '<path d="' + line(ranked, 0, N) + '" class="ta-avg"/>' +
        '<line x1="' + x(cut) + '" x2="' + x(cut) + '" y1="' + pad + '" y2="' + (H - pad) + '" class="ta-div"/>' +
        '<circle cx="' + x(cut) + '" cy="' + y(ranked[cut]) + '" r="4" class="ta-dot"/>' +
        '<text x="' + (+x(cut) - 6) + '" y="' + (H - pad - 6) + '" text-anchor="end" class="ta-lbl">97% dependable</text></svg>';
    }
    if (kind === 'cn') {
      // SCS runoff curves Q(P) for three curve numbers: no runoff until P passes Ia = 0.2 S, then Q climbs towards P
      const Pmax = 250, X = (p) => (pad + (p / Pmax) * (W - 2 * pad)).toFixed(1), Y = (q) => (H - pad - (q / Pmax) * (H - 2 * pad)).toFixed(1);
      const curve = (cn) => { const S = 25400 / cn - 254, Ia = 0.2 * S;
        return Array.from({ length: 51 }, (_, i) => { const p = (i / 50) * Pmax, q = p > Ia ? (p - Ia) ** 2 / (p - Ia + S) : 0; return (i ? 'L' : 'M') + X(p) + ' ' + Y(q); }).join(' '); };
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        '<path d="M' + X(0) + ' ' + Y(0) + ' L ' + X(Pmax) + ' ' + Y(Pmax) + '" class="ta-div"/>' +
        [[60, 'ta-obs'], [75, 'ta-obs'], [90, 'ta-avg']].map(([cn, c]) => '<path d="' + curve(cn) + '" class="' + c + '"/>').join('') +
        '<text x="' + (pad + 6) + '" y="' + (pad + 12) + '" class="ta-lbl2">runoff Q vs rainfall P · CN 90, 75, 60</text></svg>';
    }
    if (kind === 'catchment') {
      // catchment outline over slope classes: shaded bands (steeper = deeper), contours and the main stream
      const cx = W / 2, cy = H / 2 + 4;
      const ring = (s, wob) => Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2, r = s * (1 + 0.18 * Math.sin(3 * a + 0.6) + 0.1 * Math.cos(5 * a) + wob * Math.sin(7 * a));
        return (i ? 'L' : 'M') + (cx + r * 1.75 * Math.cos(a)).toFixed(1) + ' ' + (cy + r * 0.92 * Math.sin(a)).toFixed(1);
      }).join(' ') + ' Z';
      const bands = [[56, 0.1], [42, 0.18], [30, 0.3], [17, 0.45]].map(([s, o]) => '<path d="' + ring(s, 0.04) + '" class="ta-slope" style="fill-opacity:' + o + '"/>').join('');
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g + bands +
        '<path d="' + ring(56, 0.04) + '" class="ta-avg" style="stroke-dasharray:none;animation:none"/>' +
        '<path d="M' + (cx + 6) + ' ' + (cy + 52) + ' C ' + (cx - 10) + ' ' + (cy + 24) + ' ' + (cx + 14) + ' ' + (cy + 4) + ' ' + (cx - 4) + ' ' + (cy - 22) + ' S ' + (cx + 10) + ' ' + (cy - 40) + ' ' + (cx - 2) + ' ' + (cy - 48) + '" class="ta-stream"/>' +
        '<text x="' + (pad + 6) + '" y="' + (pad + 12) + '" class="ta-lbl2">slope classes per catchment</text></svg>';
    }
    if (kind === 'ffa') {
      // flood frequency plot: ranked annual floods against return period (log axis), fitted curve and its band
      const n = 18, xs = Array.from({ length: n }, (_, i) => -Math.log(-Math.log((i + 1 - 0.44) / (n + 0.12)))); // Gringorten, Gumbel variate
      const X = (v) => (pad + ((v + 1.6) / 5.6) * (W - 2 * pad)).toFixed(1), Y = (q) => (H - pad - q * (H - 2 * pad)).toFixed(1);
      const fit = (v) => 0.14 + 0.13 * (v + 1.3), pts = xs.map((v, i) => fit(v) + (rnd() - 0.5) * 0.09 + (i === n - 1 ? 0.06 : 0));
      const vs = Array.from({ length: 24 }, (_, i) => -1.4 + (i * 5.3) / 23);
      const band = vs.map((v, i) => (i ? 'L' : 'M') + X(v) + ' ' + Y(fit(v) + 0.03 + 0.012 * (v + 1.4) ** 1.5)).join(' ') + ' ' +
        vs.slice().reverse().map((v) => 'L' + X(v) + ' ' + Y(Math.max(0.02, fit(v) - 0.03 - 0.009 * (v + 1.4) ** 1.5))).join(' ') + ' Z';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g + '<path d="' + band + '" class="ta-band"/>' +
        '<path d="' + vs.map((v, i) => (i ? 'L' : 'M') + X(v) + ' ' + Y(fit(v))).join(' ') + '" class="ta-avg"/>' +
        xs.map((v, i) => '<circle cx="' + X(v) + '" cy="' + Y(pts[i]) + '" r="2.6" class="ta-pt"/>').join('') +
        '<text x="' + (pad + 6) + '" y="' + (pad + 12) + '" class="ta-lbl2">annual floods vs return period</text></svg>';
    }
    if (kind === 'idf') {
      // IDF curves: intensity falling with duration, one curve per return period, rarer storms on top
      const curve = (a) => Array.from({ length: N }, (_, i) => a / Math.pow(1 + i / 4, 0.75));
      const cs = [0.95, 0.72, 0.52];
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        cs.map((a, k) => '<path d="' + line(curve(a), 0, N) + '" class="' + (k === 0 ? 'ta-avg' : 'ta-obs') + '"/>').join('') +
        '<text x="' + (W - pad - 4) + '" y="' + (pad + 12) + '" text-anchor="end" class="ta-lbl2">intensity vs duration</text>' +
        '<text x="' + (W - pad - 4) + '" y="' + (pad + 26) + '" text-anchor="end" class="ta-lbl2">T = 100, 10, 2 yr</text></svg>';
    }
    if (kind === 'gap') {
      // observed record with a missing stretch (shaded) and the filled values bridging it
      const a = 19, b = 31;
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        '<rect x="' + x(a) + '" y="' + pad + '" width="' + (x(b) - x(a)) + '" height="' + (H - 2 * pad) + '" class="ta-fill"/>' +
        '<path d="' + line(pts, 0, a + 1) + '" class="ta-real"/><path d="' + line(pts, b, N) + '" class="ta-real"/>' +
        '<path d="' + line(pts, a, b + 1) + '" class="ta-gen"/>' +
        '<text x="' + (+x(a) + 6) + '" y="' + (pad + 12) + '" class="ta-lbl">filled</text></svg>';
    }
    if (kind === 'dsbc') {
      // observed series, the climate model's biased run (too high, too smooth) and the corrected run on top of the observed
      const raw = pts.map((v, i) => 0.62 + 0.55 * (v - 0.5) + 0.04 * Math.sin(i / 3)), cor = pts.map((v, i) => v + 0.03 * Math.sin(i / 2.3));
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        '<path d="' + line(raw, 0, N) + '" class="ta-raw"/><path d="' + line(pts, 0, N) + '" class="ta-obs"/><path d="' + line(cor, 0, N) + '" class="ta-avg"/>' +
        '<text x="' + (pad + 6) + '" y="' + (pad + 12) + '" class="ta-lbl2">- - raw model</text>' +
        '<text x="' + (pad + 6) + '" y="' + (H - pad - 6) + '" class="ta-lbl2">corrected = observed</text></svg>';
    }
    if (kind === 'extend') {
      const cut = 18;
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        '<rect x="' + x(cut) + '" y="' + pad + '" width="' + (W - pad - x(cut)) + '" height="' + (H - 2 * pad) + '" class="ta-fill"/>' +
        '<line x1="' + x(cut) + '" x2="' + x(cut) + '" y1="' + pad + '" y2="' + (H - pad) + '" class="ta-div"/>' +
        '<path d="' + line(pts, 0, cut + 1) + '" class="ta-real"/><path d="' + line(pts, cut, N) + '" class="ta-gen"/>' +
        '<text x="' + (+x(cut) + 6) + '" y="' + (pad + 12) + '" class="ta-lbl">generated →</text></svg>';
    }
    if (kind === 'profile') {
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g +
        '<path d="M ' + (pad + 8) + ' ' + (pad + 20) + ' C ' + (pad + 50) + ' ' + (pad + 26) + ', ' + (W / 2 - 40) + ' ' + (H - pad - 12) + ', ' + (W / 2) + ' ' + (H - pad - 10) + ' S ' + (W - pad - 50) + ' ' + (pad + 30) + ', ' + (W - pad - 8) + ' ' + (pad + 22) + '" class="ta-avg" style="stroke-width:2.5"/>' +
        '<line x1="' + (pad + 38) + '" x2="' + (W - pad - 38) + '" y1="' + (H / 2 + 6) + '" y2="' + (H / 2 + 6) + '" class="ta-div" style="stroke-dasharray:4 3"/>' +
        '<circle cx="' + (W / 2) + '" cy="' + (H - pad - 10) + '" r="3.5" class="ta-dot"/>' +
        '<text x="' + (W / 2) + '" y="' + (H - pad + 8) + '" text-anchor="middle" class="ta-lbl2">thalweg bed</text>' +
        '<text x="' + (pad + 6) + '" y="' + (pad + 12) + '" class="ta-lbl2">river cross-section Y-Z profile</text></svg>';
    }
    const hi = pts.map((v) => Math.min(1, v + 0.1 + rnd() * 0.06)), lo = pts.map((v) => Math.max(0, v - 0.1 - rnd() * 0.06));
    const band = hi.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ') + ' ' + lo.map((v, i) => 'L' + x(N - 1 - i) + ' ' + y(lo[N - 1 - i])).join(' ') + ' Z';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g + '<path d="' + band + '" class="ta-band"/><path d="' + line(pts, 0, N) + '" class="ta-avg"/></svg>';
  }

  // Each tool's inputs and outputs, and the figures its deck shows: a flowchart, two explainer charts and two views from the tool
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
  // Each tool's deck: explainer figures (a flowchart and two charts with illustrative data), then two views from the tool itself
  const FIGS = {
    gap: [['g1', 'How GapLens works, step by step'], ['g2', 'Gaps found and filled, method by method'], ['g3', 'Which method holds up as gaps grow'], ['1', 'In the tool: gap lengths and the months they fall in'], ['5', 'In the tool: rating curve fitted to gaugings']],
    band: [['g1', 'How the Hydro-Series Toolkit works'], ['g2', 'A year of water levels: minimum, maximum and mean'], ['g3', 'How well each fill method recovers hidden days'], ['1', 'In the tool: daily band with the table beneath'], ['2', 'In the tool: a record with its holes filled']],
    ffa: [['g1', 'How OpenFFA works, step by step'], ['g2', 'Design floods on probability paper'], ['g3', 'L-moment ratio diagram: which family fits'], ['3', 'In the tool: frequency curve with every fit'], ['4', 'In the tool: non-stationary GEV return levels']],
    idf: [['g1', 'How Brishti IDF works, step by step'], ['g2', 'IDF curves from 5 minutes to 2 days'], ['g3', 'A design storm built from the curves'], ['3', 'In the tool: IDF equations compared by AICc'], ['5', 'In the tool: alternating-block hyetograph']],
    depend: [['g1', 'How the Dependability Analyzer works'], ['g2', 'Dependable maximum water level'], ['g3', '80% dependable low level, month by month'], ['1', 'In the tool: dependable maximum curve'], ['3', 'In the tool: minimum curve with its settings']],
    cn: [['g1', 'How the Composite CN Calculator works'], ['g2', 'Runoff from rainfall for different curve numbers'], ['g3', 'Composite CN per sub-catchment, AMC I to III'], ['2', 'In the tool: CN, runoff and volume per sub-catchment'], ['1', 'In the tool: the sheet pasted from Excel']],
    profile: [['g1', 'How River Profile Studio works'], ['g2', 'A surveyed cross-section'], ['g3', 'Thalweg along the reach'], ['1', 'In the tool: cross-section inspector'], ['2', 'In the tool: longitudinal profile with bank crests']],
    catchment: [['g1', 'How Ababahika works, step by step'], ['g2', 'Slope classes per catchment'], ['g3', 'Drainage area behind each sluice'], ['1', 'In the tool: Polder 35/1, embankment, sluices and DEM'], ['3', 'In the tool: khals traced as drainage lines inside the polder']],
    ml: [['g1', 'How Hydro ML Studio works, step by step'], ['g2', 'Observed against predicted discharge'], ['g3', 'What the model relies on'], ['2', 'In the tool: leaderboard of every model'], ['5', 'In the tool: feature importance']],
    dsbc: [['g1', 'How DSBC Studio works, step by step'], ['g2', 'Monsoon cycle before and after correction'], ['g3', 'Daily rainfall distribution after correction'], ['1', 'In the tool: calibration and test years'], ['3', 'In the tool: change in the climate signal, kept']],
  };
  const figSrc = (dir, f, big) => 'assets/shots/' + dir + '/' + f + (big ? '' : '-800') + (f[0] === 'g' ? '.png' : '.jpg');
  const toolSlug = (t) => ((t.url || '').match(/tools\/([^/]+)/) || [])[1] || '';
  // Open tool: the tool's page on the members-only tools site, which asks for Google sign-in and offers a request form
  function openHref(t) {
    const site = ((DATA.settings && DATA.settings.toolsSiteUrl) || '').trim();
    return site && toolSlug(t) ? safeUrl(site.replace(/\/?$/, '/') + 'tools/' + encodeURIComponent(toolSlug(t)) + '/') : '';
  }

  // MeawLearn: the page says "Coming soon" until the app's server confirms a version is open for download
  const APP_SERVER = 'https://meawlearn-access.meawlearn.workers.dev';
  async function initAppDownload() {
    const box = $('#appGet'); if (!box || !window.fetch) return;
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 10000);
    try {
      const res = await fetch(APP_SERVER + '/api/latest', { signal: stop.signal, cache: 'no-store' });
      const info = res.ok ? await res.json() : null;
      if (!info || info.ok !== true) return;
      const link = document.createElement('a');
      link.className = 'btn primary'; link.href = APP_SERVER + '/download'; link.textContent = 'Download MeawLearn';
      const version = String(info.label || '').trim().split(' ')[0], bytes = Number(info.bytes);
      const meta = document.createElement('p');
      meta.className = 'app-meta mono';
      meta.textContent = [version && 'Version ' + version, bytes > 0 && Math.round(bytes / 1024).toLocaleString('en') + ' KB'].filter(Boolean).join(' · ');
      box.replaceChildren(link, meta);
    } catch (e) { /* closed or unreachable: "Coming soon" stays */ } finally { clearTimeout(timer); }
  }

  function renderTools() {
    const tools = (DATA.tools || []).filter((t) => t.name);
    const box = $('#toolbox');
    if (!tools.length) { $('#tools').hidden = true; return; }
    const STATUS_T = { live: 'LIVE', beta: 'BETA', soon: 'SOON' };

    // Unique groups in order
    const groups = [];
    tools.forEach((t) => {
      if (t.group && !groups.includes(t.group)) groups.push(t.group);
    });

    let currentCat = 'all';
    let currentIdx = 0;

    box.innerHTML = '<div class="tb-top">' +
      '<div class="seg tb-filter" role="tablist" aria-label="Tool category filter">' +
        '<button role="tab" data-cat="all" aria-selected="true">All <em>' + tools.length + '</em></button>' +
        groups.map((g) => {
          const n = tools.filter((t) => t.group === g).length;
          const label = g === 'Data preparation' ? 'Data prep' : g;
          return '<button role="tab" data-cat="' + esc(g) + '" aria-selected="false">' + esc(label) + ' <em>' + n + '</em></button>';
        }).join('') +
      '</div>' +
      '<span class="tb-top-note mono">Sign in with Google to use · access by request</span>' +
    '</div>' +
    '<div class="tb-body">' +
      '<div class="tb-tabs" role="tablist" aria-label="Tools list"></div>' +
      '<div class="tb-panel" id="tbp" role="tabpanel"></div>' +
    '</div>';

    const tabsBox = $('.tb-tabs', box);
    const panel = $('#tbp', box);

    const renderTabs = (reveal) => {
      const visible = currentCat === 'all' ? tools : tools.filter((t) => t.group === currentCat);
      if (!visible.some((t) => tools.indexOf(t) === currentIdx)) {
        currentIdx = tools.indexOf(visible[0]);
      }
      let lastGrp = null;
      tabsBox.innerHTML = visible.map((t) => {
        const i = tools.indexOf(t);
        const showGrp = currentCat === 'all' && t.group && t.group !== lastGrp;
        if (showGrp) lastGrp = t.group;
        return (showGrp ? '<p class="tb-group pixel">' + esc(t.group) + '</p>' : '') +
          '<button class="tb-tab" role="tab" id="tbt-' + i + '" aria-controls="tbp" aria-selected="' + (i === currentIdx) + '" tabindex="' + (i === currentIdx ? 0 : -1) + '" data-i="' + i + '" style="--tc:' + (TOOL_COLORS[t.accent] || TOOL_COLORS.cyan) + '">' +
          '<span class="tb-ico">' + svg(TOOL_ICONS[t.icon] || TOOL_ICONS.chart, 20) + '</span>' +
          '<span class="tb-txt"><b>' + esc(t.name) + '</b><small>' + esc(t.tagline || '') + '</small></span></button>';
      }).join('') +
      (currentCat === 'all' ? '<div class="tb-more mono">+ more tools coming</div>' : '');

      const activeBtn = $('#tbt-' + currentIdx, tabsBox);
      if (activeBtn && reveal) tabsBox.scrollTop = Math.max(0, activeBtn.offsetTop - tabsBox.offsetTop);
    };

    const show = (i) => {
      currentIdx = i;
      const t = tools[i];
      $$('.tb-tab', box).forEach((b) => {
        const on = +b.dataset.i === i;
        b.setAttribute('aria-selected', on);
        b.tabIndex = on ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', 'tbt-' + i);
      panel.style.setProperty('--tc', TOOL_COLORS[t.accent] || TOOL_COLORS.cyan);
      const st = t.status || 'live';
      const ud = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t.updated || '');
      const upd = ud ? (+ud[3]) + ' ' + ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+ud[2] - 1] + ' ' + ud[1] : '';
      const io = TOOL_IO[t.icon] || { in: [], out: [] }, list = FIGS[t.icon] || [], dir = io.shot, open = st !== 'soon' && openHref(t);
      const li = (a) => a.map((x) => '<li>' + esc(x) + '</li>').join('');
      const deck = list.length && dir
        ? '<div class="deck">' +
          '<div class="dk-cards">' + list.map(([f, c], n) => {
            const eager = n < 3 || n >= list.length - 2;
            return '<figure class="dk-card" data-n="' + n + '"><img ' + (eager ? 'src' : 'data-src') + '="' + figSrc(dir, f) + '" ' + (eager ? 'srcset' : 'data-srcset') + '="' + figSrc(dir, f) + ' 800w, ' + figSrc(dir, f, 1) + ' 1600w" sizes="(min-width: 960px) 620px, 92vw" alt="' + esc(t.name + ': ' + c) + '" width="800" height="500" loading="lazy" decoding="async" draggable="false" /></figure>';
          }).join('') +
          '<button class="dk-open" data-open aria-label="Enlarge this figure"></button></div>' +
          '</div>' +
          '<div class="dk-bar"><div class="dk-nav">' + '<button class="dk-btn prev" data-step="-1" aria-label="Previous figure"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' + '<span class="dk-n mono" aria-hidden="true"></span>' + '<button class="dk-btn next" data-step="1" aria-label="Next figure"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' + '</div><p class="cap" aria-live="polite"></p>' +
          '<div class="dots" role="group" aria-label="Figures for ' + esc(t.name) + '">' + list.map(([, c], n) => '<button aria-pressed="' + (n === 0) + '" data-k="' + n + '" aria-label="Figure ' + (n + 1) + ' of ' + list.length + ': ' + esc(c) + '"></button>').join('') + '</div></div>'
        : '';
      panel.innerHTML = '<div class="tb-main"><div class="tb-info">' +
        '<p class="pixel tb-kicker">TOOL ' + String(i + 1).padStart(2, '0') + ' · <span class="tb-st ' + st + '">' + (STATUS_T[st] || st.toUpperCase()) + '</span>' +
          (upd ? ' · <time class="tb-upd" datetime="' + esc(t.updated) + '">UPDATED ' + esc(upd) + '</time>' : '') + '</p>' +
        '<h3>' + esc(t.name) + '</h3><p class="tb-tagline">' + esc(t.tagline || '') + '</p></div>' +
        deck + '</div><div class="tb-side">' +
        '<div class="tb-art">' + toolArt(t.icon) + '<span class="tb-art-cap mono">preview</span></div>' +
        (io.in.length ? '<p class="tb-flow"><span><b class="pixel">TAKES</b>' + esc(io.in[0]) + '</span><span class="to" aria-hidden="true"></span><span><b class="pixel">GIVES</b>' + esc(io.out[0]) + '</span></p>' : '') +
        '<details class="tb-details"><summary>What it does</summary><p class="tb-desc">' + esc(t.description || '') + '</p>' +
          (io.in.length ? '<div class="tb-io"><div><b class="pixel">TAKES</b><ul>' + li(io.in) + '</ul></div><div><b class="pixel">GIVES</b><ul>' + li(io.out) + '</ul></div></div>' : '') +
          ((t.features || []).length ? '<ul class="tb-feat">' + li(t.features) + '</ul>' : '') + '</details></div>' +
        '<div class="tb-foot"><div class="tags">' + (t.tags || []).map((g) => '<span class="tag">' + esc(g) + '</span>').join('') + '</div>' +
        '<div class="tb-actions">' + (open ? '<a class="btn primary tb-launch" href="' + esc(open) + '" target="_blank" rel="noopener">Open tool <span aria-hidden="true">↗</span><span class="sr"> ' + esc(t.name) + ' (sign in with Google; opens in a new tab)</span></a>'
          : '<span class="mini">Coming soon</span>') + '</div></div>';
      $$('.tb-art .ta-obs, .tb-art .ta-real, .tb-art .ta-stream', panel).forEach((p, k) => { p.setAttribute('pathLength', '1'); p.style.setProperty('--i', k); });
      $$('.tb-art .ta-pt, .tb-art .ta-dot', panel).forEach((p, k) => p.style.setProperty('--i', k));
      // the deck
      k = 0;
      $$('.dots button', panel).forEach((d) => d.addEventListener('click', () => view(+d.dataset.k)));
      $$('.dk-btn', panel).forEach((b) => b.addEventListener('click', () => view(k + +b.dataset.step)));
      // swipe or drag sideways to turn; a click beside the front figure turns towards that side
      const deckEl = $('.deck', panel); let x0 = null;
      if (deckEl) {
        deckEl.addEventListener('pointerdown', (e) => { x0 = e.clientX; deckEl._swiped = false; });
        deckEl.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { view(k + (dx < 0 ? 1 : -1)); deckEl._swiped = true; } });
        deckEl.addEventListener('pointercancel', () => { x0 = null; });
        deckEl.addEventListener('click', (e) => {
          if (deckEl._swiped || e.target.closest('[data-open]')) return;
          const r = $('.dk-cards', deckEl).getBoundingClientRect();
          view(k + (e.clientX < r.left + r.width / 2 ? -1 : 1));
        });
      }
      view(0, true);
    };

    // fan the deck around figure n: it sits in front, the next two wait on the right and the previous two on the left
    let k = 0;
    const figs = () => FIGS[tools[currentIdx].icon] || [];
    function view(n, quiet) {
      const cards = $$('.dk-card', panel), m = cards.length; if (!m) return;
      k = (n + m) % m;
      cards.forEach((c, j) => {
        let d = (j - k + m) % m; if (d > m / 2) d -= m;
        c.dataset.pos = d === 0 ? '0' : Math.abs(d) <= 2 ? (d > 0 ? 'r' : 'l') + Math.abs(d) : 'far';
        const img = $('img', c);
        if (Math.abs(d) <= 2 && img.dataset.src) { img.srcset = img.dataset.srcset; img.src = img.dataset.src; delete img.dataset.src; }
        c.setAttribute('aria-hidden', String(d !== 0));
      });
      $$('.dots button', panel).forEach((d, j) => d.setAttribute('aria-pressed', String(j === k)));
      const cp = $('.cap', panel); cp.textContent = figs()[k][1];
      if (!quiet) { cp.classList.remove('swap'); void cp.offsetWidth; cp.classList.add('swap'); }
      $('.dk-n', panel).textContent = (k + 1) + ' / ' + m;
    }
    panel.addEventListener('keydown', (e) => {
      if (!e.target.closest('.deck, .dk-nav')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); view(k + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); view(k - 1); }
    });
    panel.addEventListener('click', (e) => {
      const o = e.target.closest('[data-open]'); if (!o) return;
      const d = o.closest('.deck'); if (d && d._swiped) { d._swiped = false; return; }
      openShot(tools[currentIdx], k, o);
    });
    box.addEventListener('click', (e) => {
      const catBtn = e.target.closest('.tb-filter button');
      if (catBtn) {
        currentCat = catBtn.dataset.cat;
        $$('.tb-filter button', box).forEach((b) => b.setAttribute('aria-selected', b === catBtn));
        renderTabs(true);
        show(currentIdx);
        return;
      }
      const b = e.target.closest('.tb-tab');
      if (b) show(+b.dataset.i);
    });

    box.addEventListener('keydown', (e) => {
      const b = e.target.closest('.tb-tab'); if (!b) return;
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return;
      e.preventDefault();
      const visibleTabs = $$('.tb-tab', box);
      const cur = visibleTabs.indexOf(b);
      if (cur === -1) return;
      const n = (cur + k + visibleTabs.length) % visibleTabs.length;
      const target = visibleTabs[n];
      if (target) {
        show(+target.dataset.i);
        target.focus();
      }
    });

    renderTabs();
    show(0);
  }

  // full-size figure viewer, opened from the front card of a deck
  let shotFrom = null, shotTool = null, shotK = 0;
  function openShot(t, n, from) {
    shotFrom = from; shotTool = t; $('#shotTitle').textContent = t.name;
    paintShot(n);
    $('#shotView').hidden = false; document.body.style.overflow = 'hidden'; $('#shotView [data-close]').focus();
  }
  function paintShot(n) {
    const list = FIGS[shotTool.icon], dir = TOOL_IO[shotTool.icon].shot;
    shotK = (n + list.length) % list.length;
    $('#shotImg').src = figSrc(dir, list[shotK][0], 1); $('#shotImg').alt = shotTool.name + ': ' + list[shotK][1];
    $('#shotCap').textContent = list[shotK][1] + ' (' + (shotK + 1) + ' of ' + list.length + ')';
  }
  function closeShot() { $('#shotView').hidden = true; document.body.style.overflow = ''; if (shotFrom) shotFrom.focus(); }
  function initShot() {
    const ov = $('#shotView'); if (!ov) return;
    ov.addEventListener('click', (e) => {
      if (e.target === ov || e.target.closest('[data-close]')) { closeShot(); return; }
      const b = e.target.closest('[data-step]'); if (b) paintShot(shotK + +b.dataset.step);
    });
    document.addEventListener('keydown', (e) => {
      if (ov.hidden) return;
      if (e.key === 'Escape') closeShot();
      if (e.key === 'ArrowRight') paintShot(shotK + 1);
      if (e.key === 'ArrowLeft') paintShot(shotK - 1);
    });
  }

  function renderHero() {
    const p = DATA.profile;
    // full name, plus a shorter "Mahfujur R. Joy" form that phones show instead of a cut-off name
    const nw = p.name.split(' '), short = nw.length > 2 ? nw[0] + ' ' + nw.slice(1, -1).map((w) => w[0] + '.').join(' ') + ' ' + nw[nw.length - 1] : p.name;
    $('#navName').innerHTML = '<span class="nm-full">' + esc(p.name) + '</span><span class="nm-short">' + esc(short) + '</span>';
    $('#heroStatus').textContent = p.status;
    $('#heroLocation').textContent = (p.location || '').toUpperCase();
    $('#heroBio').innerHTML = md(p.bio);
    $('#heroQuest').textContent = p.currentQuest || '';
    $('#footName').textContent = p.name;
    const nameEl = $('#heroName');
    nameEl.setAttribute('aria-label', p.name);
    const words = p.name.split(' ');
    // the page already carries the name, so it shows before the data arrives; rebuild only if it changed
    if ($$('.w', nameEl).map((n) => n.textContent).join(' ') !== words.join(' ')) nameEl.innerHTML =words.map((w, i) => '<span class="w' + (i === words.length - 1 ? ' accent' : '') + '" aria-hidden="true">' + esc(w) + '</span>').join(' ');
    scramble($$('.w', nameEl));

    const links = DATA.links.filter((l) => l.url);
    const mail = { label: 'Email', url: 'mailto:' + primaryEmail(), icon: 'mail' };
    $('#socials').innerHTML = [mail].concat(links).map((l) =>
      '<a class="social" href="' + esc(safeUrl(l.url)) + '" ' + (l.icon === 'mail' ? '' : 'target="_blank" rel="noopener"') + ' title="' + esc(l.label) + '">' +
      svg(ICONS[l.icon] || ICONS.link, 16) + '<span>' + esc(l.label) + '</span></a>').join('');

    typeRoles(p.roles || []);
  }

  function renderStats() {
    const pubs = DATA.publications;
    const journals = pubs.filter((p) => p.type === 'journal').length;
    const starts = DATA.experience.map((e) => e.start).filter(Boolean).sort();
    let years = 0;
    if (starts[0]) {
      const [y, m] = starts[0].split('-').map(Number);
      const now = new Date();
      years = Math.max(1, Math.round(((now.getFullYear() - y) * 12 + now.getMonth() + 1 - m) / 12));
    }
    // Summary blocks under the hero: one number per section, each a link to it (years is a plain tile).
    // A block whose section is switched off in the admin panel, or whose count is 0, is left out.
    const shown = (id) => { const el = document.getElementById(id); return el && !el.closest('section')?.hidden; };
    const stats = [
      [years, 'Years in research', null],
      [DATA.experience.length, 'Roles', 'experience'],
      [DATA.education.filter((e) => !/certificate/i.test(e.degree || '')).length, 'Degrees', 'education'],
      [DATA.skills.reduce((s, g) => s + (g.items || []).length, 0), 'Skills', 'skills'],
      [DATA.certifications.length, 'Certifications', 'achievements'],
      [(DATA.tools || []).filter((t) => t.name && t.status !== 'soon').length, 'Tools built', 'tools'],
      [pubs.length, 'Publications', 'research'],
      [journals, 'Journal articles', 'research'],
      [(DATA.studyAreas || []).length, 'Study areas', 'map'],
      [(DATA.leadership || []).length, 'Leadership roles', 'leadership'],
    ].filter(([n, , id]) => n && (!id || shown(id)));
    $('#stats').innerHTML = stats.map(([n, l, id]) => {
      const inner = '<b data-count="' + n + '">' + n + '</b><span>' + esc(l) + '</span>';
      return id ? '<a class="stat" href="#' + id + '" title="Go to ' + esc(l.toLowerCase()) + '">' + inner + '<i class="stat-go" aria-hidden="true">→</i></a>'
        : '<div class="stat">' + inner + '</div>';
    }).join('');
    $('#sceneMode').textContent = 'CLASS: HYDRO · ' + pubs.length + ' PAPERS';
  }

  // a small moving scene for each focus area: flowing water, an orbiting satellite, rain over a trend line, a neural network
  const FOCUS_ART = {
    wave: () => { let d = 'M0 52'; for (let x = 0; x <= 480; x += 10) d += ' L' + x + ' ' + (52 + 14 * Math.sin(x / 40 * Math.PI)).toFixed(1); let d2 = 'M0 66'; for (let x = 0; x <= 480; x += 10) d2 += ' L' + x + ' ' + (66 + 8 * Math.sin(x / 40 * Math.PI + 1.2)).toFixed(1);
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
    $('#focusGrid').innerHTML = (DATA.focusAreas || []).map((f, i) =>
      '<article class="card focus reveal" style="--d:' + i * 70 + 'ms">' +
      '<svg class="focus-art" viewBox="0 0 400 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (FOCUS_ART[f.icon] || FOCUS_ART.chip)() + '</svg>' +
      '<div class="focus-icon">' + svg('<path fill="currentColor" d="' + (FOCUS_ICONS[f.icon] || FOCUS_ICONS.chip) + '"/>', 28) + '</div>' +
      '<h3>' + esc(f.title) + '</h3><p>' + esc(f.text) + '</p></article>').join('');
    // the scenes move while pointed at; touch screens can't hover, so each plays once as it scrolls into view
    if (!reduced && 'IntersectionObserver' in window && matchMedia('(hover: none)').matches) {
      const io = new IntersectionObserver((es) => es.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.classList.add('play');
        setTimeout(() => en.target.classList.remove('play'), 6000);
      }), { threshold: 0.6 });
      $$('.focus', $('#focusGrid')).forEach((c) => io.observe(c));
    }
  }

  function renderExperience() {
    const nRoles = DATA.experience.length;
    $('#expNote').textContent = nRoles + (nRoles === 1 ? ' role' : ' roles') + ' across research, consulting and engineering design. Newest first.';
    $('#timeline').innerHTML = DATA.experience.map((e, i) => {
      const current = !e.end;
      return '<li class="tl-item reveal' + (current ? ' current' : '') + '">' +
        '<span class="tl-node" aria-hidden="true"></span>' +
        '<article class="card exp">' +
        '<button class="exp-head" aria-expanded="' + (i === 0) + '">' +
        '<div class="exp-title"><h3>' + esc(e.role) + '</h3>' + (current ? '<span class="badge live">ACTIVE QUEST</span>' : '') +
        '<p class="org">' + esc(e.org) + '</p></div>' +
        '<div class="exp-when mono"><span>' + monthLabel(e.start) + ' — ' + monthLabel(e.end) + '</span><small>' + esc([duration(e.start, e.end), e.mode, e.location].filter(Boolean).join(' · ')) + '</small></div>' +
        '<span class="chev" aria-hidden="true">▾</span></button>' +
        '<div class="exp-body"' + (i === 0 ? '' : ' hidden') + '>' +
        (e.orgNote ? '<p class="muted small">' + esc(e.orgNote) + '</p>' : '') +
        (e.project ? '<div class="project"><span class="pixel">PROJECT</span><p>' + esc(e.project) + '</p></div>' : '') +
        (e.people ? '<p class="muted small mono">' + esc(e.people) + '</p>' : '') +
        '<ul class="bullets">' + (e.bullets || []).map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' +
        ((e.tools || []).length ? '<div class="tags">' + e.tools.map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' : '') +
        '</div></article></li>';
    }).join('');
    $$('.exp-head').forEach((btn) => btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      body.hidden = open;
    }));
  }

  function renderPubTabs() {
    const pubs = DATA.publications;
    const types = [['all', 'All', pubs.length], ['journal', 'Journal', pubs.filter((p) => p.type === 'journal').length],
      ['conference', 'Conference', pubs.filter((p) => p.type === 'conference').length]];
    $('#pubTypes').innerHTML = types.map(([k, l, n]) =>
      '<button role="tab" data-type="' + k + '" aria-selected="' + (state.pubType === k) + '">' + l + ' <em>' + n + '</em></button>').join('');
    $$('#pubTypes button').forEach((b) => b.addEventListener('click', () => {
      state.pubType = b.dataset.type; renderPubTabs(); renderPubs();
    }));
    const pub = pubs.filter((p) => p.status === 'published').length;
    $('#pubNote').textContent = pub + (pub === 1 ? ' published paper' : ' published papers') + (pubs.length > pub ? ' · ' + (pubs.length - pub) + ' accepted / in pipeline' : '');
    const chart = $('#pubChart');
    if (chart && !chart.firstChild) {
      const byYear = {};
      pubs.forEach((p) => { byYear[p.year] = (byYear[p.year] || 0) + 1; });
      const years = Object.keys(byYear).sort(), top = Math.max.apply(null, years.map((y) => byYear[y]));
      chart.setAttribute('aria-label', 'Papers per year: ' + years.map((y) => y + ': ' + byYear[y]).join(', '));
      chart.innerHTML = years.map((y, i) => '<span class="pc-col" aria-hidden="true"><b>' + byYear[y] + '</b><i style="--h:' + Math.max(8, Math.round(byYear[y] / top * 100)) + '%;--i:' + i + '"></i><em>' + esc(y) + '</em></span>').join('');
      onView(chart, () => chart.classList.add('in'), 0.6);
    }
  }

  function renderPubs() {
    const q = state.query.toLowerCase();
    const list = DATA.publications
      .map((p, i) => Object.assign({ _i: i }, p))
      .filter((p) => state.pubType === 'all' || p.type === state.pubType)
      .filter((p) => !q || [p.title, p.venue, p.authors.join(' '), (p.tags || []).join(' '), p.year].join(' ').toLowerCase().includes(q))
      .sort((a, b) => (b.year - a.year) || (b.featured - a.featured) || (a._i - b._i));
    const el = $('#pubList');
    if (!list.length) { el.innerHTML = '<p class="empty mono">No results. Try “CMIP6”, “flood” or “Nury”.</p>'; return; }
    let lastYear = null;
    el.innerHTML = list.map((p) => {
      const st = STATUS[p.status] || [p.status, 'pre'];
      const link = p.doi ? 'https://doi.org/' + p.doi : p.url;
      const head = p.year !== lastYear ? '<h3 class="year-head pixel"><span>' + esc(p.year) + '</span><i></i><small class="mono">' +
        (() => { const n = list.filter((q) => q.year === p.year).length; return n + (n === 1 ? ' paper' : ' papers'); })() + '</small></h3>' : '';
      lastYear = p.year;
      return head + '<article class="card pub reveal in">' +
        '<div class="pub-meta mono"><span class="year">' + esc(p.year) + '</span>' +
        '<span class="badge ' + st[1] + '">' + esc(st[0]) + '</span>' +
        '<span class="badge type">' + (p.type === 'journal' ? 'Journal' : 'Conference') + '</span>' +
        (p.featured ? '<span class="badge star" title="Featured">★ Featured</span>' : '') + '</div>' +
        '<h3>' + (link ? '<a href="' + esc(safeUrl(link)) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a>' : esc(p.title)) + '</h3>' +
        '<p class="authors">' + p.authors.map(highlightSelf).join(', ') + '</p>' +
        '<p class="venue mono">' + esc(p.venue) + (p.volume ? ', Vol. ' + esc(p.volume) : '') + (p.issue ? '(' + esc(p.issue) + ')' : '') + (p.pages ? ', ' + esc(p.pages) : '') + '</p>' +
        '<div class="pub-foot"><div class="tags">' + (p.tags || []).map((t) => '<button class="tag" data-tag="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
        '<div class="pub-actions">' + (link ? '<a class="mini" href="' + esc(safeUrl(link)) + '" target="_blank" rel="noopener">' + (p.doi ? 'DOI' : /researchgate\.net/.test(link) ? 'ResearchGate' : 'Link') + ' ↗</a>' : '') +
        '<button class="mini" data-cite="' + p._i + '">Cite</button></div></div></article>';
    }).join('');
  }

  // Skill areas as aligned rows in one panel: icon, name and count on the left, the skills as pills on the right.
  // The icon is picked from the area's name; each row takes the next accent colour.
  const SKILL_ICONS = [
    [/gis|remote|spatial|mapping/i, () => TOOL_ICONS.map],
    [/climate|statist|drought/i, () => TOOL_ICONS.chart], // before "hydro": "Climate & Hydro-Statistics"
    [/hydro|river|flood|model/i, () => TOOL_ICONS.wave],
    [/machine|learning|coding|program|data/i, () => TOOL_ICONS.ml],
    [/engineer|design|cad|struct/i, () => '<path d="M3 17L17 3l4 4L7 21z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 12.5l2 2M10.5 9.5l2 2M13.5 6.5l2 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'],
  ];
  const SKILL_COLORS = ['var(--accent)', 'var(--violet)', 'var(--accent-2)', 'var(--accent-3)', 'var(--pink)'];
  function renderSkills() {
    const icon = (name) => (SKILL_ICONS.find(([re]) => re.test(name)) || [, () => TOOL_ICONS.chart])[1]();
    $('#inventory').innerHTML = '<div class="card skills-panel reveal">' + DATA.skills.map((g, i) => {
      const items = g.items || [];
      return '<div class="sk-row" style="--c:' + SKILL_COLORS[i % SKILL_COLORS.length] + '">' +
        '<div class="sk-head"><span class="sk-ico">' + svg(icon(g.group), 20) + '</span>' +
        '<div><h3>' + esc(g.group) + '</h3><small>' + items.length + ' skill' + (items.length === 1 ? '' : 's') + '</small></div></div>' +
        '<ul class="sk-items">' + items.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul></div>';
    }).join('') + '</div>';
    $('#certCount').textContent = DATA.certifications.length + ' / ' + DATA.certifications.length;
    $('#achievements').innerHTML = DATA.certifications.map((c, i) =>
      '<article class="card ach reveal" style="--d:' + (i % 4) * 50 + 'ms">' +
      '<div class="trophy" aria-hidden="true">' + svg('<path fill="currentColor" d="M6 2h12v2h3v5h-2v2h-2v2h-2v2h-2v3h4v4H7v-4h4v-3H9v-2H7v-2H5V9H3V4h3zm0 4H5v3h1zm12 0v3h1V6z"/>', 22) + '</div>' +
      '<div><p class="mono small issuer">' + esc(c.issuer) + ' · ' + esc(c.date) + '</p><h4>' + esc(c.title) + '</h4>' +
      (c.credentialId ? '<button class="cred mono" data-copytext="' + esc(c.credentialId) + '" title="Copy credential ID">ID ' + esc(c.credentialId) + '</button>' : '') +
      (c.url ? ' <a class="mini" href="' + esc(safeUrl(c.url)) + '" target="_blank" rel="noopener">Verify ↗</a>' : '') +
      '</div></article>').join('');
  }

  function renderEducation() {
    $('#eduGrid').innerHTML = DATA.education.map((e, i) =>
      '<article class="card edu reveal' + (e.status === 'ongoing' ? ' current' : '') + '" style="--d:' + i * 60 + 'ms">' +
      '<div class="edu-top mono"><span>' + esc(e.period) + '</span><span class="badge ' + (e.status === 'ongoing' ? 'live' : 'ok') + '">' + (e.status === 'ongoing' ? 'IN PROGRESS' : 'COMPLETED') + '</span></div>' +
      '<h3>' + esc(e.degree) + '</h3><p class="org">' + esc(e.institution) + (e.location ? ' · ' + esc(e.location) : '') + '</p>' +
      (e.note ? '<p class="muted small">' + esc(e.note) + '</p>' : '') +
      (e.grade ? '<p class="mono small grade">' + esc(e.grade) + '</p>' : '') + '</article>').join('');
  }

  function renderLeadership() {
    $('#guilds').innerHTML = DATA.leadership.map((l) =>
      '<li class="reveal"><div><b>' + esc(l.role) + '</b><span class="muted">' + esc(l.org) + (l.location ? ' · ' + esc(l.location) : '') + '</span></div><span class="mono small">' + esc(l.period) + '</span></li>').join('');
    $('#refs').innerHTML = '<p class="pixel sec-kicker">REFERENCES</p>' + DATA.references.map((r) =>
      '<article class="card ref reveal"><h3>' + esc(r.name) + '</h3><p class="small">' + esc(r.title) + '</p><p class="muted small">' + esc(r.org) + '</p>' +
      '</article>').join('') + (DATA.references.length ? '<p class="muted small ref-note">Contact details available on request.</p>' : '');
  }

  function renderContact() {
    const p = DATA.profile;
    $('#contactAvail').textContent = p.availability || '';
    $('#mailBtn').href = 'mailto:' + primaryEmail();
    const rows = [
      ['whoami', p.name + ' — ' + ((DATA.experience[0] || {}).role || '')],
      ['email --work', p.workEmail], ['email --personal', p.personalEmail],
      DATA.settings.showPhone && p.phone ? ['phone', p.phone] : null,
      ['location', p.office || p.location],
    ].filter((r) => r && r[1]);
    $('#termBody').innerHTML = rows.map(([k, v]) => {
      const isMail = /@/.test(v) && !/\s/.test(v);
      const val = isMail ? '<a href="mailto:' + esc(v) + '">' + esc(v) + '</a>' : (k === 'phone' ? '<a href="tel:' + esc(v.replace(/[^+\d]/g, '')) + '">' + esc(v) + '</a>' : esc(v));
      return '<p><span class="prompt">$</span> ' + esc(k) + '</p><p class="out">' + val + '</p>';
    }).join('');
  }

  function renderMarquee() {
    const items = DATA.skills.flatMap((g) => g.items).concat((DATA.focusAreas || []).map((f) => f.title));
    const row = items.map((s) => '<span>' + esc(s) + '</span><i>✦</i>').join('');
    $('#marquee').innerHTML = row + row; // duplicated for a seamless loop
  }

  // Horizontal career chart: one bar per role, from the first start month to today
  function renderGantt() {
    const ym = (s) => { const [y, m] = s.split('-').map(Number); return y * 12 + (m - 1); };
    const now = new Date(), nowM = now.getFullYear() * 12 + now.getMonth();
    const rows = DATA.experience.filter((e) => e.start).map((e) => ({ e, a: ym(e.start), b: e.end ? ym(e.end) + 1 : nowM + 1 }));
    if (!rows.length) { $('#gantt').closest('.gantt-card').hidden = true; return; }
    const min = Math.min.apply(null, rows.map((r) => r.a)) - 1, max = nowM + 2, span = max - min;
    const pct = (m) => ((m - min) / span * 100).toFixed(2) + '%';
    let ticks = '';
    for (let m = min; m <= max; m++) {
      // a year label next to the "now" marker would print over it, so that one keeps its line but drops the number
      if (m % 12 === 0) ticks += '<span class="g-tick year" style="left:' + pct(m) + '">' + (Math.abs(m - nowM - 0.5) < span * 0.06 ? '' : '<b>' + (m / 12) + '</b>') + '</span>';
      else if (m % 3 === 0) ticks += '<span class="g-tick" style="left:' + pct(m) + '"></span>';
    }
    ticks += '<span class="g-now" style="left:' + pct(nowM + 0.5) + '"><b>now</b></span>';
    $('#gantt').innerHTML = '<div class="g-axis">' + ticks + '</div>' + rows.slice().reverse().map((r, i) =>
      '<div class="g-row"><span class="g-label">' + esc(r.e.role) + '<small>' + esc(r.e.org.split(/[,(—]/)[0].trim()) + '</small></span>' +
      '<div class="g-track">' + ticks.replace(/<b>.*?<\/b>/g, '') +
      '<span class="g-bar' + (r.e.end ? '' : ' live') + '" style="left:' + pct(r.a) + ';width:calc(' + pct(r.b) + ' - ' + pct(r.a) + ');--d:' + i * 90 + 'ms" title="' +
      esc(monthLabel(r.e.start) + ' — ' + monthLabel(r.e.end) + ' · ' + duration(r.e.start, r.e.end)) + '"><em>' + esc(duration(r.e.start, r.e.end)) + '</em></span></div></div>').join('');
    $('#ganttLegend').innerHTML = '<span><i class="lg-live"></i>current</span><span><i class="lg-past"></i>completed</span>';
  }

  // Bangladesh outline (BBS/OCHA admin-0) and river centre lines traced from the BWDB major-river layer
  const BD_PATH = 'M72.4 23.3 L72.8 27.8 L73.6 29.4 L74.6 30.2 L75.1 30.1 L75.3 29.4 L76.9 29.8 L77.3 32.0 L78.4 31.6 L79.3 32.1 L79.2 32.7 L79.7 34.2 L81.7 33.9 L81.4 34.5 L81.9 34.7 L81.9 35.8 L84.0 36.4 L84.2 34.9 L86.0 34.9 L86.1 37.5 L87.8 37.8 L87.9 38.4 L87.5 38.6 L88.5 38.8 L89.0 39.5 L90.2 39.0 L90.3 39.9 L89.2 40.2 L90.4 40.3 L90.3 40.9 L91.3 40.8 L89.9 41.4 L90.9 42.7 L90.8 43.9 L91.4 44.2 L91.4 44.8 L92.0 44.0 L93.4 43.6 L93.3 43.3 L94.4 43.3 L95.2 44.7 L95.1 47.1 L97.4 46.4 L99.0 47.5 L98.4 48.9 L98.6 50.4 L99.6 50.8 L99.5 51.5 L100.3 51.6 L100.5 52.2 L101.1 51.9 L102.8 52.0 L102.9 51.4 L102.5 51.5 L101.8 50.6 L101.8 49.2 L103.2 48.1 L106.0 48.4 L107.8 51.4 L108.5 51.6 L110.4 51.1 L112.2 51.4 L112.5 50.9 L112.6 51.3 L113.3 51.4 L113.4 51.0 L114.3 51.4 L114.3 50.4 L115.1 50.5 L115.0 49.4 L114.5 48.9 L115.0 48.7 L114.8 47.7 L114.0 47.5 L113.9 49.0 L113.5 48.8 L113.5 48.2 L112.3 48.1 L112.7 46.7 L111.9 47.2 L112.1 48.0 L111.4 46.9 L110.9 47.9 L110.7 47.2 L109.9 47.2 L109.9 46.0 L110.7 46.3 L110.3 45.7 L111.0 45.1 L109.9 44.8 L109.9 43.6 L109.5 43.9 L108.4 43.5 L108.4 44.6 L108.0 45.1 L107.7 44.4 L108.2 44.1 L107.4 44.1 L108.2 43.1 L107.8 42.5 L107.4 43.2 L106.1 42.5 L105.6 43.0 L105.7 42.5 L105.1 42.5 L105.1 42.0 L105.8 41.7 L104.9 41.5 L105.4 41.1 L105.5 40.0 L104.7 39.4 L106.1 39.6 L106.4 39.0 L105.8 38.4 L106.5 38.2 L106.1 37.7 L107.3 38.2 L107.2 37.8 L107.8 37.6 L107.4 36.6 L108.7 36.3 L108.2 35.8 L109.8 36.7 L109.7 38.3 L110.5 39.2 L110.9 39.1 L110.5 38.4 L111.1 38.4 L111.4 39.1 L112.4 39.0 L112.2 39.7 L112.9 39.5 L113.2 40.3 L113.6 40.0 L114.7 40.3 L115.1 39.9 L115.8 40.6 L116.7 40.2 L116.3 40.7 L117.2 40.7 L116.7 42.4 L116.2 42.7 L117.4 42.9 L117.1 43.4 L117.6 44.5 L116.4 45.6 L117.0 45.7 L117.3 45.1 L118.4 45.9 L119.9 45.6 L119.5 46.3 L119.9 46.6 L119.1 46.8 L119.7 47.3 L118.9 48.1 L117.9 46.0 L117.5 46.9 L118.0 47.2 L118.0 47.8 L117.5 48.7 L117.9 48.6 L117.9 49.1 L119.2 49.8 L118.9 50.7 L120.0 51.0 L119.5 51.3 L120.1 51.7 L120.3 53.3 L120.8 53.8 L119.8 55.7 L120.2 56.6 L121.3 57.1 L120.7 57.4 L121.1 58.8 L123.6 59.9 L124.2 59.6 L126.0 59.8 L126.0 60.5 L127.5 61.5 L127.6 62.2 L128.5 62.1 L127.7 64.1 L128.8 64.4 L129.4 64.0 L129.1 65.2 L130.5 65.5 L130.7 65.1 L132.4 66.2 L133.9 68.0 L136.9 68.2 L136.7 67.1 L137.8 66.5 L137.8 65.8 L138.9 65.4 L139.6 66.5 L139.1 67.8 L142.6 69.0 L142.1 70.1 L143.3 68.3 L144.4 68.7 L145.2 68.2 L147.1 68.8 L146.2 69.6 L146.7 70.0 L146.6 71.0 L147.7 71.3 L148.3 70.3 L148.4 71.1 L149.0 71.1 L148.9 70.2 L149.5 70.6 L149.6 70.3 L149.0 67.0 L149.4 67.0 L149.6 66.0 L150.3 66.1 L149.9 65.6 L151.2 65.0 L150.8 64.2 L151.6 64.5 L151.7 65.0 L152.4 64.3 L153.8 64.2 L152.7 63.1 L153.0 62.3 L152.4 61.1 L152.0 61.0 L151.8 61.6 L151.3 61.4 L151.6 62.0 L151.1 61.9 L151.0 62.5 L150.1 61.5 L150.5 61.4 L150.3 60.7 L151.5 61.1 L152.4 60.3 L152.1 59.6 L151.7 60.2 L151.2 59.6 L150.8 60.4 L150.5 60.0 L151.0 59.8 L150.2 59.1 L150.4 57.8 L149.9 57.5 L150.4 57.2 L151.2 57.6 L151.7 56.7 L151.2 56.7 L151.5 56.2 L151.1 55.8 L152.0 55.9 L152.0 56.5 L152.9 55.9 L152.6 56.4 L153.7 57.0 L154.3 56.1 L154.1 55.8 L152.3 55.6 L152.5 54.7 L153.4 55.5 L153.8 55.1 L152.6 53.7 L152.7 52.4 L154.2 53.0 L155.2 53.0 L155.7 51.7 L156.4 52.8 L155.7 52.7 L155.7 53.4 L156.0 53.8 L156.5 53.5 L156.1 53.9 L155.5 53.7 L155.3 54.4 L156.1 54.6 L156.2 55.6 L157.2 56.3 L156.0 56.6 L155.8 57.0 L157.1 57.9 L158.0 56.7 L158.4 57.6 L160.3 57.5 L160.7 58.8 L161.5 59.4 L160.8 61.0 L162.7 61.3 L162.5 62.8 L163.3 62.4 L163.0 63.3 L163.5 63.3 L163.6 64.5 L162.7 64.7 L162.9 65.2 L162.0 66.1 L163.0 65.9 L163.1 66.3 L163.2 65.7 L163.8 65.9 L163.0 67.5 L164.2 65.6 L164.9 66.9 L165.0 69.0 L164.7 69.0 L165.0 69.7 L166.1 70.0 L165.7 68.5 L166.0 67.8 L167.0 69.5 L168.3 70.1 L168.5 70.6 L168.0 70.9 L166.2 71.1 L166.9 72.5 L165.6 72.0 L165.3 72.7 L166.5 73.1 L169.4 72.7 L168.8 74.3 L165.8 78.1 L166.0 80.3 L164.8 82.1 L165.4 82.5 L166.4 86.0 L165.5 88.1 L166.0 89.3 L167.0 89.5 L166.8 90.7 L168.4 93.1 L169.1 96.4 L168.0 101.5 L167.1 102.0 L167.6 103.6 L166.9 105.3 L167.1 107.2 L165.8 109.2 L165.0 113.4 L165.2 115.7 L166.4 118.1 L165.9 119.6 L168.7 120.2 L170.8 118.6 L172.8 119.3 L173.2 118.9 L173.5 119.7 L174.7 118.9 L175.5 119.5 L175.8 120.6 L177.3 120.6 L179.3 122.0 L180.6 122.0 L181.8 123.2 L184.6 124.7 L188.3 124.8 L191.9 126.4 L192.6 126.1 L197.3 127.2 L198.6 126.9 L201.3 129.1 L203.6 129.3 L206.0 130.4 L209.8 128.4 L210.5 128.6 L210.4 128.2 L219.2 128.2 L219.1 127.6 L219.6 127.8 L219.9 127.3 L219.6 126.8 L220.3 127.5 L220.6 126.6 L220.8 128.9 L221.4 128.1 L222.1 128.2 L221.9 129.0 L222.9 129.5 L223.7 128.7 L225.1 129.7 L225.8 129.3 L225.3 128.8 L226.9 128.7 L227.2 128.0 L228.3 127.4 L228.6 127.9 L229.2 127.7 L230.1 128.9 L233.4 129.4 L235.1 128.7 L238.0 129.0 L244.1 127.3 L247.4 127.0 L247.6 126.5 L251.5 126.8 L255.8 126.3 L259.3 126.8 L260.4 126.0 L262.1 127.0 L261.7 127.4 L262.1 127.6 L263.8 127.6 L266.1 128.4 L266.8 128.0 L267.1 128.6 L269.0 129.0 L269.9 129.0 L270.1 128.5 L271.8 130.0 L273.7 129.9 L273.8 130.7 L273.4 131.0 L273.9 131.2 L275.8 131.0 L276.3 130.2 L279.4 130.0 L279.9 129.2 L280.8 129.3 L280.5 128.9 L280.8 128.4 L283.1 128.1 L283.4 128.5 L282.3 129.3 L282.5 130.6 L283.7 130.5 L283.8 131.6 L284.8 131.9 L286.1 131.3 L286.6 131.5 L286.9 130.9 L288.4 130.9 L289.2 129.3 L292.0 130.7 L291.9 128.6 L292.6 128.0 L292.8 128.7 L293.9 129.0 L297.3 128.0 L300.8 128.3 L304.1 127.7 L307.4 128.4 L308.9 127.4 L309.8 127.3 L310.4 127.9 L312.8 127.3 L315.6 128.1 L317.5 129.3 L317.9 129.7 L317.6 130.5 L318.3 130.7 L317.7 130.8 L319.6 131.0 L319.2 131.2 L319.5 131.9 L320.1 131.5 L320.8 132.3 L321.4 131.1 L321.5 131.8 L323.3 132.4 L321.9 132.2 L321.7 133.0 L323.4 133.3 L323.7 134.0 L329.1 135.8 L330.7 135.1 L331.7 135.5 L331.1 137.2 L332.6 137.2 L333.0 137.9 L334.0 137.8 L335.0 138.4 L336.7 138.7 L336.2 141.5 L336.6 141.6 L336.4 143.1 L339.0 142.9 L339.6 143.4 L338.5 144.3 L338.3 145.2 L340.9 144.6 L340.6 145.8 L341.5 147.9 L341.2 149.8 L340.0 150.3 L338.0 150.0 L337.6 151.1 L336.8 151.4 L335.5 150.9 L335.0 151.6 L334.1 151.4 L333.4 150.0 L332.6 150.0 L331.7 148.8 L331.0 149.6 L330.2 148.3 L328.9 148.0 L328.5 146.9 L326.7 147.6 L325.0 147.4 L324.1 147.9 L325.0 149.1 L325.0 150.4 L324.5 150.3 L324.2 150.8 L324.7 152.3 L325.5 152.5 L325.2 153.1 L326.7 153.2 L326.7 155.2 L327.8 156.3 L327.2 157.6 L327.8 158.0 L327.2 159.1 L328.2 159.8 L325.9 163.3 L325.0 165.6 L325.1 166.6 L324.1 170.9 L323.8 176.7 L322.0 176.3 L319.8 174.5 L319.1 174.7 L318.8 176.0 L319.2 176.3 L318.7 177.5 L319.8 182.1 L319.5 182.5 L318.9 182.1 L317.7 182.1 L317.6 183.4 L316.5 184.7 L316.7 185.2 L315.4 185.2 L314.7 185.9 L311.6 185.7 L310.2 184.9 L309.2 185.3 L308.5 184.4 L307.8 185.6 L306.9 185.1 L306.5 185.4 L306.9 185.4 L307.7 186.7 L307.3 187.0 L308.5 188.3 L308.4 189.5 L307.5 189.4 L306.6 187.6 L305.8 187.1 L304.8 188.1 L303.4 188.5 L304.8 193.4 L302.5 202.7 L301.1 202.8 L300.4 200.2 L298.7 199.4 L298.3 198.3 L299.2 197.5 L298.5 196.5 L296.9 197.6 L292.0 195.0 L292.8 202.6 L290.7 202.4 L290.3 201.8 L289.4 201.7 L289.2 201.0 L288.5 201.3 L288.0 200.9 L287.6 198.9 L286.8 197.7 L286.7 196.0 L285.5 197.4 L286.2 199.6 L286.0 200.1 L285.4 200.2 L285.5 201.6 L284.7 203.0 L285.1 204.7 L284.8 205.6 L283.2 206.3 L282.1 205.9 L281.9 206.2 L282.3 206.8 L281.5 207.7 L280.7 207.1 L280.6 207.5 L278.8 207.5 L275.7 206.6 L275.5 206.0 L274.0 205.6 L272.0 205.9 L271.9 205.5 L271.2 205.7 L271.1 205.0 L267.5 205.1 L267.7 207.1 L268.9 209.3 L268.6 211.0 L267.4 212.6 L267.8 214.6 L266.6 213.8 L265.3 214.1 L264.5 213.4 L263.6 213.5 L262.8 213.0 L262.5 214.8 L261.7 215.1 L261.6 214.1 L260.2 216.7 L260.9 218.2 L258.2 218.1 L259.0 219.1 L257.9 220.1 L257.9 221.4 L259.6 224.5 L258.1 226.4 L257.7 227.8 L257.7 230.8 L257.2 231.7 L256.4 230.8 L253.8 230.8 L253.1 231.8 L252.6 233.5 L252.9 235.2 L255.7 235.0 L256.4 235.4 L255.9 238.2 L255.4 238.2 L255.5 237.7 L254.8 237.3 L254.1 237.5 L253.1 236.5 L253.3 241.0 L253.6 242.0 L254.4 242.0 L254.3 242.6 L255.1 243.2 L255.6 245.4 L256.8 245.1 L256.0 247.3 L256.5 247.9 L257.5 247.7 L257.1 248.8 L258.3 248.6 L258.4 249.5 L259.2 249.5 L259.7 253.0 L260.6 253.9 L260.2 254.3 L261.0 255.0 L261.2 257.7 L262.1 257.6 L262.1 258.1 L261.5 258.1 L262.2 258.8 L262.0 259.5 L263.9 258.9 L263.3 260.1 L262.3 260.3 L261.9 261.8 L263.2 262.1 L263.5 262.9 L263.6 263.3 L263.0 263.2 L262.6 263.7 L263.7 264.5 L263.3 265.2 L263.7 266.5 L264.3 266.6 L263.8 267.1 L264.1 267.7 L264.1 273.3 L264.7 273.8 L265.3 276.3 L265.7 276.3 L265.7 277.5 L267.1 279.8 L268.9 280.8 L270.2 280.2 L269.9 280.0 L270.2 278.8 L269.6 278.8 L269.5 277.8 L269.1 277.8 L269.3 276.6 L267.7 271.5 L268.2 270.1 L267.8 269.8 L268.5 269.0 L268.2 268.4 L269.1 268.3 L268.6 267.0 L269.6 267.0 L269.0 265.7 L269.8 266.4 L269.7 264.3 L270.2 264.5 L270.4 266.4 L270.5 265.9 L272.7 266.1 L272.3 267.2 L273.0 267.1 L273.8 268.4 L272.5 269.0 L273.0 269.4 L274.1 268.9 L274.7 269.7 L274.6 270.5 L273.8 270.7 L274.8 271.2 L276.0 271.0 L275.8 271.5 L276.2 271.6 L275.2 272.0 L275.6 272.4 L275.2 273.4 L275.4 273.8 L276.2 273.7 L275.4 274.2 L275.7 274.5 L276.8 274.4 L276.0 275.6 L276.9 275.8 L277.1 276.6 L276.6 276.7 L276.5 277.3 L277.2 277.3 L277.0 278.0 L277.8 278.2 L277.4 278.8 L278.1 280.2 L277.4 280.8 L278.2 280.9 L277.8 282.0 L279.1 282.0 L278.3 283.4 L278.9 283.4 L278.6 284.9 L279.5 285.0 L279.5 286.3 L280.8 287.2 L281.7 286.4 L282.7 286.8 L283.2 287.8 L282.7 287.5 L282.4 288.0 L283.0 287.9 L282.8 288.3 L283.3 288.2 L283.8 289.0 L283.9 287.6 L284.7 287.5 L285.3 285.9 L285.8 286.5 L287.4 285.9 L287.7 286.4 L288.8 285.5 L289.8 285.9 L293.6 282.4 L293.4 281.8 L293.8 282.0 L293.8 282.8 L294.2 282.6 L294.4 282.0 L293.9 279.8 L294.9 279.7 L295.2 280.3 L295.9 280.2 L296.6 279.5 L296.5 279.0 L297.8 278.0 L296.3 277.8 L296.6 277.2 L296.2 276.1 L296.4 275.2 L296.0 275.1 L296.4 274.3 L295.9 273.5 L296.1 273.0 L294.7 270.0 L294.4 267.5 L293.9 267.3 L293.9 265.5 L292.9 264.5 L293.2 263.2 L291.8 262.7 L294.7 260.4 L294.5 259.5 L295.4 258.6 L294.8 256.2 L296.3 257.1 L296.6 256.1 L297.2 255.9 L297.4 257.8 L296.9 258.9 L298.0 258.9 L298.8 255.9 L303.4 252.2 L304.7 252.4 L305.5 251.3 L306.4 251.3 L306.3 249.0 L306.8 248.6 L305.8 247.2 L306.4 246.3 L304.4 235.4 L304.9 234.8 L305.9 234.8 L305.3 233.4 L305.9 232.0 L307.3 232.0 L309.3 237.0 L310.3 237.1 L310.2 237.4 L311.4 238.1 L312.9 238.3 L314.0 238.1 L314.2 235.8 L315.2 236.1 L315.8 235.2 L316.8 234.7 L318.3 232.0 L319.3 231.6 L320.1 231.7 L319.9 232.8 L320.4 233.8 L321.9 233.9 L322.6 234.9 L322.8 235.5 L322.3 236.4 L322.7 237.8 L323.6 237.7 L324.0 236.8 L324.0 235.5 L324.7 234.7 L324.3 233.5 L324.6 233.0 L326.2 232.6 L327.8 234.3 L327.8 236.2 L326.7 238.4 L327.3 238.8 L327.1 239.7 L327.2 239.3 L328.3 239.9 L327.7 240.3 L327.6 241.8 L328.2 242.5 L328.5 242.0 L329.0 243.1 L329.3 244.8 L329.0 246.2 L329.6 246.8 L329.4 247.5 L329.7 247.5 L330.0 249.5 L329.6 249.7 L330.3 250.4 L329.7 251.0 L330.4 251.2 L330.1 251.7 L330.6 252.1 L330.3 252.5 L330.5 254.0 L331.4 253.7 L331.6 255.1 L332.2 255.4 L332.1 257.3 L332.8 257.5 L332.3 258.1 L332.7 258.4 L333.1 258.0 L333.7 258.6 L333.8 259.6 L332.8 261.5 L333.6 261.7 L334.2 262.8 L333.9 264.2 L335.1 267.5 L331.8 267.9 L332.0 271.4 L332.4 271.7 L332.1 271.9 L332.7 273.6 L332.2 275.1 L332.9 275.7 L332.3 277.1 L333.7 278.6 L334.6 281.0 L333.9 282.1 L334.1 286.0 L333.4 286.8 L333.6 288.6 L333.2 289.5 L333.5 289.9 L334.9 289.8 L335.2 291.1 L336.5 290.6 L337.3 293.0 L338.2 292.3 L338.2 293.6 L339.0 294.1 L338.7 294.4 L339.3 295.2 L338.9 295.5 L339.3 296.2 L338.6 296.1 L339.2 296.9 L338.8 297.7 L339.7 299.3 L340.2 302.8 L342.5 304.0 L342.6 305.8 L343.6 308.9 L343.3 310.7 L343.8 311.2 L343.5 312.1 L344.3 314.4 L343.8 314.5 L344.2 315.4 L343.5 315.5 L343.1 316.5 L344.3 317.9 L344.6 319.9 L345.0 319.9 L344.5 321.0 L345.3 325.8 L345.0 326.6 L347.0 333.9 L346.7 337.2 L347.6 338.5 L347.9 344.2 L348.8 344.5 L348.9 347.0 L348.2 347.9 L347.7 347.5 L347.7 346.7 L346.9 346.5 L345.7 347.6 L346.5 348.3 L347.7 352.0 L348.2 352.5 L347.7 353.9 L348.2 354.9 L348.1 356.2 L349.0 357.3 L348.6 358.3 L350.4 365.8 L350.3 366.7 L349.6 366.8 L349.1 367.6 L349.7 369.4 L348.9 370.0 L348.7 371.0 L349.0 373.0 L348.3 378.3 L348.7 379.2 L348.4 381.5 L348.9 384.0 L348.8 386.8 L350.0 395.5 L351.5 400.6 L351.7 403.1 L353.5 408.0 L350.6 409.2 L349.6 410.8 L348.0 411.2 L345.5 401.2 L343.3 402.1 L342.1 401.6 L342.3 402.8 L341.5 403.5 L340.7 403.1 L340.0 403.3 L338.9 402.2 L337.7 402.5 L336.9 401.4 L337.2 399.5 L336.8 397.7 L333.7 394.2 L332.9 394.3 L331.9 395.5 L331.4 395.2 L330.9 397.4 L330.3 397.7 L330.4 398.6 L329.2 398.8 L328.6 398.3 L328.3 398.6 L327.9 397.8 L326.5 398.0 L326.1 399.4 L326.5 400.0 L325.4 401.0 L325.8 402.6 L324.0 403.7 L323.5 403.5 L321.7 405.2 L321.8 406.5 L323.0 408.8 L323.2 410.3 L322.7 410.9 L323.3 412.0 L321.9 414.3 L320.2 415.6 L320.1 416.6 L320.4 417.3 L321.9 417.2 L322.0 419.9 L323.5 420.1 L324.1 421.8 L325.8 423.1 L326.2 424.3 L325.5 427.1 L326.6 430.2 L326.6 433.1 L329.5 437.1 L333.0 449.1 L331.5 448.9 L329.4 447.3 L327.2 441.3 L323.0 434.1 L320.9 428.0 L312.3 416.8 L311.8 415.5 L311.9 408.2 L311.5 406.9 L309.9 402.4 L305.2 395.5 L306.2 394.7 L307.1 394.6 L307.1 394.2 L306.2 392.8 L305.0 392.5 L303.6 393.5 L303.3 394.7 L301.7 394.6 L298.6 391.4 L298.3 390.4 L298.8 389.6 L299.0 387.7 L298.6 386.5 L298.4 382.2 L300.3 376.8 L299.2 376.1 L302.4 366.9 L303.1 367.0 L303.0 365.5 L302.6 361.8 L302.0 361.0 L300.7 360.8 L301.1 355.9 L299.3 349.0 L298.0 348.4 L296.3 344.3 L296.3 341.8 L294.1 340.1 L293.8 337.9 L292.6 336.3 L291.7 329.9 L292.3 329.6 L291.9 328.0 L291.5 327.4 L285.2 327.5 L284.6 324.3 L283.4 321.0 L279.5 315.1 L277.1 312.3 L276.9 311.3 L272.7 307.1 L267.9 305.2 L267.8 306.1 L268.6 306.1 L269.6 307.6 L269.2 308.5 L267.5 307.4 L266.9 309.7 L264.7 309.3 L263.7 309.6 L263.3 309.2 L261.6 309.9 L260.7 310.9 L262.5 313.2 L264.1 316.6 L265.1 316.1 L266.0 316.5 L265.6 316.9 L266.2 317.1 L266.1 318.9 L265.4 318.5 L265.5 317.6 L265.2 318.6 L264.9 318.5 L265.4 319.6 L264.5 319.3 L264.3 319.6 L264.9 320.2 L264.4 320.7 L263.2 320.3 L263.8 320.9 L262.0 322.0 L260.3 319.3 L260.6 317.7 L258.5 317.7 L260.1 319.4 L259.4 320.3 L254.9 320.3 L255.3 323.7 L256.9 323.8 L257.4 324.2 L257.8 330.8 L255.1 329.8 L256.5 337.4 L255.2 337.2 L255.3 339.3 L253.9 343.7 L251.1 346.5 L249.5 347.0 L245.9 350.5 L244.3 349.4 L244.2 348.3 L242.3 348.0 L239.9 354.8 L233.3 353.3 L233.4 368.4 L216.1 368.0 L216.2 364.4 L212.1 366.2 L208.9 371.0 L208.2 371.3 L205.6 370.0 L204.1 370.1 L197.7 368.9 L197.1 369.3 L193.4 369.1 L191.3 370.7 L188.5 371.6 L186.6 371.4 L183.7 370.4 L182.0 368.0 L179.5 367.7 L178.0 366.9 L177.3 364.6 L177.7 361.5 L178.3 360.4 L180.7 358.9 L178.9 358.5 L178.6 357.8 L175.8 358.2 L173.8 359.2 L170.0 359.6 L170.7 363.2 L170.8 372.6 L168.9 372.8 L165.7 372.2 L160.6 368.3 L158.1 373.9 L156.8 375.2 L153.8 376.3 L152.0 375.1 L151.3 378.0 L153.0 381.0 L146.6 381.0 L144.4 379.9 L143.7 378.9 L141.8 380.1 L139.5 380.4 L133.9 380.5 L132.4 379.5 L132.1 380.3 L128.5 381.7 L123.9 381.5 L121.6 382.3 L119.9 382.2 L112.8 372.2 L113.9 367.0 L112.5 364.8 L112.5 363.5 L113.0 362.4 L115.7 362.0 L116.4 356.6 L116.2 355.5 L114.2 352.7 L113.5 349.8 L114.5 348.2 L117.0 346.4 L117.4 345.7 L116.9 345.3 L116.1 346.2 L115.6 346.1 L115.0 344.5 L115.6 342.6 L113.6 340.3 L113.2 338.2 L111.8 338.5 L112.2 337.4 L110.6 336.3 L110.9 335.4 L112.5 335.4 L111.0 333.5 L110.0 333.3 L110.2 330.6 L109.8 329.8 L110.4 328.7 L109.0 327.3 L110.9 325.8 L110.2 324.7 L110.7 323.0 L109.3 321.1 L108.4 317.1 L105.6 316.0 L107.3 315.9 L106.9 314.2 L108.2 312.8 L106.7 311.8 L106.2 310.1 L107.3 309.1 L107.5 308.0 L108.4 307.5 L108.4 306.9 L107.8 306.0 L106.2 305.1 L105.4 303.8 L105.7 302.6 L105.0 302.2 L105.5 301.3 L106.0 301.4 L105.9 300.7 L106.7 300.5 L106.8 299.7 L108.2 299.4 L108.0 298.4 L108.8 296.1 L107.3 293.5 L106.2 294.0 L105.8 293.5 L105.0 293.5 L104.0 291.1 L104.9 290.6 L103.5 289.6 L103.9 288.2 L102.3 288.3 L101.7 288.9 L101.5 287.1 L102.4 286.4 L102.1 284.9 L100.8 284.1 L102.8 284.5 L103.1 284.2 L102.5 283.5 L103.3 281.9 L102.7 281.6 L102.6 280.1 L101.8 279.2 L102.7 278.3 L102.2 277.5 L103.2 277.3 L103.2 276.8 L103.8 277.0 L105.0 275.5 L105.5 275.5 L105.9 274.4 L106.4 274.4 L106.2 273.1 L106.6 273.1 L106.9 272.1 L108.0 271.7 L108.4 270.9 L109.2 270.9 L109.6 271.6 L110.1 270.1 L109.6 269.5 L110.6 269.4 L109.8 268.9 L109.6 269.2 L109.3 268.6 L109.5 269.3 L109.0 268.8 L107.1 269.9 L106.1 269.1 L105.4 269.0 L105.7 269.2 L105.3 269.5 L105.3 268.3 L104.7 267.8 L103.5 268.1 L103.4 268.5 L102.6 267.9 L100.7 268.2 L100.2 267.2 L99.4 268.0 L99.6 267.1 L98.5 266.3 L98.1 267.6 L98.5 268.8 L97.1 269.1 L96.1 268.6 L96.3 267.9 L95.7 267.1 L94.6 267.5 L92.4 266.5 L92.7 265.2 L91.9 264.8 L91.7 263.9 L91.0 263.8 L90.9 263.0 L91.9 262.3 L91.6 262.9 L92.8 263.3 L93.1 261.8 L93.2 262.6 L94.1 262.7 L94.4 261.6 L93.3 261.2 L93.7 260.1 L93.2 259.5 L94.2 259.7 L94.3 258.8 L95.0 258.9 L95.4 258.4 L95.2 256.9 L94.6 256.8 L94.4 255.9 L95.2 255.4 L94.7 254.8 L95.4 252.5 L96.0 252.5 L96.6 253.0 L96.3 253.3 L96.8 252.8 L97.4 252.9 L97.0 252.5 L96.9 251.0 L97.8 250.1 L97.8 248.9 L97.4 248.6 L96.7 248.9 L96.9 248.3 L95.8 249.0 L96.1 250.2 L95.2 249.5 L95.2 250.3 L93.9 250.3 L92.8 247.9 L92.1 248.2 L90.9 247.6 L90.0 245.8 L88.1 244.8 L87.9 242.8 L87.1 242.2 L87.6 241.0 L84.9 241.6 L85.0 240.8 L84.4 241.5 L83.3 241.4 L83.6 240.4 L84.1 240.4 L84.1 238.7 L82.1 238.9 L81.8 238.0 L82.9 236.7 L82.3 233.4 L83.0 232.0 L82.6 230.9 L83.3 230.1 L83.2 229.0 L81.7 228.3 L83.0 228.2 L83.3 227.4 L84.3 226.8 L83.6 226.2 L84.2 226.5 L84.7 226.0 L83.7 224.9 L84.0 223.4 L83.1 223.5 L83.0 222.7 L83.7 222.1 L85.0 222.7 L85.2 221.9 L85.8 221.7 L86.4 222.5 L87.0 222.1 L88.1 222.5 L89.0 222.2 L88.8 221.3 L90.0 220.8 L90.4 219.9 L91.4 220.0 L91.1 219.3 L91.6 218.8 L93.5 219.0 L93.5 217.6 L94.0 217.8 L93.9 216.3 L93.3 215.6 L93.6 214.1 L95.7 214.1 L95.0 212.4 L93.0 213.0 L93.9 210.4 L92.7 209.7 L92.7 209.3 L93.6 209.3 L92.9 208.9 L93.6 208.3 L92.7 207.8 L93.0 205.6 L92.5 205.3 L91.2 206.0 L91.2 205.1 L90.8 204.8 L91.1 204.2 L91.7 204.2 L94.2 202.2 L93.2 200.4 L93.9 194.6 L93.4 192.5 L92.7 191.3 L90.9 190.1 L88.5 190.2 L88.0 190.8 L87.8 190.4 L86.5 190.8 L86.1 190.1 L84.5 190.4 L83.8 190.2 L83.7 189.4 L82.7 189.3 L81.6 191.7 L79.7 188.0 L78.5 188.1 L74.2 185.5 L73.2 185.2 L70.7 186.0 L67.2 185.5 L63.9 182.5 L63.1 181.2 L58.1 179.5 L56.3 177.2 L54.3 176.0 L51.1 172.4 L47.7 166.5 L45.5 164.7 L49.1 160.8 L49.7 159.3 L49.4 158.7 L49.9 158.0 L49.5 157.4 L50.1 157.4 L50.9 156.4 L52.0 156.6 L51.9 155.2 L53.1 153.5 L53.6 154.8 L54.0 154.8 L53.7 152.6 L54.3 152.7 L54.6 151.5 L55.6 151.7 L55.7 151.0 L56.6 150.8 L56.0 150.6 L55.5 150.0 L55.8 149.6 L55.1 149.1 L55.4 148.5 L56.0 148.8 L56.1 148.5 L54.2 147.0 L54.1 145.4 L55.4 145.6 L56.2 144.4 L56.6 144.7 L57.1 144.1 L59.9 143.6 L62.3 146.8 L62.4 148.4 L62.0 149.6 L62.6 149.6 L62.7 148.6 L63.2 148.2 L63.3 148.9 L64.9 149.0 L64.9 150.0 L66.1 149.2 L66.7 150.1 L67.9 148.5 L67.7 148.0 L66.9 148.2 L66.4 146.9 L67.2 146.7 L67.4 145.1 L68.4 144.9 L69.1 144.2 L69.1 144.7 L70.2 145.2 L71.2 144.8 L71.0 143.1 L71.7 142.3 L72.5 142.6 L72.2 140.9 L72.7 140.8 L73.0 139.6 L73.2 140.2 L73.8 140.3 L73.7 139.8 L74.1 139.8 L73.9 139.1 L74.8 138.2 L73.9 137.7 L73.7 136.8 L74.9 135.1 L74.4 134.9 L74.1 131.6 L75.2 131.1 L75.4 130.0 L75.1 128.9 L74.1 128.2 L74.0 125.7 L73.8 126.5 L75.5 126.7 L76.1 126.5 L76.4 125.4 L77.9 125.6 L78.0 126.1 L80.4 126.5 L80.2 127.3 L80.8 126.8 L81.7 126.9 L81.7 127.9 L82.2 128.2 L83.2 128.0 L84.0 126.9 L85.1 126.7 L85.4 126.1 L87.4 125.9 L89.1 126.5 L89.8 125.7 L91.9 125.8 L93.3 126.5 L93.4 127.5 L94.5 127.6 L94.4 128.0 L95.9 127.1 L96.0 127.8 L98.1 128.5 L98.9 127.2 L99.5 127.0 L99.8 125.9 L100.6 125.4 L101.1 126.4 L102.0 126.4 L102.0 127.1 L102.7 126.7 L102.7 127.9 L103.6 127.9 L103.7 127.5 L105.0 127.8 L105.1 128.6 L105.9 129.0 L106.6 127.7 L107.1 128.3 L107.5 128.1 L107.2 127.6 L107.5 126.8 L106.6 126.5 L106.8 125.4 L107.4 125.8 L108.5 125.6 L107.6 123.8 L108.0 122.5 L109.7 121.8 L110.1 121.1 L111.4 121.8 L111.4 119.0 L110.7 119.5 L110.0 119.3 L110.0 118.8 L106.9 119.2 L106.3 118.9 L106.2 118.0 L105.4 118.3 L104.8 116.5 L103.6 116.5 L103.4 117.3 L102.2 116.1 L102.3 115.4 L100.4 114.6 L100.4 112.2 L98.6 111.2 L99.0 110.7 L99.7 110.8 L100.0 109.7 L99.4 108.9 L100.3 107.8 L99.7 105.5 L98.6 105.5 L98.4 103.1 L97.2 103.1 L96.6 103.7 L95.0 103.0 L95.1 104.0 L95.8 104.5 L95.4 105.2 L94.0 105.6 L93.9 104.4 L92.0 105.1 L91.6 104.8 L91.8 106.2 L91.0 106.9 L88.7 106.7 L88.5 106.1 L87.6 106.4 L87.4 105.3 L87.7 105.1 L86.1 105.0 L85.4 104.1 L85.0 104.2 L85.1 103.6 L84.3 104.4 L81.7 103.8 L81.5 103.3 L81.0 104.2 L80.6 104.2 L80.6 102.3 L80.1 102.5 L79.8 101.7 L79.4 102.3 L79.1 101.5 L78.5 101.6 L77.5 100.5 L78.0 98.8 L76.0 98.8 L75.2 97.7 L74.3 97.8 L74.5 96.1 L75.0 95.5 L74.9 92.9 L71.5 92.4 L71.6 91.5 L70.7 91.6 L70.8 90.9 L69.5 90.6 L69.7 89.2 L68.5 88.9 L68.7 88.4 L67.7 88.3 L67.3 87.7 L66.2 87.7 L65.9 86.6 L64.0 85.5 L64.1 85.1 L62.7 84.6 L62.8 82.7 L61.4 82.2 L61.3 82.8 L60.5 82.6 L60.2 83.4 L59.2 83.1 L58.7 84.1 L57.7 83.1 L57.1 83.1 L56.4 84.1 L55.5 84.1 L55.2 84.8 L54.7 84.9 L54.5 83.7 L52.6 83.3 L52.9 82.3 L52.1 82.1 L52.3 81.6 L51.6 81.1 L52.1 80.5 L51.7 80.1 L52.5 79.3 L52.3 78.3 L51.8 78.8 L51.7 78.0 L51.2 77.9 L51.8 76.8 L51.0 76.3 L51.2 75.2 L50.7 74.8 L51.4 73.5 L52.3 73.6 L52.4 72.9 L53.1 72.5 L52.6 71.5 L53.2 71.2 L52.9 70.8 L53.4 70.5 L53.5 69.0 L54.5 68.7 L54.2 67.9 L57.0 66.9 L56.3 66.5 L56.5 65.9 L56.2 65.6 L56.8 65.5 L56.6 64.6 L57.3 64.2 L57.1 63.6 L56.1 62.8 L55.6 63.2 L55.9 62.6 L55.4 62.0 L56.8 59.9 L56.7 58.1 L57.9 57.8 L57.9 57.1 L58.5 57.4 L59.2 57.1 L59.1 56.6 L60.0 56.7 L61.0 55.2 L62.8 55.4 L63.9 54.4 L66.1 54.2 L66.9 53.2 L68.1 52.9 L68.7 51.4 L67.9 50.8 L68.0 48.4 L70.3 46.2 L72.3 46.1 L72.4 45.5 L71.6 45.1 L72.2 44.5 L73.7 44.6 L74.4 42.5 L75.2 41.7 L75.5 43.0 L76.4 43.0 L76.8 43.6 L77.4 43.5 L77.2 42.9 L78.3 42.6 L78.3 43.7 L79.2 43.5 L79.5 42.9 L79.0 42.5 L79.6 41.8 L79.1 42.1 L78.8 41.6 L79.2 40.7 L78.8 40.9 L78.3 40.1 L78.6 39.5 L78.2 39.8 L77.6 39.3 L78.1 38.7 L77.6 38.8 L77.8 38.1 L77.2 37.8 L77.7 37.5 L76.5 36.3 L76.9 35.7 L73.9 35.3 L73.2 34.7 L72.7 35.3 L71.6 33.8 L70.6 34.3 L69.6 33.6 L68.8 34.0 L69.0 35.0 L68.3 36.7 L67.9 35.1 L66.9 34.1 L66.9 33.3 L68.1 32.0 L68.6 29.7 L69.5 28.4 L69.8 25.9 L71.3 25.4 L70.6 24.7 L71.3 23.6ZM279.6 322.3 L280.9 326.3 L280.1 328.0 L277.9 328.9 L276.8 329.0 L274.2 328.0 L272.3 328.4 L269.6 326.4 L269.6 326.0 L268.2 325.4 L268.0 325.0 L269.1 324.9 L268.0 321.8 L268.1 316.9 L268.5 316.1 L270.1 316.1 L269.8 315.0 L270.7 313.1 L271.8 312.3 L273.4 313.1 L277.0 317.6ZM300.2 362.3 L300.8 362.5 L301.6 364.3 L301.8 366.8 L298.5 375.5 L298.5 376.7 L297.5 376.8 L297.5 375.6 L297.7 374.1 L298.5 373.0 L298.3 370.8 L298.9 369.5 L298.2 367.0 L298.6 364.0ZM245.0 350.8 L245.7 350.8 L246.1 351.5 L245.2 353.7 L244.5 354.4 L244.0 354.2 L244.4 353.6 L243.6 354.3 L242.3 355.1 L241.5 354.6 L241.2 351.4 L243.0 349.6ZM106.1 44.9 L107.0 44.8 L106.7 46.2 L107.8 46.0 L107.8 46.9 L108.5 46.9 L108.3 47.5 L109.6 47.1 L109.9 47.4 L109.6 48.4 L107.6 48.9 L106.7 47.8 L106.0 47.7 L106.2 46.7 L105.6 44.8ZM267.6 331.5 L266.8 330.1 L268.8 328.8 L268.9 330.0ZM248.2 352.9 L246.6 354.6 L246.5 353.1 L246.0 353.3 L246.0 352.9 L247.9 352.2 L248.4 352.4ZM266.1 313.6 L266.1 314.6 L265.4 314.8 L264.5 313.4 L264.1 312.9 L264.9 312.8 L265.0 313.7 L265.5 312.8ZM259.7 327.3 L259.0 326.0 L259.5 325.5 L260.0 325.7 L260.3 326.3ZM330.0 454.9 L330.4 455.0 L330.2 456.2 L330.6 457.5 L330.5 458.3 L330.1 457.6 L330.1 456.3 L329.5 455.6Z';
  const RIVERS = {
    'Jamuna': { w: 3.2, d: 'M167.6 70.2C168.0 70.9 170.6 71.4 169.8 74.3C169.0 77.1 164.3 84.7 162.9 87.5C161.5 90.3 162.0 88.6 161.4 91.2C160.8 93.9 160.4 97.9 159.2 103.2C158.0 108.4 155.3 116.0 154.0 122.6C152.8 129.2 152.2 138.7 151.9 142.7C151.5 146.8 151.8 145.4 151.9 146.8C152.1 148.2 151.2 146.3 152.8 150.9C154.4 155.5 159.9 169.8 161.4 174.4C163.0 179.0 162.2 177.0 162.3 178.4C162.4 179.7 162.9 176.5 162.3 182.5C161.7 188.5 159.3 207.8 158.7 214.5C158.2 221.2 158.7 220.6 159.0 222.5C159.3 224.3 160.1 225.2 160.4 225.8' },
    'Padma': { w: 3.2, d: 'M54.9 161.0C54.3 162.2 50.8 165.9 51.5 168.5C52.1 171.2 56.6 174.7 58.9 177.0C61.3 179.3 63.3 180.5 65.6 182.0C67.9 183.5 69.5 184.7 72.8 186.0C76.0 187.3 82.3 188.9 84.9 190.0C87.5 191.1 86.7 191.0 88.2 192.5C89.6 194.0 92.1 197.7 93.4 199.2C94.8 200.8 95.3 201.3 96.4 202.0C97.5 202.7 98.4 203.1 100.0 203.7C101.7 204.2 104.6 204.7 106.3 205.3C108.0 205.8 107.9 205.5 110.3 207.0C112.6 208.5 116.5 212.3 120.3 214.4C124.1 216.4 129.2 217.7 133.1 219.3C137.1 220.9 139.9 222.7 143.9 224.2C147.9 225.7 154.2 227.2 157.3 228.2C160.4 229.3 159.9 229.0 162.4 230.6C164.8 232.2 168.4 235.3 172.0 237.6C175.6 239.8 180.4 241.8 184.1 244.1C187.8 246.4 190.5 249.5 194.0 251.5C197.6 253.4 202.7 254.6 205.4 255.8C208.2 257.0 208.8 257.3 210.5 258.7C212.3 260.2 214.8 262.7 216.0 264.4C217.2 266.1 217.4 268.2 217.7 269.0' },
    'Meghna': { w: 3.2, d: 'M259.3 173.2C258.9 175.1 257.7 182.0 257.0 184.8C256.2 187.7 256.5 187.8 254.7 190.3C252.9 192.9 248.2 197.1 246.1 200.3C244.0 203.5 243.2 207.3 242.2 209.4C241.2 211.6 241.0 211.9 240.2 213.0C239.4 214.2 239.3 214.5 237.5 216.1C235.6 217.7 231.1 221.0 229.4 222.6C227.7 224.3 228.8 221.8 227.2 225.9C225.7 230.1 221.4 243.0 219.9 247.6C218.5 252.2 218.8 250.2 218.5 253.4C218.2 256.5 218.6 262.5 218.3 266.4C217.9 270.4 216.7 274.3 216.5 277.0C216.3 279.7 216.4 280.9 216.9 282.7C217.5 284.6 217.8 285.4 219.6 288.1C221.3 290.8 225.6 296.2 227.4 298.9C229.1 301.5 227.6 297.3 230.2 303.9C232.8 310.6 240.7 333.0 242.8 338.8' },
    'Teesta': { w: 1.5, d: 'M107.6 45.0C107.3 45.4 104.3 44.7 105.7 47.0C107.1 49.4 113.4 55.2 116.0 59.1C118.6 62.9 119.8 67.6 121.1 70.0C122.3 72.4 122.4 72.3 123.4 73.3C124.3 74.3 124.5 74.7 126.6 76.0C128.6 77.4 133.2 79.9 135.5 81.4C137.8 82.9 139.1 83.6 140.6 85.0C142.1 86.5 143.3 87.8 144.4 89.8C145.6 91.8 146.9 95.5 147.7 97.3C148.6 99.0 148.9 99.5 149.5 100.3C150.2 101.1 150.4 101.7 151.4 102.2C152.5 102.8 155.0 103.2 155.8 103.4' },
    'Dharla': { w: 1.5, d: 'M117.5 47.2C117.7 47.1 117.7 46.3 118.6 46.5C119.6 46.7 121.9 47.7 123.4 48.5C124.9 49.3 124.0 47.2 127.6 51.2C131.3 55.3 140.9 67.9 145.2 72.8C149.5 77.7 151.5 78.5 153.5 80.7C155.5 82.8 156.1 84.5 157.2 85.5C158.4 86.6 159.8 86.6 160.4 86.8' },
    'Old Brahmaputra': { w: 1.5, d: 'M157.1 132.2C158.1 131.4 161.0 126.2 163.3 127.6C165.6 128.9 169.0 137.8 170.7 140.5C172.3 143.2 172.3 142.8 173.2 143.8C174.2 144.8 175.2 145.8 176.3 146.6C177.5 147.4 177.3 147.7 180.0 148.4C182.6 149.1 189.4 150.0 192.3 150.9C195.2 151.8 195.3 152.4 197.2 153.8C199.1 155.1 202.0 157.2 203.7 158.9C205.4 160.6 206.0 161.3 207.5 164.0C209.0 166.7 211.0 172.2 212.6 175.2C214.3 178.2 216.0 179.7 217.2 182.0C218.3 184.4 218.9 187.5 219.7 189.2C220.4 190.9 219.7 190.8 221.5 192.3C223.3 193.8 227.9 196.0 230.5 198.3C233.0 200.6 234.8 204.3 236.7 206.1C238.5 207.9 240.7 208.7 241.5 209.2' },
    'Surma': { w: 1.5, d: 'M338.4 149.4C338.1 148.4 337.6 144.3 336.7 143.1C335.8 141.8 333.8 142.0 332.8 141.8C331.8 141.5 331.7 141.4 330.6 141.5C329.6 141.6 328.7 141.4 326.4 142.3C324.1 143.2 319.3 146.0 316.7 147.2C314.0 148.4 312.2 148.9 310.5 149.4C308.8 149.8 307.8 149.9 306.4 149.9C305.0 149.9 304.0 149.8 302.3 149.4C300.6 149.0 297.8 148.2 296.2 147.6C294.6 147.1 294.1 147.0 292.5 145.9C290.9 144.9 288.5 142.4 286.6 141.1C284.6 139.8 282.9 138.9 280.9 138.1C279.0 137.3 276.7 136.6 275.0 136.4C273.3 136.1 273.9 135.6 270.9 136.7C267.9 137.8 259.7 141.5 257.0 142.9C254.3 144.3 255.0 144.5 254.5 145.1C253.9 145.7 253.9 145.7 253.7 146.6C253.5 147.6 253.1 149.2 253.2 150.7C253.2 152.2 252.9 151.8 253.9 155.5C254.9 159.3 258.4 170.3 259.3 173.2' },
    'Kushiyara': { w: 1.5, d: 'M338.4 150.9C336.5 150.5 329.9 148.9 327.0 148.8C324.1 148.6 322.8 149.2 320.9 149.9C319.0 150.7 317.5 151.7 315.6 153.3C313.8 154.9 311.4 158.0 309.8 159.5C308.3 161.0 308.0 161.1 306.5 162.1C305.0 163.0 302.8 164.3 300.9 165.1C299.0 166.0 296.7 166.7 295.0 167.1C293.4 167.5 292.0 167.5 291.0 167.5C289.9 167.5 290.6 167.7 288.8 167.1C287.0 166.6 282.3 164.7 280.1 164.1C278.0 163.4 277.3 163.4 275.8 163.3C274.4 163.2 272.7 163.3 271.6 163.4C270.6 163.5 270.6 163.3 269.5 163.9C268.5 164.5 266.4 165.9 265.3 166.8C264.2 167.8 264.4 167.3 263.0 169.5C261.7 171.7 257.8 179.3 257.1 180.0C256.5 180.6 258.9 174.3 259.3 173.2' },
    'Atrai': { w: 1.5, d: 'M87.9 86.8C88.7 89.6 91.8 97.5 93.0 103.4C94.2 109.2 94.9 117.5 95.2 122.1C95.5 126.6 95.4 126.0 95.0 130.7C94.7 135.5 93.3 146.4 93.0 150.4C92.8 154.5 93.3 153.9 93.6 155.0C93.9 156.2 93.9 156.2 94.7 157.2C95.4 158.2 96.0 159.1 98.3 160.9C100.5 162.7 105.1 165.3 108.2 168.0C111.2 170.7 113.5 174.2 116.6 176.9C119.8 179.6 124.9 182.6 127.1 184.3C129.3 186.0 128.7 185.7 130.0 187.3C131.3 188.9 133.0 191.8 135.1 193.9C137.1 196.1 140.5 198.6 142.5 200.2C144.4 201.7 144.0 201.6 146.6 203.1C149.3 204.6 156.4 208.2 158.4 209.2' },
    'Madhumati': { w: 1.5, d: 'M120.8 218.6C124.2 222.3 136.6 236.1 141.0 241.2C145.5 246.2 146.2 247.1 147.6 248.9C149.1 250.8 147.8 247.1 149.7 252.1C151.5 257.0 156.6 273.0 158.8 278.7C161.0 284.3 161.5 283.9 163.0 286.1C164.5 288.4 166.8 290.8 167.9 292.3C169.0 293.8 169.3 293.7 169.5 295.2C169.8 296.7 170.0 298.3 169.5 301.3C169.1 304.4 167.4 311.6 167.0 313.6' },
    'Arial Khan': { w: 1.5, d: 'M184.8 243.0C184.8 243.7 184.9 245.2 184.7 247.0C184.5 248.8 183.6 251.5 183.7 253.8C183.7 256.2 184.5 259.3 185.0 261.2C185.5 263.1 185.2 263.0 186.6 265.0C188.1 267.1 191.8 271.1 193.5 273.4C195.2 275.8 195.7 276.5 196.7 278.9C197.8 281.4 198.8 284.9 199.7 288.0C200.6 291.2 201.5 295.8 202.1 297.7C202.7 299.5 202.3 298.4 203.1 299.3C204.0 300.2 206.1 302.0 207.1 303.1C208.1 304.3 208.6 305.0 209.1 306.1C209.6 307.2 209.9 308.3 210.0 309.6C210.1 310.8 209.8 312.9 209.8 313.6' },
    'Tetulia': { w: 1.5, d: 'M217.7 284.8C217.6 286.6 217.3 292.5 216.9 295.9C216.5 299.2 215.5 302.9 215.2 305.1C214.9 307.3 214.5 306.3 215.1 309.0C215.8 311.6 218.2 317.2 218.9 321.0C219.7 324.9 219.6 329.4 219.5 332.1C219.4 334.9 218.7 336.0 218.1 337.5C217.5 339.1 217.2 339.3 215.7 341.2C214.2 343.0 210.1 347.2 209.1 348.6C208.1 350.0 209.7 349.4 209.8 349.6' },
    'Baleswar': { w: 1.5, d: 'M167.0 313.6C168.0 313.4 171.8 311.4 172.9 312.5C174.1 313.6 173.8 318.1 173.9 320.1C173.9 322.1 173.9 322.4 173.2 324.6C172.5 326.8 170.3 331.3 169.6 333.5C168.8 335.7 168.6 335.5 168.6 337.7C168.6 340.0 169.5 344.0 169.7 346.9C169.9 349.7 169.6 352.3 169.9 354.9C170.1 357.6 170.7 360.9 170.9 362.7C171.1 364.4 171.0 364.6 170.9 365.4C170.8 366.2 170.4 367.2 170.3 367.6' },
    'Karnafuli': { w: 1.5, d: 'M323.2 317.2C323.6 316.3 325.7 311.4 325.3 311.5C324.8 311.7 321.6 316.6 320.3 318.1C319.1 319.6 318.6 320.0 317.8 320.7C316.9 321.5 317.3 321.5 315.4 322.6C313.5 323.7 308.5 326.3 306.5 327.5C304.4 328.7 304.6 328.5 303.2 329.8C301.9 331.1 299.4 334.0 298.4 335.4C297.3 336.8 297.3 337.1 296.8 338.3C296.4 339.5 295.7 341.7 295.5 342.4' },
    'Sangu': { w: 1.5, d: 'M341.7 396.4C342.7 396.5 346.8 397.9 347.6 397.1C348.3 396.2 346.8 393.4 346.2 391.2C345.7 389.0 345.5 387.2 344.1 384.0C342.8 380.9 339.6 375.2 338.3 372.3C336.9 369.4 336.9 369.7 336.0 366.6C335.1 363.6 333.7 356.7 332.8 354.0C331.9 351.3 331.8 351.7 330.5 350.4C329.3 349.0 326.5 346.7 325.2 345.8C324.0 344.8 324.2 345.0 323.1 344.7C322.1 344.5 320.7 344.1 318.9 344.1C317.2 344.2 315.0 345.0 312.6 345.2C310.2 345.5 306.7 345.4 304.7 345.6C302.7 345.7 301.7 345.6 300.7 346.3C299.7 346.9 299.1 349.0 298.8 349.6' },
    'Dhaleswari': { w: 1.5, d: 'M167.0 194.8C166.9 195.1 166.4 195.5 166.6 196.5C166.7 197.5 166.9 198.8 167.8 200.8C168.8 202.8 170.8 205.9 172.1 208.5C173.3 211.0 174.4 214.1 175.4 215.9C176.3 217.7 176.8 218.3 177.7 219.4C178.6 220.4 180.0 221.6 180.8 222.2C181.6 222.9 181.1 222.6 182.7 223.3C184.3 224.1 188.7 225.7 190.5 226.8C192.3 227.9 192.2 228.4 193.2 229.7C194.3 231.1 195.7 233.7 196.8 235.0C197.9 236.3 197.2 236.2 199.8 237.6C202.4 239.1 210.1 241.6 212.4 243.5C214.6 245.3 213.0 247.9 213.1 248.8' }
  };
  const proj = (lon, lat) => [45 + (lon - 88.0) * 72 * 0.91566, 22 + (26.65 - lat) * 72];

  function renderMap() {
    const sites = DATA.studyAreas || [];
    const svgEl = $('#bdMap');
    if (!sites.length) { $('#map').hidden = true; return; }
    let rivers = '', flows = '';
    Object.keys(RIVERS).forEach((name) => {
      const { d, w } = RIVERS[name], main = w > 2;
      rivers += '<path class="river' + (main ? '' : ' minor') + '" stroke-width="' + w + '" d="' + d + '"><title>' + name + '</title></path>';
      if (main) flows += '<path class="river flow" stroke-width="' + (w * 0.6).toFixed(1) + '" d="' + d + '"/>';
    });
    const pins = sites.map((s, i) => {
      const [x, y] = proj(s.lon, s.lat);
      return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><g class="pin' + (s.current ? ' now' : '') + '" data-site="' + i + '">' +
        '<circle class="halo" r="15"/><circle class="pulse" r="8"/><circle class="core" r="6"/><title>' + esc(s.name) + '</title></g></g>';
    }).join('');
    const [bx, by] = proj(90.55, 21.15);
    svgEl.innerHTML = '<path class="land" d="' + BD_PATH + '"/>' + rivers + flows +
      '<text class="map-label sm" x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '">Bay of Bengal</text>' + pins;
    // Side panel: one detail card for the selected site + a compact numbered index
    const num = (i) => String(i + 1).padStart(2, '0');
    $('#mapSide').innerHTML =
      '<article class="card site-detail" id="siteDetail"></article>' +
      '<div class="site-index-head mono"><span>All sites</span><span>' + sites.length + '</span></div>' +
      '<div class="site-list">' + sites.map((s, i) =>
        '<button class="site-chip' + (s.current ? ' now' : '') + '" data-site="' + i + '" title="' + esc(s.name) + '">' +
        '<span class="num mono">' + num(i) + '</span><span class="nm">' + esc(s.name) + '</span></button>').join('') + '</div>' +
      '<p class="muted small nationwide"><b>Nationwide:</b> CMIP6 drought projection, GCM precipitation reliability and soil-moisture drought studies cover all of Bangladesh.</p>';

    const detail = $('#siteDetail');
    if (!reduced) {
      const lines = $$('.river:not(.flow)', svgEl);
      lines.forEach((l) => { const len = l.getTotalLength(); l.style.strokeDasharray = len; l.style.strokeDashoffset = len; });
      svgEl.classList.add('pre-draw');
      onView(svgEl, () => {
        lines.forEach((l, i) => { l.style.transition = 'stroke-dashoffset 1.5s ease-in-out ' + (i * 0.15) + 's'; l.style.strokeDashoffset = '0'; });
        $$('.pin', svgEl).forEach((p, i) => { p.style.transitionDelay = (1.3 + i * 0.09) + 's'; });
        svgEl.classList.remove('pre-draw');
        svgEl.classList.add('drawn');
      }, 0.35);
    }
    let selected = Math.max(0, sites.findIndex((s) => s.current));
    function show(i) {
      const s = sites[i];
      detail.classList.toggle('now', !!s.current);
      detail.innerHTML = '<p class="pixel sd-kicker">SITE ' + num(i) + ' / ' + num(sites.length - 1) + (s.current ? ' · <span>CURRENT PROJECT</span>' : '') + '</p>' +
        '<h3>' + esc(s.name) + '</h3><p class="sd-what">' + esc(s.what) + '</p>' +
        '<p class="sd-meta mono">' + esc([s.org, s.year].filter(Boolean).join(' · ')) + '<span>' + s.lat.toFixed(2) + '°N, ' + s.lon.toFixed(2) + '°E</span></p>';
      document.querySelectorAll('[data-site]').forEach((el) => el.classList.toggle('active', +el.dataset.site === i));
      svgEl.classList.add('picked');
    }
    show(selected);
    // Hover previews, click/Enter selects; leaving restores the selected site
    const siteOf = (e) => { const el = e.target.closest('[data-site]'); return el ? +el.dataset.site : -1; };
    $('#map').addEventListener('pointerover', (e) => { const i = siteOf(e); if (i >= 0) show(i); });
    $('.map-wrap').addEventListener('pointerleave', () => show(selected));
    $('#map').addEventListener('click', (e) => { const i = siteOf(e); if (i >= 0) { selected = i; show(i); } });
    $('#map').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const i = siteOf(e); if (i >= 0) { e.preventDefault(); selected = i; show(i); } } });
    $('#map').addEventListener('focusin', (e) => { const i = siteOf(e); if (i >= 0) show(i); });
  }

  // ------------------------------------------------------------ effects
  function scramble(nodes) {
    const glyphs = '01░▒▓<>/\\{}[]#*+=';
    nodes.forEach((n, wi) => {
      const final = n.textContent;
      if (reduced) return;
      n.style.width = n.offsetWidth + 'px'; n.style.whiteSpace = 'nowrap'; n.style.overflow = 'hidden'; n.style.verticalAlign = 'bottom';
      let frame = 0;
      const total = 18 + wi * 6;
      const iv = setInterval(() => {
        n.textContent = final.split('').map((ch, i) => (frame > total * (i / final.length) + wi * 3 ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join('');
        if (++frame > total + final.length) { n.textContent = final; n.style.width = n.style.whiteSpace = n.style.overflow = n.style.verticalAlign = ''; clearInterval(iv); }
      }, 40);
    });
  }

  function typeRoles(roles) {
    const el = $('#typed');
    if (!roles.length) return;
    if (reduced) { el.textContent = roles[0]; return; }
    let r = 0, i = 0, dir = 1;
    // the first role is already written into the page: hold it, then carry on typing
    const held = el.textContent === roles[0];
    if (held) { i = roles[0].length; dir = -1; }
    const tick = function () {
      const word = roles[r];
      i += dir;
      el.textContent = word.slice(0, i);
      let delay = dir > 0 ? 55 : 25;
      if (i === word.length) { dir = -1; delay = 1800; }
      if (i === 0 && dir < 0) { dir = 1; r = (r + 1) % roles.length; delay = 300; }
      setTimeout(tick, delay);
    };
    if (held) setTimeout(tick, 1800); else tick();
  }

  function countUp() {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const b = en.target, n = +b.dataset.count;
      io.unobserve(b);
      if (reduced) { b.textContent = n; return; }
      const t0 = performance.now();
      (function step(t) {
        const k = Math.min(1, (t - t0) / 900);
        b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }), { threshold: 0.6 });
    $$('[data-count]').forEach((b) => io.observe(b));
  }

  function reveal() {
    if (reduced || !('IntersectionObserver' in window)) { $$('.reveal').forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal:not(.in)').forEach((e) => io.observe(e));
  }

  function scrollSpy() {
    const links = $$('#navLinks a');
    const fill = $('#xpFill'), label = $('#xpLabel'), nav = $('#nav');
    function onScroll() {
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.min(100, Math.round((scrollY / max) * 100)) : 0;
      fill.style.width = pct + '%';
      label.textContent = 'XP ' + pct + '%';
      nav.classList.toggle('scrolled', scrollY > 20);
      let cur = '';
      SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el && !el.hidden && el.getBoundingClientRect().top < innerHeight * 0.35) cur = id; });
      links.forEach((a) => a.classList.toggle('active', a.dataset.sec === cur));
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Section kickers type themselves in when their section arrives. The full text stays in the page for
  // screen readers; only the visible copy is typed.
  function typeKickers() {
    if (reduced) return;
    $$('.sec-head .sec-kicker').forEach((el) => {
      const text = el.textContent;
      if (!text.trim()) return;
      el.innerHTML = '<span class="vh">' + esc(text) + '</span><span class="typed-k" aria-hidden="true">&nbsp;</span>';
      const out = el.lastChild;
      onView(el, () => {
        let i = 0;
        el.classList.add('typing');
        const iv = setInterval(() => {
          out.textContent = text.slice(0, ++i);
          if (i >= text.length) { clearInterval(iv); setTimeout(() => el.classList.remove('typing'), 900); }
        }, 45);
      }, 0.9);
    });
  }

  // The experience timeline fills like a pipe as it is scrolled through
  function timelineFlow() {
    const tl = $('#timeline');
    if (!tl) return;
    if (reduced) { tl.style.setProperty('--p', 1); return; }
    let queued = false;
    const update = () => {
      queued = false;
      const r = tl.getBoundingClientRect();
      tl.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height)).toFixed(3));
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  function tilt() {
    const card = $('#avatarCard');
    if (reduced || matchMedia('(pointer: coarse)').matches) return;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(900px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)';
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }

  // ------------------------------------------------------------ theme
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('mrj_theme', t); } catch (e) { /* ignore */ }
    if (avatar) avatar.setTheme(t);
    if (buddy) buddy.react('smile', 900);
    $('meta[name="theme-color"]').setAttribute('content', t === 'light' ? '#f3f5fa' : '#06080f');
  }
  const toggleTheme = () => setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light');

  // ------------------------------------------------------------ avatar
  function initAvatar() {
    const av = DATA.avatar || {};
    avatar = new window.PixelAvatar($('#scene'), $('#bubble'), { lines: av.lines });
    // the scene matches the page: day sky in light, night sky in dark
    avatar.setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    const rainBtn = $('#rainBtn'), shadesBtn = $('#shadesBtn');
    const rain = () => {
      const on = avatar.toggleRain(); rainBtn.setAttribute('aria-pressed', on);
      let layer = $('.rain-layer');
      if (on && !layer && !reduced) {
        layer = document.createElement('div'); layer.className = 'rain-layer'; layer.setAttribute('aria-hidden', 'true');
        let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
        layer.innerHTML = Array.from({ length: 36 }, () => '<i style="left:' + (rnd() * 100).toFixed(1) + '%;animation-duration:' + (0.7 + rnd() * 0.7).toFixed(2) + 's;animation-delay:-' + (rnd() * 1.4).toFixed(2) + 's"></i>').join('');
        $('#home').appendChild(layer);
      }
      requestAnimationFrame(() => document.body.classList.toggle('raining', !!on));
    };
    const shades = () => { const on = avatar.toggleShades(); shadesBtn.setAttribute('aria-pressed', on); if (buddy) buddy.shades = on; };
    $('#scene').addEventListener('click', () => avatar.poke());
    rainBtn.addEventListener('click', rain);
    shadesBtn.addEventListener('click', shades);
    $('#sayBtn').addEventListener('click', () => {
      const l = avatar.lines; avatar.lineIdx = (avatar.lineIdx + 1) % l.length; avatar.react('smile', 1500); avatar.say(l[avatar.lineIdx]);
    });
    return { rain, shades, poke: () => avatar.poke() };
  }

  // ------------------------------------------------------------ companion
  // A mini Joy docks in the corner once the hero is off-screen and comments on each section.
  let buddy = null;
  function initBuddy(actions) {
    const cfg = DATA.buddy || {};
    const el = $('#buddy');
    if (cfg.enabled === false) { el.remove(); return; }
    buddy = new window.PixelAvatar($('#buddyCanvas'), $('#buddyBubble'), { mini: true, autoTalk: false });
    const hero = $('#home');
    new IntersectionObserver(([en]) => el.classList.toggle('show', !en.isIntersecting), { threshold: 0.15 }).observe(hero);
    // phones: step out of the way while the page moves, so the mini Joy never sits on text being read
    if (matchMedia('(max-width: 640px)').matches) {
      let quietT = 0;
      addEventListener('scroll', () => { el.classList.add('quiet'); clearTimeout(quietT); quietT = setTimeout(() => el.classList.remove('quiet'), 700); }, { passive: true });
    }
    const said = {};
    const lines = cfg.sections || {};
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting || !el.classList.contains('show')) return;
      const id = en.target.id;
      if (!lines[id] || said[id]) return;
      said[id] = true;
      buddy.react(id === 'contact' ? 'smile' : 'wink', 1200);
      buddy.say(lines[id]);
    }), { threshold: 0.35 });
    SECTIONS.forEach(([id]) => { const s = document.getElementById(id); if (s && !s.hidden) io.observe(s); });
    let clickT = 0;
    $('#buddyBtn').addEventListener('click', () => {
      // single click = reaction, double click = command palette
      clearTimeout(clickT);
      clickT = setTimeout(() => buddy.poke(), 220);
    });
    $('#buddyBtn').addEventListener('dblclick', () => { clearTimeout(clickT); actions.palette(); });
  }

  // ------------------------------------------------------------ palette
  function initPalette(actions) {
    const ov = $('#palette'), input = $('#palIn'), list = $('#palList');
    const go = (id) => () => document.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    const cmds = SECTIONS.filter(([id]) => !document.getElementById(id).hidden).map(([id, l]) => ({ k: 'Go to ' + l, h: 'section', f: go(id) }))
      .concat([
        { k: 'Toggle light / dark theme', h: 'theme', f: toggleTheme },
        { k: 'Copy email address', h: primaryEmail(), f: () => copy(primaryEmail(), 'Email copied') },
        { k: 'Make it rain (flood mode)', h: 'avatar', f: actions.rain },
        { k: 'Put on sunglasses', h: 'avatar', f: actions.shades },
        { k: 'Say hi to Joy', h: 'avatar', f: () => { go('home')(); setTimeout(actions.poke, 400); } },
        { k: 'Print / save as PDF', h: 'cv', f: () => window.print() },
      ])
      .concat((DATA.tools || []).filter((t) => t.url && t.status !== 'soon').map((t) => ({ k: 'Open tool: ' + t.name, h: 'tool', f: () => { location.href = t.url; } })))
      .concat(DATA.links.filter((l) => l.url).map((l) => ({ k: 'Open ' + l.label, h: 'link', f: () => window.open(l.url, '_blank', 'noopener') })))
      .concat(DATA.publications.map((p) => ({ k: p.title, h: 'paper · ' + p.year, f: () => { go('research')(); state.query = p.title.split(' ').slice(0, 4).join(' '); $('#pubSearch').value = state.query; renderPubs(); } })));
    let sel = 0, shown = [];
    function draw() {
      const q = input.value.toLowerCase().trim();
      shown = cmds.filter((c) => !q || (c.k + ' ' + c.h).toLowerCase().includes(q)).slice(0, 9);
      sel = Math.min(sel, Math.max(0, shown.length - 1));
      list.innerHTML = shown.length ? shown.map((c, i) => '<li role="option" aria-selected="' + (i === sel) + '" data-i="' + i + '"><span>' + esc(c.k) + '</span><small class="mono">' + esc(c.h) + '</small></li>').join('') : '<li class="none mono">No matching command</li>';
    }
    let opener = null;
    function open() { opener = document.activeElement; ov.hidden = false; input.value = ''; sel = 0; draw(); setTimeout(() => input.focus(), 10); }
    function close() { if (ov.hidden) return; ov.hidden = true; if (opener && opener.focus) opener.focus(); opener = null; }
    function run(i) { const c = shown[i]; if (!c) return; close(); c.f(); }
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { sel = (sel + 1) % shown.length; draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % shown.length; draw(); e.preventDefault(); }
      else if (e.key === 'Enter') run(sel);
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    const cb = $('#cmdBtn'); if (cb) cb.addEventListener('click', open);
    actions.palette = open;
    addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ov.hidden ? open() : close(); }
      else if (e.key === 'Escape') { close(); closeModal(); }
    });
  }

  // ------------------------------------------------------------ modal
  let citeOpener = null;
  function closeModal() {
    const m = $('#citeModal');
    if (m.hidden) return;
    m.hidden = true;
    if (citeOpener && citeOpener.focus) citeOpener.focus();
    citeOpener = null;
  }
  function openModal(from) {
    citeOpener = from;
    const m = $('#citeModal');
    m.hidden = false;
    $('[data-close]', m).focus();
  }
  function initModal() {
    const m = $('#citeModal');
    m.addEventListener('click', (e) => {
      if (e.target === m || e.target.closest('[data-close]')) closeModal();
      const c = e.target.closest('[data-copy]');
      if (c) copy($('#' + c.dataset.copy).textContent, 'Citation copied');
    });
    m.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = $$('button, [href], [tabindex]:not([tabindex="-1"])', m).filter((el) => !el.disabled);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  // ------------------------------------------------------------ terminal
  function initTerminal(actions) {
    const body = $('#termBody'), input = $('#termIn');
    const p = DATA.profile;
    const cmds = {
      help: () => 'commands: whoami, email, papers, skills, quest, rain, theme, socials, clear',
      whoami: () => p.name + ' · ' + p.status,
      email: () => { copy(primaryEmail(), 'Email copied'); return primaryEmail() + '  (copied)'; },
      papers: () => DATA.publications.length + ' papers — latest: “' + DATA.publications[0].title + '”',
      skills: () => DATA.skills.map((s) => s.group + ': ' + s.items.slice(0, 3).join(', ')).join('\n'),
      quest: () => p.currentQuest,
      rain: () => { actions.rain(); return 'toggled precipitation ☔'; },
      theme: () => { toggleTheme(); return 'theme → ' + document.documentElement.getAttribute('data-theme'); },
      socials: () => DATA.links.filter((l) => l.url).map((l) => l.label + ': ' + l.url).join('\n') || 'none yet',
      sudo: () => 'nice try 🙂',
      clear: () => { body.innerHTML = ''; return null; },
    };
    $('#termForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim(); input.value = '';
      if (!v) return;
      const fn = cmds[v.toLowerCase().split(' ')[0]];
      const out = fn ? fn() : 'command not found: ' + v + " — try 'help'";
      if (out === null) return;
      body.insertAdjacentHTML('beforeend', '<p><span class="prompt">$</span> ' + esc(v) + '</p><p class="out">' + esc(out).replace(/\n/g, '<br>') + '</p>');
      body.scrollTop = body.scrollHeight;
    });
  }

  // ------------------------------------------------------------ boot
  // Opening a link such as /#tools: the browser jumps before the sections are built, and the content then
  // rendered above (publications, timeline) pushes the target down. Jump again once the page is laid out and
  // after the web fonts load, unless the visitor has already started scrolling.
  function jumpToHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el || el.hidden || id === 'home') return;
    let moved = false;
    const stop = () => { moved = true; };
    ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, stop, { once: true, passive: true }));
    const go = () => { if (!moved) el.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    requestAnimationFrame(() => requestAnimationFrame(go));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    if (document.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', () => setTimeout(go, 50), { once: true });
  }

  function boot(enabled) {
    const el = $('#boot');
    let seen = false;
    try { seen = sessionStorage.getItem('mrj_booted'); } catch (e) { /* ignore */ }
    if (!enabled || seen || reduced) { el.remove(); return; }
    try { sessionStorage.setItem('mrj_booted', '1'); } catch (e) { /* ignore */ }
    const lines = ['JOY.OS v2.6 — hydro edition', '> mounting river_basins/ ........ ok', '> loading CMIP6 ensembles ......... ok',
      '> calibrating SOBEK 1D/2D ......... ok', '> syncing satellite imagery ....... ok', '> spawning player_01 .............. ready'];
    const log = $('#bootLog'), fill = $('#bootFill');
    let i = 0, done = false;
    const finish = () => { if (done) return; done = true; el.classList.add('out'); setTimeout(() => el.remove(), 500); };
    const iv = setInterval(() => {
      log.textContent += lines[i] + '\n';
      fill.style.width = ((i + 1) / lines.length * 100) + '%';
      if (++i >= lines.length) { clearInterval(iv); setTimeout(finish, 350); }
    }, 170);
    el.addEventListener('click', finish);
    addEventListener('keydown', finish, { once: true });
  }

  // ------------------------------------------------------------ konami
  function konami(actions) {
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let pos = 0;
    addEventListener('keydown', (e) => {
      pos = e.key === code[pos] ? pos + 1 : (e.key === code[0] ? 1 : 0);
      if (pos === code.length) { pos = 0; actions.shades(); toast('Cheat code accepted · +10 style'); }
    });
  }

  // ------------------------------------------------------------ init
  function bindGlobal() {
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#menuBtn').addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      $('#menuBtn').setAttribute('aria-expanded', open);
    });
    $('#navLinks').addEventListener('click', () => document.body.classList.remove('menu-open'));
    // Both avatars look down and "read" while you type in search
    const reading = (on) => { if (avatar) avatar.setReading(on); if (buddy) buddy.setReading(on); };
    let readT = 0;
    $('#pubSearch').addEventListener('input', (e) => {
      state.query = e.target.value; renderPubs();
      reading(true); clearTimeout(readT); readT = setTimeout(() => reading(false), 1400);
    });
    $('#pubSearch').addEventListener('blur', () => reading(false));
    // A ripple spreads from the point where the cursor enters a card
    if (!reduced) document.addEventListener('pointerover', (e) => {
      const card = e.target.closest && e.target.closest('.card');
      if (!card || (e.relatedTarget && card.contains(e.relatedTarget)) || e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      card.classList.remove('ripple');
      requestAnimationFrame(() => card.classList.add('ripple'));
    }, { passive: true });
    $('#copyMailBtn').addEventListener('click', () => copy(primaryEmail(), 'Email copied'));
    $('#topLink').addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
    document.addEventListener('click', (e) => {
      const c = e.target.closest('[data-cite]');
      if (c) {
        const p = DATA.publications[+c.dataset.cite];
        $('#apaBox').textContent = apa(p); $('#bibBox').textContent = bibtex(p);
        openModal(c);
      }
      const t = e.target.closest('[data-tag]');
      if (t) { state.query = t.dataset.tag; $('#pubSearch').value = state.query; renderPubs(); }
      const ct = e.target.closest('[data-copytext]');
      if (ct) copy(ct.dataset.copytext, 'Credential ID copied');
    });
  }

  async function init() {
    $('#year').textContent = new Date().getFullYear();
    try { DATA = await load(); }
    catch (err) {
      document.getElementById('boot') && document.getElementById('boot').remove();
      document.documentElement.classList.add('ready');
      $('#main').innerHTML = '<section class="section"><div class="card"><h2>Content failed to load</h2><p class="muted">Could not read <code>data/content.json</code> (' + esc(err.message) +
        '). If you opened this file directly from disk, run it through a local web server instead — see README.md.</p></div></section>';
      return;
    }
    const settings = DATA.settings || (DATA.settings = {});
    // accepted / in-revision / preprint papers stay in the data but are only shown when switched on in admin
    if (!settings.showUnpublished) DATA.publications = (DATA.publications || []).filter((p) => p.status === 'published');
    boot(settings.bootScreen !== false);
    if (settings.flowBackground === false) document.body.classList.add('no-flow');
    $('#updated').textContent = (DATA.meta && DATA.meta.updated) || '';
    renderMeta(); renderNav(); renderHero(); renderStats(); renderMarquee(); renderFocus(); renderTools(); initAppDownload(); renderExperience(); renderGantt(); renderMap();
    renderPubTabs(); renderPubs(); renderSkills(); renderEducation(); renderLeadership(); renderContact();
    const actions = initAvatar();
    bindGlobal(); initShot(); initPalette(actions); initBuddy(actions); initModal(); initTerminal(actions); konami(actions);
    countUp(); reveal(); scrollSpy(); tilt(); typeKickers(); timelineFlow(); jumpToHash();
    document.documentElement.classList.add('ready');
    if (document.body.classList.contains('is-preview')) toast('Preview mode — showing your unsaved draft');
  }

  init();
})();
