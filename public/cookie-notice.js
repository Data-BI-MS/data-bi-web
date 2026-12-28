// This preference is solely a first-party, non-identifying functional cookie.
// No advertising, optional analytics or profiling scripts are loaded.
(() => {
  'use strict';
  const name = 'dbi_cookie_notice';
  const version = '2026-12-27-v2';
  const notice = document.getElementById('cookie-notice');
  const save = document.getElementById('cookie-save');
  const noSave = document.getElementById('cookie-without-save');
  const settings = document.getElementById('cookie-settings');
  if (!notice || !save || !noSave || !settings) return;
  function getPreference() {
    try {
      const item = document.cookie.split(';').map(r => r.trim()).find(r => r.startsWith(name + '='));
      if (!item) return false;
      const raw = decodeURIComponent(item.slice(name.length + 1));
      const [v, choice, date] = raw.split('|');
      const timestamp = Date.parse(date);
      return v === version && choice === 'necessary' && Number.isFinite(timestamp) && timestamp <= Date.now() && Date.now() - timestamp < 365 * 86400000;
    } catch { return false; }
  }
  const opts = '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  // When the form enters the viewport, keep the notice in the page flow below it.
  const form = document.getElementById('contact-form');
  if (form && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      notice.classList.toggle('below-contact', entry.isIntersecting || entry.boundingClientRect.top < 0);
    }).observe(form);
  }
  const show = () => { notice.hidden = false; };
  const close = () => { notice.hidden = true; };
  save.addEventListener('click', () => {
    try { document.cookie = name + '=' + encodeURIComponent(version + '|necessary|' + new Date().toISOString()) + '; Max-Age=31536000' + opts; } catch {}
    close();
  });
  noSave.addEventListener('click', () => {
    try { document.cookie = name + '=; Max-Age=0' + opts; } catch {}
    close();
  });
  settings.addEventListener('click', () => { show(); noSave.focus(); });
  // The policy must be readable without the notice covering it. Visiting it is not consent.
  const onCookiePolicy = /^\/cookies(?:\.html)?\/?$/.test(location.pathname);
  if (!onCookiePolicy && !getPreference()) show();
})();
