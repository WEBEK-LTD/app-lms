/* Yalla LMS notifications: the bell dropdown, mark read / mark all read, the full
 * list page and the browser-notification opt-in button. Text is set with
 * textContent; icons are built from static path data. */
(function () {
  'use strict';
  var C = window.yallaNotify;
  if (!C) return;
  var T = C.i18n || {};
  var SVG = 'http://www.w3.org/2000/svg';

  function api(method, path, body) {
    return fetch(C.rest + path, {
      method: method, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }
  function icon(name, size) {
    var d = (C.icons || {})[name] || (C.icons || {}).bell || '';
    var s = document.createElementNS(SVG, 'svg');
    s.setAttribute('viewBox', '0 -960 960 960'); s.setAttribute('width', size); s.setAttribute('height', size);
    s.setAttribute('fill', 'currentColor'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(SVG, 'path'); p.setAttribute('d', d); s.appendChild(p);
    return s;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function safeUrl(u) {
    try { var x = new URL(u, window.location.href); return x.origin === window.location.origin ? x.href : ''; } catch (e) { return ''; }
  }
  function setCount(n) {
    n = Math.max(0, parseInt(n, 10) || 0);
    document.querySelectorAll('[data-yl-bell]').forEach(function (b) {
      var badge = b.querySelector('[data-yl-bell-n]'), btn = b.querySelector('[data-yl-bell-btn]');
      if (badge) { badge.textContent = String(Math.min(99, n)); badge.hidden = !n; }
      if (btn) btn.setAttribute('aria-label', (T.unread || '%d').replace('%d', String(n)));
    });
    document.querySelectorAll('[data-yl-bell-total]').forEach(function (x) { x.textContent = String(n); });
  }
  function row(it, onOpen) {
    var li = el('li', 'yl-ntf' + (it.read ? '' : ' unread'));
    var href = it.url ? safeUrl(it.url) : '';
    // No link (or a link to a page that is gone): a plain row with the same look.
    var a = el(href ? 'a' : 'div', 'yl-ntf-a' + (href ? '' : ' nolink'));
    if (href) a.href = href;
    a.setAttribute('data-id', String(it.id));
    var ic = el('span', 'yl-ntf-ic'); ic.appendChild(icon(it.icon, 18)); a.appendChild(ic);
    var tx = el('span', 'yl-ntf-tx');
    var b = el('b', null, it.title); b.setAttribute('dir', 'auto'); tx.appendChild(b);
    if (it.body) { var p = el('span', 'yl-ntf-body', it.body); p.setAttribute('dir', 'auto'); tx.appendChild(p); }
    tx.appendChild(el('time', 'yl-ntf-at', it.ago)); tx.lastChild.setAttribute('datetime', it.at);
    a.appendChild(tx);
    if (!it.read) a.appendChild(el('i', 'yl-ntf-dot'));
    a.addEventListener('click', function (e) { onOpen(e, it, li, href); });
    li.appendChild(a);
    return li;
  }
  function open(e, it, li, href) {
    if (it.read) return;
    it.read = true; li.classList.remove('unread');
    var dot = li.querySelector('.yl-ntf-dot'); if (dot) dot.remove();
    var go = function () { if (href) window.location.href = href; };
    if (href) e.preventDefault();
    api('POST', 'notifications/read', { ids: [it.id] }).then(function (d) { setCount(d.unread); go(); }).catch(go);
  }

  /* ---- bell dropdown ---- */
  document.querySelectorAll('[data-yl-bell]').forEach(function (bell) {
    var btn = bell.querySelector('[data-yl-bell-btn]'), pop = bell.querySelector('[data-yl-bell-pop]'), list = bell.querySelector('[data-yl-bell-list]');
    function load() {
      list.textContent = ''; list.appendChild(el('li', 'yl-ntf-empty', '…'));
      api('GET', 'notifications?per_page=8').then(function (d) {
        list.textContent = '';
        setCount(d.unread);
        if (!d.items.length) { list.appendChild(el('li', 'yl-ntf-empty', T.empty)); return; }
        d.items.forEach(function (it) { list.appendChild(row(it, open)); });
      }).catch(function () { list.textContent = ''; list.appendChild(el('li', 'yl-ntf-empty', T.failed)); });
    }
    function toggle(show) {
      pop.hidden = !show; btn.setAttribute('aria-expanded', show ? 'true' : 'false');
      bell.classList.toggle('open', show);
      if (show) load();
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(pop.hidden); });
    document.addEventListener('click', function (e) { if (!pop.hidden && !bell.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { toggle(false); btn.focus(); } });
    var all = bell.querySelector('[data-yl-bell-all]');
    if (all) all.addEventListener('click', function () {
      all.disabled = true;
      api('POST', 'notifications/read', { all: 1 }).then(function (d) {
        all.disabled = false; setCount(d.unread);
        list.querySelectorAll('.unread').forEach(function (li) { li.classList.remove('unread'); var dot = li.querySelector('.yl-ntf-dot'); if (dot) dot.remove(); });
      }).catch(function () { all.disabled = false; });
    });
  });
  // Keep the count fresh while the page is open.
  if (document.querySelector('[data-yl-bell]')) {
    setInterval(function () {
      if (document.hidden) return;
      api('GET', 'notifications?per_page=1&unread=1').then(function (d) { setCount(d.unread); }).catch(function () {});
    }, 90000);
  }

  /* ---- full list page ---- */
  var page = document.querySelector('[data-yl-ntfs]');
  if (page) {
    page.querySelectorAll('[data-yl-ntf]').forEach(function (li) {
      var a = li.querySelector('.yl-ntf-a'), id = parseInt(li.getAttribute('data-yl-ntf'), 10);
      var it = { id: id, read: !li.classList.contains('unread') };
      if (a) a.addEventListener('click', function (e) { open(e, it, li, a.getAttribute('href') ? safeUrl(a.getAttribute('href')) : ''); });
      var mr = li.querySelector('[data-yl-ntf-read]');
      if (mr) mr.addEventListener('click', function () {
        mr.disabled = true;
        api('POST', 'notifications/read', { ids: [id] }).then(function (d) { li.classList.remove('unread'); mr.remove(); var dot = li.querySelector('.yl-ntf-dot'); if (dot) dot.remove(); setCount(d.unread); }).catch(function () { mr.disabled = false; });
      });
    });
    var pa = page.querySelector('[data-yl-ntfs-all]');
    if (pa) pa.addEventListener('click', function () {
      pa.disabled = true;
      api('POST', 'notifications/read', { all: 1 }).then(function (d) {
        setCount(d.unread);
        page.querySelectorAll('.unread').forEach(function (li) { li.classList.remove('unread'); });
        page.querySelectorAll('[data-yl-ntf-read],.yl-ntf-dot').forEach(function (x) { x.remove(); });
      }).catch(function () { pa.disabled = false; });
    });
  }

  /* ---- browser notifications opt-in (only on a click) ---- */
  function b64ToBytes(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var raw = atob(s), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  document.querySelectorAll('[data-yl-push]').forEach(function (box) {
    var btn = box.querySelector('[data-yl-push-btn]'), label = box.querySelector('[data-yl-push-label]'), msg = box.querySelector('[data-yl-push-msg]');
    var say = function (t) { if (msg) msg.textContent = t || ''; };
    // No Push API (older browsers, some private windows, insecure pages): this browser can't receive them at all.
    if (!C.push || !window.isSecureContext || !('serviceWorker' in navigator) || !navigator.serviceWorker || !('PushManager' in window) || !('Notification' in window)) { say(T.pushNone); return; }
    var reg = null, sub = null;
    // The site's notification permission. The Permissions API first: some browsers that can't show
    // notifications at all (headless, some private windows) report Notification.permission "denied"
    // although nobody blocked the site.
    function permState() {
      var fallback = Notification.permission === 'default' ? 'prompt' : Notification.permission;
      if (!navigator.permissions || !navigator.permissions.query) return Promise.resolve(fallback);
      return navigator.permissions.query({ name: 'notifications' }).then(function (st) { return st.state; }, function () { return fallback; });
    }
    function draw() {
      btn.hidden = false;
      label.textContent = sub ? T.turnOff : T.turnOn;
      btn.setAttribute('aria-pressed', sub ? 'true' : 'false');
      if (!sub) permState().then(function (st) { if (st === 'denied') say(T.pushDenied); });
    }
    // Look for an existing subscription without asking anything.
    navigator.serviceWorker.getRegistration().then(function (r) {
      reg = r || null;
      return reg ? reg.pushManager.getSubscription() : null;
    }).then(function (s) { sub = s; draw(); }).catch(draw);
    btn.addEventListener('click', function () {
      btn.disabled = true; say('');
      if (sub) {
        var ep = sub.endpoint;
        sub.unsubscribe().then(function () { return api('POST', 'push/unsubscribe', { endpoint: ep }); })
          .then(function () { sub = null; btn.disabled = false; draw(); say(T.pushOff); })
          .catch(function () { btn.disabled = false; draw(); });
        return;
      }
      Notification.requestPermission().then(function (p) {
        // "denied" is the only answer that means the browser blocks this site; a closed prompt just leaves them off.
        if (p === 'denied') throw { message: T.pushDenied };
        if (p !== 'granted') throw { message: T.pushOff };
        return navigator.serviceWorker.register(C.push.sw);
      }).then(function (r) { reg = r; return navigator.serviceWorker.ready; })
        .then(function (r) { return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(C.push.key) }); })
        .then(function (s) { sub = s; var j = s.toJSON(); return api('POST', 'push/subscribe', { endpoint: j.endpoint, keys: j.keys }); })
        .then(function (d) { btn.disabled = false; draw(); say(d.message || T.pushOn); })
        .catch(function (e) {
          btn.disabled = false;
          // A browser error gets a plain sentence; ours carry their own. Blocked only when the permission is "denied";
          // a browser that allowed notifications but has no push service (private windows, some browsers) can't receive them.
          if (sub) { sub.unsubscribe().catch(function () {}); sub = null; }
          var name = e && e.name ? String(e.name) : '';
          var own = e && !(e instanceof Error) && !(typeof DOMException !== 'undefined' && e instanceof DOMException) && e.message ? e.message : '';
          draw();
          if (own) { say(own); return; }
          permState().then(function (st) {
            say(st === 'denied' ? T.pushDenied : (/^(NotAllowedError|NotSupportedError|AbortError|InvalidStateError|SecurityError)$/.test(name) ? T.pushNone : T.pushFail));
          });
        });
    });
  });
})();
