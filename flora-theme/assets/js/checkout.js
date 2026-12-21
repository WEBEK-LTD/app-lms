/*
 * Yalla Flora — delivery: the promise countdown and the area checker (product
 * pages, [yf_delivery_checker]), and the step-by-step gift checkout.
 * Vanilla JS. On the checkout page only, totals are refreshed through
 * WooCommerce's own jQuery event (update_checkout), since its checkout script
 * is built on jQuery.
 */
(function () {
  'use strict';
  var D = window.yfDelivery;
  if (!D) return;
  var T = D.i18n || {};

  // ---------- helpers ----------
  function fmt(s) {
    var args = Array.prototype.slice.call(arguments, 1), i = 0;
    return String(s || '').replace(/%(?:(\d+)\$)?[sd]/g, function (m, n) { var v = n ? args[n - 1] : args[i++]; return v === undefined ? '' : String(v); });
  }
  function duration(min) {
    min = Math.max(1, Math.round(min));
    var h = Math.floor(min / 60), m = min % 60;
    if (h && m) return fmt(T.h, h, m);
    if (h) return fmt(T.hOnly, h);
    return fmt(T.min, m);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function api(route, params) {
    var q = [];
    params.lang = D.lang;
    Object.keys(params).forEach(function (k) { q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k])); });
    return fetch(D.rest + route + (D.rest.indexOf('?') === -1 ? '?' : '&') + q.join('&'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); });
  }
  function children(path) {
    var list = D.zones || [];
    if (!path) return list;
    var ids = path.split('/');
    for (var i = 0; i < ids.length; i++) {
      var found = null;
      for (var j = 0; j < list.length; j++) if (list[j].id === ids[i]) found = list[j];
      if (!found) return [];
      if (i === ids.length - 1) return found.children || [];
      list = found.children || [];
    }
    return [];
  }
  function node(path) {
    var ids = (path || '').split('/'), list = D.zones || [], found = null;
    for (var i = 0; i < ids.length; i++) {
      found = null;
      for (var j = 0; j < list.length; j++) if (list[j].id === ids[i]) found = list[j];
      if (!found) return null;
      list = found.children || [];
    }
    return found;
  }
  function fill(select, items, placeholder, value) {
    select.innerHTML = '';
    var o = el('option', '', placeholder); o.value = ''; select.appendChild(o);
    items.forEach(function (n) { var op = el('option', '', n.name); op.value = n.id; if (n.id === value) op.selected = true; select.appendChild(op); });
  }

  // ---------- 1. promise countdown ----------
  var promises = document.querySelectorAll('[data-yf-promise][data-deadline]');
  if (promises.length) {
    var tick = function () {
      Array.prototype.forEach.call(promises, function (p) {
        var off = (parseInt(p.getAttribute('data-now'), 10) || 0) - Date.now() / 1000;
        var left = parseInt(p.getAttribute('data-deadline'), 10) - (Date.now() / 1000 + off);
        var t = p.querySelector('[data-yf-promise-text]');
        if (!t) return;
        if (left <= 0) {
          var after = p.getAttribute('data-after');
          if (after) t.textContent = after; else p.hidden = true;
          p.removeAttribute('data-deadline');
        } else {
          t.textContent = fmt(p.getAttribute('data-tpl'), duration(Math.ceil(left / 60)));
        }
      });
    };
    tick();
    setInterval(tick, 30000);
  }

  // ---------- 2. area checker ----------
  Array.prototype.forEach.call(document.querySelectorAll('[data-yf-checker]'), function (box) {
    var sels = [0, 1, 2].map(function (d) { return box.querySelector('[data-yf-chk-select="' + d + '"]'); });
    var rows = [0, 1, 2].map(function (d) { return box.querySelector('[data-yf-chk-level="' + d + '"]'); });
    var out = box.querySelector('[data-yf-checker-out]');
    var ph = [T.chooseCtry, T.chooseCity, T.chooseArea], seq = 0;
    var start = (D.zone || '').split('/');
    if (!(D.zones || []).length) return;
    function pathTo(depth) { var p = []; for (var i = 0; i <= depth; i++) { if (!sels[i].value) break; p.push(sels[i].value); } return p.join('/'); }
    function level(depth, value) {
      var items = depth === 0 ? D.zones : children(pathTo(depth - 1));
      fill(sels[depth], items, ph[depth], value);
      rows[depth].hidden = !items.length || (depth === 0 && items.length === 1);
      if (depth === 0 && items.length === 1) sels[0].value = items[0].id;
      for (var d = depth + 1; d < 3; d++) { rows[d].hidden = true; sels[d].innerHTML = ''; }
    }
    function quote() {
      var depth = sels[2].value ? 2 : (sels[1].value ? 1 : -1);
      out.innerHTML = '';
      if (depth < 1) return;
      var path = pathTo(depth), my = ++seq;
      out.appendChild(el('p', 'yf-dlv-checker__wait', T.loading));
      api('quote', { zone: path }).then(function (q) {
        if (my !== seq) return;
        out.innerHTML = '';
        var price = el('p', 'yf-dlv-checker__price');
        price.appendChild(el('span', 'yf-dlv-checker__k', T.delivery));
        price.appendChild(el('b', 'yf-price', q.complete ? q.priceText : fmt(T.from, q.priceText)));
        out.appendChild(price);
        if (q.freeOver) out.appendChild(el('p', 'yf-dlv-checker__sub', fmt(T.freeOver, q.freeOver)));
        if (q.minOrder) out.appendChild(el('p', 'yf-dlv-checker__sub', fmt(T.minOrder, q.minOrder)));
        out.appendChild(el('p', 'yf-tag yf-dlv-checker__when', q.earliest));
        if (q.note) out.appendChild(el('p', 'yf-dlv-checker__note', q.note));
      }).catch(function (e) {
        if (my !== seq) return;
        out.innerHTML = '';
        out.appendChild(el('p', 'yf-notice yf-notice--error', (e && e.message) || T.failed));
      });
    }
    sels.forEach(function (s, d) {
      s.addEventListener('change', function () {
        if (d < 2) level(d + 1, '');
        quote();
      });
    });
    level(0, start[0] || '');
    if (sels[0].value) { level(1, start[1] || ''); if (sels[1].value) level(2, start[2] || ''); }
    quote();
  });

  // ---------- 3. the checkout ----------
  var root = document.querySelector('[data-yf-checkout]');
  var C = window.yfCheckout;
  if (!root || !C) return;
  root.classList.add('is-js');
  var form = root.querySelector('form.checkout');
  var updTimer = null;
  function refresh() {
    clearTimeout(updTimer);
    updTimer = setTimeout(function () { if (window.jQuery) window.jQuery(document.body).trigger('update_checkout'); }, 250);
  }
  function val(name) { var f = form.querySelector('[name="' + name + '"]'); return f ? String(f.value || '').trim() : ''; }

  // --- steps: one at a time ---
  // Every step stays in the one form (WooCommerce sends all the fields
  // together); only the step in hand shows. Continue checks it and moves on,
  // Back and the rail go back, the last step lists the answers with an Edit
  // beside each. Moves go into the browser history, so the phone's back
  // button steps back too.
  var steps = Array.prototype.slice.call(root.querySelectorAll('[data-yf-step]')).filter(function (s) { return s.getAttribute('data-yf-step') !== 'pay'; });
  var pay = root.querySelector('[data-yf-step="pay"]');
  var all = pay ? steps.concat([pay]) : steps.slice();
  var rail = {};
  var railBox = root.querySelector('.yf-co__rail');
  var intro = root.querySelector('.yf-co__intro');
  var wide = window.matchMedia ? window.matchMedia('(min-width: 900px)') : null;
  Array.prototype.forEach.call(root.querySelectorAll('[data-yf-rail]'), function (li) { rail[li.getAttribute('data-yf-rail')] = li; });
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = -1, paySeen = false;
  var live = el('p', 'screen-reader-text');
  live.setAttribute('aria-live', 'polite');
  root.appendChild(live);
  root.classList.add('is-wizard');
  function stepId(s) { return s.getAttribute('data-yf-step'); }
  function indexOf(id) { for (var i = 0; i < all.length; i++) { if (stepId(all[i]) === id) return i; } return -1; }
  function hashStep() { var h = String(window.location.hash || ''); return h.indexOf('#yf-step-') === 0 ? indexOf(h.slice(9)) : -1; }
  function checkStep(s, mark) {
    var problems = [];
    Array.prototype.forEach.call(s.querySelectorAll('.form-row, .yf-zone__level'), function (row) {
      if (row.closest('[hidden]') || row.hidden) return;
      var acc = form.querySelector('#createaccount');
      if (acc && !acc.checked && row.closest('div.create-account')) return;
      var f = row.querySelector('input:not([type=hidden]), select:not(.yf-cc), textarea');
      if (!f) return;
      var v = f.type === 'checkbox' ? (f.checked ? '1' : '') : String(f.value || '').trim(), msg = '';
      if (row.classList.contains('validate-required') && !v) msg = T.required;
      else if (v && row.classList.contains('validate-email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = T.email;
      else if (v && row.classList.contains('validate-phone')) { var dg = v.replace(/\D/g, ''); if (dg.length < 6 || dg.length > 15) msg = T.phone; }
      if (mark) {
        row.classList.toggle('woocommerce-invalid', !!msg);
        row.classList.toggle('woocommerce-validated', !msg && !!v);
        f.setAttribute('aria-invalid', msg ? 'true' : 'false');
      }
      if (msg) problems.push({ field: f, msg: msg });
    });
    var id = stepId(s);
    if (id === 'where' && !zoneComplete()) problems.push({ field: s.querySelector('[data-yf-zone-select]:not([disabled])'), msg: T.zone });
    if (id === 'when' && !whenComplete()) problems.push({ field: s.querySelector('[data-yf-card]:not([disabled])'), msg: T.when });
    return problems;
  }
  // A phone number as the order keeps it: the calling code in front, unless one was typed.
  function phoneText(name) {
    var f = form.querySelector('[name="' + name + '"]');
    var v = f ? String(f.value || '').trim() : '';
    if (!v || /^(\+|00)/.test(v.replace(/[\s().\/-]/g, ''))) return v;
    var box = f.closest('.yf-phone'), sel = box ? box.querySelector('select.yf-cc') : null;
    var o = sel && sel.selectedIndex > -1 ? sel.options[sel.selectedIndex] : null;
    var dial = o ? o.getAttribute('data-dial') : '';
    // The mark keeps the "+" before the digits on right-to-left pages; the code stays on the number's line.
    return dial ? '\u200E+' + dial + '\u00A0' + v.replace(/^0+/, '') : v;
  }
  function summary(s) {
    var id = stepId(s), parts = [];
    if (id === 'from') parts = [[val('billing_first_name'), val('billing_last_name')].join(' ').trim(), phoneText('billing_phone')];
    else if (id === 'to') parts = [val('shipping_first_name'), phoneText('shipping_phone')];
    else if (id === 'where') parts = [zoneLabel(), val('shipping_address_1')];
    else if (id === 'when') parts = [whenLabel().replace(/\s*–\s*/g, '\u2060–\u2060')]; // a time range never splits at its dash
    else if (id === 'card') { var m = val('yf_gift_message'); parts = [m ? (m.length > 70 ? m.slice(0, 70) + '…' : m) : '—']; }
    return parts.filter(Boolean).join(' · ');
  }
  function showErr(s, problems) {
    var box = s.querySelector('[data-yf-step-err]');
    if (!box) return;
    box.hidden = !problems.length;
    box.textContent = problems.length ? problems[0].msg : '';
  }
  // The first step, up to `upto`, that is not complete yet (-1: none).
  function firstGap(upto) {
    for (var j = 0; j < Math.min(upto, steps.length); j++) { if (checkStep(steps[j], false).length) return j; }
    return -1;
  }
  function drawRail() {
    all.forEach(function (s, j) {
      var r = rail[stepId(s)];
      if (!r) return;
      var on = j === cur;
      r.classList.toggle('is-current', on);
      r.classList.toggle('is-done', !on && s.classList.contains('is-done'));
      r.classList.toggle('is-ahead', j > cur && !s.classList.contains('is-done'));
      var a = r.querySelector('a');
      if (!a) return;
      if (on) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
  }
  // A rail that scrolls sideways (a phone) keeps the step in hand in view.
  function railToCurrent(smooth) {
    var li = cur !== -1 ? rail[stepId(all[cur])] : null;
    if (!railBox || !li || railBox.scrollWidth <= railBox.clientWidth + 1) return;
    var a = li.getBoundingClientRect(), b = railBox.getBoundingClientRect();
    var d = (a.left + a.width / 2) - (b.left + b.width / 2);
    if (Math.abs(d) < 2) return;
    try { railBox.scrollBy({ left: d, behavior: smooth && !calm ? 'smooth' : 'auto' }); } catch (e) { railBox.scrollLeft += d; }
  }
  function drawReview() {
    var box = pay ? pay.querySelector('[data-yf-review]') : null;
    if (!box) return;
    steps.forEach(function (s) {
      var v = box.querySelector('[data-yf-review-row="' + stepId(s) + '"] [data-yf-review-v]');
      if (v) v.textContent = summary(s) || '—';
    });
    box.hidden = false;
  }
  // Shows step i. how.push: add a history entry (prev: the step left);
  // how.quiet: no scrolling or focus (the first draw).
  function go(i, how) {
    how = how || {};
    if (i < 0 || i >= all.length) return;
    var was = cur;
    cur = i;
    root.setAttribute('data-yf-dir', was !== -1 && i < was ? 'back' : 'fwd');
    all.forEach(function (s, j) {
      s.classList.toggle('is-current', j === i);
      s.classList.toggle('is-open', j === i);
    });
    var s = all[i];
    root.classList.toggle('is-at-pay', s === pay);
    root.classList.toggle('is-later', i > 0);
    Array.prototype.forEach.call(s.querySelectorAll('[data-yf-back]'), function (b) { b.hidden = i === 0; });
    var payFoot = pay ? pay.querySelector('[data-yf-pay-foot]') : null;
    if (payFoot) payFoot.hidden = all.length < 2;
    if (s === pay) {
      drawReview();
      // The totals, once everything is in (zone, day and time can change them).
      if (!paySeen) { paySeen = true; refresh(); }
    }
    drawRail();
    railToCurrent(!how.quiet);
    var title = s.querySelector('.yf-step__title');
    live.textContent = fmt(T.stepOf, i + 1, all.length) + (title ? ' · ' + title.textContent.trim() : '');
    if (how.push && window.history && window.history.pushState) {
      // Same address (no #fragment: going back to one would blur the step's title).
      try { window.history.pushState({ yfStep: stepId(s), yfPrev: was !== -1 ? stepId(all[was]) : '' }, '', window.location.href); } catch (e) { /* a sandboxed page */ }
    }
    if (how.quiet) return;
    // The rail and the step under it come into view together (the step alone when the rail is hidden);
    // the title above them too on a wide screen, and on a phone's first step (later ones fold it away).
    var mark = railBox && railBox.getClientRects().length ? railBox : s;
    var room = wide && wide.matches ? 0.45 : (i === 0 ? 0.6 : 0);
    if (mark === railBox && intro && room && intro.getBoundingClientRect().height < window.innerHeight * room) mark = intro;
    var top = mark.getBoundingClientRect().top;
    var snap = parseFloat(window.getComputedStyle(mark).scrollMarginTop) || 96;
    if (top < snap - 8 || top > window.innerHeight * 0.4) {
      window.scrollTo({ top: Math.max(0, top + window.pageYOffset - snap), behavior: calm ? 'auto' : 'smooth' });
    }
    if (title) {
      title.setAttribute('tabindex', '-1');
      try { title.focus({ preventScroll: true }); } catch (e) { title.focus(); }
    }
  }
  // Back: through the history when the step before is the entry before.
  function back() {
    if (cur <= 0) return;
    var st = window.history.state;
    if (st && st.yfStep === stepId(all[cur]) && st.yfPrev === stepId(all[cur - 1])) { window.history.back(); return; }
    go(cur - 1, { push: true });
  }
  steps.forEach(function (s, i) {
    var next = s.querySelector('[data-yf-next]');
    if (next) next.addEventListener('click', function () {
      var p = checkStep(s, true);
      showErr(s, p);
      if (p.length) { s.classList.remove('is-done'); drawRail(); if (p[0].field) p[0].field.focus(); return; }
      s.classList.add('is-done');
      recap();
      go(i + 1, { push: true });
    });
    var edit = s.querySelector('[data-yf-edit]');
    if (edit) edit.addEventListener('click', function () { go(i, { push: true }); });
    s.addEventListener('input', function () { showErr(s, []); });
  });
  // The last step's Continue leads to the review and payment.
  var lastNext = steps.length ? steps[steps.length - 1].querySelector('[data-yf-next-t]') : null;
  if (lastNext && pay && T.toPay) lastNext.textContent = T.toPay;
  Array.prototype.forEach.call(root.querySelectorAll('[data-yf-back]'), function (b) { b.addEventListener('click', back); });
  Array.prototype.forEach.call(root.querySelectorAll('[data-yf-goto]'), function (b) {
    b.addEventListener('click', function () { var i = indexOf(b.getAttribute('data-yf-goto')); if (i !== -1) go(i, { push: true }); });
  });
  Object.keys(rail).forEach(function (k) {
    var a = rail[k].querySelector('a');
    if (!a) return;
    a.addEventListener('click', function (e) {
      var i = indexOf(k);
      if (i === -1) return;
      e.preventDefault();
      if (i === cur) return;
      // Never past a step that is not complete: stop there and say what is missing.
      var gap = firstGap(i);
      if (gap !== -1) {
        steps[gap].classList.remove('is-done');
        if (gap !== cur) go(gap, { push: true }); else drawRail();
        showErr(steps[gap], checkStep(steps[gap], true));
        return;
      }
      for (var j = 0; j < Math.min(i, steps.length); j++) steps[j].classList.add('is-done');
      go(i, { push: true });
    });
  });
  window.addEventListener('popstate', function (e) {
    var st = e.state;
    var i = st && st.yfStep ? indexOf(st.yfStep) : hashStep();
    if (i === -1) return;
    var gap = firstGap(i);
    go(gap !== -1 ? gap : i);
  });
  function startSteps() {
    var gap = firstGap(steps.length);
    steps.forEach(function (s, i) { if (gap === -1 || i < gap) s.classList.add('is-done'); });
    var start = gap === -1 ? steps.length - 1 : gap;
    // A reload on a step's address comes back to it when the steps before are complete.
    var h = hashStep();
    if (h !== -1 && (gap === -1 || h <= gap)) start = h;
    go(start, { quiet: true });
    // The steps bring their own top into view; the browser's own scroll memory would fight it.
    if (window.history && 'scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState({ yfStep: stepId(all[start]), yfPrev: '' }, '', window.location.href); } catch (e) { /* a sandboxed page */ }
    }
  }
  // An order WooCommerce turned down: back to the step with the field it names.
  if (window.jQuery) {
    window.jQuery(document.body).on('checkout_error', function () {
      var group = form.querySelector('.woocommerce-NoticeGroup-checkout');
      var li = form.querySelector('.woocommerce-NoticeGroup-checkout li[data-id], .woocommerce-error li[data-id]');
      var f = li ? document.getElementById(li.getAttribute('data-id')) : null;
      var s = f ? f.closest('[data-yf-step]') : null;
      if (!s || s === pay) return;
      var problems = checkStep(s, true);
      s.classList.remove('is-done');
      var row = f.closest('.form-row');
      if (row) row.classList.add('woocommerce-invalid');
      // The step's own words when it can see the problem, WooCommerce's otherwise.
      showErr(s, problems.length ? problems : [{ msg: li.textContent.trim() }]);
      // One refusal, now said in its step: the note above would repeat it.
      if (group && group.querySelectorAll('li').length === 1 && group.parentNode) group.parentNode.removeChild(group);
      // WooCommerce is scrolling to its note; the step brings itself into view instead.
      window.jQuery('html, body').stop(true);
      go(indexOf(stepId(s)), { push: true });
    });
  }

  // --- where: zone selects ---
  var zoneBox = root.querySelector('[data-yf-zone]');
  var zsel = zoneBox ? [0, 1, 2].map(function (d) { return zoneBox.querySelector('[data-yf-zone-select="' + d + '"]'); }) : [];
  var zrow = zoneBox ? [0, 1, 2].map(function (d) { return zoneBox.querySelector('[data-yf-level="' + d + '"]'); }) : [];
  var zpath = zoneBox ? zoneBox.querySelector('[data-yf-zone-path]') : null;
  var zinfo = zoneBox ? zoneBox.querySelector('[data-yf-zone-info]') : null;
  var zph = [T.chooseCtry, T.chooseCity, T.chooseArea];
  function zPath(depth) { var p = []; for (var i = 0; i <= (depth === undefined ? 2 : depth); i++) { if (!zsel[i] || !zsel[i].value) break; p.push(zsel[i].value); } return p.join('/'); }
  function zoneComplete() { var p = zPath(); return !!p && p.split('/').length >= 2 && !children(p).length; }
  function zoneLabel() { var names = []; zsel.forEach(function (s, i) { if (s && s.value && i > 0) names.push(s.options[s.selectedIndex].text); }); return names.reverse().join(T.sep || ', '); }
  function zoneLevel(depth) {
    var items = children(zPath(depth - 1));
    fill(zsel[depth], items, zph[depth], '');
    zrow[depth].hidden = !items.length;
    for (var d = depth + 1; d < 3; d++) { zrow[d].hidden = true; fill(zsel[d], [], zph[d], ''); }
  }
  function zoneInfo() {
    if (!zinfo) return;
    zinfo.innerHTML = '';
    var p = zPath(), n = p && p.split('/').length >= 2 ? node(p) : null;
    zinfo.hidden = !n;
    if (!n) return;
    var line = el('p', 'yf-zone__price');
    line.appendChild(el('span', 'yf-zone__k', T.delivery));
    line.appendChild(el('b', 'yf-price', zoneComplete() ? n.priceText : fmt(T.from, n.priceText)));
    if (n.freeText) line.appendChild(el('span', 'yf-zone__free', fmt(T.freeOver, n.freeText)));
    zinfo.appendChild(line);
    if (n.minText) {
      var low = (C.cartValue || 0) < n.minOrder;
      zinfo.appendChild(el('p', 'yf-zone__min' + (low ? ' is-low' : ''), low ? fmt(T.minWarn, n.minText) : fmt(T.minOrder, n.minText)));
    }
    if (n.note) zinfo.appendChild(el('p', 'yf-zone__note', n.note));
  }
  function zoneChanged(silent) {
    var p = zoneComplete() ? zPath() : '';
    if (zpath) zpath.value = p;
    var country = node(zPath(0));
    var sc = form.querySelector('#shipping_country'), bc = form.querySelector('#billing_country'), city = form.querySelector('#shipping_city');
    if (country && country.code) { if (sc) sc.value = country.code; if (bc) bc.value = country.code; }
    if (city) city.value = zoneLabel();
    zoneInfo();
    recap();
    loadDays(p, silent);
    if (!silent) refresh();
  }
  zsel.forEach(function (s, d) {
    if (!s) return;
    s.addEventListener('change', function () {
      if (d < 2) zoneLevel(d + 1);
      var row = zrow[d]; if (row) row.classList.remove('woocommerce-invalid');
      zoneChanged(false);
    });
  });

  // --- when: cards, calendar, slots ---
  var when = root.querySelector('[data-yf-when]');
  var dateIn = form.querySelector('[data-yf-date]'), slotIn = form.querySelector('[data-yf-slot]');
  var W = { zone: '', days: null, map: {}, slots: null, ready: false, month: null, mode: '', lead: Math.max(0, parseInt(C.lead, 10) || 0) };
  // The basket's extra preparation time (minutes), so the picker offers only what the checkout accepts.
  function withLead(p) { if (W.lead > 0) p.lead = W.lead; return p; }
  var cards = when ? Array.prototype.slice.call(when.querySelectorAll('[data-yf-card]')) : [];
  var cal = when ? when.querySelector('[data-yf-cal]') : null;
  var slotsWrap = when ? when.querySelector('[data-yf-slots-wrap]') : null;
  var slotsBox = when ? when.querySelector('[data-yf-slots]') : null;
  var slotsTitle = when ? when.querySelector('[data-yf-slots-title]') : null;
  var hint = when ? when.querySelector('[data-yf-when-hint]') : null;
  var msg = when ? when.querySelector('[data-yf-when-msg]') : null;
  var daySeq = 0, slotSeq = 0;
  function whenComplete() {
    if (!when) return true;
    if (!dateIn.value || !W.map[dateIn.value] || !W.map[dateIn.value].open || !W.ready) return false;
    return !W.slots || !W.slots.length || !!slotIn.value;
  }
  // Calendar arrows, built as nodes (no HTML strings).
  function chevron(d) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '18'); svg.setAttribute('height', '18'); svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.5'); svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(NS, 'path'); path.setAttribute('d', d); svg.appendChild(path);
    return svg;
  }

  function whenLabel() {
    if (!dateIn) return '';
    var d = W.map[dateIn.value];
    if (!d) return '';
    var s = slotIn ? (W.slots || []).filter(function (x) { return x.id === slotIn.value; })[0] : null;
    return d.label + (s ? (T.sep || ', ') + s.label : '');
  }
  function setCard(k) {
    W.mode = k;
    cards.forEach(function (c) { var on = c.getAttribute('data-yf-card') === k; c.setAttribute('aria-checked', on ? 'true' : 'false'); c.classList.toggle('is-on', on); });
  }
  function loadDays(zone, silent) {
    if (!when) return;
    W.zone = zone;
    var my = ++daySeq;
    if (!zone) {
      W.days = null; W.map = {};
      if (hint) hint.hidden = false;
      cards.forEach(function (c) { c.disabled = true; c.querySelector('[data-yf-card-v]').textContent = ' '; });
      cal.hidden = true; slotsWrap.hidden = true;
      return;
    }
    if (hint) hint.hidden = true;
    msg.textContent = T.loading;
    return api('days', withLead({ zone: zone })).then(function (r) {
      if (my !== daySeq) return;
      msg.textContent = '';
      W.days = r.days || [];
      W.map = {};
      W.days.forEach(function (d) { W.map[d.date] = d; });
      var today = W.days[0], tomorrow = W.days[1], later = W.days.filter(function (d, i) { return i >= 2 && d.open; })[0];
      cards.forEach(function (c) {
        var k = c.getAttribute('data-yf-card'), v = c.querySelector('[data-yf-card-v]'), d = k === 'today' ? today : (k === 'tomorrow' ? tomorrow : later);
        var ok = !!(d && d.open);
        c.disabled = !ok;
        if (k === 'pick') {
          c.disabled = !later && !(today && today.open) && !(tomorrow && tomorrow.open);
          v.textContent = later ? fmt(T.from, later.label) : T.unavailable;
        } else {
          v.textContent = ok ? (d.first ? fmt(T.next, d.first) + (d.firstFee ? ' ' + d.firstFee : '') : T.noSlots) : T.unavailable;
          c.title = ok ? '' : (d && d.message) || '';
        }
      });
      // Keep the visitor's day when it is still open.
      var keep = dateIn.value && W.map[dateIn.value] && W.map[dateIn.value].open ? dateIn.value : '';
      if (keep) {
        var idx = W.days.indexOf(W.map[keep]);
        chooseDate(keep, idx === 0 ? 'today' : (idx === 1 ? 'tomorrow' : 'pick'), true);
        cal.hidden = W.mode !== 'pick';
        if (W.mode === 'pick') { W.month = keep.slice(0, 7); drawCal(); }
      } else {
        dateIn.value = ''; slotIn.value = '';
        setCard('');
        cal.hidden = true; slotsWrap.hidden = true;
        if (!silent) refresh();
      }
    }).catch(function (e) {
      if (my !== daySeq) return;
      msg.textContent = (e && e.message) || T.failed;
    });
  }
  function chooseDate(date, mode, keepSlot) {
    setCard(mode);
    var changed = dateIn.value !== date;
    dateIn.value = date;
    if (changed && !keepSlot) slotIn.value = '';
    W.slots = null;
    W.ready = false;
    var d = W.map[date];
    msg.textContent = d && !d.open ? (d.message || '') : '';
    if (d && d.slots) renderSlots(d);
    else loadSlots(date);
    recap();
    if (changed) refresh();
  }
  function loadSlots(date) {
    var my = ++slotSeq;
    slotsWrap.hidden = false;
    slotsBox.innerHTML = '';
    slotsBox.appendChild(el('span', 'yf-skel yf-slots__skel'));
    api('slots', withLead({ zone: W.zone, date: date })).then(function (d) {
      if (my !== slotSeq || dateIn.value !== date) return;
      W.map[date] = Object.assign({}, W.map[date] || {}, d);
      renderSlots(d);
    }).catch(function (e) {
      if (my !== slotSeq) return;
      slotsBox.innerHTML = '';
      msg.textContent = (e && e.message) || T.failed;
    });
  }
  function renderSlots(d) {
    W.slots = d.slots || [];
    W.ready = true;
    slotsWrap.hidden = false;
    slotsTitle.textContent = d.label + (d.special ? ' · ' + d.special + (d.specialFee ? ' ' + d.specialFee : '') : '');
    slotsBox.innerHTML = '';
    if (!d.open) { msg.textContent = d.message || ''; return; }
    if (!W.slots.length) { slotsBox.appendChild(el('p', 'yf-slots__any', T.noSlots)); slotIn.value = ''; recap(); return; }
    var current = slotIn.value, stillOk = false;
    W.slots.forEach(function (s) {
      var b = el('button', 'yf-slot');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('data-slot', s.id);
      b.appendChild(el('span', 'yf-slot__t', s.label));
      var sub = !s.available ? (s.full ? T.full : T.unavailable) : (s.remaining !== null && s.remaining <= 5 ? fmt(T.left, s.remaining) : '');
      if (sub) b.appendChild(el('span', 'yf-slot__s', sub));
      if (s.feeText && s.available) b.appendChild(el('span', 'yf-slot__fee', s.feeText));
      if (!s.available) { b.setAttribute('aria-disabled', 'true'); b.classList.add('is-off'); }
      var on = s.available && s.id === current;
      if (on) stillOk = true;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.classList.toggle('is-on', on);
      b.tabIndex = -1;
      slotsBox.appendChild(b);
    });
    if (!stillOk) slotIn.value = '';
    var focusable = slotsBox.querySelector('.yf-slot.is-on') || slotsBox.querySelector('.yf-slot:not(.is-off)');
    if (focusable) focusable.tabIndex = 0;
    recap();
  }
  function pickSlot(b) {
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    Array.prototype.forEach.call(slotsBox.querySelectorAll('.yf-slot'), function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; });
    slotIn.value = b.getAttribute('data-slot');
    msg.textContent = '';
    recap();
    refresh();
    var s = when.closest('[data-yf-step]'); if (s) showErr(s, []);
  }
  if (slotsBox) {
    slotsBox.addEventListener('click', function (e) { pickSlot(e.target.closest('.yf-slot')); });
    slotsBox.addEventListener('keydown', function (e) {
      var all = Array.prototype.slice.call(slotsBox.querySelectorAll('.yf-slot:not(.is-off)')), i = all.indexOf(document.activeElement);
      if (i === -1) return;
      var rtl = document.documentElement.dir === 'rtl', fwd = rtl ? 'ArrowLeft' : 'ArrowRight', back = rtl ? 'ArrowRight' : 'ArrowLeft';
      var j = e.key === fwd || e.key === 'ArrowDown' ? i + 1 : (e.key === back || e.key === 'ArrowUp' ? i - 1 : -2);
      if (j === -2) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pickSlot(all[i]); } return; }
      e.preventDefault();
      j = (j + all.length) % all.length;
      all[i].tabIndex = -1; all[j].tabIndex = 0; all[j].focus();
    });
  }
  cards.forEach(function (c) {
    c.addEventListener('click', function () {
      if (c.disabled || !W.days) return;
      var k = c.getAttribute('data-yf-card');
      if (k === 'today') { cal.hidden = true; chooseDate(W.days[0].date, 'today'); }
      else if (k === 'tomorrow') { cal.hidden = true; chooseDate(W.days[1].date, 'tomorrow'); }
      else {
        setCard('pick');
        cal.hidden = false;
        var target = dateIn.value || (W.days.filter(function (d, i) { return i >= 2 && d.open; })[0] || {}).date || C.today;
        W.month = target.slice(0, 7);
        drawCal();
        var b = cal.querySelector('.yf-cal__d.is-on') || cal.querySelector('.yf-cal__d:not([aria-disabled="true"])');
        if (b) b.focus();
      }
    });
  });
  // The basket changed on this page: WooCommerce's order review brings the
  // new preparation time (.yf-cart-lead); offer the days and times again.
  if (when && window.jQuery) {
    window.jQuery(document.body).on('updated_checkout', function () {
      var m = document.querySelector('.yf-cart-lead');
      var lead = m ? Math.max(0, parseInt(m.getAttribute('data-lead'), 10) || 0) : W.lead;
      if (lead === W.lead) return;
      W.lead = lead;
      if (!W.zone) return;
      var before = dateIn.value + '|' + slotIn.value;
      var p = loadDays(W.zone, true);
      if (p) p.then(function () { if (dateIn.value + '|' + slotIn.value !== before) refresh(); });
    });
  }

  // --- the calendar ---
  function ymd(y, m, d) { return y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; }
  function drawCal() {
    if (!cal || !W.month) return;
    var y = parseInt(W.month.slice(0, 4), 10), m = parseInt(W.month.slice(5, 7), 10);
    var first = new Date(Date.UTC(y, m - 1, 1)), daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var lead = (first.getUTCDay() - (C.firstDay || 0) + 7) % 7;
    var minMonth = C.today.slice(0, 7), last = W.days && W.days.length ? W.days[W.days.length - 1].date.slice(0, 7) : minMonth;
    cal.innerHTML = '';
    var head = el('div', 'yf-cal__head');
    var prev = el('button', 'yf-cal__nav yf-flip'); prev.type = 'button'; prev.setAttribute('aria-label', T.prevMonth); prev.appendChild(chevron('M15 5l-7 7 7 7'));
    var next = el('button', 'yf-cal__nav yf-flip'); next.type = 'button'; next.setAttribute('aria-label', T.nextMonth); next.appendChild(chevron('M9 5l7 7-7 7'));
    prev.disabled = W.month <= minMonth; next.disabled = W.month >= last;
    prev.addEventListener('click', function () { shiftMonth(-1); });
    next.addEventListener('click', function () { shiftMonth(1); });
    var title = el('p', 'yf-cal__title', (C.months[m - 1] || m) + ' ' + y);
    title.setAttribute('aria-live', 'polite');
    head.appendChild(prev); head.appendChild(title); head.appendChild(next);
    cal.appendChild(head);
    var grid = el('div', 'yf-cal__grid');
    grid.setAttribute('role', 'grid');
    var wk = el('div', 'yf-cal__row yf-cal__wk'); wk.setAttribute('role', 'row');
    for (var w = 0; w < 7; w++) { var c = el('span', 'yf-cal__wd', C.weekdays[(w + (C.firstDay || 0)) % 7]); c.setAttribute('role', 'columnheader'); wk.appendChild(c); }
    grid.appendChild(wk);
    var row = el('div', 'yf-cal__row'); row.setAttribute('role', 'row');
    for (var i = 0; i < lead; i++) { var b0 = el('span', 'yf-cal__x'); b0.setAttribute('role', 'gridcell'); row.appendChild(b0); }
    for (var d = 1; d <= daysIn; d++) {
      var date = ymd(y, m, d), info = W.map[date];
      var cell = el('span', ''); cell.setAttribute('role', 'gridcell');
      var b = el('button', 'yf-cal__d', String(d));
      b.type = 'button';
      b.setAttribute('data-date', date);
      if (info) b.setAttribute('aria-label', info.label + (info.special ? (T.sep || ', ') + info.special : ''));
      var ok = !!(info && info.open);
      if (!ok) b.setAttribute('aria-disabled', 'true');
      if (info && info.special) { b.classList.add('is-special'); b.title = info.special + (info.specialFee ? ' ' + info.specialFee : ''); }
      if (date === C.today) b.classList.add('is-today');
      var on = date === dateIn.value;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      cell.appendChild(b); row.appendChild(cell);
      if ((lead + d) % 7 === 0) { grid.appendChild(row); row = el('div', 'yf-cal__row'); row.setAttribute('role', 'row'); }
    }
    if (row.childNodes.length) grid.appendChild(row);
    cal.appendChild(grid);
    if (!cal.querySelector('.yf-cal__d[tabindex="0"]')) { var f = cal.querySelector('.yf-cal__d:not([aria-disabled="true"])'); if (f) f.tabIndex = 0; }
  }
  function shiftMonth(by) {
    var y = parseInt(W.month.slice(0, 4), 10), m = parseInt(W.month.slice(5, 7), 10) + by;
    if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
    W.month = y + '-' + (m < 10 ? '0' : '') + m;
    drawCal();
  }
  if (cal) {
    cal.addEventListener('click', function (e) {
      var b = e.target.closest('.yf-cal__d');
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      var date = b.getAttribute('data-date'), idx = W.days ? W.days.indexOf(W.map[date]) : -1;
      chooseDate(date, idx === 0 ? 'today' : (idx === 1 ? 'tomorrow' : 'pick'));
      if (idx > 1) setCard('pick');
      drawCal();
      var nb = cal.querySelector('.yf-cal__d.is-on'); if (nb) nb.focus();
    });
    cal.addEventListener('keydown', function (e) {
      var b = e.target.closest('.yf-cal__d');
      if (!b) return;
      var rtl = document.documentElement.dir === 'rtl';
      var moves = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 7, ArrowUp: -7 };
      if (!(e.key in moves)) return;
      e.preventDefault();
      var dt = b.getAttribute('data-date'), t = new Date(Date.UTC(+dt.slice(0, 4), +dt.slice(5, 7) - 1, +dt.slice(8, 10) + moves[e.key]));
      var nd = ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
      if (!W.map[nd]) return;
      if (nd.slice(0, 7) !== W.month) { W.month = nd.slice(0, 7); drawCal(); }
      var target = cal.querySelector('.yf-cal__d[data-date="' + nd + '"]');
      if (target) { Array.prototype.forEach.call(cal.querySelectorAll('.yf-cal__d'), function (x) { x.tabIndex = -1; }); target.tabIndex = 0; target.focus(); }
    });
  }

  // --- the card ---
  var cardw = root.querySelector('[data-yf-cardw]');
  if (cardw) {
    var input = cardw.querySelector('[data-yf-msg]'), prev = cardw.querySelector('[data-yf-preview]'), sign = cardw.querySelector('[data-yf-sign]');
    var count = cardw.querySelector('[data-yf-count]'), anon = cardw.querySelector('[data-yf-anon]'), occIn = cardw.querySelector('[data-yf-occ-input]');
    var drawCard = function () {
      var t = input.value;
      prev.textContent = t || T.cardEmpty;
      prev.classList.toggle('is-empty', !t);
      count.textContent = fmt(T.chars, t.length, C.cardMax);
      count.classList.toggle('is-near', t.length > C.cardMax * 0.9);
      var name = val('billing_first_name');
      sign.textContent = anon && anon.checked ? T.anonymous : (C.gift && name ? fmt(T.signed, name) : '');
    };
    input.addEventListener('input', drawCard);
    if (anon) anon.addEventListener('change', drawCard);
    var fn = form.querySelector('[name="billing_first_name"]');
    if (fn) fn.addEventListener('input', drawCard);
    cardw.addEventListener('click', function (e) {
      var occ = e.target.closest('[data-yf-occ]');
      if (occ) {
        var on = occ.getAttribute('aria-pressed') !== 'true';
        Array.prototype.forEach.call(cardw.querySelectorAll('[data-yf-occ]'), function (o) { o.setAttribute('aria-pressed', o === occ && on ? 'true' : 'false'); o.classList.toggle('is-on', o === occ && on); });
        Array.prototype.forEach.call(cardw.querySelectorAll('[data-yf-sugg]'), function (g) { g.hidden = !(on && g.getAttribute('data-yf-sugg') === occ.getAttribute('data-yf-occ')); });
        if (occIn) occIn.value = on ? occ.getAttribute('data-name') : '';
        return;
      }
      var use = e.target.closest('[data-yf-use]');
      if (use) {
        input.value = use.textContent.trim().slice(0, C.cardMax);
        drawCard();
        input.focus();
      }
    });
    drawCard();
  }

  // --- map: use my location ---
  var locate = root.querySelector('[data-yf-locate]');
  if (locate && navigator.geolocation) {
    locate.hidden = false;
    locate.addEventListener('click', function () {
      var label = locate.textContent;
      locate.disabled = true;
      locate.textContent = T.locating;
      navigator.geolocation.getCurrentPosition(function (pos) {
        var f = form.querySelector('#yf_map_link');
        if (f) f.value = 'https://www.google.com/maps?q=' + pos.coords.latitude.toFixed(6) + ',' + pos.coords.longitude.toFixed(6);
        locate.disabled = false; locate.textContent = label;
      }, function () {
        locate.disabled = false; locate.textContent = T.locateFail;
        setTimeout(function () { locate.textContent = label; }, 3000);
      }, { enableHighAccuracy: true, timeout: 10000 });
    });
  }

  // --- recap beside the steps ---
  function recap() {
    var set = function (k, v) { var d = root.querySelector('[data-yf-recap="' + k + '"]'); if (d) d.textContent = v || '—'; };
    set('to', C.gift ? val('shipping_first_name') : '');
    set('where', zoneLabel());
    set('when', whenLabel());
  }
  form.addEventListener('change', function (e) {
    if (e.target && /^(shipping_first_name|shipping_address_1)$/.test(e.target.name || '')) recap();
  });

  // On phones the order summary starts folded.
  var bag = root.querySelector('[data-yf-bag]');
  if (bag && window.matchMedia('(max-width: 899px)').matches) bag.open = false;

  // --- a number typed with its own code ("+20 …", "0020 …") shows its country in the select ---
  Array.prototype.forEach.call(form.querySelectorAll('.yf-phone'), function (box) {
    var sel = box.querySelector('select.yf-cc'), input = box.querySelector('input');
    if (!sel || !input) return;
    input.addEventListener('input', function () {
      var v = input.value.replace(/[\s().\/-]/g, '');
      if (!/^(\+|00)/.test(v)) return;
      var digits = v.replace(/^(\+|00)/, '').replace(/\D/g, '');
      var best = null;
      Array.prototype.forEach.call(sel.options, function (o) {
        var d = o.getAttribute('data-dial');
        if (d && digits.indexOf(d) === 0 && (!best || d.length > best.getAttribute('data-dial').length)) best = o;
      });
      if (!best) return;
      // The longest code wins (+1268 is Antigua, not +1); a country already chosen with that same code stays (Canada, not the United States).
      var cur = sel.options[sel.selectedIndex];
      if (cur && cur.getAttribute('data-dial') === best.getAttribute('data-dial')) return;
      sel.value = best.value;
    });
  });

  // ---------- start ----------
  if (zoneBox) {
    var only = (D.zones || []).length === 1;
    if (only && zsel[0] && !zsel[0].value) { zsel[0].value = D.zones[0].id; zoneLevel(1); }
    zoneChanged(true);
  }
  startSteps();
  recap();
})();
