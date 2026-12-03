/* Yalla Admin › Translations: lists the texts of a part (Yalla LMS or the theme) in one language and
   saves the site's own wording as soon as a field is left. Every text is set with textContent / value. */
(function () {
  'use strict';
  var C = window.yallaI18n || {};
  var T = C.i18n || {};
  // Translating one item: "Start from the original" fills the empty fields with the original text.
  var copy = document.querySelector('[data-yli-copy]');
  if (copy) {
    copy.addEventListener('click', function () {
      document.querySelectorAll('[data-yli-edit] [data-yli-orig]').forEach(function (f) {
        if (!f.value) f.value = f.getAttribute('data-yli-orig') || '';
      });
      var src = document.querySelector('[data-yli-orig-editor]');
      if (src) {
        var ta = document.getElementById('yli_content');
        var ed = window.tinymce && window.tinymce.get('yli_content');
        if (ed && !ed.isHidden() && !ed.getContent()) {
          ed.setContent(src.value);
        } else if (ta && !ta.value) {
          ta.value = src.value;
        }
      }
    });
  }
  var list = document.querySelector('[data-yli-list]');
  if (!list) return;
  var pager = document.querySelector('[data-yli-pager]');
  var statsBox = document.querySelector('[data-yli-stats]');
  var search = document.querySelector('[data-yli-search]');
  var show = document.querySelector('[data-yli-show]');
  var start = {};
  try { start = JSON.parse((document.getElementById('yli-start') || {}).textContent || '{}'); } catch (e) { start = {}; }
  var state = { locale: start.locale || 'ar', domain: start.domain || 'yalla-lms', page: 1, search: '', show: 'all', forms: 2, nums: [], rtl: false };
  var seq = 0;

  function fmt(s, a) {
    var i = 0;
    return String(s || '').replace(/%(?:(\d)\$)?d/g, function (m, n) { return String(a[n ? +n - 1 : i++]); });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }
  function post(action, data) {
    var body = new URLSearchParams();
    body.append('action', action);
    body.append('nonce', C.nonce || '');
    Object.keys(data).forEach(function (k) {
      var v = data[k];
      if (Array.isArray(v)) { v.forEach(function (x) { body.append(k + '[]', x); }); } else { body.append(k, v); }
    });
    return fetch(C.ajax, { method: 'POST', credentials: 'same-origin', body: body }).then(function (r) {
      return r.json().then(function (j) { if (!j || !j.success) throw new Error((j && j.data && j.data.message) || 'error'); return j.data; });
    });
  }
  function syncForms() {
    document.querySelectorAll('[data-yli-locale]').forEach(function (i) { i.value = state.locale; });
    document.querySelectorAll('[data-yli-domain]').forEach(function (i) { i.value = state.domain; });
    try {
      var u = new URL(window.location.href);
      u.searchParams.set('locale', state.locale);
      u.searchParams.set('domain', state.domain);
      window.history.replaceState(null, '', u.toString());
    } catch (e) { /* the address stays as it was */ }
  }
  function drawStats(s) {
    statsBox.textContent = '';
    if (!s) return;
    var pct = s.total ? Math.round((s.translated / s.total) * 100) : 0;
    var bar = el('span', 'yli-meter');
    var fill = el('i');
    fill.style.width = pct + '%';
    bar.appendChild(fill);
    statsBox.appendChild(bar);
    statsBox.appendChild(el('span', '', fmt(T.statDone, [s.translated, s.total])));
    if (s.edited) statsBox.appendChild(el('span', 'yl-tag ok', fmt(T.statMine, [s.edited])));
  }
  function placeholders(s) {
    return /%(\d\$)?[sd]/.test(s);
  }
  function formLabel(i) {
    var nums = state.nums[i] || '';
    return String(T.form || '').replace('%s', nums + (nums.split(',').length >= 3 ? '…' : ''));
  }

  function row(r) {
    var box = el('div', 'yli-row' + (r.mine ? ' is-mine' : ''));
    var src = el('div', 'yli-src');
    src.appendChild(el('span', 'yli-lbl', T.original));
    var s = el('div', 'yli-text', r.source);
    s.setAttribute('dir', 'ltr');
    s.setAttribute('lang', 'en');
    src.appendChild(s);
    if (r.plural) {
      var p = el('div', 'yli-text yli-sub', r.plural);
      p.setAttribute('dir', 'ltr');
      src.appendChild(p);
    }
    if (r.context) src.appendChild(el('span', 'yl-tag', T.context + ': ' + r.context));
    var shippedText = (r.shipped || []).filter(function (x) { return x; });
    var sh = el('div', 'yli-shipped');
    sh.appendChild(el('span', 'yli-lbl', T.shipped));
    if (shippedText.length) {
      shippedText.forEach(function (x) {
        var d = el('div', 'yli-text', x);
        d.setAttribute('dir', 'auto');
        sh.appendChild(d);
      });
    } else {
      sh.appendChild(el('div', 'yli-text yli-none', T.none));
    }
    src.appendChild(sh);
    box.appendChild(src);

    var ed = el('div', 'yli-edit');
    var head = el('div', 'yli-edit-hd');
    head.appendChild(el('span', 'yli-lbl', T.yours));
    var status = el('span', 'yli-status');
    status.setAttribute('aria-live', 'polite');
    head.appendChild(status);
    var undo = el('button', 'yl-btn ghost yli-undo', T.undo);
    undo.type = 'button';
    undo.hidden = !r.mine;
    head.appendChild(undo);
    ed.appendChild(head);

    var n = r.plural ? Math.max(2, state.forms) : 1;
    var fields = [];
    for (var i = 0; i < n; i++) {
      if (n > 1) {
        var lab = el('span', 'yli-form');
        var parts = String(T.form || '%s').split('%s');
        var nums = el('bdi', '', (state.nums[i] || '') + ((state.nums[i] || '').split(',').length >= 3 ? '…' : ''));
        nums.setAttribute('dir', 'ltr');
        lab.appendChild(document.createTextNode(parts[0] || ''));
        lab.appendChild(nums);
        lab.appendChild(document.createTextNode(parts.slice(1).join('%s')));
        ed.appendChild(lab);
      }
      var ta = el('textarea', 'yl-field yli-input');
      ta.rows = Math.min(6, Math.max(1, Math.ceil((r.source.length || 1) / 60)));
      ta.setAttribute('dir', state.rtl ? 'rtl' : 'auto');
      ta.setAttribute('aria-label', T.yours + (n > 1 ? ' (' + formLabel(i) + ')' : ''));
      ta.placeholder = (r.shipped && r.shipped[i]) || (i === 0 ? r.source : r.plural) || '';
      ta.value = (r.mine && r.mine[i]) || '';
      fields.push(ta);
      ed.appendChild(ta);
    }
    if (placeholders(r.source)) ed.appendChild(el('p', 'yli-hint', T.keepCodes));
    box.appendChild(ed);

    var last = JSON.stringify(fields.map(function (f) { return f.value; }));
    function save() {
      var vals = fields.map(function (f) { return f.value; });
      var now = JSON.stringify(vals);
      if (now === last) return;
      status.className = 'yli-status';
      status.textContent = T.saving;
      post('yalla_lms_i18n_save', {
        domain: state.domain, locale: state.locale, key: r.key,
        value: n > 1 ? vals : vals[0]
      }).then(function (d) {
        last = now;
        r.mine = d.mine;
        box.classList.toggle('is-mine', !!d.mine);
        undo.hidden = !d.mine;
        status.className = 'yli-status ok';
        status.textContent = T.saved;
        drawStats(d.stats);
      }).catch(function () {
        status.className = 'yli-status bad';
        status.textContent = T.notSaved;
      });
    }
    fields.forEach(function (f) {
      f.addEventListener('blur', save);
      f.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); save(); }
      });
    });
    undo.addEventListener('click', function () {
      fields.forEach(function (f) { f.value = ''; });
      save();
    });
    return box;
  }

  function drawPager(total) {
    pager.textContent = '';
    var pages = Math.max(1, Math.ceil(total / 40));
    if (pages < 2) return;
    var prev = el('button', 'yl-btn', T.prev);
    prev.type = 'button';
    prev.disabled = state.page <= 1;
    prev.addEventListener('click', function () { state.page--; load(true); });
    var next = el('button', 'yl-btn', T.next);
    next.type = 'button';
    next.disabled = state.page >= pages;
    next.addEventListener('click', function () { state.page++; load(true); });
    pager.appendChild(prev);
    pager.appendChild(el('span', 'yl-mut', fmt(T.page, [state.page, pages])));
    pager.appendChild(next);
  }

  function load(toTop) {
    var my = ++seq;
    list.setAttribute('aria-busy', 'true');
    list.textContent = '';
    list.appendChild(el('p', 'yli-msg', T.loading));
    post('yalla_lms_i18n_list', {
      domain: state.domain, locale: state.locale, search: state.search, show: state.show, page: state.page
    }).then(function (d) {
      if (my !== seq) return;
      state.forms = d.forms || 2;
      state.nums = d.nums || [];
      state.rtl = !!d.rtl;
      list.textContent = '';
      if (!d.rows.length) list.appendChild(el('p', 'yli-msg', T.empty));
      d.rows.forEach(function (r) { list.appendChild(row(r)); });
      drawStats(d.stats);
      drawPager(d.total);
      if (toTop) list.scrollIntoView({ block: 'start' });
    }).catch(function () {
      if (my !== seq) return;
      list.textContent = '';
      list.appendChild(el('p', 'yli-msg bad', T.failed));
    }).then(function () {
      if (my === seq) list.removeAttribute('aria-busy');
    });
  }

  document.querySelectorAll('[data-yli-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-yli-lang]').forEach(function (x) {
        x.classList.toggle('on', x === b);
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
      });
      state.locale = b.getAttribute('data-yli-lang');
      state.page = 1;
      syncForms();
      load();
    });
  });
  document.querySelectorAll('[data-yli-domain-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-yli-domain-pick]').forEach(function (x) { x.classList.toggle('on', x === b); });
      state.domain = b.getAttribute('data-yli-domain-pick');
      state.page = 1;
      syncForms();
      load();
    });
  });
  var timer = 0;
  search.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { state.search = search.value; state.page = 1; load(); }, 300);
  });
  show.addEventListener('change', function () { state.show = show.value; state.page = 1; load(); });
  var imp = document.querySelector('[data-yli-import]');
  if (imp) imp.addEventListener('change', function () { if (imp.files && imp.files.length) imp.form.submit(); });

  syncForms();
  load();
})();
