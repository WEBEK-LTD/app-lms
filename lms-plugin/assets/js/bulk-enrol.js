/* Yalla Admin › Students › Enrol students: builds the list (search, paste, CSV file), sends it in batches, shows the report. */
(function () {
  'use strict';
  var root = document.querySelector('[data-ye]');
  var cfg = window.yallaEnrol;
  if (!root || !cfg) { return; }
  var T = cfg.i18n || {};
  var people = [];           // { key, id, email, phone, name }
  var keys = {};
  var running = false;
  var report = [];           // rows from the server
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text != null) { n.textContent = String(text); }
    return n;
  }
  function fmt(s) {
    var a = Array.prototype.slice.call(arguments, 1), i = 0;
    return String(s || '').replace(/%(\d+\$)?d|%(\d+\$)?s/g, function (m, p1, p2) {
      var pos = p1 || p2;
      return String(pos ? a[parseInt(pos, 10) - 1] : a[i++]);
    });
  }
  function mode() { var r = $('input[name="ye_mode"]:checked'); return r ? r.value : 'enrol'; }
  function chosen() { return $$('input[name="ye_course"]:checked').map(function (c) { return parseInt(c.value, 10); }); }
  function titleOf(id) {
    var c = $('input[name="ye_course"][value="' + parseInt(id, 10) + '"]');
    var t = c ? c.parentNode.querySelector('.t') : null;
    return t ? t.textContent : '#' + id;
  }

  /* ------------------------------------------------------------ the list */
  function keyOf(p) {
    if (p.id) { return 'u' + p.id; }
    if (p.email) { return 'e' + p.email.toLowerCase(); }
    return 'p' + String(p.phone || '').replace(/\D+/g, '');
  }
  // Every key a person answers to: the account, the email and the phone digits, so the same
  // student found by search and pasted by email is in the list once.
  var alias = {};
  function aliases(p) {
    var a = [];
    if (p.id) { a.push('u' + p.id); }
    if (p.email) { a.push('e' + String(p.email).toLowerCase()); }
    var d = String(p.phone || '').replace(/\D+/g, '');
    if (d.length >= 7) { a.push('p' + d); }
    return a;
  }
  function add(p) {
    var k = keyOf(p);
    var a = aliases(p);
    if (k.length < 2 || keys[k] || a.some(function (x) { return alias[x]; })) { return false; }
    p.key = k;
    keys[k] = p;
    a.forEach(function (x) { alias[x] = k; });
    people.push(p);
    return true;
  }
  function forget(p) {
    delete keys[p.key];
    aliases(p).forEach(function (x) { if (alias[x] === p.key) { delete alias[x]; } });
  }
  function drop(k) {
    if (!keys[k]) { return; }
    forget(keys[k]);
    people = people.filter(function (p) { return p.key !== k; });
    draw();
  }
  function label(p) {
    return [p.name, p.email, p.phone].filter(function (x) { return x; }).join(' · ');
  }
  var SHOW = 300;
  function draw() {
    var box = $('[data-ye-list]');
    box.replaceChildren();
    people.slice(0, SHOW).forEach(function (p) {
      var chip = el('span', 'ye-chip');
      chip.appendChild(el('span', 'n', label(p)));
      var x = el('button', 'x');
      x.type = 'button';
      x.setAttribute('aria-label', T.remove || 'Remove');
      var ic = $('template[data-ye-ic="x"]');
      if (ic && ic.content.firstElementChild) { x.appendChild(ic.content.firstElementChild.cloneNode(true)); } else { x.textContent = 'x'; }
      x.addEventListener('click', function () { drop(p.key); });
      chip.appendChild(x);
      box.appendChild(chip);
    });
    if (people.length > SHOW) { box.appendChild(el('span', 'ye-more', '+' + (people.length - SHOW))); }
    $('[data-ye-count]').textContent = String(people.length);
    note();
  }
  function note() {
    var n = $('[data-ye-note]');
    if (n) { n.textContent = fmt(T.chosen, chosen().length) + ' · ' + fmt(T.ready, people.length); }
    $('[data-ye-chosen]').textContent = String(chosen().length);
  }

  /* ------------------------------------------------- reading pasted text */
  var EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
  function cells(line) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else { q = !q; } continue; }
      if (!q && (ch === ',' || ch === ';' || ch === '\t')) { out.push(cur); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur);
    return out.map(function (c) { return c.trim(); }).filter(function (c) { return c !== ''; });
  }
  function parse(text, skipTitles) {
    var lines = String(text || '').replace(/^﻿/, '').split(/\r\n|\n|\r/);
    var got = [];
    lines.forEach(function (line, i) {
      var cs = cells(line);
      if (!cs.length) { return; }
      var p = { email: '', phone: '', name: '' };
      var names = [];
      cs.forEach(function (c) {
        if (!p.email && EMAIL.test(c)) { p.email = c; return; }
        var d = c.replace(/[^\d]/g, '');
        if (!p.phone && /^[+\d\s\-().]+$/.test(c) && d.length >= 7 && d.length <= 16) { p.phone = c; return; }
        names.push(c);
      });
      p.name = names.join(' ').slice(0, 120);
      if (!p.email && !p.phone) {
        // A row of column titles, or a line with neither: kept as a line the report marks, unless it's the titles.
        if (skipTitles && i === 0) { return; }
        if (!p.name) { return; }
        p.email = p.name; p.name = ''; // Shown as "Not an email or phone number".
      }
      got.push(p);
    });
    return got;
  }
  function addMany(list) {
    var n = 0;
    list.forEach(function (p) { if (add(p)) { n++; } });
    draw();
    return n;
  }

  /* ------------------------------------------------------------ sources */
  $$('input[name="ye_src"]').forEach(function (r) {
    r.addEventListener('change', function () {
      $$('[data-ye-src]').forEach(function (b) { b.hidden = b.getAttribute('data-ye-src') !== r.value; });
    });
  });
  var take = $('[data-ye-take]');
  if (take) {
    take.addEventListener('click', function () {
      var ta = $('[data-ye-paste]');
      addMany(parse(ta.value, false));
      ta.value = '';
    });
  }
  var file = $('[data-ye-file]');
  if (file) {
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      var msg = $('[data-ye-file-msg]');
      if (!f) { return; }
      var rd = new FileReader();
      rd.onload = function () {
        var list = parse(rd.result, true);
        var n = addMany(list);
        msg.textContent = fmt(T.fromFile, n);
        file.value = '';
      };
      rd.onerror = function () { msg.textContent = T.fileRead || ''; };
      rd.readAsText(f);
    });
  }
  // Search for students who have accounts.
  var q = $('[data-ye-q]'), found = $('[data-ye-found]'), timer = 0, seq = 0;
  function showFound(list) {
    found.replaceChildren();
    if (!list.length) { found.appendChild(el('div', 'ye-none', T.noMatch)); return; }
    list.forEach(function (p) {
      var row = el('div', 'ye-hit');
      var t = el('div', 't');
      t.appendChild(el('b', '', p.name));
      t.appendChild(el('span', '', [p.email, p.phone].filter(function (x) { return x; }).join(' · ')));
      row.appendChild(t);
      var have = aliases(p).some(function (x) { return alias[x]; });
      var b = el('button', 'yl-btn', have ? T.added : T.add);
      b.type = 'button';
      b.disabled = have;
      b.addEventListener('click', function () {
        if (add({ id: p.id, name: p.name, email: p.email, phone: p.phone })) { draw(); }
        b.textContent = T.added; b.disabled = true;
      });
      row.appendChild(b);
      found.appendChild(row);
    });
  }
  if (q) {
    q.addEventListener('input', function () {
      clearTimeout(timer);
      var v = q.value.trim();
      if (v.length < 2) { found.replaceChildren(); return; }
      timer = setTimeout(function () {
        var my = ++seq;
        found.replaceChildren(el('div', 'ye-none', T.searching));
        fetch(cfg.ajax + '?action=yalla_lms_enrol_people&_ajax_nonce=' + encodeURIComponent(cfg.nonce) + '&q=' + encodeURIComponent(v), { credentials: 'same-origin' })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (my === seq) { showFound(j && j.success ? j.data.people : []); } })
          .catch(function () { if (my === seq) { found.replaceChildren(el('div', 'ye-none', T.stopped)); } });
      }, 300);
    });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); } });
  }

  /* ------------------------------------------------------- courses, mode */
  var filter = $('[data-ye-filter]');
  if (filter) {
    filter.addEventListener('input', function () {
      var v = filter.value.trim().toLowerCase();
      $$('.ye-course').forEach(function (c) { c.hidden = v !== '' && c.getAttribute('data-title').indexOf(v) === -1; });
    });
  }
  $$('input[name="ye_course"]').forEach(function (c) { c.addEventListener('change', note); });
  function syncMode() {
    var m = mode();
    var h = $('template[data-ye-hint="' + m + '"]');
    $('[data-ye-mode-hint]').textContent = h ? h.content.textContent : '';
    $('[data-ye-create-row]').hidden = m === 'remove';
    $$('[data-ye-go-label]').forEach(function (s) { s.hidden = s.getAttribute('data-ye-go-label') !== m; });
  }
  $$('input[name="ye_mode"]').forEach(function (r) { r.addEventListener('change', syncMode); });

  /* ------------------------------------------------------------- the run */
  var ST = { enrolled: 'st_enrolled', already: 'st_already', removed: 'st_removed', not_enrolled: 'st_not_enrolled', failed: 'st_failed' };
  var PS = { created: 'p_created', not_found: 'p_not_found', invalid: 'p_invalid', failed: 'p_failed' };
  function resultText(r) {
    if (!r.user) { return T[PS[r.person]] || r.person; }
    var parts = Object.keys(r.courses || {}).map(function (cid) {
      return (Object.keys(r.courses).length > 1 ? titleOf(cid) + ': ' : '') + (T[ST[r.courses[cid]]] || r.courses[cid]);
    });
    return (r.person === 'created' ? T.p_created + ' · ' : '') + parts.join(' · ');
  }
  function summary() {
    var c = {};
    report.forEach(function (r) {
      if (!r.user || r.person === 'created') { c['p_' + r.person] = (c['p_' + r.person] || 0) + 1; }
      Object.keys(r.courses || {}).forEach(function (cid) { var k = 'st_' + r.courses[cid]; c[k] = (c[k] || 0) + 1; });
    });
    var box = $('[data-ye-sum]');
    box.replaceChildren();
    Object.keys(c).forEach(function (k) {
      var it = el('div', 'ye-stat ' + k);
      it.appendChild(el('b', '', c[k]));
      it.appendChild(el('span', '', T[k] || k));
      box.appendChild(it);
    });
  }
  function addRows(rows) {
    var box = $('[data-ye-rows]');
    rows.forEach(function (r) {
      report.push(r);
      var bad = !r.user || Object.keys(r.courses || {}).some(function (k) { return r.courses[k] === 'failed'; });
      var row = el('div', 'ye-row' + (bad ? ' bad' : ''));
      row.appendChild(el('b', '', r.label || '—'));
      row.appendChild(el('span', '', resultText(r)));
      box.appendChild(row);
    });
    summary();
  }
  function progress(done, total) {
    $('[data-ye-prog]').textContent = fmt(T.progress, done, total);
    $('[data-ye-bar]').style.width = (total ? Math.round(done * 100 / total) : 0) + '%';
  }
  function send(m, courses, chunk) {
    var fd = new FormData();
    fd.append('action', 'yalla_lms_enrol_run');
    fd.append('_ajax_nonce', cfg.nonce);
    fd.append('mode', m);
    courses.forEach(function (c) { fd.append('courses[]', String(c)); });
    fd.append('people', JSON.stringify(chunk.map(function (p) { return p.id ? { id: p.id } : { email: p.email, phone: p.phone, name: p.name }; })));
    fd.append('create', $('[data-ye-create]').checked ? '1' : '');
    fd.append('notify', $('[data-ye-notify]').checked ? '1' : '');
    return fetch(cfg.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) {
      return r.json().catch(function () { return null; });
    });
  }
  var go = $('[data-ye-go]');
  go.addEventListener('click', function () {
    if (running) { return; }
    var m = mode(), courses = chosen();
    if (!courses.length) { window.alert(T.needCourse); return; }
    if (!people.length) { window.alert(T.needPeople); return; }
    if (m === 'remove' && !window.confirm(fmt(T.confirmOff, people.length, courses.length))) { return; }
    var list = people.slice(), total = list.length, done = 0, size = parseInt(cfg.batch, 10) || 50;
    running = true;
    go.disabled = true;
    report = [];
    $('[data-ye-rows]').replaceChildren();
    $('[data-ye-sum]').replaceChildren();
    $('[data-ye-csv]').hidden = true;
    var rep = $('[data-ye-report]');
    rep.hidden = false;
    progress(0, total);
    function next() {
      if (done >= total) { finish(T.done); return; }
      var chunk = list.slice(done, done + size);
      send(m, courses, chunk).then(function (j) {
        if (!j || !j.success) { finish(j && j.data && j.data.message ? j.data.message : T.stopped); return; }
        addRows(j.data.rows || []);
        done += chunk.length;
        // People done leave the list, so starting again continues with the rest.
        chunk.forEach(forget);
        people = people.filter(function (p) { return keys[p.key]; });
        draw();
        progress(done, total);
        next();
      }).catch(function () { finish(T.stopped); });
    }
    function finish(msg) {
      running = false;
      go.disabled = false;
      $('[data-ye-prog]').textContent = fmt(T.progress, done, total) + ' · ' + msg;
      $('[data-ye-csv]').hidden = !report.length;
    }
    next();
  });

  /* --------------------------------------------------------- CSV report */
  function csvCell(v) {
    v = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(v)) { v = "'" + v; } // Spreadsheets don't run it as a formula.
    return '"' + v.replace(/"/g, '""') + '"';
  }
  $('[data-ye-csv]').addEventListener('click', function () {
    var lines = [[T.person, T.result].map(csvCell).join(',')];
    report.forEach(function (r) { lines.push([r.label, resultText(r)].map(csvCell).join(',')); });
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'enrolment-report.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });

  /* ---------------------------------------------------------------- start */
  try { addMany(JSON.parse(root.getAttribute('data-first') || '[]')); } catch (e) { /* nothing to add */ }
  syncMode();
  draw();
})();
