/* Yalla Admin › Import: moves the chosen Tutor LMS courses one at a time, step by step, and shows the report. */
(function () {
  'use strict';
  var root = document.querySelector('[data-yi]');
  var cfg = window.yallaImport;
  if (!root || !cfg) { return; }
  var T = cfg.i18n || {};
  var running = false;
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
  function boxes() { return $$('input[name="yi_course"]'); }
  function chosen() { return boxes().filter(function (b) { return b.checked; }); }
  function titleOf(box) { var t = box.parentNode.querySelector('.t'); return t ? t.textContent : '#' + box.value; }

  function count() {
    var n = chosen().length;
    $('[data-yi-chosen]').textContent = String(n);
    var all = $('[data-yi-all]');
    all.checked = n > 0 && n === boxes().length;
    all.indeterminate = n > 0 && n < boxes().length;
    $('[data-yi-note]').textContent = n ? fmt(T.chosen, n) : T.needCourse;
  }
  $('[data-yi-all]').addEventListener('change', function () {
    var on = this.checked;
    boxes().forEach(function (b) { b.checked = on; });
    count();
  });
  root.addEventListener('change', function (e) { if (e.target.name === 'yi_course') { count(); } });
  count();

  function post(data) {
    var body = new URLSearchParams();
    body.append('action', 'yalla_lms_import_step');
    body.append('_ajax_nonce', cfg.nonce);
    Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
    return fetch(cfg.ajax, { method: 'POST', credentials: 'same-origin', body: body })
      .then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) {
          if (j && j.success) { return j.data; }
          var msg = j && j.data && j.data.message ? j.data.message : T.stopped;
          var err = new Error(msg);
          err.fatal = !j || r.status >= 500 || r.status === 403;
          throw err;
        });
      }, function () { var e = new Error(T.stopped); e.fatal = true; throw e; });
  }

  /* ------------------------------------------------------------ report */
  var sum = {};
  var done = 0, total = 1;
  function tick(n) {
    done += n || 1;
    var pct = Math.min(100, Math.round(done * 100 / Math.max(1, total)));
    $('[data-yi-bar]').style.width = pct + '%';
    $('[data-yi-prog]').textContent = pct + '%';
  }
  function add(k, n) { sum[k] = (sum[k] || 0) + (parseInt(n, 10) || 0); }
  function drawSum() {
    var box = $('[data-yi-sum]');
    box.textContent = '';
    [['courses', T.s_courses], ['lessons', T.s_lessons], ['exams', T.s_exams], ['questions', T.s_questions], ['enrolled', T.s_enrolled], ['attempts', T.s_attempts]].forEach(function (s) {
      var c = el('div', 'yi-stat');
      c.appendChild(el('b', '', (sum[s[0]] || 0).toLocaleString()));
      c.appendChild(el('span', '', s[1]));
      box.appendChild(c);
    });
  }
  function row(title) {
    var r = el('div', 'yi-row');
    var h = el('div', 'h');
    h.appendChild(el('b', '', title));
    r.appendChild(h);
    var s = el('div', 's', T.working);
    r.appendChild(s);
    $('[data-yi-rows]').appendChild(r);
    return { el: r, head: h, line: s };
  }
  function link(r, href, label) {
    if (!href) { return; }
    var a = el('a');
    a.href = href;
    a.setAttribute('aria-label', label);
    a.title = label;
    var ic = $('template[data-yi-ic="pencil"]', document);
    if (ic) { a.appendChild(ic.content.cloneNode(true)); }
    r.head.appendChild(a);
  }
  function notes(r, list) {
    if (!list || !list.length) { return; }
    var d = el('details');
    d.appendChild(el('summary', '', fmt(T.notes, list.length)));
    var ul = el('ul');
    list.forEach(function (n) { ul.appendChild(el('li', n.kind === 'price' ? 'price' : '', n.text)); });
    d.appendChild(ul);
    if (list.some(function (n) { return n.kind === 'price'; })) { d.open = true; }
    r.el.appendChild(d);
  }
  function line(r, text) { r.el.appendChild(el('div', 's', text)); }

  /* ------------------------------------------------------------- steps */
  function people(box, r, offset, acc) {
    return post({ step: 'people', course: box.value, offset: offset }).then(function (d) {
      ['enrolled', 'already', 'skipped', 'lessons', 'attempts', 'submissions', 'completed'].forEach(function (k) { acc[k] = (acc[k] || 0) + (d[k] || 0); });
      tick(1);
      if (!d.done) { return people(box, r, d.next, acc); }
      add('enrolled', acc.enrolled);
      add('attempts', acc.attempts);
      line(r, fmt(T.peopleLine, acc.enrolled, acc.lessons, acc.attempts, acc.completed) + (acc.already ? ' · ' + fmt(T.already, acc.already) : '') + (acc.skipped ? ' · ' + fmt(T.skipped, acc.skipped) : ''));
      return acc;
    });
  }
  function one(box, opts) {
    var r = row(titleOf(box));
    var students = parseInt(box.getAttribute('data-students'), 10) || 0;
    return post({ step: 'content', course: box.value }).then(function (c) {
      tick(1);
      link(r, c.edit, T.edit);
      if (c.state === 'already') {
        r.line.textContent = T.wasMoved;
      } else {
        add('courses', 1);
        add('lessons', c.lessons);
        add('exams', c.exams);
        add('questions', c.questions);
        r.line.textContent = fmt(T.contentLine, c.lessons, c.exams, c.questions, c.assignments);
      }
      notes(r, c.notes);
      drawSum();
      var next = Promise.resolve();
      if (opts.people) {
        next = next.then(function () { return people(box, r, 0, {}); });
      } else {
        tick(Math.max(1, Math.ceil(students / cfg.batch)));
      }
      if (opts.community) {
        next = next.then(function () {
          return post({ step: 'community', course: box.value }).then(function (m) {
            tick(1);
            if (m.reviews || m.questions || m.replies || m.announcements) {
              line(r, fmt(T.communityLine, m.reviews, m.questions + m.replies, m.announcements));
            }
          });
        });
      } else {
        tick(1);
      }
      return next.then(function () {
        drawSum();
        box.checked = false;
        if (!box.parentNode.querySelector('.yl-tag.ok')) {
          box.parentNode.appendChild(el('span', 'yl-tag ok', T.moved));
        }
      });
    }).catch(function (e) {
      r.el.classList.add('bad');
      r.line.textContent = e.message;
      if (e.fatal) { throw e; }
    });
  }

  function start() {
    if (running) { return; }
    var list = chosen();
    if (!list.length) { $('[data-yi-note]').textContent = T.needCourse; return; }
    var opts = { people: $('[data-yi-people]').checked, community: $('[data-yi-community]').checked };
    running = true;
    sum = {};
    done = 0;
    total = 1 + list.reduce(function (n, b) { return n + 2 + Math.max(1, Math.ceil((parseInt(b.getAttribute('data-students'), 10) || 0) / cfg.batch)); }, 0);
    var go = $('[data-yi-go]');
    go.disabled = true;
    $('[data-yi-report]').hidden = false;
    $('[data-yi-rows]').textContent = '';
    $('[data-yi-after]').hidden = true;
    drawSum();
    tick(0);
    if (window.matchMedia && window.matchMedia('(max-width: 1100px)').matches) {
      $('[data-yi-report]').scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    var chain = Promise.resolve();
    list.forEach(function (b) { chain = chain.then(function () { return one(b, opts); }); });
    chain.then(function () {
      return post({ step: 'finish' }).then(function () {
        tick(1);
        $('[data-yi-prog]').textContent = T.done;
        $('[data-yi-after]').hidden = false;
      });
    }).catch(function (e) {
      $('[data-yi-prog]').textContent = e.message || T.stopped;
    }).then(function () {
      running = false;
      go.disabled = false;
      count();
    });
  }
  $('[data-yi-go]').addEventListener('click', start);
  window.addEventListener('beforeunload', function (e) {
    if (running) { e.preventDefault(); e.returnValue = ''; }
  });
})();
