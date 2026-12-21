/* Ruban in a builder's canvas: the ribbon engine shows every run, bow and
 * tag in its final state, so editing never waits on an animation. A widget
 * Elementor draws again (a control changed, a widget dropped in) becomes a
 * ribbon root again: YFRibbon.scan() starts the new root and its bows. */
(function (w, d) {
  'use strict';
  if (d.querySelector('[data-rb-ed-edit]') || d.currentScript) {
    d.documentElement.setAttribute('data-rb-motion', 'off');
  }
  function ready(s) {
    var el = s && s[0];
    if (el && w.YFRibbon && el.querySelector('.rb-ed')) { w.YFRibbon.scan(el); }
  }
  function hook() {
    var F = w.elementorFrontend;
    if (F && F.hooks) { F.hooks.addAction('frontend/element_ready/widget', ready); }
  }
  if (w.jQuery) { w.jQuery(w).on('elementor/frontend/init', hook); }
})(window, document);
