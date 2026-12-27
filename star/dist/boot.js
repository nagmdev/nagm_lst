// Runs in <head>, before first paint. A file, not inline, so the Content
// Security Policy can refuse every inline script.

// The saved theme, so a dark-mode visitor never sees a white flash.
try {
  var t = localStorage.getItem('nagm_theme');
  if (t === 'dark' || (t !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
} catch (e) { /* storage blocked */ }

// A person's email and a secret way back (an invite link, /invite/<token>,
// or a one-time page) leave the address before any tag can read it: Google
// Ads, the Meta pixel and Google Analytics report the address bar as it is
// (seen on production). They are kept in this browser, and the address says
// "stashed" (src/utils/returnTo.ts reads them back). No storage, no change:
// the invite must still work.
try {
  var q = new URLSearchParams(location.search), moved = {}, any = false;
  var em = q.get('email');
  if (em && em !== 'stashed') { moved.email = em; q.set('email', 'stashed'); any = true; }
  var back = q.get('returnTo');
  if (back && back !== 'stashed' && /\/(invite|p|reset-password)\//i.test(back)) { moved.returnTo = back; q.set('returnTo', 'stashed'); any = true; }
  if (any) {
    var kept = {};
    try { kept = JSON.parse(localStorage.getItem('nagm.stash') || '{}') || {}; } catch (e) { kept = {}; }
    if (moved.email) kept.email = moved.email;
    if (moved.returnTo) kept.returnTo = moved.returnTo;
    kept.t = Date.now();
    localStorage.setItem('nagm.stash', JSON.stringify(kept));
    history.replaceState(history.state, '', location.pathname + '?' + q.toString() + location.hash);
  }
} catch (e) { /* storage blocked: the address keeps them */ }

// Errors from browser extensions and console snippets (VM scripts) are not the page's.
window.addEventListener('error', function (e) {
  if (e.filename && e.filename.indexOf('VM') !== -1) { e.preventDefault(); return false; }
});

// Google Tag Manager's dataLayer, before gtm.js (loaded async right after) reads it.
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
window.gtag('js', new Date());
window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
