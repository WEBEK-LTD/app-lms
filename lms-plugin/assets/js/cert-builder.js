/* Yalla LMS: certificate builder (Yalla Admin › Certificates › Builder).
 * Templates are JSON: positions and sizes in percent of the canvas, text sizes in percent of
 * its width (cqw), so the editor, the certificate page and its PDF draw the same thing.
 * Text from the template is only ever set with textContent. */
(function () {
  'use strict';
  var B = window.yallaCertBuilder, host = document.getElementById('yl-cert-builder');
  if (!B || !host) return;
  var __ = (window.wp && wp.i18n && wp.i18n.__) || function (s) { return s; };
  var SIZES = { a4: [210, 297], letter: [215.9, 279.4] };
  var VARS = ['student_name', 'course_title', 'date', 'grade', 'code', 'instructor', 'signature', 'site_name'];
  var S = { list: (B.templates || []).slice(), def: B.default || 0, t: null, sel: null, sample: true, dirty: false, busy: false };
  var uid = 0;

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'cls') e.className = attrs[k];
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  // Icons are the plugin's own SVG markup, handed over by the server.
  function ic(n) { var s = h('span', { cls: 'ycbx-ic', 'aria-hidden': 'true' }); s.innerHTML = (B.icons && B.icons[n]) || ''; return s; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function num(v, d) { v = parseFloat(v); return isFinite(v) ? Math.round(v * 100) / 100 : d; }
  function newId() { uid++; return ('e' + (Date.now() % 1e6).toString(36) + uid).slice(0, 16); }
  function wh(t) { var s = SIZES[t.size] || SIZES.a4; return t.orient === 'portrait' ? s : [s[1], s[0]]; }
  function fill(text) {
    if (!S.sample) return text;
    return String(text || '').replace(/\{([a-z_]+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(B.sample || {}, k) ? B.sample[k] : m; });
  }
  function api(method, path, body) {
    return fetch(B.rest + (path || ''), {
      method: method, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': B.nonce },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }

  /* ------------------------------------------------------------ layout */
  var side = h('aside', { cls: 'yl-tile ycbx-side' }), stageWrap = h('div', { cls: 'ycbx-stage' }), props = h('aside', { cls: 'yl-tile ycbx-props' });
  var bar = h('div', { cls: 'yl-tile ycbx-bar', role: 'toolbar', 'aria-label': __('Add to the certificate', 'yalla-lms') });
  var canvas = h('div', { cls: 'ycb-canvas ycbx-canvas', tabindex: '0', 'aria-label': __('Certificate canvas', 'yalla-lms') });
  var status = h('span', { cls: 'yl-mut ycbx-status', role: 'status' });
  stageWrap.appendChild(bar);
  stageWrap.appendChild(h('div', { cls: 'ycbx-paper' }, [canvas]));
  host.textContent = '';
  host.appendChild(side); host.appendChild(stageWrap); host.appendChild(props);
  host.removeAttribute('aria-busy');

  function addBtn(icon, label, fn) { var b = h('button', { type: 'button', cls: 'yl-btn', onclick: fn, 'data-add': label }, [ic(icon), h('span', { text: label })]); bar.appendChild(b); return b; }
  addBtn('type', __('Text', 'yalla-lms'), function () { add({ type: 'text', text: __('Your text', 'yalla-lms'), w: 40, h: 8, size: 2.4 }); });
  var vsel = h('select', { cls: 'yl-field ycbx-var', 'aria-label': __('Add a variable', 'yalla-lms') }, [h('option', { value: '', text: __('Add a variable…', 'yalla-lms') })].concat(VARS.map(function (v) { return h('option', { value: v, text: '{' + v + '}' }); })));
  vsel.addEventListener('change', function () { if (!vsel.value) return; add({ type: 'text', text: '{' + vsel.value + '}', w: 50, h: 8, size: 2.4 }); vsel.value = ''; });
  bar.appendChild(vsel);
  addBtn('image', __('Logo', 'yalla-lms'), function () { add({ type: 'image', src: 'logo', w: 14, h: 12 }); });
  addBtn('image', __('Image', 'yalla-lms'), function () { pickMedia(function (a) { add({ type: 'image', src: 'media', media: a.id, url: a.url, w: 20, h: 20 }); }); });
  addBtn('signature', __('Signature', 'yalla-lms'), function () { add({ type: 'signature', w: 20, h: 10 }); });
  addBtn('line', __('Line', 'yalla-lms'), function () { add({ type: 'line', w: 40, h: 1, stroke: '#141414', sw: 0.15 }); });
  addBtn('rect', __('Rectangle', 'yalla-lms'), function () { add({ type: 'rect', w: 30, h: 20, stroke: '#141414', sw: 0.2, fill: '' }); });
  addBtn('ellipse', __('Ellipse', 'yalla-lms'), function () { add({ type: 'ellipse', w: 14, h: 20, stroke: '#141414', sw: 0.2, fill: '' }); });
  addBtn('qr', __('QR code', 'yalla-lms'), function () { add({ type: 'qr', w: 11, h: 15.5 }); });
  var sampleT = h('label', { cls: 'ycbx-sample' }, [h('input', { type: 'checkbox', checked: true, onchange: function (e) { S.sample = e.target.checked; draw(); } }), h('span', { text: __('Show sample values', 'yalla-lms') })]);
  bar.appendChild(sampleT);

  /* ------------------------------------------------------------ templates */
  function pick(t) { S.t = clone(t); (S.t.elements || []).forEach(function (e) { if (e.type === 'text' && !e.align) e.align = 'center'; }); S.sel = null; S.dirty = false; drawSide(); draw(); drawProps(); }
  function blank() { var t = clone(B.starter); t.id = 0; return t; }

  function drawSide() {
    side.textContent = '';
    side.appendChild(h('h2', { cls: 'yl-h2', text: __('Custom templates', 'yalla-lms') }));
    var list = h('div', { cls: 'ycbx-list' });
    S.list.forEach(function (t) {
      var b = h('button', { type: 'button', cls: 'ycbx-li' + (S.t && S.t.id === t.id ? ' on' : ''), onclick: function () { if (S.dirty && !window.confirm(__('Leave this template without saving?', 'yalla-lms'))) return; pick(t); } }, [h('b', { text: t.name }), h('span', { text: (t.size === 'letter' ? 'Letter' : 'A4') + ' · ' + (t.orient === 'portrait' ? __('Portrait', 'yalla-lms') : __('Landscape', 'yalla-lms')) + (t.id === S.def ? ' · ' + __('Default', 'yalla-lms') : '') })]);
      list.appendChild(b);
    });
    if (!S.list.length) list.appendChild(h('p', { cls: 'yl-mut', text: __('No custom templates yet. Start from the one on the canvas and save it.', 'yalla-lms') }));
    side.appendChild(list);
    side.appendChild(h('button', { type: 'button', cls: 'yl-btn', onclick: function () { pick(blank()); } }, [ic('plus'), h('span', { text: __('New template', 'yalla-lms') })]));
    if (!S.t) return;
    var t = S.t;
    side.appendChild(h('h3', { cls: 'ycbx-h3', text: __('This template', 'yalla-lms') }));
    side.appendChild(field(__('Name', 'yalla-lms'), h('input', { cls: 'yl-field', value: t.name, maxlength: '80', 'data-tpl': 'name', oninput: function (e) { t.name = e.target.value; dirty(); } })));
    side.appendChild(field(__('Paper', 'yalla-lms'), seg([['a4', 'A4'], ['letter', __('Letter', 'yalla-lms')]], t.size, function (v) { t.size = v; dirty(); draw(); }, 'size')));
    side.appendChild(field(__('Orientation', 'yalla-lms'), seg([['landscape', __('Landscape', 'yalla-lms')], ['portrait', __('Portrait', 'yalla-lms')]], t.orient, function (v) { t.orient = v; dirty(); draw(); }, 'orient')));
    side.appendChild(field(__('Background', 'yalla-lms'), h('input', { type: 'color', value: t.bg || '#ffffff', 'data-tpl': 'bg', oninput: function (e) { t.bg = e.target.value; dirty(); draw(); } })));
    side.appendChild(h('div', { cls: 'ycbx-row' }, [
      h('button', { type: 'button', cls: 'yl-btn', onclick: function () { pickMedia(function (a) { t.bg_image = a.id; t.bg_url = a.url; dirty(); draw(); }); } }, [ic('image'), h('span', { text: __('Background image', 'yalla-lms') })]),
      t.bg_image ? h('button', { type: 'button', cls: 'yl-btn ghost', text: __('Remove', 'yalla-lms'), onclick: function () { t.bg_image = 0; t.bg_url = ''; dirty(); draw(); drawSide(); } }) : null
    ]));
    var acts = h('div', { cls: 'ycbx-acts' }, [
      h('button', { type: 'button', cls: 'yl-btn pri', 'data-save': '', disabled: B.readOnly || null, onclick: save }, [ic('check'), h('span', { text: __('Save template', 'yalla-lms') })]),
      t.id ? h('button', { type: 'button', cls: 'yl-btn', disabled: t.id === S.def || null, onclick: makeDefault }, [ic('star'), h('span', { text: t.id === S.def ? __('Site default', 'yalla-lms') : __('Make default', 'yalla-lms') })]) : null,
      t.id ? h('button', { type: 'button', cls: 'yl-btn', onclick: function () { var c = clone(t); c.id = 0; c.name = c.name + ' ' + __('(copy)', 'yalla-lms'); pick(c); dirty(); } }, [ic('copy'), h('span', { text: __('Duplicate', 'yalla-lms') })]) : null,
      t.id ? h('button', { type: 'button', cls: 'yl-btn ghost danger', onclick: remove }, [ic('trash'), h('span', { text: __('Delete', 'yalla-lms') })]) : null
    ]);
    side.appendChild(acts);
    side.appendChild(status);
    side.appendChild(h('p', { cls: 'yl-mut ycbx-help', text: __('Choose this template per course in the course builder (Additional › Certificate), per exam in the exam builder, or for the whole site in Settings › Certificate › Default template › Custom (builder).', 'yalla-lms') }));
  }
  function field(label, input) { return h('label', { cls: 'ycbx-f' }, [h('span', { text: label }), input]); }
  function seg(opts, cur, fn, name) {
    var w = h('div', { cls: 'yl-seg ycbx-seg', role: 'radiogroup', 'data-seg': name || '' });
    opts.forEach(function (o) {
      w.appendChild(h('label', {}, [h('input', { type: 'radio', name: 'ycbx-' + (name || Math.random()), value: o[0], checked: o[0] === cur || null, onchange: function () { fn(o[0]); } }), h('span', { text: o[1] })]));
    });
    return w;
  }
  function dirty() { S.dirty = true; status.textContent = __('Unsaved changes', 'yalla-lms'); }

  function save() {
    if (S.busy || B.readOnly) return;
    S.busy = true; status.textContent = __('Saving…', 'yalla-lms');
    var body = clone(S.t); delete body.bg_url; body.elements.forEach(function (e) { delete e.url; });
    api('POST', S.t.id ? '/' + S.t.id : '', body).then(function (t) {
      S.busy = false; S.dirty = false;
      var i = S.list.findIndex(function (x) { return x.id === t.id; });
      if (i > -1) S.list[i] = t; else S.list.push(t);
      if (!S.def) S.def = t.id;
      var keepSel = S.sel; S.t = clone(t); S.sel = keepSel; restoreUrls();
      drawSide(); draw(); drawProps();
      status.textContent = __('Saved', 'yalla-lms');
    }).catch(function (e) { S.busy = false; status.textContent = (e && e.message) || __('The template couldn’t be saved.', 'yalla-lms'); });
  }
  function makeDefault() {
    api('POST', '/' + S.t.id + '/default').then(function (d) { S.def = d.default; drawSide(); status.textContent = __('This is now the default custom template.', 'yalla-lms'); });
  }
  function remove() {
    if (!window.confirm(__('Delete this template? Courses and exams that use it get Noir Landscape instead.', 'yalla-lms'))) return;
    api('DELETE', '/' + S.t.id).then(function () {
      S.list = S.list.filter(function (x) { return x.id !== S.t.id; });
      if (S.def === S.t.id) S.def = S.list.length ? S.list[0].id : 0;
      pick(S.list.length ? S.list[0] : blank());
    });
  }
  var mediaUrls = {};
  function restoreUrls() { (S.t.elements || []).forEach(function (e) { if (e.media && mediaUrls[e.media]) e.url = mediaUrls[e.media]; }); if (S.t.bg_image && mediaUrls[S.t.bg_image]) S.t.bg_url = mediaUrls[S.t.bg_image]; }
  function pickMedia(cb) {
    if (!window.wp || !wp.media) return;
    var f = wp.media({ library: { type: 'image' }, multiple: false });
    f.on('select', function () {
      var a = f.state().get('selection').first().toJSON();
      var url = a.sizes && a.sizes.large ? a.sizes.large.url : a.url;
      if (!/^https?:/i.test(url)) return;
      mediaUrls[a.id] = url;
      cb({ id: parseInt(a.id, 10) || 0, url: url });
    });
    f.open();
  }

  /* ------------------------------------------------------------ elements */
  function add(o) {
    var e = Object.assign({ id: newId(), x: 0, y: 0, w: 20, h: 10, opacity: 1 }, o);
    if (e.type === 'text') Object.assign(e, { font: (B.fonts || [])[0] || '', weight: 400, align: 'center', color: '#141414', italic: false }, o);
    e.x = Math.max(0, Math.round((100 - e.w) / 2 * 100) / 100); e.y = Math.max(0, Math.round((100 - e.h) / 2 * 100) / 100);
    S.t.elements.push(e); S.sel = e.id; dirty(); draw(); drawProps();
  }
  function selected() { var r = null; S.t.elements.forEach(function (e) { if (e.id === S.sel) r = e; }); return r; }

  function draw() {
    var t = S.t, d = wh(t);
    canvas.style.aspectRatio = d[0] + ' / ' + d[1];
    canvas.style.width = t.orient === 'portrait' ? 'min(100%, 560px)' : '100%';
    canvas.style.backgroundColor = t.bg || '#ffffff';
    var bgUrl = t.bg_url || '';
    canvas.style.backgroundImage = /^https?:/i.test(bgUrl) ? 'url("' + bgUrl.replace(/"/g, '%22') + '")' : 'none';
    canvas.style.backgroundSize = 'cover'; canvas.style.backgroundPosition = 'center';
    canvas.textContent = '';
    t.elements.forEach(function (e) { canvas.appendChild(node(e)); });
    canvas.setAttribute('data-size', t.size + '-' + t.orient);
    qr();
  }
  function node(e) {
    var n = h('div', { cls: 'ycb-el ycbx-el' + (e.id === S.sel ? ' on' : '') + ' ycbx-' + e.type, 'data-id': e.id, tabindex: '-1' });
    n.style.left = e.x + '%'; n.style.top = e.y + '%'; n.style.width = e.w + '%'; n.style.height = e.h + '%'; n.style.opacity = e.opacity == null ? 1 : e.opacity;
    if (e.type === 'text') {
      n.classList.add('ycb-text'); n.setAttribute('dir', 'auto');
      n.style.fontFamily = "'" + (e.font || '').replace(/'/g, '') + "', Tahoma, sans-serif";
      n.style.fontSize = e.size + 'cqw'; n.style.fontWeight = e.weight; n.style.color = e.color; n.style.textAlign = e.align;
      n.style.justifyContent = e.align === 'start' ? 'flex-start' : (e.align === 'end' ? 'flex-end' : 'center');
      n.style.fontStyle = e.italic ? 'italic' : 'normal';
      n.appendChild(h('span', { text: fill(e.text) }));
    } else if (e.type === 'image' || e.type === 'signature') {
      var src = e.type === 'signature' || e.src === 'signature' ? (B.images || {}).signature : (e.src === 'media' ? e.url : (B.images || {}).logo);
      if (src && /^https?:/i.test(src)) { var im = h('img', { alt: '', src: src, draggable: 'false' }); im.style.objectFit = e.fit || 'contain'; n.appendChild(im); }
      else n.appendChild(h('span', { cls: 'ycbx-ph', text: e.type === 'signature' ? __('Signature image (Settings › Certificate)', 'yalla-lms') : __('Image', 'yalla-lms') }));
    } else if (e.type === 'line') {
      var l = h('i', { cls: 'ycb-line' }); l.style.borderTop = Math.max(0.05, e.sw) + 'cqw solid ' + e.stroke; n.appendChild(l);
    } else if (e.type === 'rect' || e.type === 'ellipse') {
      n.style.border = e.sw + 'cqw solid ' + e.stroke; n.style.background = e.fill || 'transparent';
      n.style.borderRadius = e.type === 'ellipse' ? '50%' : (e.radius || 0) + 'cqw';
    } else if (e.type === 'qr') {
      n.classList.add('ycb-qr'); n.appendChild(h('div', { 'data-yl-qr': (B.sample || {}).qr || '' }));
    }
    if (e.id === S.sel) {
      ['nw', 'ne', 'sw', 'se'].forEach(function (c) { n.appendChild(h('i', { cls: 'ycbx-h ycbx-h-' + c, 'data-h': c, 'aria-hidden': 'true' })); });
    }
    return n;
  }
  function qr() {
    if (!window.qrcode) return;
    canvas.querySelectorAll('[data-yl-qr]').forEach(function (el) {
      var q = window.qrcode(0, 'M'); q.addData(el.getAttribute('data-yl-qr') || '-'); q.make();
      el.innerHTML = q.createSvgTag({ cellSize: 2, margin: 0, scalable: true });
    });
  }

  /* Drag to move; drag a corner to resize. Percent of the canvas, snapped to 0.5. */
  var drag = null;
  canvas.addEventListener('pointerdown', function (ev) {
    var n = ev.target.closest('.ycbx-el');
    if (!n) { if (S.sel) { S.sel = null; draw(); drawProps(); } return; }
    var e = null; S.t.elements.forEach(function (x) { if (x.id === n.getAttribute('data-id')) e = x; });
    if (!e) return;
    ev.preventDefault();
    if (S.sel !== e.id) { S.sel = e.id; draw(); drawProps(); n = canvas.querySelector('[data-id="' + CSS.escape(e.id) + '"]'); }
    var r = canvas.getBoundingClientRect();
    drag = { e: e, h: ev.target.getAttribute('data-h'), sx: ev.clientX, sy: ev.clientY, o: { x: e.x, y: e.y, w: e.w, h: e.h }, r: r, n: n, moved: false };
    try { canvas.setPointerCapture(ev.pointerId); } catch (x) {}
    canvas.focus({ preventScroll: true });
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!drag) return;
    var dx = (ev.clientX - drag.sx) / drag.r.width * 100, dy = (ev.clientY - drag.sy) / drag.r.height * 100;
    var e = drag.e, o = drag.o, sn = function (v) { return Math.round(v * 2) / 2; };
    if (!drag.h) { e.x = sn(Math.min(100 - 1, Math.max(-o.w + 1, o.x + dx))); e.y = sn(Math.min(100 - 1, Math.max(-o.h + 1, o.y + dy))); }
    else {
      if (drag.h.indexOf('e') > -1) e.w = sn(Math.max(1, o.w + dx));
      if (drag.h.indexOf('s') > -1) e.h = sn(Math.max(0.5, o.h + dy));
      if (drag.h.indexOf('w') > -1) { e.w = sn(Math.max(1, o.w - dx)); e.x = sn(o.x + o.w - e.w); }
      if (drag.h.indexOf('n') > -1) { e.h = sn(Math.max(0.5, o.h - dy)); e.y = sn(o.y + o.h - e.h); }
    }
    drag.moved = true;
    drag.n.style.left = e.x + '%'; drag.n.style.top = e.y + '%'; drag.n.style.width = e.w + '%'; drag.n.style.height = e.h + '%';
  });
  function endDrag() { if (!drag) return; var m = drag.moved; drag = null; if (m) { dirty(); drawProps(); } }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('keydown', function (ev) {
    var e = selected(); if (!e) return;
    var step = ev.shiftKey ? 5 : 0.5, k = ev.key;
    if (k === 'Delete' || k === 'Backspace') { if (ev.target !== canvas) return; ev.preventDefault(); delSel(); return; }
    var map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!map[k]) return;
    ev.preventDefault();
    e.x = num(e.x + map[k][0], 0); e.y = num(e.y + map[k][1], 0); dirty(); draw(); drawProps();
  });
  function delSel() { S.t.elements = S.t.elements.filter(function (x) { return x.id !== S.sel; }); S.sel = null; dirty(); draw(); drawProps(); }

  /* ------------------------------------------------------------ properties */
  function drawProps() {
    props.textContent = '';
    var e = S.t && selected();
    if (!e) {
      props.appendChild(h('h2', { cls: 'yl-h2', text: __('Element', 'yalla-lms') }));
      props.appendChild(h('p', { cls: 'yl-mut', text: __('Click an element on the certificate to change it, or drag it to move it. Drag a corner to resize. Arrow keys nudge it.', 'yalla-lms') }));
      props.appendChild(h('p', { cls: 'yl-mut', text: __('Variables: {student_name}, {course_title}, {date}, {grade}, {code}, {instructor}, {signature}, {site_name}. The QR code links to the certificate’s public page.', 'yalla-lms') }));
      return;
    }
    var set = function (k, v, redraw) { e[k] = v; dirty(); if (redraw !== false) draw(); };
    props.appendChild(h('h2', { cls: 'yl-h2', text: { text: __('Text', 'yalla-lms'), image: __('Image', 'yalla-lms'), signature: __('Signature', 'yalla-lms'), line: __('Line', 'yalla-lms'), rect: __('Rectangle', 'yalla-lms'), ellipse: __('Ellipse', 'yalla-lms'), qr: __('QR code', 'yalla-lms') }[e.type] }));
    if (e.type === 'text') {
      props.appendChild(field(__('Text', 'yalla-lms'), h('textarea', { cls: 'yl-field', rows: '3', dir: 'auto', 'data-p': 'text', oninput: function (ev) { set('text', ev.target.value); } }, [document.createTextNode(e.text || '')])));
      var fs = h('select', { cls: 'yl-field', 'data-p': 'font', onchange: function (ev) { set('font', ev.target.value); } }, (B.fonts || []).map(function (f) { return h('option', { value: f, text: f, selected: f === e.font || null }); }));
      props.appendChild(field(__('Font', 'yalla-lms'), fs));
      props.appendChild(h('div', { cls: 'ycbx-two' }, [
        field(__('Size', 'yalla-lms'), h('input', { cls: 'yl-field', type: 'number', step: '0.1', min: '0.5', max: '20', value: e.size, 'data-p': 'size', oninput: function (ev) { set('size', num(ev.target.value, 3)); } })),
        field(__('Weight', 'yalla-lms'), h('select', { cls: 'yl-field', 'data-p': 'weight', onchange: function (ev) { set('weight', parseInt(ev.target.value, 10)); } }, [[400, __('Regular', 'yalla-lms')], [600, __('Semibold', 'yalla-lms')], [700, __('Bold', 'yalla-lms')]].map(function (o) { return h('option', { value: o[0], text: o[1], selected: +e.weight === o[0] || null }); })))
      ]));
      props.appendChild(field(__('Alignment', 'yalla-lms'), seg([['start', __('Start', 'yalla-lms')], ['center', __('Center', 'yalla-lms')], ['end', __('End', 'yalla-lms')]], e.align, function (v) { set('align', v); }, 'align')));
      props.appendChild(h('div', { cls: 'ycbx-two' }, [
        field(__('Colour', 'yalla-lms'), h('input', { type: 'color', value: e.color, 'data-p': 'color', oninput: function (ev) { set('color', ev.target.value); } })),
        h('label', { cls: 'ycbx-f ycbx-check' }, [h('input', { type: 'checkbox', checked: e.italic || null, onchange: function (ev) { set('italic', ev.target.checked); } }), h('span', { text: __('Italic', 'yalla-lms') })])
      ]));
    }
    if (e.type === 'image') {
      props.appendChild(field(__('Picture', 'yalla-lms'), seg([['logo', __('Logo', 'yalla-lms')], ['signature', __('Signature', 'yalla-lms')], ['media', __('Media', 'yalla-lms')]], e.src, function (v) { if (v === 'media') pickMedia(function (a) { e.media = a.id; e.url = a.url; set('src', 'media'); drawProps(); }); else set('src', v); }, 'src')));
      props.appendChild(field(__('Fit', 'yalla-lms'), seg([['contain', __('Fit inside', 'yalla-lms')], ['cover', __('Fill', 'yalla-lms')]], e.fit || 'contain', function (v) { set('fit', v); }, 'fit')));
    }
    if (e.type === 'line' || e.type === 'rect' || e.type === 'ellipse') {
      props.appendChild(h('div', { cls: 'ycbx-two' }, [
        field(__('Line colour', 'yalla-lms'), h('input', { type: 'color', value: e.stroke || '#141414', oninput: function (ev) { set('stroke', ev.target.value); } })),
        field(__('Thickness', 'yalla-lms'), h('input', { cls: 'yl-field', type: 'number', step: '0.05', min: '0', max: '5', value: e.sw, oninput: function (ev) { set('sw', num(ev.target.value, 0.2)); } }))
      ]));
      if (e.type !== 'line') {
        props.appendChild(h('div', { cls: 'ycbx-two' }, [
          field(__('Fill', 'yalla-lms'), h('input', { type: 'color', value: e.fill || '#ffffff', oninput: function (ev) { set('fill', ev.target.value); } })),
          h('button', { type: 'button', cls: 'yl-btn ghost', text: __('No fill', 'yalla-lms'), onclick: function () { set('fill', ''); } })
        ]));
        if (e.type === 'rect') props.appendChild(field(__('Corner radius', 'yalla-lms'), h('input', { cls: 'yl-field', type: 'number', step: '0.5', min: '0', max: '50', value: e.radius || 0, oninput: function (ev) { set('radius', num(ev.target.value, 0)); } })));
      }
    }
    props.appendChild(h('h3', { cls: 'ycbx-h3', text: __('Position and size (% of the page)', 'yalla-lms') }));
    var g = h('div', { cls: 'ycbx-grid4' });
    [['x', 'X'], ['y', 'Y'], ['w', __('Width', 'yalla-lms')], ['h', __('Height', 'yalla-lms')]].forEach(function (p) {
      g.appendChild(field(p[1], h('input', { cls: 'yl-field', type: 'number', step: '0.5', value: e[p[0]], 'data-p': p[0], oninput: function (ev) { set(p[0], num(ev.target.value, e[p[0]])); } })));
    });
    props.appendChild(g);
    props.appendChild(field(__('Opacity', 'yalla-lms'), h('input', { type: 'range', min: '0.1', max: '1', step: '0.05', value: e.opacity == null ? 1 : e.opacity, oninput: function (ev) { set('opacity', num(ev.target.value, 1)); } })));
    var i = S.t.elements.indexOf(e);
    props.appendChild(h('div', { cls: 'ycbx-acts' }, [
      h('button', { type: 'button', cls: 'yl-btn', 'aria-label': __('Bring forward', 'yalla-lms'), disabled: i === S.t.elements.length - 1 || null, onclick: function () { S.t.elements.splice(i, 1); S.t.elements.splice(i + 1, 0, e); dirty(); draw(); drawProps(); } }, [ic('up'), h('span', { text: __('Forward', 'yalla-lms') })]),
      h('button', { type: 'button', cls: 'yl-btn', 'aria-label': __('Send backward', 'yalla-lms'), disabled: i === 0 || null, onclick: function () { S.t.elements.splice(i, 1); S.t.elements.splice(i - 1, 0, e); dirty(); draw(); drawProps(); } }, [ic('down'), h('span', { text: __('Backward', 'yalla-lms') })]),
      h('button', { type: 'button', cls: 'yl-btn', onclick: function () { var c = clone(e); c.id = newId(); c.x = num(c.x + 2, 0); c.y = num(c.y + 2, 0); S.t.elements.push(c); S.sel = c.id; dirty(); draw(); drawProps(); } }, [ic('copy'), h('span', { text: __('Duplicate', 'yalla-lms') })]),
      h('button', { type: 'button', cls: 'yl-btn ghost danger', 'data-del': '', onclick: delSel }, [ic('trash'), h('span', { text: __('Delete', 'yalla-lms') })])
    ]));
  }

  window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
  var first = S.list.filter(function (t) { return t.id === S.def; })[0] || S.list[0];
  pick(first || blank());
  if (!first) dirty();
  if (window.qrcode) qr(); else window.addEventListener('load', qr);
})();
