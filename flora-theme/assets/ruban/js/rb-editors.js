/* Ruban in a builder's canvas: the ribbon engine shows every run, bow and
 * tag in its final state, so editing never waits on an animation. A widget
 * the builder draws again (a control changed, a widget dropped in) becomes a
 * ribbon root again: YFRibbon.scan() starts the new root and its bows, and
 * YFRb.mount() wires its section script. The
 * Yalla Editor calls window.yallaThemeInit(el) (chained, not replaced);
 * Elementor fires its element_ready hook. */
(function (w, d) {
  'use strict';
  if (d.querySelector('[data-rb-ed-edit]') || d.currentScript) {
    d.documentElement.setAttribute('data-rb-motion', 'off');
  }
  function scan(el) {
    if (!el || !w.YFRibbon) { return; }
    if ((el.classList && el.classList.contains('rb-ed')) || (el.querySelector && el.querySelector('.rb-ed'))) {
      w.YFRibbon.scan(el);
      // The section scripts wire the new copy too (each root once).
      if (w.YFRb && w.YFRb.mount) { w.YFRb.mount(el); }
    }
  }
  var before = w.yallaThemeInit;
  w.yallaThemeInit = function (el) {
    if (typeof before === 'function') { try { before(el); } catch (e) { /* another module */ } }
    scan(el);
  };
  function hook() {
    var F = w.elementorFrontend;
    if (F && F.hooks) { F.hooks.addAction('frontend/element_ready/widget', function (s) { scan(s && s[0]); }); }
  }
  if (w.jQuery) { w.jQuery(w).on('elementor/frontend/init', hook); }
})(window, document);
