/**
 * Integrations screens (Exam settings › Integrations, an exam's payments and
 * integrations, Exam orders): tests, list pickers, copy buttons, rows of
 * ranges and fields shown only with others. No HTML is built from strings.
 */
(function () {
  'use strict';
  var cfg = window.yallaExamsWp6 || {};
  var __ = (window.wp && wp.i18n && wp.i18n.__) || function (s) { return s; };

  function api(method, path) {
    return fetch(cfg.rest + path, {
      method: method,
      credentials: 'same-origin',
      headers: { 'X-WP-Nonce': cfg.nonce, 'Accept': 'application/json' }
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error((d && d.message) || __('Something went wrong. Try again.', 'yalla-exams'));
        return d;
      });
    });
  }

  function say(box, ok, text) {
    if (!box) return;
    while (box.firstChild) box.removeChild(box.firstChild);
    var s = document.createElement('span');
    s.className = ok === null ? '' : (ok ? 'ok' : 'b');
    s.textContent = text;
    box.appendChild(s);
  }

  /* ---------------------------------------------------------- show_if */
  function value(form, key) {
    var els = form.querySelectorAll('[name="s[' + key + ']"]'), v = null;
    Array.prototype.forEach.call(els, function (e) {
      if (e.type === 'checkbox' || e.type === 'radio') {
        if (e.checked) v = e.type === 'checkbox' ? true : e.value;
        else if (v === null && e.type === 'checkbox') v = false;
      } else if (v === null) {
        v = e.type === 'hidden' ? (e.value === '1' ? true : (e.value === '0' ? false : e.value)) : e.value;
      }
    });
    return v;
  }
  function showIf(form) {
    Array.prototype.forEach.call(form.querySelectorAll('[data-ye-show-if]'), function (row) {
      var want = {};
      try { want = JSON.parse(row.getAttribute('data-ye-show-if')) || {}; } catch (e) { want = {}; }
      var ok = true;
      Object.keys(want).forEach(function (k) {
        var v = value(form, k);
        if (v === null) return;
        if (Array.isArray(want[k])) { if (want[k].map(String).indexOf(String(v)) < 0) ok = false; }
        else if (typeof want[k] === 'boolean') { if (!!v !== want[k]) ok = false; }
        else if (String(v) !== String(want[k])) ok = false;
      });
      row.hidden = !ok;
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-yw-form]'), function (f) {
    f.addEventListener('change', function () { showIf(f); });
    showIf(f);
  });

  /* ------------------------------------------------------------ clicks */
  var seq = 0;
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-yw-copy],[data-yw-test],[data-yw-load],[data-yw-add],[data-yw-rm],[data-yw-open]');
    if (!t) return;

    if (t.hasAttribute('data-yw-copy')) {
      var text = t.getAttribute('data-yw-copy');
      var done = function () {
        var lab = t.querySelector('span');
        if (!lab) return;
        var was = lab.textContent;
        lab.textContent = __('Copied', 'yalla-exams');
        setTimeout(function () { lab.textContent = was; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      return;
    }

    if (t.hasAttribute('data-yw-test')) {
      var out = t.closest('section') && t.closest('section').querySelector('[data-yw-out]');
      t.disabled = true;
      say(out, null, __('Testing…', 'yalla-exams'));
      api('POST', 'test/' + encodeURIComponent(t.getAttribute('data-yw-test'))).then(function (d) {
        say(out, !!d.ok, d.message || '');
      }, function (err) { say(out, false, err.message); }).then(function () { t.disabled = false; });
      return;
    }

    if (t.hasAttribute('data-yw-load')) {
      var src = t.getAttribute('data-yw-load');
      var pick = t.closest('.yw-pick');
      var note = pick && pick.querySelector('.yw-note');
      if (pick && !note) { note = document.createElement('span'); note.className = 'yw-note'; note.setAttribute('role', 'status'); pick.appendChild(note); }
      t.disabled = true;
      say(note, null, __('Loading…', 'yalla-exams'));
      api('GET', 'lists/' + encodeURIComponent(src) + '?refresh=1').then(function (d) {
        var items = (d && d.items) || [];
        Array.prototype.forEach.call(document.querySelectorAll('select[data-yw-remote="' + src + '"]'), function (sel) {
          var cur = sel.value;
          while (sel.options.length > 1) sel.remove(1);
          items.forEach(function (it) { sel.add(new Option(it.name, it.id, false, it.id === cur)); });
          if (cur && sel.value !== cur) sel.add(new Option(cur, cur, true, true));
        });
        say(note, true, items.length ? __('Lists loaded.', 'yalla-exams') : __('No lists found.', 'yalla-exams'));
      }, function (err) { say(note, false, err.message); }).then(function () { t.disabled = false; });
      return;
    }

    if (t.hasAttribute('data-yw-add')) {
      var wrap = t.closest('[data-yw-rows]');
      var tpl = wrap && wrap.querySelector('template');
      var list = wrap && wrap.querySelector('.yw-rl');
      if (!tpl || !list) return;
      var row = tpl.content.firstElementChild.cloneNode(true);
      var n = 'n' + Date.now().toString(36) + (seq++);
      Array.prototype.forEach.call(row.querySelectorAll('[name]'), function (i) { i.setAttribute('name', i.getAttribute('name').replace('__i__', n)); });
      list.appendChild(row);
      var first = row.querySelector('input:not([type=checkbox])');
      if (first) first.focus();
      return;
    }

    if (t.hasAttribute('data-yw-rm')) {
      var r = t.closest('.yw-r');
      if (r) r.parentNode.removeChild(r);
      return;
    }

    if (t.hasAttribute('data-yw-open')) {
      var p = document.querySelector('[data-yw-panel="' + t.getAttribute('data-yw-open') + '"]');
      if (!p) return;
      p.hidden = !p.hidden;
      if (!p.hidden) { var i = p.querySelector('input:not([type=hidden])'); if (i) i.focus(); }
    }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-yw-confirm]');
    if (f && !window.confirm(f.getAttribute('data-yw-confirm'))) e.preventDefault();
  });
})();
