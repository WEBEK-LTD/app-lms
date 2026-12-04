/* Yalla Editor pages: tabs, one-at-a-time accordions, counters, progress
   bars and closing alerts. window.yallaEditorFront.init(el) sets up a part
   of the page again (the editor calls it after drawing an element). */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tabs(root) {
    var list = root.querySelectorAll('[data-ye-tabs]');
    Array.prototype.forEach.call(list, function (box) {
      if (box.yeReady) return;
      box.yeReady = true;
      var btns = Array.prototype.slice.call(box.querySelectorAll('.ye-tabs-nav [role="tab"]'));
      function show(i, focus) {
        btns.forEach(function (b, j) {
          var on = i === j, pane = box.ownerDocument.getElementById(b.getAttribute('aria-controls'));
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          if (on) b.removeAttribute('tabindex'); else b.setAttribute('tabindex', '-1');
          if (pane) pane.hidden = !on;
          if (on && focus) b.focus();
        });
      }
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () { show(i, false); });
        b.addEventListener('keydown', function (e) {
          var rtl = box.ownerDocument.dir === 'rtl' || getComputedStyle(box).direction === 'rtl';
          var next = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
          if (e.key === 'Home') { e.preventDefault(); show(0, true); }
          else if (e.key === 'End') { e.preventDefault(); show(btns.length - 1, true); }
          else if (next) { e.preventDefault(); show((i + next + btns.length) % btns.length, true); }
        });
      });
    });
  }

  function accordions(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.ye-acc[data-ye-one]'), function (acc) {
      if (acc.yeReady) return;
      acc.yeReady = true;
      acc.addEventListener('toggle', function (e) {
        var d = e.target;
        if (d.tagName !== 'DETAILS' || !d.open) return;
        Array.prototype.forEach.call(acc.querySelectorAll(':scope > details[open]'), function (o) { if (o !== d) o.open = false; });
      }, true);
    });
  }

  function fmt(n, dec, sep) {
    var s = n.toFixed(dec), parts = s.split('.');
    if (sep) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return parts.join('.');
  }

  function count(el) {
    var to = parseFloat(el.getAttribute('data-ye-count')) || 0, from = parseFloat(el.getAttribute('data-from')) || 0;
    var ms = parseInt(el.getAttribute('data-ms'), 10) || 0, dec = parseInt(el.getAttribute('data-dec'), 10) || 0, sep = el.getAttribute('data-sep') || '';
    if (reduce || ms <= 0) { el.textContent = fmt(to, dec, sep); return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e, dec, sep);
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function counters(root) {
    var els = Array.prototype.filter.call(root.querySelectorAll('[data-ye-count]'), function (el) { return !el.yeReady; });
    var bars = Array.prototype.filter.call(root.querySelectorAll('[data-ye-pct]'), function (el) { return !el.yeReady; });
    els.concat(bars).forEach(function (el) { el.yeReady = true; });
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(count); return; }
    bars.forEach(function (b) { b.style.width = '0%'; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        if (en.target.hasAttribute('data-ye-count')) count(en.target);
        else en.target.style.width = en.target.getAttribute('data-ye-pct') + '%';
      });
    }, { threshold: 0.3 });
    els.concat(bars).forEach(function (el) { io.observe(el); });
  }

  function alerts(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-ye-dismiss]'), function (b) {
      if (b.yeReady) return;
      b.yeReady = true;
      b.addEventListener('click', function () {
        var a = b.closest('.ye-alert');
        if (a) a.hidden = true;
      });
    });
  }

  function init(root) {
    root = root && root.querySelectorAll ? root : document;
    tabs(root); accordions(root); counters(root); alerts(root);
  }

  window.yallaEditorFront = { init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(document); });
  else init(document);
})();
