/* Yalla LMS content protection (browser side).
 * Watermark overlays that survive full screen and tampering, the protected
 * video player, embeds, and the screenshot / print / copy / devtools guards.
 * Browsers cannot fully stop screenshots; these guards make capture harder
 * and the watermark makes every capture traceable to the student. */
(function () {
  'use strict';
  var C = window.yallaProtect;
  if (!C) return;
  var T = C.i18n || {};
  var G = C.guards || {};
  var html = document.documentElement;
  var boxes = [];
  var ICONS = {"play": "<polygon points=\"6 3 20 12 6 21 6 3\" />", "pause": "<rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\" /> <rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\" />", "volume-2": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /> <path d=\"M16 9a5 5 0 0 1 0 6\" /> <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\" />", "volume-x": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /> <line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\" /> <line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\" />", "maximize": "<path d=\"M8 3H5a2 2 0 0 0-2 2v3\" /> <path d=\"M21 8V5a2 2 0 0 0-2-2h-3\" /> <path d=\"M3 16v3a2 2 0 0 0 2 2h3\" /> <path d=\"M16 21h3a2 2 0 0 0 2-2v-3\" />", "minimize": "<path d=\"M8 3v3a2 2 0 0 1-2 2H3\" /> <path d=\"M21 8h-3a2 2 0 0 1-2-2V3\" /> <path d=\"M3 16h3a2 2 0 0 1 2 2v3\" /> <path d=\"M16 21v-3a2 2 0 0 1 2-2h3\" />", "zoom-in": "<circle cx=\"11\" cy=\"11\" r=\"8\" /> <line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\" /> <line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\" /> <line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\" />", "zoom-out": "<circle cx=\"11\" cy=\"11\" r=\"8\" /> <line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\" /> <line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\" />", "download": "<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <polyline points=\"7 10 12 15 17 10\" /> <line x1=\"12\" x2=\"12\" y1=\"15\" y2=\"3\" />", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /> <path d=\"M3 3v5h5\" />", "gauge": "<path d=\"m12 14 4-4\" /> <path d=\"M3.34 19a10 10 0 1 1 17.32 0\" />", "eye-off": "<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\" /> <path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\" /> <path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\" /> <path d=\"m2 2 20 20\" />", "shield-alert": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"M12 8v4\" /> <path d=\"M12 16h.01\" />"};

  function icon(n, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
  function el(tag, cls, inner) { var e = document.createElement(tag); if (cls) e.className = cls; if (inner != null) e.innerHTML = inner; return e; }
  function report(event) {
    try {
      fetch(C.rest + 'report', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify({ event: event, page: location.href }) });
    } catch (e) {}
  }
  var reported = {};
  function once(event) { if (!reported[event]) { reported[event] = 1; report(event); } }

  /* ------------------------------------------------------------ watermark */

  var M = C.mark;
  function markText() {
    var parts = (M.parts || []).slice();
    if (M.time) {
      var d = new Date(), p = function (n) { return ('0' + n).slice(-2); };
      parts.push(d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()));
    }
    return parts.join('  ·  ');
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Light marks on video and dark backgrounds; dark marks on light pages.
  function colors(box) {
    var mode = M.color;
    if (mode === 'auto') {
      var kind = box.getAttribute('data-yl-protect');
      if (kind === 'video' || kind === 'image') mode = 'light';
      else {
        var n = box, bg = '';
        while (n && n.nodeType === 1) { bg = getComputedStyle(n).backgroundColor; if (bg && !/rgba\(.*,\s*0\)$|transparent/.test(bg)) break; n = n.parentNode; bg = ''; }
        var m = (bg || 'rgb(255,255,255)').match(/\d+/g) || [255, 255, 255];
        mode = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 140 ? 'light' : 'dark';
      }
    }
    return mode === 'light'
      ? { fill: '#ffffff', shadow: '0 0 2px rgba(0,0,0,.55)' }
      : { fill: '#111114', shadow: '0 0 2px rgba(255,255,255,.4)' };
  }

  function tileUrl(text, col, size) {
    var w = Math.max(260, Math.round(text.length * size * 0.62)) + 80, h = Math.round(size * 6.5);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + (h * 2) + '">' +
      '<style>text{font:600 ' + size + 'px Schibsted Grotesk,IBM Plex Sans Arabic,system-ui,sans-serif;fill:' + col.fill + ';unicode-bidi:plaintext}</style>' +
      '<text x="10" y="' + Math.round(h * 0.6) + '">' + esc(text) + '</text>' +
      '<text x="' + Math.round(w / 2 + 10) + '" y="' + Math.round(h * 1.6) + '">' + esc(text) + '</text></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }

  function buildMark(box) {
    var col = colors(box), text = markText(), wm = el('div', 'yl-wm');
    wm.setAttribute('aria-hidden', 'true');
    wm.setAttribute('data-yl-wm', '1');
    var style = M.style || 'Moving + tiled';
    // Files already stamped on the server only get the moving label on top.
    if (style.indexOf('iled') !== -1 && !box.hasAttribute('data-yl-stamped')) {
      var t = el('div', 'yl-wm-tile');
      t.style.backgroundImage = tileUrl(text, col, Math.round(M.size * 0.95));
      t.style.opacity = String(M.opacity);
      wm.appendChild(t);
    }
    if (style.indexOf('oving') !== -1 || box.hasAttribute('data-yl-stamped')) {
      var mv = el('div', 'yl-wm-move');
      mv.textContent = text;
      mv.style.color = col.fill;
      mv.style.textShadow = col.shadow;
      mv.style.opacity = String(Math.min(0.9, M.opacity * 2.6));
      mv.style.setProperty('--yl-wm-size', (M.size + 2) + 'px');
      wm.appendChild(mv);
      place(mv);
    }
    return wm;
  }

  function place(mv) {
    var box = mv.parentNode && mv.parentNode.parentNode;
    if (!box) return;
    var bw = box.clientWidth, bh = box.clientHeight, w = mv.offsetWidth || 200, h = mv.offsetHeight || 20;
    mv.style.left = Math.round(Math.random() * Math.max(8, bw - w - 16) + 8) + 'px';
    mv.style.top = Math.round(Math.random() * Math.max(8, bh - h - 16) + 8) + 'px';
  }

  function shield(box, text, withReload) {
    var s = el('div', 'yl-shield');
    s.innerHTML = '<div class="in">' + icon('eye-off', 28) + '<span>' + esc(text) + '</span>' + (withReload ? '<button type="button">' + esc(T.reload) + '</button>' : '') + '</div>';
    if (withReload) s.querySelector('button').addEventListener('click', function () { location.reload(); });
    var old = box.querySelector(':scope > .yl-shield');
    if (old) old.remove();
    box.appendChild(s);
    return s;
  }

  // Keeps the mark in place: rebuilt when removed or hidden; locks the box after repeated tampering.
  function guardMark(box) {
    var state = { strikes: 0, wm: null };
    function ok(wm) {
      if (!wm || !wm.isConnected || wm.parentNode !== box) return false;
      var cs = getComputedStyle(wm);
      if (cs.display === 'none' || cs.visibility !== 'visible' || parseFloat(cs.opacity) < 0.99) return false;
      var kids = wm.children;
      for (var i = 0; i < kids.length; i++) {
        var k = getComputedStyle(kids[i]);
        if (k.display === 'none' || k.visibility === 'hidden' || (parseFloat(k.opacity) < 0.02 && !kids[i].classList.contains('out'))) return false;
      }
      return kids.length > 0;
    }
    function mount() {
      if (state.wm && state.wm.isConnected) state.wm.remove();
      state.wm = buildMark(box);
      box.appendChild(state.wm);
    }
    function strike() {
      state.strikes++;
      mount();
      if (state.strikes >= 3 && !box.classList.contains('yl-locked')) {
        box.classList.add('yl-locked');
        shield(box, T.tamper, true);
        pauseIn(box);
        once('tamper');
      }
    }
    mount();
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (r.type === 'childList') {
          for (var j = 0; j < r.removedNodes.length; j++) if (r.removedNodes[j] === state.wm) return strike();
        } else if (r.target === state.wm || (state.wm && state.wm.contains(r.target))) {
          if (r.target.classList.contains('yl-wm-move') && r.attributeName !== 'hidden') continue; // our own moves; the 1s check covers this element
          return strike();
        }
      }
    }).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    setInterval(function () {
      if (!ok(state.wm)) return strike();
      var mv = state.wm.querySelector('.yl-wm-move');
      if (!mv) return;
      // Move: fade out, jump, refresh time, fade in.
      if (!mv.__t || Date.now() - mv.__t >= M.moveEvery * 1000) {
        mv.__t = Date.now();
        mv.classList.add('out');
        setTimeout(function () { mv.textContent = markText(); place(mv); mv.classList.remove('out'); }, 650);
      }
    }, 1000);
  }

  /* ---------------------------------------------------------------- player */

  function fmt(s) {
    if (!isFinite(s)) return '0:00';
    s = Math.max(0, Math.floor(s));
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = ('0' + s % 60).slice(-2);
    return h ? h + ':' + ('0' + m).slice(-2) + ':' + x : m + ':' + x;
  }

  function fullscreen(box) {
    var d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
    // The whole box goes full screen so the watermark stays on top.
    var target = G.fullMark === false ? (box.querySelector('video') || box) : box;
    var fn = target.requestFullscreen || target.webkitRequestFullscreen;
    if (fn) fn.call(target);
    else { var v = box.querySelector('video'); if (v && v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }
  }

  function pauseIn(scope) {
    (scope || document).querySelectorAll('.yl-protect video').forEach(function (v) { if (!v.paused) v.pause(); });
    (scope || document).querySelectorAll('.yl-embed iframe').forEach(function (f) {
      try {
        f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }), '*');
        f.contentWindow.postMessage(JSON.stringify({ method: 'pause' }), '*');
      } catch (e) {}
    });
  }

  function player(box) {
    var v = box.querySelector('video');
    if (!v) return;
    v.removeAttribute('controls');
    v.addEventListener('contextmenu', function (e) { if (G.player) e.preventDefault(); });
    var ui = el('div', 'yl-pl-ui');
    ui.innerHTML =
      '<button type="button" class="yl-pl-hit" aria-hidden="true" tabindex="-1"></button>' +
      '<button type="button" class="yl-pl-big" aria-label="' + esc(T.play) + '">' + icon('play', 30) + '</button>' +
      '<div class="yl-pl-bar">' +
        '<button type="button" data-a="play" aria-label="' + esc(T.play) + '">' + icon('play') + '</button>' +
        '<span class="yl-pl-time">0:00 / 0:00</span>' +
        '<div class="yl-pl-track" role="slider" aria-label="Seek" tabindex="0"><i class="bg"></i><i class="buf"></i><i class="fill"></i><i class="knob"></i></div>' +
        '<button type="button" class="yl-pl-speed" data-a="speed" aria-label="' + esc(T.speed) + '">1×</button>' +
        '<button type="button" data-a="mute" aria-label="' + esc(T.mute) + '">' + icon('volume-2') + '</button>' +
        '<input class="yl-pl-vol" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume">' +
        '<button type="button" data-a="fs" aria-label="' + esc(T.fullscreen) + '">' + icon('maximize') + '</button>' +
      '</div>';
    box.appendChild(ui);
    var $ = function (s) { return ui.querySelector(s); };
    var playBtn = $('[data-a=play]'), time = $('.yl-pl-time'), track = $('.yl-pl-track'), fill = $('.fill'), knob = $('.knob'), buf = $('.buf');
    var speeds = [1, 1.25, 1.5, 1.75, 2, 0.75], si = 0, idle;

    function toggle() { if (v.paused) v.play().catch(function () {}); else v.pause(); }
    function sync() {
      var p = v.duration ? v.currentTime / v.duration : 0;
      fill.style.width = (p * 100) + '%'; knob.style.left = (p * 100) + '%';
      time.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration);
      if (v.buffered.length && v.duration) buf.style.width = (v.buffered.end(v.buffered.length - 1) / v.duration * 100) + '%';
    }
    function setState() {
      box.classList.toggle('playing', !v.paused);
      playBtn.innerHTML = icon(v.paused ? 'play' : 'pause');
      playBtn.setAttribute('aria-label', v.paused ? T.play : T.pause);
    }
    function wake() {
      box.classList.remove('idle'); clearTimeout(idle);
      idle = setTimeout(function () { if (!v.paused) box.classList.add('idle'); }, 2600);
    }
    $('.yl-pl-hit').addEventListener('click', toggle);
    $('.yl-pl-big').addEventListener('click', toggle);
    playBtn.addEventListener('click', toggle);
    $('[data-a=speed]').addEventListener('click', function () { si = (si + 1) % speeds.length; v.playbackRate = speeds[si]; this.textContent = speeds[si] + '×'; });
    var vol = $('.yl-pl-vol'), mute = $('[data-a=mute]');
    mute.addEventListener('click', function () { v.muted = !v.muted; });
    vol.addEventListener('input', function () { v.volume = +vol.value; v.muted = v.volume === 0; });
    v.addEventListener('volumechange', function () { mute.innerHTML = icon(v.muted || v.volume === 0 ? 'volume-x' : 'volume-2'); });
    $('[data-a=fs]').addEventListener('click', function () { fullscreen(box); });
    document.addEventListener('fullscreenchange', function () { var f = document.fullscreenElement === box; $('[data-a=fs]').innerHTML = icon(f ? 'minimize' : 'maximize'); });

    function seekTo(e) {
      var r = track.getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      if (v.duration) v.currentTime = Math.max(0, Math.min(1, x / r.width)) * v.duration;
    }
    track.addEventListener('pointerdown', function (e) {
      track.classList.add('drag'); seekTo(e); track.setPointerCapture(e.pointerId);
      var mvh = function (ev) { seekTo(ev); }, up = function () { track.classList.remove('drag'); track.removeEventListener('pointermove', mvh); track.removeEventListener('pointerup', up); };
      track.addEventListener('pointermove', mvh); track.addEventListener('pointerup', up);
    });
    box.tabIndex = 0;
    box.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === ' ' || k === 'k') { e.preventDefault(); toggle(); }
      else if (k === 'ArrowRight') { v.currentTime += 5; }
      else if (k === 'ArrowLeft') { v.currentTime -= 5; }
      else if (k === 'f') { fullscreen(box); }
      else if (k === 'm') { v.muted = !v.muted; }
      wake();
    });
    ['timeupdate', 'progress', 'loadedmetadata', 'durationchange'].forEach(function (ev) { v.addEventListener(ev, sync); });
    ['play', 'pause', 'ended'].forEach(function (ev) { v.addEventListener(ev, function () { setState(); wake(); }); });
    box.addEventListener('pointermove', wake);

    // Expired link while watching: get a fresh one and carry on from the same second.
    var retried = 0;
    v.addEventListener('error', function () {
      var id = box.getAttribute('data-yl-att');
      if (!id || retried > 2) return;
      retried++;
      var at = v.currentTime, was = !v.paused || at > 0;
      fetch(C.rest + 'link', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify({ id: +id }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (!d.src) return; v.src = d.src; v.addEventListener('loadedmetadata', function f() { v.removeEventListener('loadedmetadata', f); v.currentTime = at; if (was) v.play().catch(function () {}); }); });
    });
    setState(); sync();
  }

  function embed(box) {
    function mount(src) {
      // Only a web address: never javascript: or data: in the frame.
      var safe;
      try { safe = new URL(String(src), window.location.href); } catch (e) { return; }
      if (safe.protocol !== 'https:' && safe.protocol !== 'http:') return;
      var f = document.createElement('iframe');
      f.src = safe.href;
      f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      f.setAttribute('title', 'Video');
      box.appendChild(f);
      // Covers the links to the video site (title, share, logo).
      var b = el('div', 'yl-pl-blockers', '<i class="top"></i><i class="logo"></i>');
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      box.appendChild(b);
      var fs = el('button', 'yl-pl-fs', icon('maximize', 18));
      fs.type = 'button'; fs.setAttribute('aria-label', T.fullscreen);
      fs.addEventListener('click', function () { fullscreen(box); });
      box.appendChild(fs);
    }
    var direct = box.getAttribute('data-yl-src');
    if (direct) return mount(direct);
    fetch(C.rest + 'embed', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify({ token: box.getAttribute('data-yl-embed') }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d.src) mount(d.src); else box.appendChild(el('div', 'yl-pl-msg', esc(d.message || ''))); })
      .catch(function () {});
  }

  /* ---------------------------------------------------------------- guards */

  var shieldTimer;
  function shieldAll(text, ms) {
    document.querySelectorAll('.yl-protect').forEach(function (b) {
      if (!b.classList.contains('yl-locked')) { shield(b, text, false); b.classList.add('yl-shield-on'); }
    });
    pauseIn();
    clearTimeout(shieldTimer);
    if (ms) shieldTimer = setTimeout(unshield, ms);
  }
  function unshield() {
    document.querySelectorAll('.yl-protect.yl-shield-on').forEach(function (b) {
      b.classList.remove('yl-shield-on');
      var s = b.querySelector(':scope > .yl-shield'); if (s && !b.classList.contains('yl-locked')) s.remove();
    });
  }

  function guards() {
    if (G.blur) {
      window.addEventListener('blur', function () {
        // Clicking into a video embed moves focus into its frame: not a reason to hide.
        setTimeout(function () {
          var a = document.activeElement;
          if (a && a.tagName === 'IFRAME' && a.closest('.yl-protect')) return;
          if (!document.hasFocus()) shieldAll(T.hidden, 0);
        }, 0);
      });
      window.addEventListener('focus', function () { setTimeout(unshield, 250); });
      document.addEventListener('visibilitychange', function () { if (document.hidden) shieldAll(T.hidden, 0); });
    }

    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (G.keys && (k === 'printscreen' || (e.metaKey && e.shiftKey) || (k === 's' && e.shiftKey && (e.metaKey || e.getModifierState && e.getModifierState('OS'))))) {
        shieldAll(T.shot, 2500); once('screenshot_key');
      }
      if (G.print && mod && k === 'p') { e.preventDefault(); shieldAll(T.print, 2000); once('print'); }
      if (G.copy && mod && (k === 's' || k === 'u')) e.preventDefault();
      if (G.devtools && (k === 'f12' || (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) || (e.metaKey && e.altKey && (k === 'i' || k === 'j' || k === 'c')))) { e.preventDefault(); }
    }, true);
    document.addEventListener('keyup', function (e) {
      if (G.keys && (e.key || '').toLowerCase() === 'printscreen') {
        shieldAll(T.shot, 2500);
        try { navigator.clipboard && navigator.clipboard.writeText(' '); } catch (x) {}
      }
    }, true);

    if (G.print) {
      html.classList.add('yl-noprint');
      document.body.setAttribute('data-yl-print', T.print);
      window.addEventListener('beforeprint', function () { once('print'); });
    }
    if (G.copy) {
      html.classList.add('yl-nocopy');
      var inside = function (e) { return e.target && e.target.closest && e.target.closest('.yl-protect'); };
      document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      ['copy', 'cut'].forEach(function (ev) {
        document.addEventListener(ev, function (e) {
          var sel = window.getSelection && window.getSelection();
          var hit = inside(e) || (sel && sel.rangeCount && Array.prototype.some.call(document.querySelectorAll('.yl-protect'), function (b) { return sel.containsNode(b, true); }));
          if (hit) { e.preventDefault(); if (e.clipboardData) e.clipboardData.setData('text/plain', ''); }
        });
      });
      document.addEventListener('selectstart', function (e) { if (inside(e) && !/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
    }
    if (G.drag) {
      document.addEventListener('dragstart', function (e) { if (e.target && e.target.closest && e.target.closest('.yl-protect')) e.preventDefault(); });
    }
    if (G.devtools) {
      var open = false;
      setInterval(function () {
        var w = window.outerWidth - window.innerWidth > 160, h = window.outerHeight - window.innerHeight > 200;
        // Both at once means the page is zoomed, not docked developer tools.
        var now = (w || h) && !(w && h) && window.outerWidth > 0;
        if (now && !open) { open = true; shieldAll(T.devtools, 0); once('devtools'); }
        else if (!now && open) { open = false; unshield(); }
      }, 1000);
    }
  }

  /* ------------------------------------------------------------------ boot */

  function boot() {
    document.querySelectorAll('.yl-protect').forEach(function (box) {
      if (box.__yl) return; box.__yl = 1; boxes.push(box);
      box.style.setProperty('--yl-brand', C.brand || '#3ddc97');
      var kind = box.getAttribute('data-yl-protect');
      if (kind === 'video') { if (box.classList.contains('yl-embed')) embed(box); else player(box); }
      if (M && C.marks && C.marks[kind]) guardMark(box);
    });
    window.addEventListener('resize', function () { document.querySelectorAll('.yl-wm-move').forEach(place); });
    guards();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.yallaProtectBoot = boot;
})();
