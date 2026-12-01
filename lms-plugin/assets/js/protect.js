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
  var ICONS = {"play": "<path d=\"M320-258v-450q0-14 9-22t21-8q4 0 8 1t8 3l354 226q7 5 10.5 11t3.5 14q0 8-3.5 14T720-458L366-232q-4 2-8 3t-8 1q-12 0-21-8t-9-22Zm60-225Zm0 171 269-171-269-171v342Z\"/>", "pause": "<path d=\"M585-200q-24.75 0-42.37-17.63Q525-235.25 525-260v-440q0-24.75 17.63-42.38Q560.25-760 585-760h115q24.75 0 42.38 17.62Q760-724.75 760-700v440q0 24.75-17.62 42.37Q724.75-200 700-200H585Zm-325 0q-24.75 0-42.37-17.63Q200-235.25 200-260v-440q0-24.75 17.63-42.38Q235.25-760 260-760h115q24.75 0 42.38 17.62Q435-724.75 435-700v440q0 24.75-17.62 42.37Q399.75-200 375-200H260Zm325-60h115v-440H585v440Zm-325 0h115v-440H260v440Zm0-440v440-440Zm325 0v440-440Z\"/>", "volume-2": "<path d=\"M780-481q0-94-52.5-169T590-759q-12-5-17-16t0-22q5-12 17.5-16.5t25.5.5q101 41 162.5 131T840-481q0 111-61.5 201T616-149q-13 5-25.5.5T573-165q-5-11 0-22t17-16q85-34 137.5-109T780-481ZM280-360H150q-13 0-21.5-8.5T120-390v-180q0-13 8.5-21.5T150-600h130l149-149q14-14 32.5-6.5T480-728v496q0 20-18.5 27.5T429-211L280-360Zm380-120q0 52-26 94t-73 64q-8 4-14.5-1t-6.5-13v-289q0-8 6.5-13t14.5-1q47 22 73 65t26 94ZM420-648 307-540H180v120h127l113 109v-337ZM298-480Z\"/>", "volume-x": "<path d=\"M681-188q-17 12-35.5 22T607-148q-12 5-24.5 0T565-165q-5-11 .5-22t17.5-16q15-5 28.5-12t26.5-17L473-397v165q0 20-18.5 27.5T422-211L273-360H143q-13 0-21.5-8.5T113-390v-180q0-13 8.5-21.5T143-600h126L70-799q-9-9-8.5-21.5T71-842q9-9 21.5-9t21.5 9l721 721q9 9 9 21.5T835-78q-9 9-22 9t-22-9L681-188Zm92-293q0-93-52.5-168.5T583-759q-12-5-17-16t0-22q5-12 17.5-16.5t25.5.5q101 41 162.5 130.5T833-481q0 38-7.5 75T802-334q-8 17-19.5 20.5T760-315q-11-5-16.5-14.5t.5-20.5q15-30 22-63t7-68ZM576-628q38 23 57.5 63.5T653-480v15q0 7-2 15-2 10-11 13t-17-5l-61-61q-5-5-7-10t-2-11v-91q0-9 7.5-13.5t15.5.5Zm-196-57q-5-5-5-11t5-11l42-42q14-14 32.5-6.5T473-728v100q0 10-9.5 13.5T447-618l-67-67Zm33 379v-150l-84-84H173v120h126l114 114Zm-42-192Z\"/>", "maximize": "<path d=\"M180-180h103q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H150q-12.75 0-21.37-8.63Q120-137.25 120-150v-133q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v103Zm600 0v-103q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v133q0 12.75-8.62 21.37Q822.75-120 810-120H677q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h103ZM180-780v103q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-133q0-12.75 8.63-21.38Q137.25-840 150-840h133q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H180Zm600 0H677q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h133q12.75 0 21.38 8.62Q840-822.75 840-810v133q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-103Z\"/>", "minimize": "<path d=\"M253-253H150q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h133q12.75 0 21.38 8.62Q313-295.75 313-283v133q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-103Zm454 0v103q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-133q0-12.75 8.63-21.38Q664.25-313 677-313h133q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H707ZM253-707v-103q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v133q0 12.75-8.62 21.37Q295.75-647 283-647H150q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h103Zm454 0h103q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H677q-12.75 0-21.37-8.63Q647-664.25 647-677v-133q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v103Z\"/>", "zoom-in": "<path d=\"M346-556h-52q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h52v-51q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v51h51q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5h-51v52q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-52Zm32 227q-108.16 0-183.08-75Q120-479 120-585t75-181q75-75 181.5-75t181 75Q632-691 632-584.85 632-542 618-502q-14 40-42 75l242 240q9 8.56 9 21.78T818-143q-9 9-22.22 9-13.22 0-21.78-9L533-384q-30 26-69.96 40.5Q423.08-329 378-329Zm-1-60q81.25 0 138.13-57.5Q572-504 572-585t-56.87-138.5Q458.25-781 377-781q-82.08 0-139.54 57.5Q180-666 180-585t57.46 138.5Q294.92-389 377-389Z\"/>", "zoom-out": "<path d=\"M305-556q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h141q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H305Zm73 227q-108.16 0-183.08-75Q120-479 120-585t75-181q75-75 181.5-75t181 75Q632-691 632-584.85 632-542 618-502q-14 40-42 75l242 240q9 8.56 9 21.78T818-143q-9 9-22.22 9-13.22 0-21.78-9L533-384q-30 26-69.96 40.5Q423.08-329 378-329Zm-1-60q81.25 0 138.13-57.5Q572-504 572-585t-56.87-138.5Q458.25-781 377-781q-82.08 0-139.54 57.5Q180-666 180-585t57.46 138.5Q294.92-389 377-389Z\"/>", "download": "<path d=\"M469-327q-5-2-10-7L308-485q-9-9.27-8.5-21.64.5-12.36 9.11-21.36 9.39-9 21.89-9t21.5 9l98 99v-341q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v341l99-99q8.8-9 20.9-8.5 12.1.5 21.49 9.5 8.61 9 8.61 21.5t-9 21.5L501-334q-5 5-10.13 7-5.14 2-11 2-5.87 0-10.87-2ZM220-160q-24 0-42-18t-18-42v-113q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v113h520v-113q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v113q0 24-18 42t-42 18H220Z\"/>", "rotate-ccw": "<path d=\"M339.5-108Q274-136 225-185t-77-114.5Q120-365 120-440q0-13 8.5-21.5T150-470q13 0 21.5 8.5T180-440q0 125 87.5 212.5T480-140q125 0 212.5-87.5T780-440q0-125-85-212.5T485-740h-22l52 52q9 9 9 21t-9 21q-9 9-21 9t-21-9L368-751q-9-9-9-21t9-21l106-106q8-8 20.5-8t20.5 8q8 8 8 20.5t-8 20.5l-58 58h23q75 0 140.5 28T735-695q49 49 77 114.5T840-440q0 75-28 140.5T735-185q-49 49-114.5 77T480-80q-75 0-140.5-28Z\"/>", "gauge": "<path d=\"M473.5-303.5Q517-305 537-336l179-280q7-11-1.5-19.5T695-637L418-456q-30 20-32 64t21 67q23 23 66.5 21.5ZM478-799q45 0 94.5 12t97.5 39q11 7 15 19.31 4 12.31-4 23.5t-20.5 12.69Q648-691 636-697q-41-22-83.5-32T478-739q-140.48 0-239.24 100.22Q140-538.57 140-396.02 140-351 152.5-305q12.5 46 35.5 85h579q22-36 35-84t13-94q0-35-9-75.5T776-551q-7-11-5.5-24t12.5-20q10.64-8 23.32-4T825-583q23 45 35.5 89.5T875-404q2 60-12 113t-41 98q-12 23-25.5 28t-33.5 5H192q-17 0-33.5-8.5T134-193q-26-48-40-97.5T80-396q0-83 31.5-156.5t85.5-128Q251-735 323.68-767T478-799Zm-9 331Z\"/>", "eye-off": "<path d=\"M600-620q29 29 42.5 71.5T647-464q0 13-8.5 21.5T617-434q-13 0-21.5-8.5T587-464q11-34 2.5-64.5T559-580q-21-22-52-30t-64 3q-13 0-21.5-8.5T413-637q0-13 8.5-21.5T443-667q42-9 85 4.5t72 42.5ZM490-740q-32 0-64 3t-63 13q-12 4-24-1t-17-16q-5-11 0-22.5t16-15.5q35-11 72-16t75-5q137 0 249.5 75.5T907-526q3 6 5 12.5t2 13.5q0 7-1.5 13.5T908-474q-23 49-55 90.5T779-307q-9 8-20 5.5T741-313q-7-9-5.5-20t10.5-19q36-30 65-66.5t46-81.5q-49-109-148-174.5T490-740Zm-10 540q-136 0-247.5-76T55-472q-4-7-5.5-13.5T48-500q0-8 2-14.5t5-13.5q24-48 55.5-90.5T182-696L77-801q-9-9-8.5-21t8.5-21q9-9 21.5-9t21.5 9l716 716q8 8 8 19.5T836-87q-8 10-20.5 10T794-86L648-229q-41 15-83 22t-85 7ZM223-654q-41 29-72 68t-49 86q52 112 156.5 176T488-260q29 0 58-1.5t55-14.5l-64-64q-14 6-28.5 8t-28.5 2q-71 0-120.5-49.5T310-500q0-14 2.5-28.5T320-557l-97-97Zm305 142Zm-116 58Z\"/>", "shield-alert": "<path d=\"M504-344q10-10 10-24t-10-24q-10-10-24-10t-24 10q-10 10-10 24t10 24q10 10 24 10t24-10Zm-2.5-132.63q8.5-8.62 8.5-21.37v-147q0-12.75-8.68-21.38-8.67-8.62-21.5-8.62-12.82 0-21.32 8.62-8.5 8.63-8.5 21.38v147q0 12.75 8.68 21.37 8.67 8.63 21.5 8.63 12.82 0 21.32-8.63ZM470.12-85q-4.56-1-9.12-3-139-47-220-168.5t-81-266.61V-719q0-19.26 10.88-34.66Q181.75-769.07 199-776l260-97q11-4 21-4t21 4l260 97q17.25 6.93 28.13 22.34Q800-738.26 800-719v195.89Q800-378 719-256.5T499-88q-4.56 2-9.12 3T480-84q-5.32 0-9.88-1Zm9.88-58q115-38 187.5-143.5T740-523v-196l-260-98-260 98v196q0 131 72.5 236.5T480-143Zm0-337Z\"/>"};

  function icon(n, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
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
        '<div class="yl-pl-track" role="slider" aria-label="' + esc(T.seek) + '" tabindex="0"><i class="bg"></i><i class="buf"></i><i class="fill"></i><i class="knob"></i></div>' +
        '<button type="button" class="yl-pl-speed" data-a="speed" aria-label="' + esc(T.speed) + '">1×</button>' +
        '<button type="button" data-a="mute" aria-label="' + esc(T.mute) + '">' + icon('volume-2') + '</button>' +
        '<input class="yl-pl-vol" type="range" min="0" max="1" step="0.05" value="1" aria-label="' + esc(T.volume) + '">' +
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
    v.addEventListener('volumechange', function () { mute.innerHTML = icon(v.muted || v.volume === 0 ? 'volume-x' : 'volume-2'); }); // dom-sink-ok: fixed icon names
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
        .then(function (d) { var src = d && /^https?:\/\//i.test(String(d.src || '')) ? String(d.src) : ''; if (!src) return; v.src = src; v.addEventListener('loadedmetadata', function f() { v.removeEventListener('loadedmetadata', f); v.currentTime = at; if (was) v.play().catch(function () {}); }); });
    });
    setState(); sync();
  }

  function embed(box) {
    function mount(src) {
      var f = document.createElement('iframe');
      // Only a web address: never javascript: or data: in the frame.
      var safe;
      try { safe = new URL(String(src), window.location.href); } catch (e) { return; }
      if (safe.protocol !== 'https:' && safe.protocol !== 'http:') return;
      f.src = safe.href; // dom-sink-ok: parsed URL, http(s) only (video hosts are other origins)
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
        try { if (navigator.clipboard) navigator.clipboard.writeText(' ').catch(function () {}); } catch (x) {}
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
      if (!box.style.getPropertyValue('--yl-brand')) box.style.setProperty('--yl-brand', C.brand || '#3ddc97');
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
