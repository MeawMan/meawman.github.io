/* The Apps page: theme switch and the MeawLearn version check. */
(function () {
  'use strict';

  // MeawLearn: the page says "Coming soon" until the app's server confirms a version is open for download
  const APP_SERVER = 'https://meawlearn-access.meawlearn.workers.dev';
  async function initAppDownload() {
    const box = document.getElementById('appGet'); if (!box || !window.fetch) return;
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

  document.getElementById('themeBtn').addEventListener('click', () => {
    const root = document.documentElement, t = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', t);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', t === 'light' ? '#f3f5fa' : '#06080f');
    try { localStorage.setItem('mrj_theme', t); } catch (e) { /* ignore */ }
  });
  document.getElementById('year').textContent = new Date().getFullYear();
  initAppDownload();
})();
