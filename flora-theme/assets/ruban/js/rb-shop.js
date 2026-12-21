/* Ruban: "All N gifts" and the pull tab (docs/RUBAN.md §6.14–6.15, §9).
 * One chip at a time filters the grid (real counts from
 * yalla-flora/v1/rb/products), the sort reorders it, cards glide (FLIP)
 * and the ones that leave fold away like a closing leaf; the satin tab
 * pulls the next page (drag it down, or press it). No HTML strings from
 * data: cards come from YFRb.card(). */
(function (w, d) {
  'use strict';
  var C = w.yfRbShop, R = w.YFRb;
  if (!C || !R) return;
  var reduced = !!R.reduced;


  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function num(n) { return String(n); }
  function plural(key, n, args) {
    var f = (C.pl || {})[key] || [], i;
    n = Math.abs(parseInt(n, 10) || 0);
    if (C.lang === 'ar') i = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : (n % 100 >= 3 && n % 100 <= 10) ? 3 : n % 100 >= 11 ? 4 : 5;
    else if (C.lang === 'fr') i = n > 1 ? 1 : 0;
    else i = n === 1 ? 0 : 1;
    return R.fmt(f[Math.min(i, f.length - 1)] || '', args || [n]);
  }

  function init(box) {
    var grid = $('[data-rb-grid]', box), more = $('[data-rb-more]', box), pull = $('[data-rb-pull]', box);
    var shown = $('[data-rb-shown]', box), prog = $('[data-rb-prog]', box), none = $('[data-rb-none]', box);
    var sortSel = $('[data-rb-shop-sort]', box), colToggle = $('[data-rb-colours-toggle]', box), cols = $('[data-rb-colours]', box);
    var st = { k: 'all', sort: 'soonest', page: 1, first: parseInt(box.getAttribute('data-first'), 10) || 10, per: parseInt(box.getAttribute('data-per'), 10) || 24, zone: box.getAttribute('data-zone') || '', date: '', occasion: '', busy: false, seq: 0 };
    var I0 = w.YFRb && w.YFRb.intent ? w.YFRb.intent() : {};
    st.date = I0.date || ''; st.occasion = I0.occasion || '';

    function params(page) {
      var p = { lang: C.lang, sort: st.sort, page: page, per_page: st.per, first: st.first };
      if (st.zone) p.zone = st.zone;
      if (st.date) p.date = st.date;
      if (st.occasion) p.occasion = st.occasion;
      var k = st.k;
      if (k === 'today' || k === 'offer' || k === 'best') p[k] = 1;
      else if (k.indexOf('cat:') === 0) p.cat = k.slice(4);
      else if (k.indexOf('max:') === 0) p.max = k.slice(4);
      else if (k.indexOf('col:') === 0) p.colour = k.slice(4);
      return Object.keys(p).map(function (x) { return encodeURIComponent(x) + '=' + encodeURIComponent(p[x]); }).join('&');
    }
    function fetchPage(page) {
      return w.fetch(C.rest + (C.rest.indexOf('?') < 0 ? '?' : '&') + params(page), { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    }
    function counts(r) {
      (r.chips || []).forEach(function (c) {
        var b = box.querySelector('.rb-chipf[data-k="' + c.k + '"] [data-n]');
        if (b) b.textContent = num(c.count);
        var l = box.querySelector('.rb-chipf[data-k="' + c.k + '"] > span');
        if (l && c.label) l.textContent = c.label;
      });
      if (shown) shown.textContent = plural('shown', r.total, [r.shown, r.total]);
      if (prog) {
        prog.setAttribute('aria-valuemax', String(r.total)); prog.setAttribute('aria-valuenow', String(r.shown));
        var i = $('i', prog); if (i) i.style.inlineSize = (r.total ? Math.round(1000 * r.shown / r.total) / 10 : 0) + '%';
      }
      if (more) more.hidden = !r.more;
      if (none) none.hidden = r.total > 0;
      if (w.YFRibbon && w.YFRibbon.redraw) { var root = box.closest('[data-rb-ribbon-root]'); if (root) setTimeout(function () { w.YFRibbon.redraw(root); }, 700); }
    }
    // A new answer: FLIP the cards that stay, fold the ones that leave, leaf in the new ones.
    function replace(r) {
      var old = {}, first = {};
      $$('.rb-card', grid).forEach(function (c) { var id = c.getAttribute('data-rb-card'); old[id] = c; first[id] = c.getBoundingClientRect(); });
      var keep = {}; (r.products || []).forEach(function (p) { keep[p.id] = true; });
      var outs = Object.keys(old).filter(function (id) { return !keep[id]; });
      outs.forEach(function (id) { old[id].classList.add('is-out'); });
      setTimeout(function () {
        outs.forEach(function (id) { if (old[id].parentNode) old[id].parentNode.removeChild(old[id]); });
        var frag = d.createDocumentFragment();
        (r.products || []).forEach(function (p, i) {
          var c = old[p.id] || R.card(p);
          if (!c) return;
          if (!old[p.id] && !reduced) { c.classList.add('is-in'); c.style.animationDelay = (i * 35) + 'ms'; }
          frag.appendChild(c);
        });
        grid.appendChild(frag);
        if (!reduced) {
          (r.products || []).forEach(function (p) {
            var c = old[p.id]; if (!c || !first[p.id]) return;
            var b = c.getBoundingClientRect(), dx = first[p.id].left - b.left, dy = first[p.id].top - b.top;
            if (!dx && !dy) return;
            c.style.transition = 'none'; c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
            requestAnimationFrame(function () { c.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; c.style.transform = ''; });
          });
        }
        counts(r);
      }, outs.length && !reduced ? 460 : 0);
    }
    function reload() {
      var my = ++st.seq;
      st.page = 1;
      grid.setAttribute('aria-busy', 'true');
      fetchPage(1).then(function (r) { if (my === st.seq) replace(r); }).catch(function () {}).then(function () { if (my === st.seq) grid.setAttribute('aria-busy', 'false'); });
    }
    function loadMore() {
      if (st.busy) return;
      st.busy = true; pull.classList.add('is-busy'); grid.setAttribute('aria-busy', 'true');
      var my = st.seq;
      fetchPage(st.page + 1).then(function (r) {
        if (my !== st.seq) return;
        st.page = r.page;
        var frag = d.createDocumentFragment(), firstNew = null;
        (r.products || []).forEach(function (p, i) {
          if (grid.querySelector('[data-rb-card="' + p.id + '"]')) return;
          var c = R.card(p); if (!c) return;
          if (!reduced) { c.classList.add('is-in'); c.style.animationDelay = (i * 30) + 'ms'; }
          if (!firstNew) firstNew = c;
          frag.appendChild(c);
        });
        grid.appendChild(frag);
        counts(r);
        var a = firstNew && $('.rb-card__n a', firstNew); if (a) a.focus({ preventScroll: true });
      }).catch(function () {}).then(function () { st.busy = false; pull.classList.remove('is-busy'); grid.setAttribute('aria-busy', 'false'); });
    }

    // Chips: one at a time.
    box.addEventListener('click', function (e) {
      var c = e.target.closest('.rb-chipf[data-k], .rb-col[data-k]');
      if (!c || !box.contains(c)) return;
      var k = c.getAttribute('data-k');
      st.k = st.k === k && k !== 'all' ? 'all' : k;
      $$('.rb-chipf[data-k], .rb-col[data-k]', box).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === st.k ? 'true' : 'false'); });
      if (colToggle) colToggle.setAttribute('aria-pressed', st.k.indexOf('col:') === 0 ? 'true' : 'false');
      reload();
    });
    if (colToggle && cols) {
      colToggle.addEventListener('click', function () {
        var open = colToggle.getAttribute('aria-expanded') !== 'true';
        colToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        cols.hidden = !open;
        if (open) { var f = $('.rb-col', cols); if (f) f.focus(); }
      });
    }
    if (sortSel) sortSel.addEventListener('change', function () { st.sort = sortSel.value; reload(); });
    // The answers changed (area, day, occasion): "Arrives soonest" and the "today" chip follow,
    // the chip in the send pill's own scope.
    d.addEventListener('rb:intent', function (e) {
      var x = e.detail || {}, z = x.zone || '', dt = x.date || '', o = x.occasion || '';
      if (z === st.zone && dt === st.date && o === st.occasion) return;
      st.zone = z; st.date = dt; st.occasion = o; reload();
    });

    // The pull tab: press it, or drag it down (elastic, snaps back).
    if (pull) {
      var y0 = null, dy = 0, dragged = false;
      pull.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); dragged = false; return; } loadMore(); });
      pull.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        y0 = e.clientY; dy = 0; dragged = false;
        try { pull.setPointerCapture(e.pointerId); } catch (er) { }
        pull.classList.add('is-drag');
      });
      pull.addEventListener('pointermove', function (e) {
        if (y0 === null) return;
        dy = Math.max(0, e.clientY - y0);
        if (dy > 6) dragged = true;
        if (!reduced) pull.style.transform = 'translateY(' + (dy > 0 ? 120 * (1 - Math.exp(-dy / 120)) : 0) + 'px) scaleY(' + (1 + Math.min(dy, 160) / 900) + ')';
      });
      var end = function () {
        if (y0 === null) return;
        y0 = null;
        pull.classList.remove('is-drag');
        pull.style.transform = '';
        if (dy > 64) loadMore();
      };
      pull.addEventListener('pointerup', end);
      pull.addEventListener('pointercancel', end);
    }
  }
  var SEL = '[data-rb-shop]';
  // Every copy of the section (a page or a builder can hold several), once each; YFRb.mount(scope)
  // runs this again on a subtree drawn later.
  function scan(scope) {
    scope = scope || d;
    var list = Array.prototype.slice.call(scope.querySelectorAll ? scope.querySelectorAll(SEL) : []);
    if (scope.matches && scope.matches(SEL)) list.unshift(scope);
    list.forEach(function (el) { if (el.hasAttribute('data-rb-init')) return; el.setAttribute('data-rb-init', ''); init(el); });
  }
  if (w.YFRb && w.YFRb.define) w.YFRb.define(scan); else scan(d);
})(window, document);
