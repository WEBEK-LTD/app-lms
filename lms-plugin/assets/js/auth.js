/* Yalla LMS sign-in: four methods, WhatsApp/email codes, new accounts, password reset, "confirm it's you". */
(function () {
  'use strict';
  function sameSite(url) { var u; if (!url) return ''; try { u = new URL(url, window.location.href); } catch (e) { return ''; } return u.origin === window.location.origin && /^https?:$/.test(u.protocol) ? u.href : ''; }
  var C = window.yallaAuth;
  var root = document.querySelector('[data-yl-auth]');
  if (!C || !root) return;
  var T = C.i18n || {};
  var M = C.methods || {};
  var V = C.verify || [];
  var state = { tab: 'signin', channel: 'phone', kind: 'code', challenge: null, purpose: 'login', token: null, timer: null, target: '', length: 6, second: false };

  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var msg = $('.yl-msg');
  var remember = $('[data-step="start"] [name=remember]');

  function say(text, ok) { msg.textContent = text || ''; msg.className = 'yl-msg' + (ok ? ' ok' : ''); msg.hidden = !text; }
  var socialBox = $('[data-yl-social]');
  function step(name) { $$('.yl-step').forEach(function (s) { s.hidden = s.getAttribute('data-step') !== name; });
    // Google, Facebook and Apple buttons: on the first step of sign-in and create account only.
    if (socialBox) socialBox.hidden = !((name === 'start' && (state.tab === 'signin' || state.tab === 'register')) || (name === 'profile' && state.tab === 'register' && !state.token)); if (msg.hasAttribute('data-keep')) msg.removeAttribute('data-keep'); else say(''); var f = $('[data-step="' + name + '"] input:not([type=hidden]):not([type=checkbox]):not([hidden])'); if (f) setTimeout(function () { f.focus(); }, 30); }
  function busy(form, on) { $$('button[type=submit]', form).forEach(function (b) { b.disabled = on; if (on) { b.dataset.t = b.textContent; b.textContent = T.working; } else if (b.dataset.t) b.textContent = b.dataset.t; }); }
  function keep() { return remember ? !!remember.checked : false; }

  var CAP = window.YallaCaptcha;
  var GUARDED = { code: 1, password: 1, register: 1, 'reset-link': 1 };
  function post(url, body) {
    return fetch(url, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json().then(function (d) { d = d || {}; d.__ok = r.ok; return d; }); });
  }
  // Sign-in, codes, sign-up and resets carry the bot check (Settings › Security) when it is on.
  function api(path, body) {
    body = body || {};
    if (!CAP || !CAP.on || !GUARDED[path]) return post(C.rest + path, body);
    var action = path === 'register' ? 'register' : (path === 'reset-link' || body.purpose === 'reset' ? 'reset' : 'login');
    return CAP.fields(action).then(function (f) {
      Object.keys(f || {}).forEach(function (k) { if (k === 'captcha' || k === 'human') body[k] = f[k]; });
      return post(C.rest + path, body);
    }).then(function (d) { CAP.took(d); return d; });
  }

  function allowed(ch, kind) {
    // A new account is verified with the channels in Settings › Verify on Sign-up, whatever the sign-in methods.
    if (state.tab === 'register') return kind === 'code' && V.indexOf(ch) !== -1;
    if (state.tab === 'reset') return kind === 'code' && (!!M[ch + '_password'] || !!M[ch + '_code']);
    return !!M[ch + '_' + kind];
  }
  // Settings › Also Ask for a Code Before › Password reset off: resets use an emailed link.
  function byLink() { return state.tab === 'reset' && !C.resetByCode; }
  function firstChannel() { return (C.first || '').indexOf('email') === 0 ? 'email' : 'phone'; }
  function firstKind() { return (C.first || '').indexOf('password') !== -1 ? 'password' : 'code'; }

  function apply() {
    var reg = state.tab === 'register' || state.tab === 'reset';
    if (state.tab === 'register') state.channel = V.indexOf('phone') !== -1 ? 'phone' : 'email';
    if (!allowed(state.channel, 'password') && !allowed(state.channel, 'code')) state.channel = state.channel === 'phone' ? 'email' : 'phone';
    if (reg) state.kind = 'code';
    else if (!allowed(state.channel, state.kind)) state.kind = state.kind === 'code' ? 'password' : 'code';
    var chRow = $('[data-switch="channel"]');
    $$('[data-switch="channel"] button').forEach(function (b) {
      var ch = b.getAttribute('data-v'); b.classList.toggle('on', ch === state.channel);
      b.hidden = !(allowed(ch, 'password') || allowed(ch, 'code'));
    });
    if (chRow) {
      var shown = $$('button', chRow).filter(function (b) { return !b.hidden; }).length;
      chRow.hidden = shown < 2;
      var lbl = chRow.previousElementSibling; if (lbl && lbl.classList.contains('yl-lbl')) lbl.hidden = shown < 2;
    }
    var kindRow = $('[data-switch="kind"]');
    $$('button', kindRow).forEach(function (b) {
      var k = b.getAttribute('data-v'); b.classList.toggle('on', k === state.kind);
      b.hidden = reg ? k === 'password' : !allowed(state.channel, k);
    });
    kindRow.hidden = reg || $$('button', kindRow).filter(function (b) { return !b.hidden; }).length < 2;
    var codeLabel = $('[data-code-label]'); if (codeLabel) codeLabel.textContent = state.channel === 'phone' ? 'WhatsApp' : T.emailCode;
    $$('[data-show]').forEach(function (el) {
      var v = el.getAttribute('data-show');
      el.hidden = !(v === state.channel || v === state.kind);
    });
    $$('[data-new-hint]').forEach(function (el) { el.hidden = state.tab !== 'signin' || state.kind !== 'code'; });
    var hint = $('[data-hint]');
    if (hint) hint.textContent = state.channel === 'phone' ? T.hintWa : T.hintEmail;
    $('[data-submit]').textContent = state.kind === 'password' ? T.signIn : (byLink() ? T.sendLink : (state.channel === 'phone' ? T.sendWa : T.sendEmail));
    if (byLink() && hint) hint.textContent = T.linkHint;
    var pass = $('#yl-pass'); if (pass) pass.required = state.kind === 'password';
  }

  // Country boxes show only the dial code of the chosen country.
  $$('.cc-wrap').forEach(function (w) {
    var sel = $('select', w), show = $('[data-cc-show]', w);
    function sync() { show.textContent = sel.value; }
    sel.addEventListener('change', sync); sync();
  });

  function phoneValue(input, sel) {
    var raw = (input.value || '').trim();
    if (!raw) return '';
    // A number typed with + or 00 already has its country code.
    if (/^\+/.test(raw)) return '+' + raw.replace(/[^0-9]/g, '');
    if (/^00/.test(raw.replace(/[^0-9]/g, ''))) return '+' + raw.replace(/[^0-9]/g, '').slice(2);
    var cc = (sel.value || '').replace(/[^0-9]/g, '');
    return '+' + cc + raw.replace(/[^0-9]/g, '').replace(/^0+/, '');
  }
  function target() {
    if (state.channel === 'email') return ($('#yl-email').value || '').trim();
    return phoneValue($('#yl-phone'), $('[name=cc]'));
  }

  /* tabs and switches */
  function openTab(name) {
    state.tab = name; state.purpose = name === 'register' ? 'register' : 'login'; state.token = null; state.second = false;
    $$('.yl-tabs2 button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-tab') === name); });
    if (name === 'register' && !V.length) { showProfile(null); return; }
    apply(); step('start');
  }
  $$('.yl-tabs2 button').forEach(function (b) {
    b.addEventListener('click', function () { openTab(b.getAttribute('data-tab')); });
  });
  $$('[data-switch] button').forEach(function (b) {
    b.addEventListener('click', function () {
      state[b.parentNode.getAttribute('data-switch')] = b.getAttribute('data-v'); apply();
    });
  });
  $$('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () {
      var to = b.getAttribute('data-goto');
      if (to === 'reset') { state.tab = 'reset'; state.purpose = 'reset'; apply(); step('start'); say(byLink() ? T.linkHint : T.resetHint, true); return; }
      if (state.second) { step('profile'); return; }
      step(to);
    });
  });

  /* step 1 */
  $('[data-step="start"]').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.currentTarget, t = target();
    state.target = t;
    if (!t) { say(state.channel === 'phone' ? T.needPhone : T.needEmail); return; }
    if (byLink()) {
      busy(form, true);
      api('reset-link', { channel: state.channel, identifier: t })
        .then(function (d) { busy(form, false); say(d.message, !!d.__ok); })
        .catch(function () { busy(form, false); say(T.network); });
      return;
    }
    if (state.kind === 'password') {
      busy(form, true);
      api('password', { channel: state.channel, identifier: t, password: $('#yl-pass').value, remember: keep() })
        .then(function (d) { busy(form, false); handle(d); })
        .catch(function () { busy(form, false); say(T.network); });
      return;
    }
    sendCode(form, false);
  });

  function codeSent(d) {
    state.challenge = d.challenge;
    $('[data-sent-label]').textContent = d.channel === 'whatsapp' ? T.sentWa : T.sentEmail;
    $('[data-sent-to]').textContent = d.sent_to;
    $('[data-fallback]').hidden = true;
    otpLength(d.length || 6);
    clearOtp(); step('code'); countdown(typeof d.resend_in === 'number' ? d.resend_in : (C.resend || 60));
  }

  function sendCode(form, fallback) {
    busy(form, true);
    var req = state.purpose === 'confirm' ? api('confirm', {}) : api('code', { channel: fallback ? 'email' : state.channel, target: state.target, purpose: state.purpose, fallback: fallback });
    req.then(function (d) {
      busy(form, false);
      if (!d.__ok) {
        say(d.message);
        if (d.retry_after) countdown(d.retry_after);
        if (d.email_fallback && C.emailFallback) showFallback(d.email_fallback);
        return;
      }
      codeSent(d);
    }).catch(function () { busy(form, false); say(T.network); });
  }

  function showFallback(to) {
    step('code');
    $('[data-sent-label]').textContent = T.notSentWa; $('[data-sent-to]').textContent = state.target;
    $('[data-fallback-to]').textContent = to; $('[data-fallback]').hidden = false;
  }
  $('[data-email-fallback]').addEventListener('click', function () { sendCode($('[data-step="code"]'), true); });
  $('[data-resend]').addEventListener('click', function () {
    if (state.second) { submitProfile($('[data-step="profile"]')); return; }
    sendCode($('[data-step="code"]'), false);
  });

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

  /* OTP boxes: as many as the code has digits; typing, paste, backspace, auto-submit */
  var all = $$('[data-otp] input'), boxes = all.slice(0, 6);
  function otpLength(n) {
    n = Math.max(4, Math.min(all.length, n || 6)); state.length = n;
    all.forEach(function (b, i) { b.hidden = i >= n; b.maxLength = i === 0 ? n : 1; });
    boxes = all.slice(0, n);
  }
  function clearOtp() { all.forEach(function (b) { b.value = ''; }); }
  function code() { return boxes.map(function (b) { return b.value; }).join(''); }
  all.forEach(function (b, i) {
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
    api('verify', { challenge: state.challenge, code: code(), remember: keep(), token: state.second ? state.token : '' })
      .then(function (d) { busy(form, false); handle(d); })
      .catch(function () { busy(form, false); say(T.network); });
  });

  $('[data-step="newpass"]').addEventListener('submit', function (e) {
    e.preventDefault(); var form = e.currentTarget; busy(form, true);
    api('reset', C.resetKey ? { key: C.resetKey.key, login: C.resetKey.login, password: $('#yl-np').value } : { challenge: state.challenge, code: code(), password: $('#yl-np').value })
      .then(function (d) { busy(form, false); if (d.__ok) say(T.saved, true); else if (d.code && /expired|too_many|used|invalid|wrong|locked/.test(d.code)) { step('code'); clearOtp(); say(d.message); return; } handle(d); })
      .catch(function () { busy(form, false); say(T.network); });
  });

  var profile = $('[data-step="profile"]');
  // Required consent boxes (the agreement and the Consent List's mandatory ones).
  function consents(form, body) {
    var missing = $$('[data-required]', form).filter(function (c) { return !c.checked; });
    if (missing.length) { say(missing[0].name === 'agree' ? T.agree : T.tick); missing[0].focus(); return false; }
    body.consents = {};
    $$('[data-consent]', form).forEach(function (c) { var ck = c.getAttribute('data-consent') || ''; if (c.name !== 'agree' && c.checked && /^[A-Za-z0-9_-]+$/.test(ck)) body.consents[ck] = 1; });
    if (form.agree) body.agree = form.agree.checked ? 1 : 0;
    return true;
  }
  var teach = root.getAttribute('data-as') === 'instructor';
  function submitProfile(form) {
    var body = { token: state.token, remember: keep() };
    if (!consents(form, body)) return;
    if (teach) { body.as = 'instructor'; if (form.note) body.note = form.note.value; }
    ['first_name', 'last_name', 'email', 'password', 'country', 'city', 'birth_date', 'job_title'].forEach(function (k) { if (form[k] && !form[k].closest('[hidden]')) body[k] = form[k].value; });
    var ph = form.querySelector('[name=phone]');
    if (ph && !ph.closest('[hidden]')) body.phone = phoneValue(ph, form.querySelector('[name=pcc]'));
    busy(form, true);
    api('register', body).then(function (d) {
      busy(form, false);
      if (d.__ok && d.status === 'needs_verify') {
        state.second = true; state.purpose = 'register'; state.token = d.token || state.token;
        codeSent(d); return;
      }
      handle(d);
      if (!d.__ok && d.field && form[d.field] && form[d.field].focus) form[d.field].focus();
    }).catch(function () { busy(form, false); say(T.network); });
  }
  profile.addEventListener('submit', function (e) { e.preventDefault(); submitProfile(e.currentTarget); });

  function showProfile(d) {
    state.token = d ? d.token : null;
    var chip = $('[data-verified-chip]');
    chip.hidden = !d; if (d) $('[data-verified]').textContent = d.verified;
    // The verified channel is already on the account: don't ask for it again.
    $$('[data-profile]', profile).forEach(function (el) { el.hidden = !!d && el.getAttribute('data-profile') === d.channel; });
    step('profile');
  }

  function handle(d) {
    if (!d.__ok) { say(d.message); if (d.code && /expired|too_many|used/.test(d.code)) { clearOtp(); } return; }
    if (d.status === 'signed_in') { window.location.href = sameSite(C.redirect) || sameSite(d.redirect) || '/'; return; }
    if (d.status === 'needs_code') {
      state.purpose = 'admin'; codeSent(d); return;
    }
    if (d.status === 'needs_profile') { showProfile(d); return; }
    if (d.status === 'verified') {
      // Second sign-up code entered: create the account with the same form.
      state.second = false; step('profile'); submitProfile(profile);
    }
  }

  /* "Confirm it's you" for signed-in students */
  var confirmForm = $('[data-step="confirm"]');
  if (confirmForm) confirmForm.addEventListener('submit', function (e) { e.preventDefault(); state.purpose = 'confirm'; sendCode(e.currentTarget, false); });

  /* New account from a social sign-in: consents, then create */
  var socialForm = $('[data-step="social"]');
  if (socialForm) socialForm.addEventListener('submit', function (e) {
    e.preventDefault(); var form = e.currentTarget, body = { token: C.socialNew ? C.socialNew.token : '' };
    if (!consents(form, body)) return;
    busy(form, true);
    post(C.social + 'complete', body)
      .then(function (d) { busy(form, false); handle(d); })
      .catch(function () { busy(form, false); say(T.network); });
  });

  /* start */
  var q = new URLSearchParams(window.location.search);
  state.channel = firstChannel(); state.kind = firstKind();
  var tabs0 = $('.yl-tabs2');
  if (C.twostep && C.twostep.challenge) {
    // Social sign-in for an account with two-step sign-in: the code was sent.
    if (tabs0) tabs0.hidden = true;
    state.purpose = 'admin'; state.tab = 'twostep'; codeSent(C.twostep);
  } else if (C.socialNew && C.socialNew.token && socialForm) {
    if (tabs0) tabs0.hidden = true;
    state.tab = 'social';
    $('[data-social-who]').textContent = C.socialNew.provider + ' · ' + (C.socialNew.name ? C.socialNew.name + ' · ' : '') + C.socialNew.email;
    step('social');
  } else if (C.resetKey) {
    if (tabs0) tabs0.hidden = true;
    state.tab = 'reset'; step('newpass');
  } else if (q.get('tab') === 'confirm' && C.signedIn) {
    var tabs = $('.yl-tabs2'); if (tabs) tabs.hidden = true;
    state.purpose = 'confirm'; state.tab = 'confirm';
    $('[data-verify-label]').textContent = T.confirmBtn;
    step('confirm');
  } else if ((q.get('tab') === 'register' || root.getAttribute('data-open') === 'register') && C.registration) {
    openTab('register');
  } else {
    if (q.get('tab') === 'reset') { state.tab = 'reset'; state.purpose = 'reset'; }
    apply(); step('start');
    if (q.get('tab') === 'reset') say(byLink() ? T.linkHint : T.resetHint, true);
  }
  if (C.notice && C.notice.text) say(C.notice.text, !!C.notice.ok);
})();
