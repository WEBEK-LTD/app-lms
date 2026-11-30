/* Yalla Admin interactions: theme toggle, settings search, colour pickers, confirmations, test code. */
(function () {
  'use strict';
  var root = document.querySelector('.yl-root');
  if (!root) return;
  document.documentElement.classList.add('yl-html');
  var AT = (window.yallaAdmin && window.yallaAdmin.i18n) || { sent: 'Sent.', failed: 'Failed.', network: 'Could not reach the site.', noCourse: 'Could not create the course.' };

  // Phones: the side menu opens as a drawer.
  var menuBtn = root.querySelector('[data-yl-menu]'), side = root.querySelector('#yl-side');
  if (menuBtn && side) {
    var setMenu = function (open) {
      side.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var first = side.querySelector('a'); if (first) first.focus(); }
    };
    menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!side.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (side.classList.contains('open') && !side.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && side.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  }

  var toggle = root.querySelector('[data-yl-theme-toggle]');
  if (toggle) {
    try { var saved = localStorage.getItem('yl-theme'); if (saved) root.dataset.ylTheme = saved; } catch (e) {}
    toggle.addEventListener('click', function () {
      root.dataset.ylTheme = root.dataset.ylTheme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('yl-theme', root.dataset.ylTheme); } catch (e) {}
    });
  }

  var search = root.querySelector('[data-yl-search]');
  var form = root.querySelector('[data-yl-settings]');
  if (search && form) {
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      form.querySelectorAll('.yl-f').forEach(function (f) {
        var k = (f.getAttribute('data-k') || f.textContent).toLowerCase();
        f.hidden = q.length > 1 && k.indexOf(q) === -1;
      });
    });
  } else if (search) {
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && search.value.trim()) {
        window.location.href = window.location.pathname + '?page=yalla&view=settings&q=' + encodeURIComponent(search.value.trim());
      }
    });
  }
  var params = new URLSearchParams(window.location.search);
  if (search && form && params.get('q')) { search.value = params.get('q'); search.dispatchEvent(new Event('input')); }

  root.querySelectorAll('[data-yl-color]').forEach(function (picker) {
    var text = document.getElementById(picker.getAttribute('data-yl-color'));
    picker.addEventListener('input', function () { if (text) text.value = picker.value; });
    if (text) text.addEventListener('input', function () { if (/^#[0-9a-f]{6}$/i.test(text.value)) picker.value = text.value; });
  });

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yl-confirm]');
    if (b && !window.confirm(b.getAttribute('data-yl-confirm'))) { e.preventDefault(); }
  });

  // Clear masked secrets on focus so a new key can be pasted.
  root.querySelectorAll('input.mono').forEach(function (i) {
    if (i.value.indexOf('•') !== -1 && !i.readOnly) {
      i.addEventListener('focus', function () { if (i.value.indexOf('•') !== -1) { i.dataset.masked = i.value; i.value = ''; } });
      i.addEventListener('blur', function () { if (!i.value && i.dataset.masked) i.value = i.dataset.masked; });
    }
  });

  var test = root.querySelector('[data-yl-test-otp]');
  if (test) {
    test.addEventListener('click', function () {
      var phone = window.prompt('Phone number with country code, e.g. +201012345678');
      if (!phone) return;
      test.disabled = true;
      fetch((window.yallaAdmin && yallaAdmin.rest) + 'yalla-lms/v1/admin/test-otp', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': window.yallaAdmin && yallaAdmin.nonce },
        body: JSON.stringify({ phone: phone })
      }).then(function (r) { return r.json(); }).then(function (d) {
        test.disabled = false; window.alert(d.message || (d.ok ? AT.sent : AT.failed));
      }).catch(function () { test.disabled = false; window.alert(AT.network); });
    });
  }

  /* Courses list: new, duplicate, trash, restore, row menus. */
  function api(path, body) {
    return fetch(yallaAdmin.rest + 'yalla-lms/v1/' + path, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': yallaAdmin.nonce },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }
  root.addEventListener('click', function (e) {
    var nb = e.target.closest('[data-yl-new-course]');
    if (nb) {
      nb.disabled = true;
      api('builder/courses', {}).then(function (d) { window.location.href = yallaAdmin.builder + '&id=' + parseInt(d.id, 10); })
        .catch(function (d) { nb.disabled = false; window.alert((d && d.message) || AT.noCourse); });
      return;
    }
    var act = e.target.closest('[data-yl-course-action]');
    if (act) {
      var a = act.getAttribute('data-yl-course-action'), id = act.getAttribute('data-id');
      if (act.getAttribute('data-yl-ask') && !window.confirm(act.getAttribute('data-yl-ask'))) return;
      act.disabled = true;
      var req = a === 'duplicate' ? api('builder/courses/' + id + '/duplicate') : api('builder/courses/' + id, { action: a });
      req.then(function (d) { if (a === 'duplicate') window.location.href = yallaAdmin.builder + '&id=' + parseInt(d.id, 10); else window.location.reload(); })
        .catch(function (d) { act.disabled = false; window.alert((d && d.message) || 'That didn’t work.'); });
      return;
    }
    var mb = e.target.closest('.yl-menu > button');
    root.querySelectorAll('.yl-menu.open').forEach(function (m) { if (!mb || m !== mb.parentNode) m.classList.remove('open'); });
    if (mb) { mb.parentNode.classList.toggle('open'); }
  });
})();
