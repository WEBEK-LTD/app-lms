/*
 * Yalla Flora — marketing (front end): countdowns, copy-code tickets, the
 * add-on cards on product pages, and popups (triggers, frequency, focus
 * trap, lead capture, stats beacons). Vanilla, no dependencies.
 */
(function () {
  'use strict';

  var C = window.yfMarketing || {};
  var T = C.i18n || {};
  var doc = document;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function store(kind) { try { return kind === 's' ? window.sessionStorage : window.localStorage; } catch (e) { return null; } }
  function readJSON(kind, key, fallback) {
    var s = store(kind); if (!s) return fallback;
    try { var v = JSON.parse(s.getItem(key) || 'null'); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeJSON(kind, key, value) {
    var s = store(kind); if (!s) return;
    try { s.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ------------------------------------------------------------ countdowns */

  var timers = $all('.yf-countdown[data-end]');
  function tick() {
    var now = Date.now();
    timers.forEach(function (el) {
      if (el.classList.contains('is-ended')) return;
      var end = Date.parse(el.getAttribute('data-end'));
      if (isNaN(end)) return;
      var left = Math.max(0, Math.floor((end - now) / 1000));
      if (!left) {
        el.classList.add('is-ended');
        var units = el.querySelector('.yf-mk-cd__units'), done = el.querySelector('.yf-mk-cd__done');
        if (units) units.hidden = true;
        if (done) done.hidden = false;
        return;
      }
      var parts = { d: Math.floor(left / 86400), h: Math.floor(left % 86400 / 3600), m: Math.floor(left % 3600 / 60), s: left % 60 };
      Object.keys(parts).forEach(function (k) {
        var u = el.querySelector('[data-u="' + k + '"]');
        if (!u) return;
        var b = u.querySelector('b'), v = pad(parts[k]);
        if (b && b.textContent !== v) b.textContent = v;
        if (k === 'd') u.classList.toggle('is-zero', parts.d === 0);
      });
    });
  }
  if (timers.length) { tick(); window.setInterval(tick, 1000); }

  /* ------------------------------------------------------- copy / apply */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      doc.body.removeChild(ta);
    });
  }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yf-copy]');
    if (b) {
      var code = b.getAttribute('data-yf-copy');
      if (!code) return;
      var label = b.textContent;
      copyText(code).then(function () {
        b.textContent = T.copied || 'Copied';
        var box = b.closest('.yf-mk-coupons, .yf-mk-pop__done');
        var status = box && box.querySelector('[data-yf-copy-status]');
        if (status) status.textContent = (T.copied || 'Copied') + ': ' + code;
        window.setTimeout(function () { b.textContent = label; }, 2200);
      }, function () {});
      return;
    }
    var a = e.target.closest('[data-yf-apply]');
    if (a) {
      var input = doc.querySelector('input[name="coupon_code"]');
      if (!input) return;
      input.value = a.getAttribute('data-yf-apply');
      var form = input.form, btn = form ? form.querySelector('[name="apply_coupon"]') : doc.querySelector('[name="apply_coupon"]');
      if (btn) btn.click(); else if (form) form.submit();
    }
  });
  // "Apply" shows only where the cart has a coupon field to fill.
  if (doc.querySelector('input[name="coupon_code"]')) {
    $all('[data-yf-apply]').forEach(function (b) { b.hidden = false; });
  }

  /* ------------------------------------------------------------- add-ons */

  function addonBlockFor(form) {
    var blocks = $all('[data-yf-addons]');
    for (var i = 0; i < blocks.length; i++) {
      var blk = blocks[i];
      var forId = blk.getAttribute('data-for');
      var field = form.querySelector('[name="add-to-cart"], [name="product_id"]');
      if (!field || String(field.value) === String(forId)) return blk;
    }
    return null;
  }
  function injectAddons(form) {
    if (!form || !form.matches || !form.matches('form.cart, form.variations_form, form[data-yf-cart-form]')) return;
    var blk = addonBlockFor(form);
    $all('[data-yf-addon-inj]', form).forEach(function (n) { n.parentNode.removeChild(n); });
    if (!blk || form.contains(blk)) return;
    var add = function (name, value) {
      var i = doc.createElement('input');
      i.type = 'hidden'; i.name = name; i.value = value; i.setAttribute('data-yf-addon-inj', '');
      form.appendChild(i);
    };
    var any = false;
    $all('input[name="yf_addons[]"]:checked', blk).forEach(function (c) { add('yf_addons[]', c.value); any = true; });
    if (any) add('yf_addons_for', blk.getAttribute('data-for'));
  }
  doc.addEventListener('submit', function (e) { injectAddons(e.target); }, true);
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('button[type="submit"], input[type="submit"]');
    if (b && b.form) injectAddons(b.form);
  }, true);

  /* -------------------------------------------------------------- popups */

  var pops = $all('[data-yf-pop]');
  var openPop = null, lastFocus = null;
  var beaconUrl = (C.rest || '') + 'event';

  function beacon(id, type) {
    if (!C.rest) return;
    var body = JSON.stringify({ id: id, type: type });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(beaconUrl, new Blob([body], { type: 'application/json' }))) return;
    } catch (e) {}
    if (window.fetch) fetch(beaconUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true, credentials: 'same-origin' }).catch(function () {});
  }

  function device() {
    var w = window.innerWidth || doc.documentElement.clientWidth;
    return w < 640 ? 'mobile' : (w < 1024 ? 'tablet' : 'desktop');
  }

  // First seen / returning: a visitor counts as returning after 30 minutes.
  var visitor = readJSON('l', 'yf_visitor', null), now = Date.now();
  if (!visitor) { visitor = { first: now }; writeJSON('l', 'yf_visitor', visitor); }
  var returning = now - visitor.first > 30 * 60 * 1000;

  function allowed(cfg) {
    if (cfg.preview) return true;
    if (cfg.devices && cfg.devices.length && cfg.devices.indexOf(device()) === -1) return false;
    if (cfg.visitor === 'new' && returning) return false;
    if (cfg.visitor === 'returning' && !returning) return false;
    var mem = readJSON('l', 'yf_pop_' + cfg.id, {});
    if (mem.v && cfg.capture) return false; // Already signed up.
    switch (cfg.frequency) {
      case 'every': return true;
      case 'days': return !mem.t || Date.now() - mem.t > (cfg.days || 7) * 864e5;
      case 'closed': return !mem.c;
      default: return !readJSON('s', 'yf_pop_s_' + cfg.id, false);
    }
  }

  function focusables(box) {
    return $all('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])', box)
      .filter(function (el) { return el.offsetParent !== null || el === doc.activeElement; });
  }

  function open(pop, force) {
    if (!pop || openPop) return false;
    var cfg = pop._cfg;
    if (!force && !allowed(cfg)) return false;
    openPop = pop;
    lastFocus = doc.activeElement;
    pop.hidden = false;
    if (cfg.modal) doc.documentElement.classList.add('yf-mk-lock');
    window.requestAnimationFrame(function () { window.requestAnimationFrame(function () { pop.classList.add('is-open'); }); });
    var box = pop.querySelector('.yf-mk-pop__box');
    window.setTimeout(function () {
      // The dialog itself takes the focus: a field would open a phone's keyboard over it.
      if (cfg.modal) box.focus({ preventScroll: true });
    }, reduced ? 0 : 60);
    if (!cfg.preview) {
      var mem = readJSON('l', 'yf_pop_' + cfg.id, {});
      mem.t = Date.now();
      writeJSON('l', 'yf_pop_' + cfg.id, mem);
      writeJSON('s', 'yf_pop_s_' + cfg.id, true);
      beacon(cfg.id, 'view');
    }
    return true;
  }

  function close(pop, byUser) {
    if (!pop || pop !== openPop) return;
    var cfg = pop._cfg;
    pop.classList.remove('is-open');
    var done = function () {
      pop.hidden = true;
      doc.documentElement.classList.remove('yf-mk-lock');
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    };
    if (reduced) done(); else window.setTimeout(done, 420);
    openPop = null;
    if (byUser && !cfg.preview) {
      var mem = readJSON('l', 'yf_pop_' + cfg.id, {});
      mem.c = true;
      writeJSON('l', 'yf_pop_' + cfg.id, mem);
    }
  }

  function clicked(id) {
    var list = readJSON('s', 'yf_pop_clicked', []);
    if (list.indexOf(id) === -1) list.push(id);
    writeJSON('s', 'yf_pop_clicked', list);
  }

  var lastAdd = 0;
  function onAddedToCart() {
    // The theme's shop script fires both its own event and WooCommerce's jQuery one.
    var now = Date.now();
    if (now - lastAdd < 1500) return;
    lastAdd = now;
    var list = readJSON('s', 'yf_pop_clicked', []);
    if (list.length) {
      list.forEach(function (id) { beacon(id, 'conversion'); });
      writeJSON('s', 'yf_pop_clicked', []);
    }
    pops.forEach(function (p) { if (p._cfg.trigger === 'cart') window.setTimeout(function () { open(p); }, 700); });
  }

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function validPhone(v) { return v.replace(/[^\d٠-٩۰-۹]/g, '').length >= 8; }

  function submitLead(form, pop) {
    var cfg = pop._cfg;
    var msg = form.querySelector('[data-yf-lead-msg]');
    var email = form.querySelector('[name="email"]'), phone = form.querySelector('[name="phone"]');
    var consent = form.querySelector('[name="consent"]'), hp = form.querySelector('[name="website"]');
    var ev = email ? email.value.trim() : '', pv = phone ? phone.value.trim() : '';
    var say = function (t) { if (msg) msg.textContent = t || ''; };
    var mode = cfg.capture || 'email';
    if (mode === 'email' && !validEmail(ev)) { say(T.email); email.focus(); return; }
    if (mode === 'whatsapp' && !validPhone(pv)) { say(T.phone); phone.focus(); return; }
    if (mode === 'either' && !validEmail(ev) && !validPhone(pv)) { say(ev ? T.email : T.phone); (email || phone).focus(); return; }
    if (consent && !consent.checked) { say(T.consent); consent.focus(); return; }
    var btn = form.querySelector('[type="submit"]');
    var showDone = function (res) {
      var main = pop.querySelector('[data-yf-pop-main]'), done = pop.querySelector('[data-yf-pop-done]');
      if (!done) return;
      if (res.heading) done.querySelector('[data-yf-done-h]').textContent = res.heading;
      if (res.text) done.querySelector('[data-yf-done-t]').textContent = res.text;
      var codeBox = done.querySelector('[data-yf-done-code]');
      if (res.coupon && codeBox) {
        codeBox.hidden = false;
        codeBox.querySelector('[data-yf-code]').textContent = res.coupon;
        codeBox.querySelector('[data-yf-copy]').setAttribute('data-yf-copy', res.coupon);
      }
      if (main) main.hidden = true;
      done.hidden = false;
      pop.classList.add('is-done');
      done.focus({ preventScroll: true });
    };
    if (cfg.preview) { showDone({ coupon: pop.getAttribute('data-yf-sample') || '' }); return; }
    say(T.sending); if (btn) btn.disabled = true;
    var headers = { 'Content-Type': 'application/json' };
    if (C.nonce) headers['X-WP-Nonce'] = C.nonce;
    fetch((C.rest || '') + 'lead', {
      method: 'POST', credentials: 'same-origin', headers: headers,
      body: JSON.stringify({ id: cfg.id, email: ev, phone: pv, consent: !!(consent && consent.checked), website: hp ? hp.value : '', source: location.href })
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      if (btn) btn.disabled = false;
      if (!res.ok || !res.j || !res.j.ok) { say((res.j && res.j.message) || T.failed); return; }
      say('');
      var mem = readJSON('l', 'yf_pop_' + cfg.id, {}); mem.v = true; writeJSON('l', 'yf_pop_' + cfg.id, mem);
      showDone(res.j);
    }).catch(function () { if (btn) btn.disabled = false; say(T.failed); });
  }

  pops.forEach(function (pop) {
    var cfg;
    try { cfg = JSON.parse(pop.getAttribute('data-yf-pop') || '{}'); } catch (e) { cfg = {}; }
    pop._cfg = cfg;
    // Pull the popup out of any transformed parent so "position: fixed" means the viewport.
    if (pop.parentNode !== doc.body) doc.body.appendChild(pop);

    pop.addEventListener('click', function (e) {
      if (e.target.closest('[data-yf-pop-close]')) { e.preventDefault(); close(pop, true); return; }
      if (e.target.closest('[data-yf-pop-cta]') && !cfg.preview) { beacon(cfg.id, 'click'); clicked(cfg.id); }
    });
    var form = pop.querySelector('[data-yf-lead]');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); submitLead(form, pop); });

    switch (cfg.trigger) {
      case 'now':
        window.setTimeout(function () { open(pop, true); }, 250);
        break;
      case 'delay':
        window.setTimeout(function () { open(pop); }, Math.max(0, (cfg.delay || 0) * 1000));
        break;
      case 'scroll':
        var onScroll = function () {
          var h = doc.documentElement.scrollHeight - window.innerHeight;
          var pct = h > 0 ? (window.scrollY / h) * 100 : 100;
          if (pct >= (cfg.scroll || 40)) { window.removeEventListener('scroll', onScroll); open(pop); }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        break;
      case 'exit':
        if (device() !== 'desktop' || !(window.matchMedia && window.matchMedia('(pointer: fine)').matches)) break;
        var armed = false;
        window.setTimeout(function () { armed = true; }, 3000);
        var onOut = function (e) {
          if (!armed || e.relatedTarget || e.clientY > 8) return;
          if (open(pop)) doc.removeEventListener('mouseout', onOut);
        };
        doc.addEventListener('mouseout', onOut);
        break;
      case 'cart':
        if (cfg.added) window.setTimeout(function () { open(pop); }, 800);
        break;
    }
  });

  // Any element with data-yf-popup="id" opens that popup.
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-yf-popup]');
    if (!t) return;
    var pop = doc.getElementById('yf-pop-' + t.getAttribute('data-yf-popup'));
    if (!pop || !pop._cfg) return;
    e.preventDefault();
    if (openPop && openPop !== pop) close(openPop, false);
    open(pop, true);
  });

  // Esc closes; Tab stays inside a modal popup.
  doc.addEventListener('keydown', function (e) {
    if (!openPop) return;
    if (e.key === 'Escape') { e.preventDefault(); close(openPop, true); return; }
    if (e.key !== 'Tab' || !openPop._cfg.modal) return;
    var f = focusables(openPop.querySelector('.yf-mk-pop__box'));
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (doc.activeElement === first || doc.activeElement === openPop.querySelector('.yf-mk-pop__box'))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!openPop.contains(doc.activeElement)) { e.preventDefault(); first.focus(); }
  });

  // Add-to-cart signals: WooCommerce (jQuery event, when jQuery is on the page),
  // the block cart, and the theme's own shop script.
  if (window.jQuery) window.jQuery(doc.body).on('added_to_cart', onAddedToCart);
  doc.body.addEventListener('wc-blocks_added_to_cart', onAddedToCart);
  doc.addEventListener('yf:added', onAddedToCart);
  doc.addEventListener('yf:added-to-cart', onAddedToCart);
  if (C.added) {
    var list = readJSON('s', 'yf_pop_clicked', []);
    if (list.length) { list.forEach(function (id) { beacon(id, 'conversion'); }); writeJSON('s', 'yf_pop_clicked', []); }
  }
})();
