/*
 * Yalla Flora — language and currency switchers (dropdown style).
 * Disclosure pattern: a button toggles a list of links.
 * Keyboard: Enter/Space/ArrowDown open (focus on the current choice),
 * ArrowUp opens on the last one, arrows/Home/End move, Esc closes and
 * returns focus, Tab or a click outside closes. Vanilla, no dependencies.
 */
(function () {
  'use strict';

  var openSw = null;

  function menuOf(sw) { return sw.querySelector('.yf-switch__menu'); }
  function btnOf(sw) { return sw.querySelector('.yf-switch__btn'); }
  function links(sw) { return Array.prototype.slice.call(sw.querySelectorAll('.yf-switch__menu a')); }

  function close(sw, focusButton) {
    var m = menuOf(sw), b = btnOf(sw);
    if (!m || m.hidden) return;
    m.hidden = true;
    b.setAttribute('aria-expanded', 'false');
    sw.classList.remove('is-open');
    if (openSw === sw) openSw = null;
    if (focusButton) b.focus();
  }

  function open(sw, focus) {
    if (openSw && openSw !== sw) close(openSw);
    var m = menuOf(sw), b = btnOf(sw);
    if (!m) return;
    m.hidden = false;
    b.setAttribute('aria-expanded', 'true');
    sw.classList.add('is-open');
    openSw = sw;
    if (focus) {
      var list = links(sw), cur = m.querySelector('[aria-current]');
      var target = focus === 'last' ? list[list.length - 1] : (cur || list[0]);
      if (target) target.focus();
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var b = t && t.closest ? t.closest('.yf-switch__btn') : null;
    if (b) {
      var sw = b.closest('[data-yf-switch]');
      if (!sw) return;
      if (menuOf(sw).hidden) open(sw, false); else close(sw);
      return;
    }
    if (openSw && !openSw.contains(t)) close(openSw);
  });

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    var sw = t && t.closest ? t.closest('[data-yf-switch]') : null;
    if (!sw) return;
    var onButton = t.classList.contains('yf-switch__btn');
    var list = links(sw), i = list.indexOf(t), n = list.length;
    if (!n) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (onButton) open(sw, 'current'); else list[(i + 1) % n].focus();
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (onButton) open(sw, 'last'); else list[(i - 1 + n) % n].focus();
        break;
      case 'Home':
        if (i > -1) { e.preventDefault(); list[0].focus(); }
        break;
      case 'End':
        if (i > -1) { e.preventDefault(); list[n - 1].focus(); }
        break;
      case 'Escape':
      case 'Esc':
        if (openSw === sw) { e.preventDefault(); close(sw, true); }
        break;
      case 'Tab':
        if (openSw === sw && i > -1) close(sw);
        break;
      default:
        // Type a letter to jump to a choice.
        if (i > -1 && e.key && e.key.length === 1) {
          var k = e.key.toLowerCase();
          for (var j = 1; j <= n; j++) {
            var c = list[(i + j) % n];
            if ((c.textContent || '').trim().toLowerCase().indexOf(k) === 0) { c.focus(); break; }
          }
        }
    }
  });

  // Focus moved elsewhere (screen reader, programmatic): close.
  document.addEventListener('focusin', function (e) {
    if (openSw && !openSw.contains(e.target)) close(openSw);
  });
})();
