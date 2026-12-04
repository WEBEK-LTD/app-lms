/* Yalla Exams: shared helpers of the authoring screens (window.yeKit).
 * Boot data: window.yallaExamBuilder (printed by Admin\Builder::print_boot()). */
(function () {
  'use strict';
  var i18n = window.wp && wp.i18n;
  var __ = i18n ? i18n.__ : function (s) { return s; };
  var _n = i18n ? i18n._n : function (a, b, n) { return n === 1 ? a : b; };
  var sprintf = i18n ? i18n.sprintf : function (s) { var a = arguments, i = 1; return String(s).replace(/%(\d\$)?[sd]/g, function () { return a[i++]; }); };
  function B() { return window.yallaExamBuilder || {}; }

  // Icon paths come from the plugin's own icon set (includes/core/icons.php).
  function icon(n, s) { var sz = s || 18; return '<svg class="yl-ic" width="' + sz + '" height="' + sz + '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">' + ((B().icons || {})[n] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
  function txt(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function has(o, k) { return o != null && Object.prototype.hasOwnProperty.call(o, k); }
  // Only pages of this site, over http(s).
  function sameSite(u) {
    try { var x = new URL(String(u || ''), window.location.href); return x.origin === window.location.origin && /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
  }
  function httpUrl(u) {
    try { var x = new URL(String(u || ''), window.location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
  }
  function go(u) { var s = sameSite(u); if (s) window.location.href = s; } // dom-sink-ok: sameSite() returns same-origin http(s) only

  function api(method, path, body, root) {
    var isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    var h = { 'X-WP-Nonce': B().nonce };
    if (!isForm) h['Content-Type'] = 'application/json';
    return fetch((root || B().rest) + path, {
      method: method, credentials: 'same-origin', headers: h,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) { d = d || {}; d.status = r.status; throw d; } return d; }, function () { throw { message: __('The site sent an unexpected answer. Try again.', 'yalla-exams') }; }); });
  }

  var toastT;
  function toast(msg, bad) {
    var t = document.querySelector('.yb-toast');
    if (!t) { t = document.createElement('div'); t.className = 'yb-toast'; (document.querySelector('.yl-root') || document.body).appendChild(t); }
    t.textContent = msg; t.className = 'yb-toast show' + (bad ? ' bad' : '');
    t.setAttribute('role', bad ? 'alert' : 'status');
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'yb-toast'; }, bad ? 6000 : 2600);
  }
  function fail(e, fallback) { toast((e && e.message) || fallback || __('That didn’t work. Try again.', 'yalla-exams'), true); }

  function media(opts, done) {
    if (!window.wp || !wp.media) { toast(__('The media library could not load.', 'yalla-exams'), true); return; }
    var f = wp.media({ title: opts.title, library: opts.type ? { type: opts.type } : {}, multiple: false, button: { text: __('Use this', 'yalla-exams') } });
    f.on('select', function () { var a = f.state().get('selection').first().toJSON(); done({ id: a.id, url: (a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url), name: a.filename || a.title || '', full: a.url }); });
    f.open();
  }

  var lastFocus = null;
  function modal(title, body, actions, wide) {
    closeModal();
    lastFocus = document.activeElement;
    var m = document.createElement('div');
    m.className = 'yb-modal ye-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', title);
    m.innerHTML = '<div class="yb-modal-in' + (wide ? ' wide' : '') + '"><header><b>' + esc(title) + '</b><button type="button" class="yb-ib" data-close aria-label="' + esc(__('Close', 'yalla-exams')) + '">' + icon('x', 18) + '</button></header><div class="yb-modal-body">' + body + '</div><footer>' + actions + '</footer></div>';
    (document.querySelector('.yl-root') || document.body).appendChild(m);
    m.addEventListener('mousedown', function (e) { if (e.target === m) closeModal(); });
    m.querySelector('[data-close]').addEventListener('click', closeModal);
    // Keep the focus inside the dialog.
    m.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(m.querySelectorAll('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"]),[contenteditable=true]'), function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    var first = m.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea,[contenteditable=true]'); setTimeout(function () { (first || m.querySelector('[data-close]')).focus(); }, 30);
    return m;
  }
  function closeModal() { var m = document.querySelector('.ye-modal'); if (m) { m.remove(); if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); } }

  function seg(attr, options, cur, extra) {
    return '<div class="yb-seg ye-seg" role="radiogroup">' + options.map(function (o) {
      var on = String(cur) === String(o[0]);
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" ' + attr + ' data-v="' + esc(o[0]) + '"' + (extra || '') + '>' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }

  // Drag to reorder rows inside a list (rows carry data-i). onMove(from, to).
  function sortable(list, rowSel, onMove) {
    var from = null;
    Array.prototype.forEach.call(list.querySelectorAll(rowSel), function (row) {
      row.addEventListener('dragstart', function (e) {
        if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); return; }
        from = +row.getAttribute('data-i'); row.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(from)); e.stopPropagation();
      });
      row.addEventListener('dragend', function () { row.classList.remove('dragging'); marks(); from = null; });
      row.addEventListener('dragover', function (e) {
        if (from === null) return; e.preventDefault(); e.stopPropagation(); marks();
        var r = row.getBoundingClientRect(); row.classList.add(e.clientY < r.top + r.height / 2 ? 'drop-before' : 'drop-after');
      });
      row.addEventListener('drop', function (e) {
        if (from === null) return; e.preventDefault(); e.stopPropagation();
        var to = +row.getAttribute('data-i'), r = row.getBoundingClientRect();
        if (e.clientY >= r.top + r.height / 2) to++;
        if (to > from) to--;
        var f = from; from = null; marks();
        if (to !== f) onMove(f, to);
      });
    });
    function marks() { Array.prototype.forEach.call(list.querySelectorAll('.drop-before,.drop-after'), function (x) { x.classList.remove('drop-before', 'drop-after'); }); }
  }
  function move(arr, from, to) { var x = arr.splice(from, 1)[0]; arr.splice(to, 0, x); }

  function copy(text) {
    var done = function () { toast(__('Copied', 'yalla-exams')); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { window.prompt(__('Copy this:', 'yalla-exams'), text); });
    else window.prompt(__('Copy this:', 'yalla-exams'), text);
  }

  function randomCode(len) { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = '', n = len || 8, r = new Uint8Array(n); (window.crypto || window.msCrypto).getRandomValues(r); for (var i = 0; i < n; i++) c += a[r[i] % a.length]; return c; }

  // A file the browser saves (text made here, never HTML).
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain' }), a = document.createElement('a');
    a.download = name; a.rel = 'noopener';
    var u = URL.createObjectURL(blob); a.setAttribute('href', u); // dom-sink-ok: a blob: address made from our own text
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 500);
  }

  // Reads a small CSV text into rows (quotes, commas, semicolons, new lines in quotes).
  function csv(text) {
    text = String(text || '').replace(/^﻿/, '');
    var first = text.split(/\r?\n/)[0] || '', sep = (first.split(';').length > first.split(',').length) ? ';' : ',';
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"') q = true;
      else if (ch === sep || ch === '\t') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  // The read-only notice (no licence).
  function lockNote() {
    var b = B();
    if (!b.readOnly) return '';
    var msg = b.licence === 'expired' || b.licence === 'suspended'
      ? __('Your Yallapp plan for Yalla Exams has ended, so nothing here can be changed until you renew it. Published exams keep working.', 'yalla-exams')
      : __('Yalla Exams isn’t activated on this site, so nothing here can be changed. Published exams keep working.', 'yalla-exams');
    return '<div class="yb-ro ye-lock" role="status">' + icon('lock', 16) + '<span>' + esc(msg) + '</span>' + (b.licenceUrl ? '<a class="yb-link" href="' + esc(sameSite(b.licenceUrl)) + '">' + esc(__('Activation', 'yalla-exams')) + '</a>' : '') + '</div>';
  }

  // The library tabs (question bank, tags, custom fields, exam categories, import and export).
  function libNav(cur) {
    var l = B().library || [];
    if (l.length < 2) return '';
    return '<nav class="ye-libnav" aria-label="' + esc(__('Library', 'yalla-exams')) + '">' + l.map(function (x) {
      return '<a href="' + esc(sameSite(x.url)) + '" class="' + (x.view === cur ? 'on' : '') + '"' + (x.view === cur ? ' aria-current="page"' : '') + '>' + esc(x.label) + '</a>';
    }).join('') + '</nav>';
  }

  window.yeKit = {
    __: __, _n: _n, sprintf: sprintf, B: B, icon: icon, esc: esc, clone: clone, txt: txt, num: num, has: has,
    sameSite: sameSite, httpUrl: httpUrl, go: go, api: api, toast: toast, fail: fail, media: media,
    modal: modal, closeModal: closeModal, seg: seg, sortable: sortable, move: move, copy: copy,
    randomCode: randomCode, download: download, csv: csv, lockNote: lockNote, libNav: libNav
  };
})();
