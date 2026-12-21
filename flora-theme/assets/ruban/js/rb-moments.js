/* Ruban — Moments and "The card writes itself" (docs/RUBAN.md §6.8, §6.9, §9).
 * A moment goes into the sentence (window.YFRb.change); its best seller
 * follows the pointer with a lag; the paper card types the shop's first
 * suggested line in the chosen language and "Use this card" keeps it in the
 * send intent, which fills the checkout's message. Plain DOM, no markup
 * strings from data. */
(function (w, d) {
  'use strict';
  var M = w.yfRbMoments;
  if (!M) return;
  var SEL = '[data-rb-moments]';
  function mount(root) {
    var R = w.YFRb || null;
    var T = M.t || {};
    var reduced = (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) || (R && R.reduced);
    var fine = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var intent = R ? R.intent() : {};
    var bySlug = {};
    (M.moments || []).forEach(function (m) { if (m.slug) bySlug[m.slug] = m; });

    function $(s, r) { return (r || root).querySelector(s); }
    function $$(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
    function fmt(s, a) { return String(s || '').replace(/%(\d)\$s|%s/g, function (m, i) { var v = a[i ? i - 1 : 0]; return v == null ? '' : String(v); }); }
    function safeUrl(u) { try { var x = new URL(String(u || ''), w.location.href); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : ''; } catch (e) { return ''; } }

    // ---------- reveal: the phrases come in one after the other ----------
    if (!reduced && 'IntersectionObserver' in w) {
      root.classList.add('is-js');
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { root.classList.add('is-in'); io.disconnect(); } }); }, { threshold: 0.15 });
      io.observe(root);
    }

    // ---------- a moment goes into the sentence ----------
    function mark(slug) {
      $$('.rb-mi').forEach(function (li) {
        var b = li.querySelector('[data-rb-moment]'), on = !!b && b.getAttribute('data-rb-moment') === slug;
        li.classList.toggle('is-on', on);
        if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rb-moment]');
      if (!b || !R) return;
      var slug = b.getAttribute('data-rb-moment');
      R.change({ occasion: slug });
      mark(slug);
      var s = d.getElementById('rb-sent');
      if (s) s.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });

    // ---------- the follower: the moment's best seller, a leaf with a lag ----------
    var fol = $('[data-rb-follow]'), list = $('.rb-mom__list');
    if (fol && list && fine && !reduced) {
      var img = $('[data-rb-follow-img]', fol), fn = $('[data-rb-follow-n]', fol), fp = $('[data-rb-follow-p]', fol);
      var tx = 0, ty = 0, x = 0, y = 0, raf = 0, cur = '';
      var tick = function () {
        x += (tx - x) * 0.12; y += (ty - y) * 0.12;
        fol.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        raf = (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) ? requestAnimationFrame(tick) : 0;
      };
      var show = function (slug) {
        var m = bySlug[slug];
        if (!m || !m.cut || !safeUrl(m.cut.url)) { fol.classList.remove('is-on'); cur = ''; return; }
        if (cur !== slug) {
          cur = slug;
          img.src = safeUrl(m.cut.url);
          if (m.cut.w) { img.width = m.cut.w; img.height = m.cut.h; }
          var leaf = fol.firstElementChild;
          if (m.tint && m.tint.length === 2) { leaf.style.setProperty('--t1', m.tint[0]); leaf.style.setProperty('--t2', m.tint[1]); }
          else { leaf.style.removeProperty('--t1'); leaf.style.removeProperty('--t2'); }
          fn.textContent = m.label || '';
          fp.textContent = m.fromText || '';
        }
        fol.classList.add('is-on');
      };
      list.addEventListener('pointermove', function (e) {
        var b = e.target.closest('[data-rb-moment]');
        if (!b) { fol.classList.remove('is-on'); cur = ''; return; }
        var r = list.getBoundingClientRect(), rtl = d.documentElement.dir === 'rtl';
        // Beside the pointer, towards the middle of the page, never past the list.
        // Towards the free end of the row (the mock-up's place), drifting with the pointer.
        var px = e.clientX - r.left, fw = 210;
        tx = rtl ? Math.max(-20, Math.min(r.width * 0.45 - fw, px - fw - 90)) : Math.min(r.width - fw + 20, Math.max(r.width * 0.55, px + 90));
        ty = e.clientY - r.top - 190;
        if (!fol.classList.contains('is-on')) { x = tx; y = ty; }
        show(b.getAttribute('data-rb-moment'));
        if (!raf) raf = requestAnimationFrame(tick);
      });
      list.addEventListener('pointerleave', function () { fol.classList.remove('is-on'); cur = ''; });
    }

    // ---------- the card that writes itself ----------
    var note = $('[data-rb-note]');
    if (!note) return;
    var q = $('[data-rb-note-q]', note), own = $('[data-rb-note-own]', note), cnt = $('[data-rb-note-n] bdi', note);
    var to = $('[data-rb-note-to]', note), useB = $('[data-rb-note-use]', note), useT = $('[data-rb-note-use-t]', note), writeB = $('[data-rb-note-write]', note);
    var ar = $('[data-rb-note-ar]');
    var lang = M.lang, writing = false, saved = M.card || '', savedFrom = saved ? 'own' : '', typer = 0, full = q.textContent;

    function slugNow() { return intent.occasion || ((M.moments || [])[0] || {}).slug || ''; }
    // "Happy birthday. May this year…" → "Happy birthday, Nadia — may this year…"
    function personal(line, name, lg) {
      line = String(line || ''); name = String(name || '').trim();
      if (!line || !name) return line;
      var m = line.match(/^([^.!؟?]{2,40})[.!؟?]\s+(.+)$/);
      if (m && m[1].split(/\s+/).length <= 4) {
        if (lg === 'ar') return m[1] + ' يا ' + name + ' — ' + m[2];
        return m[1] + ', ' + name + ' — ' + m[2].charAt(0).toLowerCase() + m[2].slice(1);
      }
      if (line.split(/\s+/).length <= 4) return line.replace(/[.!]$/, '') + (lg === 'ar' ? ' يا ' : ', ') + name;
      return line;
    }
    function lineFor(slug, lg) { var l = (M.lines || {})[slug] || {}; return l[lg] || ''; }
    function count(t) { if (cnt) cnt.textContent = fmt(T.count, [String(t || '').length, M.max]); }
    function setUsed(on) {
      if (!useB) return;
      useB.classList.toggle('is-used', on);
      if (useT) useT.textContent = on ? T.used : T.use;
    }
    function type(text) {
      clearTimeout(typer);
      full = text;
      var lg = M.langs[lang] || {};
      q.setAttribute('lang', lang); q.setAttribute('dir', lg.dir || 'ltr');
      count(text);
      if (reduced || !text) { q.textContent = text; q.classList.remove('is-typing'); return; }
      var i = 0; q.textContent = ''; q.classList.add('is-typing');
      (function step() { i++; q.textContent = text.slice(0, i); if (i < text.length) typer = setTimeout(step, 34 + Math.random() * 34); })();
    }
    // The line the card says: the whole of it, even while it is still typing.
    function current() { return writing ? own.value : full; }
    function finish() { clearTimeout(typer); q.textContent = full; q.classList.remove('is-typing'); }
    function draw() {
      if (writing) return;
      if (saved && savedFrom === 'own') { type(saved); return; }
      type(personal(lineFor(slugNow(), lang), intent.name, lang));
    }
    function drawAr() {
      if (!ar) return;
      var a = lineFor(slugNow(), 'ar');
      if (!a) { ar.hidden = true; return; }
      var first = a.split(/[.!؟]/)[0];
      ar.textContent = intent.name ? first + ' يا ' + intent.name : first;
      ar.hidden = false;
    }
    function drawTo() { if (to) to.textContent = intent.name ? fmt(T['for'], [intent.name]) : T.card; }

    // The card types its line when it comes into view.
    if (!reduced && 'IntersectionObserver' in w && !saved) {
      var shown = false;
      var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !shown) { shown = true; draw(); io2.disconnect(); } }); }, { threshold: 0.4 });
      io2.observe(note);
    } else { draw(); }
    drawAr();
    setUsed(!!saved);

    // Languages.
    $$('[data-rb-note-lang]', note).forEach(function (t) {
      t.addEventListener('click', function () {
        lang = t.getAttribute('data-rb-note-lang');
        $$('[data-rb-note-lang]', note).forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
        if (writing) { var lg = M.langs[lang] || {}; own.setAttribute('lang', lang); own.setAttribute('dir', lg.dir || 'ltr'); return; }
        savedFrom = savedFrom === 'own' ? 'own' : '';
        if (savedFrom !== 'own') { setUsed(false); }
        draw();
      });
    });
    // Arrow keys move between the language tabs.
    note.addEventListener('keydown', function (e) {
      var t = e.target.closest('[data-rb-note-lang]'); if (!t || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      var all = $$('[data-rb-note-lang]', note), i = all.indexOf(t), dir = (e.key === 'ArrowRight') !== (d.documentElement.dir === 'rtl') ? 1 : -1;
      var n = all[(i + dir + all.length) % all.length]; n.focus(); n.click(); e.preventDefault();
    });

    // Write my own: the line becomes editable, the counter follows.
    if (writeB) writeB.addEventListener('click', function () {
      finish(); writing = true;
      own.value = full; own.hidden = false; q.hidden = true;
      var lg = M.langs[lang] || {}; own.setAttribute('lang', lang); own.setAttribute('dir', lg.dir || 'ltr');
      own.focus(); count(own.value); setUsed(false);
    });
    if (own) own.addEventListener('input', function () { count(own.value); setUsed(false); });

    // Use this card: kept in the send intent, from where it fills checkout.
    if (useB) useB.addEventListener('click', function () {
      if (!writing) finish();
      var text = String(current() || '').trim().slice(0, M.max);
      if (!text) return;
      saved = text; savedFrom = writing ? 'own' : 'suggest';
      if (R) R.change({ card: text });
      setUsed(true);
    });

    // The sentence changed: the card follows the moment and the name.
    d.addEventListener('rb:intent', function (e) {
      var n = e.detail || {}, moved = n.occasion !== intent.occasion, renamed = n.name !== intent.name;
      intent = n;
      if (moved) {
        mark(n.occasion);
        // A suggested line that was kept no longer fits the new moment.
        if (saved && savedFrom === 'suggest' && R) { saved = ''; savedFrom = ''; setUsed(false); R.change({ card: '' }); }
      }
      if (moved || renamed) { drawTo(); drawAr(); if (!writing) draw(); }
    });
  }

  // Every copy of the section (a page or a builder can hold several), once each; YFRb.mount(scope)
  // runs this again on a subtree drawn later.
  function scan(scope) {
    scope = scope || d;
    var list = Array.prototype.slice.call(scope.querySelectorAll ? scope.querySelectorAll(SEL) : []);
    if (scope.matches && scope.matches(SEL)) list.unshift(scope);
    list.forEach(function (el) { if (el.hasAttribute('data-rb-init')) return; el.setAttribute('data-rb-init', ''); mount(el); });
  }
  if (w.YFRb && w.YFRb.define) w.YFRb.define(scan); else scan(d);
})(window, document);
