/* Yalla Certificate Designer: the gallery of templates and ready designs, and the editor.
 * Boot data: window.yallaCertDesigner (see editor/class-screen.php). Drawing: assets/editor/render.js.
 * The DOM is built with createElement/textContent only; template texts never become HTML. */
(function () {
  'use strict';
  var B = window.yallaCertDesigner, R = window.YallaCertRender, app = document.getElementById('ycd-app');
  if (!B || !R || !app) return;
  var I18N = window.wp && window.wp.i18n;
  var __ = I18N ? I18N.__ : function (s) { return s; };
  var sprintf = I18N && I18N.sprintf ? I18N.sprintf : function (f) { var a = arguments, i = 1; return String(f).replace(/%(\d+\$)?[sd]/g, function (m, p) { return String(p ? a[parseInt(p, 10)] : a[i++]); }); };
  var MM2PX = 96 / 25.4;
  var SWATCHES = ['#141414', '#374151', '#6B7280', '#FFFFFF', '#F5F1E8', '#B8862B', '#B91C1C', '#1E3A8A', '#0F766E', '#7C3AED'];
  var FALLBACK_ICONS = ['workspace_premium', 'military_tech', 'trophy', 'stars', 'star', 'verified', 'school', 'menu_book', 'history_edu', 'auto_awesome_motion', 'badge', 'ink_pen', 'translate', 'palette', 'description', 'label', 'sell', 'category', 'interests', 'draw'];
  var TYPE_ICON = { text: 'title', image: 'image', logo: 'branding_watermark', icon: 'interests', rect: 'crop_square', ellipse: 'circle', line: 'horizontal_rule', qr: 'qr_code_2', signature: 'signature', seal: 'verified' };

  var S = {
    list: (B.templates || []).slice(), def: B['default'] || '', dlang: B.designLang === 'ar' ? 'ar' : 'en',
    view: 'gallery', t: null, saved: '', base: '', undo: [], redo: [], sel: [],
    zoom: 1, fit: true, sample: true, lang: B.lang === 'ar' ? 'ar' : 'en', tab: 'add',
    editing: null, icons: null, busy: false, tag: '', iconQuery: '', modal: null
  };
  var E = {}; // editor nodes
  /* Ready designs in a language (each design file may carry an Arabic or English version). */
  function designs(lang) { var d = B.designs || {}; return Array.isArray(d) ? d : (d[lang || S.dlang] || d.en || []); }
  function designFor(slug, lang) { return designs(lang).filter(function (d) { return d.design === slug; })[0]; }

  /* ------------------------------------------------------------ helpers */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'cls') el.className = v;
      else if (k === 'style') el.setAttribute('style', v);
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function ic(name, cls) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 -960 960 960'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    s.setAttribute('class', 'ycd-ic' + (cls ? ' ' + cls : ''));
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', (B.ui && B.ui[name]) || '');
    s.appendChild(p);
    return s;
  }
  function btn(icon, label, fn, cls, extra) {
    var a = { type: 'button', cls: 'ycd-btn' + (cls ? ' ' + cls : ''), onclick: fn };
    Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; });
    return h('button', a, [icon ? ic(icon) : null, label ? h('span', { text: label }) : null]);
  }
  function ibtn(icon, label, fn, cls, extra) {
    var a = { 'aria-label': label, title: label };
    Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; });
    return btn(icon, null, fn, 'is-icon' + (cls ? ' ' + cls : ''), a);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function newId() { return 'e' + Math.random().toString(36).slice(2, 8) + (Date.now() % 1296).toString(36); }
  function api(method, path, body) {
    return fetch(B.rest + path, {
      method: method, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': B.nonce },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw d; return d; });
    });
  }
  function errText(e) { return (e && e.message) ? String(e.message) : __('Something went wrong. Please try again.', 'yalla-cert'); }
  function sample(lang) { return (B.sample && B.sample[lang || S.lang]) || {}; }
  function icons() {
    if (S.icons) return S.icons;
    var o = {};
    Object.keys(B.ui || {}).forEach(function (k) { o[k] = B.ui[k]; });
    return o;
  }
  function iconNames() {
    if (S.icons) return Object.keys(S.icons).filter(function (k) { return k.charAt(0) !== '_'; });
    return FALLBACK_ICONS.filter(function (k) { return B.ui && B.ui[k]; });
  }
  function loadIcons() {
    if (S.icons || !B.icons) return Promise.resolve(null);
    return fetch(B.icons, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && typeof j === 'object') { S.icons = j; return j; } return null; })
      .catch(function () { return null; });
  }
  function sizeLabel(t) { return (t.size === 'letter' ? __('Letter', 'yalla-cert') : 'A4') + ' · ' + (t.orient === 'portrait' ? __('Portrait', 'yalla-cert') : __('Landscape', 'yalla-cert')); }
  function dateLabel(iso) {
    if (!iso) return '';
    var d = new Date(iso); if (isNaN(d)) return '';
    var loc = (document.documentElement.lang || 'en').split('-')[0];
    try { return new Intl.DateTimeFormat(loc + '-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' }).format(d); } catch (x) { return d.toISOString().slice(0, 10); }
  }
  function fontName(key) { var f = (B.fonts || []).filter(function (x) { return x.key === key; })[0]; return f ? f.name : key; }

  var toastTimer;
  function toast(msg, kind) {
    var t = document.getElementById('ycd-toast');
    if (!t) { t = h('div', { id: 'ycd-toast', cls: 'ycd-toast', role: 'status', 'aria-live': 'polite' }); themeHost().appendChild(t); }
    t.textContent = msg; t.className = 'ycd-toast is-on' + (kind ? ' is-' + kind : '');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.className = 'ycd-toast'; }, 2600);
  }
  /* A small dialog: resolves true on OK. */
  function ask(title, text, ok, danger) {
    return new Promise(function (done) {
      var prev = document.activeElement;
      var close = function (v) { wrap.remove(); S.modal = null; if (prev && prev.focus) prev.focus(); done(v); };
      var okB = btn(null, ok, function () { close(true); }, danger ? 'is-danger' : 'is-pri');
      var wrap = h('div', { cls: 'ycd-scrim', onclick: function (e) { if (e.target === wrap) close(false); } }, [
        h('div', { cls: 'ycd-dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'ycd-ask-t' }, [
          h('h2', { id: 'ycd-ask-t', text: title }),
          text ? h('p', { text: text }) : null,
          h('div', { cls: 'ycd-dialog-a' }, [btn(null, __('Cancel', 'yalla-cert'), function () { close(false); }), okB])
        ])
      ]);
      wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(false); } });
      S.modal = wrap;
      themeHost().appendChild(wrap);
      okB.focus();
    });
  }
  function themeHost() { return app.closest('[data-yl-theme]') || app.closest('.yl-root') || app.parentNode || document.body; }

  /* ------------------------------------------------------------ gallery */
  function thumb(t, cls, lang) {
    var r = R.render(t, { vars: sample(lang), logo: B.logo, signature: B.signature, icons: icons(), placeholders: false });
    return h('div', { cls: 'ycd-thumb' + (t.orient === 'portrait' ? ' is-portrait' : '') + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, [r.paper]);
  }

  function gallery() {
    S.view = 'gallery'; S.t = null;
    document.removeEventListener('keydown', onKey, true);
    if (E.root) { E.root.remove(); E = {}; }
    app.textContent = '';
    app.removeAttribute('aria-busy');
    app.classList.remove('is-editing');
    var wrap = h('div', { cls: 'ycd-gal' });
    if (app.getAttribute('data-header') !== '0') {
      wrap.appendChild(h('div', { cls: 'ycd-gal-hd' }, [
        h('div', {}, [
          h('h1', { cls: 'ycd-h1', text: __('Certificate templates', 'yalla-cert') }),
          h('p', { cls: 'ycd-mut', text: __('Design the certificates your students receive for courses and exams. Start from a ready design or a blank page.', 'yalla-cert') })
        ]),
        btn('add', __('New template', 'yalla-cert'), function () { openBlank(); }, 'is-pri', { 'data-act': 'new', disabled: B.readOnly || null })
      ]));
    }
    // Own templates.
    var own = h('section', { cls: 'ycd-sec', 'aria-labelledby': 'ycd-own-h' }, [
      h('div', { cls: 'ycd-sec-hd' }, [h('h2', { id: 'ycd-own-h', text: __('Your templates', 'yalla-cert') }), h('span', { cls: 'ycd-count', text: String(S.list.length) })])
    ]);
    var grid = h('div', { cls: 'ycd-grid' });
    grid.appendChild(h('button', { type: 'button', cls: 'ycd-card ycd-new', onclick: function () { openBlank(); }, disabled: B.readOnly || null, 'data-act': 'blank' }, [
      h('span', { cls: 'ycd-new-in' }, [ic('add'), h('b', { text: __('Blank template', 'yalla-cert') }), h('span', { cls: 'ycd-mut', text: __('Start from a simple layout', 'yalla-cert') })])
    ]));
    S.list.forEach(function (t) { grid.appendChild(ownCard(t)); });
    own.appendChild(grid);
    wrap.appendChild(own);
    // Ready designs.
    var list = designs();
    if (list.length) {
      var tags = {};
      list.forEach(function (d) { (d.tags || []).forEach(function (g) { tags[g] = (tags[g] || 0) + 1; }); });
      var sec = h('section', { cls: 'ycd-sec', 'aria-labelledby': 'ycd-des-h' }, [
        h('div', { cls: 'ycd-sec-hd' }, [
          h('h2', { id: 'ycd-des-h', text: __('Ready designs', 'yalla-cert') }), h('span', { cls: 'ycd-count', text: String(list.length) }),
          h('span', { cls: 'ycd-grow' }),
          h('span', { cls: 'ycd-mut ycd-sm', text: __('Language', 'yalla-cert') }),
          h('div', { cls: 'ycd-seg', role: 'group', 'aria-label': __('Language of the ready designs', 'yalla-cert') }, [['en', 'English'], ['ar', 'العربية']].map(function (o) {
            return h('button', { type: 'button', 'data-dlang': o[0], lang: o[0], 'aria-pressed': S.dlang === o[0] ? 'true' : 'false', text: o[1], onclick: function () { S.dlang = o[0]; gallery(); } });
          }))
        ])
      ]);
      var chips = h('div', { cls: 'ycd-chips', role: 'group', 'aria-label': __('Filter designs', 'yalla-cert') });
      var common = Object.keys(tags).filter(function (g) { return tags[g] > 1 && tags[g] < list.length; }).sort(function (a, b) { return tags[b] - tags[a] || (a < b ? -1 : 1); }).slice(0, 8);
      if (S.tag && common.indexOf(S.tag) < 0) S.tag = '';
      [''].concat(common).forEach(function (g) {
        chips.appendChild(h('button', { type: 'button', cls: 'ycd-chip' + (S.tag === g ? ' is-on' : ''), 'aria-pressed': S.tag === g ? 'true' : 'false', text: g ? tagLabel(g) : __('All', 'yalla-cert'), onclick: function () { S.tag = g; gallery(); } }));
      });
      if (common.length) sec.appendChild(chips);
      var dg = h('div', { cls: 'ycd-grid' });
      list.filter(function (d) { return !S.tag || (d.tags || []).indexOf(S.tag) >= 0; }).forEach(function (d) { dg.appendChild(designCard(d)); });
      sec.appendChild(dg);
      wrap.appendChild(sec);
    }
    app.appendChild(wrap);
  }

  function ownCard(t) {
    var isDef = t.id === S.def;
    return h('article', { cls: 'ycd-card', 'data-id': t.id }, [
      h('button', { type: 'button', cls: 'ycd-card-prev', onclick: function () { openEditor(t); }, 'aria-label': sprintf(__('Edit %s', 'yalla-cert'), t.name) }, [thumb(t)]),
      h('div', { cls: 'ycd-card-b' }, [
        h('div', { cls: 'ycd-card-t' }, [h('b', { text: t.name || __('Untitled certificate', 'yalla-cert') }), isDef ? h('span', { cls: 'ycd-badge', text: __('Default', 'yalla-cert') }) : null]),
        h('div', { cls: 'ycd-card-m', text: sizeLabel(t) + (t.updated ? ' · ' + dateLabel(t.updated) : '') })
      ]),
      h('div', { cls: 'ycd-card-a' }, [
        btn('edit', __('Edit', 'yalla-cert'), function () { openEditor(t); }, 'is-sm', { 'data-act': 'edit' }),
        h('span', { cls: 'ycd-grow' }),
        ibtn('content_copy', __('Duplicate', 'yalla-cert'), function () { duplicate(t.id); }, 'is-sm', { disabled: B.readOnly || null, 'data-act': 'dup' }),
        ibtn('star', isDef ? __('Site default', 'yalla-cert') : __('Set as default', 'yalla-cert'), function () { makeDefault(t.id); }, 'is-sm' + (isDef ? ' is-on' : ''), { disabled: B.readOnly || isDef || null, 'data-act': 'default' }),
        ibtn('delete', __('Delete', 'yalla-cert'), function () { removeTpl(t); }, 'is-sm is-danger', { disabled: B.readOnly || null, 'data-act': 'delete' })
      ])
    ]);
  }

  function designCard(d) {
    return h('article', { cls: 'ycd-card is-design', 'data-design': d.design }, [
      h('button', { type: 'button', cls: 'ycd-card-prev', onclick: function () { preview(d); }, 'aria-label': sprintf(__('Preview %s', 'yalla-cert'), d.name) }, [thumb(d, null, d.lang || S.dlang)]),
      h('div', { cls: 'ycd-card-b' }, [
        h('div', { cls: 'ycd-card-t' }, [h('b', { text: d.name, dir: 'auto' })]),
        d.description ? h('p', { cls: 'ycd-card-d', dir: 'auto', text: d.description }) : null,
        h('div', { cls: 'ycd-card-m', text: sizeLabel(d) })
      ]),
      h('div', { cls: 'ycd-card-a' }, [
        btn('add', __('Use this design', 'yalla-cert'), function () { useDesign(d); }, 'is-sm is-pri', { disabled: B.readOnly || null, 'data-act': 'use' }),
        h('span', { cls: 'ycd-grow' }),
        ibtn('visibility', __('Preview', 'yalla-cert'), function () { preview(d); }, 'is-sm')
      ])
    ]);
  }

  function upsert(t) {
    var i = -1;
    S.list.forEach(function (x, k) { if (x.id === t.id) i = k; });
    if (i >= 0) S.list[i] = t; else S.list.push(t);
    if (!S.def) S.def = t.id;
  }
  function duplicate(id) {
    if (S.busy) return;
    S.busy = true;
    api('POST', 'templates/' + id + '/duplicate').then(function (t) {
      S.busy = false; upsert(t); toast(__('Template duplicated.', 'yalla-cert'), 'ok');
      if (S.view === 'editor') openEditor(t, true); else gallery();
    }).catch(function (e) { S.busy = false; toast(errText(e), 'bad'); });
  }
  function makeDefault(id) {
    return api('PUT', 'default', { id: id }).then(function (r) {
      S.def = r['default']; toast(__('This template is now the site default.', 'yalla-cert'), 'ok');
      if (S.view === 'gallery') gallery(); else updateBar();
    }).catch(function (e) { toast(errText(e), 'bad'); });
  }
  function removeTpl(t) {
    ask(__('Delete this template?', 'yalla-cert'), sprintf(__('“%s” will be removed. Courses and exams that use it fall back to the site default.', 'yalla-cert'), t.name), __('Delete', 'yalla-cert'), true).then(function (ok) {
      if (!ok) return;
      api('DELETE', 'templates/' + t.id).then(function (r) {
        S.list = S.list.filter(function (x) { return x.id !== t.id; });
        S.def = r['default'] || '';
        S.dirty = false;
        toast(__('Template deleted.', 'yalla-cert'), 'ok');
        gallery();
      }).catch(function (e) { toast(errText(e), 'bad'); });
    });
  }
  function useDesign(d) {
    if (S.busy) return;
    S.busy = true;
    api('POST', 'designs/' + d.design + '/use', { lang: d.lang || S.dlang }).then(function (t) {
      S.busy = false; upsert(t); closeModal(); openEditor(t);
      toast(__('A copy of the design was added to your templates.', 'yalla-cert'), 'ok');
    }).catch(function (e) { S.busy = false; toast(errText(e), 'bad'); });
  }
  function openBlank() {
    if (B.readOnly) return;
    var t = clone(B.blank); delete t.id;
    t.name = '';
    openEditor(t);
    S.saved = ''; S.dirty = true; updateBar();
  }

  /* ------------------------------------------------------------ preview */
  function closeModal() { if (S.modal) { S.modal.remove(); S.modal = null; } }
  function preview(t) {
    closeModal();
    var isDesign = !!(t.design && String(t.id || '').indexOf('design-') === 0);
    var lang = isDesign ? (t.lang || S.dlang) : S.lang, body = h('div', { cls: 'ycd-pv-b' });
    function draw() {
      body.textContent = '';
      if (isDesign) t = designFor(t.design, lang) || t;
      var r = R.render(t, { vars: sample(lang), logo: B.logo, signature: B.signature, icons: icons(), placeholders: false });
      body.appendChild(h('div', { cls: 'ycd-pv-paper' + (t.orient === 'portrait' ? ' is-portrait' : '') }, [r.paper]));
      seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    }
    var seg = h('div', { cls: 'ycd-seg', role: 'group', 'aria-label': __('Sample language', 'yalla-cert') }, [
      h('button', { type: 'button', 'data-lang': 'en', text: 'English', onclick: function () { lang = 'en'; draw(); } }),
      h('button', { type: 'button', 'data-lang': 'ar', lang: 'ar', text: 'العربية', onclick: function () { lang = 'ar'; draw(); } })
    ]);
    var wrap = h('div', { cls: 'ycd-scrim ycd-pv', onclick: function (e) { if (e.target === wrap) closeModal(); } }, [
      h('div', { cls: 'ycd-pv-in', role: 'dialog', 'aria-modal': 'true', 'aria-label': __('Preview', 'yalla-cert') }, [
        h('div', { cls: 'ycd-pv-hd' }, [
          h('div', { cls: 'ycd-pv-t' }, [h('b', { text: t.name || __('Untitled certificate', 'yalla-cert') }), h('span', { cls: 'ycd-mut', text: __('Preview with sample data', 'yalla-cert') })]),
          seg,
          isDesign ? btn('add', __('Use this design', 'yalla-cert'), function () { useDesign(t); }, 'is-pri', { disabled: B.readOnly || null }) : null,
          ibtn('close', __('Close', 'yalla-cert'), closeModal, 'ycd-pv-x')
        ]),
        body,
        h('p', { cls: 'ycd-mut ycd-pv-note', text: __('The QR code here is a stand-in. Issued certificates carry their own verification code.', 'yalla-cert') })
      ])
    ]);
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeModal(); } });
    S.modal = wrap;
    themeHost().appendChild(wrap);
    draw();
    wrap.querySelector('.ycd-pv-x').focus();
  }

  /* ------------------------------------------------------------ editor: state */
  var DEF = {
    text: { text: '', font: '', size: 2.4, weight: 400, italic: false, color: '#141414', align: 'center', valign: 'middle', line: 120, spacing: 0, upper: false, dir: 'auto' },
    image: { attachment: 0, fit: 'contain', radius: 0, border_w: 0, border_c: '#141414', grayscale: false },
    logo: { fit: 'contain', radius: 0, border_w: 0, border_c: '#141414', grayscale: false },
    icon: { name: 'workspace_premium', color: '#141414', fill: 0 },
    rect: { fill: '', stroke: '#141414', stroke_w: 0.2, radius: 0 },
    ellipse: { fill: '', stroke: '#141414', stroke_w: 0.2 },
    line: { color: '#141414', width: 0.15, style: 'solid' },
    qr: { color: '#141414', bg: '', quiet: false },
    signature: { attachment: 0, name: '{instructor}', role: '', font: '', size: 1.2, color: '#141414', rule: true, invert: 'auto' },
    seal: { style: 1, color: '#B8862B', text: '{site_name}', font: '' }
  };
  function mm() { return R.size(S.t); }
  function ratio() { var s = mm(); return s[0] / s[1]; } // W/H: percent of W → percent of H.
  function byId(id) { return (S.t.elements || []).filter(function (e) { return e.id === id; })[0]; }
  function selected() { return S.sel.map(byId).filter(Boolean); }
  function movable() { return selected().filter(function (e) { return !e.locked; }); }
  function normZ() { S.t.elements = R.sorted(S.t); S.t.elements.forEach(function (e, i) { e.z = i; }); }
  function snapStr() { return JSON.stringify(S.t); }
  function commit() {
    clearTimeout(commitTimer);
    var j = snapStr();
    if (j === S.base) return;
    S.undo.push(S.base); if (S.undo.length > 150) S.undo.shift();
    S.redo = []; S.base = j; S.dirty = S.base !== S.saved; updateBar();
  }
  var commitTimer;
  function commitSoon() { clearTimeout(commitTimer); commitTimer = setTimeout(commit, 450); }
  function restore(j) {
    S.t = JSON.parse(j); S.base = j;
    S.sel = S.sel.filter(function (id) { return !!byId(id); });
    S.dirty = S.base !== S.saved; S.editing = null;
    drawPaper(); drawProps(); drawLeft(); updateBar();
  }
  function undo() { commit(); if (!S.undo.length) return; S.redo.push(S.base); restore(S.undo.pop()); }
  function redo() { commit(); if (!S.redo.length) return; S.undo.push(S.base); restore(S.redo.pop()); }

  /* ------------------------------------------------------------ editor: shell */
  function openEditor(t, keepModal) {
    if (!keepModal) closeModal();
    S.view = 'editor';
    S.t = clone(t);
    ['bg', 'frame', 'fonts'].forEach(function (k) { S.t[k] = S.t[k] || {}; });
    S.t.elements = S.t.elements || [];
    S.t.elements.forEach(function (e) { var d = DEF[e.type] || {}; Object.keys(d).forEach(function (k) { if (e[k] === undefined) e[k] = d[k]; }); });
    normZ();
    S.sel = []; S.undo = []; S.redo = []; S.editing = null;
    S.base = S.saved = snapStr(); S.dirty = false; S.fit = true;
    buildEditor();
    drawPaper(); drawLeft(); drawProps(); updateBar();
    requestAnimationFrame(fitZoom);
    loadIcons().then(function (j) { if (j && S.view === 'editor') { drawPaper(); if (S.tab === 'add') drawLeft(); } });
  }

  function leave() {
    if (S.editing) finishInline();
    commit();
    if (!S.dirty) { gallery(); return; }
    ask(__('Leave without saving?', 'yalla-cert'), __('Your changes to this template will be lost.', 'yalla-cert'), __('Leave', 'yalla-cert'), true).then(function (ok) { if (ok) { S.dirty = false; gallery(); } });
  }

  function buildEditor() {
    if (E.root) E.root.remove();
    E = {};
    app.textContent = '';
    app.removeAttribute('aria-busy');
    app.classList.add('is-editing');
    E.name = h('input', { cls: 'ycd-name', type: 'text', maxlength: '80', 'aria-label': __('Template name', 'yalla-cert'), placeholder: __('Untitled certificate', 'yalla-cert'),
      oninput: function () { S.t.name = E.name.value; commitSoon(); } });
    E.state = h('span', { cls: 'ycd-state', role: 'status' });
    E.undo = ibtn('undo', __('Undo (Ctrl+Z)', 'yalla-cert'), undo, null, { 'data-act': 'undo' });
    E.redo = ibtn('redo', __('Redo (Ctrl+Y)', 'yalla-cert'), redo, null, { 'data-act': 'redo' });
    E.zoomL = h('button', { type: 'button', cls: 'ycd-btn ycd-zoom-l', title: __('Fit to screen', 'yalla-cert'), onclick: fitZoom, 'data-act': 'fit' });
    E.sampleB = h('button', { type: 'button', cls: 'ycd-btn ycd-toggle', 'aria-pressed': 'true', onclick: function () { S.sample = !S.sample; drawPaper(); updateBar(); } }, [ic('badge'), h('span', { text: __('Sample data', 'yalla-cert') })]);
    E.defB = ibtn('star', __('Set as default', 'yalla-cert'), function () { if (!S.t.id || S.dirty) { save().then(function (ok) { if (ok) makeDefault(S.t.id); }); } else makeDefault(S.t.id); }, null, { 'data-act': 'default' });
    E.save = btn('save', __('Save', 'yalla-cert'), function () { save(); }, 'is-pri ycd-save', { 'data-act': 'save', disabled: B.readOnly || null });
    E.more = moreMenu();
    E.pageSize = segment([['a4', 'A4'], ['letter', __('Letter', 'yalla-cert')]], function () { return S.t.size; }, function (v) { S.t.size = v; changed(true); }, __('Paper size', 'yalla-cert'));
    E.pageOri = segment([['landscape', ic('crop_landscape'), __('Landscape', 'yalla-cert')], ['portrait', ic('crop_portrait'), __('Portrait', 'yalla-cert')]], function () { return S.t.orient; }, function (v) { S.t.orient = v; changed(true); fitZoom(); }, __('Orientation', 'yalla-cert'));

    var bar = h('header', { cls: 'ycd-bar' }, [
      h('div', { cls: 'ycd-bar-s' }, [
        ibtn('arrow_back', __('Back to templates', 'yalla-cert'), leave, 'ycd-flip', { 'data-act': 'back' }),
        h('div', { cls: 'ycd-name-w' }, [E.name, E.state])
      ]),
      h('div', { cls: 'ycd-bar-m', role: 'toolbar', 'aria-label': __('Editor tools', 'yalla-cert') }, [
        h('div', { cls: 'ycd-grp' }, [E.undo, E.redo]),
        h('div', { cls: 'ycd-grp ycd-hide-md' }, [E.pageSize, E.pageOri]),
        ibtn('wallpaper', __('Background and frame', 'yalla-cert'), function () { select([]); var s = E.right.querySelector('[data-sec="bg"]'); if (s) s.scrollIntoView({ block: 'start' }); }, null, { 'data-act': 'bg' }),
        h('div', { cls: 'ycd-grp' }, [
          ibtn('zoom_out', __('Zoom out', 'yalla-cert'), function () { setZoom(S.zoom / 1.2); }),
          E.zoomL,
          ibtn('zoom_in', __('Zoom in', 'yalla-cert'), function () { setZoom(S.zoom * 1.2); })
        ]),
        E.sampleB
      ]),
      h('div', { cls: 'ycd-bar-e' }, [
        btn('visibility', __('Preview', 'yalla-cert'), function () { commit(); preview(S.t); }, 'ycd-hide-sm', { 'data-act': 'preview' }),
        E.defB, E.more.wrap, E.save
      ])
    ]);

    E.left = h('aside', { cls: 'ycd-left', 'aria-label': __('Add and layers', 'yalla-cert') });
    E.right = h('aside', { cls: 'ycd-right', 'aria-label': __('Properties', 'yalla-cert') });
    E.paperHost = h('div', { cls: 'ycd-paper-host' });
    E.ov = h('div', { cls: 'ycd-ov', 'aria-hidden': 'true' });
    E.wrap = h('div', { cls: 'ycd-wrap' }, [E.paperHost, E.ov]);
    E.stage = h('main', { cls: 'ycd-stage', tabindex: '-1', 'aria-label': __('Certificate canvas', 'yalla-cert') }, [h('div', { cls: 'ycd-stage-in' }, [E.wrap])]);
    E.root = h('div', { cls: 'ycd-ed', dir: B.rtl ? 'rtl' : 'ltr' }, [
      bar,
      h('div', { cls: 'ycd-body' }, [E.left, E.stage, E.right]),
      h('div', { cls: 'ycd-small', role: 'note' }, [
        ic('desktop_windows'),
        h('b', { text: __('Use a larger screen to design', 'yalla-cert') }),
        h('p', { text: __('The certificate editor needs a screen at least 900 pixels wide. You can still browse, duplicate and set templates as default from the list.', 'yalla-cert') }),
        btn('arrow_back', __('Back to templates', 'yalla-cert'), leave, 'is-pri ycd-flip-i')
      ])
    ]);
    app.appendChild(E.root);

    E.stage.addEventListener('pointerdown', onStageDown);
    E.stage.addEventListener('dblclick', onDbl);
    E.stage.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault(); setZoom(S.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
    }, { passive: false });
    document.addEventListener('keydown', onKey, true);
    if (window.ResizeObserver) { E.ro = new ResizeObserver(function () { if (S.fit) fitZoom(); }); E.ro.observe(E.stage); }
  }

  function moreMenu() {
    var menu = h('div', { cls: 'ycd-menu', role: 'menu', hidden: true });
    var toggle = ibtn('more_horiz', __('More', 'yalla-cert'), function (e) { e.stopPropagation(); open(menu.hidden); }, null, { 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-act': 'more' });
    function open(on) {
      menu.hidden = !on; toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on) { menu.textContent = ''; items().forEach(function (it) { menu.appendChild(it); }); var f = menu.querySelector('button:not([disabled])'); if (f) f.focus(); }
    }
    function item(icon, label, fn, cls, dis) { return h('button', { type: 'button', role: 'menuitem', cls: 'ycd-mi' + (cls ? ' ' + cls : ''), disabled: dis || null, onclick: function () { open(false); fn(); } }, [ic(icon), h('span', { text: label })]); }
    function items() {
      var has = !!S.t.id;
      return [
        item('visibility', __('Preview', 'yalla-cert'), function () { commit(); preview(S.t); }),
        item('content_copy', __('Duplicate template', 'yalla-cert'), function () { if (S.dirty) save().then(function (ok) { if (ok) duplicate(S.t.id); }); else duplicate(S.t.id); }, null, !has || B.readOnly),
        item('keyboard', __('Keyboard shortcuts', 'yalla-cert'), shortcuts),
        h('hr'),
        item('delete', __('Delete template', 'yalla-cert'), function () { removeTpl(S.t); }, 'is-danger', !has || B.readOnly)
      ];
    }
    document.addEventListener('pointerdown', function (e) { if (!menu.hidden && !wrap.contains(e.target)) open(false); });
    menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); open(false); toggle.focus(); } });
    var wrap = h('div', { cls: 'ycd-more' }, [toggle, menu]);
    return { wrap: wrap };
  }

  function shortcuts() {
    closeModal();
    var rows = [
      ['Ctrl Z', __('Undo', 'yalla-cert')], ['Ctrl Y', __('Redo', 'yalla-cert')], ['Ctrl S', __('Save', 'yalla-cert')],
      ['Ctrl C / Ctrl V', __('Copy and paste', 'yalla-cert')], ['Ctrl D', __('Duplicate', 'yalla-cert')], ['Ctrl A', __('Select all', 'yalla-cert')],
      ['Delete', __('Delete', 'yalla-cert')], ['← ↑ → ↓', __('Move 0.1%', 'yalla-cert')], ['Shift + ← ↑ → ↓', __('Move 1%', 'yalla-cert')],
      ['Shift + click', __('Add to the selection', 'yalla-cert')], ['Shift + drag', __('Keep the ratio while resizing, 15° steps while rotating', 'yalla-cert')],
      ['Alt + drag', __('Move without snapping', 'yalla-cert')], [__('Double-click', 'yalla-cert'), __('Edit text on the canvas', 'yalla-cert')],
      ['Ctrl + wheel', __('Zoom', 'yalla-cert')], ['Ctrl 0', __('Fit to screen', 'yalla-cert')], ['Esc', __('Clear the selection', 'yalla-cert')]
    ];
    var wrap = h('div', { cls: 'ycd-scrim', onclick: function (e) { if (e.target === wrap) closeModal(); } }, [
      h('div', { cls: 'ycd-dialog ycd-keys', role: 'dialog', 'aria-modal': 'true', 'aria-label': __('Keyboard shortcuts', 'yalla-cert') }, [
        h('h2', { text: __('Keyboard shortcuts', 'yalla-cert') }),
        h('dl', {}, rows.reduce(function (a, r) { a.push(h('dt', {}, [h('kbd', { text: r[0], dir: 'ltr' })])); a.push(h('dd', { text: r[1] })); return a; }, [])),
        h('div', { cls: 'ycd-dialog-a' }, [btn(null, __('Close', 'yalla-cert'), closeModal, 'is-pri')])
      ])
    ]);
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeModal(); } });
    S.modal = wrap; themeHost().appendChild(wrap); wrap.querySelector('button').focus();
  }

  function updateBar() {
    if (!E.root || !S.t) return;
    if (document.activeElement !== E.name) E.name.value = S.t.name || '';
    E.state.textContent = S.dirty ? __('Unsaved changes', 'yalla-cert') : (S.t.id ? __('Saved', 'yalla-cert') : '');
    E.state.className = 'ycd-state' + (S.dirty ? ' is-dirty' : '');
    E.undo.disabled = !S.undo.length && S.base === snapStr();
    E.redo.disabled = !S.redo.length;
    E.zoomL.textContent = Math.round(S.zoom * 100) + '%';
    E.sampleB.setAttribute('aria-pressed', S.sample ? 'true' : 'false');
    var isDef = !!S.t.id && S.t.id === S.def;
    E.defB.classList.toggle('is-on', isDef);
    E.defB.disabled = isDef || B.readOnly;
    E.defB.setAttribute('aria-label', isDef ? __('Site default', 'yalla-cert') : __('Set as default', 'yalla-cert'));
    E.defB.title = E.defB.getAttribute('aria-label');
    E.save.classList.toggle('is-dirty', S.dirty);
    [E.pageSize, E.pageOri].forEach(function (s) { s.sync(); });
  }

  function save() {
    if (S.busy || B.readOnly) return Promise.resolve(false);
    if (S.editing) finishInline();
    commit();
    S.busy = true; E.save.classList.add('is-busy'); E.save.disabled = true;
    var body = clone(S.t), id = body.id;
    delete body.id; delete body.updated;
    return api(id ? 'PUT' : 'POST', id ? 'templates/' + id : 'templates', body).then(function (t) {
      S.busy = false; E.save.classList.remove('is-busy'); E.save.disabled = false;
      upsert(t);
      var sel = S.sel.slice();
      S.t = clone(t); normZ();
      S.t.elements.forEach(function (e) { var d = DEF[e.type] || {}; Object.keys(d).forEach(function (k) { if (e[k] === undefined) e[k] = d[k]; }); });
      S.sel = sel.filter(function (x) { return !!byId(x); });
      S.base = S.saved = snapStr(); S.dirty = false;
      drawPaper(); drawProps(); drawLeft(); updateBar();
      toast(__('Template saved.', 'yalla-cert'), 'ok');
      return true;
    }).catch(function (e) {
      S.busy = false; E.save.classList.remove('is-busy'); E.save.disabled = false;
      toast(errText(e), 'bad'); return false;
    });
  }

  window.addEventListener('beforeunload', function (e) {
    if (S.view === 'editor' && (S.dirty || S.base !== snapStr())) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ------------------------------------------------------------ canvas */
  function PW() { return mm()[0] * MM2PX * S.zoom; }
  function PH() { return mm()[1] * MM2PX * S.zoom; }
  function setZoom(z, fit) { S.zoom = clamp(z, 0.25, 2); S.fit = !!fit; layout(); updateBar(); }
  function fitZoom() {
    if (!E.stage || !S.t) return;
    var aw = E.stage.clientWidth - 80, ah = E.stage.clientHeight - 80, s = mm();
    if (aw <= 0 || ah <= 0) return;
    setZoom(Math.min(aw / (s[0] * MM2PX), ah / (s[1] * MM2PX)), true);
  }
  function layout() {
    if (!E.wrap) return;
    E.wrap.style.width = PW() + 'px'; E.wrap.style.height = PH() + 'px';
    drawOverlay();
  }
  function drawPaper() {
    if (!E.paperHost || !S.t) return;
    var r = R.render(S.t, { vars: S.sample ? sample() : null, logo: B.logo, signature: B.signature, icons: icons(), placeholders: true, editing: S.editing });
    E.paperHost.textContent = '';
    E.paperHost.appendChild(r.paper);
    E.paper = r.paper; E.nodes = r.nodes;
    S.t.elements.forEach(function (e) { if (e.locked && E.nodes[e.id]) E.nodes[e.id].classList.add('is-locked'); });
    layout();
  }
  function changed(full) { if (full) drawPaper(); else drawPaper(); commitSoon(); drawProps(); updateBar(); }

  /* Element box in canvas pixels, and its axis-aligned bounds (rotation included). */
  function pxBox(e) {
    var pw = PW(), ph = PH(), x = e.x / 100 * pw, y = e.y / 100 * ph, w = e.w / 100 * pw, hh = e.h / 100 * ph;
    var a = (e.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    var bw = w * c + hh * s, bh = w * s + hh * c, cx = x + w / 2, cy = y + hh / 2;
    return { x: x, y: y, w: w, h: hh, cx: cx, cy: cy, l: cx - bw / 2, r: cx + bw / 2, t: cy - bh / 2, b: cy + bh / 2 };
  }
  function groupBox(els) {
    var g = null;
    els.forEach(function (e) {
      var b = pxBox(e);
      if (!g) g = { l: b.l, r: b.r, t: b.t, b: b.b };
      else { g.l = Math.min(g.l, b.l); g.r = Math.max(g.r, b.r); g.t = Math.min(g.t, b.t); g.b = Math.max(g.b, b.b); }
    });
    if (g) { g.cx = (g.l + g.r) / 2; g.cy = (g.t + g.b) / 2; }
    return g;
  }

  function drawOverlay(extra) {
    if (!E.ov) return;
    extra = extra || {};
    E.ov.textContent = '';
    var els = selected(), one = els.length === 1 ? els[0] : null;
    els.forEach(function (e) {
      var b = pxBox(e);
      var box = h('div', { cls: 'ycd-selbox' + (e.locked ? ' is-locked' : '') + (one ? '' : ' is-multi'), style: 'left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px;transform:rotate(' + (e.rot || 0) + 'deg)' });
      if (one && !e.locked && !S.editing) {
        ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (d) { box.appendChild(h('span', { cls: 'ycd-hd ycd-hd-' + d, 'data-h': d })); });
        box.appendChild(h('span', { cls: 'ycd-rot', 'data-h': 'rot', title: __('Rotate', 'yalla-cert') }));
      }
      E.ov.appendChild(box);
    });
    if (els.length > 1) {
      var g = groupBox(els);
      E.ov.appendChild(h('div', { cls: 'ycd-group', style: 'left:' + g.l + 'px;top:' + g.t + 'px;width:' + (g.r - g.l) + 'px;height:' + (g.b - g.t) + 'px' }));
    }
    (extra.guides || []).forEach(function (gd) {
      E.ov.appendChild(h('div', { cls: 'ycd-guide ' + (gd.x !== undefined ? 'is-v' : 'is-h'), style: gd.x !== undefined ? 'left:' + gd.x + 'px' : 'top:' + gd.y + 'px' }));
    });
    (extra.dims || []).forEach(function (d) {
      var v = d.x1 === d.x2;
      E.ov.appendChild(h('div', { cls: 'ycd-dim ' + (v ? 'is-v' : 'is-h'), style: v ? 'left:' + d.x1 + 'px;top:' + Math.min(d.y1, d.y2) + 'px;height:' + Math.abs(d.y2 - d.y1) + 'px' : 'top:' + d.y1 + 'px;left:' + Math.min(d.x1, d.x2) + 'px;width:' + Math.abs(d.x2 - d.x1) + 'px' }, [h('span', { text: d.label })]));
    });
    if (extra.marquee) {
      var m = extra.marquee;
      E.ov.appendChild(h('div', { cls: 'ycd-marquee', style: 'left:' + m.l + 'px;top:' + m.t + 'px;width:' + m.w + 'px;height:' + m.h + 'px' }));
    }
    if (extra.tip) E.ov.appendChild(h('div', { cls: 'ycd-tip', style: 'left:' + extra.tip.x + 'px;top:' + extra.tip.y + 'px', text: extra.tip.text }));
  }

  function select(ids, keepPanel) {
    S.sel = ids.filter(function (id) { return !!byId(id); });
    drawOverlay();
    if (!keepPanel) drawProps();
    syncLayers();
  }
  /* Marks the selected rows of the layers list without redrawing it (a redraw would break double-click to rename). */
  function syncLayers() {
    if (!E.left || S.tab !== 'layers') return;
    E.left.querySelectorAll('.ycd-ly').forEach(function (li) {
      var on = S.sel.indexOf(li.getAttribute('data-id')) >= 0;
      li.classList.toggle('is-on', on); li.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  /* Snap lines: canvas edges and centre, and the other visible elements' edges and centres. */
  function targets(skip) {
    var pw = PW(), ph = PH(), xs = [0, pw / 2, pw], ys = [0, ph / 2, ph], boxes = [];
    S.t.elements.forEach(function (e) {
      if (e.hidden || skip.indexOf(e.id) >= 0) return;
      var b = pxBox(e); boxes.push(b);
      xs.push(b.l, b.cx, b.r); ys.push(b.t, b.cy, b.b);
    });
    return { xs: xs, ys: ys, boxes: boxes };
  }
  function nearest(vals, lines, tol) {
    var best = null;
    vals.forEach(function (v) { lines.forEach(function (l) { var d = l - v; if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d: d, at: l }; }); });
    return best;
  }
  function mmLabel(px) { return (px / PW() * mm()[0]).toFixed(1) + ' mm'; }
  /* Distance labels from a box to its nearest neighbours (or the canvas edge) on four sides. */
  function dims(g, boxes) {
    var out = [], pw = PW(), ph = PH();
    function side(dir) {
      var best = null, edge;
      boxes.forEach(function (b) {
        var overlapV = b.t < g.b && b.b > g.t, overlapH = b.l < g.r && b.r > g.l, d;
        if (dir === 'l' && overlapV && b.r <= g.l) d = g.l - b.r;
        else if (dir === 'r' && overlapV && b.l >= g.r) d = b.l - g.r;
        else if (dir === 't' && overlapH && b.b <= g.t) d = g.t - b.b;
        else if (dir === 'b' && overlapH && b.t >= g.b) d = b.t - g.b;
        if (d !== undefined && (best === null || d < best)) best = d;
      });
      edge = { l: g.l, r: pw - g.r, t: g.t, b: ph - g.b }[dir];
      var d = best === null ? edge : best;
      if (d < 2) return;
      var mx = (Math.max(g.t, 0) + Math.min(g.b, ph)) / 2, my = (Math.max(g.l, 0) + Math.min(g.r, pw)) / 2;
      if (dir === 'l') out.push({ x1: g.l - d, x2: g.l, y1: mx, y2: mx, label: mmLabel(d) });
      if (dir === 'r') out.push({ x1: g.r, x2: g.r + d, y1: mx, y2: mx, label: mmLabel(d) });
      if (dir === 't') out.push({ x1: my, x2: my, y1: g.t - d, y2: g.t, label: mmLabel(d) });
      if (dir === 'b') out.push({ x1: my, x2: my, y1: g.b, y2: g.b + d, label: mmLabel(d) });
    }
    ['l', 'r', 't', 'b'].forEach(side);
    return out;
  }

  function point(ev) { var r = E.wrap.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }

  function onStageDown(ev) {
    if (ev.button !== 0 || S.modal) return;
    if (S.editing) { if (ev.target.closest('.ycd-tx[contenteditable]')) return; finishInline(); }
    var handle = ev.target.closest('[data-h]');
    if (handle) { ev.preventDefault(); return handle.getAttribute('data-h') === 'rot' ? rotateGesture(ev) : resizeGesture(ev, handle.getAttribute('data-h')); }
    var node = ev.target.closest('.ycd-el[data-id]');
    var id = node && E.paper.contains(node) ? node.getAttribute('data-id') : null;
    if (!id) { ev.preventDefault(); E.stage.focus({ preventScroll: true }); return marquee(ev); }
    ev.preventDefault();
    E.stage.focus({ preventScroll: true });
    if (ev.shiftKey) {
      select(S.sel.indexOf(id) >= 0 ? S.sel.filter(function (x) { return x !== id; }) : S.sel.concat([id]));
      return;
    }
    if (S.sel.indexOf(id) < 0) select([id]);
    moveGesture(ev);
  }

  function drag(ev, move, end) {
    var id = ev.pointerId, tgt = E.stage;
    try { tgt.setPointerCapture(id); } catch (x) { /* not capturable */ }
    function mv(e) { if (e.pointerId === id) move(e); }
    function up(e) {
      if (e.pointerId !== id) return;
      tgt.removeEventListener('pointermove', mv); tgt.removeEventListener('pointerup', up); tgt.removeEventListener('pointercancel', up);
      try { tgt.releasePointerCapture(id); } catch (x) { /* released */ }
      end(e);
    }
    tgt.addEventListener('pointermove', mv); tgt.addEventListener('pointerup', up); tgt.addEventListener('pointercancel', up);
  }

  function moveGesture(ev) {
    var els = movable();
    if (!els.length) return;
    var p0 = point(ev), orig = els.map(function (e) { return { e: e, x: e.x, y: e.y }; }), g0 = groupBox(els), moved = false;
    var tg = targets(S.sel), pw = PW(), ph = PH();
    drag(ev, function (e) {
      var p = point(e), dx = p.x - p0.x, dy = p.y - p0.y, guides = [];
      if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      moved = true;
      if (!e.altKey) {
        var sx = nearest([g0.l + dx, g0.cx + dx, g0.r + dx], tg.xs, 6), sy = nearest([g0.t + dy, g0.cy + dy, g0.b + dy], tg.ys, 6);
        if (sx) { dx += sx.d; guides.push({ x: sx.at }); }
        if (sy) { dy += sy.d; guides.push({ y: sy.at }); }
      }
      orig.forEach(function (o) { o.e.x = r2(o.x + dx / pw * 100); o.e.y = r2(o.y + dy / ph * 100); if (E.nodes[o.e.id]) R.place(E.nodes[o.e.id], o.e); });
      var g = { l: g0.l + dx, r: g0.r + dx, t: g0.t + dy, b: g0.b + dy };
      drawOverlay({ guides: guides, dims: dims(g, tg.boxes) });
    }, function () { drawOverlay(); if (moved) { commit(); drawProps(); } });
  }

  function resizeGesture(ev, dir) {
    var e = selected()[0];
    if (!e || e.locked) return;
    var p0 = point(ev), b0 = pxBox(e), pw = PW(), ph = PH(), a = (e.rot || 0) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    var hx = dir.indexOf('e') >= 0 ? 1 : (dir.indexOf('w') >= 0 ? -1 : 0), hy = dir.indexOf('s') >= 0 ? 1 : (dir.indexOf('n') >= 0 ? -1 : 0);
    var tg = targets([e.id]), sq = e.type === 'qr' || e.type === 'seal';
    drag(ev, function (m) {
      var p = point(m), dx = p.x - p0.x, dy = p.y - p0.y, guides = [];
      var lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
      var w = hx ? b0.w + hx * lx : b0.w, hh = hy ? b0.h + hy * ly : b0.h;
      if ((m.shiftKey || sq) && hx && hy) { var s = Math.max(w / b0.w, hh / b0.h); w = b0.w * s; hh = b0.h * s; }
      else if (!a && !m.altKey) {
        var sn;
        if (hx === 1 && (sn = nearest([b0.x + w], tg.xs, 6))) { w += sn.d; guides.push({ x: sn.at }); }
        if (hx === -1 && (sn = nearest([b0.x + b0.w - w], tg.xs, 6))) { w -= sn.d; guides.push({ x: sn.at }); }
        if (hy === 1 && (sn = nearest([b0.y + hh], tg.ys, 6))) { hh += sn.d; guides.push({ y: sn.at }); }
        if (hy === -1 && (sn = nearest([b0.y + b0.h - hh], tg.ys, 6))) { hh -= sn.d; guides.push({ y: sn.at }); }
      }
      w = Math.max(w, 4); hh = Math.max(hh, e.type === 'line' ? 2 : 4);
      var dcx = hx * (w - b0.w) / 2, dcy = hy * (hh - b0.h) / 2;
      var cx = b0.cx + dcx * cos - dcy * sin, cy = b0.cy + dcx * sin + dcy * cos;
      e.x = r2((cx - w / 2) / pw * 100); e.y = r2((cy - hh / 2) / ph * 100);
      e.w = r2(Math.max(0.2, w / pw * 100)); e.h = r2(Math.max(0.1, hh / ph * 100));
      if (E.nodes[e.id]) R.place(E.nodes[e.id], e);
      drawOverlay({ guides: guides, tip: { x: cx, y: cy + hh / 2 + 14, text: (e.w / 100 * mm()[0]).toFixed(1) + ' × ' + (e.h / 100 * mm()[1]).toFixed(1) + ' mm' } });
    }, function () { drawOverlay(); commit(); drawProps(); });
  }

  function rotateGesture(ev) {
    var e = selected()[0];
    if (!e || e.locked) return;
    var b = pxBox(e);
    drag(ev, function (m) {
      var p = point(m), deg = Math.atan2(p.y - b.cy, p.x - b.cx) * 180 / Math.PI + 90;
      if (m.shiftKey) deg = Math.round(deg / 15) * 15;
      else { var q = Math.round(deg / 90) * 90; if (Math.abs(deg - q) < 4) deg = q; }
      deg = ((deg + 540) % 360) - 180; if (deg === -180) deg = 180;
      e.rot = Math.round(deg * 10) / 10;
      if (E.nodes[e.id]) R.place(E.nodes[e.id], e);
      drawOverlay({ tip: { x: b.cx, y: b.cy, text: Math.round(e.rot) + '°' } });
    }, function () { drawOverlay(); commit(); drawProps(); });
  }

  function marquee(ev) {
    var p0 = point(ev), base = ev.shiftKey ? S.sel.slice() : [], moved = false;
    if (!ev.shiftKey && S.sel.length) select([]);
    drag(ev, function (m) {
      var p = point(m), l = Math.min(p0.x, p.x), t = Math.min(p0.y, p.y), w = Math.abs(p.x - p0.x), hh = Math.abs(p.y - p0.y);
      if (!moved && w < 3 && hh < 3) return;
      moved = true;
      var hit = S.t.elements.filter(function (e) { if (e.hidden) return false; var b = pxBox(e); return b.l < l + w && b.r > l && b.t < t + hh && b.b > t; }).map(function (e) { return e.id; });
      S.sel = base.concat(hit.filter(function (id) { return base.indexOf(id) < 0; }));
      drawOverlay({ marquee: { l: l, t: t, w: w, h: hh } });
    }, function () { drawOverlay(); drawProps(); syncLayers(); });
  }

  /* Inline text editing: double-click a text on the canvas. */
  function onDbl(ev) {
    // The gesture captured the pointer, so the event's target is the stage: look under the pointer.
    var under = document.elementFromPoint(ev.clientX, ev.clientY);
    var node = under && under.closest ? under.closest('.ycd-el.ycd-text[data-id]') : null;
    if (!node) return;
    var e = byId(node.getAttribute('data-id'));
    if (e && !e.locked) startInline(e);
  }
  function startInline(e) {
    select([e.id]);
    S.editing = e.id;
    drawPaper();
    var tx = E.nodes[e.id] && E.nodes[e.id].querySelector('.ycd-tx');
    if (!tx) { S.editing = null; return; }
    try { tx.contentEditable = 'plaintext-only'; } catch (x) { tx.contentEditable = 'true'; }
    if (tx.contentEditable !== 'plaintext-only') tx.contentEditable = 'true';
    tx.setAttribute('role', 'textbox'); tx.setAttribute('aria-multiline', 'true'); tx.setAttribute('aria-label', __('Text', 'yalla-cert'));
    tx.spellcheck = false;
    E.inline = tx;
    tx.addEventListener('input', function () {
      e.text = tx.innerText.replace(/\n$/, '');
      var ta = E.right.querySelector('textarea[data-k="text"]'); if (ta) ta.value = e.text;
      commitSoon();
    });
    tx.addEventListener('keydown', function (k) { if (k.key === 'Escape') { k.preventDefault(); finishInline(); } });
    tx.addEventListener('blur', function () { setTimeout(function () { if (S.editing === e.id && document.activeElement !== tx && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.ycd-vars'))) finishInline(); }, 0); });
    tx.focus();
    var rg = document.createRange(); rg.selectNodeContents(tx);
    var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg);
    drawOverlay();
  }
  function finishInline() {
    if (!S.editing) return;
    S.editing = null; E.inline = null;
    drawPaper(); commit(); drawProps();
  }

  /* ------------------------------------------------------------ actions */
  function addEl(type, props) {
    var r = ratio(), d = clone(DEF[type] || {}), n = S.t.elements.length % 6;
    var e = { id: newId(), type: type, x: 0, y: 0, w: 30, h: 10, rot: 0, opacity: 100, z: S.t.elements.length, locked: false, hidden: false };
    Object.keys(d).forEach(function (k) { e[k] = d[k]; });
    Object.keys(props || {}).forEach(function (k) { e[k] = props[k]; });
    if (e.sq) { e.h = r2(e.w * r); delete e.sq; }
    if (e.type === 'text' && !e.font) e.font = S.t.fonts.body || 'inter';
    if ((e.type === 'signature' || e.type === 'seal') && !e.font) e.font = S.t.fonts.body || 'inter';
    e.x = r2((100 - e.w) / 2 + n * 2); e.y = r2((100 - e.h) / 2 + n * 2);
    S.t.elements.push(e); normZ();
    S.sel = [e.id];
    drawPaper(); commit(); drawProps(); if (S.tab === 'layers') drawLeft();
    toast(sprintf(__('%s added.', 'yalla-cert'), typeName(e)));
    return e;
  }
  function typeName(e) {
    return {
      text: __('Text', 'yalla-cert'), image: __('Image', 'yalla-cert'), logo: __('Logo', 'yalla-cert'), icon: __('Icon', 'yalla-cert'),
      rect: __('Rectangle', 'yalla-cert'), ellipse: __('Ellipse', 'yalla-cert'), line: __('Line', 'yalla-cert'), qr: __('QR code', 'yalla-cert'),
      signature: __('Signature', 'yalla-cert'), seal: __('Seal', 'yalla-cert')
    }[e.type] || e.type;
  }
  function layerName(e) {
    if (e.label) return e.label;
    if (e.type === 'text') return (e.text || '').split('\n')[0].slice(0, 40) || __('Text', 'yalla-cert');
    if (e.type === 'icon') return __('Icon', 'yalla-cert') + ' · ' + String(e.name || '').replace(/_/g, ' ');
    return typeName(e);
  }
  function removeSel() {
    var ids = movable().map(function (e) { return e.id; });
    if (!ids.length) return;
    S.t.elements = S.t.elements.filter(function (e) { return ids.indexOf(e.id) < 0; });
    normZ(); S.sel = []; drawPaper(); commit(); drawProps(); drawLeft();
  }
  var CLIP_KEY = 'ycd-clipboard';
  function copySel() {
    var els = selected();
    if (!els.length) return false;
    S.clip = JSON.stringify(els);
    try { window.localStorage.setItem(CLIP_KEY, S.clip); } catch (x) { /* private mode */ }
    return true;
  }
  function paste(offset) {
    var raw = S.clip;
    try { raw = window.localStorage.getItem(CLIP_KEY) || raw; } catch (x) { /* private mode */ }
    if (!raw) return;
    var els; try { els = JSON.parse(raw); } catch (x) { return; }
    if (!Array.isArray(els)) return;
    var ids = [];
    els.forEach(function (e) {
      if (!e || !DEF[e.type]) return;
      var c = clone(e); c.id = newId(); c.locked = false; c.x = r2((+c.x || 0) + offset); c.y = r2((+c.y || 0) + offset * ratio()); c.z = S.t.elements.length;
      if ((c.type === 'image' || c.type === 'signature') && c.attachment && !c.url) c.attachment = 0;
      S.t.elements.push(c); ids.push(c.id);
    });
    if (!ids.length) return;
    normZ(); S.sel = ids; drawPaper(); commit(); drawProps(); drawLeft();
  }
  function duplicateSel() { if (copySel()) paste(2); }
  function nudge(dx, dy) {
    var els = movable(); if (!els.length) return;
    els.forEach(function (e) { e.x = r2(e.x + dx); e.y = r2(e.y + dy); if (E.nodes[e.id]) R.place(E.nodes[e.id], e); });
    drawOverlay(); commitSoon(); drawPropsSoon();
  }
  var propsTimer;
  function drawPropsSoon() { clearTimeout(propsTimer); propsTimer = setTimeout(drawProps, 300); }
  function alignSel(kind) {
    var els = movable(); if (!els.length) return;
    var pw = PW(), ph = PH(), ref = els.length > 1 ? groupBox(els) : { l: 0, r: pw, t: 0, b: ph, cx: pw / 2, cy: ph / 2 };
    els.forEach(function (e) {
      var b = pxBox(e), dx = 0, dy = 0;
      if (kind === 'left') dx = ref.l - b.l; if (kind === 'hcenter') dx = ref.cx - b.cx; if (kind === 'right') dx = ref.r - b.r;
      if (kind === 'top') dy = ref.t - b.t; if (kind === 'vcenter') dy = ref.cy - b.cy; if (kind === 'bottom') dy = ref.b - b.b;
      e.x = r2(e.x + dx / pw * 100); e.y = r2(e.y + dy / ph * 100);
    });
    drawPaper(); commit(); drawProps();
  }
  function distribute(axis) {
    var els = movable(); if (els.length < 3) return;
    var pw = PW(), ph = PH(), bs = els.map(function (e) { return { e: e, b: pxBox(e) }; });
    var h1 = axis === 'h';
    bs.sort(function (a, b) { return h1 ? a.b.cx - b.b.cx : a.b.cy - b.b.cy; });
    var first = bs[0].b, last = bs[bs.length - 1].b, span = h1 ? last.r - first.l : last.b - first.t;
    var sum = bs.reduce(function (s, o) { return s + (h1 ? o.b.r - o.b.l : o.b.b - o.b.t); }, 0), gap = (span - sum) / (bs.length - 1), pos = h1 ? first.l : first.t;
    bs.forEach(function (o) {
      if (h1) { o.e.x = r2(o.e.x + (pos - o.b.l) / pw * 100); pos += o.b.r - o.b.l + gap; }
      else { o.e.y = r2(o.e.y + (pos - o.b.t) / ph * 100); pos += o.b.b - o.b.t + gap; }
    });
    drawPaper(); commit(); drawProps();
  }
  function order(step) {
    var els = selected(); if (!els.length) return;
    var arr = S.t.elements;
    var ids = els.map(function (e) { return e.id; });
    if (step === Infinity || step === -Infinity) {
      var rest = arr.filter(function (e) { return ids.indexOf(e.id) < 0; });
      S.t.elements = step > 0 ? rest.concat(els) : els.concat(rest);
    } else {
      var idx = arr.map(function (e, i) { return ids.indexOf(e.id) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
      if (step > 0) idx.reverse();
      idx.forEach(function (i) { var j = i + step; if (j < 0 || j >= arr.length || ids.indexOf(arr[j].id) >= 0) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; });
    }
    S.t.elements.forEach(function (e, i) { e.z = i; });
    drawPaper(); commit(); drawLeft(); drawProps();
  }

  function isTyping(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function onKey(e) {
    if (S.view !== 'editor' || S.modal) return;
    var mod = e.ctrlKey || e.metaKey, k = e.key, typing = isTyping(e.target);
    if (mod && (k === 's' || k === 'S')) { e.preventDefault(); save(); return; }
    if (typing) return;
    if (!E.root.contains(e.target) && e.target !== document.body) return;
    var low = k.length === 1 ? k.toLowerCase() : k;
    if (mod && low === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && low === 'y') { e.preventDefault(); redo(); return; }
    if (mod && low === 'c') { if (copySel()) { e.preventDefault(); toast(__('Copied.', 'yalla-cert')); } return; }
    if (mod && low === 'x') { if (copySel()) { e.preventDefault(); removeSel(); } return; }
    if (mod && low === 'v') { e.preventDefault(); paste(2); return; }
    if (mod && low === 'd') { e.preventDefault(); duplicateSel(); return; }
    if (mod && low === 'a') { e.preventDefault(); select(S.t.elements.filter(function (x) { return !x.hidden; }).map(function (x) { return x.id; })); return; }
    if (mod && k === '0') { e.preventDefault(); fitZoom(); return; }
    if (!mod && (k === '+' || k === '=')) { e.preventDefault(); setZoom(S.zoom * 1.2); return; }
    if (!mod && k === '-') { e.preventDefault(); setZoom(S.zoom / 1.2); return; }
    if (k === 'Escape') { if (S.sel.length) { e.preventDefault(); select([]); } return; }
    if (k === 'Delete' || k === 'Backspace') { if (S.sel.length) { e.preventDefault(); removeSel(); } return; }
    if (k === 'Enter' && S.sel.length === 1) { var one = selected()[0]; if (one.type === 'text' && !one.locked) { e.preventDefault(); startInline(one); } return; }
    var st = e.shiftKey ? 1 : 0.1, arrows = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] };
    if (arrows[k] && S.sel.length) { e.preventDefault(); nudge(arrows[k][0], arrows[k][1]); }
  }

  /* ------------------------------------------------------------ media */
  function pickMedia(cb) {
    if (!window.wp || !window.wp.media) { toast(__('The media library is not available here.', 'yalla-cert'), 'bad'); return; }
    var f = window.wp.media({ title: __('Choose an image', 'yalla-cert'), library: { type: 'image' }, multiple: false, button: { text: __('Use this image', 'yalla-cert') } });
    f.on('select', function () {
      var a = f.state().get('selection').first().toJSON();
      if (!a || a.type !== 'image') { toast(__('Please choose an image.', 'yalla-cert'), 'bad'); return; }
      cb({ id: a.id, url: (a.sizes && a.sizes.large ? a.sizes.large.url : a.url), w: a.width, h: a.height });
    });
    f.open();
  }

  /* ------------------------------------------------------------ left panel */
  function drawLeft() {
    if (!E.left) return;
    var keep = E.left.querySelector('.ycd-panel-b'), top = keep ? keep.scrollTop : 0;
    E.left.textContent = '';
    var tabs = h('div', { cls: 'ycd-tabs', role: 'tablist' }, [['add', __('Add', 'yalla-cert'), 'add'], ['layers', __('Layers', 'yalla-cert'), 'layers']].map(function (t) {
      return h('button', { type: 'button', role: 'tab', id: 'ycd-tab-' + t[0], 'aria-selected': S.tab === t[0] ? 'true' : 'false', cls: S.tab === t[0] ? 'is-on' : '', onclick: function () { S.tab = t[0]; drawLeft(); } }, [ic(t[2]), h('span', { text: t[1] }), t[0] === 'layers' ? h('span', { cls: 'ycd-count', text: String(S.t.elements.length) }) : null]);
    }));
    var body = h('div', { cls: 'ycd-panel-b', role: 'tabpanel', 'aria-labelledby': 'ycd-tab-' + S.tab });
    E.left.appendChild(tabs); E.left.appendChild(body);
    if (S.tab === 'layers') drawLayers(body); else drawAdd(body);
    body.scrollTop = top;
  }

  function group(title, kids, cls) { return h('section', { cls: 'ycd-pg' + (cls ? ' ' + cls : '') }, [title ? h('h3', { text: title }) : null].concat(kids)); }
  function tile(icon, label, fn, extra) {
    var a = { type: 'button', cls: 'ycd-tile', onclick: fn };
    Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; });
    return h('button', a, [icon, h('span', { text: label })]);
  }

  function drawAdd(body) {
    var head = S.t.fonts.head || 'playfair', bodyF = S.t.fonts.body || 'inter';
    var presets = [
      [__('Title', 'yalla-cert'), { text: __('Certificate of Achievement', 'yalla-cert'), size: 4.2, weight: 700, font: head, w: 70, h: 11 }, 'is-title'],
      [__('Name', 'yalla-cert'), { text: '{student_name}', size: 5, weight: 700, font: head, w: 70, h: 13 }, 'is-name'],
      [__('Body text', 'yalla-cert'), { text: __('has successfully completed the course', 'yalla-cert'), size: 1.6, font: bodyF, w: 60, h: 7, color: '#374151' }, 'is-body'],
      [__('Small text', 'yalla-cert'), { text: '{code}', size: 1, font: bodyF, w: 30, h: 4, color: '#6B7280' }, 'is-small']
    ];
    body.appendChild(group(__('Text', 'yalla-cert'), [h('div', { cls: 'ycd-presets' }, presets.map(function (p) {
      return h('button', { type: 'button', cls: 'ycd-preset ' + p[2], 'data-add': 'text', onclick: function () { addEl('text', p[1]); } }, [h('span', { text: p[0], style: 'font-family:' + R.family(p[1].font) })]);
    }))]));
    var vars = h('div', { cls: 'ycd-vars-add' }, (B.vars || []).map(function (v) {
      return h('button', { type: 'button', cls: 'ycd-chip is-var', dir: 'ltr', text: '{' + v + '}', title: varLabel(v), onclick: function () { addEl('text', { text: '{' + v + '}', size: 1.6, w: 40, h: 6, font: bodyF }); } });
    }));
    body.appendChild(group(__('Certificate data', 'yalla-cert'), [h('p', { cls: 'ycd-help', text: __('Each field is filled in for every student when the certificate is issued.', 'yalla-cert') }), vars]));
    body.appendChild(group(__('Pictures and marks', 'yalla-cert'), [h('div', { cls: 'ycd-tiles' }, [
      tile(ic('add_photo_alternate'), __('Image', 'yalla-cert'), function () { pickMedia(function (a) { var w = 24, hh = a.w && a.h ? r2(w * ratio() * a.h / a.w) : 24; addEl('image', { attachment: a.id, url: a.url, w: w, h: hh }); }); }, { 'data-add': 'image', disabled: !B.media || null }),
      tile(ic('branding_watermark'), __('Logo', 'yalla-cert'), function () { addEl('logo', { w: 14, h: 14 }); }, { 'data-add': 'logo' }),
      tile(ic('signature'), __('Signature', 'yalla-cert'), function () { addEl('signature', { w: 24, h: 15, role: __('Instructor', 'yalla-cert') }); }, { 'data-add': 'signature' }),
      tile(ic('qr_code_2'), __('QR code', 'yalla-cert'), function () { addEl('qr', { w: 10, sq: true }); }, { 'data-add': 'qr' }),
      tile(ic('verified'), __('Seal', 'yalla-cert'), function () { addEl('seal', { w: 13, sq: true }); }, { 'data-add': 'seal' })
    ])]));
    body.appendChild(group(__('Shapes', 'yalla-cert'), [h('div', { cls: 'ycd-tiles' }, [
      tile(ic('horizontal_rule'), __('Line', 'yalla-cert'), function () { addEl('line', { w: 40, h: 2 }); }, { 'data-add': 'line' }),
      tile(ic('crop_square'), __('Rectangle', 'yalla-cert'), function () { addEl('rect', { w: 30, h: 20 }); }, { 'data-add': 'rect' }),
      tile(ic('rounded_corner'), __('Rounded', 'yalla-cert'), function () { addEl('rect', { w: 30, h: 20, radius: 1.5 }); }, { 'data-add': 'rounded' }),
      tile(ic('circle'), __('Ellipse', 'yalla-cert'), function () { addEl('ellipse', { w: 14, sq: true }); }, { 'data-add': 'ellipse' }),
      tile(ic('check_box_outline_blank'), __('Filled box', 'yalla-cert'), function () { addEl('rect', { w: 30, h: 20, fill: (B.brand && B.brand.primary) || '#1E3A8A', stroke: '', stroke_w: 0 }); }, { 'data-add': 'box' })
    ])]));
    body.appendChild(group(__('Icons', 'yalla-cert'), [iconPicker(null, function (name) { addEl('icon', { name: name, w: 8, sq: true, color: (B.brand && B.brand.primary) || '#141414' }); })]));
  }

  function iconPicker(current, pick) {
    var wrap = h('div', { cls: 'ycd-icons' });
    var q = h('input', { type: 'search', cls: 'ycd-in', placeholder: __('Search icons', 'yalla-cert'), 'aria-label': __('Search icons', 'yalla-cert'), value: S.iconQuery });
    var grid = h('div', { cls: 'ycd-icon-grid', role: 'listbox', 'aria-label': __('Icons', 'yalla-cert') });
    var more = h('p', { cls: 'ycd-help' });
    function fill() {
      var term = q.value.trim().toLowerCase().replace(/\s+/g, '_'), set = icons(), list = iconNames().filter(function (n) {
        if (!term) return true;
        var tg = set[n] && typeof set[n] === 'object' ? (set[n].tags || set[n].t || '') : '';
        var meta = (Array.isArray(tg) ? tg.join(' ') : String(tg)).toLowerCase();
        return n.indexOf(term) >= 0 || meta.indexOf(term.replace(/_/g, ' ')) >= 0;
      });
      grid.textContent = '';
      list.slice(0, 120).forEach(function (n) {
        var e = { name: n, color: 'currentColor', fill: 0 };
        var b = h('button', { type: 'button', role: 'option', cls: 'ycd-icon-b' + (n === current ? ' is-on' : ''), 'aria-selected': n === current ? 'true' : 'false', title: n.replace(/_/g, ' '), 'aria-label': n.replace(/_/g, ' '), 'data-icon': n, onclick: function () { pick(n); } });
        b.appendChild(iconPreview(e, set));
        grid.appendChild(b);
      });
      more.textContent = !list.length ? __('No icons match.', 'yalla-cert') : (list.length > 120 ? sprintf(__('%d icons, type to narrow the list.', 'yalla-cert'), list.length) : '');
      if (!S.icons && !B.icons) more.textContent = __('The full icon set is not installed; a few basic icons are offered.', 'yalla-cert');
    }
    q.addEventListener('input', function () { S.iconQuery = q.value; fill(); });
    wrap.appendChild(q); wrap.appendChild(grid); wrap.appendChild(more);
    fill();
    return wrap;
  }
  function iconPreview(e, set) {
    var d = set[e.name], vb = '0 -960 960 960', path = '';
    if (d && typeof d === 'object') { vb = d.vb || vb; path = d.d; } else path = d || '';
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ycd-ic');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path); s.appendChild(p);
    return s;
  }
  function varLabel(v) {
    return {
      student_name: __('Student name', 'yalla-cert'), course_title: __('Course title', 'yalla-cert'), exam_title: __('Exam title', 'yalla-cert'),
      title: __('Course or exam title', 'yalla-cert'), date: __('Issue date', 'yalla-cert'), grade: __('Grade', 'yalla-cert'), score: __('Score', 'yalla-cert'),
      code: __('Certificate ID', 'yalla-cert'), instructor: __('Instructor', 'yalla-cert'), signature: __('Signer name', 'yalla-cert'),
      site_name: __('Site name', 'yalla-cert'), verify_url: __('Verification link', 'yalla-cert'), issue_date_long: __('Issue date, long', 'yalla-cert')
    }[v] || v;
  }

  function drawLayers(body) {
    var list = h('ol', { cls: 'ycd-layers', 'aria-label': __('Layers, top first', 'yalla-cert') });
    var els = S.t.elements.slice().reverse();
    var dragId = null;
    els.forEach(function (e) {
      var on = S.sel.indexOf(e.id) >= 0;
      var label = h('span', { cls: 'ycd-ly-n', text: layerName(e), dir: 'auto' });
      var li = h('li', { cls: 'ycd-ly' + (on ? ' is-on' : '') + (e.hidden ? ' is-hidden' : ''), draggable: 'true', 'data-id': e.id, tabindex: '0', 'aria-selected': on ? 'true' : 'false',
        onclick: function (ev) { if (ev.target.closest('button,input')) return; var isOn = S.sel.indexOf(e.id) >= 0; select(ev.shiftKey ? (isOn ? S.sel.filter(function (x) { return x !== e.id; }) : S.sel.concat([e.id])) : [e.id]); },
        onkeydown: function (ev) { if (ev.key === 'Enter' && ev.target === li) select([e.id]); }
      }, [
        h('span', { cls: 'ycd-ly-g', 'aria-hidden': 'true' }, [ic('drag_indicator')]),
        ic(TYPE_ICON[e.type] || 'category', 'ycd-ly-t'),
        label,
        ibtn(e.hidden ? 'visibility_off' : 'visibility', e.hidden ? __('Show', 'yalla-cert') : __('Hide', 'yalla-cert'), function () { e.hidden = !e.hidden; if (e.hidden) S.sel = S.sel.filter(function (x) { return x !== e.id; }); drawPaper(); commit(); drawLeft(); drawProps(); }, 'is-sm' + (e.hidden ? ' is-on' : ''), { 'data-act': 'hide' }),
        ibtn(e.locked ? 'lock' : 'lock_open', e.locked ? __('Unlock', 'yalla-cert') : __('Lock', 'yalla-cert'), function () { e.locked = !e.locked; drawPaper(); commit(); drawLeft(); drawProps(); }, 'is-sm' + (e.locked ? ' is-on' : ''), { 'data-act': 'lock' })
      ]);
      label.addEventListener('dblclick', function () {
        var inp = h('input', { cls: 'ycd-in ycd-ly-in', value: e.label || layerName(e), maxlength: '60', 'aria-label': __('Layer name', 'yalla-cert') });
        function done(ok) { if (ok) { e.label = inp.value.trim().slice(0, 60); commit(); } drawLeft(); }
        inp.addEventListener('keydown', function (k) { if (k.key === 'Enter') done(true); if (k.key === 'Escape') { k.stopPropagation(); done(false); } });
        inp.addEventListener('blur', function () { if (inp.isConnected) done(true); });
        label.replaceWith(inp); inp.focus(); inp.select();
      });
      li.addEventListener('dragstart', function (ev) { dragId = e.id; li.classList.add('is-drag'); try { ev.dataTransfer.setData('text/plain', e.id); ev.dataTransfer.effectAllowed = 'move'; } catch (x) { /* old browsers */ } });
      li.addEventListener('dragend', function () { li.classList.remove('is-drag'); list.querySelectorAll('.is-over-a,.is-over-b').forEach(function (n) { n.classList.remove('is-over-a', 'is-over-b'); }); });
      li.addEventListener('dragover', function (ev) {
        if (!dragId || dragId === e.id) return;
        ev.preventDefault();
        var r = li.getBoundingClientRect(), above = ev.clientY < r.top + r.height / 2;
        li.classList.toggle('is-over-a', above); li.classList.toggle('is-over-b', !above);
      });
      li.addEventListener('dragleave', function () { li.classList.remove('is-over-a', 'is-over-b'); });
      li.addEventListener('drop', function (ev) {
        ev.preventDefault();
        var src = dragId || (ev.dataTransfer && ev.dataTransfer.getData('text/plain'));
        dragId = null;
        if (!src || src === e.id) return;
        var r = li.getBoundingClientRect(), above = ev.clientY < r.top + r.height / 2;
        var moving = byId(src); if (!moving) return;
        var arr = S.t.elements.filter(function (x) { return x.id !== src; });
        var at = arr.indexOf(e);
        // The list shows the top layer first: "above" in the list = later in the drawing order.
        arr.splice(above ? at + 1 : at, 0, moving);
        S.t.elements = arr; S.t.elements.forEach(function (x, i) { x.z = i; });
        drawPaper(); commit(); drawLeft();
      });
      list.appendChild(li);
    });
    body.appendChild(h('p', { cls: 'ycd-help', text: __('Drag to change the order. Double-click a name to rename it.', 'yalla-cert') }));
    body.appendChild(list);
    if (!els.length) body.appendChild(h('p', { cls: 'ycd-help', text: __('Nothing on the certificate yet.', 'yalla-cert') }));
  }

  /* ------------------------------------------------------------ fields */
  function row(label, ctl, cls) { return h('div', { cls: 'ycd-row' + (cls ? ' ' + cls : '') }, [h('span', { cls: 'ycd-lbl', text: label }), ctl]); }
  // Names of the ready designs' tags (unknown tags show as written).
  function tagLabel(g) {
    var names = {
      landscape: __('Landscape', 'yalla-cert'), portrait: __('Portrait', 'yalla-cert'), classic: __('Classic', 'yalla-cert'),
      modern: __('Modern', 'yalla-cert'), serif: __('Serif', 'yalla-cert'), sans: __('Sans serif', 'yalla-cert'),
      dark: __('Dark', 'yalla-cert'), light: __('Light', 'yalla-cert'), minimal: __('Minimal', 'yalla-cert'),
      elegant: __('Elegant', 'yalla-cert'), seal: __('Seal', 'yalla-cert'), gold: __('Gold', 'yalla-cert'),
      exam: __('Exam', 'yalla-cert'), arabic: __('Arabic', 'yalla-cert'), navy: __('Navy', 'yalla-cert'),
      clean: __('Clean', 'yalla-cert'), brand: __('Brand colours', 'yalla-cert'), award: __('Award', 'yalla-cert'),
      score: __('Score', 'yalla-cert'), grade: __('Grade', 'yalla-cert'), icon: __('Icon', 'yalla-cert'),
      academy: __('Academy', 'yalla-cert'), achievement: __('Achievement', 'yalla-cert'), participation: __('Participation', 'yalla-cert')
    };
    return names[g] || g.replace(/-/g, ' ');
  }

  function segment(opts, get, set, label, cls) {
    var w = h('div', { cls: 'ycd-seg' + (cls ? ' ' + cls : ''), role: 'group', 'aria-label': label });
    opts.forEach(function (o) {
      var iconOnly = o[1] && typeof o[1] === 'object';
      var b = h('button', { type: 'button', 'data-v': String(o[0]), 'aria-label': iconOnly ? o[2] : null, title: iconOnly ? o[2] : null, onclick: function () { set(o[0]); w.sync(); } }, [iconOnly ? o[1] : h('span', { text: o[1] })]);
      w.appendChild(b);
    });
    w.sync = function () { var v = String(get()); w.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); }); };
    w.sync();
    return w;
  }
  /* Slider + number. get/set work in the shown unit; conv optional {to, from}. */
  function slider(label, get, set, min, max, step, unit, cls) {
    var dec = String(step).indexOf('.') >= 0 ? String(step).split('.')[1].length : 0;
    var fmt = function (v) { return (+v).toFixed(dec); };
    var rg = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(get()), 'aria-label': label });
    var nb = h('input', { type: 'number', cls: 'ycd-in ycd-num', min: String(min), max: String(max), step: String(step), value: fmt(get()), 'aria-label': label });
    rg.addEventListener('input', function () { set(+rg.value); nb.value = fmt(rg.value); drawPaper(); });
    rg.addEventListener('change', function () { commit(); updateBar(); });
    nb.addEventListener('input', function () { var v = parseFloat(nb.value); if (!isFinite(v)) return; v = clamp(v, min, max); set(v); rg.value = String(v); drawPaper(); commitSoon(); });
    nb.addEventListener('change', function () { nb.value = fmt(get()); commit(); });
    return row(label, h('div', { cls: 'ycd-slide' }, [rg, h('label', { cls: 'ycd-num-w' }, [nb, unit ? h('span', { text: unit }) : null])]), cls);
  }
  function number(label, get, set, step, unit) {
    var nb = h('input', { type: 'number', cls: 'ycd-in ycd-num', step: String(step), value: (+get()).toFixed(1), 'aria-label': label });
    nb.addEventListener('input', function () { var v = parseFloat(nb.value); if (!isFinite(v)) return; set(v); drawPaper(); commitSoon(); });
    nb.addEventListener('change', function () { nb.value = (+get()).toFixed(1); commit(); });
    return h('label', { cls: 'ycd-xy' }, [h('span', { text: label }), nb, unit ? h('em', { text: unit }) : null]);
  }
  function toggle(label, get, set) {
    var b = h('button', { type: 'button', cls: 'ycd-switch', role: 'switch', 'aria-checked': get() ? 'true' : 'false', onclick: function () { set(!get()); b.setAttribute('aria-checked', get() ? 'true' : 'false'); drawPaper(); commit(); } }, [h('i', {})]);
    return row(label, b, 'is-inline');
  }
  function select2(label, opts, get, set, styleFn) {
    var s = h('select', { cls: 'ycd-in', 'aria-label': label, onchange: function () { set(s.value); drawPaper(); commit(); } }, opts.map(function (o) {
      return h('option', { value: String(o[0]), text: o[1], selected: String(o[0]) === String(get()) || null, style: styleFn ? styleFn(o[0]) : null });
    }));
    return row(label, s);
  }
  function colorRow(label, get, set, allowNone) {
    var cur = get() || '';
    var pick = h('input', { type: 'color', cls: 'ycd-color', value: cur || '#FFFFFF', 'aria-label': label });
    var hex = h('input', { type: 'text', cls: 'ycd-in ycd-hex', value: cur || '', placeholder: allowNone ? __('None', 'yalla-cert') : '#000000', maxlength: '7', dir: 'ltr', 'aria-label': sprintf(__('%s, hex code', 'yalla-cert'), label) });
    function apply(v, final) {
      set(v); hex.value = v; if (v) pick.value = v; drawPaper(); swatches.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-c') || '') === v ? 'true' : 'false'); });
      if (final) commit(); else commitSoon();
    }
    pick.addEventListener('input', function () { apply(pick.value.toUpperCase(), false); });
    pick.addEventListener('change', function () { commit(); });
    hex.addEventListener('change', function () { var v = hex.value.trim(); if (v && v.charAt(0) !== '#') v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) apply(v.toUpperCase(), true); else if (!v && allowNone) apply('', true); else hex.value = get() || ''; });
    var brand = Object.keys(B.brand || {}).map(function (k) { return B.brand[k]; });
    var all = brand.concat(SWATCHES.filter(function (c) { return brand.indexOf(c) < 0; }));
    var swatches = h('div', { cls: 'ycd-sw', role: 'group', 'aria-label': sprintf(__('%s swatches', 'yalla-cert'), label) });
    if (allowNone) swatches.appendChild(h('button', { type: 'button', cls: 'ycd-sw-b is-none', 'data-c': '', 'aria-pressed': cur === '' ? 'true' : 'false', title: __('None', 'yalla-cert'), 'aria-label': __('None', 'yalla-cert'), onclick: function () { apply('', true); } }));
    all.forEach(function (c, i) {
      swatches.appendChild(h('button', { type: 'button', cls: 'ycd-sw-b' + (i < brand.length ? ' is-brand' : ''), 'data-c': c, 'aria-pressed': c === cur ? 'true' : 'false', title: (i < brand.length ? __('Brand', 'yalla-cert') + ' ' : '') + c, 'aria-label': c, style: 'background:' + c, onclick: function () { apply(c, true); } }));
    });
    return h('div', { cls: 'ycd-row ycd-colors' }, [h('span', { cls: 'ycd-lbl', text: label }), h('div', { cls: 'ycd-color-w' }, [pick, hex]), swatches]);
  }
  function fontRow(label, get, set) {
    return select2(label, (B.fonts || []).map(function (f) { return [f.key, f.name]; }), get, set, function (k) { return 'font-family:' + R.family(k); });
  }
  function varChips(target) {
    return h('div', { cls: 'ycd-vars', role: 'group', 'aria-label': __('Insert a data field', 'yalla-cert') }, (B.vars || []).map(function (v) {
      return h('button', { type: 'button', cls: 'ycd-chip is-var', dir: 'ltr', title: varLabel(v), text: '{' + v + '}',
        onmousedown: function (ev) { ev.preventDefault(); },
        onclick: function () { insertVar('{' + v + '}', target()); } });
    }));
  }
  /* Puts a variable at the caret: the canvas text being edited, else the given field. */
  function insertVar(tok, field) {
    if (S.editing && E.inline) {
      var sel = window.getSelection();
      if (sel.rangeCount && E.inline.contains(sel.anchorNode)) {
        var rg = sel.getRangeAt(0); rg.deleteContents();
        var tn = document.createTextNode(tok); rg.insertNode(tn);
        rg.setStartAfter(tn); rg.collapse(true); sel.removeAllRanges(); sel.addRange(rg);
      } else E.inline.appendChild(document.createTextNode(tok));
      E.inline.dispatchEvent(new Event('input'));
      return;
    }
    if (!field) return;
    var a = typeof field.selectionStart === 'number' ? field.selectionStart : field.value.length, b = typeof field.selectionEnd === 'number' ? field.selectionEnd : a;
    field.setRangeText(tok, a, b, 'end');
    field.dispatchEvent(new Event('input'));
    field.focus();
  }
  function textArea(label, key, e, rows) {
    var ta = h('textarea', { cls: 'ycd-in ycd-ta', rows: String(rows || 3), 'data-k': key, dir: 'auto', 'aria-label': label, maxlength: '2000' });
    ta.value = e[key] || '';
    ta.addEventListener('input', function () { e[key] = ta.value; drawPaper(); commitSoon(); });
    ta.addEventListener('change', commit);
    return ta;
  }
  function textInput(label, key, e) {
    var inp = h('input', { type: 'text', cls: 'ycd-in', 'data-k': key, dir: 'auto', 'aria-label': label, maxlength: '120', value: e[key] || '' });
    inp.addEventListener('input', function () { e[key] = inp.value; drawPaper(); commitSoon(); });
    inp.addEventListener('change', commit);
    return inp;
  }

  /* ------------------------------------------------------------ right panel */
  function drawProps() {
    if (!E.right || !S.t) return;
    var scroller = E.right.querySelector('.ycd-panel-b'), top = scroller ? scroller.scrollTop : 0, sameSel = E.right.getAttribute('data-sel') === S.sel.join(',');
    E.right.textContent = '';
    E.right.setAttribute('data-sel', S.sel.join(','));
    var els = selected(), body = h('div', { cls: 'ycd-panel-b' });
    if (!els.length) drawPage(body);
    else if (els.length > 1) drawMulti(body, els);
    else drawElement(body, els[0]);
    E.right.appendChild(body);
    if (sameSel) body.scrollTop = top;
  }

  function panelHead(icon, title, sub, actions) {
    return h('div', { cls: 'ycd-ph' }, [h('span', { cls: 'ycd-ph-i' }, [ic(icon)]), h('div', { cls: 'ycd-ph-t' }, [h('b', { text: title, dir: 'auto' }), sub ? h('span', { text: sub }) : null]), h('div', { cls: 'ycd-ph-a' }, actions || [])]);
  }

  function drawPage(body) {
    var t = S.t, bg = t.bg, fr = t.frame;
    body.appendChild(panelHead('description', __('Certificate', 'yalla-cert'), sizeLabel(t) + ' · ' + mm()[0] + ' × ' + mm()[1] + ' mm'));
    body.appendChild(group(__('Paper', 'yalla-cert'), [
      row(__('Size', 'yalla-cert'), segment([['a4', 'A4'], ['letter', __('Letter', 'yalla-cert')]], function () { return t.size; }, function (v) { t.size = v; changed(true); })),
      row(__('Orientation', 'yalla-cert'), segment([['landscape', __('Landscape', 'yalla-cert')], ['portrait', __('Portrait', 'yalla-cert')]], function () { return t.orient; }, function (v) { t.orient = v; changed(true); fitZoom(); }))
    ]));
    var bgImg = bg.image || bg.asset;
    body.appendChild(group(__('Background', 'yalla-cert'), [
      colorRow(__('Colour', 'yalla-cert'), function () { return bg.color; }, function (v) { bg.color = v || '#FFFFFF'; }),
      row(__('Picture', 'yalla-cert'), h('div', { cls: 'ycd-pic-row' }, [
        bgImg && bg.image_url ? h('span', { cls: 'ycd-pic-th', style: 'background-image:url("' + String(bg.image_url).replace(/["\\]/g, '') + '")' }) : null,
        btn('add_photo_alternate', bgImg ? __('Replace', 'yalla-cert') : __('Choose', 'yalla-cert'), function () { pickMedia(function (a) { bg.image = a.id; bg.asset = ''; bg.image_url = a.url; changed(true); }); }, 'is-sm', { disabled: !B.media || null, 'data-act': 'bg-image' }),
        bgImg ? btn(null, __('Remove', 'yalla-cert'), function () { bg.image = 0; bg.asset = ''; bg.image_url = ''; changed(true); }, 'is-sm is-ghost') : null
      ])),
      bgImg ? row(__('Fit', 'yalla-cert'), segment([['cover', __('Fill', 'yalla-cert')], ['contain', __('Fit', 'yalla-cert')]], function () { return bg.image_fit || 'cover'; }, function (v) { bg.image_fit = v; changed(true); })) : null,
      row(__('Pattern', 'yalla-cert'), segment([['none', __('None', 'yalla-cert')], ['dots', __('Dots', 'yalla-cert')], ['lines', __('Lines', 'yalla-cert')], ['grid', __('Grid', 'yalla-cert')], ['guilloche', __('Guilloche', 'yalla-cert')], ['waves', __('Waves', 'yalla-cert')]], function () { return bg.pattern || 'none'; }, function (v) { bg.pattern = v; if (v !== 'none' && !(+bg.pattern_opacity)) bg.pattern_opacity = 8; changed(true); }, __('Pattern', 'yalla-cert'), 'is-wrap')),
      bg.pattern && bg.pattern !== 'none' ? colorRow(__('Pattern colour', 'yalla-cert'), function () { return bg.pattern_color || '#141414'; }, function (v) { bg.pattern_color = v || '#141414'; }) : null,
      bg.pattern && bg.pattern !== 'none' ? slider(__('Pattern strength', 'yalla-cert'), function () { return +bg.pattern_opacity || 0; }, function (v) { bg.pattern_opacity = Math.round(v); }, 0, 100, 1, '%') : null
    ], null)).setAttribute('data-sec', 'bg');
    body.appendChild(group(__('Frame', 'yalla-cert'), [
      row(__('Style', 'yalla-cert'), segment([['none', __('None', 'yalla-cert')], ['thin', __('Thin', 'yalla-cert')], ['double', __('Double', 'yalla-cert')], ['corners', __('Corners', 'yalla-cert')], ['ornate', __('Ornate', 'yalla-cert')], ['inset', __('Inset', 'yalla-cert')]], function () { return fr.style || 'none'; }, function (v) { fr.style = v; if (v !== 'none' && !(+fr.width)) fr.width = 2; changed(true); }, __('Frame style', 'yalla-cert'), 'is-wrap')),
      fr.style && fr.style !== 'none' ? colorRow(__('Frame colour', 'yalla-cert'), function () { return fr.color || '#141414'; }, function (v) { fr.color = v || '#141414'; }) : null,
      fr.style && fr.style !== 'none' ? slider(__('Thickness', 'yalla-cert'), function () { return +fr.width || 0; }, function (v) { fr.width = v; }, 0, 40, 0.5, '‰') : null,
      fr.style && fr.style !== 'none' ? slider(__('Distance from edge', 'yalla-cert'), function () { return +fr.inset || 0; }, function (v) { fr.inset = v; }, 0, 20, 0.25, '%') : null
    ]));
    body.appendChild(group(__('Fonts', 'yalla-cert'), [
      fontRow(__('Headings', 'yalla-cert'), function () { return t.fonts.head; }, function (v) { swapFont('head', v); }),
      fontRow(__('Body text', 'yalla-cert'), function () { return t.fonts.body; }, function (v) { swapFont('body', v); }),
      h('p', { cls: 'ycd-help', text: __('Changing a font here also changes the texts that use the previous one.', 'yalla-cert') })
    ]));
    if (t.id) {
      body.appendChild(group(__('Use it', 'yalla-cert'), [
        h('p', { cls: 'ycd-help', text: __('Pick this template in a course or exam’s certificate settings, or make it the site default.', 'yalla-cert') }),
        h('code', { cls: 'ycd-ref', dir: 'ltr', text: 'custom-' + t.id })
      ]));
    }
  }
  function swapFont(slot, v) {
    var old = S.t.fonts[slot];
    S.t.fonts[slot] = v;
    S.t.elements.forEach(function (e) { if (e.font === old && (e.type === 'text' || e.type === 'signature' || e.type === 'seal')) { if (slot === 'head' ? (+e.weight || 400) >= 600 || e.type === 'seal' : (+e.weight || 400) < 600 || S.t.fonts.head === S.t.fonts.body) e.font = v; } });
    if (old === S.t.fonts[slot === 'head' ? 'body' : 'head']) { /* both slots shared the font: texts were split by weight above */ }
    drawPaper(); commit(); drawProps();
  }

  function arrangeGroup(n) {
    var a = [
      ibtn('align_horizontal_left', __('Align left', 'yalla-cert'), function () { alignSel('left'); }, 'is-sm', { 'data-align': 'left' }),
      ibtn('align_horizontal_center', __('Align centre', 'yalla-cert'), function () { alignSel('hcenter'); }, 'is-sm', { 'data-align': 'hcenter' }),
      ibtn('align_horizontal_right', __('Align right', 'yalla-cert'), function () { alignSel('right'); }, 'is-sm', { 'data-align': 'right' }),
      ibtn('align_vertical_top', __('Align top', 'yalla-cert'), function () { alignSel('top'); }, 'is-sm', { 'data-align': 'top' }),
      ibtn('align_vertical_center', __('Align middle', 'yalla-cert'), function () { alignSel('vcenter'); }, 'is-sm', { 'data-align': 'vcenter' }),
      ibtn('align_vertical_bottom', __('Align bottom', 'yalla-cert'), function () { alignSel('bottom'); }, 'is-sm', { 'data-align': 'bottom' })
    ];
    var kids = [h('div', { cls: 'ycd-iconrow' }, a)];
    if (n >= 3) kids.push(h('div', { cls: 'ycd-iconrow' }, [
      btn('horizontal_distribute', __('Space across', 'yalla-cert'), function () { distribute('h'); }, 'is-sm', { 'data-act': 'dist-h' }),
      btn('vertical_distribute', __('Space down', 'yalla-cert'), function () { distribute('v'); }, 'is-sm', { 'data-act': 'dist-v' })
    ]));
    kids.push(h('div', { cls: 'ycd-iconrow' }, [
      ibtn('flip_to_front', __('Bring to front', 'yalla-cert'), function () { order(Infinity); }, 'is-sm'),
      ibtn('arrow_forward', __('Bring forward', 'yalla-cert'), function () { order(1); }, 'is-sm ycd-rot-up'),
      ibtn('arrow_back', __('Send backward', 'yalla-cert'), function () { order(-1); }, 'is-sm ycd-rot-up'),
      ibtn('flip_to_back', __('Send to back', 'yalla-cert'), function () { order(-Infinity); }, 'is-sm')
    ]));
    kids.push(h('p', { cls: 'ycd-help', text: n > 1 ? __('Aligns to the selection.', 'yalla-cert') : __('Aligns to the page.', 'yalla-cert') }));
    return group(__('Arrange', 'yalla-cert'), kids);
  }

  function drawMulti(body, els) {
    body.appendChild(panelHead('select_all', sprintf(__('%d selected', 'yalla-cert'), els.length), null, [
      ibtn('content_copy', __('Duplicate', 'yalla-cert'), duplicateSel, 'is-sm'),
      ibtn('delete', __('Delete', 'yalla-cert'), removeSel, 'is-sm is-danger')
    ]));
    body.appendChild(arrangeGroup(els.length));
    body.appendChild(group(__('Appearance', 'yalla-cert'), [
      slider(__('Opacity', 'yalla-cert'), function () { return els[0].opacity === undefined ? 100 : els[0].opacity; }, function (v) { els.forEach(function (e) { e.opacity = Math.round(v); }); }, 0, 100, 1, '%')
    ]));
  }

  function drawElement(body, e) {
    var W = mm()[0], H = mm()[1];
    body.appendChild(panelHead(TYPE_ICON[e.type] || 'category', layerName(e), typeName(e), [
      ibtn(e.locked ? 'lock' : 'lock_open', e.locked ? __('Unlock', 'yalla-cert') : __('Lock', 'yalla-cert'), function () { e.locked = !e.locked; drawPaper(); commit(); drawProps(); drawLeft(); }, 'is-sm' + (e.locked ? ' is-on' : ''), { 'data-act': 'lock' }),
      ibtn('content_copy', __('Duplicate', 'yalla-cert'), duplicateSel, 'is-sm', { 'data-act': 'dup-el' }),
      ibtn('delete', __('Delete', 'yalla-cert'), removeSel, 'is-sm is-danger', { 'data-act': 'del-el', disabled: e.locked || null })
    ]));
    if (e.locked) body.appendChild(h('p', { cls: 'ycd-note', text: __('This item is locked. Unlock it to move or change it.', 'yalla-cert') }));
    body.appendChild(arrangeGroup(1));
    body.appendChild(group(__('Position and size', 'yalla-cert'), [
      h('div', { cls: 'ycd-xy-g' }, [
        number('X', function () { return e.x / 100 * W; }, function (v) { e.x = r2(v / W * 100); }, 0.5, 'mm'),
        number('Y', function () { return e.y / 100 * H; }, function (v) { e.y = r2(v / H * 100); }, 0.5, 'mm'),
        number(__('W', 'yalla-cert'), function () { return e.w / 100 * W; }, function (v) { e.w = r2(Math.max(0.2, v / W * 100)); }, 0.5, 'mm'),
        number(__('H', 'yalla-cert'), function () { return e.h / 100 * H; }, function (v) { e.h = r2(Math.max(0.1, v / H * 100)); }, 0.5, 'mm')
      ]),
      slider(__('Rotation', 'yalla-cert'), function () { return e.rot || 0; }, function (v) { e.rot = v; }, -180, 180, 1, '°'),
      slider(__('Opacity', 'yalla-cert'), function () { return e.opacity === undefined ? 100 : e.opacity; }, function (v) { e.opacity = Math.round(v); }, 0, 100, 1, '%')
    ]));
    var f = TYPE_FIELDS[e.type];
    if (f) f(body, e);
  }

  /* Text size is stored as percent of the canvas width; shown in points. */
  function ptOf(size) { return size / 100 * mm()[0] * 72 / 25.4; }
  function sizeOf(pt) { return pt * 25.4 / 72 / mm()[0] * 100; }

  var TYPE_FIELDS = {
    text: function (body, e) {
      var ta = textArea(__('Text', 'yalla-cert'), 'text', e, 3);
      body.appendChild(group(__('Text', 'yalla-cert'), [ta, h('p', { cls: 'ycd-help', text: __('Insert a field at the cursor:', 'yalla-cert') }), varChips(function () { return ta; })]));
      body.appendChild(group(__('Type', 'yalla-cert'), [
        fontRow(__('Font', 'yalla-cert'), function () { return e.font; }, function (v) { e.font = v; }),
        slider(__('Size', 'yalla-cert'), function () { return r2(ptOf(e.size)); }, function (v) { e.size = r2(clamp(sizeOf(v), 0.3, 20)); }, 4, 160, 0.5, 'pt'),
        select2(__('Weight', 'yalla-cert'), [[400, __('Regular', 'yalla-cert')], [500, __('Medium', 'yalla-cert')], [600, __('Semibold', 'yalla-cert')], [700, __('Bold', 'yalla-cert')], [800, __('Extra bold', 'yalla-cert')]], function () { return e.weight; }, function (v) { e.weight = +v; }),
        h('div', { cls: 'ycd-iconrow' }, [
          segment([['left', ic('format_align_left'), __('Align text left', 'yalla-cert')], ['center', ic('format_align_center'), __('Centre text', 'yalla-cert')], ['right', ic('format_align_right'), __('Align text right', 'yalla-cert')]], function () { return e.align; }, function (v) { e.align = v; drawPaper(); commit(); }, __('Text alignment', 'yalla-cert')),
          segment([['top', ic('vertical_align_top'), __('Top', 'yalla-cert')], ['middle', ic('vertical_align_center'), __('Middle', 'yalla-cert')], ['bottom', ic('vertical_align_bottom'), __('Bottom', 'yalla-cert')]], function () { return e.valign; }, function (v) { e.valign = v; drawPaper(); commit(); }, __('Vertical position', 'yalla-cert'))
        ]),
        h('div', { cls: 'ycd-iconrow' }, [
          segment([[1, ic('format_italic'), __('Italic', 'yalla-cert')]], function () { return e.italic ? 1 : 0; }, function () { e.italic = !e.italic; drawPaper(); commit(); }, __('Italic', 'yalla-cert')),
          segment([[1, ic('match_case'), __('Upper case', 'yalla-cert')]], function () { return e.upper ? 1 : 0; }, function () { e.upper = !e.upper; drawPaper(); commit(); }, __('Upper case', 'yalla-cert')),
          segment([['auto', __('Auto', 'yalla-cert')], ['rtl', __('RTL', 'yalla-cert')], ['ltr', __('LTR', 'yalla-cert')]], function () { return e.dir; }, function (v) { e.dir = v; drawPaper(); commit(); }, __('Text direction', 'yalla-cert'))
        ]),
        colorRow(__('Colour', 'yalla-cert'), function () { return e.color; }, function (v) { e.color = v || '#141414'; }),
        slider(__('Line height', 'yalla-cert'), function () { return (e.line || 120) / 100; }, function (v) { e.line = Math.round(v * 100); }, 0.7, 3, 0.05, '×'),
        slider(__('Letter spacing', 'yalla-cert'), function () { return e.spacing || 0; }, function (v) { e.spacing = Math.round(v); }, -100, 800, 5, '‰')
      ]));
    },
    image: function (body, e) {
      body.appendChild(group(__('Image', 'yalla-cert'), [
        h('div', { cls: 'ycd-pic-row' }, [
          btn('add_photo_alternate', e.attachment || e.asset ? __('Replace image', 'yalla-cert') : __('Choose image', 'yalla-cert'), function () { pickMedia(function (a) { e.attachment = a.id; e.asset = ''; e.url = a.url; changed(true); }); }, 'is-sm', { disabled: !B.media || null, 'data-act': 'pick-image' })
        ])
      ].concat(pictureFields(e))));
    },
    logo: function (body, e) {
      body.appendChild(group(__('Logo', 'yalla-cert'), [h('p', { cls: 'ycd-help', text: B.logo ? __('Shows the site logo from your design settings.', 'yalla-cert') : __('No site logo is set yet. Add one in your design settings.', 'yalla-cert') })].concat(pictureFields(e))));
    },
    icon: function (body, e) {
      body.appendChild(group(__('Icon', 'yalla-cert'), [
        colorRow(__('Colour', 'yalla-cert'), function () { return e.color; }, function (v) { e.color = v || '#141414'; }),
        toggle(__('Filled', 'yalla-cert'), function () { return !!+e.fill; }, function (v) { e.fill = v ? 1 : 0; }),
        iconPicker(e.name, function (n) { e.name = n; drawPaper(); commit(); drawProps(); })
      ]));
    },
    rect: function (body, e) { shapeFields(body, e, true); },
    ellipse: function (body, e) { shapeFields(body, e, false); },
    line: function (body, e) {
      body.appendChild(group(__('Line', 'yalla-cert'), [
        colorRow(__('Colour', 'yalla-cert'), function () { return e.color; }, function (v) { e.color = v || '#141414'; }),
        slider(__('Thickness', 'yalla-cert'), function () { return e.width; }, function (v) { e.width = v; }, 0.02, 2, 0.01, '%'),
        row(__('Style', 'yalla-cert'), segment([['solid', __('Solid', 'yalla-cert')], ['dashed', __('Dashed', 'yalla-cert')], ['dotted', __('Dotted', 'yalla-cert')]], function () { return e.style; }, function (v) { e.style = v; drawPaper(); commit(); }))
      ]));
    },
    qr: function (body, e) {
      body.appendChild(group(__('QR code', 'yalla-cert'), [
        h('p', { cls: 'ycd-help', text: __('Opens the certificate’s verification page. The real code is drawn when a certificate is issued.', 'yalla-cert') }),
        colorRow(__('Colour', 'yalla-cert'), function () { return e.color; }, function (v) { e.color = v || '#141414'; }),
        colorRow(__('Background', 'yalla-cert'), function () { return e.bg; }, function (v) { e.bg = v; }, true),
        toggle(__('Quiet zone', 'yalla-cert'), function () { return !!e.quiet; }, function (v) { e.quiet = v; })
      ]));
    },
    signature: function (body, e) {
      var nm = textInput(__('Name', 'yalla-cert'), 'name', e), rl = textInput(__('Role', 'yalla-cert'), 'role', e), last = nm;
      nm.addEventListener('focus', function () { last = nm; }); rl.addEventListener('focus', function () { last = rl; });
      body.appendChild(group(__('Signature', 'yalla-cert'), [
        h('div', { cls: 'ycd-pic-row' }, [
          btn('ink_pen', e.attachment ? __('Replace signature', 'yalla-cert') : __('Choose signature image', 'yalla-cert'), function () { pickMedia(function (a) { e.attachment = a.id; e.url = a.url; changed(true); }); }, 'is-sm', { disabled: !B.media || null, 'data-act': 'pick-sig' }),
          e.attachment ? btn(null, __('Remove', 'yalla-cert'), function () { e.attachment = 0; e.url = ''; changed(true); }, 'is-sm is-ghost') : null
        ]),
        row(__('Name', 'yalla-cert'), nm), row(__('Role', 'yalla-cert'), rl),
        varChips(function () { return last; }),
        fontRow(__('Font', 'yalla-cert'), function () { return e.font; }, function (v) { e.font = v; }),
        slider(__('Text size', 'yalla-cert'), function () { return r2(ptOf(e.size)); }, function (v) { e.size = r2(clamp(sizeOf(v), 0.3, 10)); }, 4, 60, 0.5, 'pt'),
        colorRow(__('Colour', 'yalla-cert'), function () { return e.color; }, function (v) { e.color = v || '#141414'; }),
        toggle(__('Line above the name', 'yalla-cert'), function () { return !!e.rule; }, function (v) { e.rule = v; }),
        row(__('Light ink on dark', 'yalla-cert'), segment([['auto', __('Auto', 'yalla-cert')], ['yes', __('Always', 'yalla-cert')], ['no', __('Never', 'yalla-cert')]], function () { return e.invert || 'auto'; }, function (v) { e.invert = v; drawPaper(); commit(); }))
      ]));
    },
    seal: function (body, e) {
      var styles = h('div', { cls: 'ycd-seals', role: 'group', 'aria-label': __('Seal style', 'yalla-cert') });
      [1, 2, 3, 4, 5, 6].forEach(function (n) {
        var g = R.seal({ style: n, color: e.color, text: '' }, null, R.family(e.font || 'inter'));
        styles.appendChild(h('button', { type: 'button', cls: 'ycd-seal-b', 'aria-pressed': +e.style === n ? 'true' : 'false', 'aria-label': sprintf(__('Style %d', 'yalla-cert'), n), onclick: function () { e.style = n; drawPaper(); commit(); drawProps(); } }, [g]));
      });
      var tx = textInput(__('Text', 'yalla-cert'), 'text', e);
      body.appendChild(group(__('Seal', 'yalla-cert'), [
        styles,
        colorRow(__('Colour', 'yalla-cert'), function () { return e.color; }, function (v) { e.color = v || '#B8862B'; }),
        row(__('Text around the seal', 'yalla-cert'), tx),
        varChips(function () { return tx; }),
        fontRow(__('Font', 'yalla-cert'), function () { return e.font; }, function (v) { e.font = v; })
      ]));
    }
  };
  function pictureFields(e) {
    return [
      row(__('Fit', 'yalla-cert'), segment([['contain', __('Fit', 'yalla-cert')], ['cover', __('Fill', 'yalla-cert')]], function () { return e.fit; }, function (v) { e.fit = v; drawPaper(); commit(); })),
      slider(__('Corner radius', 'yalla-cert'), function () { return e.radius || 0; }, function (v) { e.radius = v; }, 0, 20, 0.1, '%'),
      slider(__('Border', 'yalla-cert'), function () { return e.border_w || 0; }, function (v) { e.border_w = v; }, 0, 2, 0.02, '%'),
      +e.border_w ? colorRow(__('Border colour', 'yalla-cert'), function () { return e.border_c; }, function (v) { e.border_c = v || '#141414'; }) : null,
      toggle(__('Black and white', 'yalla-cert'), function () { return !!e.grayscale; }, function (v) { e.grayscale = v; })
    ];
  }
  function shapeFields(body, e, rect) {
    body.appendChild(group(rect ? __('Rectangle', 'yalla-cert') : __('Ellipse', 'yalla-cert'), [
      colorRow(__('Fill', 'yalla-cert'), function () { return e.fill; }, function (v) { e.fill = v; }, true),
      colorRow(__('Outline', 'yalla-cert'), function () { return e.stroke; }, function (v) { e.stroke = v; if (v && !(+e.stroke_w)) e.stroke_w = 0.2; }, true),
      slider(__('Outline width', 'yalla-cert'), function () { return e.stroke_w || 0; }, function (v) { e.stroke_w = v; }, 0, 3, 0.02, '%'),
      rect ? slider(__('Corner radius', 'yalla-cert'), function () { return e.radius || 0; }, function (v) { e.radius = v; }, 0, 20, 0.1, '%') : null
    ]));
  }

  /* ------------------------------------------------------------ start */
  gallery();
  loadIcons().then(function (j) { if (j && S.view === 'gallery') gallery(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (S.view === 'editor') drawOverlay(); });
})();
