/* Yalla SEO box: character counts, the live Google preview and the social image picker. */
(function () {
  'use strict';
  var C = window.yallaSeoBox || { sep: '|', site: '', i18n: {} };
  var T = C.i18n || {};

  function fmt(s, a) { var i = 0; return String(s || '').replace(/%(\d)\$d/g, function (m, n) { return a[+n - 1]; }).replace(/%d/g, function () { return a[i++]; }); }

  // Counts: "48 characters (best 30–60)", coloured by range.
  document.querySelectorAll('[data-ysb-count]').forEach(function (el) {
    var range = el.getAttribute('data-ysb-count').split(',').map(Number);
    var out = el.parentNode.querySelector('.ysb-count');
    if (!out) return;
    function upd() {
      var v = el.value || el.getAttribute('placeholder') || '';
      var n = v.length;
      out.textContent = fmt(T.count || '%1$d / %2$d–%3$d', [n, range[0], range[1]]);
      out.classList.remove('ok', 'warn', 'bad');
      out.classList.add(n >= range[0] && n <= range[1] ? 'ok' : (n > range[1] + 10 || n < range[0] / 2 ? 'bad' : 'warn'));
    }
    el.addEventListener('input', upd);
    upd();
  });

  // Live preview of the title and description.
  var box = document.querySelector('[data-ysb]');
  if (box) {
    box.querySelectorAll('[data-ysb-in]').forEach(function (el) {
      var out = box.querySelector('[data-ysb-out="' + el.getAttribute('data-ysb-in') + '"]');
      if (!out) return;
      el.addEventListener('input', function () {
        var v = el.value.trim();
        if ('title' === el.getAttribute('data-ysb-in')) {
          v = v.replace(/%sep%/g, C.sep).replace(/%sitename%/g, C.site).replace(/%title%/g, (document.getElementById('title') || {}).value || '').replace(/%[a-z_]+%/g, '').replace(/\s+/g, ' ').trim();
        }
        out.textContent = v || out.getAttribute('data-fallback') || '';
      });
    });
  }

  // Social image from the media library.
  document.querySelectorAll('[data-ysb-media]').forEach(function (wrap) {
    var input = wrap.querySelector('input[type=hidden]'), prev = wrap.querySelector('.ysb-media-prev');
    var pick = wrap.querySelector('[data-ysb-pick]'), clear = wrap.querySelector('[data-ysb-clear]');
    var frame = null;
    if (pick) pick.addEventListener('click', function (e) {
      e.preventDefault();
      if (!window.wp || !wp.media) return;
      if (!frame) {
        frame = wp.media({ title: T.choose || 'Choose image', button: { text: T.use || 'Use this image' }, library: { type: 'image' }, multiple: false });
        frame.on('select', function () {
          var a = frame.state().get('selection').first().toJSON();
          input.value = String(parseInt(a.id, 10) || '');
          var url = (a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url) || '';
          var img = document.createElement('img');
          img.alt = '';
          try { var u = new URL(url, window.location.href); if (u.protocol === 'http:' || u.protocol === 'https:') img.src = u.href; } catch (x) {} // dom-sink-ok: parsed URL, http(s) only (from the media library)
          prev.replaceChildren(img);
          if (clear) clear.hidden = false;
        });
      }
      frame.open();
    });
    if (clear) clear.addEventListener('click', function (e) {
      e.preventDefault();
      input.value = '';
      prev.replaceChildren();
      clear.hidden = true;
    });
  });
})();
