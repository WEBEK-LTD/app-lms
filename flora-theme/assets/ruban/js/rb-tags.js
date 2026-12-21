/* Ruban: the collection tags sway like pendulums (docs/RUBAN.md §6.10, §9):
 * damped, pushed by the scroll's speed and by a pointer passing near them.
 * The loop runs only while the section is on screen and the tags move. */
(function (w, d) {
  'use strict';
  var SEL = '[data-rb-tags]';
  function mount(box) {
    var tags = Array.prototype.slice.call(box.querySelectorAll('[data-rb-tag]'));
    var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A tag drops into place when the ribbon reaches it.
    tags.forEach(function (t) {
      t.addEventListener('rb:hang', function () { if (!reduced && !t.classList.contains('rb-no-ribbon')) { t.classList.add('is-drop'); kick(t, 1.6); } });
    });
    if (reduced || !tags.length) return;
    var K = 0.018, C = 0.06, MAX = 14;            // spring, damping, the widest swing (deg)
    var st = tags.map(function () { return { a: 0, v: 0 }; });
    var on = false, run = false, lastY = w.scrollY, lastT = 0;
    function kick(t, v) { var i = tags.indexOf(t); if (i >= 0) { st[i].v += v; go(); } }
    function frame(ts) {
      var dt = lastT ? Math.min(3, (ts - lastT) / 16.7) : 1, moving = false;
      lastT = ts;
      st.forEach(function (s, i) {
        s.v += (-K * s.a - C * s.v) * dt;
        s.a = Math.max(-MAX, Math.min(MAX, s.a + s.v * dt));
        if (Math.abs(s.a) > 0.02 || Math.abs(s.v) > 0.02) moving = true; else { s.a = 0; s.v = 0; }
        tags[i].style.setProperty('--sway', s.a.toFixed(2) + 'deg');
      });
      if (moving && on) w.requestAnimationFrame(frame); else { run = false; lastT = 0; }
    }
    function go() { if (on && !run) { run = true; w.requestAnimationFrame(frame); } }
    // The scroll's speed swings them, each a little differently.
    w.addEventListener('scroll', function () {
      if (!on) { lastY = w.scrollY; return; }
      var dy = w.scrollY - lastY; lastY = w.scrollY;
      if (!dy) return;
      var f = Math.max(-1.2, Math.min(1.2, dy * 0.02));
      st.forEach(function (s, i) { s.v += f * (0.6 + 0.4 * Math.sin(i * 1.7)) * (i % 2 ? 1 : -0.8); });
      go();
    }, { passive: true });
    // A pointer passing near a tag brushes it.
    var px = null;
    box.addEventListener('pointermove', function (e) {
      var vx = px === null ? 0 : e.clientX - px; px = e.clientX;
      if (!vx) return;
      tags.forEach(function (t, i) {
        var r = t.getBoundingClientRect();
        if (e.clientY < r.top - 60 || e.clientY > r.bottom + 20) return;
        var dist = Math.abs(e.clientX - (r.left + r.width / 2));
        if (dist > r.width * 1.2) return;
        st[i].v += Math.max(-1.5, Math.min(1.5, vx * 0.05)) * (1 - dist / (r.width * 1.2));
      });
      go();
    });
    box.addEventListener('pointerleave', function () { px = null; });
    // Paused off screen.
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) go(); }).observe(box);
    } else { on = true; }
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
