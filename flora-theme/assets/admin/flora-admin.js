/* Flora Admin: theme toggle, side menu, settings search, language tabs, editable rows, images, colours, confirmations. */
(function () {
  'use strict';
  var root = document.querySelector('.yl-root');
  if (!root) return;
  document.documentElement.classList.add('yl-html');
  var T = (window.yfAdmin && yfAdmin.i18n) || {};

  // Side menu as a drawer on phones.
  var menuBtn = root.querySelector('[data-yl-menu]'), side = root.querySelector('#yl-side');
  if (menuBtn && side) {
    var setMenu = function (open) { side.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!side.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (side.classList.contains('open') && !side.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // On a phone the tabs slide sideways: the open one comes into view.
  var openTab = root.querySelector('.yl-tabs a.on');
  if (openTab && openTab.parentNode.scrollWidth > openTab.parentNode.clientWidth) openTab.scrollIntoView({ block: 'nearest', inline: 'center' });

  // Light or dark, remembered in this browser while the saved setting stays the same.
  var base = root.dataset.ylTheme || 'dark', pick = base;
  try { var s = JSON.parse(localStorage.getItem('yf-admin-theme') || 'null'); if (s && s.base === base) pick = s.theme; } catch (e) {}
  root.dataset.ylTheme = pick;
  var tg = root.querySelector('[data-yl-theme-toggle]');
  if (tg) tg.addEventListener('click', function () {
    pick = root.dataset.ylTheme === 'light' ? 'dark' : 'light';
    root.dataset.ylTheme = pick;
    try { localStorage.setItem('yf-admin-theme', JSON.stringify({ base: base, theme: pick })); } catch (e) {}
  });

  // Search: filters the fields of the open form.
  var search = root.querySelector('[data-yl-search]');
  if (search) search.addEventListener('input', function () {
    var q = search.value.trim().toLowerCase(), shown = 0;
    root.querySelectorAll('.yl-f').forEach(function (f) {
      var k = (f.getAttribute('data-k') || f.textContent || '').toLowerCase();
      f.hidden = q.length > 1 && k.indexOf(q) === -1;
      if (!f.hidden && !f.classList.contains('is-off')) shown++;
    });
    root.querySelectorAll('.yl-sec').forEach(function (sec) {
      var n = sec.nextElementSibling, any = false;
      while (n && !n.classList.contains('yl-sec')) { if (n.classList.contains('yl-f') && !n.hidden && !n.classList.contains('is-off')) any = true; n = n.nextElementSibling; }
      sec.hidden = q.length > 1 && !any;
    });
    var nm = root.querySelector('[data-yl-nomatch]'); if (nm) nm.hidden = shown > 0 || q.length < 2;
  });

  // Fields that follow a switch: out of sight until it is on.
  root.addEventListener('change', function (e) {
    if (!e.target.id || !e.target.classList.contains('yl-tg')) return;
    root.querySelectorAll('[data-yf-if="' + e.target.id + '"]').forEach(function (f) { f.classList.toggle('is-off', !e.target.checked); });
  });

  // Confirmations.
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yl-confirm]');
    if (b && !window.confirm(b.getAttribute('data-yl-confirm') || T.confirm || 'Are you sure?')) e.preventDefault();
  });

  // Language tabs on translatable fields; a dot marks languages already filled.
  var markFilled = function (box) {
    box.querySelectorAll('[data-yf-lang]').forEach(function (b) {
      var pane = box.querySelector('[data-yf-pane="' + b.getAttribute('data-yf-lang') + '"]');
      b.classList.toggle('has', !!(pane && pane.value.trim()));
    });
  };
  root.querySelectorAll('[data-yf-i18n]').forEach(function (box) {
    markFilled(box);
    box.addEventListener('input', function () { markFilled(box); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-yf-lang]'); if (!b) return;
      var code = b.getAttribute('data-yf-lang');
      box.querySelectorAll('[data-yf-lang]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      box.querySelectorAll('[data-yf-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-yf-pane') !== code; });
    });
  });

  // Colour pickers mirror their text field.
  root.querySelectorAll('[data-yl-color]').forEach(function (c) {
    var t = document.getElementById(c.getAttribute('data-yl-color')); if (!t) return;
    c.addEventListener('input', function () { t.value = c.value; });
    t.addEventListener('input', function () { if (/^#[0-9a-f]{6}$/i.test(t.value)) c.value = t.value; });
  });

  // Editable tables.
  root.addEventListener('click', function (e) {
    var add = e.target.closest('[data-yl-row-add]');
    if (add) {
      var box = add.closest('[data-yl-rows]'), tpl = box && box.querySelector('template'), body = box && box.querySelector('tbody');
      if (!tpl || !body) return;
      var row = tpl.content.firstElementChild.cloneNode(true), n = 'n' + Date.now();
      row.querySelectorAll('[name]').forEach(function (i) { i.setAttribute('name', i.getAttribute('name').replace('__i__', n)); });
      body.appendChild(row);
      var first = row.querySelector('input:not([type=hidden]),select'); if (first) first.focus();
      return;
    }
    var rm = e.target.closest('[data-yl-row-rm]');
    if (rm) { var tr = rm.closest('tr'); if (tr) tr.parentNode.removeChild(tr); }
  });

  // Image fields and galleries (media library).
  root.addEventListener('click', function (e) {
    var pick = e.target.closest('[data-yl-img-pick]'), rmi = e.target.closest('[data-yl-img-rm]');
    var box = (pick || rmi) && (pick || rmi).closest('[data-yl-img]');
    if (box) {
      var input = box.querySelector('input[type=hidden]'), view = box.querySelector('[data-yl-img-view]'), clear = box.querySelector('[data-yl-img-rm]');
      if (rmi) { input.value = ''; view.hidden = true; view.removeAttribute('src'); clear.hidden = true; return; }
      if (!window.wp || !wp.media) return;
      var frame = wp.media({ title: pick.getAttribute('data-title') || T.choose || '', library: { type: 'image' }, multiple: false });
      frame.on('select', function () {
        var a = frame.state().get('selection').first().toJSON();
        var url = a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url;
        input.value = String(parseInt(a.id, 10) || '');
        if (/^https?:/i.test(url)) { view.setAttribute('src', url); view.hidden = false; }
        clear.hidden = false;
      });
      frame.open();
      return;
    }
    var gp = e.target.closest('[data-yf-gallery-pick]');
    if (gp && window.wp && wp.media) {
      var g = gp.closest('[data-yf-gallery]'), gi = g.querySelector('input[type=hidden]'), list = g.querySelector('.yf-gallery__list');
      var gf = wp.media({ title: gp.getAttribute('data-title') || '', library: { type: 'image' }, multiple: 'add' });
      gf.on('open', function () {
        var sel = gf.state().get('selection');
        (gi.value || '').split(',').forEach(function (id) { id = parseInt(id, 10); if (id) { var att = wp.media.attachment(id); att.fetch(); sel.add(att); } });
      });
      gf.on('select', function () {
        var ids = [];
        list.innerHTML = '';
        gf.state().get('selection').each(function (m) {
          var a = m.toJSON(), id = parseInt(a.id, 10); if (!id) return;
          ids.push(id);
          var src = a.sizes && a.sizes.thumbnail ? a.sizes.thumbnail.url : a.url;
          if (/^https?:/i.test(src)) { var im = document.createElement('img'); im.src = src; im.alt = ''; list.appendChild(im); }
        });
        gi.value = ids.join(',');
      });
      gf.open();
    }
  });

  // Small modals: [data-yf-open="id"] opens <div class="yf-modal" id="id">, [data-yf-close] closes.
  root.addEventListener('click', function (e) {
    var o = e.target.closest('[data-yf-open]');
    if (o) { var m = document.getElementById(o.getAttribute('data-yf-open')); if (m) { m.hidden = false; var f = m.querySelector('input,select,textarea,button'); if (f) f.focus(); } return; }
    var c = e.target.closest('[data-yf-close]');
    if (c || e.target.classList.contains('yf-modal')) { var mm = e.target.closest('.yf-modal'); if (mm) mm.hidden = true; }
  });
})();
