/*
 * Ruban: the app section (docs/RUBAN.md §6.18). The phone floats in when the
 * section comes into view, and its sentence and mini send bar follow the
 * visitor's answers: they copy the words of the page's own sentence and send
 * bar (textContent only) whenever an answer changes.
 */
(function (w, d) {
  'use strict';
  var SEL = '[data-rb-app]';
  function mount(box) {
    var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- reveal ----------
    if (!reduced && 'IntersectionObserver' in w) {
      box.classList.add('is-pending');
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          box.classList.remove('is-pending'); box.classList.add('is-in'); io.disconnect();
        });
      }, { threshold: 0.2 });
      io.observe(box);
    } else {
      box.classList.add('is-in');
    }

    // ---------- the phone follows the answers ----------
    function copy() {
      ['name', 'moment', 'area', 'when'].forEach(function (k) {
        var src = d.querySelector('#rb-sent [data-rb-answ="' + k + '"]'), dst = box.querySelector('[data-rb-ph="' + k + '"]');
        if (!src || !dst) return;
        var v = src.querySelector('[data-rb-val]');
        var empty = src.classList.contains('is-empty');
        // An empty name keeps the example name the server put there.
        if (empty && k === 'name') return;
        if (v) dst.textContent = v.textContent;
        dst.classList.toggle('is-empty', empty);
      });
      var who = d.querySelector('[data-rb-bar-who]'), n = d.querySelector('[data-rb-bar-n]');
      var pw = box.querySelector('[data-rb-ph-who]'), pn = box.querySelector('[data-rb-ph-n]');
      if (who && pw) pw.textContent = who.textContent;
      if (n && pn) pn.textContent = n.textContent;
    }
    var t = 0;
    function later() { clearTimeout(t); t = setTimeout(copy, 120); }
    d.addEventListener('rb:intent', later);
    d.addEventListener('rb:results', later);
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
