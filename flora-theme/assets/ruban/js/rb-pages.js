/* Ruban — every other page (docs/RUBAN.md §8). The product's views, its
 * phone bar and its "for" card, the card written before the checkout, the
 * rails, the checkout's ribbon of steps, the thank-you ribbon, the table of
 * contents, the loose ribbon end, and the marketing pieces. Vanilla ES5, no
 * markup from data: text goes in with textContent, SVG with createElementNS. */
(function (w, d) {
  'use strict';
  var C = w.yfRbPg || {};
  var T = C.t || {};
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
    d.documentElement.getAttribute('data-rb-motion') === 'off' || (w.rbConfig && w.rbConfig.motion === false);
  var rtl = d.documentElement.getAttribute('dir') === 'rtl';

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function fmt(s, a) { return String(s || '').replace(/%(\d)\$s|%s/g, function (m, i) { var v = a[i ? i - 1 : 0]; return v == null ? '' : String(v); }); }
  function svg(tag, attrs, parent) {
    var e = d.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function headers(json) {
    var h = {};
    if (json) h['Content-Type'] = 'application/json';
    if (C.nonce) h['X-WP-Nonce'] = C.nonce;
    return h;
  }
  function qs(o) { return Object.keys(o).filter(function (k) { return o[k] !== '' && o[k] != null; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&'); }
  // Any http(s) address: product pictures may sit on a CDN.
  function safeUrl(u) {
    try { var x = new URL(String(u || ''), w.location.href); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : ''; } catch (e) { return ''; }
  }
  function ready(f) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', f); else f(); }

  // ---------- product: other views ----------
  function views() {
    var box = $('[data-rb-pd-img]');
    if (!box) return;
    $$('[data-rb-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        var url = safeUrl(b.getAttribute('data-rb-view')), img = $('img', box);
        if (!url || !img) return;
        $$('[data-rb-view]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        img.removeAttribute('srcset'); img.removeAttribute('sizes');
        img.className = b.getAttribute('data-cut') === '1' ? 'rb-cut' : 'rb-photo';
        img.removeAttribute('width'); img.removeAttribute('height');
        img.src = url;
        if (!reduced) { box.classList.remove('is-swap'); void box.offsetWidth; box.classList.add('is-swap'); }
      });
    });
  }

  // ---------- product: the phone bar shows once the form's button is gone ----------
  function buybar() {
    var bar = $('[data-rb-buybar]'), btn = $('.rb-pd__info form.cart .single_add_to_cart_button');
    if (!bar || !btn) return;
    var queued = false;
    function check() {
      queued = false;
      bar.hidden = btn.getBoundingClientRect().bottom > 0; // Only once the form's own button has scrolled away above.
      d.body.classList.toggle('rb-buybar-on', !bar.hidden);
    }
    w.addEventListener('scroll', function () { if (!queued) { queued = true; w.requestAnimationFrame(check); } }, { passive: true });
    check();
    $('[data-rb-buy]', bar).addEventListener('click', function () {
      btn.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      w.setTimeout(function () { btn.click(); }, reduced ? 0 : 450);
    });
  }

  // ---------- product: "This gift for Nadia" follows the answers ----------
  function forCard() {
    var box = $('[data-rb-for]');
    if (!box || !C.rest) return;
    d.addEventListener('rb:intent', function (e) {
      var i = e.detail || {};
      if (!i.name && !i.zone && !i.date) return;
      box.classList.add('is-busy');
      w.fetch(C.rest + '/for?' + qs({ product: box.getAttribute('data-rb-for'), name: i.name, zone: i.zone, date: i.date, slot: i.slot, lang: C.lang }), { credentials: 'same-origin', headers: headers(false) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (r) {
          $('[data-rb-for-ask]', box).hidden = true;
          $('[data-rb-for-ans]', box).hidden = false;
          $('[data-rb-for-title]', box).textContent = r.title || '';
          $('[data-rb-for-line]', box).textContent = r.line || '';
          var fee = $('[data-rb-for-fee]', box); fee.textContent = r.fee || ''; fee.hidden = !r.fee;
          box.className = box.className.replace(/\bis-(ask|ok|later|closed)\b/g, '').trim() + ' is-' + (r.state || 'ok');
          if (!reduced) { box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; }
        })
        .catch(function () { })
        .then(function () { box.classList.remove('is-busy'); });
    });
  }

  // ---------- the card: counter, kept for the checkout ----------
  function cards() {
    $$('[data-rb-card-in]').forEach(function (ta) {
      var wrap = ta.closest('[data-rb-cardf],[data-rb-gift]'), n = wrap && $('[data-rb-card-n] bdi', wrap), state = wrap && $('[data-rb-card-state]', wrap);
      var max = parseInt(ta.getAttribute('maxlength'), 10) || C.cardMax || 250, timer = 0;
      var use = wrap && $('[data-rb-card-use]', wrap), useWrap = wrap && $('[data-rb-card-use-wrap]', wrap);
      function count() { if (n) n.textContent = fmt(T.count, [ta.value.length, max]); }
      function say(t, err) { if (!state) return; state.textContent = t || ''; state.classList.toggle('is-err', !!err); }
      ta.addEventListener('input', function () {
        count();
        if (useWrap) useWrap.hidden = ta.value.length > 0;
        if (!ta.hasAttribute('data-rb-card-save') || !C.rest) return;
        w.clearTimeout(timer);
        say(T.saving);
        timer = w.setTimeout(function () {
          w.fetch(C.rest + '/card', { method: 'POST', credentials: 'same-origin', headers: headers(true), body: JSON.stringify({ text: ta.value }) })
            .then(function (r) { if (r.ok) say(T.saved); else say(T.retry, true); })
            .catch(function () { say(T.retry, true); });
        }, 700);
      });
      // The moment's suggested line goes in only when the visitor asks for it.
      if (use) use.addEventListener('click', function () {
        ta.value = String(use.getAttribute('data-rb-card-use') || '').slice(0, max);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
      });
      count();
    });
  }

  // ---------- checkout: the card written before fills the delivery module's own field ----------
  function checkoutCard() {
    if (!C.isCheckout || !C.card) return;
    var m = $('[data-yf-msg]');
    if (!m || m.value) return;
    m.value = String(C.card).slice(0, parseInt(m.getAttribute('maxlength'), 10) || 250);
    m.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ---------- basket: a new area or day redraws the delivery line and the totals ----------
  // The intent is saved first (ruban.js fires rb:intent as soon as the answers change), then the page redraws.
  function basketFollows() {
    if (!$('.rb-bk')) return;
    var last = null, dlg = $('#rb-send-dlg'), S = (w.yfRb && w.yfRb.send) || {};
    d.addEventListener('rb:intent', function (e) { last = e.detail || null; });
    if (!dlg) return;
    dlg.addEventListener('close', function () {
      if (!last) return;
      if (!S.rest) { w.location.reload(); return; }
      var h = { 'Content-Type': 'application/json' };
      if (S.nonce) h['X-WP-Nonce'] = S.nonce;
      w.fetch(S.rest + '/intent', { method: 'POST', credentials: 'same-origin', headers: h, body: JSON.stringify(last) })
        .then(function (r) { if (r.ok) w.location.reload(); })
        .catch(function () { });
    });
  }

  // ---------- rails of leaf cards ----------
  function rails() {
    $$('[data-rb-pg-rail]').forEach(function (rail) {
      var sec = rail.closest('section'), prev = sec && $('[data-rb-pg-prev]', sec), next = sec && $('[data-rb-pg-next]', sec);
      function step(dir) { rail.scrollBy({ left: (rtl ? -dir : dir) * Math.max(260, rail.clientWidth * .8), behavior: reduced ? 'auto' : 'smooth' }); }
      if (prev) prev.addEventListener('click', function () { step(-1); });
      if (next) next.addEventListener('click', function () { step(1); });
    });
  }

  // ---------- a loose ribbon end that flutters (empty basket, 404) ----------
  function loose() {
    $$('[data-rb-loose]').forEach(function (host) {
      var W = 220, H = 170, s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' }, null);
      var id = 'rbl' + Math.floor(Math.random() * 1e6);
      var defs = svg('defs', {}, s), g = svg('linearGradient', { id: id, x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
      [['0', '#FFCEB6'], ['.45', '#FF8C5E'], ['1', '#C94A2A']].forEach(function (st) { svg('stop', { offset: st[0], 'stop-color': st[1] }, g); });
      var gb = svg('linearGradient', { id: id + 'b', x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
      [['0', '#B8401F'], ['1', '#E25F37']].forEach(function (st) { svg('stop', { offset: st[0], 'stop-color': st[1] }, gb); });
      var shadow = svg('ellipse', { cx: '110', cy: '160', rx: '70', ry: '6', fill: 'rgba(226,95,55,.18)' }, s);
      var back = svg('path', { fill: 'url(#' + id + 'b)' }, s);
      var front = svg('path', { fill: 'url(#' + id + ')' }, s);
      var sheen = svg('path', { fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': '2', 'stroke-linecap': 'round' }, s);
      host.appendChild(s);
      // A ribbon tail: a centre line that waves, a width that narrows where it turns over, a V notch at the end.
      function shape(t) {
        var top = [], bot = [], mid = [], n = 34, i;
        for (i = 0; i <= n; i++) {
          var u = i / n, x = 20 + u * 180;
          var y = 40 + u * 90 + Math.sin(u * 5.2 + t) * 16 * u + Math.sin(u * 2 - t * .6) * 6;
          var turn = Math.cos(u * 4.2 + t * .8), hw = 13 * (.12 + .88 * Math.abs(turn));
          top.push([x, y - hw]); bot.push([x, y + hw]); mid.push([x, y - hw * .35]);
        }
        var end = mid[n], last = top[n], lastb = bot[n];
        var dF = 'M' + top.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') +
          'L' + (end[0] - 12).toFixed(1) + ' ' + ((last[1] + lastb[1]) / 2).toFixed(1) +
          'L' + bot.slice().reverse().map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z';
        front.setAttribute('d', dF);
        back.setAttribute('d', dF);
        back.setAttribute('transform', 'translate(0 3)');
        sheen.setAttribute('d', 'M' + mid.slice(2, n - 4).map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'));
        shadow.setAttribute('rx', (64 + Math.sin(t) * 6).toFixed(1));
      }
      if (rtl) s.setAttribute('transform', 'scale(-1 1)');
      shape(0);
      if (reduced || !('IntersectionObserver' in w)) return;
      var on = false, t0 = 0;
      function frame(ts) { if (!on) return; if (!t0) t0 = ts; shape((ts - t0) / 900); w.requestAnimationFrame(frame); }
      new IntersectionObserver(function (es) { es.forEach(function (e) { var was = on; on = e.isIntersecting; if (on && !was) w.requestAnimationFrame(frame); }); }).observe(host);
    });
  }

  // ---------- thank-you: the bow ties, then the ribbon unties to show the number ----------
  function untie() {
    var box = $('[data-rb-untie]');
    if (!box) return;
    if (reduced) { box.classList.add('is-untied'); return; }
    var bow = $('[data-rb-bow]', box), done = false;
    function go() { if (done) return; done = true; w.setTimeout(function () { box.classList.add('is-untied'); }, 500); }
    if (bow) bow.addEventListener('rb:tied', go);
    w.setTimeout(go, 2600); // Without the engine (or offscreen), it unties anyway.
  }

  ready(function () {
    views();
    buybar();
    forCard();
    cards();
    checkoutCard();
    basketFollows();
    rails();
    loose();
    untie();
  });
})(window, document);
