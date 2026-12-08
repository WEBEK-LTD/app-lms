/* Exams › Import: brings the chosen Quiz Maker quizzes over one at a time, step by step, and shows the report. */
(function () {
  'use strict';
  var root = document.querySelector('[data-yq]');
  var cfg = window.yallaExamsImport;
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
  function opt(k) { var b = $('[data-yq-opt="' + k + '"]'); return !!(b && b.checked); }
  function boxes() { return $$('input[name="yq_quiz"]'); }
  function chosen() { return boxes().filter(function (b) { return b.checked; }); }
  function titleOf(box) { var t = box.parentNode.querySelector('.t'); return t ? t.textContent : '#' + box.value; }

  function count() {
    var n = chosen().length;
    $('[data-yq-chosen]').textContent = String(n);
    var all = $('[data-yq-all]');
    all.checked = n > 0 && n === boxes().length;
    all.indeterminate = n > 0 && n < boxes().length;
    $('[data-yq-note]').textContent = n ? fmt(T.chosen, n) : (opt('bank') || opt('settings') ? T.noQuiz : T.needQuiz);
  }
  $('[data-yq-all]').addEventListener('change', function () {
    var on = this.checked;
    boxes().forEach(function (b) { b.checked = on; });
    count();
  });
  root.addEventListener('change', function (e) { if (e.target.name === 'yq_quiz' || e.target.hasAttribute('data-yq-opt')) { count(); } });
  // Certificates for every passing result only make sense with results and certificates on.
  function deps() {
    var res = $('[data-yq-opt="results"]'), cert = $('[data-yq-opt="certs"]'), earned = $('[data-yq-opt="earned"]');
    cert.disabled = !res.checked;
    earned.disabled = !res.checked || !cert.checked;
  }
  root.addEventListener('change', function (e) { if (e.target.hasAttribute('data-yq-opt')) { deps(); } });
  deps();
  count();

  function post(data) {
    var body = new URLSearchParams();
    body.append('action', cfg.action);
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
    $('[data-yq-bar]').style.width = pct + '%';
    $('[data-yq-prog]').textContent = pct + '%';
  }
  function add(k, n) { sum[k] = (sum[k] || 0) + (parseInt(n, 10) || 0); }
  function drawSum() {
    var box = $('[data-yq-sum]');
    box.textContent = '';
    [['exams', T.s_exams], ['questions', T.s_questions], ['results', T.s_results], ['certificates', T.s_certificates]].forEach(function (s) {
      var c = el('div', 'yq-stat');
      c.appendChild(el('b', '', (sum[s[0]] || 0).toLocaleString()));
      c.appendChild(el('span', '', s[1]));
      box.appendChild(c);
    });
  }
  function row(title) {
    var r = el('div', 'yq-row');
    var h = el('div', 'h');
    h.appendChild(el('b', '', title));
    r.appendChild(h);
    var s = el('div', 's', T.working);
    r.appendChild(s);
    $('[data-yq-rows]').appendChild(r);
    return { el: r, head: h, line: s };
  }
  function link(r, href, label) {
    if (!href) { return; }
    var a = el('a');
    a.href = href;
    a.setAttribute('aria-label', label);
    a.title = label;
    var ic = $('template[data-yq-ic="pencil"]', document);
    if (ic) { a.appendChild(ic.content.cloneNode(true)); }
    r.head.appendChild(a);
  }
  function notes(r, list) {
    if (!list || !list.length) { return; }
    var d = el('details');
    d.appendChild(el('summary', '', fmt(T.notes, list.length)));
    var ul = el('ul');
    list.forEach(function (n) { ul.appendChild(el('li', '', n)); });
    d.appendChild(ul);
    r.el.appendChild(d);
  }
  function line(r, text) { r.el.appendChild(el('div', 's', text)); }

  /* ------------------------------------------------------------- steps */
  function bank(after, acc, r) {
    return post({ step: 'bank', after: after }).then(function (d) {
      acc.questions += d.questions || 0;
      acc.notes = acc.notes.concat(d.notes || []);
      tick(1);
      r.line.textContent = fmt(T.bankLine, acc.questions);
      if (!d.done) { return bank(d.next, acc, r); }
      add('questions', acc.questions);
      notes(r, acc.notes);
      drawSum();
      return acc;
    });
  }
  function results(box, r, after, acc, opts) {
    return post({ step: 'results', quiz: box.value, after: after, certificates: opts.certs ? 1 : '', earned: opts.earned ? 1 : '' }).then(function (d) {
      ['results', 'answers', 'already', 'certificates', 'guests', 'reviews'].forEach(function (k) { acc[k] = (acc[k] || 0) + (d[k] || 0); });
      acc.notes = (acc.notes || []).concat(d.notes || []);
      tick(1);
      if (!d.done) { return results(box, r, d.next, acc, opts); }
      add('results', acc.results);
      add('certificates', acc.certificates);
      var parts = [fmt(T.resultsLine, acc.results, acc.answers)];
      if (opts.certs) { parts.push(fmt(T.certsLine, acc.certificates)); }
      if (acc.reviews) { parts.push(fmt(T.reviewsLine, acc.reviews)); }
      if (acc.already) { parts.push(fmt(T.already, acc.already)); }
      line(r, parts.join(' · '));
      if (acc.guests) { line(r, fmt(T.guestsLine, acc.guests)); }
      return acc;
    });
  }
  function one(box, opts) {
    var r = row(titleOf(box));
    var count = parseInt(box.getAttribute('data-results'), 10) || 0;
    var collected = [];
    return post({ step: 'exam', quiz: box.value }).then(function (c) {
      tick(1);
      link(r, c.edit, T.edit);
      collected = collected.concat(c.notes || []);
      if (c.state === 'already') {
        r.line.textContent = T.wasImported;
      } else {
        add('exams', 1);
        add('questions', c.added);
        r.line.textContent = fmt(T.examLine, c.questions);
      }
      drawSum();
      if (!opts.results) {
        tick(Math.max(1, Math.ceil(count / cfg.batch)));
        return null;
      }
      return results(box, r, 0, {}, opts).then(function (acc) { collected = collected.concat(acc.notes || []); });
    }).then(function () {
      notes(r, collected.filter(function (n, i) { return collected.indexOf(n) === i; }));
      drawSum();
      box.checked = false;
      if (!box.parentNode.querySelector('.yl-tag.ok')) {
        box.parentNode.appendChild(el('span', 'yl-tag ok', T.imported));
      }
    }).catch(function (e) {
      r.el.classList.add('bad');
      r.line.textContent = e.message;
      if (e.fatal) { throw e; }
    });
  }

  function start() {
    if (running) { return; }
    var list = chosen();
    var opts = { bank: opt('bank'), results: opt('results'), certs: opt('results') && opt('certs'), earned: opt('results') && opt('certs') && opt('earned'), settings: opt('settings') };
    if (!list.length && !opts.bank && !opts.settings) { $('[data-yq-note]').textContent = T.needQuiz; return; }
    running = true;
    sum = {};
    done = 0;
    total = 2 + (opts.bank ? Math.max(1, Math.ceil(cfg.questions / cfg.batch)) : 0) + list.reduce(function (n, b) { return n + 1 + Math.max(1, Math.ceil((parseInt(b.getAttribute('data-results'), 10) || 0) / cfg.batch)); }, 0);
    var go = $('[data-yq-go]');
    go.disabled = true;
    $('[data-yq-report]').hidden = false;
    $('[data-yq-rows]').textContent = '';
    $('[data-yq-after]').hidden = true;
    drawSum();
    tick(0);
    if (window.matchMedia && window.matchMedia('(max-width: 1100px)').matches) {
      $('[data-yq-report]').scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    var parts = ['exams'];
    if (opts.settings) { parts.push('settings'); }
    if (opts.bank) { parts.push('questions'); }
    if (opts.results) { parts.push('results'); }
    var chain = post({ step: 'start', settings: opts.settings ? 1 : '' }).then(function (s) {
      tick(1);
      if (opts.settings) {
        var r = row(T.settingsRow);
        r.line.textContent = fmt(T.settingsLine, s.settings || 0);
      }
      if (opts.bank) {
        return bank(0, { questions: 0, notes: [] }, row(T.bankRow));
      }
      return null;
    });
    list.forEach(function (b) { chain = chain.then(function () { return one(b, opts); }); });
    chain.then(function () {
      return post({ step: 'finish', parts: parts.join(',') }).then(function () {
        tick(1);
        $('[data-yq-prog]').textContent = T.done;
        $('[data-yq-after]').hidden = false;
      });
    }).catch(function (e) {
      $('[data-yq-prog]').textContent = e.message || T.stopped;
    }).then(function () {
      running = false;
      go.disabled = false;
      count();
    });
  }
  $('[data-yq-go]').addEventListener('click', start);
  window.addEventListener('beforeunload', function (e) {
    if (running) { e.preventDefault(); e.returnValue = ''; }
  });
})();
