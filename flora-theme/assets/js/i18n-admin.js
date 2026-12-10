/*
 * Yalla Flora — languages, admin helpers (no dependencies).
 * - Translation boxes: the slug placeholder follows the translated title.
 * - Flora Admin › Languages: filters submit on change.
 */
(function () {
  'use strict';

  function slugify(s) {
    s = String(s || '').toLowerCase().trim();
    if (s.normalize) s = s.normalize('NFKD').replace(/[̀-ͯ]/g, '');
    return s.replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  }

  function boxes() {
    document.querySelectorAll('[data-yf-tr-box]').forEach(function (box) {
      var title = box.querySelector('[data-yf-tr-title]');
      var slug = box.querySelector('[data-yf-tr-slug]');
      if (!title || !slug) return;
      var orig = slug.getAttribute('placeholder') || '';
      var sync = function () {
        slug.setAttribute('placeholder', title.value ? slugify(title.value) : orig);
      };
      title.addEventListener('input', sync);
      sync();
    });
  }

  function filters() {
    document.querySelectorAll('[data-yf-autosubmit]').forEach(function (el) {
      el.addEventListener('change', function () {
        if (el.form) el.form.submit();
      });
    });
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    boxes();
    filters();
  });
})();
