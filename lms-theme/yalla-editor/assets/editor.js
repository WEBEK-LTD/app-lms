/* Yalla Editor: the visual page builder of the Yalla theme.
 *
 * The page is a tree of elements: containers (t:'c', with children c) and
 * widgets (t:'w', w:name). Each has an id and its settings (s). The live page
 * in the frame is drawn by the server (yalla-editor/v1/render), element by
 * element, so what you see is what the site shows.
 *
 * Text from the page is set with textContent; markup from the server is only
 * placed in the frame (the page itself), after being parsed in an inert
 * template. Rich text in the panel goes through cleanHtml() first. */
(function () {
  'use strict';
  var B = window.yallaEditor, app = document.getElementById('ye-app');
  if (!B || !app) return;
  var __ = (window.wp && wp.i18n && wp.i18n.__) ? function (s) { return wp.i18n.__(s, 'yalla'); } : function (s) { return s; };
  var sprintf = (window.wp && wp.i18n && wp.i18n.sprintf) || function (f) { var a = [].slice.call(arguments, 1), i = 0; return f.replace(/%(\d\$)?s/g, function () { return a[i++]; }); };
  var DEFS = B.defs, CON = DEFS.__container;
  var DEV = { d: '', t: '__t', m: '__m' };
  var S = {
    data: tidy(clone(B.data)), sel: null, device: 'd', view: 'widgets', tab: 'content', open: {},
    dirty: false, undo: [], redo: [], saving: false, drag: null, frame: null, doc: null, nav: false,
    history: B.history || [], status: B.post.status, title: B.post.title
  };
  var uidN = 0;

  /* ------------------------------------------------------------ helpers */
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') e.textContent = v;
      else if (k === 'cls') e.className = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function svgIcon(paths, size, doc) {
    doc = doc || document;
    var NS = 'http://www.w3.org/2000/svg', s = doc.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 -960 960 960'); s.setAttribute('width', size || 18); s.setAttribute('height', size || 18);
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.setAttribute('fill', 'currentColor');
    var m = /d="([^"]+)"/g, r, str = paths || '';
    while ((r = m.exec(str))) { var p = doc.createElementNS(NS, 'path'); p.setAttribute('d', r[1]); s.appendChild(p); }
    return s;
  }
  function ui(name, size, doc) { return svgIcon(B.ui[name] || '', size, doc); }
  function ti(name, size, doc) { return svgIcon(B.icons[name] || '', size, doc); }
  function btn(icon, label, fn, cls) {
    return h('button', { type: 'button', cls: 'ye-ib' + (cls ? ' ' + cls : ''), 'aria-label': label, title: label, onclick: fn }, [ui(icon)]);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  /* PHP writes an empty map as []. Settings put on such a list are dropped when
   * the page is sent back, so every tree that comes in gets real maps. */
  function tidy(data) {
    (function walk(list) {
      (Array.isArray(list) ? list : []).forEach(function (n) {
        if (!n || typeof n !== 'object') return;
        if (!n.s || Array.isArray(n.s)) n.s = {};
        Object.keys(n.s).forEach(function (k) {
          if (Array.isArray(n.s[k])) n.s[k] = n.s[k].map(function (r) { return Array.isArray(r) && !r.length ? {} : r; });
        });
        if (n.c) walk(n.c);
      });
    })(data && data.els);
    if (data && Array.isArray(data.page)) data.page = {};
    return data;
  }
  // A tree in one line, to compare two: the order of the settings and the empty ones do not count.
  function gist(v) {
    if (Array.isArray(v)) return '[' + v.map(gist).join() + ']';
    if (!v || typeof v !== 'object') return JSON.stringify(String(v));
    return '{' + Object.keys(v).filter(function (k) { return k === 'c' || k === 's' || !blank(v[k]); }).sort().map(function (k) { return k + ':' + gist(v[k]); }).join() + '}';
  }
  function uid() { uidN++; return (Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 5) + uidN.toString(36)).slice(0, 10); }
  function blank(v) { return v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length); }
  function api(method, path, body) {
    var url = B.rest + path;
    if (method === 'GET' && body) { url += (url.indexOf('?') < 0 ? '?' : '&') + Object.keys(body).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(body[k]); }).join('&'); body = null; }
    return fetch(url, {
      method: method, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': B.nonce },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw d; return d; }); });
  }
  function debounce(fn, ms) { var t; return function () { var a = arguments, me = this; clearTimeout(t); t = setTimeout(function () { fn.apply(me, a); }, ms); }; }
  function storeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }

  /* Rich text from the page, kept to safe markup before it is shown in the panel. */
  var SAFE = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, S: 1, A: 1, UL: 1, OL: 1, LI: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, BLOCKQUOTE: 1, SPAN: 1, MARK: 1, SMALL: 1, SUB: 1, SUP: 1, CODE: 1, PRE: 1, DIV: 1, HR: 1, IMG: 1, FIGURE: 1, FIGCAPTION: 1, TABLE: 1, THEAD: 1, TBODY: 1, TR: 1, TD: 1, TH: 1 };
  // The words of some markup, for a label (it goes into textContent).
  function plainText(v) { return String(v).replace(/<[^>]*>?/g, ' ').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim(); }
  // Attributes kept on rich text; links and pictures only to these places.
  var KEEP_ATTR = { href: 1, src: 1, alt: 1, title: 1, 'class': 1, target: 1, rel: 1, colspan: 1, rowspan: 1 };
  function safeLink(v) {
    // Control characters and spaces are dropped before the check, as browsers do.
    var bare = String(v).split('').filter(function (ch) { return ch.charCodeAt(0) > 32; }).join('');
    return /^(https?:|mailto:|tel:|#|\/)/i.test(bare) ? bare : '';
  }
  function cleanInto(target, html) {
    // Read in a separate, inert document: nothing in it loads or runs.
    var doc = document.implementation.createHTMLDocument('');
    doc.body.innerHTML = String(html || ''); // dom-sink-ok: an inert document; only the tags and attributes below are copied out.
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) {
          if (!SAFE[n.tagName]) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH|NOSCRIPT|TEXTAREA|SELECT|FORM|INPUT|BUTTON|LINK|META|BASE)$/.test(n.tagName.toUpperCase())) { n.remove(); return; } walk(n); while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n); n.remove(); return; }
          Array.prototype.slice.call(n.attributes).forEach(function (a) {
            var name = a.name.toLowerCase();
            if (!KEEP_ATTR[name]) { n.removeAttribute(a.name); return; }
            if (name === 'href' || name === 'src') {
              var ok = safeLink(a.value);
              if (ok) n.setAttribute(name, ok); else n.removeAttribute(a.name);
            }
          });
          walk(n);
        } else if (n.nodeType !== 3) n.remove();
      });
    })(doc.body);
    target.textContent = '';
    Array.prototype.slice.call(doc.body.childNodes).forEach(function (n) { target.appendChild(document.importNode(n, true)); });
  }

  /* ------------------------------------------------------------ the tree */
  function defOf(node) { return node.t === 'c' ? CON : DEFS[node.w]; }
  function titleOf(node) {
    if (node.s && node.s._title) return node.s._title;
    var d = defOf(node);
    return d ? d.title : '?';
  }
  function find(id, list, parent) {
    list = list || S.data.els;
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.id === id) return { node: n, list: list, index: i, parent: parent || null };
      if (n.c) { var f = find(id, n.c, n); if (f) return f; }
    }
    return null;
  }
  function contains(node, id) {
    if (!node.c) return false;
    return node.c.some(function (k) { return k.id === id || contains(k, id); });
  }
  function reid(node) { node.id = uid(); (node.c || []).forEach(reid); (node.s && node.s.items && Array.isArray(node.s.items) ? node.s.items : []).forEach(function (r) { if (r && typeof r === 'object') r._id = uid().slice(0, 7); }); return node; }
  // The widgets added most recently (shown first in the panel).
  function recent(name) {
    var list = [];
    try { list = JSON.parse(storeGet('yalla-editor-recent') || '[]'); } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (n) { return typeof n === 'string' && DEFS[n] && !DEFS[n].hidden && n !== name; });
    if (name) { list.unshift(name); storeSet('yalla-editor-recent', JSON.stringify(list.slice(0, 6))); }
    return list.slice(0, 6);
  }
  function newWidget(name) {
    recent(name);
    var node = { id: uid(), t: 'w', w: name, s: {} };
    (DEFS[name].controls || []).forEach(function (c) { if (c.type === 'repeater' && Array.isArray(c.default)) node.s[c.id] = clone(c.default); });
    return node;
  }
  function newContainer(s) { return { id: uid(), t: 'c', s: s || {}, c: [] }; }
  function preset(cols, grid) {
    if (grid) return newContainer({ layout: 'grid', cols: String(grid), cols__m: '1' });
    if (!cols || cols.length === 1) return newContainer({});
    var row = newContainer({ dir: 'row', dir__m: 'column' });
    cols.forEach(function (w) { row.c.push(newContainer({ width_in: 'full', width: w + '%', width__m: '100%', _padding: { t: '0', e: '0', b: '0', s: '0', u: 'px' } })); });
    return row;
  }

  /* ------------------------------------------------------------ history */
  var lastKey = '', lastAt = 0;
  function remember(key) {
    var now = Date.now();
    if (key && key === lastKey && now - lastAt < 900) { lastAt = now; return; }
    lastKey = key || ''; lastAt = now;
    S.undo.push(JSON.stringify(S.data));
    if (S.undo.length > 80) S.undo.shift();
    S.redo = [];
    dirty(true);
  }
  function undo() { step(S.undo, S.redo); }
  function redo() { step(S.redo, S.undo); }
  function step(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(S.data));
    S.data = JSON.parse(from.pop());
    lastKey = '';
    dirty(true);
    if (S.sel && !find(S.sel)) S.sel = null;
    renderAll();
    panel();
  }
  function dirty(on) {
    S.dirty = on;
    saveBtn.classList.toggle('is-dirty', on);
    unsaved.hidden = !on;
    undoBtn.disabled = !S.undo.length; redoBtn.disabled = !S.redo.length;
  }

  /* ------------------------------------------------------------ layout */
  // Light or dark, as chosen here (else as the computer is set).
  var themeKey = 'yalla-editor-look';
  function look(v) {
    var dark = v === 'dark' || (!v && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-ye-look', dark ? 'dark' : 'light');
    if (lookBtn) { lookBtn.textContent = ''; lookBtn.appendChild(ui(dark ? 'light' : 'dark')); lookBtn.title = dark ? __('Light look', 'yalla') : __('Dark look', 'yalla'); lookBtn.setAttribute('aria-label', lookBtn.title); }
  }
  var lookBtn = null;
  app.textContent = '';
  app.removeAttribute('aria-busy');
  var bar = h('header', { cls: 'ye-bar', role: 'toolbar', 'aria-label': __('Editor tools', 'yalla') });
  var body = h('div', { cls: 'ye-body' });
  var side = h('aside', { cls: 'ye-side', 'aria-label': __('Yalla Editor panel', 'yalla') });
  var sideHead = h('div', { cls: 'ye-side-h' });
  var sideBody = h('div', { cls: 'ye-side-b' });
  side.appendChild(sideHead); side.appendChild(sideBody);
  var main = h('main', { cls: 'ye-main' });
  var stage = h('div', { cls: 'ye-stage' });
  var frameBox = h('div', { cls: 'ye-frame-box' });
  var status = h('div', { cls: 'ye-toast', role: 'status', 'aria-live': 'polite', hidden: true });
  stage.appendChild(frameBox); main.appendChild(stage);
  var grip = h('div', { cls: 'ye-grip', role: 'separator', 'aria-orientation': 'vertical', 'aria-label': __('Panel width', 'yalla'), tabindex: '0' });
  body.appendChild(side); body.appendChild(grip); body.appendChild(main);
  // The panel's width: dragged or set with the arrow keys, kept for next time.
  function sideWidth(w) {
    w = Math.max(260, Math.min(480, Math.round(w)));
    app.style.setProperty('--ye-side', w + 'px');
    grip.setAttribute('aria-valuenow', String(w));
    return w;
  }
  (function () {
    var saved = parseInt(storeGet('yalla-editor-side') || '', 10);
    if (saved) sideWidth(saved);
    var rtlUi = document.documentElement.dir === 'rtl';
    grip.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      app.classList.add('is-resizing');
      var start = e.clientX, from = side.getBoundingClientRect().width, w = from;
      function move(ev) { w = sideWidth(from + (rtlUi ? start - ev.clientX : ev.clientX - start)); }
      function up() { grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); app.classList.remove('is-resizing'); storeSet('yalla-editor-side', String(w)); placeTools(); measure(); }
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up);
    });
    grip.addEventListener('keydown', function (e) {
      var step = (e.key === 'ArrowRight') !== rtlUi ? 20 : -20;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      storeSet('yalla-editor-side', String(sideWidth(side.getBoundingClientRect().width + step)));
      measure();
    });
    grip.addEventListener('dblclick', function () { app.style.removeProperty('--ye-side'); storeSet('yalla-editor-side', ''); setTimeout(function () { placeTools(); measure(); }, 50); });
  })();
  app.appendChild(bar); app.appendChild(body); app.appendChild(status);
  var navBox = h('div', { cls: 'ye-nav', hidden: true, role: 'dialog', 'aria-label': __('Navigator', 'yalla') });
  stage.appendChild(navBox);

  // Top bar: the editor and the page, devices, then the tools and saving.
  var devBtns = {};
  var devGroup = h('div', { cls: 'ye-seg', role: 'group', 'aria-label': __('Preview on', 'yalla') });
  [['d', 'desktop', __('Desktop', 'yalla')], ['t', 'tablet', __('Tablet', 'yalla')], ['m', 'mobile', __('Mobile', 'yalla')]].forEach(function (d) {
    devBtns[d[0]] = btn(d[1], d[2], function () { device(d[0]); });
    devBtns[d[0]].setAttribute('aria-pressed', d[0] === 'd' ? 'true' : 'false');
    devGroup.appendChild(devBtns[d[0]]);
  });
  var widthOut = h('span', { cls: 'ye-width', 'aria-live': 'polite' });
  var undoBtn = btn('undo', __('Undo', 'yalla') + ' (Ctrl+Z)', undo), redoBtn = btn('redo', __('Redo', 'yalla') + ' (Ctrl+Shift+Z)', redo);
  var navBtn = btn('layers', __('Navigator', 'yalla'), function () { S.nav = !S.nav; navigator(); });
  var panelBtn = btn('panel', __('Hide the panel', 'yalla'), function () { togglePanel(); }, 'ye-flip');
  lookBtn = btn('dark', '', function () { var dark = document.documentElement.getAttribute('data-ye-look') === 'dark'; storeSet(themeKey, dark ? 'light' : 'dark'); look(dark ? 'light' : 'dark'); });
  var saveBtn = h('button', { type: 'button', cls: 'ye-save', onclick: function () { save(S.status === 'publish' ? '' : 'publish'); } });
  var saveMore = h('button', { type: 'button', cls: 'ye-save-more', 'aria-haspopup': 'menu', 'aria-label': __('More ways to save', 'yalla'), title: __('More ways to save', 'yalla') }, [ui('caret', 18)]);
  saveMore.addEventListener('click', function () {
    menu(saveMore, [
      S.status !== 'publish' ? { icon: 'page', label: __('Save draft', 'yalla'), fn: function () { save('draft'); } } : null,
      { icon: 'publish', label: S.status === 'publish' ? __('Update', 'yalla') : (B.post.canPublish ? __('Publish', 'yalla') : __('Submit for review', 'yalla')), key: 'Ctrl+S', fn: function () { save(S.status === 'publish' ? '' : 'publish'); } },
      '-',
      { icon: 'external', label: __('View the page', 'yalla'), fn: function () { window.open(B.post.link, '_blank', 'noopener'); } },
      { icon: 'open', label: __('Open in the WordPress editor', 'yalla'), fn: function () { leave(B.post.edit); } }
    ]);
  });
  var draftBtn = { disabled: false };
  var pageName = h('button', { type: 'button', cls: 'ye-page-name', title: __('Page settings', 'yalla'), onclick: function () { show('page'); } });
  var pageState = h('span', { cls: 'ye-state' });
  var unsaved = h('span', { cls: 'ye-unsaved', text: __('Unsaved changes', 'yalla'), hidden: true });
  bar.appendChild(h('div', { cls: 'ye-bar-brand' }, [
    h('a', { cls: 'ye-mark', href: B.post.edit || B.post.list, title: __('Exit Yalla Editor', 'yalla'), 'aria-label': __('Exit Yalla Editor', 'yalla'), onclick: function (e) { e.preventDefault(); leave(B.post.edit || B.post.list); } }, [h('span', { text: 'Y' })]),
    h('span', { cls: 'ye-brand-t' }, [h('strong', { text: __('Yalla Editor', 'yalla') }), h('small', { text: B.post.type })]),
    panelBtn
  ]));
  bar.appendChild(h('div', { cls: 'ye-bar-page' }, [pageName, pageState, unsaved]));
  bar.appendChild(h('div', { cls: 'ye-bar-mid' }, [devGroup, widthOut]));
  bar.appendChild(h('div', { cls: 'ye-bar-e' }, [
    h('div', { cls: 'ye-bar-g' }, [undoBtn, redoBtn]),
    h('div', { cls: 'ye-bar-g' }, [
      navBtn,
      btn('history', __('Saved versions', 'yalla'), function () { show('history'); }),
      btn('palette', __('Site colours', 'yalla'), function () { show('kit'); }),
      btn('settings', __('Page settings', 'yalla'), function () { show('page'); })
    ]),
    h('div', { cls: 'ye-bar-g' }, [
      btn('command', __('Search commands', 'yalla') + ' (Ctrl+K)', function () { palette(); }),
      btn('keyboard', __('Keyboard shortcuts', 'yalla') + ' (?)', function () { shortcuts(); }),
      lookBtn,
      h('a', { cls: 'ye-ib', href: B.post.link, target: '_blank', rel: 'noopener', 'aria-label': __('View the page', 'yalla'), title: __('View the page', 'yalla') }, [ui('eye')])
    ]),
    h('div', { cls: 'ye-split' }, [saveBtn, saveMore])
  ]));
  function saveLabel() {
    saveBtn.textContent = S.status === 'publish' ? __('Update', 'yalla') : (B.post.canPublish ? __('Publish', 'yalla') : __('Submit for review', 'yalla'));
    pageName.textContent = S.title || __('(no title)', 'yalla');
    var st = { publish: __('Published', 'yalla'), draft: __('Draft', 'yalla'), pending: __('Pending review', 'yalla'), future: __('Scheduled', 'yalla'), 'private': __('Private', 'yalla'), 'auto-draft': __('Draft', 'yalla') }[S.status] || S.status;
    pageState.textContent = st;
    pageState.className = 'ye-state is-' + (S.status === 'publish' ? 'live' : 'draft');
  }
  function leave(url) {
    if (S.dirty && !window.confirm(__('Leave without saving your changes?', 'yalla'))) return;
    S.dirty = false;
    window.location.href = url; // dom-sink-ok: only the editor's own links from the boot data (B.post) reach here.
  }
  function togglePanel(force) {
    var hide = force === undefined ? !app.classList.contains('is-full') : force;
    app.classList.toggle('is-full', hide);
    panelBtn.textContent = ''; panelBtn.appendChild(ui(hide ? 'panel-open' : 'panel'));
    panelBtn.title = hide ? __('Show the panel', 'yalla') : __('Hide the panel', 'yalla');
    panelBtn.setAttribute('aria-label', panelBtn.title);
    setTimeout(function () { placeTools(); measure(); }, 260);
  }
  look(storeGet(themeKey) || '');
  saveLabel(); dirty(false);

  /* ------------------------------------------------------------ the frame */
  var frame = h('iframe', { cls: 'ye-frame', title: __('Page preview', 'yalla') });
  frameBox.appendChild(frame);
  var tools, dropLine, addbar, guides, sizer;
  function loadFrame() {
    S.doc = null;
    frame.src = B.post.preview + (B.post.preview.indexOf('?') < 0 ? '?' : '&') + 'ye-layout=' + encodeURIComponent((S.data.page && S.data.page.layout) || 'full');
  }
  frame.addEventListener('load', function () {
    var doc;
    try { doc = frame.contentDocument; } catch (e) { doc = null; }
    if (!doc || !doc.querySelector('[data-ye-root]')) {
      say(__('This page’s template doesn’t show its content, so it can’t be built here. Choose another layout in Page settings.', 'yalla'), true);
      return;
    }
    S.doc = doc;
    S.win = frame.contentWindow;
    setupFrame();
    if (S.dirty) renderAll(); else afterDraw(rootEl());
  });
  function rootEl() { return S.doc && S.doc.querySelector('[data-ye-root]'); }
  function domOf(id) { return S.doc ? S.doc.querySelector('[data-ye-id="' + id + '"]') : null; }
  function hostOf(parent) { if (!parent) return rootEl(); var el = domOf(parent.id); return el ? el.querySelector(':scope > .ye-con-in') : null; }

  function setupFrame() {
    var doc = S.doc;
    tools = doc.createElement('div'); tools.className = 'ye-tools'; tools.hidden = true; tools.setAttribute('role', 'toolbar');
    dropLine = doc.createElement('div'); dropLine.className = 'ye-drop-line'; dropLine.hidden = true;
    doc.body.appendChild(tools); doc.body.appendChild(dropLine);
    // Guides and distances while an element is placed freely, and its resize handles.
    guides = doc.createElement('div'); guides.className = 'ye-guides'; guides.setAttribute('aria-hidden', 'true');
    sizer = doc.createElement('div'); sizer.className = 'ye-rs-box'; sizer.hidden = true; sizer.setAttribute('aria-hidden', 'true');
    ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (d) { var hd = doc.createElement('div'); hd.className = 'ye-rs ye-rs-' + d; hd.setAttribute('data-d', d); sizer.appendChild(hd); });
    doc.body.appendChild(guides); doc.body.appendChild(sizer);
    buildAddbar(doc);
    hoverTag = doc.createElement('div'); hoverTag.className = 'ye-hover-tag'; hoverTag.hidden = true; hoverTag.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(hoverTag);
    doc.addEventListener('mouseover', function (e) {
      var el = e.target.closest && e.target.closest('[data-ye-id]');
      Array.prototype.forEach.call(doc.querySelectorAll('.ye-hover'), function (x) { if (x !== el) x.classList.remove('ye-hover'); });
      if (el) el.classList.add('ye-hover');
      tagFor(el);
    });
    doc.addEventListener('mouseleave', function () { Array.prototype.forEach.call(doc.querySelectorAll('.ye-hover'), function (x) { x.classList.remove('ye-hover'); }); tagFor(null); });
    doc.addEventListener('click', function (e) {
      // The click that ends a drag selects nothing.
      if (noClick) { e.preventDefault(); e.stopPropagation(); noClick = false; return; }
      if (e.target.closest('.ye-tools,.ye-addbar')) return;
      var tab = e.target.closest('[role="tab"],summary,[data-ye-dismiss]');
      var el = e.target.closest('[data-ye-id]');
      if (!tab) e.preventDefault();
      if (el) select(el.getAttribute('data-ye-id'));
    }, true);
    doc.addEventListener('submit', function (e) { e.preventDefault(); }, true);
    doc.addEventListener('contextmenu', function (e) {
      var el = e.target.closest && e.target.closest('[data-ye-id]');
      if (!el) return;
      e.preventDefault();
      select(el.getAttribute('data-ye-id'));
      var f = find(S.sel), fr = frame.getBoundingClientRect();
      if (f) menuAt(fr.left + e.clientX, fr.top + e.clientY, elementMenu(f.node));
    });
    doc.addEventListener('mousedown', function () { closePop(); });
    doc.addEventListener('keydown', keys);
    doc.addEventListener('dragover', dragOver);
    doc.addEventListener('drop', drop);
    // Elements are moved with the pointer (pressed on the element itself, its
    // name or the handle in its toolbar); the page's own links and pictures
    // are not dragged out.
    doc.addEventListener('pointerdown', pressDown);
    doc.addEventListener('pointermove', pressMove);
    doc.addEventListener('pointerup', pressUp);
    doc.addEventListener('pointercancel', pressUp);
    doc.addEventListener('dragstart', function (e) { e.preventDefault(); });
    doc.addEventListener('dragleave', function (e) { if (!e.relatedTarget) hideDrop(); });
    S.win.addEventListener('scroll', placeTools, { passive: true });
    S.win.addEventListener('resize', placeTools);
  }

  // The name of the element under the pointer, at its top corner.
  var hoverTag = null;
  function tagFor(el) {
    if (!hoverTag) return;
    var id = el && el.getAttribute('data-ye-id'), f = id && id !== S.sel ? find(id) : null;
    if (!f || S.drag) { hoverTag.hidden = true; return; }
    hoverTag.textContent = '';
    hoverTag.appendChild(nodeIcon(f.node, 12, S.doc));
    hoverTag.appendChild(S.doc.createTextNode(titleOf(f.node)));
    hoverTag.classList.toggle('is-con', f.node.t === 'c');
    hoverTag.hidden = false;
    var r = el.getBoundingClientRect(), sx = S.win.scrollX, sy = S.win.scrollY;
    var rtl = S.doc.documentElement.dir === 'rtl', tw = hoverTag.offsetWidth;
    var top = r.top < 22 ? r.top + sy + 2 : r.top + sy - 20;
    var left = rtl ? r.right + sx - tw : r.left + sx;
    hoverTag.style.top = top + 'px';
    hoverTag.style.left = Math.max(sx, left) + 'px';
  }

  function buildAddbar(doc) {
    var root = rootEl();
    addbar = doc.createElement('div'); addbar.className = 'ye-addbar'; addbar.setAttribute('data-ye-addbar', '');
    var row = doc.createElement('div'); row.className = 'ye-addbar-row';
    var add = doc.createElement('button'); add.type = 'button'; add.title = __('Add a container', 'yalla'); add.setAttribute('aria-label', __('Add a container', 'yalla')); add.appendChild(ui('add', 20, doc));
    var wid = doc.createElement('button'); wid.type = 'button'; wid.title = __('Add a widget', 'yalla'); wid.setAttribute('aria-label', __('Add a widget', 'yalla')); wid.appendChild(ui('widgets', 20, doc));
    row.appendChild(add); row.appendChild(wid);
    var note = doc.createElement('p'); note.style.margin = '0'; note.textContent = __('Drag a widget here, or choose a structure', 'yalla');
    var pick = doc.createElement('div'); pick.className = 'ye-presets'; pick.hidden = true;
    [[[100]], [[50, 50]], [[33.33, 33.33, 33.33]], [[25, 25, 25, 25]], [[33.33, 66.66]], [[66.66, 33.33]], [[25, 50, 25]], [[25, 75]], [null, 2], [null, 3]].forEach(function (p) {
      var b = doc.createElement('button'); b.type = 'button';
      if (p[1]) { b.className = 'is-grid'; b.style.setProperty('--c', p[1]); for (var i = 0; i < p[1] * 2; i++) b.appendChild(doc.createElement('i')); b.title = sprintf(__('Grid, %s columns', 'yalla'), p[1]); }
      else p[0].forEach(function (w) { var i = doc.createElement('i'); i.style.flex = String(w); b.appendChild(i); });
      if (!p[1]) b.title = p[0].length === 1 ? __('One column', 'yalla') : sprintf(__('%s columns', 'yalla'), p[0].length);
      b.setAttribute('aria-label', b.title);
      b.addEventListener('click', function () { pick.hidden = true; insert(preset(p[0], p[1]), null, S.data.els.length); });
      pick.appendChild(b);
    });
    add.addEventListener('click', function () { pick.hidden = !pick.hidden; });
    wid.addEventListener('click', function () { S.sel = null; markSel(); show('widgets'); });
    addbar.appendChild(row); addbar.appendChild(note); addbar.appendChild(pick);
    root.parentNode.insertBefore(addbar, root.nextSibling);
  }

  /* Draws elements through the server and puts them in the frame. */
  var seq = 0;
  function render(nodes) {
    var mine = ++seq;
    return api('POST', 'render', { post: B.post.id, els: nodes, all: S.data.els }).then(function (r) {
      if (!S.doc) return;
      if (typeof r.css === 'string') setCss(r.css);
      nodes.forEach(function (n) {
        var html = r.html && r.html[n.id];
        var old = domOf(n.id);
        if (html === undefined || !old) return;
        var fresh = parse(html);
        if (fresh) { old.parentNode.replaceChild(fresh, old); afterDraw(fresh); }
      });
      if (mine === seq) markSel();
    }).catch(function (e) { say((e && e.message) || __('The page could not be drawn. Check your connection.', 'yalla'), true); });
  }
  // Elements in a node, itself included.
  function sizeOf(n) { var k = 1; (n.c || []).forEach(function (c) { k += sizeOf(c); }); return k; }
  // The whole page, drawn in parts the server accepts (the CSS comes with the first).
  function renderAll() {
    var root = rootEl();
    if (!root) return Promise.resolve();
    var max = B.drawMax || 300, parts = [], cur = [], size = 0;
    S.data.els.forEach(function (n) {
      var k = sizeOf(n);
      if (cur.length && size + k > max) { parts.push(cur); cur = []; size = 0; }
      cur.push(n); size += k;
    });
    if (cur.length || !parts.length) parts.push(cur);
    return Promise.all(parts.map(function (p, i) {
      var body = { post: B.post.id, els: p };
      if (!i) body.all = S.data.els;
      return api('POST', 'render', body);
    })).then(function (rs) {
      if (typeof rs[0].css === 'string') setCss(rs[0].css);
      var html = {};
      rs.forEach(function (r) { Object.keys(r.html || {}).forEach(function (k) { html[k] = r.html[k]; }); });
      root.textContent = '';
      S.data.els.forEach(function (n) { var el = html[n.id] ? parse(html[n.id]) : null; if (el) root.appendChild(el); });
      afterDraw(root); markSel();
    }).catch(function (e) { say((e && e.message) || __('The page could not be drawn. Check your connection.', 'yalla'), true); });
  }
  // Server markup, parsed inert in the frame's document and adopted there.
  function parse(html) {
    var t = S.doc.createElement('template');
    t.innerHTML = html; // eslint-disable-line no-unsanitized/property -- markup drawn by the site's own renderer for this page.
    return t.content.firstElementChild ? S.doc.importNode(t.content.firstElementChild, true) : null;
  }
  function setCss(css) {
    var st = S.doc.getElementById('yalla-editor-inline-css');
    if (!st) { st = S.doc.createElement('style'); st.id = 'yalla-editor-inline-css'; S.doc.head.appendChild(st); }
    st.textContent = css;
  }
  function afterDraw(el) {
    if (!el || !S.win) return;
    if (S.win.yallaEditorFront) S.win.yallaEditorFront.init(el);
    if (S.win.yallaThemeInit) { try { S.win.yallaThemeInit(el); } catch (e) { /* the theme's own script */ } }
    placeTools();
  }
  // Puts a structure change in the frame: the parent's children in order, new ones drawn.
  function reconcile(parent) {
    var host = hostOf(parent);
    if (!host) return renderAll();
    var list = parent ? parent.c : S.data.els, missing = [];
    list.forEach(function (n) { if (!domOf(n.id)) missing.push(n); });
    function place() {
      list.forEach(function (n) { var el = domOf(n.id); if (el) host.appendChild(el); });
      Array.prototype.forEach.call(host.querySelectorAll(':scope > [data-ye-id]'), function (el) {
        if (!list.some(function (n) { return n.id === el.getAttribute('data-ye-id'); })) el.remove();
      });
      markSel();
    }
    if (!missing.length) { place(); return api('POST', 'render', { post: B.post.id, els: [], all: S.data.els }).then(function (r) { if (typeof r.css === 'string') setCss(r.css); }); }
    return api('POST', 'render', { post: B.post.id, els: missing, all: S.data.els }).then(function (r) {
      if (typeof r.css === 'string') setCss(r.css);
      missing.forEach(function (n) {
        var el = r.html && r.html[n.id] ? parse(r.html[n.id]) : null;
        if (el) { host.appendChild(el); afterDraw(el); }
      });
      place();
    });
  }
  var redraw = {};
  function changed(id, then) {
    clearTimeout(redraw[id]);
    redraw[id] = setTimeout(function () { var f = find(id); if (f) render([f.node]).then(function () { if (then) then(); }); }, 220);
  }

  /* ------------------------------------------------------------ selection and toolbar */
  function select(id) {
    S.sel = id; S.tab = 'content';
    markSel(); show('element');
    if (S.nav) navigator();
  }
  function markSel() {
    if (!S.doc) return;
    Array.prototype.forEach.call(S.doc.querySelectorAll('.ye-selected'), function (x) { x.classList.remove('ye-selected'); });
    var el = S.sel ? domOf(S.sel) : null;
    if (el) el.classList.add('ye-selected');
    placeTools();
  }
  function placeTools() {
    if (!tools || !S.doc) return;
    if (hoverTag) hoverTag.hidden = true;
    var el = S.sel ? domOf(S.sel) : null, f = S.sel ? find(S.sel) : null;
    if (sizer) sizer.hidden = true;
    if (!el || !f) { tools.hidden = true; return; }
    tools.textContent = '';
    var label = S.doc.createElement('span'); label.className = 'ye-tools-t';
    label.appendChild(nodeIcon(f.node, 14, S.doc)); label.appendChild(S.doc.createTextNode(titleOf(f.node)));
    tools.classList.toggle('is-con', f.node.t === 'c');
    var drag = toolBtn('drag', __('Drag to move', 'yalla')); drag.classList.add('ye-tools-grab');
    tools.appendChild(drag); tools.appendChild(label);
    var fk = freeKid(f.node.id);
    if (f.node.t === 'c') tools.appendChild(toolBtn('add', __('Add a container inside', 'yalla'), function () { insert(newContainer({ width_in: 'full' }), f.node, f.node.c.length); }));
    if (fk) {
      tools.appendChild(toolBtn('z-front', __('Bring forward', 'yalla'), function () { restack(1); }));
      tools.appendChild(toolBtn('z-back', __('Send backward', 'yalla'), function () { restack(-1); }));
    }
    tools.appendChild(toolBtn('up', __('Move up', 'yalla'), function () { nudge(-1); }));
    tools.appendChild(toolBtn('down', __('Move down', 'yalla'), function () { nudge(1); }));
    tools.appendChild(toolBtn('duplicate', __('Duplicate', 'yalla'), duplicate));
    tools.appendChild(toolBtn('delete', __('Delete', 'yalla'), remove));
    var mb = toolBtn('dots', __('More', 'yalla'));
    mb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var r2 = mb.getBoundingClientRect(), fr = frame.getBoundingClientRect(); menuAt(fr.left + r2.left, fr.top + r2.bottom + 4, elementMenu(f.node)); });
    tools.appendChild(mb);
    tools.hidden = false;
    var r = el.getBoundingClientRect(), sx = S.win.scrollX, sy = S.win.scrollY, tw = tools.offsetWidth;
    var top = r.top + sy - 32; if (r.top < 34) top = r.top + sy + 4;
    var rtl = S.doc.documentElement.dir === 'rtl';
    var left = rtl ? r.left + sx + 4 : r.right + sx - tw - 4;
    left = Math.max(sx + 2, Math.min(left, sx + S.doc.documentElement.clientWidth - tw - 2));
    tools.style.top = top + 'px'; tools.style.left = left + 'px';
    // An element placed freely: handles to resize it.
    if (fk && sizer && !S.drag) {
      sizer.hidden = false;
      sizer.style.cssText = 'left:' + (r.left + sx) + 'px;top:' + (r.top + sy) + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    }
  }
  function toolBtn(icon, label, fn) {
    var b = S.doc.createElement('button'); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
    b.appendChild(ui(icon, 16, S.doc));
    if (fn) b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(); });
    return b;
  }

  /* ------------------------------------------------------------ structure changes */
  // at: the point it was dropped on (in a free container, its place).
  function insert(node, parent, index, at) {
    if (!parent && node.t === 'w') { var box = newContainer({}); box.c.push(node); node = box; }
    remember();
    var list = parent ? parent.c : S.data.els;
    list.splice(Math.max(0, Math.min(index, list.length)), 0, node);
    var free = parent && freeOn(parent);
    if (free) placeIn(node, parent, at, 0);
    S.sel = node.t === 'c' && node.c.length && node.c[0].t === 'w' ? node.c[0].id : node.id;
    reconcile(parent).then(function () {
      if (free && fitFree(parent)) refreshCss();
      var el = domOf(node.id); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    show('element');
    if (S.nav) navigator();
  }
  function move(id, parent, index, at) {
    var f = find(id);
    if (!f) return;
    if (parent && (parent.id === id || contains(f.node, parent.id))) return;
    var node = f.node;
    if (!parent && node.t === 'w') { var box = newContainer({}); remember(); f.list.splice(f.index, 1); box.c.push(node); S.data.els.splice(index, 0, box); syncMove(f.parent, null); return; }
    var free = parent && freeOn(parent), was = domOf(id), wide = was ? was.getBoundingClientRect().width : 0;
    // Moved within its free container: it keeps its place in the order.
    if (free && at && f.parent && f.parent.id === parent.id) index = f.index;
    remember();
    var list = parent ? parent.c : S.data.els;
    if (list === f.list && index > f.index) index--;
    f.list.splice(f.index, 1);
    list.splice(Math.max(0, Math.min(index, list.length)), 0, node);
    if (free) placeIn(node, parent, at, wide);
    syncMove(f.parent, parent).then(function () {
      var more = free && fitFree(parent);
      if (f.parent && f.parent !== parent && freeOn(f.parent) && fitFree(f.parent)) more = true;
      if (more) refreshCss();
    });
  }
  function syncMove(from, to) {
    var p = Promise.resolve();
    if (!from || !to || from.id !== to.id) p = reconcile(to);
    p = p.then(function () { return reconcile(from); }).then(function () {
      // Containers that hold the moved one get drawn again for their CSS order.
      markSel();
    });
    if (S.nav) navigator();
    return p;
  }
  function nudge(dir) {
    var f = S.sel && find(S.sel);
    if (!f) return;
    var to = f.index + dir;
    if (to < 0 || to >= f.list.length) return;
    remember();
    f.list.splice(f.index, 1); f.list.splice(to, 0, f.node);
    reconcile(f.parent);
    if (S.nav) navigator();
  }
  function duplicate() {
    var f = S.sel && find(S.sel);
    if (!f) return;
    var copy = reid(clone(f.node));
    remember();
    // A copy in a free container sits a little below and aside the original.
    var orig = freeKid(f.node.id) && domOf(f.node.id);
    if (orig) { var ob = boxIn(orig, orig.parentNode); ob.x += isRtl(orig.parentNode) ? -16 : 16; ob.y += 16; setPlace(copy, orig.parentNode, ob, { x: 1, y: 1 }); }
    f.list.splice(f.index + 1, 0, copy);
    S.sel = copy.id;
    reconcile(f.parent).then(function () { if (orig && fitFree(f.parent)) refreshCss(); markSel(); });
    show('element');
    if (S.nav) navigator();
  }
  function remove() {
    var f = S.sel && find(S.sel);
    if (!f) return;
    remember();
    f.list.splice(f.index, 1);
    S.sel = null;
    reconcile(f.parent);
    show('widgets');
    if (S.nav) navigator();
    say(sprintf(__('%s deleted.', 'yalla'), titleOf(f.node)), false, false, { label: __('Undo', 'yalla'), fn: undo });
  }
  function copy() {
    var f = S.sel && find(S.sel);
    if (f) { storeSet('yalla-editor-clip', JSON.stringify(f.node)); say(__('Copied.', 'yalla')); }
  }
  function paste() {
    var raw = storeGet('yalla-editor-clip'), node;
    try { node = JSON.parse(raw || 'null'); } catch (e) { node = null; }
    if (!node || (node.t !== 'c' && !DEFS[node.w])) return;
    tidy({ els: [node] });
    node = reid(node);
    var f = S.sel && find(S.sel);
    if (f && f.node.t === 'c' && node.t === 'w') insert(node, f.node, f.node.c.length);
    else if (f) insert(node, f.parent, f.index + 1);
    else insert(node, null, S.data.els.length);
  }

  /* ------------------------------------------------------------ drag and drop */
  var target = null;
  function endDrag() { S.drag = null; hideDrop(); document.body.classList.remove('ye-dragging'); }
  function hideDrop() {
    if (dropLine) dropLine.hidden = true;
    if (S.doc) Array.prototype.forEach.call(S.doc.querySelectorAll('.ye-dropin'), function (x) { x.classList.remove('ye-dropin'); });
    target = null;
  }
  // A widget from the panel (or a row of the navigator) dragged over the page.
  function dragOver(e) {
    if (!S.drag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = S.drag.move ? 'move' : 'copy';
    edgeScroll(e.clientY);
    aimAt(e.clientX, e.clientY, e.target);
  }
  // Near the top or bottom of the frame, the page scrolls.
  function edgeScroll(y) {
    var vh = S.win.innerHeight;
    if (y < 60) S.win.scrollBy(0, -Math.ceil((60 - y) / 3));
    else if (y > vh - 60) S.win.scrollBy(0, Math.ceil((y - vh + 60) / 3));
  }
  // The drop line along a box: across it at y, or down it at x (vertical).
  function lineAt(r, vertical, at) {
    var sx = S.win.scrollX, sy = S.win.scrollY;
    dropLine.hidden = false;
    dropLine.classList.toggle('is-v', vertical);
    if (vertical) dropLine.style.cssText = 'left:' + (at + sx - 2) + 'px;top:' + (r.top + sy) + 'px;width:4px;height:' + r.height + 'px';
    else dropLine.style.cssText = 'left:' + (r.left + sx) + 'px;top:' + (at + sy - 2) + 'px;width:' + r.width + 'px;height:4px';
  }
  // Where the dragged element would go, for the point x, y over t (in the frame).
  function aimAt(x, y, t) {
    hideDrop();
    var root = rootEl(), mv = S.drag && S.drag.move ? find(S.drag.move) : null;
    // A whole section goes before or after another section.
    if (mv && !mv.parent && mv.node.t === 'c') { aimSection(y); return; }
    if (!t || !t.closest) return;
    if (t.closest('[data-ye-addbar]')) { addbar.classList.add('ye-dropin'); target = { parent: null, index: S.data.els.length }; return; }
    var el = t.closest('[data-ye-id]');
    if (!el) {
      if (root && root.contains(t)) target = { parent: null, index: S.data.els.length };
      return;
    }
    var id = el.getAttribute('data-ye-id'), f = find(id);
    if (!f) return;
    var r = el.getBoundingClientRect();
    if (f.node.t === 'c') {
      var inner = el.querySelector(':scope > .ye-con-in'), free = freeOn(f.node);
      var edge = 10;
      var nearEdge = y - r.top < edge || r.bottom - y < edge;
      if (!nearEdge && (t === el || t === inner || !f.node.c.length || free)) {
        el.classList.add('ye-dropin');
        target = { parent: f.node, index: free ? f.node.c.length : indexAt(f.node, inner, x, y), at: free ? { x: x, y: y } : null };
        return;
      }
    }
    // Over an element of a free container: into that container, at the point.
    if (f.parent && freeOn(f.parent)) {
      var pe = domOf(f.parent.id);
      if (pe) pe.classList.add('ye-dropin');
      target = { parent: f.parent, index: f.parent.c.length, at: { x: x, y: y } };
      return;
    }
    var host = el.parentNode, across = false;
    if (host) { var cs = S.win.getComputedStyle(host); across = /row/.test(cs.flexDirection) && cs.display.indexOf('flex') >= 0 || cs.display.indexOf('grid') >= 0; }
    var rtl = S.win.getComputedStyle(el).direction === 'rtl';
    // On the left or right edge of a widget in a column: the two side by side.
    if (!across && f.node.t === 'w' && (!mv || mv.node.id !== id)) {
      var zone = Math.min(48, r.width * 0.2), onLeft = x - r.left < zone, onRight = r.right - x < zone;
      if (onLeft || onRight) {
        target = { wrap: id, after: onRight !== rtl };
        lineAt(r, true, onLeft ? r.left + 2 : r.right - 2);
        return;
      }
    }
    var after = across ? (rtl ? x < r.left + r.width / 2 : x > r.left + r.width / 2) : y > r.top + r.height / 2;
    target = { parent: f.parent, index: f.index + (after ? 1 : 0) };
    if (across) lineAt(r, true, after !== rtl ? r.right : r.left);
    else lineAt(r, false, after ? r.bottom : r.top);
  }
  function aimSection(y) {
    var root = rootEl(), kids = root ? Array.prototype.slice.call(root.querySelectorAll(':scope > [data-ye-id]')) : [];
    if (!kids.length) return;
    for (var i = 0; i < kids.length; i++) { var r = kids[i].getBoundingClientRect(); if (y < r.top + r.height / 2) break; }
    var at = kids[i] ? find(kids[i].getAttribute('data-ye-id')) : null;
    target = { parent: null, index: at ? at.index : S.data.els.length };
    var ref = (kids[i] || kids[kids.length - 1]).getBoundingClientRect();
    lineAt(ref, false, kids[i] ? ref.top : ref.bottom);
  }
  function indexAt(node, inner, x, y) {
    if (!inner) return node.c.length;
    var kids = Array.prototype.slice.call(inner.querySelectorAll(':scope > [data-ye-id]'));
    for (var i = 0; i < kids.length; i++) {
      var r = kids[i].getBoundingClientRect();
      if (y < r.top + r.height / 2 && x < r.right + 4) return i;
    }
    return node.c.length;
  }
  function drop(e) {
    if (!S.drag) return;
    e.preventDefault();
    var t = target, d = S.drag;
    endDrag();
    if (t) place(t, d);
  }
  function place(t, d) {
    if (t.wrap) besides(t, d);
    else if (d.move) move(d.move, t.parent, t.index, t.at);
    else if (d.w === '__container') insert(newContainer(t.parent ? { width_in: 'full' } : {}), t.parent, t.index, t.at);
    else if (d.w) insert(newWidget(d.w), t.parent, t.index, t.at);
  }
  // Dropped beside a widget: the two side by side, in a new row of two columns.
  function besides(t, d) {
    var tf = find(t.wrap), node, from = null, mf = d.move ? find(d.move) : null;
    if (!tf) return;
    if (d.move) {
      if (!mf || mf.node.id === t.wrap || contains(mf.node, t.wrap)) return;
      node = mf.node;
    } else if (d.w === '__container') node = newContainer({ width_in: 'full' });
    else if (d.w) node = newWidget(d.w);
    else return;
    remember();
    if (mf) { from = mf.parent; mf.list.splice(mf.index, 1); }
    tf = find(t.wrap);
    var none = { t: '0', e: '0', b: '0', s: '0', u: 'px' };
    var row = newContainer({ dir: 'row', dir__m: 'column', width_in: 'full', _padding: clone(none) });
    (t.after ? [tf.node, node] : [node, tf.node]).forEach(function (n) {
      var col = newContainer({ width_in: 'full', width: '50%', width__m: '100%', _padding: clone(none) });
      col.c.push(n); row.c.push(col);
    });
    tf.list.splice(tf.index, 1, row);
    S.sel = node.id;
    (mf ? syncMove(from, tf.parent) : reconcile(tf.parent)).then(markSel);
    show('element');
    if (S.nav) navigator();
  }

  /* Pressing on an element (or its name or handle in the toolbar) and moving
     the pointer a little drags it: in a free container to any place there,
     else between the elements. A plain click still only selects. */
  var press = null, noClick = false;
  function pressDown(e) {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.isPrimary === false) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var id = null, grab = false, rs = t.closest('.ye-rs');
    if (rs) {
      if (!freeKid(S.sel)) return;
      e.preventDefault();
      press = { id: S.sel, x: e.clientX, y: e.clientY, size: rs.getAttribute('data-d') };
      pressBegin(e);
      return;
    }
    if (t.closest('.ye-tools')) {
      if (t.closest('.ye-tools-grab')) grab = true;
      else if (!t.closest('.ye-tools-t')) return;
      id = S.sel;
    } else {
      if (t.closest('.ye-addbar,input,textarea,select,[contenteditable="true"],[contenteditable=""]')) return;
      var el = t.closest('[data-ye-id]');
      if (!el) return;
      id = el.getAttribute('data-ye-id');
      // The selected element of a free container moves as a whole.
      var fs = freeKid(S.sel);
      if (fs && fs.node.id !== id && contains(fs.node, id)) id = S.sel;
    }
    if (!id || !find(id)) return;
    if (grab) e.preventDefault();
    press = { id: id, x: e.clientX, y: e.clientY, grab: grab };
  }
  function pressMove(e) {
    if (!press) return;
    if (!press.on) {
      if (Math.abs(e.clientX - press.x) + Math.abs(e.clientY - press.y) < 5) return;
      pressBegin(e);
      if (!press) return;
    }
    e.preventDefault();
    if (live) freeMove(e);
    else if (S.drag) { edgeScroll(e.clientY); aimAt(e.clientX, e.clientY, S.doc.elementFromPoint(e.clientX, e.clientY)); }
  }
  function pressBegin(e) {
    var p = press, f = find(p.id), el = domOf(p.id);
    if (!f || !el) { press = null; return; }
    p.on = true;
    try { S.win.getSelection().removeAllRanges(); } catch (x) { /* nothing selected */ }
    try { S.doc.documentElement.setPointerCapture(e.pointerId); } catch (x) { /* an old browser */ }
    closePop();
    if (S.sel !== p.id) select(p.id);
    S.doc.documentElement.classList.add('ye-moving');
    if (p.size) S.doc.documentElement.classList.add('is-rs-' + ({ n: 'ns', s: 'ns', e: 'ew', w: 'ew', ne: 'nesw', sw: 'nesw' }[p.size] || 'nwse'));
    var fk = !p.grab && freeKid(p.id);
    if (fk) { freeStart(fk, el, p.size ? 'size' : 'move', p.size || '', p.x, p.y); return; }
    if (p.size) { press = null; endMoving(); return; }
    S.drag = { move: p.id };
    el.classList.add('ye-lifting');
    tools.hidden = true; sizer.hidden = true;
    if (hoverTag) hoverTag.hidden = true;
  }
  function pressUp(e) {
    var p = press;
    press = null;
    if (!p || !p.on) return;
    noClick = e.type === 'pointerup';
    setTimeout(function () { noClick = false; }, 0);
    try { S.doc.documentElement.releasePointerCapture(e.pointerId); } catch (x) { /* already released */ }
    endMoving();
    if (live) { freeEnd(e.type === 'pointerup'); return; }
    var t = target, d = S.drag, el = domOf(p.id);
    if (el) el.classList.remove('ye-lifting');
    endDrag();
    if (t && d && e.type === 'pointerup') place(t, d); else markSel();
  }

  function endMoving() { S.doc.documentElement.classList.remove('ye-moving', 'is-rs-ns', 'is-rs-ew', 'is-rs-nesw', 'is-rs-nwse'); }

  /* ------------------------------------------------------------ free arrangement */
  /* In a container arranged freely, each element has its place: _fx (from
     the start side), _fy (from the top), _fw and _fh, per device (desktop,
     then __t and __m). The page's CSS reads them (front.css), so the page
     itself needs no script. Here they are shown live while the element
     moves, and written when it is dropped. */
  function isFree(n) { return !!(n && n.t === 'c' && n.s && n.s.arrange === 'free'); }
  // Free on the device shown (on mobile only when the container keeps the places).
  function freeOn(n) { return isFree(n) && (S.device !== 'm' || n.s.free_m === 'yes'); }
  // The element (as found) when it sits in a free container on this device.
  function freeKid(id) { var f = id ? find(id) : null; return f && f.parent && freeOn(f.parent) ? f : null; }
  // A responsive setting's value on the device shown (else from a bigger screen).
  function rv(s, id) {
    var order = S.device === 'm' ? [id + '__m', id + '__t', id] : (S.device === 't' ? [id + '__t', id] : [id]);
    for (var i = 0; i < order.length; i++) if (s && Object.prototype.hasOwnProperty.call(s, order[i]) && !blank(s[order[i]])) return s[order[i]];
    return '';
  }
  function unitOf(s, id, def) { var m = /([a-z%]+)$/.exec(String(rv(s, id))); return m ? m[1] : def; }
  function pxOf(v, total) { var n = parseFloat(v); if (isNaN(n)) return 0; return /%$/.test(String(v)) ? total * n / 100 : n; }
  function toUnit(px, unit, total) { return unit === '%' ? (total ? +(px / total * 100).toFixed(3) : 0) + '%' : Math.round(px) + 'px'; }
  function isRtl(el) { return S.win.getComputedStyle(el).direction === 'rtl'; }
  function innerOf(id) { var el = domOf(id); return el ? el.querySelector(':scope > .ye-con-in') : null; }
  function kidsOf(inn) { return Array.prototype.slice.call(inn.querySelectorAll(':scope > [data-ye-id]')); }
  // An element's box in its container (px; x from the left).
  function boxIn(el, inn) { var r = el.getBoundingClientRect(), ir = inn.getBoundingClientRect(); return { x: r.left - ir.left, y: r.top - ir.top, w: r.width, h: r.height }; }
  // Writes values for the device shown; a new element gets them for desktop too.
  function putPos(node, vals) {
    node.s = node.s || {};
    Object.keys(vals).forEach(function (k) {
      if (S.device !== 'd' && blank(node.s[k])) node.s[k] = vals[k];
      node.s[k + DEV[S.device]] = vals[k];
    });
  }
  // A box (px, x from the left) as the element's settings, each in its unit.
  function setPlace(node, inn, b, keys) {
    var W = inn.clientWidth, v = {};
    node.s = node.s || {};
    if (keys.x) v._fx = toUnit(isRtl(inn) ? W - b.x - b.w : b.x, unitOf(node.s, '_fx', '%'), W);
    if (keys.y) v._fy = toUnit(b.y, unitOf(node.s, '_fy', 'px'), inn.clientHeight);
    if (keys.w) v._fw = toUnit(b.w, unitOf(node.s, '_fw', '%'), W);
    if (keys.h) v._fh = Math.round(b.h) + 'px';
    putPos(node, v);
  }
  // Shown at once, before the page's CSS has it.
  var liveEls = [], liveGen = 0;
  function liveVar(el, name, v) { el.style.setProperty(name, v); if (liveEls.indexOf(el) < 0) liveEls.push(el); liveGen++; }
  function clearLive() {
    liveEls.forEach(function (el) { ['--ye-fx', '--ye-fy', '--ye-fw', '--ye-fh', '--ye-free-h'].forEach(function (p) { el.style.removeProperty(p); }); });
    liveEls = [];
  }
  function showPlace(el, inn, b, keys) {
    var W = inn.clientWidth;
    if (keys.x) liveVar(el, '--ye-fx', (isRtl(inn) ? W - b.x - b.w : b.x) + 'px');
    if (keys.y) liveVar(el, '--ye-fy', b.y + 'px');
    if (keys.w) liveVar(el, '--ye-fw', b.w + 'px');
    if (keys.h) liveVar(el, '--ye-fh', b.h + 'px');
  }
  // The page's CSS again (only the CSS), then the live values give way to it.
  var refreshCss = debounce(function () {
    var gen = liveGen;
    api('POST', 'render', { post: B.post.id, els: [], all: S.data.els }).then(function (r) {
      if (!S.doc) return;
      if (typeof r.css === 'string') setCss(r.css);
      if (gen === liveGen && !live) clearLive();
    }).catch(function (e) { say((e && e.message) || __('The page could not be drawn. Check your connection.', 'yalla'), true); });
  }, 160);
  // The lowest bottom of the elements in a free container.
  function needOf(inn, skip) {
    var top = inn.getBoundingClientRect().top, need = 0;
    kidsOf(inn).forEach(function (k) { if (k !== skip) need = Math.max(need, k.getBoundingClientRect().bottom - top); });
    return Math.ceil(need);
  }
  // The free container as tall as its elements need, on the device shown
  // (saved as its height, so the page needs no script). grow: only taller.
  function fitFree(con, grow) {
    if (!freeOn(con)) return false;
    var inn = innerOf(con.id);
    if (!inn) return false;
    var need = needOf(inn), have = parseFloat(rv(con.s, 'free_h')) || 0, key = 'free_h' + DEV[S.device];
    if (need === have || (grow && need <= have)) return false;
    if (need) con.s[key] = need + 'px'; else delete con.s[key];
    liveVar(inn, '--ye-free-h', need + 'px');
    return true;
  }
  function growFree() {
    var more = false;
    (function walk(list) { list.forEach(function (n) { if (n.c) { if (freeOn(n) && fitFree(n, true)) more = true; walk(n.c); } }); })(S.data.els);
    if (more) { dirty(true); refreshCss(); }
  }
  // A container just set to Free: its elements keep the places they had,
  // a widget only as wide as its content when that moves nothing in it.
  function freeze(con) {
    var inn = innerOf(con.id);
    if (!inn) return;
    var rtl = isRtl(inn), list = kidsOf(inn).map(function (el) {
      var k = find(el.getAttribute('data-ye-id')), b = boxIn(el, inn);
      return { k: k, b: b, w: k && k.node.t === 'w' ? snug(el) : b.w };
    });
    list.forEach(function (o) {
      if (!o.k || !blank(o.k.node.s && o.k.node.s._fx)) return;
      if (o.w < o.b.w) { if (rtl) o.b.x += o.b.w - o.w; o.b.w = o.w; }
      setPlace(o.k.node, inn, o.b, { x: 1, y: 1, w: 1 });
    });
  }
  // The width an element's content needs, if it can be that narrow with its
  // words and pictures staying where they are; else its width.
  function snug(el) {
    var full = el.getBoundingClientRect().width, rg = S.doc.createRange();
    function reach() {
      var l = Infinity, r = -Infinity, walk = S.doc.createTreeWalker(el, 5), n, rects;
      while ((n = walk.nextNode())) {
        rects = [];
        if (n.nodeType === 3) { if (n.nodeValue.trim()) { rg.selectNodeContents(n); rects = rg.getClientRects(); } }
        else if (/^(img|svg|video|iframe|canvas|input)$/i.test(n.tagName)) rects = [n.getBoundingClientRect()];
        Array.prototype.forEach.call(rects, function (q) { if (q.width) { l = Math.min(l, q.left); r = Math.max(r, q.right); } });
      }
      return [l, r];
    }
    var a = reach();
    if (a[0] === Infinity) return full;
    el.style.setProperty('width', 'max-content'); el.style.setProperty('max-width', '100%');
    var w = el.getBoundingClientRect().width, b = reach();
    el.style.removeProperty('width'); el.style.removeProperty('max-width');
    return Math.abs(a[0] - b[0]) < 1 && Math.abs(a[1] - b[1]) < 1 && w + 1 < full ? Math.ceil(w) + 1 : full;
  }
  // A place for an element put in a free container: where it was dropped,
  // else under the others. wide: its width before (px), if it had one.
  function placeIn(node, parent, at, wide) {
    var inn = innerOf(parent.id);
    if (!inn) return;
    var ir = inn.getBoundingClientRect(), W = inn.clientWidth || ir.width, rtl = isRtl(inn);
    node.s = node.s || {};
    var w = rv(node.s, '_fw') ? pxOf(rv(node.s, '_fw'), W) : (wide && wide < W ? wide : W / 2);
    var b = { w: w, h: 0, x: 0, y: 0 };
    if (at) { b.x = rtl ? at.x - ir.left - w : at.x - ir.left; b.y = at.y - ir.top; } else { var low = needOf(inn, domOf(node.id)); b.y = low ? low + 16 : 0; b.x = rtl ? W - w : 0; }
    b.x = Math.max(0, Math.min(b.x, W - w)); b.y = Math.max(0, Math.round(b.y));
    setPlace(node, inn, b, { x: 1, y: 1, w: 1 });
  }
  function keepPanel() {
    if (S.view !== 'element') return;
    var st = sideBody.scrollTop;
    panel();
    sideBody.scrollTop = st;
  }
  var panelSoon = debounce(keepPanel, 300);

  // Moving or resizing with the pointer.
  var live = null;
  function freeStart(f, el, mode, dir, x0, y0) {
    var inn = el.parentNode, b = boxIn(el, inn);
    live = {
      f: f, el: el, inn: inn, mode: mode, dir: dir, b0: b, b: clone(b),
      px: x0 + S.win.scrollX, py: y0 + S.win.scrollY, W: inn.clientWidth, H: inn.getBoundingClientRect().height,
      others: kidsOf(inn).filter(function (k) { return k !== el; }).map(function (k) { return boxIn(k, inn); })
    };
    S.drag = { free: true };
    tools.hidden = true; sizer.hidden = true;
    if (hoverTag) hoverTag.hidden = true;
  }
  // The lines an edge or centre snaps to: the container's and the other elements'.
  function snapTo(points, axis, L) {
    var lines = axis === 'x' ? [0, L.W / 2, L.W] : [0, L.H / 2, L.H], best = null;
    L.others.forEach(function (o) { if (axis === 'x') lines.push(o.x, o.x + o.w / 2, o.x + o.w); else lines.push(o.y, o.y + o.h / 2, o.y + o.h); });
    points.forEach(function (p) {
      lines.forEach(function (l) { var d = l - p; if (Math.abs(d) <= 6 && (!best || Math.abs(d) < Math.abs(best.d))) best = { d: d, at: l }; });
    });
    return best;
  }
  function freeMove(e) {
    var L = live, dx = e.clientX + S.win.scrollX - L.px, dy = e.clientY + S.win.scrollY - L.py;
    var b = clone(L.b0), snap = !e.altKey, hit = { x: null, y: null }, d = L.dir, s;
    if (L.mode === 'move') {
      b.x += dx; b.y += dy;
      if (snap) {
        s = snapTo([b.x, b.x + b.w / 2, b.x + b.w], 'x', L); if (s) { b.x += s.d; hit.x = s.at; }
        s = snapTo([b.y, b.y + b.h / 2, b.y + b.h], 'y', L); if (s) { b.y += s.d; hit.y = s.at; }
      }
      b.x = Math.max(0, Math.min(b.x, Math.max(0, L.W - b.w)));
      b.y = Math.max(0, b.y);
    } else {
      if (/e/.test(d)) b.w = L.b0.w + dx;
      if (/w/.test(d)) { b.w = L.b0.w - dx; b.x = L.b0.x + dx; }
      if (/s/.test(d)) b.h = L.b0.h + dy;
      if (/n/.test(d)) { b.h = L.b0.h - dy; b.y = L.b0.y + dy; }
      if (snap) {
        if (/e/.test(d) && (s = snapTo([b.x + b.w], 'x', L))) { b.w += s.d; hit.x = s.at; }
        if (/w/.test(d) && (s = snapTo([b.x], 'x', L))) { b.x += s.d; b.w -= s.d; hit.x = s.at; }
        if (/s/.test(d) && (s = snapTo([b.y + b.h], 'y', L))) { b.h += s.d; hit.y = s.at; }
        if (/n/.test(d) && (s = snapTo([b.y], 'y', L))) { b.y += s.d; b.h -= s.d; hit.y = s.at; }
      }
      // Shift on a corner keeps the proportions.
      if (e.shiftKey && d.length === 2 && L.b0.w && L.b0.h) { var nh = b.w * L.b0.h / L.b0.w; if (/n/.test(d)) b.y += b.h - nh; b.h = nh; }
      if (b.w < 16) { if (/w/.test(d)) b.x -= 16 - b.w; b.w = 16; }
      if (b.h < 16) { if (/n/.test(d)) b.y -= 16 - b.h; b.h = 16; }
      if (b.x < 0) { b.w += b.x; b.x = 0; }
      if (b.x + b.w > L.W) b.w = L.W - b.x;
      if (b.y < 0) { b.h += b.y; b.y = 0; }
    }
    L.b = b;
    L.sized = L.mode === 'size';
    L.tall = L.sized && /[ns]/.test(d);
    showPlace(L.el, L.inn, b, { x: 1, y: 1, w: L.sized, h: L.tall });
    if (!L.tall) b.h = L.el.getBoundingClientRect().height;
    // The area grows with the element.
    var need = b.y + b.h;
    L.others.forEach(function (o) { need = Math.max(need, o.y + o.h); });
    liveVar(L.inn, '--ye-free-h', Math.ceil(need) + 'px');
    drawGuides(L, b, hit);
  }
  function freeEnd(keep) {
    var L = live;
    live = null; S.drag = null;
    if (guides) guides.textContent = '';
    if (!L) return;
    var b = L.b, b0 = L.b0;
    var moved = Math.abs(b.x - b0.x) > 0.4 || Math.abs(b.y - b0.y) > 0.4 || (L.sized && (Math.abs(b.w - b0.w) > 0.4 || Math.abs(b.h - b0.h) > 0.4));
    if (!keep || !moved) { clearLive(); markSel(); return; }
    remember();
    setPlace(L.f.node, L.inn, b, { x: 1, y: 1, w: L.sized, h: L.tall });
    fitFree(L.f.parent);
    refreshCss();
    markSel();
    if (S.sel === L.f.node.id) keepPanel();
  }
  // Arrow keys: 1 px, with Shift 10 px.
  function nudgeFree(dx, dy) {
    var f = freeKid(S.sel), el = f && domOf(f.node.id);
    if (!el) return;
    var inn = el.parentNode, b = boxIn(el, inn), W = inn.clientWidth;
    b.x = Math.max(0, Math.min(b.x + dx, Math.max(0, W - b.w)));
    b.y = Math.max(0, b.y + dy);
    remember('nudge:' + f.node.id);
    showPlace(el, inn, b, { x: 1, y: 1 });
    setPlace(f.node, inn, b, { x: 1, y: 1 });
    fitFree(f.parent);
    refreshCss();
    placeTools();
    panelSoon();
  }
  // Bring forward, send backward: the z-index, past the next element.
  function zOf(n) { var v = parseInt(n.s && n.s._z, 10); return isNaN(v) ? 0 : v; }
  function restack(dir) {
    var f = freeKid(S.sel);
    if (!f) return;
    var me = zOf(f.node), others = f.list.filter(function (n) { return n !== f.node; }).map(zOf);
    var near = others.filter(function (v) { return dir > 0 ? v >= me : v <= me; }), z;
    if (!near.length) { say(dir > 0 ? __('This element is already in front.', 'yalla') : __('This element is already at the back.', 'yalla')); return; }
    z = dir > 0 ? Math.min.apply(null, near) + 1 : Math.max.apply(null, near) - 1;
    z = Math.max(-10, Math.min(9999, z));
    if (z === me) return;
    remember();
    f.node.s._z = String(z);
    refreshCss();
    keepPanel();
  }
  // Guide lines where an edge or centre lines up, and the distances to the container's sides.
  function drawGuides(L, b, hit) {
    guides.textContent = '';
    var ir = L.inn.getBoundingClientRect(), ox = ir.left + S.win.scrollX, oy = ir.top + S.win.scrollY, rtl = isRtl(L.inn);
    var low = Math.max(L.H, b.y + b.h), doc = S.doc;
    function box(cls, x, y, w, h) { var d = doc.createElement('div'); d.className = cls; d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; guides.appendChild(d); return d; }
    function tag(text, x, y) { var d = box('ye-guide-n', x, y, 0, 0); d.style.width = ''; d.style.height = ''; d.textContent = text; }
    if (hit.x !== null) box('ye-guide is-v', ox + hit.x, oy + Math.min(0, b.y), 1, low - Math.min(0, b.y));
    if (hit.y !== null) box('ye-guide is-h', ox, oy + hit.y, L.W, 1);
    // From the start side and from the top.
    var sx = rtl ? b.x + b.w : 0, sw = rtl ? L.W - b.x - b.w : b.x, cy = b.y + b.h / 2, cx = b.x + b.w / 2;
    if (sw >= 1) { box('ye-ruler is-h', ox + sx, oy + cy, sw, 0); tag(String(Math.round(sw)), ox + sx + sw / 2, oy + cy); }
    if (b.y >= 1) { box('ye-ruler is-v', ox + cx, oy, 0, b.y); tag(String(Math.round(b.y)), ox + cx, oy + b.y / 2); }
    if (L.sized) tag(Math.round(b.w) + ' × ' + Math.round(b.h), ox + cx, oy + b.y + b.h + 14);
  }

  /* ------------------------------------------------------------ devices */
  function device(d) {
    S.device = d;
    Object.keys(devBtns).forEach(function (k) { devBtns[k].setAttribute('aria-pressed', k === d ? 'true' : 'false'); });
    frameBox.setAttribute('data-device', d);
    clearLive();
    setTimeout(function () { placeTools(); measure(); }, 300);
    // Free containers grow to what their elements need at this width.
    setTimeout(function () { if (S.doc) growFree(); }, 450);
    if (S.view === 'element') panel();
  }

  function measure() { widthOut.textContent = frame.clientWidth ? Math.round(frame.clientWidth) + ' px' : ''; }
  window.addEventListener('resize', debounce(measure, 120));

  /* ------------------------------------------------------------ panel */
  function show(view) { S.view = view; panel(); }
  function panel() {
    sideHead.textContent = ''; sideBody.textContent = '';
    var views = { widgets: widgetsView, element: elementView, page: pageView, kit: kitView, history: historyView };
    (views[S.view] || widgetsView)();
  }
  function head(title, back, icon, extra) {
    sideHead.appendChild(h('div', { cls: 'ye-side-top' }, [
      back ? btn('back', __('Back to the widgets', 'yalla'), function () { show('widgets'); }, 'ye-flip ye-back') : null,
      icon ? h('span', { cls: 'ye-side-ic' }, [icon]) : null,
      h('strong', { cls: 'ye-side-title', text: title }),
      extra || null
    ]));
  }
  // The widget's own editor icon, else its theme icon.
  function wicon(name, size, doc) {
    var d = name === '__container' ? CON : DEFS[name];
    var key = 'w-' + (name === '__container' ? 'container' : name);
    return B.ui[key] ? ui(key, size, doc) : ti(d ? d.icon : 'grid', size, doc);
  }
  function nodeIcon(node, size, doc) { return wicon(node.t === 'c' ? '__container' : node.w, size, doc); }

  function widgetsView() {
    head(__('Elements', 'yalla'), false, null, h('span', { cls: 'ye-count', text: String(Object.keys(DEFS).filter(function (n) { return !DEFS[n].hidden; }).length) }));
    var q = h('input', { type: 'search', cls: 'ye-input', placeholder: __('Search widgets…', 'yalla'), 'aria-label': __('Search widgets', 'yalla') });
    sideHead.appendChild(h('label', { cls: 'ye-search' }, [ui('search', 18), q, h('kbd', { text: '/' })]));
    var list = h('div', { cls: 'ye-wlist' });
    sideBody.appendChild(list);
    function draw() {
      list.textContent = '';
      var term = q.value.trim().toLowerCase();
      var groups = Object.keys(B.groups);
      var used = term ? [] : recent();
      if (used.length) groups.unshift('__recent');
      groups.forEach(function (g) {
        var tiles = [];
        var names = g === '__recent' ? used : g === 'layout' ? ['__container'] : Object.keys(DEFS).filter(function (n) { return n !== '__container' && DEFS[n].group === g && !DEFS[n].hidden; });
        names.forEach(function (n) {
          var d = DEFS[n];
          if (term && (d.title + ' ' + (d.keywords || []).join(' ')).toLowerCase().indexOf(term) < 0) return;
          var tile = h('button', { type: 'button', cls: 'ye-tile', draggable: 'true', title: d.title }, [h('span', { cls: 'ye-tile-ic' }, [wicon(n, 22)]), h('span', { cls: 'ye-tile-t', text: d.title })]);
          tile.addEventListener('dragstart', function (e) { S.drag = { w: n }; e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', 'ye'); document.body.classList.add('ye-dragging'); });
          tile.addEventListener('dragend', endDrag);
          tile.addEventListener('click', function () { addFromPanel(n); });
          tiles.push(tile);
        });
        if (!tiles.length) return;
        var open = S.open['g:' + g] !== false;
        var sec = h('section', { cls: 'ye-wgroup' + (open || term ? ' is-open' : '') + (g === '__recent' ? ' is-recent' : '') });
        var hd = h('button', { type: 'button', cls: 'ye-sec-h', 'aria-expanded': open || term ? 'true' : 'false', onclick: function () { S.open['g:' + g] = !open; draw(); } }, [h('span', { text: g === '__recent' ? __('Recently used', 'yalla') : B.groups[g] }), h('span', { cls: 'ye-sec-n', text: String(tiles.length) }), ui('expand', 18)]);
        sec.appendChild(hd);
        if (open || term) sec.appendChild(h('div', { cls: 'ye-tiles' }, tiles));
        list.appendChild(sec);
      });
      if (!list.childNodes.length) list.appendChild(h('div', { cls: 'ye-none' }, [ui('search', 28), h('p', { text: __('No widget matches that search.', 'yalla') })]));
    }
    q.addEventListener('input', draw);
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var first = list.querySelector('.ye-tile'); if (first) first.click(); } });
    draw();
    sideBody.appendChild(h('p', { cls: 'ye-hint' }, [ui('help', 16), h('span', { text: __('Drag a widget onto the page, or click it to add it after the selected element.', 'yalla') })]));
    searchBox = q;
  }
  var searchBox = null;
  function addFromPanel(name) {
    var node = name === '__container' ? newContainer({}) : newWidget(name);
    var f = S.sel && find(S.sel);
    if (!f) return insert(node, null, S.data.els.length);
    if (f.node.t === 'c') return insert(node.t === 'c' ? (node.s.width_in = 'full', node) : node, f.node, f.node.c.length);
    insert(node, f.parent, f.index + 1);
  }

  /* Element settings: Content, Style and Advanced. */
  function elementView() {
    var f = S.sel && find(S.sel);
    if (!f) return show('widgets');
    var node = f.node, def = defOf(node);
    var more = btn('dots', __('More', 'yalla'), function () { menu(more, elementMenu(node)); });
    head(titleOf(node), true, nodeIcon(node, 18), more);
    sideHead.appendChild(crumbs(node));
    var tabs = h('div', { cls: 'ye-tabs', role: 'tablist' });
    var names = { content: __('Content', 'yalla'), style: __('Style', 'yalla'), advanced: __('Advanced', 'yalla') };
    var ticons = { content: 'edit', style: 'paint', advanced: 'tune' };
    var have = {}, inFree = !!(f.parent && isFree(f.parent));
    function shown(c) { return !c.auto && (!c.free || inFree); }
    def.controls.forEach(function (c) { if (shown(c)) have[c.tab] = true; });
    Object.keys(names).forEach(function (t) {
      if (!have[t]) return;
      tabs.appendChild(h('button', { type: 'button', role: 'tab', cls: 'ye-tab' + (S.tab === t ? ' is-on' : ''), 'aria-selected': S.tab === t ? 'true' : 'false', onclick: function () { S.tab = t; panel(); } }, [ui(ticons[t], 16), h('span', { text: names[t] })]));
    });
    if (!have[S.tab]) S.tab = Object.keys(names).filter(function (t) { return have[t]; })[0];
    sideHead.appendChild(tabs);
    // Sections of this tab, with group controls (typography, border, background) folded together.
    var sections = [], bySec = {};
    def.controls.forEach(function (c) {
      if (c.tab !== S.tab || !shown(c)) return;
      if (!bySec[c.section]) { bySec[c.section] = []; sections.push(c.section); }
      bySec[c.section].push(c);
    });
    sections.forEach(function (name, i) {
      var key = (node.t === 'c' ? 'c' : node.w) + ':' + S.tab + ':' + name;
      // The Position section (in a free container) is open at first.
      var place = bySec[name].every(function (c) { return c.free; });
      var open = S.open[key] === undefined ? (i === 0 || place) : S.open[key];
      var sec = h('section', { cls: 'ye-sec' });
      sec.className = 'ye-sec' + (open ? ' is-open' : '');
      sec.appendChild(h('button', { type: 'button', cls: 'ye-sec-h', 'aria-expanded': open ? 'true' : 'false', onclick: function () { S.open[key] = !open; panel(); } }, [h('span', { text: name }), ui('expand', 18)]));
      if (open && place && !freeOn(f.parent)) {
        sec.appendChild(h('div', { cls: 'ye-sec-b' }, [h('p', { cls: 'ye-hint' }, [ui('mobile', 16), h('span', { text: __('On mobile, the elements of this container stand one under the other. To place them here too, turn on “Keep free positions on mobile” in the container’s settings.', 'yalla') })])]));
      } else if (open) {
        var body = h('div', { cls: 'ye-sec-b' }), groups = {};
        bySec[name].forEach(function (c) {
          if (c.group) {
            if (!groups[c.group]) {
              groups[c.group] = { box: groupBox(node, c), list: [] };
              body.appendChild(groups[c.group].box.wrap);
            }
            groups[c.group].list.push(c);
            return;
          }
          var row = control(node.s, c, function () { touch(node, c.id); }, node);
          if (row) body.appendChild(row);
        });
        Object.keys(groups).forEach(function (g) {
          var gr = groups[g];
          if (!gr.box.open) return;
          gr.list.forEach(function (c) { var row = control(node.s, c, function () { touch(node, c.id); }, node); if (row) gr.box.body.appendChild(row); });
        });
        sec.appendChild(body);
      }
      sideBody.appendChild(sec);
    });
  }
  // Where the element sits: the page, its containers, itself (each selectable).
  function crumbs(node) {
    var path = [], f = find(node.id);
    while (f) { path.unshift(f.node); f = f.parent ? find(f.parent.id) : null; }
    var nav = h('nav', { cls: 'ye-crumbs', 'aria-label': __('Where this element is', 'yalla') });
    nav.appendChild(h('button', { type: 'button', text: __('Page', 'yalla'), onclick: function () { S.sel = null; markSel(); show('widgets'); } }));
    path.forEach(function (n, i) {
      nav.appendChild(ui('chev', 14));
      var last = i === path.length - 1;
      nav.appendChild(h('button', { type: 'button', cls: last ? 'is-on' : '', 'aria-current': last ? 'true' : null, text: titleOf(n), onclick: last ? null : function () { select(n.id); } }));
    });
    // A long path shows its end: the element itself.
    window.requestAnimationFrame(function () { nav.scrollLeft = document.documentElement.dir === 'rtl' ? -nav.scrollWidth : nav.scrollWidth; });
    return nav;
  }
  function elementMenu(node) {
    var f = find(node.id);
    return [
      { icon: 'duplicate', label: __('Duplicate', 'yalla'), key: 'Ctrl+D', fn: duplicate },
      { icon: 'copy', label: __('Copy', 'yalla'), key: 'Ctrl+C', fn: copy },
      { icon: 'paste', label: __('Paste', 'yalla'), key: 'Ctrl+V', fn: paste, off: !storeGet('yalla-editor-clip') },
      '-',
      { icon: 'paint', label: __('Copy style', 'yalla'), key: 'Ctrl+Alt+C', fn: copyStyle },
      { icon: 'paint', label: __('Paste style', 'yalla'), key: 'Ctrl+Alt+V', fn: pasteStyle, off: !styleFits(node) },
      { icon: 'reset', label: __('Reset style', 'yalla'), fn: resetStyle },
      '-',
      freeKid(node.id) ? { icon: 'z-front', label: __('Bring forward', 'yalla'), fn: function () { restack(1); } } : null,
      freeKid(node.id) ? { icon: 'z-back', label: __('Send backward', 'yalla'), fn: function () { restack(-1); } } : null,
      { icon: 'select-parent', label: __('Select the container', 'yalla'), fn: function () { if (f && f.parent) select(f.parent.id); }, off: !f || !f.parent },
      { icon: 'up', label: __('Move up', 'yalla'), fn: function () { nudge(-1); }, off: !f || f.index === 0 },
      { icon: 'down', label: __('Move down', 'yalla'), fn: function () { nudge(1); }, off: !f || f.index >= f.list.length - 1 },
      { icon: 'layers', label: __('Navigator', 'yalla'), fn: function () { S.nav = true; navigator(); } },
      '-',
      { icon: 'delete', label: __('Delete', 'yalla'), key: 'Del', fn: remove, bad: true }
    ];
  }
  // Style: the settings on the Style and Advanced tabs, without the element's own id and name.
  function styleKeys(node) {
    var out = {};
    (defOf(node).controls || []).forEach(function (c) {
      if ((c.tab === 'style' || c.tab === 'advanced') && c.id !== '_cssid' && c.id !== '_title' && !c.free && !c.auto) { out[c.id] = 1; out[c.id + '__t'] = 1; out[c.id + '__m'] = 1; }
    });
    return out;
  }
  function kindOf(node) { return node.t === 'c' ? '__container' : node.w; }
  function copyStyle() {
    var f = S.sel && find(S.sel);
    if (!f) return;
    var keys = styleKeys(f.node), st = {};
    Object.keys(f.node.s || {}).forEach(function (k) { if (keys[k]) st[k] = f.node.s[k]; });
    storeSet('yalla-editor-style', JSON.stringify({ kind: kindOf(f.node), s: st }));
    say(__('Style copied.', 'yalla'));
  }
  function styleFits(node) {
    var raw = storeGet('yalla-editor-style'), st;
    try { st = JSON.parse(raw || 'null'); } catch (e) { st = null; }
    return st && node && st.kind === kindOf(node) ? st : null;
  }
  function pasteStyle() {
    var f = S.sel && find(S.sel), st = f && styleFits(f.node);
    if (!st) { say(__('Copy the style of the same kind of element first.', 'yalla'), true); return; }
    remember();
    var keys = styleKeys(f.node);
    Object.keys(f.node.s).forEach(function (k) { if (keys[k]) delete f.node.s[k]; });
    Object.keys(st.s).forEach(function (k) { if (keys[k]) f.node.s[k] = clone(st.s[k]); });
    changed(f.node.id); panel();
    say(__('Style pasted.', 'yalla'));
  }
  function resetStyle() {
    var f = S.sel && find(S.sel);
    if (!f) return;
    remember();
    var keys = styleKeys(f.node);
    Object.keys(f.node.s).forEach(function (k) { if (keys[k]) delete f.node.s[k]; });
    changed(f.node.id); panel();
  }
  function groupBox(node, c) {
    var key = 'grp:' + node.id + ':' + c.group, open = !!S.open[key];
    var set = Object.keys(node.s || {}).some(function (k) { return k.indexOf(c.group + '_') === 0 && !blank(node.s[k]); });
    var wrap = h('div', { cls: 'ye-grp' + (set ? ' is-set' : '') });
    var top = h('div', { cls: 'ye-row ye-grp-h' }, [
      h('span', { cls: 'ye-lbl', text: c.group_lbl }),
      h('span', { cls: 'ye-grp-b' }, [
        set ? btn('reset', __('Reset', 'yalla'), function () { remember(); Object.keys(node.s).forEach(function (k) { if (k.indexOf(c.group + '_') === 0) delete node.s[k]; }); changed(node.id); panel(); }) : null,
        btn('edit', open ? __('Close', 'yalla') : __('Edit', 'yalla'), function () { S.open[key] = !open; panel(); }, open ? 'is-on' : '')
      ])
    ]);
    var body = h('div', { cls: 'ye-grp-body' });
    wrap.appendChild(top);
    if (open) wrap.appendChild(body);
    return { wrap: wrap, body: body, open: open };
  }
  function touch(node, key) {
    var then = null, f = find(node.id);
    // Set to Free: the elements keep the places they had; then the container fits them.
    if (key === 'arrange' && isFree(node)) freeze(node);
    if ((key === 'arrange' || key === 'free_m') && isFree(node)) then = function () { if (fitFree(node)) refreshCss(); };
    if (/^_f[xywh]$/.test(key) && f && f.parent && freeOn(f.parent)) then = function () { if (fitFree(f.parent)) refreshCss(); placeTools(); };
    changed(node.id, then);
    if (key === '_title' && S.nav) navigator();
    if (S.sel === node.id) placeTools();
  }

  /* One control. s: the settings (or a repeater row) it reads and writes. */
  function control(s, c, onChange, node) {
    if (!applies(c, s)) return null;
    var resp = !!c.responsive, key = c.id + (resp ? DEV[S.device] : '');
    var has = Object.prototype.hasOwnProperty.call(s, key);
    var val = has ? s[key] : (resp && S.device !== 'd' ? undefined : c.default);
    var inherit = resp && S.device !== 'd' ? inherited(s, c) : undefined;
    function set(v, keyPart) {
      remember((node ? node.id : '') + ':' + key + (keyPart || ''));
      if (blank(v) && (resp && S.device !== 'd')) delete s[key]; else s[key] = v;
      onChange();
      // Controls that others depend on redraw the panel.
      if (dependents[c.id]) panel();
    }
    var inline = /^(select|font|number|switch|color|icon)$/.test(c.type) || (c.type === 'choose' && c.options.length <= 5 && c.options.every(function (o) { return o[2] && B.icons[o[2]]; }));
    var row = h('div', { cls: 'ye-row ye-c-' + c.type + (inline ? ' is-inline' : '') + (has && !blank(val) ? ' is-set' : '') });
    var label = h('label', { cls: 'ye-lbl', text: c.label });
    var lab = h('div', { cls: 'ye-row-h' }, [label]);
    if (resp) {
      var dv = btn({ d: 'desktop', t: 'tablet', m: 'mobile' }[S.device], __('Change the device', 'yalla'), function () { device({ d: 't', t: 'm', m: 'd' }[S.device]); }, 'ye-dev');
      lab.appendChild(dv);
    }
    if (has && !blank(val) && c.type !== 'repeater' && !blank(c.default) !== true) {
      lab.appendChild(btn('reset', __('Reset', 'yalla'), function () { remember(); delete s[key]; onChange(); panel(); }, 'ye-reset'));
    }
    row.appendChild(lab);
    var input = ctl(c, val, set, inherit, s, node);
    if (input) {
      var lid = 'yc-' + (node ? node.id : 'x') + '-' + key + '-' + (uidN++);
      var field = input.matches && input.matches('input,select,textarea') ? input : (input.querySelector ? input.querySelector(':scope > select') : null);
      if (field) { field.id = lid; label.setAttribute('for', lid); }
      row.appendChild(inline ? h('div', { cls: 'ye-row-c' }, [input]) : input);
    }
    if (c.help) row.appendChild(h('p', { cls: 'ye-help', text: c.help }));
    return row;
  }
  var dependents = {};
  Object.keys(DEFS).forEach(function (n) {
    (DEFS[n].controls || []).forEach(function (c) { if (c.show_if) Object.keys(c.show_if).forEach(function (k) { dependents[k] = true; }); });
  });
  function applies(c, s) {
    if (!c.show_if) return true;
    var def = {};
    return Object.keys(c.show_if).every(function (k) {
      var have = Object.prototype.hasOwnProperty.call(s, k) ? s[k] : defaultOf(k, def);
      if (Array.isArray(have) || (have && typeof have === 'object')) have = blank(have) ? '' : 'set';
      return c.show_if[k].indexOf(String(have === undefined || have === null ? '' : have)) >= 0;
    });
    function defaultOf(k) {
      var f = S.sel && find(S.sel), d = f ? defOf(f.node) : null, found = '';
      (d ? d.controls : []).forEach(function (x) { if (x.id === k) found = x.default; });
      return found;
    }
  }
  function inherited(s, c) {
    var order = S.device === 'm' ? [c.id + '__t', c.id] : [c.id];
    for (var i = 0; i < order.length; i++) if (Object.prototype.hasOwnProperty.call(s, order[i]) && !blank(s[order[i]])) return s[order[i]];
    return c.default;
  }

  function ctl(c, val, set, inherit, s, node) {
    switch (c.type) {
      case 'text': case 'hidden': case 'textarea': case 'code': {
        var multi = c.type === 'textarea' || c.type === 'code' || (c.type === 'text' && c.rows);
        var el = h(multi ? 'textarea' : 'input', { cls: 'ye-input' + (c.type === 'code' ? ' ye-code' : ''), rows: multi ? (c.type === 'code' ? 8 : (c.rows || 4)) : null, type: multi ? null : 'text', dir: c.type === 'code' ? 'ltr' : null, spellcheck: c.type === 'code' ? 'false' : null });
        el.value = val === undefined || val === null ? '' : String(val);
        if (inherit !== undefined && !el.value) el.placeholder = String(inherit);
        el.addEventListener('input', function () { set(el.value); });
        return el;
      }
      case 'editor': return richText(val, set);
      case 'number': {
        var n = h('input', { type: 'number', cls: 'ye-input ye-num', min: c.min, max: c.max, step: c.step || 'any' });
        n.value = val === undefined || val === null ? '' : String(val);
        if (inherit !== undefined && !n.value) n.placeholder = String(inherit);
        n.addEventListener('input', function () { set(n.value); });
        return n;
      }
      case 'slider': return slider(c, val, set, inherit);
      case 'dims': return dims(c, val, set, inherit);
      case 'select': case 'font': {
        var opts = c.type === 'font' ? [['', __('Default', 'yalla')]].concat(Object.keys(B.fonts).map(function (k) { return [k, B.fonts[k]]; })) : c.options;
        var sel = h('select', { cls: 'ye-input' }, opts.map(function (o) { return h('option', { value: o[0], text: o[1] }); }));
        if (inherit !== undefined && (val === undefined || val === '')) {
          var inh = h('option', { value: '', text: sprintf(__('As on a bigger screen (%s)', 'yalla'), labelOf(opts, inherit)) });
          if (!opts.some(function (o) { return o[0] === ''; })) sel.insertBefore(inh, sel.firstChild); else sel.firstChild.textContent = inh.textContent;
        }
        sel.value = val === undefined || val === null ? '' : String(val);
        sel.addEventListener('change', function () { set(sel.value); });
        return h('span', { cls: 'ye-select' }, [sel, ui('caret', 18)]);
      }
      case 'choose': {
        var grp = h('div', { cls: 'ye-choose', role: 'radiogroup' });
        c.options.forEach(function (o) {
          var on = String(val === undefined ? '' : val) === o[0];
          var hint = !on && inherit !== undefined && String(inherit) === o[0];
          var b = h('button', { type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', cls: 'ye-ch' + (on ? ' is-on' : '') + (hint ? ' is-inh' : ''), title: o[1], 'aria-label': o[1] }, [o[2] && B.icons[o[2]] ? ti(o[2], 16) : h('span', { text: o[1] })]);
          b.addEventListener('click', function () { set(on ? '' : o[0]); panel(); });
          grp.appendChild(b);
        });
        return grp;
      }
      case 'switch': {
        var sw = h('input', { type: 'checkbox', cls: 'ye-switch', role: 'switch' });
        sw.checked = val === 'yes';
        sw.addEventListener('change', function () { set(sw.checked ? 'yes' : ''); });
        return sw;
      }
      case 'color': return colorCtl(val, set, inherit);
      case 'icon': return iconCtl(val, set);
      case 'media': return mediaCtl(c, val, set);
      case 'gallery': return galleryCtl(val, set);
      case 'url': return urlCtl(c, val, set);
      case 'shadow': return shadowCtl(val, set);
      case 'repeater': return repeater(c, val, set, node);
    }
    return null;
  }
  function labelOf(opts, v) { var l = String(v); opts.forEach(function (o) { if (o[0] === String(v)) l = o[1]; }); return l; }

  function slider(c, val, set, inherit) {
    var units = c.units && c.units.length ? c.units : ['px'];
    var m = /^(-?[\d.]+)([a-z%]*)$/.exec(String(val || '')) || ['', '', units[0]];
    var im = /^(-?[\d.]+)([a-z%]*)$/.exec(String(inherit || ''));
    var unit = m[2] || (im ? im[2] : units[0]);
    if (units.indexOf(unit) < 0) unit = units[0];
    var max = unit === '%' || unit === 'vw' || unit === 'vh' ? 100 : (unit === 'em' || unit === 'rem' ? Math.max(10, (c.max || 100) / 10) : (c.max || 100));
    var step = c.step || (unit === 'em' || unit === 'rem' || unit === '' ? 0.1 : 1);
    var range = h('input', { type: 'range', min: c.min || 0, max: max, step: step, cls: 'ye-range', 'aria-label': c.label });
    var num = h('input', { type: 'number', cls: 'ye-input ye-num', step: 'any', 'aria-label': c.label });
    var us = units.length > 1 ? h('select', { cls: 'ye-unit', 'aria-label': __('Unit', 'yalla') }, units.map(function (u) { return h('option', { value: u, text: u === '' ? '-' : u }); })) : null;
    var fill = function () { var mn = +range.min, mx = +range.max, v = +range.value; range.style.setProperty('--p', (mx > mn ? Math.max(0, Math.min(100, (v - mn) / (mx - mn) * 100)) : 0) + '%'); };
    range.addEventListener('input', fill);
    range.value = m[1] !== '' ? m[1] : (im ? im[1] : 0);
    num.value = m[1];
    if (im && !m[1]) num.placeholder = im[1];
    if (us) us.value = unit;
    function out() { var u = us ? us.value : units[0]; set(num.value === '' ? '' : num.value + u); }
    range.addEventListener('input', function () { num.value = range.value; out(); });
    num.addEventListener('input', function () { range.value = num.value; out(); });
    if (us) us.addEventListener('change', function () { out(); panel(); });
    fill();
    return h('div', { cls: 'ye-slider' }, [range, h('span', { cls: 'ye-numu' }, [num, us || (units[0] ? h('small', { text: units[0] }) : null)])]);
  }
  function dims(c, val, set, inherit) {
    var v = val && typeof val === 'object' && !Array.isArray(val) ? clone(val) : {};
    var iv = inherit && typeof inherit === 'object' && !Array.isArray(inherit) ? inherit : {};
    var units = c.units || ['px'];
    var names = c.corners ? [['t', __('Top start', 'yalla')], ['e', __('Top end', 'yalla')], ['b', __('Bottom end', 'yalla')], ['s', __('Bottom start', 'yalla')]] : [['t', __('Top', 'yalla')], ['e', __('End', 'yalla')], ['b', __('Bottom', 'yalla')], ['s', __('Start', 'yalla')]];
    var linked = v._l === undefined ? (['t', 'e', 'b', 's'].every(function (k) { return v[k] === v.t; })) : !!v._l;
    var box = h('div', { cls: 'ye-dims' }), inputs = {};
    names.forEach(function (n) {
      var i = h('input', { type: 'number', cls: 'ye-input ye-num', step: 'any', 'aria-label': n[1], title: n[1] });
      i.value = v[n[0]] !== undefined ? v[n[0]] : '';
      if (i.value === '' && iv[n[0]] !== undefined) i.placeholder = iv[n[0]];
      i.addEventListener('input', function () {
        if (linked) ['t', 'e', 'b', 's'].forEach(function (k) { inputs[k].value = i.value; });
        out();
      });
      inputs[n[0]] = i;
      box.appendChild(h('label', { cls: 'ye-dim' }, [i, h('small', { text: n[1] })]));
    });
    var link = btn(linked ? 'link' : 'unlink', linked ? __('Unlink the sides', 'yalla') : __('Link the sides', 'yalla'), function () { linked = !linked; link.textContent = ''; link.appendChild(ui(linked ? 'link' : 'unlink')); link.classList.toggle('is-on', linked); }, linked ? 'is-on' : '');
    box.appendChild(link);
    var us = units.length > 1 ? h('select', { cls: 'ye-unit', 'aria-label': __('Unit', 'yalla') }, units.map(function (u) { return h('option', { value: u, text: u }); })) : null;
    if (us) { us.value = v.u || iv.u || units[0]; us.addEventListener('change', out); box.appendChild(us); }
    function out() {
      var o = {};
      ['t', 'e', 'b', 's'].forEach(function (k) { if (inputs[k].value !== '') o[k] = inputs[k].value; });
      if (Object.keys(o).length) o.u = us ? us.value : units[0];
      set(o);
    }
    return box;
  }

  function popover(anchor, build) {
    closePop();
    var pop = h('div', { cls: 'ye-pop', role: 'dialog' });
    build(pop);
    document.body.appendChild(pop);
    var r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = B.rtl ? r.right - pw : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
    var top = r.bottom + 6; if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 6);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
    setTimeout(function () { document.addEventListener('mousedown', outside, true); }, 0);
    function outside(e) { if (!pop.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) closePop(); }
    pop.yeOff = function () { document.removeEventListener('mousedown', outside, true); };
    openPop = pop;
    var first = pop.querySelector('input,button,select');
    if (first) first.focus();
    return pop;
  }
  var openPop = null;
  function closePop() { if (openPop) { openPop.yeOff(); openPop.remove(); openPop = null; } }
  function swatchCss(v) {
    if (!v) return '';
    if (String(v).indexOf('g:') === 0) { var k = v.slice(2), out = ''; B.colors.forEach(function (c) { if (c.k === k) out = c.v; }); return themeColor(out); }
    return v;
  }
  // A theme colour (var(--name)) as the page in the frame shows it.
  function themeColor(v) {
    var m = /^var\((--[a-z0-9-]+)\)$/i.exec(String(v));
    if (!m) return v;
    if (!S.win || !S.doc || !S.doc.body) return '';
    return S.win.getComputedStyle(S.doc.body).getPropertyValue(m[1]).trim();
  }
  function colorName(v) { var k = String(v).slice(2), n = k; B.colors.forEach(function (c) { if (c.k === k) n = c.n; }); return n; }
  function colorCtl(val, set, inherit) {
    var cur = val || '';
    var sw = h('span', { cls: 'ye-sw' + (cur ? '' : ' is-empty') });
    var label = h('span', { cls: 'ye-sw-t', text: cur ? (cur.indexOf('g:') === 0 ? colorName(cur) : cur) : (inherit ? __('As on a bigger screen', 'yalla') : __('Default', 'yalla')) });
    if (cur && swatchCss(cur)) sw.style.background = swatchCss(cur);
    if (cur.indexOf('g:') === 0) { sw.classList.add('is-global'); if (!swatchCss(cur)) sw.classList.add('is-theme', 'is-k-' + cur.slice(2)); }
    var b = h('button', { type: 'button', cls: 'ye-color' }, [sw, label]);
    b.addEventListener('click', function () {
      popover(b, function (pop) {
        var hex = /^#[0-9a-f]{6}$/i.test(cur) ? cur : '#000000';
        var picker = h('input', { type: 'color', value: hex, 'aria-label': __('Pick a colour', 'yalla') });
        var text = h('input', { type: 'text', cls: 'ye-input', value: cur.indexOf('g:') === 0 ? '' : cur, placeholder: '#1f2937 / rgba(0,0,0,.5)', dir: 'ltr', 'aria-label': __('Colour code', 'yalla') });
        picker.addEventListener('input', function () { text.value = picker.value; apply(picker.value); });
        text.addEventListener('change', function () { apply(text.value.trim()); });
        function apply(v) { cur = v; set(v); sw.classList.remove('is-empty', 'is-global'); sw.style.background = swatchCss(v); label.textContent = v || __('Default', 'yalla'); }
        pop.appendChild(h('div', { cls: 'ye-pop-row' }, [picker, text]));
        pop.appendChild(h('p', { cls: 'ye-pop-h', text: __('Global colours', 'yalla') }));
        var g = h('div', { cls: 'ye-globals' });
        B.colors.forEach(function (c) {
          var dot = h('span', { cls: 'ye-sw' });
          dot.style.background = themeColor(c.v);
          if (!dot.style.background) dot.classList.add('is-theme', 'is-k-' + c.k);
          var gb = h('button', { type: 'button', cls: 'ye-gcol' + (cur === 'g:' + c.k ? ' is-on' : ''), title: c.n }, [dot, h('span', { text: c.n })]);
          gb.addEventListener('click', function () { set('g:' + c.k); closePop(); panel(); });
          g.appendChild(gb);
        });
        pop.appendChild(g);
        pop.appendChild(h('div', { cls: 'ye-pop-f' }, [h('button', { type: 'button', cls: 'ye-btn', text: __('Clear', 'yalla'), onclick: function () { set(''); closePop(); panel(); } })]));
      });
    });
    return b;
  }
  function iconCtl(val, set) {
    var b = h('button', { type: 'button', cls: 'ye-iconpick' }, [val ? ti(val, 22) : h('span', { cls: 'ye-mut', text: __('None', 'yalla') }), h('span', { text: val || '' })]);
    b.addEventListener('click', function () {
      popover(b, function (pop) {
        var q = h('input', { type: 'search', cls: 'ye-input', placeholder: __('Search icons…', 'yalla'), 'aria-label': __('Search icons', 'yalla') });
        var grid = h('div', { cls: 'ye-icons' });
        function draw() {
          grid.textContent = '';
          Object.keys(B.icons).forEach(function (k) {
            if (q.value && k.indexOf(q.value.toLowerCase()) < 0) return;
            grid.appendChild(h('button', { type: 'button', cls: 'ye-icon-o' + (k === val ? ' is-on' : ''), title: k, 'aria-label': k, onclick: function () { set(k); closePop(); panel(); } }, [ti(k, 22)]));
          });
        }
        q.addEventListener('input', draw); draw();
        pop.appendChild(q); pop.appendChild(grid);
        pop.appendChild(h('div', { cls: 'ye-pop-f' }, [h('button', { type: 'button', cls: 'ye-btn', text: __('No icon', 'yalla'), onclick: function () { set(''); closePop(); panel(); } })]));
      });
    });
    return b;
  }
  function mediaCtl(c, val, set) {
    var box = h('div', { cls: 'ye-media' });
    var has = val && val.url;
    if (has && c.library !== 'video') { var img = h('img', { alt: '' }); img.src = val.url; box.appendChild(h('div', { cls: 'ye-media-p' }, [img])); }
    else if (has) box.appendChild(h('p', { cls: 'ye-mut ye-file', text: val.url.split('/').pop() }));
    box.appendChild(h('div', { cls: 'ye-media-b' }, [
      h('button', { type: 'button', cls: 'ye-btn', text: has ? __('Replace', 'yalla') : __('Choose', 'yalla'), onclick: function () {
        var fr = wp.media({ title: c.label, multiple: false, library: { type: c.library === 'video' ? 'video' : 'image' } });
        fr.on('select', function () { var a = fr.state().get('selection').first().toJSON(); set({ id: a.id, url: a.url }); panel(); });
        fr.open();
      } }),
      has ? h('button', { type: 'button', cls: 'ye-btn', text: __('Remove', 'yalla'), onclick: function () { set({}); panel(); } }) : null
    ]));
    return box;
  }
  function galleryCtl(val, set) {
    var list = Array.isArray(val) ? val : [];
    var box = h('div', { cls: 'ye-media' });
    if (list.length) box.appendChild(h('div', { cls: 'ye-thumbs' }, list.slice(0, 12).map(function (m) { var i = h('img', { alt: '' }); i.src = m.url; return i; })));
    box.appendChild(h('div', { cls: 'ye-media-b' }, [
      h('button', { type: 'button', cls: 'ye-btn', text: list.length ? sprintf(__('%s pictures: change', 'yalla'), list.length) : __('Choose pictures', 'yalla'), onclick: function () {
        var fr = wp.media({ title: __('Pictures', 'yalla'), multiple: 'add', library: { type: 'image' } });
        fr.on('open', function () { var sel = fr.state().get('selection'); list.forEach(function (m) { if (m.id) { var a = wp.media.attachment(m.id); a.fetch(); sel.add(a); } }); });
        fr.on('select', function () { set(fr.state().get('selection').toJSON().map(function (a) { return { id: a.id, url: a.url }; })); panel(); });
        fr.open();
      } }),
      list.length ? h('button', { type: 'button', cls: 'ye-btn', text: __('Clear', 'yalla'), onclick: function () { set([]); panel(); } }) : null
    ]));
    return box;
  }
  function urlCtl(c, val, set) {
    var v = val && typeof val === 'object' && !Array.isArray(val) ? clone(val) : {};
    var i = h('input', { type: 'text', cls: 'ye-input', dir: 'ltr', placeholder: 'https://…', value: v.url || '' });
    i.addEventListener('input', function () { v.url = i.value.trim(); set(v.url ? v : {}); });
    if (c.plain) return i;
    var nt = h('input', { type: 'checkbox' }); nt.checked = v.blank === 'yes';
    var nf = h('input', { type: 'checkbox' }); nf.checked = v.nofollow === 'yes';
    nt.addEventListener('change', function () { v.blank = nt.checked ? 'yes' : ''; if (v.url) set(v, ':b'); });
    nf.addEventListener('change', function () { v.nofollow = nf.checked ? 'yes' : ''; if (v.url) set(v, ':n'); });
    return h('div', { cls: 'ye-url' }, [i, h('div', { cls: 'ye-url-o' }, [h('label', {}, [nt, ' ' + __('Open in a new tab', 'yalla')]), h('label', {}, [nf, ' ' + __('Add nofollow', 'yalla')])])]);
  }
  function shadowCtl(val, set) {
    var v = val && val.c ? clone(val) : { x: '0', y: '8', b: '24', s: '-8', c: '', i: '' };
    var b = h('button', { type: 'button', cls: 'ye-btn ye-wide' + (val && val.c ? ' is-set' : '') }, [ui(val && val.c ? 'edit' : 'add', 16), h('span', { text: val && val.c ? __('Edit the shadow', 'yalla') : __('Add a shadow', 'yalla') })]);
    b.addEventListener('click', function () {
      popover(b, function (pop) {
        [['x', __('Across', 'yalla')], ['y', __('Down', 'yalla')], ['b', __('Blur', 'yalla')], ['s', __('Spread', 'yalla')]].forEach(function (p) {
          var n = h('input', { type: 'number', cls: 'ye-input ye-num', value: v[p[0]], 'aria-label': p[1] });
          n.addEventListener('input', function () { v[p[0]] = n.value || '0'; if (v.c) set(v, ':' + p[0]); });
          pop.appendChild(h('label', { cls: 'ye-pop-row' }, [h('span', { text: p[1] }), n]));
        });
        var col = h('input', { type: 'text', cls: 'ye-input', dir: 'ltr', placeholder: 'rgba(0,0,0,.15)', value: v.c, 'aria-label': __('Colour', 'yalla') });
        col.addEventListener('change', function () { v.c = col.value.trim(); set(v.c ? v : {}, ':c'); });
        pop.appendChild(h('label', { cls: 'ye-pop-row' }, [h('span', { text: __('Colour', 'yalla') }), col]));
        var ins = h('input', { type: 'checkbox' }); ins.checked = v.i === 'yes';
        ins.addEventListener('change', function () { v.i = ins.checked ? 'yes' : ''; if (v.c) set(v, ':i'); });
        pop.appendChild(h('label', { cls: 'ye-pop-row' }, [ins, h('span', { text: __('Inside', 'yalla') })]));
        pop.appendChild(h('div', { cls: 'ye-pop-f' }, [h('button', { type: 'button', cls: 'ye-btn', text: __('No shadow', 'yalla'), onclick: function () { set({}); closePop(); panel(); } })]));
      });
    });
    return b;
  }
  function richText(val, set) {
    var box = h('div', { cls: 'ye-rte' });
    var area = h('div', { cls: 'ye-rte-a', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true' });
    cleanInto(area, val || '');
    function cmd(name, arg) { area.focus(); document.execCommand(name, false, arg); out(); }
    var tb = h('div', { cls: 'ye-rte-t', role: 'toolbar' }, [
      btn('bold', __('Bold', 'yalla'), function () { cmd('bold'); }),
      btn('italic', __('Italic', 'yalla'), function () { cmd('italic'); }),
      btn('underline', __('Underline', 'yalla'), function () { cmd('underline'); }),
      btn('ul', __('Bulleted list', 'yalla'), function () { cmd('insertUnorderedList'); }),
      btn('ol', __('Numbered list', 'yalla'), function () { cmd('insertOrderedList'); }),
      btn('link', __('Link', 'yalla'), function () { var u = window.prompt(__('Link address', 'yalla'), 'https://'); if (u && /^(https?:|mailto:|tel:|#|\/)/i.test(u)) cmd('createLink', u); }),
      btn('unlink', __('Remove the link', 'yalla'), function () { cmd('unlink'); }),
      btn('clear', __('Clear formatting', 'yalla'), function () { cmd('removeFormat'); })
    ]);
    var src = h('textarea', { cls: 'ye-input ye-code', rows: 8, hidden: true, dir: 'ltr', 'aria-label': __('HTML', 'yalla') });
    var mode = h('button', { type: 'button', cls: 'ye-btn ye-rte-m', text: __('HTML', 'yalla') });
    mode.addEventListener('click', function () {
      if (src.hidden) { src.value = area.innerHTML; src.hidden = false; area.hidden = true; tb.hidden = true; mode.textContent = __('Visual', 'yalla'); }
      else {
        // The typed markup is cleaned by the site first, then shown.
        mode.disabled = true;
        api('POST', 'clean', { post: B.post.id, html: src.value }).then(function (r) {
          cleanInto(area, r && typeof r.html === 'string' ? r.html : '');
          src.hidden = true; area.hidden = false; tb.hidden = false; mode.textContent = __('HTML', 'yalla'); out();
        }).catch(function (e) { say(e && e.message ? e.message : __('Something went wrong. Try again.', 'yalla'), true); }).then(function () { mode.disabled = false; });
      }
    });
    src.addEventListener('input', function () { set(src.value); });
    function out() { set(area.innerHTML); }
    area.addEventListener('input', out);
    box.appendChild(h('div', { cls: 'ye-rte-top' }, [tb, mode])); box.appendChild(area); box.appendChild(src);
    return box;
  }
  function repeater(c, val, set, node) {
    var rows = Array.isArray(val) ? val : [];
    var box = h('div', { cls: 'ye-rep' });
    function save() { set(rows); }
    rows.forEach(function (row, i) {
      var key = 'rep:' + (node ? node.id : '') + ':' + c.id + ':' + (row._id || i);
      var open = !!S.open[key];
      var t = row[c.title_field];
      var opt = null;
      (c.fields || []).forEach(function (f) { if (f.id === c.title_field && f.options) opt = f.options; });
      var label = t ? (opt ? labelOf(opt, t) : plainText(t)) : sprintf(__('Item %s', 'yalla'), i + 1);
      var item = h('div', { cls: 'ye-rep-i' + (open ? ' is-open' : '') });
      item.appendChild(h('div', { cls: 'ye-rep-h' }, [
        h('button', { type: 'button', cls: 'ye-rep-t', 'aria-expanded': open ? 'true' : 'false', onclick: function () { S.open[key] = !open; panel(); } }, [h('span', { text: label })]),
        btn('up', __('Move up', 'yalla'), function () { if (i > 0) { rows.splice(i - 1, 0, rows.splice(i, 1)[0]); save(); panel(); } }),
        btn('duplicate', __('Duplicate', 'yalla'), function () { var cp = clone(row); cp._id = uid().slice(0, 7); rows.splice(i + 1, 0, cp); save(); panel(); }),
        btn('delete', __('Delete', 'yalla'), function () { rows.splice(i, 1); save(); panel(); })
      ]));
      if (open) {
        var body = h('div', { cls: 'ye-rep-b' });
        (c.fields || []).forEach(function (f) {
          var r = control(row, f, function () { save(); }, null);
          if (r) body.appendChild(r);
        });
        item.appendChild(body);
      }
      box.appendChild(item);
    });
    box.appendChild(h('button', { type: 'button', cls: 'ye-btn ye-wide', onclick: function () {
      var nr = { _id: uid().slice(0, 7) };
      (c.fields || []).forEach(function (f) { if (!blank(f.default)) nr[f.id] = clone(f.default); });
      rows.push(nr); S.open['rep:' + (node ? node.id : '') + ':' + c.id + ':' + nr._id] = true; save(); panel();
    } }, [ui('add', 16), h('span', { text: __('Add an item', 'yalla') })]));
    return box;
  }

  /* Page settings */
  function pageView() {
    head(__('Page settings', 'yalla'), true);
    var t = h('input', { type: 'text', cls: 'ye-input', value: S.title });
    t.addEventListener('input', function () { S.title = t.value; dirty(true); });
    var layouts = [['default', __('Default (with the theme’s page title)', 'yalla')], ['full', __('Full width (header and footer, no title)', 'yalla')], ['canvas', __('Canvas (only this page, no header or footer)', 'yalla')]];
    var l = h('select', { cls: 'ye-input' }, layouts.map(function (o) { return h('option', { value: o[0], text: o[1] }); }));
    l.value = (S.data.page && S.data.page.layout) || 'full';
    l.addEventListener('change', function () { remember(); S.data.page = S.data.page || {}; S.data.page.layout = l.value; loadFrame(); });
    sideBody.appendChild(h('div', { cls: 'ye-sec-b' }, [
      h('div', { cls: 'ye-row' }, [h('label', { cls: 'ye-lbl', text: __('Title', 'yalla') }), t]),
      B.post.layouts === false ? null : h('div', { cls: 'ye-row' }, [h('label', { cls: 'ye-lbl', text: __('Page layout', 'yalla') }), l]),
      h('hr', { cls: 'ye-hr' }),
      B.imported ? h('div', { cls: 'ye-row' }, [
        h('p', { cls: 'ye-help', text: importedText() })
      ]) : null,
      B.canRestore ? h('div', { cls: 'ye-row' }, [
        h('p', { cls: 'ye-help', text: __('The page’s content from before its first save here is kept. You can put it back; this layout is kept too and comes back when you save here again.', 'yalla') }),
        h('button', { type: 'button', cls: 'ye-btn ye-wide', text: __('Go back to the original content', 'yalla'), onclick: function () {
          if (!window.confirm(__('Put the page’s original content back? The site shows it again instead of this layout.', 'yalla'))) return;
          say(__('Putting the original content back…', 'yalla'), false, true);
          api('POST', 'restore', { post: B.post.id }).then(function (r) {
            B.post.built = false; S.dirty = false;
            say(__('The original content is back.', 'yalla'));
            window.location.href = (r && r.elementor) || (r && r.edit) || B.post.edit || B.post.list;
          }, function (err) { say((err && err.message) || __('That did not work. Try again.', 'yalla'), true); });
        } })
      ]) : B.post.built ? h('div', { cls: 'ye-row' }, [
        h('p', { cls: 'ye-help', text: __('This page shows its Yalla Editor layout. You can show the page’s own content instead; the layout is kept and comes back when you save here again.', 'yalla') }),
        h('button', { type: 'button', cls: 'ye-btn ye-wide', text: __('Show the page’s own content instead', 'yalla'), onclick: function () {
          if (!window.confirm(__('Show the page’s own content instead of this layout?', 'yalla'))) return;
          api('POST', 'mode', { post: B.post.id, on: false }).then(function () { B.post.built = false; S.dirty = false; window.location.href = B.post.edit || B.post.list; });
        } })
      ]) : null,
      h('div', { cls: 'ye-row' }, [h('a', { cls: 'ye-link', href: B.post.edit, text: __('Open in the WordPress editor', 'yalla') })]),
      h('div', { cls: 'ye-row' }, [h('a', { cls: 'ye-link', href: B.post.list, text: __('Back to the list', 'yalla') })])
    ]));
  }

  /* Site colours */
  function kitView() {
    head(__('Site colours', 'yalla'), true);
    var wrap = h('div', { cls: 'ye-sec-b' });
    wrap.appendChild(h('p', { cls: 'ye-help', text: __('Global colours can be picked in every colour setting. The theme’s colours follow Customizer › Yalla theme › Style.', 'yalla') }));
    var own = B.colors.filter(function (c) { return c.own; }).map(function (c) { return { k: c.k, n: c.n, v: c.v }; });
    B.colors.filter(function (c) { return !c.own; }).forEach(function (c) {
      var dot = h('span', { cls: 'ye-sw' });
      dot.style.background = themeColor(c.v);
      if (!dot.style.background) dot.classList.add('is-theme', 'is-k-' + c.k);
      wrap.appendChild(h('div', { cls: 'ye-kit-r' }, [dot, h('span', { text: c.n }), h('small', { cls: 'ye-mut', text: __('Theme', 'yalla') })]));
    });
    if (B.canKit) {
      var list = h('div', { cls: 'ye-kit-own' });
      function draw() {
        list.textContent = '';
        own.forEach(function (c, i) {
          var p = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(c.v) ? c.v : '#000000', 'aria-label': __('Colour', 'yalla') });
          var n = h('input', { type: 'text', cls: 'ye-input', value: c.n, 'aria-label': __('Name', 'yalla') });
          p.addEventListener('input', function () { c.v = p.value; });
          n.addEventListener('input', function () { c.n = n.value; });
          list.appendChild(h('div', { cls: 'ye-kit-r' }, [p, n, btn('delete', __('Delete', 'yalla'), function () { own.splice(i, 1); draw(); })]));
        });
      }
      draw();
      wrap.appendChild(h('p', { cls: 'ye-pop-h', text: __('Your colours', 'yalla') }));
      wrap.appendChild(list);
      wrap.appendChild(h('div', { cls: 'ye-row ye-btns' }, [
        h('button', { type: 'button', cls: 'ye-btn', text: __('Add a colour', 'yalla'), onclick: function () { own.push({ k: '', n: __('New colour', 'yalla'), v: '#1f2937' }); draw(); } }),
        h('button', { type: 'button', cls: 'ye-btn is-pri', text: __('Save the colours', 'yalla'), onclick: function () {
          api('POST', 'kit', { colors: own }).then(function (r) { B.colors = r.colors; say(__('Colours saved.', 'yalla')); kitView2(); if (S.doc) render([]); }).catch(function (e) { say((e && e.message) || __('Not saved.', 'yalla'), true); });
        } })
      ]));
    }
    sideBody.appendChild(wrap);
    function kitView2() { show('kit'); }
  }

  /* Saved versions */
  function historyView() {
    head(__('Saved versions', 'yalla'), true);
    var wrap = h('div', { cls: 'ye-sec-b' });
    wrap.appendChild(h('p', { cls: 'ye-help', text: __('Each save keeps the version before it. Opening one puts it on the page here; save to keep it.', 'yalla') }));
    if (!S.history.length) wrap.appendChild(h('p', { cls: 'ye-mut', text: __('No earlier versions yet.', 'yalla') }));
    S.history.forEach(function (v) {
      wrap.appendChild(h('div', { cls: 'ye-hist' }, [
        h('span', {}, [h('strong', { text: v.when }), h('small', { cls: 'ye-mut', text: v.who })]),
        h('button', { type: 'button', cls: 'ye-btn', text: __('Open', 'yalla'), onclick: function () {
          api('GET', 'history/item', { post: B.post.id, i: v.i }).then(function (d) { remember(); S.data = tidy(d); S.sel = null; renderAll(); say(__('That version is on the page. Save to keep it.', 'yalla')); }).catch(function (e) { say((e && e.message) || __('Not found.', 'yalla'), true); });
        } })
      ]));
    });
    sideBody.appendChild(wrap);
  }

  /* ------------------------------------------------------------ navigator */
  function navigator() {
    navBox.hidden = !S.nav;
    navBtn.setAttribute('aria-pressed', S.nav ? 'true' : 'false');
    if (!S.nav) return;
    navBox.textContent = '';
    navBox.appendChild(h('div', { cls: 'ye-nav-h' }, [h('strong', { text: __('Navigator', 'yalla') }), btn('close', __('Close', 'yalla'), function () { S.nav = false; navigator(); })]));
    var tree = h('ul', { cls: 'ye-tree', role: 'tree' });
    (function draw(list, ul, depth) {
      list.forEach(function (n) {
        var d = defOf(n), key = 'nav:' + n.id, open = S.open[key] !== false;
        var li = h('li', { role: 'treeitem', 'aria-expanded': n.t === 'c' ? (open ? 'true' : 'false') : null });
        var row = h('div', { cls: 'ye-tree-r' + (S.sel === n.id ? ' is-on' : ''), draggable: 'true' });
        row.style.paddingInlineStart = (6 + depth * 14) + 'px';
        if (n.t === 'c') row.appendChild(btn(open ? 'expand' : 'chev', open ? __('Fold', 'yalla') : __('Unfold', 'yalla'), function () { S.open[key] = !open; navigator(); }, 'ye-tree-x ye-flip'));
        row.appendChild(nodeIcon(n, 16));
        row.addEventListener('contextmenu', function (e) { e.preventDefault(); select(n.id); menuAt(e.clientX, e.clientY, elementMenu(n)); });
        row.appendChild(h('span', { text: titleOf(n) }));
        row.addEventListener('click', function (e) { if (e.target.closest('.ye-tree-x')) return; select(n.id); var el = domOf(n.id); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
        row.addEventListener('dragstart', function (e) { S.drag = { move: n.id }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'ye'); });
        row.addEventListener('dragend', endDrag);
        row.addEventListener('dragover', function (e) {
          if (!S.drag || !S.drag.move || S.drag.move === n.id) return;
          e.preventDefault();
          var r = row.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
          row.setAttribute('data-drop', n.t === 'c' && y > 0.3 && y < 0.7 ? 'in' : (y < 0.5 ? 'before' : 'after'));
        });
        row.addEventListener('dragleave', function () { row.removeAttribute('data-drop'); });
        row.addEventListener('drop', function (e) {
          e.preventDefault();
          var where = row.getAttribute('data-drop'), mv = S.drag && S.drag.move;
          row.removeAttribute('data-drop'); endDrag();
          var f = find(n.id);
          if (!mv || !f) return;
          if (where === 'in') move(mv, n, n.c.length);
          else move(mv, f.parent, f.index + (where === 'after' ? 1 : 0));
        });
        li.appendChild(row);
        if (n.t === 'c' && n.c.length && open) { var sub = h('ul', { role: 'group' }); draw(n.c, sub, depth + 1); li.appendChild(sub); }
        ul.appendChild(li);
      });
    })(S.data.els, tree, 0);
    if (!S.data.els.length) tree.appendChild(h('li', { cls: 'ye-mut', text: __('The page is empty.', 'yalla') }));
    navBox.appendChild(tree);
  }

  /* ------------------------------------------------------------ menus */
  // A list of actions under a button, or where the mouse is.
  function menu(anchor, items) {
    var r = anchor.getBoundingClientRect();
    menuAt(B.rtl ? r.right : r.left, r.bottom + 6, items, B.rtl);
  }
  function menuAt(x, y, items, fromEnd) {
    closePop();
    var m = h('div', { cls: 'ye-menu', role: 'menu' });
    items.forEach(function (it) {
      if (!it) return;
      if (it === '-') { m.appendChild(h('div', { cls: 'ye-menu-sep', role: 'separator' })); return; }
      var b = h('button', { type: 'button', role: 'menuitem', cls: 'ye-menu-i' + (it.bad ? ' is-bad' : ''), disabled: it.off ? true : null }, [ui(it.icon, 18), h('span', { text: it.label }), it.key ? h('kbd', { text: it.key }) : null]);
      b.addEventListener('click', function () { closePop(); it.fn(); });
      m.appendChild(b);
    });
    m.addEventListener('keydown', function (e) {
      var all = Array.prototype.slice.call(m.querySelectorAll('.ye-menu-i:not([disabled])')), i = all.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); }
    });
    document.body.appendChild(m);
    var mw = m.offsetWidth, mh = m.offsetHeight;
    var left = fromEnd ? x - mw : x;
    left = Math.max(8, Math.min(left, window.innerWidth - mw - 8));
    var top = y + mh > window.innerHeight - 8 ? Math.max(8, y - mh) : y;
    m.style.left = left + 'px'; m.style.top = top + 'px';
    function outside(e) { if (!m.contains(e.target)) closePop(); }
    setTimeout(function () { document.addEventListener('mousedown', outside, true); }, 0);
    m.yeOff = function () { document.removeEventListener('mousedown', outside, true); };
    openPop = m;
    var first = m.querySelector('.ye-menu-i:not([disabled])');
    if (first) first.focus();
  }

  // A dialog over the editor.
  function modal(cls, build) {
    closeModal(); closePop();
    var back = h('div', { cls: 'ye-modal ' + cls });
    var box = h('div', { cls: 'ye-modal-b', role: 'dialog', 'aria-modal': 'true' });
    back.appendChild(box);
    back.addEventListener('mousedown', function (e) { if (e.target === back) closeModal(); });
    build(box);
    document.body.appendChild(back);
    return box;
  }
  function closeModal() { Array.prototype.forEach.call(document.querySelectorAll('.ye-modal'), function (x) { x.remove(); }); }

  // Search everything: widgets to add and the editor's actions.
  function palette() {
    var acts = [
      { icon: 'publish', label: saveBtn.textContent, key: 'Ctrl+S', fn: function () { save(S.status === 'publish' ? '' : 'publish'); } },
      S.status !== 'publish' ? { icon: 'page', label: __('Save draft', 'yalla'), fn: function () { save('draft'); } } : null,
      { icon: 'undo', label: __('Undo', 'yalla'), key: 'Ctrl+Z', fn: undo },
      { icon: 'redo', label: __('Redo', 'yalla'), key: 'Ctrl+Shift+Z', fn: redo },
      { icon: 'desktop', label: __('Desktop', 'yalla'), fn: function () { device('d'); } },
      { icon: 'tablet', label: __('Tablet', 'yalla'), fn: function () { device('t'); } },
      { icon: 'mobile', label: __('Mobile', 'yalla'), fn: function () { device('m'); } },
      { icon: 'layers', label: __('Navigator', 'yalla'), fn: function () { S.nav = !S.nav; navigator(); } },
      { icon: 'settings', label: __('Page settings', 'yalla'), fn: function () { show('page'); } },
      { icon: 'palette', label: __('Site colours', 'yalla'), fn: function () { show('kit'); } },
      { icon: 'history', label: __('Saved versions', 'yalla'), fn: function () { show('history'); } },
      { icon: 'panel', label: __('Show or hide the panel', 'yalla'), key: 'Ctrl+\\', fn: function () { togglePanel(); } },
      { icon: 'dark', label: __('Light or dark look', 'yalla'), fn: function () { lookBtn.click(); } },
      { icon: 'external', label: __('View the page', 'yalla'), fn: function () { window.open(B.post.link, '_blank', 'noopener'); } },
      { icon: 'keyboard', label: __('Keyboard shortcuts', 'yalla'), key: '?', fn: shortcuts }
    ].filter(Boolean);
    Object.keys(DEFS).forEach(function (n) {
      if (DEFS[n].hidden) return;
      acts.push({ w: n, label: sprintf(__('Add: %s', 'yalla'), DEFS[n].title), words: (DEFS[n].keywords || []).join(' '), fn: function () { addFromPanel(n); } });
    });
    modal('ye-cmdk', function (box) {
      box.setAttribute('aria-label', __('Search commands', 'yalla'));
      var q = h('input', { type: 'search', cls: 'ye-cmdk-q', placeholder: __('Search widgets and actions…', 'yalla'), 'aria-label': __('Search commands', 'yalla') });
      var list = h('div', { cls: 'ye-cmdk-l', role: 'listbox' }), on = 0, shown = [];
      function draw() {
        var t = q.value.trim().toLowerCase();
        shown = acts.filter(function (a) { return !t || (a.label + ' ' + (a.words || '')).toLowerCase().indexOf(t) >= 0; }).slice(0, 60);
        on = Math.min(on, Math.max(0, shown.length - 1));
        list.textContent = '';
        shown.forEach(function (a, i) {
          var row = h('button', { type: 'button', role: 'option', cls: 'ye-cmdk-i' + (i === on ? ' is-on' : ''), 'aria-selected': i === on ? 'true' : 'false' }, [a.w ? wicon(a.w, 18) : ui(a.icon, 18), h('span', { text: a.label }), a.key ? h('kbd', { text: a.key }) : null]);
          row.addEventListener('click', function () { closeModal(); a.fn(); });
          row.addEventListener('mousemove', function () { if (on !== i) { on = i; mark(); } });
          list.appendChild(row);
        });
        if (!shown.length) list.appendChild(h('p', { cls: 'ye-cmdk-none', text: __('Nothing matches that search.', 'yalla') }));
      }
      function mark() { Array.prototype.forEach.call(list.children, function (r, i) { r.classList.toggle('is-on', i === on); r.setAttribute('aria-selected', i === on ? 'true' : 'false'); }); var cur = list.children[on]; if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' }); }
      q.addEventListener('input', function () { on = 0; draw(); });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); on = Math.min(shown.length - 1, on + 1); mark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); on = Math.max(0, on - 1); mark(); }
        else if (e.key === 'Enter' && shown[on]) { e.preventDefault(); closeModal(); shown[on].fn(); }
      });
      box.appendChild(h('div', { cls: 'ye-cmdk-h' }, [ui('search', 20), q, h('kbd', { text: 'Esc' })]));
      box.appendChild(list);
      draw();
      setTimeout(function () { q.focus(); }, 0);
    });
  }

  function shortcuts() {
    var mac = /Mac|iPhone|iPad/.test(window.navigator.platform || ''), m = mac ? '\u2318' : 'Ctrl';
    var rows = [
      [__('Save', 'yalla'), m + ' S'], [__('Search widgets and actions', 'yalla'), m + ' K'], [__('Search widgets', 'yalla'), '/'],
      [__('Undo', 'yalla'), m + ' Z'], [__('Redo', 'yalla'), m + ' Shift Z'],
      [__('Copy', 'yalla'), m + ' C'], [__('Paste', 'yalla'), m + ' V'], [__('Duplicate', 'yalla'), m + ' D'],
      [__('Copy style', 'yalla'), m + ' Alt C'], [__('Paste style', 'yalla'), m + ' Alt V'],
      [__('Delete', 'yalla'), 'Delete'], [__('Show or hide the panel', 'yalla'), m + ' \\'],
      [__('Move a freely placed element by 1 px', 'yalla'), __('Arrows', 'yalla')], [__('Move it by 10 px', 'yalla'), 'Shift ' + __('Arrows', 'yalla')],
      [__('Clear the selection', 'yalla'), 'Esc'], [__('Keyboard shortcuts', 'yalla'), '?']
    ];
    modal('ye-keys', function (box) {
      box.setAttribute('aria-label', __('Keyboard shortcuts', 'yalla'));
      box.appendChild(h('div', { cls: 'ye-modal-h' }, [h('strong', { text: __('Keyboard shortcuts', 'yalla') }), btn('close', __('Close', 'yalla'), closeModal)]));
      box.appendChild(h('dl', { cls: 'ye-keys-l' }, rows.reduce(function (a, r) {
        a.push(h('dt', { text: r[0] }));
        a.push(h('dd', {}, r[1].split(' ').map(function (k) { return h('kbd', { text: k }); })));
        return a;
      }, [])));
      setTimeout(function () { var c = box.querySelector('.ye-ib'); if (c) c.focus(); }, 0);
    });
  }

  /* ------------------------------------------------------------ save */
  function save(st) {
    if (S.saving) return;
    S.saving = true;
    saveBtn.disabled = true; draftBtn.disabled = true;
    say(__('Saving…', 'yalla'), false, true);
    saveBtn.classList.add('is-busy');
    var sent = JSON.stringify([S.data, S.title]);
    api('POST', 'save', { post: B.post.id, data: S.data, status: st || '', title: S.title }).then(function (r) {
      S.saving = false; saveBtn.disabled = false; draftBtn.disabled = false; saveBtn.classList.remove('is-busy');
      S.status = r.status || S.status; S.history = r.history || S.history; B.post.built = true;
      if (r.link) B.post.link = r.link;
      // What the server changed (rare: an id, a value it cleaned) comes back in the data, and the panel is
      // drawn again on it. Words written while it was saving stay, and still have to be saved.
      var same = JSON.stringify([S.data, S.title]) === sent;
      if (r.data && same && gist(tidy(r.data).els) !== gist(S.data.els)) {
        S.data = r.data;
        if (S.sel && !find(S.sel)) S.sel = null;
        renderAll(); panel();
      }
      dirty(!same); saveLabel();
      say(st === 'draft' ? __('Draft saved.', 'yalla') : (S.status === 'publish' ? __('Saved. The page is live.', 'yalla') : __('Saved.', 'yalla')));
      if (S.view === 'history') panel();
    }).catch(function (e) {
      S.saving = false; saveBtn.disabled = false; draftBtn.disabled = false; saveBtn.classList.remove('is-busy');
      say((e && e.message) || __('Not saved. Check your connection and try again.', 'yalla'), true);
    });
  }
  var sayT;
  function say(text, bad, busy, action) {
    status.textContent = '';
    status.appendChild(ui(busy ? 'history' : (bad ? 'help' : 'check'), 18));
    status.appendChild(h('span', { text: text }));
    if (action) status.appendChild(h('button', { type: 'button', cls: 'ye-toast-a', text: action.label, onclick: function () { status.hidden = true; action.fn(); } }));
    if (bad) status.appendChild(btn('close', __('Close', 'yalla'), function () { status.hidden = true; }));
    status.className = 'ye-toast' + (bad ? ' is-bad' : '') + (busy ? ' is-busy' : '');
    status.hidden = false;
    clearTimeout(sayT);
    if (!bad && !busy) sayT = setTimeout(function () { status.hidden = true; }, action ? 6000 : 3200);
  }

  /* ------------------------------------------------------------ keys */
  function keys(e) {
    var tag = (e.target && e.target.tagName) || '', typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    var mod = e.ctrlKey || e.metaKey, k = (e.key || '').toLowerCase();
    if (mod && k === 's') { e.preventDefault(); save(S.status === 'publish' ? '' : 'publish'); return; }
    if (mod && k === 'k') { e.preventDefault(); palette(); return; }
    if (k === 'escape' && (openPop || document.querySelector('.ye-modal'))) { closePop(); closeModal(); return; }
    if (typing) return;
    if (k === '/' && !mod) { e.preventDefault(); if (S.view !== 'widgets') show('widgets'); if (searchBox) searchBox.focus(); return; }
    if (k === '?' || (e.shiftKey && k === '/')) { e.preventDefault(); shortcuts(); return; }
    if (mod && e.altKey && k === 'c') { e.preventDefault(); copyStyle(); return; }
    if (mod && e.altKey && k === 'v') { e.preventDefault(); pasteStyle(); return; }
    if (mod && k === '\\') { e.preventDefault(); togglePanel(); return; }
    if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
    else if (mod && k === 'c') { copy(); }
    else if (mod && k === 'v') { e.preventDefault(); paste(); }
    else if (mod && k === 'd') { e.preventDefault(); duplicate(); }
    else if ((k === 'delete' || k === 'backspace') && S.sel) { e.preventDefault(); remove(); }
    else if (/^arrow(left|right|up|down)$/.test(k) && !mod && !e.altKey && !e.defaultPrevented && freeKid(S.sel)) {
      e.preventDefault();
      var n = e.shiftKey ? 10 : 1;
      nudgeFree(k === 'arrowleft' ? -n : (k === 'arrowright' ? n : 0), k === 'arrowup' ? -n : (k === 'arrowdown' ? n : 0));
    }
    else if (k === 'escape') { closePop(); S.sel = null; markSel(); show('widgets'); }
  }
  document.addEventListener('keydown', keys);
  window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

  device('d');
  show('widgets');
  loadFrame();
  if (B.imported) say(importedText(), false, false, { label: __('Page settings', 'yalla'), fn: function () { show('page'); } });

  /* What the editor made of a page that had no Yalla Editor layout yet. */
  function importedText() {
    var from = {
      template: __('This page’s template sections were turned into Yalla Editor sections.', 'yalla'),
      blocks: __('This page’s blocks were turned into Yalla Editor elements.', 'yalla'),
      elementor: __('This page’s Elementor layout was turned into Yalla Editor elements.', 'yalla'),
      classic: __('This page’s content was turned into Yalla Editor elements.', 'yalla')
    };
    return (from[B.imported] || from.classic) + ' ' + __('The site keeps showing the original until you save.', 'yalla');
  }
})();
