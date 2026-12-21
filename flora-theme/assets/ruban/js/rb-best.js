/* Ruban: best sellers (docs/RUBAN.md §6.13, §9): the pedestals rise in
 * turn, their lids lift and the products rise out once the section is in
 * view. Reduced motion: the final state. */
(function (w, d) {
  'use strict';
  var SEL = '[data-rb-best]';
  function mount(s) {
    var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
