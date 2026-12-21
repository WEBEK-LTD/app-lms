/* Ruban (stage 0): the send sentence refreshes the list as each blank
 * changes, through yalla-flora/v1/send, and keeps the answers as the send
 * intent (pre-fills the checkout). Plain DOM, no HTML strings from data. */
(function (w, d) {
  'use strict';
  var C = w.yfRbSend, root = d.querySelector('[data-rb-send]');
  if (!C || !root || !w.fetch) return;
  var form = root.querySelector('[data-rb-form]');
  var list = root.querySelector('[data-rb-list]');
  var count = root.querySelector('[data-rb-count]');
  var box = root.querySelector('[data-rb-results]');
  if (!form || !list) return;
  var timer = 0, seq = 0;

  function safeUrl(u) {
    try {
      var x = new URL(String(u || ''), w.location.href);
      return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : '';
    } catch (e) { return ''; }
  }
  function fmt(s, a) { return String(s).replace(/%(\d)\$s/g, function (m, i) { return a[i - 1] == null ? '' : String(a[i - 1]); }); }
  function textOf(html) {
    // Prices come as HTML from WooCommerce: keep only their text.
    var doc = new w.DOMParser().parseFromString(String(html || ''), 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function values() {
    return {
      name: form.elements.to ? form.elements.to.value.trim() : '',
      zone: form.elements.zone ? form.elements.zone.value : '',
      date: form.elements.date ? form.elements.date.value : '',
      occasion: form.elements.occasion ? form.elements.occasion.value : ''
    };
  }
  function item(p) {
    var li = d.createElement('li'); li.className = 'rb-item';
    var a = d.createElement('a'); var href = safeUrl(p.url); if (href) a.href = href;
    if (p.image && safeUrl(p.image.url)) {
      var img = d.createElement('img');
      img.src = safeUrl(p.image.url); img.alt = p.image.alt || '';
      if (p.image.width) img.width = p.image.width;
      if (p.image.height) img.height = p.image.height;
      img.loading = 'lazy'; a.appendChild(img);
    }
    var n = d.createElement('span'); n.className = 'rb-item__n'; n.textContent = p.name || ''; a.appendChild(n);
    li.appendChild(a);
    var pr = d.createElement('span'); pr.className = 'rb-item__p'; pr.textContent = textOf(p.price_html); li.appendChild(pr);
    if (p.earliest && p.earliest.slot && p.earliest.slot.label) {
      var s = d.createElement('span'); s.className = 'rb-item__w'; s.textContent = p.earliest.slot.label; li.appendChild(s);
    }
    return li;
  }
  function render(r) {
    while (list.firstChild) list.removeChild(list.firstChild);
    (r.products || []).forEach(function (p) { list.appendChild(item(p)); });
    if (count) count.textContent = r.date && r.date.open ? fmt(C.i18n.count, [String(r.date.label || '').toLowerCase(), r.total]) : ((r.date && r.date.reason_text) || '');
    var next = root.querySelector('[data-rb-next]');
    if (r.next_open && r.next_open.label) {
      if (!next) { next = d.createElement('p'); next.className = 'rb-results__next'; next.setAttribute('data-rb-next', ''); box.appendChild(next); }
      next.textContent = fmt(C.i18n.next, [r.next_open.label]);
    } else if (next) { next.parentNode.removeChild(next); }
  }
  function search() {
    var v = values(), my = ++seq;
    var q = new w.URLSearchParams({ zone: v.zone, date: v.date, occasion: v.occasion, lang: C.lang || '' });
    box.setAttribute('aria-busy', 'true');
    w.fetch(C.rest + (C.rest.indexOf('?') < 0 ? '?' : '&') + q.toString(), { credentials: 'same-origin' })
      .then(function (res) { return res.json(); })
      .then(function (r) { if (my === seq) render(r); })
      .catch(function () { if (my === seq && count) count.textContent = C.i18n.error; })
      .then(function () { if (my === seq) box.removeAttribute('aria-busy'); });
    var h = { 'Content-Type': 'application/json' };
    if (C.nonce) h['X-WP-Nonce'] = C.nonce;
    w.fetch(C.rest + '/intent', { method: 'POST', credentials: 'same-origin', headers: h, body: JSON.stringify(v) }).catch(function () {});
  }
  form.addEventListener('change', function () { clearTimeout(timer); timer = setTimeout(search, 150); });
  form.addEventListener('input', function (e) { if (e.target && e.target.name === 'to') { clearTimeout(timer); timer = setTimeout(search, 600); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); search(); });
})(window, document);
