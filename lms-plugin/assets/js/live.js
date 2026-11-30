/* Yalla LMS live classes on the learning page: start times in the student's
 * own time zone (Western digits), the countdown, the Join button that opens
 * shortly before the start, and the recording. Joining or watching marks the
 * class complete on the server. */
(function () {
  'use strict';
  var C = window.yallaLive;
  if (!C || typeof C !== 'object') return;
  var T = C.i18n || {};

  function fmt(s, v) { return String(s || '').replace('%s', v).replace('%d', v); }
  function locale() {
    var l = (document.documentElement.getAttribute('lang') || 'en').split('-u-')[0];
    try { return Intl.DateTimeFormat.supportedLocalesOf([l]).length ? l + '-u-nu-latn' : 'en-u-nu-latn'; } catch (e) { return 'en-u-nu-latn'; }
  }
  var LOC = locale();
  function when(iso, style) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var o = style === 'long'
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' };
    try { return new Intl.DateTimeFormat(LOC, o).format(d); } catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }
  // Every start time on the page (course content list and the class card).
  document.querySelectorAll('time[data-yl-local]').forEach(function (t) {
    var s = when(t.getAttribute('datetime'), t.getAttribute('data-yl-local'));
    if (s) t.textContent = s;
  });

  var box = document.querySelector('[data-yl-live]');
  if (!box) return;
  var id = parseInt(box.getAttribute('data-id'), 10);
  var start = Date.parse(box.getAttribute('data-start')), opens = Date.parse(box.getAttribute('data-opens')), ends = Date.parse(box.getAttribute('data-ends'));
  var tz = box.querySelector('[data-yl-tz]');
  try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (tz && z) tz.textContent = z.replace(/_/g, ' '); } catch (e) {}

  var join = box.querySelector('[data-yl-join]'), count = box.querySelector('[data-yl-count]'), label = box.querySelector('[data-yl-live-label]'), msg = box.querySelector('[data-yl-live-msg]');
  function say(text, link) {
    if (!msg) return;
    msg.textContent = text || '';
    if (link) {
      var a = document.createElement('a');
      a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = link;
      msg.appendChild(document.createTextNode(' ')); msg.appendChild(a);
    }
    msg.hidden = !text;
  }
  function span(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), out = [];
    if (d) out.push(fmt(T.d || '%dd', d));
    if (d || h) out.push(fmt(T.h || '%dh', h));
    out.push(fmt(T.m || '%dm', m));
    if (!d && !h) out.push(fmt(T.s || '%ds', s % 60));
    return out.join(' ');
  }
  function tick() {
    var now = Date.now();
    if (!join) return;
    if (now >= ends) { join.disabled = true; if (count) count.textContent = T.ended || ''; return; }
    if (now >= start) { join.disabled = false; if (label) label.textContent = T.liveNow || ''; if (count) count.textContent = ''; }
    else if (now >= opens) { join.disabled = false; if (count) count.textContent = fmt(T.startsIn, span(start - now)); }
    else { join.disabled = true; if (count) count.textContent = fmt(T.opensIn, span(opens - now)); }
    setTimeout(tick, now >= opens ? 1000 : Math.min(30000, Math.max(1000, opens - now)));
  }
  if (!isNaN(start) && !isNaN(opens) && !isNaN(ends)) tick();

  // Only https links from the server are opened, in a new tab.
  function safe(url) { try { var u = new URL(String(url)); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; } }
  function post(path) {
    return fetch(C.rest + id + '/' + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: '{}' })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }
  function open(btn, path) {
    // Open the tab now (inside the click) so pop-up blockers allow it, then point it at the link.
    var w = window.open('', '_blank');
    btn.disabled = true; say(T.joining);
    post(path).then(function (d) {
      var url = safe(d && d.url);
      btn.disabled = false;
      if (!url) { if (w) w.close(); say(T.network); return; }
      if (w) { try { w.opener = null; } catch (e) {} w.location.href = url; say(''); } else { say(T.popup, url); }
      if (typeof d.pct === 'number') box.classList.add('done');
    }).catch(function (d) {
      if (w) w.close();
      btn.disabled = false; say((d && typeof d.message === 'string' && d.message) || T.network);
    });
  }
  box.addEventListener('click', function (e) {
    var j = e.target.closest('[data-yl-join]');
    if (j && !j.disabled) { open(j, 'join'); return; }
    var r = e.target.closest('[data-yl-recording]');
    if (r && !r.disabled) open(r, 'recording');
  });
})();
