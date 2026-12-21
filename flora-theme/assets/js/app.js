/**
 * Yalla Flora — the app bar on Android phones (module app).
 * Never on the first screen of a first visit: it waits for a scroll past
 * the first screen, or for a later page. Closing it keeps it away 30 days.
 */
(function () {
  'use strict';
  var bar = document.querySelector('[data-yf-app-bar]');
  if (!bar || !/Android/i.test(navigator.userAgent || '')) return;
  var KEY_OFF = 'yf-app-bar-off', KEY_VIEWS = 'yf-app-views', DAYS = 30;
  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  var off = parseInt(get(KEY_OFF) || '0', 10);
  if (off && Date.now() - off < DAYS * 864e5) return;
  var views = parseInt(get(KEY_VIEWS) || '0', 10) + 1;
  set(KEY_VIEWS, String(views));
  var shown = false;
  function show() {
    if (shown) return;
    shown = true;
    bar.hidden = false;
    document.documentElement.classList.add('yf-has-app-bar');
    window.removeEventListener('scroll', onScroll);
  }
  function onScroll() { if (window.scrollY > window.innerHeight) show(); }
  bar.querySelector('[data-yf-app-bar-close]').addEventListener('click', function () {
    bar.hidden = true;
    document.documentElement.classList.remove('yf-has-app-bar');
    set(KEY_OFF, String(Date.now()));
  });
  if (views > 1) show();
  else window.addEventListener('scroll', onScroll, { passive: true });
})();
