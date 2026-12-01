/* Yalla theme: menu drawer, popovers, colour mode, tabs, carousels, filters,
 * copy links, course-card wishlist and the fixed header. No dependencies.
 * Server strings are only ever set with textContent. */
(function () {
  'use strict';
  var C = window.yallaTheme || {};
  var T = C.i18n || {};
  var doc = document;
  var root = doc.documentElement;

  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function toast(msg) {
    var t = doc.querySelector('.yl-toast');
    if (!t) {
      t = doc.createElement('div');
      t.className = 'yl-toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      doc.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  /* Drawer */
  var drawer = doc.getElementById('yl-drawer');
  var lastFocus = null;
  function setDrawer(open) {
    if (!drawer) return;
    drawer.hidden = !open;
    doc.body.style.overflow = open ? 'hidden' : '';
    $all('[data-yl-drawer-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (open) {
      lastFocus = doc.activeElement;
      var f = drawer.querySelector('a,button,input');
      if (f) f.focus();
    } else if (lastFocus) {
      lastFocus.focus();
    }
  }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-yl-drawer-toggle]');
    if (t) { e.preventDefault(); setDrawer(drawer.hidden); return; }
    if (drawer && !drawer.hidden && e.target === drawer) setDrawer(false);
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (drawer && !drawer.hidden) setDrawer(false);
      closePops();
    }
    if (e.key === 'Tab' && drawer && !drawer.hidden) {
      var f = $all('a[href],button:not([disabled]),input,select,textarea', drawer).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Popovers (language switcher) */
  function closePops(except) {
    $all('[data-yl-pop]').forEach(function (p) {
      if (p === except) return;
      var b = p.querySelector('button'), l = p.querySelector('.yl-pop');
      if (b) b.setAttribute('aria-expanded', 'false');
      if (l) l.hidden = true;
    });
  }
  doc.addEventListener('click', function (e) {
    var p = e.target.closest('[data-yl-pop]');
    if (p && e.target.closest('button')) {
      var l = p.querySelector('.yl-pop'), open = l.hidden;
      closePops(p);
      l.hidden = !open;
      p.querySelector('button').setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    if (!p) closePops();
  });

  /* Colour mode */
  function syncModeLabel() {
    var dark = root.getAttribute('data-yl-mode') === 'dark';
    $all('[data-yl-mode-toggle]').forEach(function (b) {
      b.setAttribute('aria-label', dark ? (T.light || 'Light mode') : (T.dark || 'Dark mode'));
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
    });
  }
  syncModeLabel();
  doc.addEventListener('click', function (e) {
    if (!e.target.closest('[data-yl-mode-toggle]')) return;
    var next = root.getAttribute('data-yl-mode') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-yl-mode', next);
    try { localStorage.setItem('yl-mode', next); } catch (err) {}
    syncModeLabel();
  });
  if (root.getAttribute('data-yl-theme') === 'auto' && window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onChange = function () {
      var saved = null;
      try { saved = localStorage.getItem('yl-mode'); } catch (err) {}
      if (!saved) { root.setAttribute('data-yl-mode', mq.matches ? 'dark' : 'light'); syncModeLabel(); }
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
  }

  /* Tabs and card rows. Also run again on a section the page builder re-renders. */
  function initParts(ctx) {
    $all('[data-yl-tabs]', ctx).forEach(function (box) {
      if (box.hasAttribute('data-yl-ready')) return;
      box.setAttribute('data-yl-ready', '');
      var tabs = $all('[data-yl-tab]', box);
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
          var panel = doc.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(t); });
        t.addEventListener('keydown', function (e) {
          var rtl = root.dir === 'rtl', n = null;
          if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) n = tabs[(i + 1) % tabs.length];
          if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === 'Home') n = tabs[0];
          if (e.key === 'End') n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
    });

    /* Card rows with previous / next */
    $all('[data-yl-scroller]', ctx).forEach(function (row) {
      if (row.hasAttribute('data-yl-ready')) return;
      row.setAttribute('data-yl-ready', '');
      var sec = row.closest('section');
      var nav = sec && sec.querySelector('[data-yl-scroller-nav]');
      if (!nav) return;
      var prev = nav.querySelector('[data-yl-prev]'), next = nav.querySelector('[data-yl-next]');
      function step(dir) {
        var card = row.firstElementChild;
        var w = card ? card.getBoundingClientRect().width + 18 : row.clientWidth;
        var rtl = getComputedStyle(row).direction === 'rtl';
        row.scrollBy({ left: dir * w * (rtl ? -1 : 1), behavior: 'smooth' });
      }
      function sync() {
        var max = row.scrollWidth - row.clientWidth - 2, x = Math.abs(row.scrollLeft);
        prev.disabled = x <= 2;
        next.disabled = x >= max;
        nav.hidden = row.scrollWidth <= row.clientWidth + 2;
      }
      prev.addEventListener('click', function () { step(-1); });
      next.addEventListener('click', function () { step(1); });
      row.addEventListener('scroll', function () { window.requestAnimationFrame(sync); }, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    });
  }
  /* Header: when the menu and the buttons don't fit on one line (a long menu,
   * longer Arabic or Turkish labels), use the compact header with the menu
   * button, as on narrower screens. */
  var hdr = doc.querySelector('[data-yl-header]');
  function headerOver() {
    var h = hdr.getBoundingClientRect(), over = hdr.scrollWidth > hdr.clientWidth + 1;
    var name = hdr.querySelector('.yl-brand-txt b');
    if (name && name.scrollWidth > name.clientWidth + 1) over = true; // the site name is cut short
    Array.prototype.forEach.call(hdr.children, function (k) {
      var r = k.getBoundingClientRect();
      if (r.width && (r.left < h.left - 1 || r.right > h.right + 1)) over = true;
    });
    return over;
  }
  function fitHeader() {
    if (!hdr) return;
    root.classList.remove('yl-hdr-snug', 'yl-hdr-tight', 'yl-hdr-min');
    if (!headerOver()) return;
    root.classList.add('yl-hdr-snug');
    if (!headerOver()) return;
    root.classList.add('yl-hdr-tight');
    // Phones with the account and bell buttons: the search moves to the menu (it is in the drawer too).
    if (headerOver()) root.classList.add('yl-hdr-min');
  }
  if (hdr) {
    fitHeader();
    window.addEventListener('resize', fitHeader);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitHeader);
  }

  initParts(doc);
  window.yallaThemeInit = function (el) { initParts(el && el.querySelectorAll ? el : doc); };

  /* Filters and sorting submit on change */
  doc.addEventListener('change', function (e) {
    var el = e.target.closest('[data-yl-autosubmit]');
    if (el && el.form) el.form.submit();
  });
  var filters = doc.querySelector('[data-yl-filters]');
  if (filters && window.matchMedia && matchMedia('(max-width: 900px)').matches && !filters.querySelector('input:checked:not([value=""])')) {
    filters.open = false;
  }

  /* Copy link */
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yl-copy]');
    if (!b) return;
    var url = b.getAttribute('data-yl-copy');
    if (navigator.share && b.closest('.yl-buy-share,.yl-insthead')) {
      navigator.share({ url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast(T.copied || 'Copied'); });
  });

  /* Wishlist on course cards (the course page uses the plugin's own script) */
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yl-wish-card]');
    if (!b) return;
    e.preventDefault();
    if (!C.wish) { toast(T.signInTo || ''); return; }
    b.disabled = true;
    fetch(C.wish, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce },
      body: JSON.stringify({ course: parseInt(b.getAttribute('data-yl-wish-card'), 10) })
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); })
      .then(function (d) {
        b.disabled = false;
        b.classList.toggle('on', !!d.on);
        b.setAttribute('aria-pressed', d.on ? 'true' : 'false');
        toast(d.on ? T.saved : T.removed);
      })
      .catch(function (d) { b.disabled = false; toast((d && d.message) || T.network); });
  });

  /* Fixed header once the page scrolls past it */
  var hdr = doc.querySelector('[data-yl-header]');
  if (hdr && doc.body.classList.contains('yl-sticky')) {
    var slot = hdr.parentNode, fixed = false;
    var onScroll = function () {
      var limit = slot.getBoundingClientRect().bottom + window.scrollY + 160;
      var want = window.scrollY > limit;
      if (want !== fixed) { fixed = want; hdr.classList.toggle('is-fixed', want); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Highlight the current section in in-page navs */
  var navs = $all('.yl-ctabs, .yl-article-toc, .yl-legal-toc');
  if (navs.length && 'IntersectionObserver' in window) {
    navs.forEach(function (nav) {
      var links = $all('a[href^="#"]', nav);
      var map = {};
      links.forEach(function (a) { var t = doc.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); if (t) map[t.id] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
          var a = map[en.target.id];
          if (a) { a.classList.add('on'); a.setAttribute('aria-current', 'true'); }
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      Object.keys(map).forEach(function (id) { io.observe(doc.getElementById(id)); });
    });
  }
})();
