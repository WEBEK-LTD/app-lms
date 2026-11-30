/* Yalla LMS sign-in: four methods, WhatsApp/email codes, new accounts, password reset. */
(function () {
  'use strict';
  function sameSite(url) { var u; try { u = new URL(url, window.location.href); } catch (e) { return ''; } return u.origin === window.location.origin && /^https?:$/.test(u.protocol) ? u.href : ''; }
  var C = window.yallaAuth;
  var root = document.querySelector('[data-yl-auth]');
  if (!C || !root) return;
  var T = C.i18n || {};
  var M = C.methods || {};
  var state = { tab: 'signin', channel: 'phone', kind: 'code', challenge: null, purpose: 'login', token: null, timer: null, target: '' };

  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var msg = $('.yl-msg');

  function say(text, ok) { msg.textContent = text || ''; msg.className = 'yl-msg' + (ok ? ' ok' : ''); msg.hidden = !text; }
  function step(name) { $$('.yl-step').forEach(function (s) { s.hidden = s.getAttribute('data-step') !== name; }); if (msg.hasAttribute('data-keep')) msg.removeAttribute('data-keep'); else say(''); var f = $('[data-step="' + name + '"] input:not([type=hidden]):not([type=checkbox])'); if (f) setTimeout(function () { f.focus(); }, 30); }
  function busy(form, on) { $$('button[type=submit]', form).forEach(function (b) { b.disabled = on; if (on) { b.dataset.t = b.textContent; b.textContent = T.working; } else if (b.dataset.t) b.textContent = b.dataset.t; }); }

  function api(path, body) {
    return fetch(C.rest + path, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json().then(function (d) { d.__ok = r.ok; return d; }); });
  }

  function allowed(ch, kind) { return !!M[ch + '_' + kind]; }
  function firstChannel() { return (C.first || '').indexOf('email') === 0 ? 'email' : 'phone'; }
  function firstKind() { return (C.first || '').indexOf('password') !== -1 ? 'password' : 'code'; }

  function apply() {
    var reg = state.tab === 'register' || state.tab === 'reset';
    if (!allowed(state.channel, 'password') && !allowed(state.channel, 'code')) state.channel = state.channel === 'phone' ? 'email' : 'phone';
    if (reg) state.kind = 'code';
    else if (!allowed(state.channel, state.kind)) state.kind = state.kind === 'code' ? 'password' : 'code';
    $$('[data-switch="channel"] button').forEach(function (b) {
      var ch = b.getAttribute('data-v'); b.classList.toggle('on', ch === state.channel);
      b.hidden = !(allowed(ch, 'password') || allowed(ch, 'code'));
    });
    var kindRow = $('[data-switch="kind"]');
    $$('button', kindRow).forEach(function (b) {
      var k = b.getAttribute('data-v'); b.classList.toggle('on', k === state.kind);
      b.hidden = reg ? k === 'password' : !allowed(state.channel, k);
    });
    kindRow.hidden = reg || $$('button', kindRow).filter(function (b) { return !b.hidden; }).length < 2;
    var codeLabel = $('[data-code-label]'); if (codeLabel) codeLabel.textContent = state.channel === 'phone' ? 'WhatsApp' : 'Email code';
    $$('[data-show]').forEach(function (el) {
      var v = el.getAttribute('data-show');
      el.hidden = !(v === state.channel || v === state.kind);
    });
    var hint = $('[data-hint]');
    if (hint) hint.textContent = state.channel === 'phone' ? 'We’ll send a 6-digit code to this number on WhatsApp.' : 'We’ll email you a 6-digit code.';
    $('[data-submit]').textContent = state.kind === 'password' ? T.signIn : (state.channel === 'phone' ? T.sendWa : T.sendEmail);
    var pass = $('#yl-pass'); if (pass) pass.required = state.kind === 'password';
  }

  function target() {
    if (state.channel === 'email') return ($('#yl-email').value || '').trim();
    var cc = ($('[name=cc]').value || '').replace(/[^0-9+]/g, '');
    var n = ($('#yl-phone').value || '').replace(/[^0-9]/g, '').replace(/^0+/, '');
    return (cc.charAt(0) === '+' ? cc : '+' + cc) + n;
  }

  /* tabs and switches */
  $$('.yl-tabs2 button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.tab = b.getAttribute('data-tab'); state.purpose = state.tab === 'register' ? 'register' : 'login';
      $$('.yl-tabs2 button').forEach(function (x) { x.classList.toggle('on', x === b); });
      apply(); step('start');
    });
  });
  $$('[data-switch] button').forEach(function (b) {
    b.addEventListener('click', function () {
      state[b.parentNode.getAttribute('data-switch')] = b.getAttribute('data-v'); apply();
    });
  });
  $$('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () {
      var to = b.getAttribute('data-goto');
      if (to === 'reset') { state.tab = 'reset'; state.purpose = 'reset'; apply(); step('start'); say('Enter your email or number and we’ll send a code to reset your password.', true); return; }
      step(to);
    });
  });

  /* step 1 */
  $('[data-step="start"]').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.currentTarget, t = target();
    state.target = t;
    if (state.kind === 'password') {
      busy(form, true);
      api('password', { channel: state.channel, identifier: t, password: $('#yl-pass').value, remember: !!(form.remember && form.remember.checked) })
        .then(function (d) { busy(form, false); handle(d); })
        .catch(function () { busy(form, false); say(T.network); });
      return;
    }
    sendCode(form, false);
  });

  function sendCode(form, fallback) {
    busy(form, true);
    api('code', { channel: fallback ? 'email' : state.channel, target: state.target, purpose: state.purpose, fallback: fallback })
      .then(function (d) {
        busy(form, false);
        if (!d.__ok) {
          say(d.message);
          if (d.email_fallback && C.emailFallback) showFallback(d.email_fallback);
          return;
        }
        state.challenge = d.challenge;
        $('[data-sent-label]').textContent = d.channel === 'whatsapp' ? T.sentWa : T.sentEmail;
        $('[data-sent-to]').textContent = d.sent_to;
        $('[data-fallback]').hidden = true;
        clearOtp(); step('code'); countdown(d.resend_in || C.resend || 60);
      })
      .catch(function () { busy(form, false); say(T.network); });
  }

  function showFallback(to) {
    step('code');
    $('[data-sent-label]').textContent = T.sentWa; $('[data-sent-to]').textContent = state.target;
    $('[data-fallback-to]').textContent = to; $('[data-fallback]').hidden = false;
  }
  $('[data-email-fallback]').addEventListener('click', function () { sendCode($('[data-step="code"]'), true); });
  $('[data-resend]').addEventListener('click', function () { sendCode($('[data-step="code"]'), false); });

  function countdown(sec) {
    clearInterval(state.timer);
    var t = $('[data-timer]'), r = $('[data-resend]'), left = sec;
    r.hidden = true;
    function tick() {
      if (left <= 0) { clearInterval(state.timer); t.textContent = ''; r.hidden = false; return; }
      t.textContent = T.resendIn + ' ' + Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2); left--;
    }
    tick(); state.timer = setInterval(tick, 1000);
  }

  /* OTP boxes: typing, paste, backspace, auto-submit */
  var boxes = $$('[data-otp] input');
  function clearOtp() { boxes.forEach(function (b) { b.value = ''; }); }
  function code() { return boxes.map(function (b) { return b.value; }).join(''); }
  boxes.forEach(function (b, i) {
    b.addEventListener('input', function () {
      var v = b.value.replace(/\D/g, '');
      if (v.length > 1) { v.split('').slice(0, boxes.length - i).forEach(function (c, j) { boxes[i + j].value = c; }); }
      else b.value = v;
      var next = boxes[Math.min(boxes.length - 1, i + Math.max(1, v.length))];
      if (v && next) next.focus();
      if (code().length === boxes.length) $('[data-step="code"]').requestSubmit();
    });
    b.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); });
  });

  $('[data-step="code"]').addEventListener('submit', function (e) {
    e.preventDefault();
    if (code().length < boxes.length) return;
    if (state.purpose === 'reset') { step('newpass'); return; }
    var form = e.currentTarget; busy(form, true);
    api('verify', { challenge: state.challenge, code: code(), remember: true })
      .then(function (d) { busy(form, false); handle(d); })
      .catch(function () { busy(form, false); say(T.network); });
  });

  $('[data-step="newpass"]').addEventListener('submit', function (e) {
    e.preventDefault(); var form = e.currentTarget; busy(form, true);
    api('reset', { challenge: state.challenge, code: code(), password: $('#yl-np').value })
      .then(function (d) { busy(form, false); if (d.__ok) say(T.saved, true); handle(d); })
      .catch(function () { busy(form, false); say(T.network); });
  });

  $('[data-step="profile"]').addEventListener('submit', function (e) {
    e.preventDefault(); var form = e.currentTarget;
    if (!form.agree.checked) { say(T.agree); return; }
    var body = { token: state.token };
    ['first_name', 'last_name', 'email', 'phone', 'password'].forEach(function (k) { if (form[k]) body[k] = form[k].value; });
    busy(form, true);
    api('register', body).then(function (d) { busy(form, false); handle(d); }).catch(function () { busy(form, false); say(T.network); });
  });

  function handle(d) {
    if (!d.__ok) { say(d.message); if (d.code && /expired|too_many|used/.test(d.code)) { clearOtp(); } return; }
    if (d.status === 'signed_in') { window.location.href = sameSite(C.redirect) || sameSite(d.redirect) || '/'; return; }
    if (d.status === 'needs_code') {
      state.challenge = d.challenge; state.purpose = 'admin';
      $('[data-sent-label]').textContent = d.channel === 'whatsapp' ? T.sentWa : T.sentEmail;
      $('[data-sent-to]').textContent = d.sent_to; clearOtp(); step('code'); countdown(d.resend_in || 60); return;
    }
    if (d.status === 'needs_profile') {
      state.token = d.token;
      $('[data-verified]').textContent = d.verified;
      var hideField = d.channel === 'phone' ? 'phone' : 'email';
      $$('[data-profile]').forEach(function (el) { el.hidden = el.getAttribute('data-profile') === hideField; });
      step('profile');
    }
  }

  /* start */
  var q = new URLSearchParams(window.location.search);
  state.channel = firstChannel(); state.kind = firstKind();
  if (q.get('tab') === 'register' && C.registration) { $('.yl-tabs2 [data-tab="register"]').click(); }
  else if (q.get('tab') === 'reset') { state.tab = 'reset'; state.purpose = 'reset'; }
  apply(); step('start');
  if (q.get('tab') === 'reset') say('Enter your email or number and we’ll send a code to reset your password.', true);
})();
