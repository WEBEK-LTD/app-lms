/* Ruban: the flash sale's flip-digit countdown, and the band's marquee
 * paused off screen (docs/RUBAN.md §6.11, §9). Nodes and text only. */
(function (w, d) {
  'use strict';
  var SEL = '[data-rb-flash]';
  function mount(sec) {
    var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (es) { sec.classList.toggle('is-off', !es[0].isIntersecting); }).observe(sec);
    }
    var clock = sec.querySelector('[data-rb-clock]');
    if (!clock) return;
    var end = parseInt(clock.getAttribute('data-rb-clock'), 10) * 1000;
    var skew = ((w.yfRb && w.yfRb.now) ? w.yfRb.now * 1000 : Date.now()) - Date.now();
    var units = {};
    Array.prototype.forEach.call(clock.querySelectorAll('[data-rb-flip]'), function (u) { units[u.getAttribute('data-rb-flip')] = u; });
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function set(k, v) {
      var u = units[k]; if (!u) return;
      var n = u.querySelector('[data-rb-flip-n]'), old = n.textContent;
      if (old === v) return;
      n.textContent = v;
      if (reduced || sec.classList.contains('is-off')) return;
      // The old number folds down over the new one.
      var fl = d.createElement('span'); fl.className = 'rb-flip__fl';
      var s = d.createElement('span'); s.textContent = old; fl.appendChild(s);
      n.parentNode.appendChild(fl);
      setTimeout(function () { if (fl.parentNode) fl.parentNode.removeChild(fl); }, 520);
    }
    function tick() {
      var left = Math.max(0, Math.floor((end - (Date.now() + skew)) / 1000));
      set('d', pad(Math.floor(left / 86400)));
      set('h', pad(Math.floor(left % 86400 / 3600)));
      set('m', pad(Math.floor(left % 3600 / 60)));
      set('s', pad(left % 60));
      if (left > 0) setTimeout(tick, 1000 - ((Date.now() + skew) % 1000));
    }
    tick();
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
