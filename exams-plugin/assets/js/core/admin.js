/* Yalla Exams admin shell (used when Yalla LMS isn't active): menu drawer, theme, settings search, colour pickers, confirmations, rows, media, order, sounds. */
(function () {
  'use strict';
  var root = document.querySelector('.yl-root');
  if (!root) return;
  document.documentElement.classList.add('yl-html');
  var AT = (window.yallaExamsAdmin && window.yallaExamsAdmin.i18n) || { failed: 'Failed.' };

  // Phones: wide tables stack each row (CSS), with each cell labelled by its column's heading (text only).
  root.querySelectorAll('table.yl-tbl:not(.yl-courses)').forEach(function (tbl) {
    var heads = [];
    tbl.querySelectorAll('thead tr:first-child th').forEach(function (th) {
      var n = parseInt(th.getAttribute('colspan'), 10) || 1, t = (th.textContent || '').replace(/\s+/g, ' ').trim();
      for (var i = 0; i < n; i++) heads.push(i ? '' : t);
    });
    if (!heads.length) return;
    tbl.classList.add('yl-stack');
    tbl.querySelectorAll('tbody tr').forEach(function (tr) {
      var col = 0;
      Array.prototype.forEach.call(tr.children, function (td) {
        if (heads[col] && !td.hasAttribute('data-label')) td.setAttribute('data-label', heads[col]);
        col += parseInt(td.getAttribute('colspan'), 10) || 1;
      });
    });
  });

  // Phones: the side menu opens as a drawer.
  var menuBtn = root.querySelector('[data-yl-menu]'), side = root.querySelector('#yl-side');
  if (menuBtn && side) {
    var setMenu = function (open) {
      side.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var first = side.querySelector('a'); if (first) first.focus(); }
    };
    menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!side.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (side.classList.contains('open') && !side.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && side.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  }

  // Light or dark: Settings › Yalla Admin › Admin Theme, unless this browser switched it since.
  // A switch is kept only while the setting stays the same, so changing the setting always shows.
  var baseTheme = root.dataset.ylTheme || 'dark';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  var pick = baseTheme;
  try {
    var saved = JSON.parse(localStorage.getItem('yl-exams-admin-theme') || 'null');
    if (saved && saved.base === baseTheme && (saved.theme === 'light' || saved.theme === 'dark')) pick = saved.theme;
  } catch (e) {}
  var applyTheme = function () { root.dataset.ylTheme = pick === 'auto' ? (mq && mq.matches ? 'light' : 'dark') : pick; };
  applyTheme();
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (pick === 'auto') applyTheme(); });
  var toggle = root.querySelector('[data-yl-theme-toggle]');
  if (toggle) {
    toggle.addEventListener('click', function () {
      pick = root.dataset.ylTheme === 'light' ? 'dark' : 'light';
      applyTheme();
      try { localStorage.setItem('yl-exams-admin-theme', JSON.stringify({ base: baseTheme, theme: pick })); } catch (e) {}
    });
  }

  var search = root.querySelector('[data-yl-search]');
  var form = root.querySelector('[data-yl-settings]');
  if (search && form) {
    var index = [];
    try { index = JSON.parse((document.getElementById('yl-set-index') || {}).textContent || '[]'); } catch (e) {}
    var here = (form.querySelector('input[name=tab]') || {}).value;
    var found = form.querySelector('[data-yl-found]'), nomatch = form.querySelector('[data-yl-nomatch]');
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase(), shown = 0;
      form.querySelectorAll('.yl-f').forEach(function (f) {
        var k = (f.getAttribute('data-k') || f.textContent).toLowerCase();
        f.hidden = q.length > 1 && k.indexOf(q) === -1;
        if (!f.hidden) shown++;
      });
      // Section headings with nothing left under them are hidden too.
      form.querySelectorAll('.yl-sec').forEach(function (sec) {
        var n = sec.nextElementSibling, any = false;
        while (n && !n.classList.contains('yl-sec')) { if (n.classList.contains('yl-f') && !n.hidden) any = true; n = n.nextElementSibling; }
        sec.hidden = q.length > 1 && !any;
      });
      // Matches on other tabs, as links (text only).
      if (found) {
        var list = found.querySelector('ul'); list.textContent = '';
        var hits = q.length > 1 ? index.filter(function (r) { return r.tab !== here && (r.k + ' ' + r.title).toLowerCase().indexOf(q) !== -1; }).slice(0, 8) : [];
        hits.forEach(function (r) {
          // Only this site's own admin links: anything else (another origin, javascript:) is skipped.
          var u;
          try { u = new URL(String(r.url), window.location.href); } catch (e) { return; }
          if (u.origin !== window.location.origin || !/^https?:$/.test(u.protocol)) return;
          u.searchParams.set('q', search.value.trim());
          var li = document.createElement('li'), a = document.createElement('a');
          a.href = u.href;
          a.textContent = r.title + ' › ' + r.label;
          li.appendChild(a); list.appendChild(li);
        });
        found.hidden = !hits.length;
        if (nomatch) nomatch.hidden = !(q.length > 1 && !shown && !hits.length);
      }
    });
  } else if (search) {
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && search.value.trim()) {
        window.location.href = window.location.pathname + '?page=yalla&view=settings&q=' + encodeURIComponent(search.value.trim());
      }
    });
  }
  // Phones: bring the current settings tab into view in the sideways tab strip.
  var onTab = root.querySelector('.yl-tabs a.on');
  if (onTab && onTab.parentNode.scrollWidth > onTab.parentNode.clientWidth) {
    var strip = onTab.parentNode, sr = strip.getBoundingClientRect(), tr = onTab.getBoundingClientRect();
    strip.scrollLeft += tr.left - sr.left - (sr.width - tr.width) / 2;
  }
  var params = new URLSearchParams(window.location.search);
  if (search && form && params.get('q')) { search.value = params.get('q'); search.dispatchEvent(new Event('input')); }

  root.querySelectorAll('[data-yl-color]').forEach(function (picker) {
    var text = document.getElementById(picker.getAttribute('data-yl-color'));
    picker.addEventListener('input', function () { if (text) text.value = picker.value; });
    if (text) text.addEventListener('input', function () { if (/^#[0-9a-f]{6}$/i.test(text.value)) picker.value = text.value; });
  });

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yl-confirm]');
    if (b && !window.confirm(b.getAttribute('data-yl-confirm'))) { e.preventDefault(); }
  });

  // Clear masked secrets on focus so a new key can be pasted.
  root.querySelectorAll('input.mono').forEach(function (i) {
    if (i.value.indexOf('•') !== -1 && !i.readOnly) {
      i.addEventListener('focus', function () { if (i.value.indexOf('•') !== -1) { i.dataset.masked = i.value; i.value = ''; } });
      i.addEventListener('blur', function () { if (!i.value && i.dataset.masked) i.value = i.dataset.masked; });
    }
  });

  /* Row menus. */
  root.addEventListener('click', function (e) {
    var mb = e.target.closest('.yl-menu > button');
    root.querySelectorAll('.yl-menu.open').forEach(function (m) { if (!mb || m !== mb.parentNode) m.classList.remove('open'); });
    if (mb) { mb.parentNode.classList.toggle('open'); }
  });
  /* Settings: editable tables (add and remove rows). New rows come from the row's <template>. */
  root.addEventListener('click', function (e) {
    var add = e.target.closest('[data-yl-row-add]');
    if (add) {
      var box = add.closest('[data-yl-rows]'), tpl = box && box.querySelector('template'), body = box && box.querySelector('tbody');
      if (!tpl || !body) return;
      var row = tpl.content.firstElementChild.cloneNode(true), n = 'n' + Date.now();
      row.querySelectorAll('input[name], select[name]').forEach(function (i) { i.setAttribute('name', i.getAttribute('name').replace('__i__', n)); });
      body.appendChild(row);
      var first = row.querySelector('input'); if (first) first.focus();
      return;
    }
    var rm = e.target.closest('[data-yl-row-rm]');
    if (rm) { var tr = rm.closest('tr'); if (tr) tr.parentNode.removeChild(tr); }
  });
  /* Settings: image fields (media library). */
  root.addEventListener('click', function (e) {
    var pick = e.target.closest('[data-yl-img-pick]'), rmi = e.target.closest('[data-yl-img-rm]');
    var box = (pick || rmi) && (pick || rmi).closest('[data-yl-img]');
    if (!box) return;
    var input = box.querySelector('input[type=hidden]'), view = box.querySelector('[data-yl-img-view]'), clear = box.querySelector('[data-yl-img-rm]');
    if (rmi) { input.value = ''; view.hidden = true; view.removeAttribute('src'); clear.hidden = true; return; }
    if (!window.wp || !wp.media) return;
    var frame = wp.media({ title: pick.getAttribute('data-title') || '', library: { type: 'image' }, multiple: false });
    frame.on('select', function () {
      var a = frame.state().get('selection').first().toJSON();
      var url = a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url;
      input.value = String(parseInt(a.id, 10) || '');
      if (/^https?:/i.test(url)) { view.setAttribute('src', url); view.hidden = false; }
      clear.hidden = false;
    });
    frame.open();
  });
  /* Settings: sortable lists (type "order"). Drag a row, or move it with its arrow buttons. */
  root.querySelectorAll('[data-yl-order]').forEach(function (list) {
    // Pointer events, so it works with a mouse, a pen and a finger alike.
    var drag = null;
    list.addEventListener('pointerdown', function (e) {
      var li = e.target.closest('li');
      if (!li || e.target.closest('button, input, a, label') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      // On touch screens the grip starts a drag; the rest of the row still scrolls the page.
      if (e.pointerType !== 'mouse' && !e.target.closest('.yl-order-grip')) return;
      e.preventDefault();
      drag = { li: li, id: e.pointerId };
      li.classList.add('drag');
      try { list.setPointerCapture(e.pointerId); } catch (x) {}
    });
    list.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var items = Array.prototype.slice.call(list.children).filter(function (x) { return x !== drag.li; });
      var before = null;
      for (var i = 0; i < items.length; i++) {
        var r = items[i].getBoundingClientRect();
        if (e.clientY < r.top + r.height / 2) { before = items[i]; break; }
      }
      if (before !== drag.li.nextElementSibling || (!before && drag.li !== list.lastElementChild)) list.insertBefore(drag.li, before);
    });
    var end = function () { if (drag) { drag.li.classList.remove('drag'); drag = null; } };
    list.addEventListener('pointerup', end);
    list.addEventListener('pointercancel', end);
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-yl-order-mv]');
      if (!b) return;
      var li = b.closest('li'), up = b.getAttribute('data-yl-order-mv') === '-1';
      var to = up ? li.previousElementSibling : li.nextElementSibling;
      if (!to) return;
      list.insertBefore(li, up ? to : to.nextSibling);
      b.focus();
    });
  });
  /* Settings: sound fields (media library audio, the built-in sound, or none). */
  var SND = (window.yallaExamsAdmin && yallaExamsAdmin.i18n) || {};
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yl-snd-play],[data-yl-snd-pick],[data-yl-snd-set]');
    var box = b && b.closest('[data-yl-snd]');
    if (!box) return;
    var input = box.querySelector('input[type=hidden]'), audio = box.querySelector('audio'), name = box.querySelector('[data-yl-snd-name]'), play = box.querySelector('[data-yl-snd-play]');
    var set = function (id, url, label) {
      input.value = String(id);
      name.textContent = label;
      // Only this site's own http(s) files play here: anything else (another origin, javascript:) is dropped.
      var u = null;
      try { u = url ? new URL(String(url), window.location.href) : null; } catch (x) { u = null; }
      if (u && u.origin === window.location.origin && /^https?:$/.test(u.protocol)) { audio.src = u.href; play.disabled = false; } else { audio.removeAttribute('src'); play.disabled = true; }
    };
    if (b.hasAttribute('data-yl-snd-play')) { try { audio.currentTime = 0; var p = audio.play(); if (p && p.catch) p.catch(function () {}); } catch (x) {} return; }
    if (b.hasAttribute('data-yl-snd-set')) {
      var v = b.getAttribute('data-yl-snd-set');
      set(v, v === '0' ? box.getAttribute('data-default') : '', v === '0' ? (SND.defaultSound || 'Default sound') : (SND.noSound || 'No sound'));
      return;
    }
    if (!window.wp || !wp.media) return;
    var frame = wp.media({ title: b.getAttribute('data-title') || '', library: { type: 'audio' }, multiple: false });
    frame.on('select', function () {
      var a = frame.state().get('selection').first().toJSON();
      if (String(a.type) !== 'audio') return;
      set(parseInt(a.id, 10) || 0, a.url, a.title || a.filename || '');
    });
    frame.open();
  });

  // Settings rows shown only for some values of another setting
  // (data-ye-show-if = { key: value | [values] | true/false }).
  var showForms = [];
  document.querySelectorAll('[data-ye-show-if]').forEach(function (row) {
    var f = row.closest('form'); if (f && showForms.indexOf(f) === -1) showForms.push(f);
  });
  var keyValue = function (form, key) {
    var row = form.querySelector('[data-ye-key="' + key.replace(/[^a-z0-9_.\-]/gi, '') + '"]'); if (!row) return null;
    var v = null;
    row.querySelectorAll('input, select, textarea').forEach(function (e) {
      if (e.type === 'radio') { if (e.checked) v = e.value; }
      else if (e.type === 'checkbox') { if (e.getAttribute('role') === 'switch') v = e.checked; }
      else if (e.type !== 'hidden' && v === null) v = e.value;
    });
    return v;
  };
  var applyShowIf = function (form) {
    form.querySelectorAll('[data-ye-show-if]').forEach(function (row) {
      var want = {}; try { want = JSON.parse(row.getAttribute('data-ye-show-if')) || {}; } catch (e) { want = {}; }
      var ok = true;
      Object.keys(want).forEach(function (k) {
        var v = keyValue(form, k), w = want[k];
        if (v === null) return;
        if (Array.isArray(w)) { if (w.map(String).indexOf(String(v)) === -1) ok = false; }
        else if (typeof w === 'boolean') { if (!!v !== w) ok = false; }
        else if (String(v) !== String(w)) ok = false;
      });
      row.hidden = !ok;
    });
  };
  showForms.forEach(function (form) {
    form.addEventListener('change', function () { applyShowIf(form); });
    applyShowIf(form);
  });
})();
