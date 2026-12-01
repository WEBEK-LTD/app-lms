/* Yalla LMS bot check: reCAPTCHA v2/v3 or Cloudflare Turnstile, behind one small API.
   YallaCaptcha.fields(action) → Promise<{ captcha, human }> to send with a request;
   YallaCaptcha.took(response) keeps the "human pass" the server returns. */
(function () {
  'use strict';
  var C = window.yallaCaptchaConfig || {};
  var state = { pass: '', widgets: [] };

  function api() {
    if (C.provider === 'turnstile') return window.turnstile || null;
    return window.grecaptcha && window.grecaptcha.render ? window.grecaptcha : null;
  }
  function ready() {
    return new Promise(function (resolve) {
      var n = 0;
      (function wait() {
        var a = api();
        if (a) { if (C.provider === 'recaptcha' && a.ready) a.ready(function () { resolve(a); }); else resolve(a); return; }
        if (++n > 100) { resolve(null); return; }
        setTimeout(wait, 100);
      })();
    });
  }
  function visible(el) { return !!(el && el.offsetParent !== null); }

  /* Visible widgets (v2 checkbox and Turnstile) go in every [data-yl-captcha] box. */
  function mount() {
    if (!C.provider || (C.provider === 'recaptcha' && C.version === 'v3')) return;
    ready().then(function (a) {
      if (!a) return;
      Array.prototype.forEach.call(document.querySelectorAll('[data-yl-captcha]'), function (box) {
        if (box.getAttribute('data-done')) return;
        box.setAttribute('data-done', '1');
        var id = a.render(box, { sitekey: C.siteKey, theme: document.documentElement.getAttribute('data-yl-theme') === 'light' ? 'light' : 'auto' });
        state.widgets.push({ box: box, id: id });
        box.hidden = !!state.pass;
      });
    });
  }
  function widgetToken(a) {
    // The widget the student can see (the card has one per step that needs it).
    var w = state.widgets.filter(function (x) { return visible(x.box); })[0] || state.widgets[0];
    if (!w) return '';
    try { return a.getResponse(w.id) || ''; } catch (e) { return ''; }
  }

  window.YallaCaptcha = {
    on: !!C.provider,
    mount: mount,
    fields: function (action) {
      if (!C.provider) return Promise.resolve({});
      if (state.pass) return Promise.resolve({ human: state.pass });
      return ready().then(function (a) {
        if (!a) return {};
        if (C.provider === 'recaptcha' && C.version === 'v3') {
          return a.execute(C.siteKey, { action: action || 'login' }).then(function (t) { return { captcha: t }; }, function () { return {}; });
        }
        return { captcha: widgetToken(a) };
      });
    },
    took: function (d) {
      if (!C.provider || !d) return;
      if (d.human) {
        state.pass = d.human;
        state.widgets.forEach(function (w) { w.box.hidden = true; });
      } else if (d.code === 'captcha') {
        // The pass ran out: show the box again for a fresh tick.
        state.pass = '';
        state.widgets.forEach(function (w) { w.box.hidden = false; });
      }
      var a = api();
      if (a && a.reset && !(C.provider === 'recaptcha' && C.version === 'v3')) state.widgets.forEach(function (w) { try { a.reset(w.id); } catch (e) {} });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
