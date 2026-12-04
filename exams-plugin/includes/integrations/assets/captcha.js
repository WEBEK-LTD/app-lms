/* Yalla Exams bot check (reCAPTCHA v2 / v3 or Turnstile) for exams on a site
   without Yalla LMS's own check. Same small API as Yalla LMS:
   YallaCaptcha.fields(action) -> Promise<{ captcha, human }>; YallaCaptcha.took(data). */
(function () {
  'use strict';
  if (window.YallaCaptcha) { return; } // Yalla LMS's check is on the page already.
  var C = window.yallaExamsCaptcha || {};
  var pass = '';
  var boxes = [];

  function provider() {
    if (C.provider === 'turnstile') { return window.turnstile || null; }
    return window.grecaptcha && window.grecaptcha.render ? window.grecaptcha : null;
  }
  function whenReady() {
    return new Promise(function (resolve) {
      var tries = 0;
      (function wait() {
        var p = provider();
        if (p) {
          if (C.provider === 'recaptcha' && p.ready) { p.ready(function () { resolve(p); }); } else { resolve(p); }
          return;
        }
        if (++tries > 100) { resolve(null); return; }
        setTimeout(wait, 100);
      })();
    });
  }
  function mount() {
    if (!C.provider || (C.provider === 'recaptcha' && C.version === 'v3')) { return; }
    whenReady().then(function (p) {
      if (!p) { return; }
      document.querySelectorAll('[data-yl-captcha]').forEach(function (box) {
        if (box.getAttribute('data-ye-done')) { return; }
        box.setAttribute('data-ye-done', '1');
        var opts = { sitekey: C.siteKey, theme: C.theme === 'dark' ? 'dark' : 'light' };
        boxes.push({ box: box, id: p.render(box, opts) });
      });
    });
  }
  function visible(el) { return !!(el && el.offsetParent !== null); }
  function token(p) {
    var w = boxes.filter(function (b) { return visible(b.box); })[0] || boxes[0];
    if (!w) { return ''; }
    try { return p.getResponse(w.id) || ''; } catch (e) { return ''; }
  }

  window.YallaCaptcha = {
    on: !!C.provider,
    mount: mount,
    fields: function (action) {
      if (!C.provider) { return Promise.resolve({}); }
      if (pass) { return Promise.resolve({ human: pass }); }
      return whenReady().then(function (p) {
        if (!p) { return {}; }
        if (C.provider === 'recaptcha' && C.version === 'v3') {
          return p.execute(C.siteKey, { action: action || 'exam' }).then(function (t) { return { captcha: t }; }, function () { return {}; });
        }
        return { captcha: token(p) };
      });
    },
    took: function (data) {
      if (data && typeof data.human === 'string' && data.human) {
        pass = data.human;
        boxes.forEach(function (b) { b.box.hidden = true; });
      }
    },
    reset: function () {
      var p = provider();
      if (!p) { return; }
      boxes.forEach(function (b) { try { p.reset(b.id); } catch (e) { /* not rendered */ } });
    }
  };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', mount); } else { mount(); }
})();
