/* Public delete-account page: code to the phone or email, then the request. */
(function () {
  'use strict';
  var C = window.yallaDelete, root = document.querySelector('[data-yl-delete]');
  if (!C || !root) return;
  var T = C.i18n || {}, msg = root.querySelector('.msg'), start = root.querySelector('[data-del-start]'), codeForm = root.querySelector('[data-del-code]'), challenge = '';
  function say(t) { msg.textContent = t || ''; msg.hidden = !t; }
  function post(path, body) {
    return fetch(C.rest + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { d = d || {}; d.__ok = r.ok; return d; }); });
  }
  function channel() { var c = start.querySelector('[name=channel]:checked') || start.querySelector('[name=channel]'); return c ? c.value : 'email'; }
  function sync() { var ch = channel(); root.querySelectorAll('[data-for]').forEach(function (l) { l.hidden = l.getAttribute('data-for') !== ch; }); }
  start.addEventListener('change', sync); sync();
  start.addEventListener('submit', function (e) {
    e.preventDefault();
    var ch = channel(), target;
    if (ch === 'phone') {
      var raw = (start.phone.value || '').trim(), digits = raw.replace(/[^0-9]/g, '');
      target = /^\+/.test(raw) ? '+' + digits : (/^00/.test(digits) ? '+' + digits.slice(2) : start.cc.value + digits.replace(/^0+/, ''));
    } else { target = (start.email.value || '').trim(); }
    var b = start.querySelector('button'); b.disabled = true; say(T.working);
    post('public-delete/code', { channel: ch, target: target }).then(function (d) {
      b.disabled = false;
      if (!d.__ok) { say(d.message); return; }
      challenge = d.challenge; say(''); codeForm.hidden = false; codeForm.code.focus();
    }).catch(function () { b.disabled = false; say(T.network); });
  });
  codeForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = codeForm.querySelector('button'); b.disabled = true;
    post('public-delete', { challenge: challenge, code: codeForm.code.value }).then(function (d) {
      b.disabled = false; say(d.message);
      if (d.__ok) { start.hidden = true; codeForm.hidden = true; }
    }).catch(function () { b.disabled = false; say(T.network); });
  });
})();
