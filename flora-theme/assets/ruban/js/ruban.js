/* Ruban (docs/RUBAN.md): the send sentence and its trays, the live count,
 * the rail of what can arrive, the countdowns, the typed card, adding to
 * the bag. Vanilla, no HTML strings from data: nodes are cloned from
 * <template id="rb-tpl"> and filled with textContent. */
(function (w, d) {
  'use strict';
  var C = w.yfRb;
  if (!C) return;
  var T = C.t || {};
  var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = w.matchMedia ? w.matchMedia('(max-width: 767px)') : { matches: false };
  var tpl = d.getElementById('rb-tpl');
  var intent = Object.assign({ name: '', zone: '', date: '', slot: '', occasion: '' }, C.intent || {});
  var last = { total: C.count || 0 };
  var dayCache = {};
  var clockSkew = (C.now || 0) * 1000 - Date.now();

  // ---------- helpers ----------
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function fmt(s, a) { return String(s || '').replace(/%(\d)\$s|%s/g, function (m, i) { var v = a[i ? i - 1 : 0]; return v == null ? '' : String(v); }); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function icon(name) { var s = tpl && tpl.content.querySelector('[data-rb-i="' + name + '"] svg'); return s ? s.cloneNode(true) : d.createElement('span'); }
  function safeUrl(u) {
    try { var x = new URL(String(u || ''), w.location.href); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : ''; } catch (e) { return ''; }
  }
  // "64 can reach Nadia {today}" → text and <em>.
  function twoTone(node, s) {
    while (node.firstChild) node.removeChild(node.firstChild);
    String(s).split(/(\{[^{}]+\})/).forEach(function (p) {
      if (!p) return;
      if (p.charAt(0) === '{') node.appendChild(el('em', '', p.slice(1, -1)));
      else node.appendChild(d.createTextNode(p));
    });
  }
  // A counted string in the page's language (forms sampled by PHP from the .po file).
  function pIndex(n) {
    n = Math.abs(parseInt(n, 10) || 0);
    if (C.lang === 'ar') return n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : (n % 100 >= 3 && n % 100 <= 10) ? 3 : n % 100 >= 11 ? 4 : 5;
    if (C.lang === 'fr') return n > 1 ? 1 : 0;
    return n === 1 ? 0 : 1;
  }
  function pl(key, n, args) {
    var f = (C.pl || {})[key] || [];
    return fmt(f[Math.min(pIndex(n), f.length - 1)] || '', args || [n]);
  }
  function plain(s) { return String(s).replace(/[{}]/g, ''); }
  function hm(t) { t = String(t || ''); return t.slice(-3) === ':00' ? String(parseInt(t, 10)) : t.replace(/^0/, ''); }
  function hours(a, b) { return fmt(T.hours, [hm(a), hm(b)]); }
  function now() { return Date.now() + clockSkew; }
  function dur(sec) {
    var m = Math.floor(Math.max(0, sec) / 60), h = Math.floor(m / 60); m %= 60;
    return h ? fmt(T.dur, [h, m]) : fmt(T.durM, [m]);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function lower(s) { return C.lang === 'ar' ? s : String(s).charAt(0).toLowerCase() + String(s).slice(1); }
  function months() { try { return JSON.parse(T.months); } catch (e) { return []; } }
  function api(url, opt) {
    return w.fetch(url, Object.assign({ credentials: 'same-origin' }, opt || {})).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function qs(o) { return Object.keys(o).filter(function (k) { return o[k] !== '' && o[k] != null; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&'); }
  function moment(slug) { for (var i = 0; i < (C.moments || []).length; i++) if (C.moments[i].slug === slug) return C.moments[i]; return null; }
  function areaOf(path) {
    var out = null;
    Object.keys(C.areas || {}).forEach(function (city) { (C.areas[city] || []).forEach(function (a) { if (a.path === path) out = { city: city, a: a }; }); });
    return out;
  }
  function zone() { return intent.zone || C.zoneDef || ''; }
  function sayIn(x) { return C.lang === 'en' || C.lang === 'ar' ? x : String(x).charAt(0).toLowerCase() + String(x).slice(1); }

  // ---------- days for the tray (one call per zone) ----------
  function days(z) {
    if (!z) return Promise.resolve(null);
    if (dayCache[z]) return dayCache[z];
    dayCache[z] = api(C.days + (C.days.indexOf('?') < 0 ? '?' : '&') + qs({ zone: z, lang: C.lang })).catch(function () { delete dayCache[z]; return null; });
    return dayCache[z];
  }
  function dayWord(day) {
    if (!day) return '';
    if (day.when === 'today') return T.today;
    if (day.when === 'tomorrow') return T.tomorrow;
    return lower(shortDate(day.date));
  }
  function shortDate(ymd) {
    var p = String(ymd).split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]);
    try { return dt.toLocaleDateString(C.lang === 'ar' ? 'ar-MA-u-nu-latn' : C.lang === 'en' ? 'en-GB' : C.lang, { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''); } catch (e) { return ymd; }
  }
  function whenText(day, slot) {
    var dw = dayWord(day);
    return slot ? fmt(T.dayHours, [dw, hours(slot.start, slot.end)]) : dw;
  }

  // ---------- the sentence ----------
  var answers = function () { return $$('[data-rb-ans]'); };
  function setAnswer(key, text) {
    $$('[data-rb-answ="' + key + '"]').forEach(function (wrap) {
      var t = $('[data-rb-val]', wrap), empty = !text;
      wrap.classList.toggle('is-empty', empty);
      if (empty) { t.textContent = t.getAttribute('data-rb-ph') || ''; return; }
      if (!t.hasAttribute('data-rb-ph')) t.setAttribute('data-rb-ph', t.textContent);
      t.textContent = text;
      if (!reduced) { wrap.classList.remove('is-tied'); void wrap.offsetWidth; wrap.classList.add('is-tied'); }
    });
  }

  // The empty name types example names.
  (function typeNames() {
    var names = C.names || [];
    if (!names.length || reduced) return;
    var i = 0, k = 0, back = false;
    function tick() {
      var wraps = $$('[data-rb-answ="name"].is-empty');
      if (!wraps.length) { setTimeout(tick, 1200); return; }
      var n = names[i % names.length] + '…';
      k += back ? -1 : 1;
      wraps.forEach(function (wr) { var t = $('[data-rb-val]', wr); if (!wr.classList.contains('is-open')) t.textContent = n.slice(0, Math.max(0, k)); });
      if (!back && k >= n.length) { back = true; setTimeout(tick, 1600); return; }
      if (back && k <= 0) { back = false; i++; setTimeout(tick, 380); return; }
      setTimeout(tick, back ? 45 : 95);
    }
    setTimeout(tick, 900);
  })();

  // ---------- the tray ----------
  var tray = $('[data-rb-tray]'), trayB = tray && $('[data-rb-tray-b]', tray), trayT = tray && $('[data-rb-tray-t]', tray);
  var trayZ = tray && $('[data-rb-tray-z]', tray), scrim = $('[data-rb-scrim]'), openKey = '', openBtn = null;
  function setDone() { var b = tray && $('[data-rb-done-t]', tray); if (b) b.textContent = pl('done', last.total); }
  function closeTray(focus) {
    if (!tray || tray.hidden) return;
    tray.hidden = true; tray.classList.remove('is-in');
    if (scrim) scrim.hidden = true;
    d.body.classList.remove('rb-sheet-open');
    $$('.rb-answ.is-open').forEach(function (a) { a.classList.remove('is-open'); });
    if (openBtn) { openBtn.setAttribute('aria-expanded', 'false'); if (focus !== false) openBtn.focus({ preventScroll: true }); }
    openKey = ''; openBtn = null;
  }
  function openTray(btn) {
    if (!tray) return;
    var key = btn.getAttribute('data-rb-ans');
    if (openKey === key && !tray.hidden) { closeTray(); return; }
    closeTray(false);
    openKey = key; openBtn = btn;
    var wrap = btn.closest('[data-rb-answ]'), sent = btn.closest('[data-rb-sentence]');
    wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
    // The tray sits under the sentence it belongs to.
    var home = sent && sent.parentNode.querySelector('[data-rb-tray-home]');
    var host = home || (sent && sent.closest('dialog')) || d.body;
    var dl = sent && sent.closest('dialog');
    if (phone.matches) { (dl || d.body).appendChild(tray); if (scrim) (dl || d.body).appendChild(scrim); }
    else if (home) home.appendChild(tray); else if (host !== d.body && sent) sent.parentNode.insertBefore(tray, sent.nextSibling); else d.body.appendChild(tray);
    build(key);
    tray.hidden = false;
    if (phone.matches) { if (scrim) scrim.hidden = false; d.body.classList.add('rb-sheet-open'); }
    // The caret points at the open ribbon.
    var tr = tray.getBoundingClientRect(), br = btn.getBoundingClientRect();
    tray.style.setProperty('--rb-caret-x', Math.max(24, Math.min(tr.width - 44, br.left + br.width / 2 - tr.left - 10)) + 'px');
    if (!reduced) { tray.classList.remove('is-in'); void tray.offsetWidth; tray.classList.add('is-in'); }
    setDone();
    var first = $('input', trayB) || $('[aria-selected="true"]', trayB) || $('.rb-o', trayB);
    if (first) first.focus({ preventScroll: true });
    if (!phone.matches && home) { var r = tray.getBoundingClientRect(); if (r.bottom > w.innerHeight) w.scrollBy({ top: r.bottom - w.innerHeight + 24, behavior: reduced ? 'auto' : 'smooth' }); }
  }
  function title(s) { twoTone(trayT, phone.matches ? s : plain(s)); }
  function opt(cls, iconName, b, t, small, onPick, sel, chipText) {
    var o = el('button', 'rb-o' + (cls ? ' ' + cls : ''));
    o.type = 'button'; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', sel ? 'true' : 'false');
    if (phone.matches && b != null && t) { b = b + ' · ' + t; t = null; }
    if (iconName) o.appendChild(icon(sel ? 'check_circle' : iconName));
    if (b != null) o.appendChild(el('b', '', b));
    if (t) o.appendChild(el('span', 't', t));
    if (small) { var sm = el('small', small.cls || '', small.text); o.appendChild(sm); }
    if (chipText) o.appendChild(el('span', 'rb-o__chip' + (cls === 'is-sp' ? ' is-b' : ''), chipText));
    o.addEventListener('click', onPick);
    return o;
  }
  function listbox(cls, label) { var l = el('div', cls); l.setAttribute('role', 'listbox'); l.setAttribute('aria-label', label || ''); return l; }
  function build(key) {
    while (trayB.firstChild) trayB.removeChild(trayB.firstChild);
    trayZ.hidden = true;
    if (key === 'name') buildName();
    else if (key === 'moment') buildMoment();
    else if (key === 'area') buildArea();
    else buildWhen();
  }
  function next(key) {
    // After an answer, the next blank opens on its own.
    var order = ['name', 'moment', 'area', 'when'], i = order.indexOf(key);
    var src = openBtn && openBtn.closest('[data-rb-sentence]');
    closeTray(false);
    for (var k = i + 1; k < order.length; k++) {
      var nk = order[k], empty = nk === 'name' ? !intent.name : nk === 'moment' ? !intent.occasion : nk === 'area' ? !intent.zone : !intent.date;
      if (empty && src) { var b = $('[data-rb-ans="' + nk + '"]', src); if (b) { openTray(b); return; } }
    }
    if (src) { var bb = $('[data-rb-ans="' + key + '"]', src); if (bb) bb.focus({ preventScroll: true }); }
  }
  function buildName() {
    title(T.nameQ);
    var f = el('div', 'rb-fld'), inp = el('input');
    inp.type = 'text'; inp.maxLength = 30; inp.autocomplete = 'given-name'; inp.value = intent.name; inp.setAttribute('aria-label', plain(T.nameQ));
    inp.placeholder = (C.names || [])[0] || '';
    var go = el('button', 'rb-ib rb-ib--ink'); go.type = 'button'; go.setAttribute('aria-label', T.close); go.appendChild(icon('arrow'));
    function save() { var v = inp.value.replace(/\s+/g, ' ').trim().slice(0, 30); change({ name: v }); next('name'); }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    go.addEventListener('click', save);
    f.appendChild(inp); f.appendChild(go); trayB.appendChild(f);
    trayB.appendChild(el('p', 'rb-help', T.nameHelp));
  }
  function buildMoment() {
    title(T.momentQ);
    var l = listbox('rb-list', plain(T.momentQ));
    (C.moments || []).forEach(function (m) {
      var o = opt('', null, null, null, null, function () { change({ occasion: m.slug }); next('moment'); }, intent.occasion === m.slug);
      var s = el('span'); s.appendChild(el('span', 'rb-say', m.say)); s.appendChild(el('small', '', m.name));
      o.appendChild(s); o.appendChild(el('span', 'rb-o__p', pl('gifts', m.count))); l.appendChild(o);
    });
    var any = opt('', null, null, null, null, function () { change({ occasion: '' }); next('moment'); }, !intent.occasion);
    var s2 = el('span'); s2.appendChild(el('span', 'rb-say', T.anything)); any.appendChild(s2); l.appendChild(any);
    trayB.appendChild(l);
  }
  function buildArea() {
    title(T.areaQ);
    var f = el('div', 'rb-fld'), inp = el('input');
    inp.type = 'search'; inp.className = 'is-sans'; inp.placeholder = T.areaFind; inp.setAttribute('aria-label', T.areaFind);
    f.appendChild(icon('search')); f.appendChild(inp); trayB.appendChild(f);
    var box = el('div'); trayB.appendChild(box);
    function draw(q) {
      while (box.firstChild) box.removeChild(box.firstChild);
      q = (q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      var any = false;
      Object.keys(C.areas || {}).forEach(function (city) {
        var items = (C.areas[city] || []).filter(function (a) { return !q || (a.name + ' ' + city).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(q) >= 0; });
        if (!items.length) return;
        any = true;
        box.appendChild(el('p', 'rb-grp', city));
        var l = listbox('rb-list', city);
        items.forEach(function (a) {
          var sub = [a.fee || T.free]; if (a.free) sub.push(fmt(T.freeFrom, [a.free]));
          var o = opt('', null, null, null, null, function () { change({ zone: a.path, slot: '' }); next('area'); }, intent.zone === a.path);
          var s = el('span'); s.appendChild(el('b', '', a.name)); s.appendChild(el('small', '', sub.join(' · ')));
          o.appendChild(s); l.appendChild(o);
        });
        box.appendChild(l);
      });
      if (!any) box.appendChild(el('p', 'rb-empty', T.noArea));
    }
    inp.addEventListener('input', function () { draw(inp.value); });
    draw('');
  }
  function feeChip(fee, sp) { return fee ? { cls: 'fee' + (sp ? ' is-b' : ''), text: fee } : null; }
  function buildWhen() {
    var a = areaOf(intent.zone);
    title(a ? fmt(T.whenQ, [a.a.name]) : T.whenQ0);
    var z = zone();
    if (a) { trayZ.hidden = false; trayZ.textContent = [a.a.name, a.a.fee, a.a.free ? fmt(T.freeFrom, [a.a.free]) : ''].filter(Boolean).join(' · '); }
    var wait = el('p', 'rb-empty', '…'); trayB.appendChild(wait);
    days(z).then(function (r) {
      if (openKey !== 'when') return;
      trayB.removeChild(wait);
      if (!r || !r.days) { trayB.appendChild(el('p', 'rb-empty', T.error)); return; }
      var list = r.days, opts = listbox('rb-opts', plain(T.whenQ0)), cut = C.cutoff ? Math.floor((C.cutoff * 1000 - now()) / 1000) : 0;
      var today = list[0] && list[0].when === 'today' ? list[0] : null;
      if (today && today.open) {
        today.slots.filter(function (s) { return s.available; }).forEach(function (s, i) {
          var h = parseInt(s.start, 10), ic = h >= 19 ? 'nights_stay' : h >= 16 ? 'wb_sunny' : 'sun';
          var fee = s.fee ? s.feeText.replace(/^\+\s*/, '+') : '';
          var note = cut > 0 ? (i === 0 ? fmt(T.within, [dur(cut)]) : fmt(T.before, [new Date(C.cutoff * 1000).toTimeString().slice(0, 5)])) : '';
          var small = phone.matches ? (note ? { text: note } : null) : (fee ? feeChip(fee) : (note ? { text: note } : null));
          opts.appendChild(opt('', ic, T.Today, s.label.replace('–', ' – '), small, function () { pick(today, s); }, intent.date === today.date && intent.slot === s.id, fee || T.included));
        });
      }
      var tom = list.filter(function (x) { return x.when === 'tomorrow' && x.open; })[0];
      if (tom) {
        var n = tom.slots.filter(function (s) { return s.available; });
        opts.appendChild(opt('', 'event', shortDate(tom.date), fmt(T.from, [n[0] ? n[0].start : '']), { text: pl('slots', n.length) }, function () { slots(tom); }, intent.date === tom.date, T.included));
      }
      var sp = list.filter(function (x) { return x.open && x.special && x.when === 'later'; })[0];
      if (sp) opts.appendChild(opt('is-sp', 'favorite', shortDate(sp.date), sp.special, feeChip(sp.specialFee ? '+' + String(sp.specialFee).replace(/^\+\s*/, '') : '', true) || { text: '' }, function () { slots(sp); }, intent.date === sp.date, sp.specialFee ? '+' + String(sp.specialFee).replace(/^\+\s*/, '') : T.included));
      opts.appendChild(opt('', 'calendar_month', T.otherDay, T.pickDay, null, function () { calendar(list, 0); }, false));
      trayB.appendChild(opts);
    });
  }
  function pick(day, slot) { change({ date: day.date, slot: slot ? slot.id : '' }, { day: day, slot: slot }); next('when'); }
  function slots(day) {
    while (trayB.firstChild) trayB.removeChild(trayB.firstChild);
    var back = el('button', 'rb-grp'); back.type = 'button'; back.textContent = '‹ ' + T.back; back.style.cssText = 'border:0;background:none;cursor:pointer;padding:0';
    back.addEventListener('click', function () { build('when'); });
    trayB.appendChild(back);
    trayB.appendChild(el('p', 'rb-grp', shortDate(day.date) + (day.special ? ' · ' + day.special : '')));
    var l = listbox('rb-list', shortDate(day.date));
    day.slots.forEach(function (s) {
      var h = parseInt(s.start, 10), ic = h >= 19 ? 'nights_stay' : h >= 16 ? 'wb_sunny' : 'sun';
      var o = opt('', ic, null, null, null, function () { pick(day, s); }, intent.date === day.date && intent.slot === s.id);
      var sp = el('span'); sp.appendChild(el('b', '', s.label)); o.appendChild(sp);
      o.appendChild(el('span', 'rb-o__p', !s.available ? T.full : (s.fee ? s.feeText : T.included)));
      if (!s.available) o.disabled = true;
      l.appendChild(o);
    });
    trayB.appendChild(l);
    var f = $('.rb-o:not(:disabled)', l); if (f) f.focus({ preventScroll: true });
  }
  function calendar(list, offset) {
    while (trayB.firstChild) trayB.removeChild(trayB.firstChild);
    var map = {}; list.forEach(function (x) { map[x.date] = x; });
    var first = new Date(list[0].date + 'T00:00:00'); first.setDate(1); first.setMonth(first.getMonth() + offset);
    var cal = el('div', 'rb-cal'), h = el('div', 'rb-cal__h');
    var pv = el('button'); pv.type = 'button'; pv.setAttribute('aria-label', T.prevMonth); pv.appendChild(icon('chevron_left')); pv.disabled = offset <= 0;
    var nx = el('button'); nx.type = 'button'; nx.setAttribute('aria-label', T.nextMonth); nx.appendChild(icon('chevron_right'));
    var lastDay = list[list.length - 1].date; nx.disabled = new Date(first.getFullYear(), first.getMonth() + 1, 1) > new Date(lastDay + 'T00:00:00');
    pv.addEventListener('click', function () { calendar(list, offset - 1); });
    nx.addEventListener('click', function () { calendar(list, offset + 1); });
    h.appendChild(pv); h.appendChild(el('span', '', (months()[first.getMonth()] || '') + ' ' + first.getFullYear())); h.appendChild(nx);
    var g = el('div', 'rb-cal__g'), wd = new Date(2024, 0, 1); // A Monday.
    for (var i = 0; i < 7; i++) { var dd = new Date(wd); dd.setDate(1 + i); var lbl = ''; try { lbl = dd.toLocaleDateString(C.lang === 'ar' ? 'ar-MA-u-nu-latn' : C.lang, { weekday: 'narrow' }); } catch (e) { } g.appendChild(el('b', '', lbl)); }
    var lead = (first.getDay() + 6) % 7; for (var j = 0; j < lead; j++) g.appendChild(el('span'));
    var m = first.getMonth();
    for (var dt = new Date(first); dt.getMonth() === m; dt.setDate(dt.getDate() + 1)) {
      var ymd = dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()), x = map[ymd];
      var b = el('button', x && x.special ? 'is-sp' : '', String(dt.getDate())); b.type = 'button';
      b.disabled = !(x && x.open); b.setAttribute('aria-pressed', intent.date === ymd ? 'true' : 'false');
      if (x && x.special) b.title = x.special;
      (function (day) { b.addEventListener('click', function () { slots(day); }); })(x);
      g.appendChild(b);
    }
    cal.appendChild(h); cal.appendChild(g); trayB.appendChild(cal);
  }
  // Arrow keys move through the options; Esc closes and goes back to the ribbon.
  if (tray) {
    tray.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeTray(); return; }
      if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) < 0 || !e.target.classList.contains('rb-o')) return;
      var all = $$('.rb-o:not(:disabled)', trayB), i = all.indexOf(e.target), back = e.key === 'ArrowUp' || e.key === (C.rtl ? 'ArrowRight' : 'ArrowLeft');
      var t = all[(i + (back ? -1 : 1) + all.length) % all.length]; if (t) { e.preventDefault(); t.focus(); }
    });
    $('[data-rb-tray-x]', tray).addEventListener('click', function () { closeTray(); });
    $('[data-rb-tray-done]', tray).addEventListener('click', function () { closeTray(); });
    if (scrim) scrim.addEventListener('click', function () { closeTray(); });
    d.addEventListener('click', function (e) {
      if (!tray.hidden && e.target.isConnected && !tray.contains(e.target) && !e.target.closest('[data-rb-ans]')) closeTray(false);
    });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rb-ans]'); if (b) { e.preventDefault(); openTray(b); }
  });

  // ---------- applying a change: the intent, the search, the page ----------
  var seq = 0;
  function change(patch, extra) {
    Object.assign(intent, patch);
    if (patch.zone !== undefined) { intent.slot = ''; }
    if ('name' in patch) setAnswer('name', intent.name);
    if ('occasion' in patch) { var m = moment(intent.occasion); setAnswer('moment', m ? sayIn(m.say) : ''); }
    if ('zone' in patch) { var a = areaOf(intent.zone); setAnswer('area', a ? a.a.name : ''); if (intent.date) refreshWhen(); }
    if (extra && extra.day) setAnswer('when', whenText(extra.day, extra.slot));
    save();
    search();
  }
  function refreshWhen() {
    days(zone()).then(function (r) {
      if (!r || !r.days) return;
      var day = r.days.filter(function (x) { return x.date === intent.date; })[0];
      var slot = day && day.slots.filter(function (s) { return s.id === intent.slot && s.available; })[0];
      if (!slot) intent.slot = '';
      setAnswer('when', day && day.open ? whenText(day, slot) : '');
    });
  }
  function save() {
    var S = C.send || {}, h = { 'Content-Type': 'application/json' };
    if (!S.rest) return;
    if (S.nonce) h['X-WP-Nonce'] = S.nonce;
    var sent = { name: intent.name, zone: intent.zone, date: intent.date, slot: intent.slot, occasion: intent.occasion };
    // One "rb:intent", once the session holds the answers (the basket reloads on it).
    w.fetch(S.rest + '/intent', { method: 'POST', credentials: 'same-origin', headers: h, body: JSON.stringify(intent) })
      .then(function (r) { if (r && r.ok) d.dispatchEvent(new CustomEvent('rb:intent', { detail: sent })); })
      .catch(function () {});
  }
  function search() {
    var S = C.send || {}, my = ++seq;
    if (!S.rest) return;
    d.body.classList.add('rb-busy');
    api(S.rest + (S.rest.indexOf('?') < 0 ? '?' : '&') + qs({ zone: intent.zone, date: intent.date, occasion: intent.occasion, lang: C.lang, per_page: 12, sort: 'popular' }))
      .then(function (r) { if (my === seq) render(r); })
      .catch(function () { })
      .then(function () { if (my === seq) d.body.classList.remove('rb-busy'); });
  }
  function render(r) {
    var n = r.total || 0, open = r.date && r.date.open, a = areaOf(intent.zone);
    var area = a ? a.a.name : (C.cityName || '');
    last.total = n; last.res = r;
    var dw = r.date && r.date.date ? dayWordFromRes(r.date) : T.today;
    odometer(n);
    $$('[data-rb-show]').forEach(function (s) { s.textContent = pl('showMe', n); });
    $$('[data-rb-seal-t]').forEach(function (t) { t.setAttribute('data-one', fmt(T.seal, [area || C.cityName || '', dw]).toUpperCase()); }); fitSeal();
    chip();
    setDone();
    var tt = $('[data-rb-today-t]');
    if (tt) {
      var tx = !open || !n ? fmt(T.titleZero, [area, dw]) : intent.name ? pl('titleName', n, [n, intent.name, dw]) : pl('titleNone', n, [n, dw, area]);
      twoTone(tt, tx);
    }
    var tk = $('[data-rb-today-k] span');
    if (tk) {
      tk.textContent = [open && r.date.label ? fmt(T.arrives || '%s', [lower(r.date.label)]) : '', area, intent.slot ? intent.slot.replace('-', '–') : ''].filter(Boolean).join(' · ');
    }
    var nx = $('[data-rb-next]');
    if (nx) { nx.hidden = !r.next_open; nx.textContent = r.next_open ? fmt(T.next, [r.next_open.label]) : ''; }
    rail(r.products || []);
    stage(r);
    d.dispatchEvent(new CustomEvent('rb:results', { detail: r }));
  }
  function dayWordFromRes(dt) {
    var today = new Date(now()); var tm = new Date(now() + 864e5);
    var ymd = function (x) { return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
    if (dt.date === ymd(today)) return T.today;
    if (dt.date === ymd(tm)) return T.tomorrow;
    return lower(shortDate(dt.date));
  }

  // The count rolls like an odometer.
  function odometer(n) {
    $$('[data-rb-odo]').forEach(function (o) {
      var s = String(n);
      if (reduced) { o.textContent = s; return; }
      while (o.firstChild) o.removeChild(o.firstChild);
      s.split('').forEach(function (ch, i) {
        var col = el('span', 'rb-odo__d'), dgt = parseInt(ch, 10);
        for (var k = 0; k <= 9; k++) col.appendChild(el('span', '', String(k)));
        o.appendChild(col);
        col.style.transform = 'translateY(0)'; o.setAttribute('data-n', s);
        setTimeout(function () { col.style.transform = 'translateY(' + (-dgt) + 'em)'; }, 30 + i * 90);
      });
    });
  }

  // The send chip and the send bar say the answers.
  function chip() {
    var a = areaOf(intent.zone), bits = [];
    if (a) bits.push(a.a.name);
    var whenEl = $('[data-rb-answ="when"]:not(.is-empty) [data-rb-val]');
    if (whenEl && intent.date) bits.push(whenEl.textContent);
    $$('[data-rb-chip-t]').forEach(function (t) {
      while (t.firstChild) t.removeChild(t.firstChild);
      if (!intent.name) { t.textContent = T.chipEmpty; return; }
      var parts = fmt(T.chipFor, ['\u0000']).split('\u0000');
      t.appendChild(d.createTextNode(parts[0])); t.appendChild(el('b', '', intent.name)); t.appendChild(d.createTextNode(parts[1] || ''));
      if (bits.length) { t.appendChild(d.createTextNode(' ')); t.appendChild(el('em', '', '· ' + bits.join(' · '))); }
    });
    $$('[data-rb-bar-who]').forEach(function (s) { s.textContent = intent.name ? fmt(T.chipFor, [intent.name]) + (bits.length ? ' · ' + bits.join(' · ') : '') : T.chipEmpty; });
    $$('[data-rb-bar-n]').forEach(function (s) { s.textContent = pl('canMake', last.total); });
  }

  // The seal's ring: its words fill the circle once or twice, never squeezed.
  function fitSeal() {
    $$('[data-rb-seal-t]').forEach(function (t) {
      var one = (t.getAttribute('data-one') || t.textContent.split(' · ')[0]).trim();
      t.setAttribute('data-one', one);
      var circ = 2 * Math.PI * 56;
      t.removeAttribute('textLength');
      t.textContent = one + ' · ' + one + ' · ';
      var len = t.getComputedTextLength ? t.getComputedTextLength() : 0;
      if (len > circ * 1.02) t.textContent = one + ' · ';
      t.setAttribute('textLength', String(Math.floor(circ - 4)));
    });
  }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitSeal); else fitSeal();

  // ---------- the rail: FLIP re-sort, leaves fold away ----------
  // The chosen slot when the product can make it, else its own earliest.
  function chipText(p) {
    var slot = p.earliest && p.earliest.slot;
    if (slot && intent.slot && p.earliest.date === intent.date) {
      var want = String(intent.slot).split('-');
      if (want.length === 2 && slot.start <= want[0]) slot = { start: want[0], end: want[1] };
    }
    return (p.earliest.label || '') + (slot ? ' ' + hm(slot.start) + '–' + hm(slot.end) : '');
  }
  function card(p) {
    var src = tpl && tpl.content.querySelector('.rb-card');
    if (!src) return null;
    var c = src.cloneNode(true), x = p.rb || {}, url = safeUrl(p.url);
    c.setAttribute('data-rb-card', p.id);
    if (x.tint && x.tint.length === 2) { c.style.setProperty('--t1', x.tint[0]); c.style.setProperty('--t2', x.tint[1]); }
    var ia = $('.rb-card__img', c); if (url) ia.href = url;
    var img = el('img');
    if (x.cut && safeUrl(x.cut.url)) { img.className = 'rb-card__cut'; img.src = safeUrl(x.cut.url); if (x.cut.w) { img.width = x.cut.w; img.height = x.cut.h; } }
    else if (p.image && safeUrl(p.image.url)) { img.className = 'rb-card__photo'; img.src = safeUrl(p.image.url); }
    img.alt = p.name || ''; img.loading = 'lazy'; img.decoding = 'async'; ia.appendChild(img);
    var wh = $('.rb-card__when', c);
    if (p.earliest) $('bdi', wh).textContent = chipText(p); else wh.remove();
    $$('[data-rb-add]', c).forEach(function (b) { b.setAttribute('data-rb-add', p.id); });
    var plus = $('.rb-card__plus', c);
    if (!x.add) { $('.rb-card__qa', c).remove(); var a = el('a', 'rb-card__plus'); if (url) a.href = url; a.appendChild(plus.firstElementChild.cloneNode(true)); a.setAttribute('aria-label', p.name || ''); plus.replaceWith(a); }
    else plus.setAttribute('aria-label', p.name || '');
    var na = $('.rb-card__n a', c); na.textContent = p.name || ''; if (url) na.href = url;
    $('.rb-card__pr b', c).textContent = x.price || '';
    var s = $('.rb-card__pr s', c); if (x.old) s.textContent = x.old; else s.remove();
    return c;
  }
  function rail(list) {
    var r = $('[data-rb-rail]'); if (!r) return;
    var old = {}, first = {};
    $$('.rb-card', r).forEach(function (c) { old[c.getAttribute('data-rb-card')] = c; first[c.getAttribute('data-rb-card')] = c.getBoundingClientRect(); });
    var keep = {}; list.forEach(function (p) { keep[p.id] = true; });
    var outs = Object.keys(old).filter(function (id) { return !keep[id]; });
    outs.forEach(function (id) { old[id].classList.add('is-out'); });
    setTimeout(function () {
      outs.forEach(function (id) { if (old[id].parentNode) old[id].parentNode.removeChild(old[id]); });
      var frag = d.createDocumentFragment();
      list.forEach(function (p, i) {
        var c = old[p.id] || card(p);
        if (!c) return;
        if (old[p.id] && p.earliest) { var bd = $('.rb-card__when bdi', c); if (bd) bd.textContent = chipText(p); }
        if (!old[p.id] && !reduced) { c.classList.add('is-in'); c.style.animationDelay = (i * 40) + 'ms'; }
        frag.appendChild(c);
      });
      r.appendChild(frag);
      if (reduced) return;
      // FLIP: the cards that stay glide to their new places.
      list.forEach(function (p) {
        var c = old[p.id]; if (!c || !first[p.id]) return;
        var b = c.getBoundingClientRect(), dx = first[p.id].left - b.left;
        if (!dx) return;
        c.style.transition = 'none'; c.style.transform = 'translateX(' + dx + 'px)';
        requestAnimationFrame(function () { c.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; c.style.transform = ''; });
      });
      railArrows();
    }, outs.length && !reduced ? 480 : 0);
  }
  function railArrows() {
    var r = $('[data-rb-rail]'), p = $('[data-rb-rail-prev]'), n = $('[data-rb-rail-next]'); if (!r || !p) return;
    var x = Math.abs(r.scrollLeft), max = r.scrollWidth - r.clientWidth - 2;
    p.disabled = x <= 2; n.disabled = x >= max;
  }
  (function railNav() {
    var r = $('[data-rb-rail]'); if (!r) return;
    var step = function (dir) { var c = $('.rb-card', r); var wdt = c ? c.getBoundingClientRect().width + 26 : 280; r.scrollBy({ left: dir * wdt * 2 * (C.rtl ? -1 : 1), behavior: reduced ? 'auto' : 'smooth' }); };
    var p = $('[data-rb-rail-prev]'), n = $('[data-rb-rail-next]');
    if (p) p.addEventListener('click', function () { step(-1); });
    if (n) n.addEventListener('click', function () { step(1); });
    r.addEventListener('scroll', railArrows, { passive: true });
    railArrows();
  })();

  // The stage follows the answers: its card retypes, its label tells the earliest arrival.
  function stage(r) {
    var g = $('[data-rb-gcard]');
    var to = g && $('[data-rb-gcard-to]', g);
    if (to && intent.name) to.textContent = fmt(T.cardFor || '%s', [intent.name]);
  }

  // ---------- typing the card ----------
  function typeLine(node) {
    var full = node.getAttribute('data-rb-type') || node.textContent;
    if (reduced || !full) { node.textContent = full; return; }
    var i = 0; node.textContent = ''; node.classList.add('is-typing');
    (function tick() { i++; node.textContent = full.slice(0, i); if (i < full.length) setTimeout(tick, 45 + Math.random() * 40); })();
  }
  $$('[data-rb-type]').forEach(function (n) {
    if (!('IntersectionObserver' in w)) { typeLine(n); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { typeLine(n); io.disconnect(); } }); }, { threshold: .4 });
    io.observe(n);
  });

  // ---------- countdowns: the strip and the rail box ----------
  (function clocks() {
    var cut = (C.cutoff || 0) * 1000;
    var tk = $$('[data-rb-tick] bdi'), box = $('[data-rb-cd-n] bdi');
    if (!cut || (!tk.length && !box)) return;
    function f() {
      var s = Math.floor((cut - now()) / 1000);
      if (s <= 0) {
        tk.forEach(function (t) { var p = t.closest('.rb-strip__m'); if (p) { while (p.firstChild) p.removeChild(p.firstChild); p.appendChild(el('span', '', T.closed)); } });
        var b = $('[data-rb-cd]'); if (b) b.hidden = true; return;
      }
      var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      tk.forEach(function (t) { t.textContent = fmt(T.tick, [h, m, pad(sec)]); });
      if (box) { while (box.firstChild) box.removeChild(box.firstChild); [pad(h), pad(m), pad(sec)].forEach(function (v, i) { if (i) box.appendChild(el('i', '', ':')); box.appendChild(d.createTextNode(v)); }); }
      setTimeout(f, 1000 - (now() % 1000));
    }
    f();
  })();

  // ---------- the chip and the bar open the sentence ----------
  var dlg = $('[data-rb-dlg]');
  d.addEventListener('click', function (e) {
    var c = e.target.closest('[data-rb-chip]'); if (!c) return;
    e.preventDefault();
    var home = $('#rb-sent');
    if (home) {
      home.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      var b = $('[data-rb-answ].is-empty [data-rb-ans]', home) || $('[data-rb-ans]', home);
      setTimeout(function () { openTray(b); }, reduced ? 0 : 450);
    } else if (dlg && dlg.showModal) {
      dlg.showModal();
      var b2 = $('[data-rb-answ].is-empty [data-rb-ans]', dlg) || $('[data-rb-ans]', dlg);
      if (b2) setTimeout(function () { openTray(b2); }, 50);
    }
  });
  if (dlg) {
    var x = $('[data-rb-dlg-close]', dlg); if (x) x.addEventListener('click', function () { closeTray(false); dlg.close(); });
    dlg.addEventListener('close', function () { closeTray(false); if (tray) d.body.appendChild(tray); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }
  var show = $('[data-rb-show-btn]');
  if (show) show.addEventListener('click', function (e) { var t = $('#today'); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); } });

  // ---------- adding to the bag: a small tied cut-out flies to it ----------
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rb-add]'); if (!b || !C.addUrl) return;
    var id = b.getAttribute('data-rb-add'); if (!id) return;
    e.preventDefault();
    if (b.disabled) return;
    b.disabled = true;
    var body = new URLSearchParams(); body.set('product_id', id); body.set('quantity', '1');
    w.fetch(C.addUrl, { method: 'POST', credentials: 'same-origin', body: body })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r || r.error) { var c = b.closest('.rb-card'), a = c && $('.rb-card__n a', c); if (a && a.href) w.location.href = a.href; return; }
        if (r.fragments) Object.keys(r.fragments).forEach(function (sel) {
          if (sel !== '[data-rb-bag-n]') return; // Our own count; the theme's mini cart refreshes itself.
          var t = $(sel), m = String(r.fragments[sel]).match(/>([^<]*)<\/span>\s*$/); if (!t || !m) return;
          t.textContent = m[1]; t.classList.toggle('is-empty', !parseInt(m[1], 10));
        });
        fly(b);
        d.body.dispatchEvent(new CustomEvent('added_to_cart', { bubbles: true }));
        try { if (w.jQuery) w.jQuery(d.body).trigger('wc_fragment_refresh'); } catch (er) { }
      })
      .catch(function () { })
      .then(function () { b.disabled = false; });
  });
  function fly(from) {
    var bag = $('[data-rb-bag]'), c = from.closest('.rb-card'), img = c && $('img', c);
    if (!bag) return;
    if (reduced || !img) { bump(bag); return; }
    var a = img.getBoundingClientRect(), z = bag.getBoundingClientRect();
    var f = el('div', 'rb-fly'), i = el('img'); i.src = img.currentSrc || img.src; i.alt = ''; f.appendChild(i);
    f.style.left = (a.left + a.width / 2 - 40) + 'px'; f.style.top = (a.top + a.height / 2 - 40) + 'px';
    d.body.appendChild(f);
    requestAnimationFrame(function () {
      f.style.transform = 'translate(' + (z.left + z.width / 2 - a.left - a.width / 2) + 'px,' + (z.top + z.height / 2 - a.top - a.height / 2) + 'px) scale(.25) rotate(-12deg)';
      f.style.opacity = '.4';
    });
    setTimeout(function () { f.remove(); bump(bag); }, 820);
  }
  function bump(bag) { bag.classList.remove('is-bump'); void bag.offsetWidth; bag.classList.add('is-bump'); }

  // ---------- buttons have a magnetic pull ----------
  if (!reduced && w.matchMedia('(hover: hover)').matches) {
    $$('.rb-btn--mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) * .18, y = (e.clientY - r.top - r.height / 2) * .3;
        b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  // ---------- phones: the seasonal animation's pause lives in the menu ----------
  // Below 600px the floating pause and back-to-top circles would cover cards over the send bar
  // (rb-base.css hides them); the pause stays reachable as a menu item (WCAG 2.2.2).
  function fxItem() {
    var F = w.YFFestive, sc = F && F.site, body = $('#yf-menu .yf-drawer__body');
    if (!sc || !sc.toggle || !body || $('[data-rb-fx]', body)) return !!(sc && body);
    var T = (w.yfFestive && w.yfFestive.i18n) || {}, NS = 'http://www.w3.org/2000/svg';
    var b = d.createElement('button'); b.type = 'button'; b.className = 'yf-drawer__link rb-fxi'; b.setAttribute('data-rb-fx', '');
    var sv = d.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('width', '20'); sv.setAttribute('height', '20'); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('focusable', 'false');
    var pa = d.createElementNS(NS, 'path'); sv.appendChild(pa);
    var lab = d.createElement('span'); b.appendChild(sv); b.appendChild(lab);
    function sync() {
      lab.textContent = sc.paused ? (T.play || 'Play animation') : (T.pause || 'Pause animation');
      b.setAttribute('aria-pressed', sc.paused ? 'true' : 'false');
      pa.setAttribute('d', sc.paused ? 'M8.5 6.2v11.6L18 12z' : 'M9 6v12M15 6v12');
    }
    b.addEventListener('click', function () { sc.setPaused(!sc.paused); sync(); });
    d.addEventListener('yf:festive:pause', sync); d.addEventListener('yf:festive:play', sync);
    sync();
    var links = $('.yf-drawer__links', body);
    if (links) links.appendChild(b); else body.appendChild(b);
    return true;
  }
  if (!fxItem()) w.addEventListener('load', fxItem);

  // For the home's other sections (assets/ruban/js/rb-<id>.js): change an answer, read the
  // answers, counted strings, the leaf card, two-tone titles, define/mount. The sentence (#rb-sent)
  // and the "today" rail are one per page. Event "rb:intent" on document
  // once a change is saved (detail {name, zone, date, slot, occasion}), "rb:results" with the send answer.
  var mounters = [];
  w.YFRb = {
    change: function (patch) { change(patch); },
    intent: function () { return Object.assign({}, intent); },
    pl: pl, fmt: fmt, card: card, twoTone: twoTone, safeUrl: safeUrl, icon: icon,
    openAnswer: function (key) { var b = $('#rb-sent [data-rb-ans="' + key + '"]'); if (b) { b.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); openTray(b); } },
    reduced: reduced,
    // Section scripts register their scan here; mount(scope) runs every scan on a subtree drawn
    // later (a builder's widget). Each section root is wired once (data-rb-init).
    define: function (scan) { mounters.push(scan); scan(d); },
    mount: function (scope) { mounters.forEach(function (scan) { try { scan(scope || d); } catch (e) { if (w.console) w.console.error(e); } }); }
  };
  // The ribbon engine starts the home's root by itself (data-rb-runs) and ties the bows.
})(window, document);
