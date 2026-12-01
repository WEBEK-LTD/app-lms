/* Yalla Admin › SEO: the Auto SEO scanner (in batches, with progress and the list of what was filled). */
(function () {
  'use strict';
  var C = window.yallaSeo || {};
  var T = C.i18n || {};
  var box = document.querySelector('[data-ys-scan]');
  if (!box) return;
  var start = box.querySelector('[data-ys-start]');
  var msg = box.querySelector('[data-ys-msg]');
  var bar = box.querySelector('[data-ys-bar]');
  var fill = bar ? bar.querySelector('span') : null;
  var list = box.querySelector('[data-ys-list]');
  var busy = false;

  function fmt(s, a) { return String(s || '').replace(/%(\d)\$d/g, function (m, n) { return String(a[+n - 1]); }); }
  function fields() {
    return Array.prototype.map.call(box.querySelectorAll('.ys-fields input:checked'), function (i) { return i.value; });
  }
  function addItem(it) {
    var li = document.createElement('li');
    var b = document.createElement('b');
    b.textContent = it.title || '';
    b.setAttribute('dir', 'auto');
    li.appendChild(b);
    (it.keys || []).forEach(function (k) {
      var tag = document.createElement('span');
      tag.className = 'yl-tag ok';
      tag.textContent = T[k] || k;
      li.appendChild(tag);
    });
    if (it.edit) {
      var a = document.createElement('a');
      try {
        var u = new URL(String(it.edit), window.location.href);
        if (u.origin === window.location.origin) { a.href = u.href; } // dom-sink-ok: same-origin edit link from the server
      } catch (e) { return; }
      a.textContent = T.edit || 'Edit';
      li.appendChild(a);
    }
    list.appendChild(li);
  }
  function stop(text) {
    busy = false;
    start.disabled = false;
    if (msg) msg.textContent = text;
  }
  function step(phase, offset, f, seen) {
    var body = new FormData();
    body.append('action', 'yalla_lms_seo_scan');
    body.append('nonce', C.nonce || '');
    body.append('phase', phase);
    body.append('offset', String(offset));
    body.append('fields', f.join(','));
    fetch(C.ajax, { method: 'POST', credentials: 'same-origin', body: body })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.success) { stop(T.failed || 'Failed.'); return; }
        var d = res.data;
        (d.items || []).forEach(addItem);
        if (d.items && d.items.length) list.hidden = false;
        var total = Math.max(1, d.total || 1);
        var pct = d.done ? 100 : Math.min(99, Math.round(100 * (d.phase === phase ? d.offset : total) / total));
        if (fill) fill.style.width = pct + '%';
        var run = d.run || {};
        if (msg) msg.textContent = (T.running || '') + ' ' + fmt(T.progress || '%1$d of %2$d', [run.items || 0, d.done ? (run.items || 0) : seen + total]);
        if (d.done) {
          var filled = (run.title || 0) + (run.desc || 0) + (run.kw || 0) + (run.alt || 0);
          stop(filled ? (T.done || 'Done.') + ' ' + [run.title ? run.title + ' ' + (T.title || '') : '', run.desc ? run.desc + ' ' + (T.desc || '') : '', run.kw ? run.kw + ' ' + (T.kw || '') : '', run.alt ? run.alt + ' ' + (T.alt || '') : ''].filter(Boolean).join(' · ') : (T.nothing || 'Nothing was missing.'));
          return;
        }
        step(d.phase, d.offset, f, d.phase !== phase ? seen + total : seen);
      })
      .catch(function () { stop(T.failed || 'Failed.'); });
  }
  function run() {
    if (busy) return;
    var f = fields();
    if (!f.length) { if (msg) msg.textContent = T.pickOne || ''; return; }
    busy = true;
    start.disabled = true;
    list.replaceChildren();
    list.hidden = true;
    if (bar) bar.hidden = false;
    if (fill) fill.style.width = '2%';
    if (msg) msg.textContent = T.running || '';
    step('posts', 0, f, 0);
  }
  start.addEventListener('click', run);
  if (box.getAttribute('data-autorun') && !start.disabled) run();
})();
