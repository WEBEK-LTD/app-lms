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
    data: clone(B.data), sel: null, device: 'd', view: 'widgets', tab: 'content', open: {},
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
  function cleanInto(target, html) {
    var parsed = new DOMParser().parseFromString('<body>' + (html || '') + '</body>', 'text/html');
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) {
          if (!SAFE[n.tagName]) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH)$/.test(n.tagName)) { n.remove(); return; } walk(n); while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n); n.remove(); return; }
          Array.prototype.slice.call(n.attributes).forEach(function (a) {
            var name = a.name.toLowerCase(), v = a.value.replace(/\s+/g, '').toLowerCase();
            if (name.indexOf('on') === 0 || name === 'style' || name === 'srcdoc' || ((name === 'href' || name === 'src') && /^(javascript|data|vbscript):/.test(v))) n.removeAttribute(a.name);
          });
          walk(n);
        } else if (n.nodeType !== 3) n.remove();
      });
    })(parsed.body);
    target.textContent = '';
    Array.prototype.slice.call(parsed.body.childNodes).forEach(function (n) { target.appendChild(document.importNode(n, true)); });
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
  function newWidget(name) {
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
    undoBtn.disabled = !S.undo.length; redoBtn.disabled = !S.redo.length;
  }

  /* ------------------------------------------------------------ layout */
  app.textContent = '';
  app.removeAttribute('aria-busy');
  var side = h('aside', { cls: 'ye-side', 'aria-label': __('Yalla Editor panel', 'yalla') });
  var sideHead = h('div', { cls: 'ye-side-h' });
  var sideBody = h('div', { cls: 'ye-side-b' });
  side.appendChild(sideHead); side.appendChild(sideBody);
  var main = h('main', { cls: 'ye-main' });
  var bar = h('div', { cls: 'ye-bar', role: 'toolbar', 'aria-label': __('Editor tools', 'yalla') });
  var stage = h('div', { cls: 'ye-stage' });
  var frameBox = h('div', { cls: 'ye-frame-box' });
  var status = h('span', { cls: 'ye-status', role: 'status', 'aria-live': 'polite' });
  stage.appendChild(frameBox); main.appendChild(bar); main.appendChild(stage);
  app.appendChild(side); app.appendChild(main);
  var navBox = h('div', { cls: 'ye-nav', hidden: true, role: 'dialog', 'aria-label': __('Navigator', 'yalla') });
  stage.appendChild(navBox);

  // Top bar: devices, undo, redo, navigator, history, page, colours, preview, save.
  var devBtns = {};
  var devGroup = h('div', { cls: 'ye-seg', role: 'group', 'aria-label': __('Preview on', 'yalla') });
  [['d', 'desktop', __('Desktop', 'yalla')], ['t', 'tablet', __('Tablet', 'yalla')], ['m', 'mobile', __('Mobile', 'yalla')]].forEach(function (d) {
    devBtns[d[0]] = btn(d[1], d[2], function () { device(d[0]); });
    devBtns[d[0]].setAttribute('aria-pressed', d[0] === 'd' ? 'true' : 'false');
    devGroup.appendChild(devBtns[d[0]]);
  });
  var undoBtn = btn('undo', __('Undo', 'yalla'), undo), redoBtn = btn('redo', __('Redo', 'yalla'), redo);
  var navBtn = btn('layers', __('Navigator', 'yalla'), function () { S.nav = !S.nav; navigator(); });
  var saveBtn = h('button', { type: 'button', cls: 'ye-save', onclick: function () { save(S.status === 'publish' ? '' : 'publish'); } });
  var draftBtn = h('button', { type: 'button', cls: 'ye-btn ye-draft', text: __('Save draft', 'yalla'), onclick: function () { save('draft'); } });
  bar.appendChild(h('div', { cls: 'ye-bar-s' }, [devGroup, undoBtn, redoBtn, navBtn]));
  bar.appendChild(h('div', { cls: 'ye-bar-e' }, [
    status,
    btn('history', __('Saved versions', 'yalla'), function () { show('history'); }),
    btn('settings', __('Page settings', 'yalla'), function () { show('page'); }),
    btn('palette', __('Site colours', 'yalla'), function () { show('kit'); }),
    h('a', { cls: 'ye-ib', href: B.post.link, target: '_blank', rel: 'noopener', 'aria-label': __('View the page', 'yalla'), title: __('View the page', 'yalla') }, [ui('eye')]),
    draftBtn, saveBtn
  ]));
  function saveLabel() {
    saveBtn.textContent = S.status === 'publish' ? __('Update', 'yalla') : (B.post.canPublish ? __('Publish', 'yalla') : __('Submit for review', 'yalla'));
    draftBtn.hidden = S.status === 'publish';
  }
  saveLabel(); dirty(false);

  /* ------------------------------------------------------------ the frame */
  var frame = h('iframe', { cls: 'ye-frame', title: __('Page preview', 'yalla') });
  frameBox.appendChild(frame);
  var tools, dropLine, addbar;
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
    buildAddbar(doc);
    doc.addEventListener('mouseover', function (e) {
      var el = e.target.closest && e.target.closest('[data-ye-id]');
      Array.prototype.forEach.call(doc.querySelectorAll('.ye-hover'), function (x) { if (x !== el) x.classList.remove('ye-hover'); });
      if (el) el.classList.add('ye-hover');
    });
    doc.addEventListener('mouseleave', function () { Array.prototype.forEach.call(doc.querySelectorAll('.ye-hover'), function (x) { x.classList.remove('ye-hover'); }); });
    doc.addEventListener('click', function (e) {
      if (e.target.closest('.ye-tools,.ye-addbar')) return;
      var tab = e.target.closest('[role="tab"],summary,[data-ye-dismiss]');
      var el = e.target.closest('[data-ye-id]');
      if (!tab) e.preventDefault();
      if (el) select(el.getAttribute('data-ye-id'));
    }, true);
    doc.addEventListener('submit', function (e) { e.preventDefault(); }, true);
    doc.addEventListener('keydown', keys);
    doc.addEventListener('dragover', dragOver);
    doc.addEventListener('drop', drop);
    doc.addEventListener('dragleave', function (e) { if (!e.relatedTarget) hideDrop(); });
    S.win.addEventListener('scroll', placeTools, { passive: true });
    S.win.addEventListener('resize', placeTools);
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
  function changed(id) {
    clearTimeout(redraw[id]);
    redraw[id] = setTimeout(function () { var f = find(id); if (f) render([f.node]); }, 220);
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
    var el = S.sel ? domOf(S.sel) : null, f = S.sel ? find(S.sel) : null;
    if (!el || !f) { tools.hidden = true; return; }
    tools.textContent = '';
    var label = S.doc.createElement('span'); label.textContent = titleOf(f.node);
    var drag = toolBtn('drag', __('Drag to move', 'yalla')); drag.setAttribute('draggable', 'true');
    drag.addEventListener('dragstart', function (e) { S.drag = { move: f.node.id }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'ye'); });
    drag.addEventListener('dragend', endDrag);
    tools.appendChild(drag); tools.appendChild(label);
    if (f.node.t === 'c') tools.appendChild(toolBtn('add', __('Add a container inside', 'yalla'), function () { insert(newContainer({ width_in: 'full' }), f.node, f.node.c.length); }));
    tools.appendChild(toolBtn('up', __('Move up', 'yalla'), function () { nudge(-1); }));
    tools.appendChild(toolBtn('down', __('Move down', 'yalla'), function () { nudge(1); }));
    tools.appendChild(toolBtn('duplicate', __('Duplicate', 'yalla'), duplicate));
    tools.appendChild(toolBtn('delete', __('Delete', 'yalla'), remove));
    tools.hidden = false;
    var r = el.getBoundingClientRect(), sx = S.win.scrollX, sy = S.win.scrollY, tw = tools.offsetWidth;
    var top = r.top + sy - 26; if (r.top < 28) top = r.top + sy + 2;
    var rtl = S.doc.documentElement.dir === 'rtl';
    var left = rtl ? r.left + sx + 2 : r.right + sx - tw - 2;
    left = Math.max(sx + 2, Math.min(left, sx + S.doc.documentElement.clientWidth - tw - 2));
    tools.style.top = top + 'px'; tools.style.left = left + 'px';
  }
  function toolBtn(icon, label, fn) {
    var b = S.doc.createElement('button'); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
    b.appendChild(ui(icon, 16, S.doc));
    if (fn) b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(); });
    return b;
  }

  /* ------------------------------------------------------------ structure changes */
  function insert(node, parent, index) {
    if (!parent && node.t === 'w') { var box = newContainer({}); box.c.push(node); node = box; }
    remember();
    var list = parent ? parent.c : S.data.els;
    list.splice(Math.max(0, Math.min(index, list.length)), 0, node);
    S.sel = node.t === 'c' && node.c.length && node.c[0].t === 'w' ? node.c[0].id : node.id;
    reconcile(parent).then(function () { var el = domOf(node.id); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    show('element');
    if (S.nav) navigator();
  }
  function move(id, parent, index) {
    var f = find(id);
    if (!f) return;
    if (parent && (parent.id === id || contains(f.node, parent.id))) return;
    var node = f.node;
    if (!parent && node.t === 'w') { var box = newContainer({}); remember(); f.list.splice(f.index, 1); box.c.push(node); S.data.els.splice(index, 0, box); syncMove(f.parent, null); return; }
    remember();
    var list = parent ? parent.c : S.data.els;
    if (list === f.list && index > f.index) index--;
    f.list.splice(f.index, 1);
    list.splice(Math.max(0, Math.min(index, list.length)), 0, node);
    syncMove(f.parent, parent);
  }
  function syncMove(from, to) {
    var p = Promise.resolve();
    if (!from || !to || from.id !== to.id) p = reconcile(to);
    p.then(function () { return reconcile(from); }).then(function () {
      // Containers that hold the moved one get drawn again for their CSS order.
      markSel();
    });
    if (S.nav) navigator();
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
    f.list.splice(f.index + 1, 0, copy);
    S.sel = copy.id;
    reconcile(f.parent).then(markSel);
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
  }
  function copy() {
    var f = S.sel && find(S.sel);
    if (f) { storeSet('yalla-editor-clip', JSON.stringify(f.node)); say(__('Copied.', 'yalla')); }
  }
  function paste() {
    var raw = storeGet('yalla-editor-clip'), node;
    try { node = JSON.parse(raw || 'null'); } catch (e) { node = null; }
    if (!node || (node.t !== 'c' && !DEFS[node.w])) return;
    node = reid(node);
    var f = S.sel && find(S.sel);
    if (f && f.node.t === 'c' && node.t === 'w') insert(node, f.node, f.node.c.length);
    else if (f) insert(node, f.parent, f.index + 1);
    else insert(node, null, S.data.els.length);
  }

  /* ------------------------------------------------------------ drag and drop */
  var target = null;
  function endDrag() { S.drag = null; hideDrop(); }
  function hideDrop() {
    if (dropLine) dropLine.hidden = true;
    if (S.doc) Array.prototype.forEach.call(S.doc.querySelectorAll('.ye-dropin'), function (x) { x.classList.remove('ye-dropin'); });
    target = null;
  }
  function dragOver(e) {
    if (!S.drag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = S.drag.move ? 'move' : 'copy';
    // Near the top or bottom of the frame, the page scrolls.
    var vh = S.win.innerHeight;
    if (e.clientY < 60) S.win.scrollBy(0, -Math.ceil((60 - e.clientY) / 3));
    else if (e.clientY > vh - 60) S.win.scrollBy(0, Math.ceil((e.clientY - vh + 60) / 3));
    hideDrop();
    var t = e.target;
    if (t.closest && t.closest('[data-ye-addbar]')) { addbar.classList.add('ye-dropin'); target = { parent: null, index: S.data.els.length }; return; }
    var el = t.closest ? t.closest('[data-ye-id]') : null;
    var root = rootEl();
    if (!el) {
      if (root && root.contains(t)) target = { parent: null, index: S.data.els.length };
      return;
    }
    var id = el.getAttribute('data-ye-id'), f = find(id);
    if (!f) return;
    var r = el.getBoundingClientRect();
    if (f.node.t === 'c') {
      var inner = el.querySelector(':scope > .ye-con-in');
      var edge = 10;
      var nearEdge = e.clientY - r.top < edge || r.bottom - e.clientY < edge;
      if (!nearEdge && (t === el || t === inner || !f.node.c.length)) {
        el.classList.add('ye-dropin');
        target = { parent: f.node, index: indexAt(f.node, inner, e) };
        return;
      }
    }
    var host = el.parentNode, across = false;
    if (host) { var cs = S.win.getComputedStyle(host); across = /row/.test(cs.flexDirection) && cs.display.indexOf('flex') >= 0 || cs.display.indexOf('grid') >= 0; }
    var rtl = S.win.getComputedStyle(el).direction === 'rtl';
    var after = across ? (rtl ? e.clientX < r.left + r.width / 2 : e.clientX > r.left + r.width / 2) : e.clientY > r.top + r.height / 2;
    target = { parent: f.parent, index: f.index + (after ? 1 : 0) };
    var sx = S.win.scrollX, sy = S.win.scrollY;
    dropLine.hidden = false;
    if (across) {
      var x = (after !== rtl ? r.right : r.left);
      dropLine.style.cssText = 'left:' + (x + sx - 2) + 'px;top:' + (r.top + sy) + 'px;width:4px;height:' + r.height + 'px';
    } else {
      var y = after ? r.bottom : r.top;
      dropLine.style.cssText = 'left:' + (r.left + sx) + 'px;top:' + (y + sy - 2) + 'px;width:' + r.width + 'px;height:4px';
    }
  }
  function indexAt(node, inner, e) {
    if (!inner) return node.c.length;
    var kids = Array.prototype.slice.call(inner.querySelectorAll(':scope > [data-ye-id]'));
    for (var i = 0; i < kids.length; i++) {
      var r = kids[i].getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2 && e.clientX < r.right + 4) return i;
    }
    return node.c.length;
  }
  function drop(e) {
    if (!S.drag) return;
    e.preventDefault();
    var t = target, d = S.drag;
    endDrag();
    if (!t) return;
    if (d.move) move(d.move, t.parent, t.index);
    else if (d.w === '__container') insert(newContainer(t.parent ? { width_in: 'full' } : {}), t.parent, t.index);
    else if (d.w) insert(newWidget(d.w), t.parent, t.index);
  }

  /* ------------------------------------------------------------ devices */
  function device(d) {
    S.device = d;
    Object.keys(devBtns).forEach(function (k) { devBtns[k].setAttribute('aria-pressed', k === d ? 'true' : 'false'); });
    frameBox.setAttribute('data-device', d);
    setTimeout(placeTools, 260);
    if (S.view === 'element') panel();
  }

  /* ------------------------------------------------------------ panel */
  function show(view) { S.view = view; panel(); }
  function panel() {
    sideHead.textContent = ''; sideBody.textContent = '';
    var views = { widgets: widgetsView, element: elementView, page: pageView, kit: kitView, history: historyView };
    (views[S.view] || widgetsView)();
  }
  function head(title, back) {
    sideHead.appendChild(h('div', { cls: 'ye-side-top' }, [
      back ? btn('back', __('Back to the widgets', 'yalla'), function () { show('widgets'); }, 'ye-flip') : h('span', { cls: 'ye-logo', text: __('Yalla Editor', 'yalla') }),
      h('strong', { cls: 'ye-side-title', text: title }),
      h('a', { cls: 'ye-ib', href: B.post.edit || B.post.list, 'aria-label': __('Exit Yalla Editor', 'yalla'), title: __('Exit Yalla Editor', 'yalla'), onclick: function (e) { if (S.dirty && !window.confirm(__('Leave without saving your changes?', 'yalla'))) e.preventDefault(); else S.dirty = false; } }, [ui('close')])
    ]));
  }

  function widgetsView() {
    head(__('Widgets', 'yalla'), false);
    var q = h('input', { type: 'search', cls: 'ye-input ye-search', placeholder: __('Search widgets…', 'yalla'), 'aria-label': __('Search widgets', 'yalla') });
    sideHead.appendChild(q);
    var list = h('div', { cls: 'ye-wlist' });
    sideBody.appendChild(list);
    function draw() {
      list.textContent = '';
      var term = q.value.trim().toLowerCase();
      Object.keys(B.groups).forEach(function (g) {
        var tiles = [];
        var names = g === 'layout' ? ['__container'] : Object.keys(DEFS).filter(function (n) { return n !== '__container' && DEFS[n].group === g && !DEFS[n].hidden; });
        names.forEach(function (n) {
          var d = DEFS[n];
          if (term && (d.title + ' ' + (d.keywords || []).join(' ')).toLowerCase().indexOf(term) < 0) return;
          var tile = h('button', { type: 'button', cls: 'ye-tile', draggable: 'true', title: d.title }, [ti(d.icon, 22), h('span', { text: d.title })]);
          tile.addEventListener('dragstart', function (e) { S.drag = { w: n }; e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', 'ye'); });
          tile.addEventListener('dragend', endDrag);
          tile.addEventListener('click', function () { addFromPanel(n); });
          tiles.push(tile);
        });
        if (!tiles.length) return;
        var open = S.open['g:' + g] !== false;
        var sec = h('section', { cls: 'ye-wgroup' });
        var hd = h('button', { type: 'button', cls: 'ye-sec-h', 'aria-expanded': open ? 'true' : 'false', onclick: function () { S.open['g:' + g] = !open; draw(); } }, [h('span', { text: B.groups[g] }), ui(open ? 'collapse' : 'expand', 16)]);
        sec.appendChild(hd);
        if (open || term) sec.appendChild(h('div', { cls: 'ye-tiles' }, tiles));
        list.appendChild(sec);
      });
      if (!list.childNodes.length) list.appendChild(h('p', { cls: 'ye-mut', text: __('No widget matches that search.', 'yalla') }));
    }
    q.addEventListener('input', draw);
    draw();
    sideBody.appendChild(h('p', { cls: 'ye-mut ye-hint', text: __('Drag a widget onto the page, or click it to add it after the selected element.', 'yalla') }));
  }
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
    head(sprintf(__('Edit %s', 'yalla'), def.title), true);
    var tabs = h('div', { cls: 'ye-tabs', role: 'tablist' });
    var names = { content: __('Content', 'yalla'), style: __('Style', 'yalla'), advanced: __('Advanced', 'yalla') };
    var have = {};
    def.controls.forEach(function (c) { have[c.tab] = true; });
    Object.keys(names).forEach(function (t) {
      if (!have[t]) return;
      tabs.appendChild(h('button', { type: 'button', role: 'tab', cls: 'ye-tab' + (S.tab === t ? ' is-on' : ''), 'aria-selected': S.tab === t ? 'true' : 'false', text: names[t], onclick: function () { S.tab = t; panel(); } }));
    });
    if (!have[S.tab]) S.tab = Object.keys(names).filter(function (t) { return have[t]; })[0];
    sideHead.appendChild(tabs);
    // Sections of this tab, with group controls (typography, border, background) folded together.
    var sections = [], bySec = {};
    def.controls.forEach(function (c) {
      if (c.tab !== S.tab) return;
      if (!bySec[c.section]) { bySec[c.section] = []; sections.push(c.section); }
      bySec[c.section].push(c);
    });
    sections.forEach(function (name, i) {
      var key = (node.t === 'c' ? 'c' : node.w) + ':' + S.tab + ':' + name;
      var open = S.open[key] === undefined ? i === 0 : S.open[key];
      var sec = h('section', { cls: 'ye-sec' });
      sec.appendChild(h('button', { type: 'button', cls: 'ye-sec-h', 'aria-expanded': open ? 'true' : 'false', onclick: function () { S.open[key] = !open; panel(); } }, [h('span', { text: name }), ui(open ? 'collapse' : 'expand', 16)]));
      if (open) {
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
    changed(node.id);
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
    var row = h('div', { cls: 'ye-row ye-c-' + c.type });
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
      if (input.matches && input.matches('input,select,textarea')) { input.id = lid; label.setAttribute('for', lid); }
      row.appendChild(input);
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
        return sel;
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
    range.value = m[1] !== '' ? m[1] : (im ? im[1] : 0);
    num.value = m[1];
    if (im && !m[1]) num.placeholder = im[1];
    if (us) us.value = unit;
    function out() { var u = us ? us.value : units[0]; set(num.value === '' ? '' : num.value + u); }
    range.addEventListener('input', function () { num.value = range.value; out(); });
    num.addEventListener('input', function () { range.value = num.value; out(); });
    if (us) us.addEventListener('change', function () { out(); panel(); });
    return h('div', { cls: 'ye-slider' }, [range, num, us]);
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
    if (String(v).indexOf('g:') === 0) { var k = v.slice(2), out = ''; B.colors.forEach(function (c) { if (c.k === k) out = c.v; }); return out.indexOf('var(') === 0 ? '' : out; }
    return v;
  }
  function colorName(v) { var k = String(v).slice(2), n = k; B.colors.forEach(function (c) { if (c.k === k) n = c.n; }); return n; }
  function colorCtl(val, set, inherit) {
    var cur = val || '';
    var sw = h('span', { cls: 'ye-sw' + (cur ? '' : ' is-empty') });
    var label = h('span', { cls: 'ye-sw-t', text: cur ? (cur.indexOf('g:') === 0 ? colorName(cur) : cur) : (inherit ? __('As on a bigger screen', 'yalla') : __('Default', 'yalla')) });
    if (cur && swatchCss(cur)) sw.style.background = swatchCss(cur);
    if (cur.indexOf('g:') === 0) sw.classList.add('is-global');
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
          dot.style.background = c.v.indexOf('var(') === 0 ? '' : c.v;
          if (c.v.indexOf('var(') === 0) dot.classList.add('is-theme', 'is-k-' + c.k);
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
    var b = h('button', { type: 'button', cls: 'ye-btn ye-wide', text: val && val.c ? __('Edit the shadow', 'yalla') : __('Add a shadow', 'yalla') });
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
      else { cleanInto(area, src.value); src.hidden = true; area.hidden = false; tb.hidden = false; mode.textContent = __('HTML', 'yalla'); out(); }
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
      var label = t ? (opt ? labelOf(opt, t) : String(t).replace(/<[^>]*>/g, '')) : sprintf(__('Item %s', 'yalla'), i + 1);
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
      h('div', { cls: 'ye-row' }, [h('label', { cls: 'ye-lbl', text: __('Page layout', 'yalla') }), l]),
      h('hr', { cls: 'ye-hr' }),
      B.post.built ? h('div', { cls: 'ye-row' }, [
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
      var dot = h('span', { cls: 'ye-sw is-theme is-k-' + c.k });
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
          api('GET', 'history/item', { post: B.post.id, i: v.i }).then(function (d) { remember(); S.data = d; S.sel = null; renderAll(); say(__('That version is on the page. Save to keep it.', 'yalla')); }).catch(function (e) { say((e && e.message) || __('Not found.', 'yalla'), true); });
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
        row.appendChild(ti(d ? d.icon : 'grid', 16));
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

  /* ------------------------------------------------------------ save */
  function save(st) {
    if (S.saving) return;
    S.saving = true;
    saveBtn.disabled = true; draftBtn.disabled = true;
    say(__('Saving…', 'yalla'));
    api('POST', 'save', { post: B.post.id, data: S.data, status: st || '', title: S.title }).then(function (r) {
      S.saving = false; saveBtn.disabled = false; draftBtn.disabled = false;
      S.status = r.status || S.status; S.history = r.history || S.history; B.post.built = true;
      if (r.link) B.post.link = r.link;
      // Ids the server changed (rare) come back in the data.
      var before = JSON.stringify(S.data.els), after = JSON.stringify(r.data && r.data.els);
      if (r.data && before !== after) { S.data = r.data; renderAll(); }
      dirty(false); saveLabel();
      say(st === 'draft' ? __('Draft saved.', 'yalla') : (S.status === 'publish' ? __('Saved. The page is live.', 'yalla') : __('Saved.', 'yalla')));
      if (S.view === 'history') panel();
    }).catch(function (e) {
      S.saving = false; saveBtn.disabled = false; draftBtn.disabled = false;
      say((e && e.message) || __('Not saved. Check your connection and try again.', 'yalla'), true);
    });
  }
  var sayT;
  function say(text, bad) {
    status.textContent = text;
    status.classList.toggle('is-bad', !!bad);
    clearTimeout(sayT);
    if (!bad) sayT = setTimeout(function () { status.textContent = ''; }, 4000);
  }

  /* ------------------------------------------------------------ keys */
  function keys(e) {
    var tag = (e.target && e.target.tagName) || '', typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    var mod = e.ctrlKey || e.metaKey, k = (e.key || '').toLowerCase();
    if (mod && k === 's') { e.preventDefault(); save(S.status === 'publish' ? '' : 'publish'); return; }
    if (typing) return;
    if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
    else if (mod && k === 'c') { copy(); }
    else if (mod && k === 'v') { e.preventDefault(); paste(); }
    else if (mod && k === 'd') { e.preventDefault(); duplicate(); }
    else if ((k === 'delete' || k === 'backspace') && S.sel) { e.preventDefault(); remove(); }
    else if (k === 'escape') { closePop(); S.sel = null; markSel(); show('widgets'); }
  }
  document.addEventListener('keydown', keys);
  window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

  device('d');
  show('widgets');
  loadFrame();
})();
