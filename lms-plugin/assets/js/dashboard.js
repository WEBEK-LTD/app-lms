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
})();
