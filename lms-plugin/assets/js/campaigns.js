/**
 * Yalla Admin › Email Campaigns: the block editor, the HTML code editor, the
 * live preview (the form is posted into a sandboxed frame; nothing is written
 * into this page as HTML), the audience count and the send confirmation.
 *
 * Elements are built with createElement and textContent only.
 */
(function () {
  'use strict';
  var C = window.yallaCampaigns || {};
  var T = C.i18n || {};
  var form = document.querySelector('[data-ylc-edit]');
  if (!form) { return; }

  var store = form.querySelector('[data-ylc-blocks]');
  var list = form.querySelector('[data-ylc-list]');
  var blocks = [];
  try { blocks = JSON.parse(store.value || '[]') || []; } catch (e) { blocks = []; }

  /* ---------------------------------------------------------------- fields */

  function opt(v, l) { return { v: v, l: l }; }
  var ALIGN = [opt('start', T.start), opt('center', T.center), opt('end', T.end)];

  // Block type => [label, fields]. Field: [key, kind, label, options|hint].
  var TYPES = {
    logo: [T.logo, [['align', 'select', T.align, ALIGN], ['height', 'number', T.height, [24, 72]]]],
    hero: [T.hero, [['layout', 'select', T.layout, [opt('below', T.layoutBelow), opt('above', T.layoutAbove), opt('overlay', T.layoutOverlay), opt('panel', T.layoutPanel)]], ['src', 'image', T.image], ['alt', 'text', T.alt], ['eyebrow', 'text', T.eyebrow], ['title', 'text', T.title], ['text', 'area', T.text, T.markup], ['label', 'text', T.label], ['url', 'url', T.link]]],
    heading: [T.heading, [['eyebrow', 'text', T.eyebrow], ['text', 'text', T.heading], ['level', 'select', T.size, [opt('1', T.large), opt('2', T.medium), opt('3', T.small)]], ['align', 'select', T.align, ALIGN]]],
    text: [T.text, [['text', 'area', T.text, T.markup], ['size', 'select', T.size, [opt('normal', T.medium), opt('large', T.large), opt('small', T.small)]], ['align', 'select', T.align, ALIGN]]],
    list: [T.list, [['items', 'area', T.items, T.itemsHint], ['style', 'select', T.listStyle, [opt('check', T.checks), opt('number', T.steps), opt('bullet', T.bullets)]]]],
    article: [T.article, [['src', 'image', T.image], ['meta', 'text', T.meta], ['title', 'text', T.title], ['text', 'area', T.text, T.markup], ['label', 'text', T.linkText], ['url', 'url', T.link]]],
    button: [T.button, [['label', 'text', T.label], ['url', 'url', T.link], ['color', 'color', T.color], ['style', 'select', T.look, [opt('solid', T.solid), opt('outline', T.outline)]], ['full', 'check', T.full], ['align', 'select', T.align, ALIGN]]],
    image: [T.image, [['src', 'image', T.image], ['alt', 'text', T.alt], ['url', 'url', T.linkOpt], ['width', 'number', T.width, [20, 100]], ['bleed', 'check', T.bleed]]],
    course: [T.course, [['id', 'course', T.course], ['button', 'text', T.btnText]]],
    cards: [T.cards, [['cards', 'cards', T.cards], ['button', 'text', T.linkText]]],
    quote: [T.quote, [['text', 'area', T.quoteText], ['name', 'text', T.name], ['role', 'text', T.role], ['src', 'image', T.photo], ['rating', 'select', T.rating, [opt('0', '0'), opt('1', '1'), opt('2', '2'), opt('3', '3'), opt('4', '4'), opt('5', '5')]]]],
    stats: [T.stats, [['items', 'area', T.items, T.statsHint], ['tone', 'select', T.look, [opt('soft', T.soft), opt('brand', T.brandTone), opt('plain', T.plain)]]]],
    datetime: [T.datetime, [['day', 'text', T.day], ['month', 'text', T.month], ['title', 'text', T.dateLine], ['time', 'text', T.time], ['place', 'text', T.place]]],
    coupon: [T.coupon, [['code', 'text', T.code], ['note', 'text', T.note]]],
    signature: [T.signature, [['sign', 'text', T.signOff], ['name', 'text', T.name], ['role', 'text', T.role], ['src', 'image', T.photo]]],
    social: [T.social, [['links', 'area', T.links, T.linksHint], ['align', 'select', T.align, ALIGN]]],
    divider: [T.divider, []],
    spacer: [T.spacer, [['size', 'number', T.height, [8, 96]]]],
    footer: [T.footer, [['text', 'area', T.footerText]]]
  };
  var ORDER = ['heading', 'text', 'button', 'image', 'hero', 'list', 'article', 'course', 'cards', 'quote', 'stats', 'datetime', 'coupon', 'signature', 'social', 'divider', 'spacer', 'logo', 'footer'];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined && text !== null) { n.textContent = text; }
    return n;
  }

  function save() {
    store.value = JSON.stringify(blocks);
    schedule();
  }

  function input(kind, value, onChange, extra) {
    var n;
    if (kind === 'area') {
      n = el('textarea', 'yl-field');
      n.rows = 4;
      n.value = value || '';
      n.setAttribute('dir', 'auto');
    } else if (kind === 'select' || kind === 'course') {
      n = el('select', 'yl-field');
      var opts = kind === 'course' ? [opt('0', T.pickCourse)].concat((C.courses || []).map(function (c) { return opt(String(c.id), c.title); })) : extra;
      opts.forEach(function (o) {
        var e = el('option', '', o.l);
        e.value = o.v;
        n.appendChild(e);
      });
      n.value = String(value === undefined || value === null ? opts[0].v : value);
    } else if (kind === 'check') {
      n = el('input', 'yl-tg');
      n.type = 'checkbox';
      n.setAttribute('role', 'switch');
      n.checked = !!value;
    } else if (kind === 'color') {
      n = el('input', 'ylc-color');
      n.type = 'color';
      n.value = value || C.brand || '#0b8a5a';
    } else if (kind === 'number') {
      n = el('input', 'yl-field ylc-narrow');
      n.type = 'number';
      n.min = extra[0];
      n.max = extra[1];
      n.value = value === undefined ? '' : value;
    } else {
      n = el('input', 'yl-field');
      n.type = kind === 'url' ? 'text' : 'text';
      n.value = value || '';
      n.setAttribute('dir', kind === 'url' ? 'ltr' : 'auto');
      if (kind === 'url') { n.placeholder = 'https://…  {site_url}'; }
    }
    var ev = (kind === 'select' || kind === 'course' || kind === 'check' || kind === 'color') ? 'change' : 'input';
    n.addEventListener(ev, function () {
      var v = kind === 'check' ? n.checked : n.value;
      if (kind === 'number' || kind === 'course') { v = parseInt(v, 10) || 0; }
      onChange(v);
    });
    return n;
  }

  function imageField(value, onChange) {
    var wrap = el('div', 'ylc-imgf');
    var url = input('url', value, onChange);
    var pick = el('button', 'yl-btn ghost', T.choose);
    pick.type = 'button';
    pick.addEventListener('click', function () {
      if (!window.wp || !window.wp.media) { return; }
      var frame = window.wp.media({ title: T.choose, library: { type: 'image' }, multiple: false });
      frame.on('select', function () {
        var a = frame.state().get('selection').first().toJSON();
        var u = (a.sizes && a.sizes.large && a.sizes.large.url) || a.url || '';
        url.value = u;
        onChange(u);
      });
      frame.open();
    });
    wrap.appendChild(url);
    wrap.appendChild(pick);
    return wrap;
  }

  function field(label, control, hint) {
    var f = el('label', 'ylc-fld');
    f.appendChild(el('span', 'ylc-fld-l', label));
    f.appendChild(control);
    if (hint) { f.appendChild(el('small', 'yl-faint', hint)); }
    return f;
  }

  function cardsField(b) {
    var box = el('div', 'ylc-cards');
    b.cards = Array.isArray(b.cards) ? b.cards : [];
    function draw() {
      while (box.firstChild) { box.removeChild(box.firstChild); }
      b.cards.forEach(function (card, i) {
        var c = el('div', 'ylc-card');
        var hd = el('div', 'ylc-card-hd');
        hd.appendChild(el('b', '', T.card + ' ' + (i + 1)));
        var rm = el('button', 'yl-btn ghost', T.remove);
        rm.type = 'button';
        rm.addEventListener('click', function () { b.cards.splice(i, 1); draw(); save(); });
        hd.appendChild(rm);
        c.appendChild(hd);
        c.appendChild(field(T.course, input('course', card.id || 0, function (v) { card.id = v; save(); }), T.courseHint));
        [['title', 'text', T.title], ['text', 'text', T.text], ['meta', 'text', T.meta], ['url', 'url', T.link]].forEach(function (f) {
          c.appendChild(field(f[2], input(f[1], card[f[0]], function (v) { card[f[0]] = v; save(); })));
        });
        c.appendChild(field(T.image, imageField(card.src, function (v) { card.src = v; save(); }))); // dom-sink-ok: card is a plain data object, not an element
        box.appendChild(c);
      });
      if (b.cards.length < 3) {
        var add = el('button', 'yl-btn ghost', T.addCard);
        add.type = 'button';
        add.addEventListener('click', function () { b.cards.push({ id: 0 }); draw(); save(); });
        box.appendChild(add);
      }
    }
    draw();
    return box;
  }

  /* ---------------------------------------------------------------- blocks */

  function draw() {
    while (list.firstChild) { list.removeChild(list.firstChild); }
    if (!blocks.length) {
      list.appendChild(el('p', 'yl-mut ylc-none', T.empty));
    }
    blocks.forEach(function (b, i) {
      var def = TYPES[b.type];
      if (!def) { return; }
      var box = el('details', 'ylc-block');
      if (b._open) { box.open = true; }
      box.addEventListener('toggle', function () { b._open = box.open; });
      var sum = el('summary', 'ylc-block-hd');
      sum.appendChild(el('b', '', def[0]));
      var peek = b.title || b.text || b.label || b.name || b.code || b.items || '';
      sum.appendChild(el('span', 'yl-faint ylc-peek', String(peek).split('\n')[0].slice(0, 60)));
      var tools = el('span', 'ylc-tools');
      [['up', T.up, -1], ['down', T.down, 1]].forEach(function (m) {
        var btn = el('button', 'yl-btn ghost ylc-mv', m[0] === 'up' ? '↑' : '↓');
        btn.type = 'button';
        btn.title = m[1];
        btn.setAttribute('aria-label', m[1]);
        btn.disabled = (m[2] < 0 && i === 0) || (m[2] > 0 && i === blocks.length - 1);
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          var j = i + m[2];
          var t = blocks[i]; blocks[i] = blocks[j]; blocks[j] = t;
          draw(); save();
        });
        tools.appendChild(btn);
      });
      var del = el('button', 'yl-btn ghost ylc-mv', '×');
      del.type = 'button';
      del.title = T.remove;
      del.setAttribute('aria-label', T.remove);
      del.addEventListener('click', function (e) {
        e.preventDefault();
        blocks.splice(i, 1);
        draw(); save();
      });
      tools.appendChild(del);
      sum.appendChild(tools);
      box.appendChild(sum);
      var body = el('div', 'ylc-block-b');
      def[1].forEach(function (f) {
        var key = f[0];
        var set = function (v) { b[key] = v; save(); };
        var ctl;
        if (f[1] === 'image') {
          ctl = imageField(b[key], set);
        } else if (f[1] === 'cards') {
          body.appendChild(cardsField(b));
          return;
        } else {
          ctl = input(f[1], b[key], set, f[3]);
        }
        body.appendChild(field(f[2], ctl, (f[1] === 'area' && typeof f[3] === 'string') ? f[3] : ''));
      });
      if (!def[1].length) { body.appendChild(el('p', 'yl-faint', T.noOptions)); }
      box.appendChild(body);
      list.appendChild(box);
    });
  }

  var addType = form.querySelector('[data-ylc-add-type]');
  ORDER.forEach(function (t) {
    var o = el('option', '', TYPES[t][0]);
    o.value = t;
    addType.appendChild(o);
  });
  form.querySelector('[data-ylc-add]').addEventListener('click', function () {
    var t = addType.value;
    var b = { type: t, _open: true };
    if (t === 'cards') { b.cards = [{ id: 0 }, { id: 0 }]; }
    if (t === 'button') { b.url = '{site_url}'; }
    blocks.push(b);
    draw(); save();
  });

  /* ------------------------------------------------------------------ mode */

  var code = null;
  var html = form.querySelector('[data-ylc-html]');
  function mode() {
    var on = form.querySelector('[data-ylc-mode]:checked');
    var m = on ? on.value : 'builder';
    form.querySelectorAll('[data-ylc-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-ylc-panel') !== m; });
    if (m === 'html' && !html.value.trim()) {
      fromDesign();
    }
    if (m === 'html' && !code && C.code && window.wp && window.wp.codeEditor) {
      code = window.wp.codeEditor.initialize(html, C.code);
      code.codemirror.on('change', function () { code.codemirror.save(); schedule(); });
    }
    if (code) { code.codemirror.refresh(); }
    schedule();
  }
  form.querySelectorAll('[data-ylc-mode]').forEach(function (r) { r.addEventListener('change', mode); });

  // HTML mode starts from the editor's design when its code is empty.
  function fromDesign() {
    var fd = new FormData();
    fd.append('action', 'yalla_lms_campaign_html');
    fd.append('_wpnonce', pv ? pv.elements._wpnonce.value : '');
    fd.append('blocks', store.value);
    fd.append('subject', form.elements.subject.value);
    fd.append('preheader', form.elements.preheader.value);
    ['brand', 'bg', 'dir'].forEach(function (k) { fd.append('style[' + k + ']', form.elements['style[' + k + ']'].value); });
    fetch(C.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.success || html.value.trim()) { return; }
        html.value = String(j.data.html || '');
        if (code) { code.codemirror.setValue(html.value); }
        schedule();
      })
      .catch(function () {});
  }

  /* --------------------------------------------------------------- preview */

  var pv = document.getElementById('ylc-pv-form');
  var timer = null;
  function preview() {
    if (!pv) { return; }
    if (code) { code.codemirror.save(); }
    var on = form.querySelector('[data-ylc-mode]:checked');
    pv.elements.mode.value = on ? on.value : 'builder';
    pv.elements.subject.value = form.elements.subject.value;
    pv.elements.preheader.value = form.elements.preheader.value;
    pv.elements.blocks.value = store.value;
    pv.elements.html.value = html.value;
    pv.elements['style[brand]'].value = form.elements['style[brand]'].value;
    pv.elements['style[bg]'].value = form.elements['style[bg]'].value;
    pv.elements['style[dir]'].value = form.elements['style[dir]'].value;
    pv.submit();
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(preview, 450);
  }
  form.querySelectorAll('[data-ylc-pv]').forEach(function (n) {
    n.addEventListener('input', schedule);
    n.addEventListener('change', schedule);
  });
  var frame = form.querySelector('[data-ylc-frame]');
  form.querySelectorAll('[data-ylc-size]').forEach(function (r) {
    r.addEventListener('change', function () { frame.classList.toggle('is-mobile', r.value === 'mobile' && r.checked); });
  });

  /* -------------------------------------------------------------- audience */

  var aud = form.querySelector('[data-ylc-aud]');
  var countEl = form.querySelector('[data-ylc-count]');
  var ctimer = null;
  function count() {
    var fd = new FormData();
    fd.append('action', 'yalla_lms_campaign_count');
    fd.append('_wpnonce', C.count);
    aud.querySelectorAll('select, input').forEach(function (n) {
      if (!n.name) { return; }
      if (n.multiple) {
        Array.prototype.forEach.call(n.selectedOptions, function (o) { fd.append(n.name, o.value); });
      } else {
        fd.append(n.name, n.value);
      }
    });
    countEl.textContent = T.counting;
    fetch(C.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var n = j && j.success ? parseInt(j.data.count, 10) || 0 : 0;
        countEl.textContent = String(T.people || '%d').replace('%d', n.toLocaleString('en-US'));
        countEl.classList.toggle('is-zero', n === 0);
      })
      .catch(function () { countEl.textContent = ''; });
  }
  if (aud) {
    aud.addEventListener('change', function () { clearTimeout(ctimer); ctimer = setTimeout(count, 250); });
    aud.addEventListener('input', function () { clearTimeout(ctimer); ctimer = setTimeout(count, 400); });
    count();
  }

  /* ------------------------------------------------------------------ send */

  var send = form.querySelector('[data-ylc-send]');
  if (send) {
    send.addEventListener('click', function (e) {
      var who = countEl ? countEl.textContent : '';
      if (!window.confirm(T.sendSure + (who ? '\n\n' + who : ''))) { e.preventDefault(); }
    });
  }
  form.addEventListener('submit', function () {
    if (code) { code.codemirror.save(); }
    blocks.forEach(function (b) { delete b._open; });
    store.value = JSON.stringify(blocks);
  });

  draw();
  mode();
})();
