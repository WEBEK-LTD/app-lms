/* Ruban: best sellers (docs/RUBAN.md §6.13, §9): the pedestals rise in
 * turn, their lids lift and the products rise out once the section is in
 * view. Reduced motion: the final state. */
(function (w, d) {
  'use strict';
  var s = d.querySelector('[data-rb-best]');
  if (!s) return;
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
})(window, document);
