/* Ruban: the deck of review note cards (docs/RUBAN.md §6.17, §9). The
 * cards are dealt in when the section comes into view; dragging or swiping
 * the front card, or the arrows, send it to the back of the hand. The
 * cards are the server's; this only moves them. Reduced motion: no deal,
 * no flight. */
(function (w, d) {
  'use strict';
  var SEL = '[data-rb-rev]';
  function mount(s) {
    var deck = s.querySelector('[data-rb-deck]');
    var cards = deck ? Array.prototype.slice.call(deck.querySelectorAll('[data-rb-nc]')) : [];
    var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = w.yfRbReviews || {};
    var FAN = [0, -1, 1, -2, 2];

    // Reveal.
    (function () {
      if (reduced || !('IntersectionObserver' in w)) { s.classList.add('is-in'); return; }
      var r = s.getBoundingClientRect();
      if (r.top < w.innerHeight * 0.85) { s.classList.add('is-in'); return; }
      s.classList.add('is-pending');
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          s.classList.add('is-in');
          requestAnimationFrame(function () { s.classList.remove('is-pending'); });
          io.disconnect();
        });
      }, { threshold: 0.2 });
      io.observe(s);
    })();

    if (cards.length < 2) return;
    var order = cards.map(function (c, i) { return i; });
    var dots = Array.prototype.slice.call(deck.querySelectorAll('.rb-deck__dots i'));
    var live = deck.querySelector('[data-rb-deck-live]');
    var busy = false;

    function fmt(t, a) { var i = 0; return String(t || '').replace(/%(\d+\$)?s/g, function (m, n) { var k = n ? parseInt(n, 10) - 1 : i++; return a[k] != null ? String(a[k]) : ''; }); }
    function apply(say) {
      order.forEach(function (ci, p) {
        var c = cards[ci], k = FAN[p] != null ? FAN[p] : 0, front = p === 0;
        c.style.setProperty('--k', String(k));
        c.style.setProperty('--ak', String(Math.abs(k)));
        c.classList.toggle('is-front', front);
        c.setAttribute('aria-hidden', front ? 'false' : 'true');
        Array.prototype.forEach.call(c.querySelectorAll('a'), function (a) { a.setAttribute('tabindex', front ? '0' : '-1'); });
      });
      dots.forEach(function (dt, i) { dt.classList.toggle('is-on', i === order[0]); });
      if (say && live) live.textContent = fmt(W.of || '%1$s / %2$s', [order[0] + 1, cards.length]);
    }
    function next(dir) {
      if (busy) return;
      var c = cards[order[0]];
      if (reduced) { order.push(order.shift()); apply(true); return; }
      busy = true;
      var rtl = d.documentElement.dir === 'rtl';
      var x = (dir || (rtl ? 1 : -1)) * 340;
      c.classList.add('is-fly');
      c.style.transform = 'translateX(' + x + 'px) rotate(' + (x / 24) + 'deg)';
      setTimeout(function () {
        c.style.transform = '';
        order.push(order.shift());
        apply(true);
        setTimeout(function () { c.classList.remove('is-fly'); busy = false; }, 60);
      }, 320);
    }
    function prev() {
      if (busy) return;
      order.unshift(order.pop());
      apply(true);
    }
    var bn = deck.querySelector('[data-rb-deck-next]'), bp = deck.querySelector('[data-rb-deck-prev]');
    if (bn) bn.addEventListener('click', function () { next(0); });
    if (bp) bp.addEventListener('click', prev);

    // Drag or swipe the front card.
    var start = null, dx = 0, dy = 0, card = null;
    deck.addEventListener('pointerdown', function (e) {
      if (busy || e.button > 0) return;
      var c = e.target.closest('[data-rb-nc]');
      if (!c || !c.classList.contains('is-front') || e.target.closest('a')) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId }; dx = 0; dy = 0; card = c;
    });
    deck.addEventListener('pointermove', function (e) {
      if (!start || e.pointerId !== start.id) return;
      dx = e.clientX - start.x; dy = e.clientY - start.y;
      if (!deck.classList.contains('is-drag')) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        deck.classList.add('is-drag');
        try { deck.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
      }
      card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 22) + 'deg)';
    });
    function end(e) {
      if (!start || (e && e.pointerId !== start.id)) return;
      var dragged = deck.classList.contains('is-drag');
      deck.classList.remove('is-drag');
      start = null;
      if (!dragged) return;
      if (Math.abs(dx) > 70) { next(dx > 0 ? 1 : -1); } else if (card) { card.style.transform = ''; }
    }
    deck.addEventListener('pointerup', end);
    deck.addEventListener('pointercancel', end);
    // A drag is not a click on the card's link.
    deck.addEventListener('click', function (e) { if (Math.abs(dx) > 8 && e.target.closest('[data-rb-nc]')) { e.preventDefault(); dx = 0; } }, true);
    apply(false);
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
