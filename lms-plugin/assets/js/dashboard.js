/* Yalla LMS student dashboard: mobile menu, profile and password forms,
 * device sign-out and wishlist removal. */
(function () {
  'use strict';
  var C = window.yallaLearn, root = document.querySelector('.yd');
  if (!C || !root) return;
  var T = C.i18n || {}, base = C.base || C.rest.replace(/learn\/$/, '');
  function post(path, body) {
    return fetch(base + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-yd-menu]')) { root.classList.toggle('menu-open'); return; }
    if (root.classList.contains('menu-open') && !e.target.closest('.yd-side')) root.classList.remove('menu-open');
    var so = e.target.closest('[data-yd-signout]');
    if (so) { so.disabled = true; post('account/device', { id: +so.getAttribute('data-yd-signout') }).then(function () { so.closest('.yd-dev').remove(); }).catch(function () { so.disabled = false; }); }
    var uw = e.target.closest('[data-yd-unwish]');
    if (uw) { uw.disabled = true; post('community/wish', { course: +uw.getAttribute('data-yd-unwish') }).then(function () { uw.closest('.yd-card').remove(); }).catch(function () { uw.disabled = false; }); }
  });
  document.querySelectorAll('[data-yd-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var kind = f.getAttribute('data-yd-form'), msg = f.querySelector('.yd-msg'), btn = f.querySelector('button[type=submit]');
      var body = {}; Array.prototype.forEach.call(f.elements, function (el) { if (el.name) body[el.name] = el.value; });
      f.querySelectorAll('.bad').forEach(function (x) { x.classList.remove('bad'); });
      btn.disabled = true; msg.className = 'yd-msg'; msg.textContent = T.working;
      post('account/' + kind, body).then(function (d) {
        btn.disabled = false; msg.className = 'yd-msg ok'; msg.textContent = d.message || '';
        if (kind === 'password') f.reset();
      }).catch(function (d) {
        btn.disabled = false; msg.className = 'yd-msg bad'; msg.textContent = (d && d.message) || T.network;
        var field = d && d.data && d.data.field; var el = field && f.querySelector('[name=' + field + ']');
        if (el) { el.closest('label').classList.add('bad'); el.focus(); }
      });
    });
  });

  /* Account settings: change phone or email, preferences, deletion. */
  var A = (window.yallaAccount && window.yallaAccount.i18n) || {};
  function fail(msg, d) { msg.className = 'yd-msg bad'; msg.textContent = (d && d.message) || T.network; }
  function ok(msg, text) { msg.className = 'yd-msg ok'; msg.textContent = text || ''; }
  function sameSite(url) { var u; try { u = new URL(String(url || ''), window.location.href); } catch (e) { return ''; } return u.origin === window.location.origin && /^https?:$/.test(u.protocol) ? u.href : ''; }
  function needsConfirm(d) { var to = d && d.code === 'needs_confirm' && d.data ? sameSite(d.data.url) : ''; if (to) { window.location.href = to; return true; } return false; }
  root.querySelectorAll('[data-yd-change]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = root.querySelector('[data-yd-change-form="' + b.getAttribute('data-yd-change') + '"]');
      if (f) { f.hidden = !f.hidden; if (!f.hidden) f.target.focus(); }
    });
  });
  root.querySelectorAll('[data-yd-change-form]').forEach(function (f) {
    var ch = f.getAttribute('data-yd-change-form'), msg = f.querySelector('.yd-msg'), btn = f.querySelector('button[type=submit]'), codeBox = f.querySelector('[data-code]'), challenge = '';
    f.addEventListener('submit', function (e) {
      e.preventDefault(); btn.disabled = true; msg.className = 'yd-msg'; msg.textContent = T.working;
      if (!challenge) {
        var t = (f.target.value || '').trim();
        if (ch === 'phone' && t && !/^\+|^00/.test(t)) t = f.cc.value + t.replace(/[^0-9]/g, '').replace(/^0+/, '');
        post('account/change', { channel: ch, target: t }).then(function (d) {
          btn.disabled = false; challenge = d.challenge; codeBox.hidden = false; f.target.readOnly = true; f.code.focus();
          ok(msg, (A.codeSent || '') + ' ' + d.sent_to); btn.textContent = A.confirm || btn.textContent;
        }).catch(function (d) { btn.disabled = false; if (!needsConfirm(d)) fail(msg, d); });
        return;
      }
      post('account/change/verify', { challenge: challenge, code: f.code.value }).then(function (d) {
        btn.disabled = false; ok(msg, d.message);
        var v = root.querySelector('[data-yd-value="' + ch + '"]'); if (v) v.textContent = d.value;
        challenge = ''; codeBox.hidden = true; f.target.readOnly = false; f.reset(); btn.textContent = A.sendCode || btn.textContent;
      }).catch(function (d) { btn.disabled = false; fail(msg, d); if (d && /expired|too_many|used/.test(d.code || '')) { challenge = ''; codeBox.hidden = true; f.target.readOnly = false; btn.textContent = A.sendCode || btn.textContent; } });
    });
  });
  /* Connected accounts (Google, Facebook, Apple): disconnect. */
  root.querySelectorAll('[data-yd-unlink]').forEach(function (b) {
    b.addEventListener('click', function () {
      var msg = root.querySelector('[data-yd-unlink-msg]');
      b.disabled = true;
      post('account/social/unlink', { provider: b.getAttribute('data-yd-unlink') })
        .then(function (d) { if (msg) ok(msg, d.message || A.saved); window.location.reload(); })
        .catch(function (d) { b.disabled = false; if (msg) fail(msg, d); });
    });
  });
  root.querySelectorAll('[data-yd-pref]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      var body = {}, sec = cb.closest('section'), msg = sec && sec.querySelector('.yd-msg');
      body[cb.getAttribute('data-yd-pref')] = cb.checked ? 1 : 0; cb.disabled = true;
      post('account/prefs', body).then(function (d) { cb.disabled = false; if (msg) ok(msg, d.message || A.saved); })
        .catch(function (d) { cb.disabled = false; cb.checked = !cb.checked; if (msg) fail(msg, d); });
    });
  });
  var cancel = root.querySelector('[data-yd-cancel-delete]');
  if (cancel) cancel.addEventListener('click', function () {
    cancel.disabled = true;
    post('account/delete/cancel', {}).then(function () { window.location.reload(); }).catch(function (d) { cancel.disabled = false; fail(cancel.parentNode.querySelector('.yd-msg'), d); });
  });
  var del = root.querySelector('[data-yd-delete]');
  if (del) {
    var dmsg = del.querySelector('.yd-msg'), dchallenge = '';
    var method = function () { var m = del.querySelector('[name=method]:checked') || del.querySelector('[name=method]'); return m ? m.value : ''; };
    var sync = function () { var m = method(); del.querySelector('[data-for=password]').hidden = m !== 'password'; del.querySelector('[data-for=code]').hidden = m === 'password'; };
    del.addEventListener('change', function (e) { if (e.target.name === 'method') { dchallenge = ''; del.querySelector('[data-code]').hidden = true; sync(); } });
    sync();
    del.querySelector('[data-yd-delete-code]').addEventListener('click', function (e) {
      var b = e.currentTarget; b.disabled = true; dmsg.className = 'yd-msg'; dmsg.textContent = T.working;
      post('account/delete/code', { channel: method() }).then(function (d) {
        b.disabled = false; dchallenge = d.challenge; del.querySelector('[data-code]').hidden = false; del.code.focus(); ok(dmsg, (A.codeSent || '') + ' ' + d.sent_to);
      }).catch(function (d) { b.disabled = false; fail(dmsg, d); });
    });
    del.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = method();
      if (m !== 'password' && !dchallenge) { fail(dmsg, { message: A.enterCode }); return; }
      if (!window.confirm(A.sureMsg)) return;
      var b = del.querySelector('button[type=submit]'); b.disabled = true;
      post('account/delete', { method: m, password: del.password.value, challenge: dchallenge, code: del.code.value }).then(function (d) {
        ok(dmsg, d.message); setTimeout(function () { window.location.href = sameSite(d.redirect) || sameSite('/'); }, 2500);
      }).catch(function (d) { b.disabled = false; fail(dmsg, d); });
    });
  }
})();

