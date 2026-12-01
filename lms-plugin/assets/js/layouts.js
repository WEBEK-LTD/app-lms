/* Yalla LMS: the account page's public profile panel and lesson comments. Text only (textContent), never HTML from data. */
(function () {
  'use strict';
  var L = window.yallaLearn || {};
  function post(path, body) {
    return fetch((L.base || '') + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': L.nonce || '' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }
  function say(msg, text, bad) { if (!msg) return; msg.className = msg.className.replace(/\s*(ok|bad)\b/g, '') + (bad ? ' bad' : ' ok'); msg.textContent = text || ''; }
  var net = (L.i18n && L.i18n.network) || '';

  /* Public profile (account settings) */
  var panel = document.querySelector('[data-yl-profile-panel]');
  if (panel) {
    var msg = panel.querySelector('.yd-msg'), link = panel.querySelector('[data-yl-profile-link]');
    var showLink = function (url) { if (!link) return; var a = link.querySelector('a'); if (url && /^https?:/i.test(url)) { a.setAttribute('href', url); link.hidden = false; } else { link.hidden = true; } };
    var cb = panel.querySelector('[data-yl-profile-public]');
    if (cb) cb.addEventListener('change', function () {
      cb.disabled = true;
      post('account/public-profile', { public: cb.checked ? 1 : 0 }).then(function (d) { cb.disabled = false; say(msg, d.message); showLink(d.url); })
        .catch(function (d) { cb.disabled = false; cb.checked = !cb.checked; say(msg, (d && d.message) || net, true); });
    });
    var form = panel.querySelector('[data-yl-profile-form]');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var links = {}, btn = form.querySelector('[type=submit]');
      form.querySelectorAll('input[name^="links["]').forEach(function (i) { var k = i.name.slice(6, -1); if (/^[a-z]+$/.test(k)) links[k] = i.value; });
      btn.disabled = true;
      post('account/public-profile', { headline: form.headline.value, links: links }).then(function (d) { btn.disabled = false; say(msg, d.message); showLink(d.url); })
        .catch(function (d) { btn.disabled = false; say(msg, (d && d.message) || net, true); });
    });
  }

  /* Lesson comments */
  var box = document.querySelector('[data-yl-lcom]');
  if (box) {
    var f = box.querySelector('[data-yl-lcom-form]');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = f.querySelector('.yl-lcom-msg'), b = f.querySelector('[type=submit]'), t = f.querySelector('textarea');
      if (!t.value.trim()) { t.focus(); return; }
      b.disabled = true;
      post('learn/comment', { item: parseInt(box.getAttribute('data-item'), 10), text: t.value }).then(function (d) {
        b.disabled = false; t.value = ''; say(m, d.message);
        var list = box.querySelector('.yl-lcom-list'), empty = box.querySelector('.yl-lcom-empty');
        if (empty) empty.hidden = true;
        if (list && d.comment) {
          var li = document.createElement('li'); if (d.comment.pending) li.className = 'pending';
          var by = document.createElement('div'); by.className = 'yl-lcom-by';
          var n = document.createElement('b'); n.textContent = d.comment.author; by.appendChild(n);
          if (d.comment.pending) { var s = document.createElement('small'); s.textContent = d.comment.pendingText || ''; by.appendChild(s); }
          var p = document.createElement('p'); p.textContent = d.comment.text;
          li.appendChild(by); li.appendChild(p); list.appendChild(li);
        }
      }).catch(function (d) { b.disabled = false; say(m, (d && d.message) || net, true); });
    });
  }
})();
