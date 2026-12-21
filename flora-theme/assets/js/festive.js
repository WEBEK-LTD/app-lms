/*
 * Yalla Flora — Festive: occasion motion, made for each occasion.
 *
 * One small engine, no libraries: a 2D canvas (devicePixelRatio aware) for
 * light and falling things, drawn from sprites rendered once (the SVG art in
 * assets/festive/ and light drawn in code), and DOM/SVG for the pieces that
 * hang on springs (lanterns as geometric light forms), the header marks and
 * the greeting. Delta-time physics, object pools, a 60 fps cap; pauses when
 * the tab is hidden or the canvas is off screen; scales with the intensity,
 * the screen and the device; honours reduced motion.
 *
 * Colour is never set here: every colour comes from CSS custom properties on
 * the scene (--yf-fx-c1 … --yf-fx-c4, --yf-fx-tint), with defaults per effect
 * in assets/css/festive.css, so a template retunes an effect in CSS alone.
 *
 * Site:  window.yfFestive (inline config from inc/modules/festive/render.php).
 * Admin: window.YFFestive.mount( element, config, { box: true } ) plays an
 *        effect inside an element (the live previews).
 * Events on document: yf:festive:start, yf:festive:pause, yf:festive:play,
 * yf:festive:end (detail: { id, effect }).
 */
(function (w, d) {
  'use strict';
  if (!w.requestAnimationFrame || !d.createElement('canvas').getContext) return;

  var TAU = Math.PI * 2;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var mqReduce = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var now = w.performance && w.performance.now ? function () { return w.performance.now(); } : function () { return Date.now(); };
  var uid = 0;

  /* ── small helpers ─────────────────────────────────────────────── */
  function R(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[(Math.random() * list.length) | 0]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function el(tag, cls, parent) { var e = d.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function sv(tag, attrs, parent) {
    var e = d.createElementNS(SVGNS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function emit(name, detail) { try { d.dispatchEvent(new CustomEvent(name, { detail: detail })); } catch (e) { /* old browsers */ } }
  function store(kind, key, val) {
    try {
      var s = kind === 'local' ? w.localStorage : w.sessionStorage;
      if (val === undefined) return s.getItem(key);
      if (val === null) s.removeItem(key); else s.setItem(key, val);
    } catch (e) { /* private mode */ }
    return null;
  }
  // A CSS colour variable resolved by the browser (any CSS colour syntax), or null when unset.
  function cssColor(node, prop) {
    var probe = el('i', 'yf-fx-probe', node);
    probe.style.color = 'var(' + prop + ', rgba(1, 2, 3, 0.5))';
    var c = w.getComputedStyle(probe).color || '';
    node.removeChild(probe);
    if (/rgba\(1, 2, 3, 0\.5\)/.test(c)) return null;
    var m = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(c);
    return m ? [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])] : null;
  }

  /* ── sprites ───────────────────────────────────────────────────── */
  var images = {};
  function loadImg(base, name) {
    if (!images[name]) {
      images[name] = new Promise(function (resolve) {
        var im = new Image();
        im.decoding = 'async';
        im.onload = function () { resolve(im); };
        im.onerror = function () { resolve(null); };
        im.src = base + name;
      });
    }
    return images[name];
  }
  function canvas(wd, ht) { var c = d.createElement('canvas'); c.width = Math.max(1, Math.ceil(wd)); c.height = Math.max(1, Math.ceil(ht)); return c; }
  var FILTER = (function () { try { var x = canvas(1, 1).getContext('2d'); x.filter = 'blur(2px)'; return x.filter === 'blur(2px)'; } catch (e) { return false; } })();

  /*
   * Rasterises an image or a drawing function once. size: longest side in
   * CSS px; dpr: device scale. opts.blur (CSS px), opts.tint (a veil on the
   * opaque pixels), opts.hue (recolour keeping light and shade).
   * The result carries dw/dh (CSS px, padding included) and nominal (size).
   */
  function sprite(src, size, dpr, opts) {
    opts = opts || {};
    var iw = src.width || size, ih = src.height || size, ar = iw / ih;
    var wpx = (ar >= 1 ? size : size * ar) * dpr, hpx = (ar >= 1 ? size / ar : size) * dpr;
    var blur = (opts.blur || 0) * dpr, pad = Math.ceil(blur * 2.2) + 1;
    var c = canvas(wpx + pad * 2, hpx + pad * 2), x = c.getContext('2d');
    var draw = function (ctx) {
      if (typeof src === 'function') { ctx.save(); ctx.translate(pad, pad); src(ctx, wpx, hpx); ctx.restore(); } else ctx.drawImage(src, pad, pad, wpx, hpx);
    };
    if (blur > 0) {
      if (FILTER) { x.filter = 'blur(' + blur.toFixed(1) + 'px)'; draw(x); x.filter = 'none'; } else {
        // No canvas filter (older Safari): draw small, scale up smooth.
        var k = Math.max(1.5, blur / 1.2), t = canvas(c.width / k, c.height / k), tx = t.getContext('2d');
        tx.scale(1 / k, 1 / k); draw(tx);
        x.imageSmoothingEnabled = true; x.drawImage(t, 0, 0, c.width, c.height);
      }
    } else draw(x);
    if (opts.hue) {
      var keep = canvas(c.width, c.height); keep.getContext('2d').drawImage(c, 0, 0);
      x.globalCompositeOperation = 'color'; x.globalAlpha = opts.hueAmt || 0.65; x.fillStyle = opts.hue; x.fillRect(0, 0, c.width, c.height);
      x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(keep, 0, 0);
    }
    if (opts.tint) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = opts.tint; x.fillRect(0, 0, c.width, c.height); }
    x.globalCompositeOperation = 'source-over';
    c.dw = c.width / dpr; c.dh = c.height / dpr; c.nominal = size;
    return c;
  }

  // Light, drawn in code. Colours always come in from the scene's palette.
  function bokeh(col, rim) {
    return function (x, wd) {
      var r = wd / 2, g = x.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, rgba(col, 0.42)); g.addColorStop(0.62, rgba(col, 0.5));
      g.addColorStop(0.86, rgba(col, rim || 0.72)); g.addColorStop(1, rgba(col, 0));
      x.fillStyle = g; x.beginPath(); x.arc(r, r, r, 0, TAU); x.fill();
    };
  }
  // Relative luminance (0..1) of the first opaque background at or above node.
  function surfaceLum(node) {
    for (var n = node; n && n.nodeType === 1; n = n.parentNode) {
      var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(w.getComputedStyle(n).backgroundColor || '');
      if (m && (m[4] === undefined || +m[4] > 0.5)) return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
    }
    return 1;
  }
  function softDot(col, core) {
    return function (x, wd) {
      var r = wd / 2, g = x.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, rgba(core, 1)); g.addColorStop(0.35, rgba(col, 0.85)); g.addColorStop(1, rgba(col, 0));
      x.fillStyle = g; x.fillRect(0, 0, wd, wd);
    };
  }
  function glint(col, core) {
    return function (x, wd) {
      var r = wd / 2, g = x.createRadialGradient(r, r, 0, r, r, r * 0.5);
      g.addColorStop(0, rgba(core, 1)); g.addColorStop(0.3, rgba(col, 0.6)); g.addColorStop(1, rgba(col, 0));
      x.fillStyle = g; x.fillRect(0, 0, wd, wd);
      x.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 2; i++) {
        x.save(); x.translate(r, r); x.rotate(i * Math.PI / 2);
        var l = x.createLinearGradient(-r, 0, r, 0);
        l.addColorStop(0, rgba(col, 0)); l.addColorStop(0.5, rgba(core, 0.95)); l.addColorStop(1, rgba(col, 0));
        x.fillStyle = l; x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * 0.05, r, 0); x.quadraticCurveTo(0, r * 0.05, -r, 0); x.fill();
        x.restore();
      }
      x.globalCompositeOperation = 'source-over';
    };
  }
  function glow(col, core) {
    return function (x, wd) {
      var r = wd / 2, g = x.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, rgba(core, 0.95)); g.addColorStop(0.16, rgba(col, 0.75)); g.addColorStop(0.45, rgba(col, 0.22)); g.addColorStop(1, rgba(col, 0));
      x.fillStyle = g; x.fillRect(0, 0, wd, wd);
    };
  }
  // A small sphere of snow: lit from the top left, so it reads on light paper and on photographs.
  function flake(core, body, rim) {
    return function (x, wd) {
      var r = wd / 2, g = x.createRadialGradient(r * 0.72, r * 0.68, 0, r, r, r);
      g.addColorStop(0, rgba(core, 1)); g.addColorStop(0.45, rgba(body, 0.96)); g.addColorStop(0.8, rgba(rim, 0.7)); g.addColorStop(1, rgba(rim, 0));
      x.fillStyle = g; x.fillRect(0, 0, wd, wd);
    };
  }
  // Snow for a light page: a white sphere with a cool shadow under it and a
  // tinted rim, so it holds its shape on cream instead of vanishing.
  function paperFlake(core, shade) {
    return function (x, wd) {
      var r = wd / 2, sh = x.createRadialGradient(r * 1.08, r * 1.16, 0, r * 1.08, r * 1.16, r * 0.92);
      sh.addColorStop(0, rgba(shade, 0.55)); sh.addColorStop(0.6, rgba(shade, 0.22)); sh.addColorStop(1, rgba(shade, 0));
      x.fillStyle = sh; x.fillRect(0, 0, wd, wd);
      var g = x.createRadialGradient(r * 0.78, r * 0.72, 0, r, r, r * 0.62);
      g.addColorStop(0, rgba(core, 1)); g.addColorStop(0.7, rgba(core, 0.98)); g.addColorStop(0.88, rgba(mix(core, shade, 0.45), 0.9)); g.addColorStop(1, rgba(shade, 0));
      x.fillStyle = g; x.beginPath(); x.arc(r, r, r * 0.62, 0, TAU); x.fill();
    };
  }
  // A disc of glass seen out of focus: a faint fill, a tinted rim and a highlight.
  function glassDisc(core, shade) {
    return function (x, wd) {
      var r = wd / 2, g = x.createRadialGradient(r * 0.7, r * 0.6, 0, r, r, r * 0.9);
      g.addColorStop(0, rgba(core, 0.7)); g.addColorStop(0.75, rgba(core, 0.32)); g.addColorStop(0.92, rgba(shade, 0.34)); g.addColorStop(1, rgba(shade, 0));
      x.fillStyle = g; x.beginPath(); x.arc(r, r, r * 0.9, 0, TAU); x.fill();
      x.strokeStyle = rgba(core, 0.9); x.lineWidth = wd * 0.03; x.beginPath(); x.arc(r, r, r * 0.74, Math.PI * 1.05, Math.PI * 1.55); x.stroke();
    };
  }
  function ring(col) {
    return function (x, wd) {
      var r = wd / 2;
      x.strokeStyle = rgba(col, 0.28); x.lineWidth = wd * 0.09; x.beginPath(); x.arc(r, r, r * 0.72, 0, TAU); x.stroke();
      x.strokeStyle = rgba(col, 0.95); x.lineWidth = wd * 0.03; x.beginPath(); x.arc(r, r, r * 0.72, 0, TAU); x.stroke();
    };
  }
  function chip(c1, c2) {
    return function (x, wd, ht) {
      var g = x.createLinearGradient(0, 0, wd, ht);
      g.addColorStop(0, rgba(c2, 0.95)); g.addColorStop(0.5, rgba(c1, 0.9)); g.addColorStop(1, rgba(c2, 0.75));
      x.fillStyle = g; x.beginPath(); x.moveTo(wd / 2, 0); x.lineTo(wd, ht / 2); x.lineTo(wd / 2, ht); x.lineTo(0, ht / 2); x.closePath(); x.fill();
    };
  }
  function foilFlake(seed, deep, mid, light) {
    return function (x, wd, ht) {
      var n = 4 + (seed % 3), pts = [], i;
      for (i = 0; i < n; i++) {
        var a = (i / n) * TAU + Math.sin(seed * 7.3 + i * 2.1) * 0.5, rr = 0.32 + 0.18 * Math.abs(Math.sin(seed * 3.1 + i * 1.7));
        pts.push([wd / 2 + Math.cos(a) * wd * rr, ht / 2 + Math.sin(a) * ht * rr]);
      }
      var g = x.createLinearGradient(0, 0, wd, ht);
      g.addColorStop(0, rgba(deep, 1)); g.addColorStop(0.35, rgba(mid, 1)); g.addColorStop(0.5, rgba(light, 1)); g.addColorStop(0.62, rgba(mid, 1)); g.addColorStop(1, rgba(deep, 1));
      x.fillStyle = g; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
      for (i = 1; i < n; i++) x.lineTo(pts[i][0], pts[i][1]);
      x.closePath(); x.fill();
      x.strokeStyle = rgba(light, 0.55); x.lineWidth = wd * 0.03; x.stroke();
    };
  }
  // A sequin: a metal disc with a hole, a band of light across it and a darker rim, so it reads on paper.
  function sequin(face, rim, hi) {
    return function (x, wd) {
      var r = wd / 2, g = x.createLinearGradient(wd * 0.1, wd * 0.05, wd * 0.9, wd * 0.95);
      g.addColorStop(0, rgba(mix(face, rim, 0.3), 1)); g.addColorStop(0.4, rgba(face, 1)); g.addColorStop(0.5, rgba(mix(face, hi, 0.85), 1));
      g.addColorStop(0.6, rgba(face, 1)); g.addColorStop(1, rgba(mix(face, rim, 0.55), 1));
      x.fillStyle = g; x.beginPath(); x.arc(r, r, r * 0.9, 0, TAU); x.arc(r, r, r * 0.16, 0, TAU); x.fill('evenodd');
      x.strokeStyle = rgba(rim, 0.9); x.lineWidth = wd * 0.05; x.beginPath(); x.arc(r, r, r * 0.86, 0, TAU); x.stroke();
      x.strokeStyle = rgba(hi, 0.7); x.lineWidth = wd * 0.04; x.beginPath(); x.arc(r, r, r * 0.56, Math.PI * 1.08, Math.PI * 1.62); x.stroke();
    };
  }
  // A cut facet seen flat: its faces in three tones of one colour, its edges in a second colour.
  function facet(n, base, edge, hi) {
    return function (x, wd, ht) {
      var cx = wd / 2, cy = ht / 2, r = Math.min(wd, ht) * 0.45, pts = [], i, a0 = n === 3 ? -Math.PI / 2 : 0;
      for (i = 0; i < n; i++) { var a = a0 + i * TAU / n, k = n === 4 && i % 2 === 0 ? 0.6 : 1; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r]); }
      var tones = [mix(base, hi, 0.5), base, mix(base, [0, 0, 0], 0.3), mix(base, hi, 0.22), mix(base, [0, 0, 0], 0.14), mix(base, hi, 0.34)];
      for (i = 0; i < n; i++) {
        var p = pts[i], q = pts[(i + 1) % n];
        x.fillStyle = rgba(tones[i % tones.length], 1); x.beginPath(); x.moveTo(cx, cy); x.lineTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.closePath(); x.fill();
      }
      x.lineJoin = 'round'; x.strokeStyle = rgba(edge, 1); x.lineWidth = Math.max(1, wd * 0.05);
      x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (i = 1; i < n; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath(); x.stroke();
      x.strokeStyle = rgba(edge, 0.6); x.lineWidth = Math.max(0.6, wd * 0.022);
      x.beginPath(); for (i = 0; i < n; i++) { x.moveTo(cx, cy); x.lineTo(pts[i][0], pts[i][1]); } x.stroke();
    };
  }
  // A star cut from metal: four slender points, each in a lit and a shaded half (light from the top left).
  function starCut(base, edge, hi) {
    return function (x, wd, ht) {
      var cx = wd / 2, cy = ht / 2, R0 = Math.min(wd, ht) * 0.47, r0 = R0 * 0.3, i;
      var at = function (a, r) { return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
      var face = function (m) { var b = -0.7071 * (Math.cos(m) + Math.sin(m)); return b > 0 ? mix(base, hi, 0.62 * b) : mix(base, [0, 0, 0], -0.34 * b); };
      for (i = 0; i < 4; i++) {
        var m = -Math.PI / 2 + i * Math.PI / 2, t = at(m, R0), a = at(m - Math.PI / 4, r0), c = at(m + Math.PI / 4, r0);
        x.fillStyle = rgba(face(m - Math.PI / 8), 1); x.beginPath(); x.moveTo(cx, cy); x.lineTo(a[0], a[1]); x.lineTo(t[0], t[1]); x.closePath(); x.fill();
        x.fillStyle = rgba(face(m + Math.PI / 8), 1); x.beginPath(); x.moveTo(cx, cy); x.lineTo(t[0], t[1]); x.lineTo(c[0], c[1]); x.closePath(); x.fill();
      }
      x.lineJoin = 'round'; x.strokeStyle = rgba(edge, 0.8); x.lineWidth = Math.max(0.8, wd * 0.024); x.beginPath();
      for (i = 0; i < 4; i++) { var mm = -Math.PI / 2 + i * Math.PI / 2, p0 = at(mm, R0), p1 = at(mm + Math.PI / 4, r0); if (i) x.lineTo(p0[0], p0[1]); else x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); }
      x.closePath(); x.stroke();
    };
  }
  // A saffron thread: a slender stigma, flared and a little ragged at its tip.
  function thread(deep, body, hi) {
    return function (x, wd, ht) {
      var L = ht * 0.46;
      x.save(); x.translate(wd / 2, ht / 2); x.rotate(0.55);
      var g = x.createLinearGradient(0, L, 0, -L);
      g.addColorStop(0, rgba(mix(deep, hi, 0.25), 0.95)); g.addColorStop(0.5, rgba(deep, 1)); g.addColorStop(1, rgba(body, 1));
      x.fillStyle = g; x.beginPath(); x.moveTo(-wd * 0.016, L);
      x.quadraticCurveTo(-wd * 0.05, 0, -wd * 0.1, -L * 0.8); x.lineTo(-wd * 0.06, -L); x.lineTo(-wd * 0.015, -L * 0.88);
      x.lineTo(wd * 0.03, -L * 0.99); x.lineTo(wd * 0.085, -L * 0.82); x.quadraticCurveTo(wd * 0.035, 0, wd * 0.016, L);
      x.closePath(); x.fill();
      x.strokeStyle = rgba(hi, 0.5); x.lineWidth = wd * 0.014; x.beginPath(); x.moveTo(0, L * 0.72); x.quadraticCurveTo(-wd * 0.022, 0, -wd * 0.04, -L * 0.68); x.stroke();
      x.restore();
    };
  }
  // A strip of paper confetti with a fold of light across it.
  function tape(col, shade, hi) {
    return function (x, wd, ht) {
      var w0 = wd * 0.36, h0 = ht * 0.92, X = (wd - w0) / 2, Y = (ht - h0) / 2, g = x.createLinearGradient(X, 0, X + w0, 0);
      g.addColorStop(0, rgba(mix(col, shade, 0.3), 1)); g.addColorStop(0.45, rgba(col, 1)); g.addColorStop(0.62, rgba(mix(col, hi, 0.35), 1)); g.addColorStop(1, rgba(mix(col, shade, 0.4), 1));
      x.fillStyle = g; x.fillRect(X, Y, w0, h0);
    };
  }
  // A long leaf with its midrib (eucalyptus, olive).
  function leafLong(face, vein, hi) {
    return function (x, wd, ht) {
      var L = ht * 0.46, W0 = wd * 0.15;
      x.save(); x.translate(wd / 2, ht / 2); x.rotate(0.6);
      var g = x.createLinearGradient(-W0, 0, W0, 0);
      g.addColorStop(0, rgba(mix(face, vein, 0.3), 1)); g.addColorStop(0.5, rgba(face, 1)); g.addColorStop(1, rgba(mix(face, hi, 0.3), 1));
      x.fillStyle = g; x.beginPath(); x.moveTo(0, -L);
      x.bezierCurveTo(W0 * 1.35, -L * 0.45, W0 * 1.1, L * 0.5, 0, L); x.bezierCurveTo(-W0 * 1.1, L * 0.5, -W0 * 1.35, -L * 0.45, 0, -L); x.fill();
      x.strokeStyle = rgba(vein, 0.55); x.lineWidth = wd * 0.016; x.beginPath(); x.moveTo(0, -L * 0.9); x.quadraticCurveTo(W0 * 0.14, 0, 0, L * 1.06); x.stroke();
      x.restore();
    };
  }
  // One slender petal of a blossom of light (jasmine, orange blossom), pointing
  // up from the flower's heart at the bottom centre, with a fine crease.
  function bloomPetal(base, tip, edge) {
    return function (x, wd, ht) {
      var cx = wd / 2, L = ht * 0.94, W0 = wd * 0.22, g = x.createLinearGradient(0, ht, 0, ht - L);
      g.addColorStop(0, rgba(base, 1)); g.addColorStop(0.45, rgba(mix(base, tip, 0.75), 1)); g.addColorStop(1, rgba(tip, 1));
      x.fillStyle = g; x.beginPath(); x.moveTo(cx, ht);
      x.bezierCurveTo(cx - W0 * 1.6, ht - L * 0.3, cx - W0 * 1.25, ht - L * 0.82, cx, ht - L);
      x.bezierCurveTo(cx + W0 * 1.25, ht - L * 0.82, cx + W0 * 1.6, ht - L * 0.3, cx, ht); x.fill();
      x.strokeStyle = rgba(edge, 0.6); x.lineWidth = wd * 0.03; x.stroke();
      x.strokeStyle = rgba(base, 0.4); x.lineWidth = wd * 0.02; x.beginPath(); x.moveTo(cx, ht - L * 0.08); x.lineTo(cx, ht - L * 0.72); x.stroke();
    };
  }

  // The free stretch of a row (viewport px, between t and b) nearest a wanted left
  // edge, keeping m px from every obstacle: the left edge to use, or null.
  function freeAt(obs, t, b, lo, hi, want, size, m) {
    var cuts = [], i, best = null, x0 = lo;
    for (i = 0; i < obs.length; i++) { var rc = obs[i]; if (rc.bottom > t - m && rc.top < b + m) cuts.push([rc.left - m, rc.right + m]); }
    cuts.sort(function (u, v) { return u[0] - v[0]; });
    for (i = 0; i <= cuts.length; i++) {
      var x1 = i < cuts.length ? Math.min(cuts[i][0], hi) : hi;
      if (x1 - x0 >= size) { var l = clamp(want, x0, x1 - size); if (best === null || Math.abs(l - want) < Math.abs(best - want)) best = l; }
      if (i < cuts.length) x0 = Math.max(x0, cuts[i][1]);
    }
    return best;
  }

  /* ── device budget ─────────────────────────────────────────────── */
  function budget(cfg, W, H, box) {
    var lv = { light: 0.55, medium: 1, rich: 1.6 }[cfg.intensity] || 1;
    var area = box ? 0.32 : clamp((W * H) / (1440 * 860), 0.32, 1.2);
    var nav = w.navigator || {}, hc = nav.hardwareConcurrency || 4, mem = nav.deviceMemory || 4;
    var dev = (hc <= 2 || mem <= 1) ? 0.45 : (hc <= 4 || mem <= 2) ? 0.7 : 1;
    return lv * area * dev * (cfg.light ? 0.5 : 1);
  }

  /* ── 3D tumblers: petals, leaves, hearts, pom-poms ─────────────── */
  /*
   * opts: art (list of {img, size, w}), count, size [min,max], fall [min,max],
   * sway, flip [min,max] (rad/s), spin, rise, glide, gust, shadow, pointer,
   * alpha, zPow, tintable, rest (pieces settle on the stage floor),
   * ledge (0..1: the share of pieces that come to rest on the header's lower
   * edge, as snow does), flash (a sprite: a glint when a face turns to the light).
   * Undersides take --yf-fx-c3, shadows --yf-fx-c2.
   * Three depths: a tiny soft background, a sharp middle and, on a dark
   * stage, a few large out-of-focus pieces in front.
   */
  function Tumblers(s, opts) {
    this.s = s; this.o = opts; this.p = []; this.v = []; this.resting = 0; this.onLedge = 0;
    var dpr = s.dpr, self = this, hue = s.tint && opts.tintable !== false ? s.tintCss : '';
    this.shadow = sprite(softDot([0, 0, 0], [0, 0, 0]), 32, dpr);
    opts.art.forEach(function (a) {
      var v = { w: a.w || 1, size: a.size, sets: [] };
      [0, s.dark ? 1.8 : 1.4, s.dark ? 9 : s.paper ? 6 : 4.5].forEach(function (blur) {
        v.sets.push({
          base: sprite(a.img, a.size, dpr, { blur: blur, hue: hue, hueAmt: 0.6 }),
          lit: sprite(a.img, a.size, dpr, { blur: blur, hue: hue, hueAmt: 0.6, tint: rgba(s.c3, 0.14) }),
          back: sprite(a.img, a.size, dpr, { blur: blur, hue: hue, hueAmt: 0.6, tint: rgba(s.c3, opts.backAmt || 0.3) }),
          shade: opts.shadow || (s.paper && opts.shadow !== false) ? sprite(a.img, a.size, dpr, { blur: 3 + blur, tint: rgba(s.c2, 0.9) }) : null
        });
      });
      self.v.push(v);
    });
    this.resize(true);
  }
  Tumblers.prototype.weighted = function () {
    var tot = 0, i; for (i = 0; i < this.v.length; i++) tot += this.v[i].w;
    var r = Math.random() * tot; for (i = 0; i < this.v.length; i++) { r -= this.v[i].w; if (r <= 0) return this.v[i]; }
    return this.v[0];
  };
  Tumblers.prototype.resize = function (first) {
    var n = Math.max(2, Math.round(this.o.count * this.s.k * (this.s.dark ? 1.25 : 1)));
    this.cap = this.o.rest ? Math.round(n * 0.6) : 0;
    this.ledgeCap = this.o.ledge ? Math.max(4, Math.round(n * 0.4)) : 0;
    while (this.p.length < n + this.cap + this.ledgeCap) this.p.push({ dead: true, z: Math.pow(Math.random(), this.o.zPow || 1.15) });
    this.p.sort(function (a, b) { return a.z - b.z; });
    this.n = n;
    if (first) {
      for (var i = 0; i < n; i++) this.spawn(this.p[Math.floor(i * this.p.length / n)], true);
      // A few have already come to rest on the floor, so a still frame shows them.
      if (this.cap && this.s.floor) for (var j = 0, k = 0; j < this.p.length && k < this.cap * 0.5; j++) if (this.p[j].dead && this.p[j].z < 0.9) { this.spawn(this.p[j], true); this.land(this.p[j], true); k++; }
    }
  };
  Tumblers.prototype.land = function (p, settled) {
    var s = this.s, fy = s.floorY(p.x, p.z);
    if (fy === null) { var f = s.floor; p.x = f.cx + R(-0.8, 0.8) * f.rx; fy = s.floorY(p.x, p.z); }
    p.rest = true; p.restT = settled ? R(0.5, 6) : 0; p.life = R(8, 16); p.y = fy;
    p.tf = Math.cos(p.flip) >= 0 ? R(1.05, 1.3) : Math.PI - R(1.05, 1.3);
    if (settled) { p.flip = p.tf; p.age = 2; }
    p.ix = 0; p.iy = 0; this.resting++;
  };
  // Comes to rest on the header's lower edge and stays there a while, lying flat, as snow does.
  Tumblers.prototype.toLedge = function (p) {
    p.rest = true; p.ledge = true; p.ly = -p.size * R(0.1, 0.2); p.restT = 0; p.life = R(5, 11);
    p.tf = Math.cos(p.flip) >= 0 ? R(1.1, 1.32) : Math.PI - R(1.1, 1.32);
    p.ix = 0; p.iy = 0; this.onLedge++;
  };
  Tumblers.prototype.unrest = function (p) { if (p.ledge) { this.onLedge--; p.ledge = false; } else this.resting--; p.rest = false; };
  Tumblers.prototype.spawn = function (p, initial) {
    var s = this.s, o = this.o, z = p.z;
    p.dead = false; p.age = initial ? R(-1.2, 0) : 0; p.rest = false; p.ledge = false; p.noLedge = false; p.lands = !!o.rest && Math.random() < 0.6;
    p.v = this.weighted();
    p.near = z > 0.9 && !s.box; p.far = z < 0.22;
    p.set = p.v.sets[p.near ? 2 : p.far ? 1 : 0];
    p.size = (o.size[0] + (o.size[1] - o.size[0]) * z) * (p.near ? (s.dark ? 2.6 : s.paper ? 1.9 : 1.45) : p.far && s.dark ? 0.75 : 1) * R(0.85, 1.15) * (s.box ? 0.62 : 1);
    p.fall = R(o.fall[0], o.fall[1]) * (0.55 + 0.75 * z) * (s.box ? 0.6 : 1);
    p.A = (o.sway || 30) * R(0.5, 1.2) * (0.6 + 0.6 * z) * (s.box ? 0.6 : 1);
    p.w = R(0.6, 1.4) * (o.glide ? 1.6 : 1);
    p.ph = R(0, TAU);
    p.rot = R(0, TAU); p.vr = R(-1, 1) * (o.spin || 0.7);
    p.flip = R(0, TAU); p.vf = R(o.flip[0], o.flip[1]) * (Math.random() < 0.5 ? -1 : 1);
    p.tilt = R(0.5, 0.9); p.rot0 = R(-0.4, 0.4);
    p.ix = 0; p.iy = 0; p.vis = 1; p.cover = false; p.chk = R(0, 0.25);
    p.alpha = (o.alpha || 1) * (p.far ? (s.dark ? 0.5 : 0.62) : p.near ? (s.dark ? 0.62 : 0.8) : 0.95);
    var W = s.W, H = s.H;
    if (o.rise) {
      p.x = R(-0.05, 1.05) * W; p.y = initial ? R(0.25, 1.15) * H : H + p.size + R(0, 60);
    } else {
      p.x = R(-0.1, 1.1) * W - s.wind * 2; p.y = initial ? R(-0.35, 0.95) * H : -p.size - R(0, 80);
    }
  };
  Tumblers.prototype.update = function (dt) {
    var s = this.s, o = this.o, ptr = s.ptr, W = s.W, H = s.H, live = 0;
    var pr = s.box ? 70 : 150, pr2 = pr * pr, decay = Math.exp(-2.4 * dt), spin0 = Math.abs(o.flip[0] + o.flip[1]) * 0.5;
    var falling = 0, i, hy = s.headerY(), ledge = o.ledge && !o.rise && hy !== null && hy > 4 && hy < H;
    for (i = 0; i < this.p.length; i++) if (!this.p[i].dead && !this.p[i].rest) falling++;
    for (i = 0; i < this.p.length; i++) {
      var p = this.p[i];
      if (p.dead) {
        if (s.emit && falling < this.n) { this.spawn(p, false); falling++; } else continue;
      }
      p.age += dt;
      if (p.age < 0) { live++; continue; }
      if (p.rest) {
        // At rest on the floor or the header's edge: settles flat, waits, fades; the pointer can lift it again.
        if (p.ledge) { if (hy === null) { this.unrest(p); p.dead = true; continue; } p.y = hy + p.ly; }
        p.restT += dt; p.flip += (p.tf - p.flip) * Math.min(1, dt * 5); p.vr *= Math.exp(-4 * dt); p.rot += p.vr * dt;
        if (ptr.on) {
          var rx = p.x - ptr.x, ry = p.y - ptr.y;
          if (rx * rx + ry * ry < 3600 && Math.abs(ptr.vx) + Math.abs(ptr.vy) > 220) { this.unrest(p); p.lands = false; p.noLedge = true; p.iy = -R(160, 260); p.ix = ptr.vx * 0.3; p.vf = R(4, 8); p.vr = R(-3, 3); live++; continue; }
        }
        if (p.restT > p.life + 1.6) { this.unrest(p); p.dead = true; continue; }
        live++; continue;
      }
      var py = p.y;
      var depth = 0.35 + 0.65 * p.z, gust = o.gust ? s.gustAt(p.x) : 0;
      p.ph += p.w * dt;
      if (o.glide) {
        // A falling leaf: swings side to side, tilts into the swing, slows at the ends.
        var sw = Math.cos(p.ph);
        p.vx = sw * p.A * 1.6 + s.wind * depth;
        p.vy = p.fall * (0.35 + 0.9 * Math.abs(Math.sin(p.ph)));
        p.rot = p.rot0 + sw * p.tilt;
        p.flip = 0.35 + Math.sin(p.ph) * 0.55;
      } else {
        p.vx = s.wind * depth + Math.sin(p.ph) * p.A + gust * depth;
        p.vy = (o.rise ? -p.fall : p.fall) + Math.cos(p.ph * 1.3) * p.A * 0.25 - Math.abs(gust) * 0.3;
        p.rot += (p.vr + gust * 0.004) * dt;
        p.flip += (p.vf + gust * 0.01) * dt;
        p.vf += ((p.vf < 0 ? -1 : 1) * spin0 - p.vf) * dt * 0.4;
      }
      if (ptr.on && o.pointer !== false) {
        // The pointer stirs the air: nearby pieces take some of its speed and spin faster.
        var dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < pr2) {
          var dd = Math.sqrt(d2) || 1, f = 1 - dd / pr, k = Math.min(1, dt * 7) * f;
          p.ix += (ptr.vx * 0.9 - p.ix) * k + (dx / dd) * f * 140 * dt;
          p.iy += (ptr.vy * 0.9 - p.iy) * k + (dy / dd) * f * 90 * dt;
          p.vf += f * Math.min(30, Math.abs(ptr.vx) + Math.abs(ptr.vy)) * 0.08 * dt;
        }
      }
      p.ix *= decay; p.iy *= decay;
      p.x += (p.vx + p.ix) * dt; p.y += (p.vy + p.iy) * dt;
      if (p.near && s.paper) {
        // Out of focus and close to the eye, it would smudge the words: over them it fades.
        p.chk = (p.chk || 0) - dt; if (p.chk <= 0) { p.chk = 0.25; p.cover = !s.clearAt(p.x, p.y, p.size * 0.35); }
        p.vis = (p.vis === undefined ? 1 : p.vis) + ((p.cover ? 0.12 : 1) - (p.vis === undefined ? 1 : p.vis)) * Math.min(1, dt * 5);
      }
      if (ledge && !p.near && !p.far && !p.noLedge && this.onLedge < this.ledgeCap && p.x > s.hx0 + 14 && p.x < s.hx1 - 14) {
        var ly = hy - p.size * 0.15;
        if (py < ly && p.y >= ly) { if (Math.random() < o.ledge) { this.toLedge(p); p.y = hy + p.ly; live++; continue; } p.noLedge = true; }
      }
      if (p.lands && !p.near && s.floor && this.resting < this.cap) {
        var fy = s.floorY(p.x, p.z);
        if (fy !== null && p.y >= fy) { this.land(p, false); live++; continue; }
      }
      var m = p.size * 2;
      if ((o.rise ? p.y < -m : p.y > H + m) || p.x < -m * 3 - 120 || p.x > W + m * 3 + 120) { p.dead = true; continue; }
      live++;
    }
    return live;
  };
  Tumblers.prototype.draw = function (x) {
    var s = this.s, dpr = s.dpr, sh = this.shadow, hy = s.headerY();
    for (var i = 0; i < this.p.length; i++) {
      var p = this.p[i];
      if (p.dead || p.age < 0) continue;
      var out = p.rest ? clamp(1 - (p.restT - p.life) / 1.6, 0, 1) : 1;
      if (p.rest) {
        // A soft contact shadow under a resting piece.
        var ss = p.size * 1.05 / sh.nominal;
        x.setTransform(dpr * ss, 0, 0, dpr * ss * 0.28, dpr * p.x, dpr * (p.y + p.size * 0.1));
        x.globalAlpha = (s.dark ? 0.5 : s.paper ? 0.24 : 0.16) * out * Math.min(1, p.restT / 0.35); x.drawImage(sh, -sh.dw / 2, -sh.dh / 2, sh.dw, sh.dh);
      }
      // Turning on two axes: rotation in the plane and a flip that foreshortens it.
      var c = Math.cos(p.flip), sn = Math.sin(p.flip);
      var img = c < 0 ? p.set.back : (sn > 0.35 ? p.set.lit : p.set.base);
      var sc = p.size / img.nominal, sx = sc, sy = sc * Math.max(0.1, Math.abs(c)), k = sn * 0.28;
      var cr = Math.cos(p.rot), sr = Math.sin(p.rot);
      var a = cr * sx, b = sr * sx, cc = cr * sx * k - sr * sy, dd = sr * sx * k + cr * sy;
      if (p.rest) {
        // Lying flat: its own turn in the plane of the ledge, then seen from a little above.
        var lay = Math.min(1, p.restT / 0.35), q = Math.max(0.16, Math.abs(c)), u = 1 - lay;
        a = u * a + lay * cr * sc; b = u * b + lay * sr * sc * q; cc = u * cc - lay * sr * sc; dd = u * dd + lay * cr * sc * q;
      }
      var fade = Math.min(1, p.age / 0.9) * out * (p.near && p.vis !== undefined ? p.vis : 1);
      if (this.o.rise && hy !== null && !s.box) fade *= clamp((p.y - hy - 6) / 70, 0, 1);
      if (fade <= 0.01) continue;
      if (p.set.shade) {
        var off = p.rest ? 0.35 : p.near ? 2.2 : p.far ? 0.5 : 1;
        x.setTransform(dpr * a, dpr * b, dpr * cc, dpr * dd, dpr * (p.x + 5 * off), dpr * (p.y + 9 * off));
        x.globalAlpha = (s.paper ? 0.26 : 0.16) * fade * p.alpha;
        x.drawImage(p.set.shade, -img.dw / 2, -img.dh / 2, img.dw, img.dh);
      }
      x.setTransform(dpr * a, dpr * b, dpr * cc, dpr * dd, dpr * p.x, dpr * p.y);
      x.globalAlpha = p.alpha * fade * (0.78 + 0.22 * Math.abs(c));
      x.drawImage(img, -img.dw / 2, -img.dh / 2, img.dw, img.dh);
      var fl = this.o.flash;
      if (fl && !p.far) {
        // A face turned to the light flashes; at rest, one now and then catches it.
        var gl = p.rest ? Math.pow(Math.max(0, Math.sin(s.time * 1.3 + i * 2.7)), 40) : c > 0.95 ? (c - 0.95) / 0.05 : 0;
        if (gl > 0.02) {
          var gs = p.size * (p.near ? 1.5 : 2.3) / fl.nominal;
          x.setTransform(dpr * gs, 0, 0, dpr * gs, dpr * p.x, dpr * p.y);
          x.globalCompositeOperation = s.blend; x.globalAlpha = gl * fade * (p.near ? 0.6 : 0.95);
          x.drawImage(fl, -fl.dw / 2, -fl.dh / 2, fl.dw, fl.dh);
          x.globalCompositeOperation = 'source-over';
        }
      }
      if (s.dark && !p.far) {
        // Crossing the stage light: the lit face glows.
        var L = s.lightAt(p.x, p.y) * (0.55 + 0.45 * Math.max(0, sn));
        if (L > 0.04) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = L * 0.55 * fade; x.drawImage(p.set.lit, -img.dw / 2, -img.dh / 2, img.dw, img.dh); x.globalCompositeOperation = 'source-over'; }
      }
    }
    x.globalAlpha = 1;
  };

  /* ── twinkling points: stars, sparkles, rings ──────────────────── */
  function Twinkles(s, opts) {
    this.s = s; this.o = opts; this.p = [];
    var n = Math.max(3, Math.round(opts.count * (opts.fixed ? Math.min(1.2, Math.max(0.6, s.k)) : s.k)));
    for (var i = 0; i < n; i++) this.p.push(this.spawn({}, true));
  }
  Twinkles.prototype.spawn = function (p, initial) {
    var s = this.s, o = this.o, y0 = o.y ? o.y[0] : 0, y1 = o.y ? o.y[1] : 1;
    p.dead = false;
    p.x = R(0.02, 0.98) * s.W; p.y = initial || !o.drift ? R(y0, y1) * s.H : -20;
    if (o.avoidCenter) {
      for (var t = 0; t < 6; t++) {
        if (Math.abs(p.x / s.W - 0.5) < 0.22) p.x = (p.x / s.W < 0.5 ? R(0.02, 0.28) : R(0.72, 0.98)) * s.W;
        if (s.clearAt(p.x, p.y, o.size[1] * 0.6)) break;
        p.x = R(0.02, 0.98) * s.W; p.y = R(y0, y1) * s.H;
      }
    }
    p.size = R(o.size[0], o.size[1]) * (s.box ? 0.7 : 1); p.ph = R(0, TAU); p.w = R(o.speed ? o.speed[0] : 0.4, o.speed ? o.speed[1] : 1.1);
    p.rot = R(0, TAU); p.vr = R(-0.25, 0.25) * (o.spin || 1); p.vy = o.drift ? R(o.drift[0], o.drift[1]) * (s.box ? 0.6 : 1) : 0; p.age = initial ? R(0, 4) : 0;
    p.img = pick(o.imgs); p.base = R(0.55, 1);
    return p;
  };
  Twinkles.prototype.update = function (dt) {
    var s = this.s, live = 0;
    for (var i = 0; i < this.p.length; i++) {
      var p = this.p[i]; if (p.dead) continue;
      p.ph += p.w * dt; p.rot += p.vr * dt; p.age += dt;
      if (p.vy) {
        p.y += p.vy * dt; p.x += s.wind * 0.15 * dt;
        if (p.y > s.H + 30) { if (s.emit) this.spawn(p, false); else { p.dead = true; continue; } }
        live++;
      }
    }
    return live;
  };
  Twinkles.prototype.draw = function (x) {
    var dpr = this.s.dpr, o = this.o;
    if (o.add) x.globalCompositeOperation = this.s.blend;
    for (var i = 0; i < this.p.length; i++) {
      var p = this.p[i]; if (p.dead) continue;
      var t = 0.5 + 0.5 * Math.sin(p.ph), mn = o.min === undefined ? 0.15 : o.min, a = p.base * mn + p.base * (1 - mn) * t * t * t;
      var sc = p.size / p.img.nominal * (o.pulse ? 0.75 + 0.35 * t : 1);
      var cr = Math.cos(p.rot) * sc, sr = Math.sin(p.rot) * sc;
      x.setTransform(dpr * cr, dpr * sr, -dpr * sr, dpr * cr, dpr * p.x, dpr * p.y);
      x.globalAlpha = a * Math.min(1, p.age / 1.2);
      x.drawImage(p.img, -p.img.dw / 2, -p.img.dh / 2, p.img.dw, p.img.dh);
    }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  };

  /* ── drifting light: bokeh, candle glows, embers ──────────────── */
  function Motes(s, opts) {
    this.s = s; this.o = opts; this.p = [];
    this.n = Math.max(2, Math.round(opts.count * s.k));
    for (var i = 0; i < this.n; i++) this.p.push(this.spawn({}, true));
  }
  Motes.prototype.spawn = function (p, initial) {
    var s = this.s, o = this.o;
    p.dead = false; p.size = R(o.size[0], o.size[1]) * (s.box ? 0.6 : 1);
    // edge: big pieces in front stay half out of the frame, at either side, off what people read.
    p.x = o.edge ? (Math.random() < 0.5 ? R(-0.09, 0.02) : R(0.98, 1.09)) * s.W : R(-0.05, 1.05) * s.W;
    p.vy = R(o.vy[0], o.vy[1]) * (s.box ? 0.6 : 1); p.ph = R(0, TAU); p.w = R(0.3, 0.9); p.A = R(4, o.sway || 14);
    p.y = initial ? R(-0.05, 1.05) * s.H : (p.vy < 0 ? s.H + p.size : -p.size);
    p.img = pick(o.imgs); p.base = R(o.alpha[0], o.alpha[1]); p.age = initial ? R(-1.5, 0.5) : 0;
    p.tw = o.twinkle ? R(1.5, 4) : 0; p.rot = R(0, TAU); p.vr = o.spin ? R(-o.spin, o.spin) : 0;
    return p;
  };
  Motes.prototype.update = function (dt) {
    var s = this.s, o = this.o, live = 0;
    for (var i = 0; i < this.p.length; i++) {
      var p = this.p[i]; if (p.dead) continue;
      p.age += dt; p.ph += p.w * dt; p.rot += p.vr * dt;
      var curl = o.curl ? Math.sin(p.y * 0.012 + s.time * 0.5 + p.ph) * o.curl : 0;
      p.x += (Math.sin(p.ph) * p.A * 0.4 + s.wind * (o.windK || 0.3) + curl) * dt;
      p.y += p.vy * dt;
      if (p.y < -p.size * 1.2 || p.y > s.H + p.size * 1.2 || p.x < -p.size * 2 || p.x > s.W + p.size * 2) {
        if (s.emit) this.spawn(p, false); else { p.dead = true; continue; }
      }
      live++;
    }
    return live;
  };
  Motes.prototype.draw = function (x) {
    var dpr = this.s.dpr, o = this.o;
    x.globalCompositeOperation = o.add ? this.s.blend : 'source-over';
    for (var i = 0; i < this.p.length; i++) {
      var p = this.p[i]; if (p.dead || p.age < 0) continue;
      var breath = o.breathe ? 0.65 + 0.35 * Math.sin(p.ph * 1.7) : 1;
      var tw = p.tw ? Math.pow(0.5 + 0.5 * Math.sin(this.s.time * p.tw + p.ph * 3), 2) * 0.7 + 0.3 : 1;
      var sc = p.size / p.img.nominal;
      if (p.vr) { var cr = Math.cos(p.rot) * sc, sr = Math.sin(p.rot) * sc; x.setTransform(dpr * cr, dpr * sr, -dpr * sr, dpr * cr, dpr * p.x, dpr * p.y); } else x.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * p.x, dpr * p.y);
      x.globalAlpha = p.base * breath * tw * Math.min(1, p.age / 1.5);
      x.drawImage(p.img, -p.img.dw / 2, -p.img.dh / 2, p.img.dw, p.img.dh);
    }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  };

  /* ── New Year: foil that turns and catches the light, one bloom ─ */
  // c1 foil, c2 its shadow side, c3 the light it catches, c4 bokeh.
  function Foil(s) {
    this.s = s; this.p = [];
    var dpr = s.dpr;
    this.flakes = []; this.lit = [];
    for (var k = 0; k < 6; k++) {
      this.flakes.push(sprite(foilFlake(k + 1, s.c2, s.c1, s.c3), 22, dpr));
      this.lit.push(sprite(foilFlake(k + 1, s.c2, s.c1, s.c3), 22, dpr, { tint: rgba(s.c3, 0.55) }));
    }
    // On paper the glint needs a darker gold around its bright core to read.
    this.flash = sprite(s.paper ? glint(mix(s.c1, s.c2, 0.35), s.c3) : glint(s.c4, s.hi), 40, dpr);
    this.n = Math.max(6, Math.round(68 * s.k));
    for (var i = 0; i < this.n; i++) this.p.push(this.spawn({ z: Math.random() }, true));
    this.p.sort(function (a, b) { return a.z - b.z; });
    this.bokeh = new Motes(s, { count: 12, size: [36, 120], vy: [4, 12], alpha: [0.14, 0.32], imgs: [sprite(bokeh(s.c4, 0.6), 64, dpr, { blur: 2 }), sprite(bokeh(s.c1, 0.5), 64, dpr, { blur: 3.5 })], sway: 20 });
    this.dust = new Twinkles(s, { count: 34, size: [3, 7], imgs: [sprite(softDot(s.c4, s.hi), 12, dpr)], drift: [6, 16], speed: [1.5, 4], min: 0.05 });
    if (s.paper) this.fore = new Motes(s, { count: 3, size: [110, 200], vy: [14, 30], alpha: [0.45, 0.7], imgs: [sprite(foilFlake(2, s.c2, s.c1, s.c3), 64, dpr, { blur: 8 }), sprite(foilFlake(5, s.c2, s.c1, s.c3), 64, dpr, { blur: 10 })], sway: 30, spin: 0.4 });
    if (s.dark) this.fore = new Motes(s, { count: 5, size: [120, 230], vy: [14, 30], alpha: [0.18, 0.34], imgs: [sprite(foilFlake(2, s.c2, s.c1, s.c3), 64, dpr, { blur: 10 }), sprite(bokeh(s.c4, 0.7), 64, dpr, { blur: 9 })], sway: 30, spin: 0.4 });
    // The firework: three shells on the first view (a preview always), then on a dark stage now and then one more.
    this.shells = [];
    this.spark = sprite(softDot(s.c4, s.hi), 10, dpr);
    this.halo = sprite(glow(s.c1, s.hi), 64, dpr);
    this.bloom = s.dark ? sprite(glow(s.c1, mix(s.c1, s.c3, 0.4)), 64, dpr, { blur: 8 }) : this.halo;
    // On paper each colour gets its own spark and a bloom tinted with it (white would vanish).
    this.tints = {};
    if (!s.reduce && (s.box || s.cfg.preview || !store('session', 'yf-fx-bloom-' + s.cfg.id))) {
      if (!s.box) store('session', 'yf-fx-bloom-' + s.cfg.id, '1');
      // Off to the sides of a full page, where the product usually stands in the middle.
      this.shell(s.box ? -0.2 : -0.3, s.box ? 0.5 : 0.24, 0.26, 1);
      this.shell(s.box ? -1.3 : -1.5, s.box ? 0.3 : 0.77, 0.22, 0.85);
      this.shell(s.box ? -2.3 : -2.7, s.box ? 0.7 : 0.4, 0.18, 0.75);
    }
    this.nextShell = s.box ? R(9, 14) : R(4, 5);
  }
  Foil.prototype.shell = function (t, fx, fy, power) {
    var s = this.s;
    var col = s.paper ? pick([s.c1, s.c5, mix(s.c1, s.c2, 0.3), s.c5]) : pick([s.c4, s.c1, s.c3]);
    this.shells.push({ t: t, x: (fx + R(-0.06, 0.06)) * s.W, top: Math.max((s.headerY() || 0) + 60, (fy + R(-0.04, 0.04)) * s.H), power: power, sparks: [], trail: [], col: col, tint: s.paper ? this.tinted(col) : null });
  };
  Foil.prototype.tinted = function (col) {
    var key = col.join(','), dpr = this.s.dpr;
    if (!this.tints[key]) this.tints[key] = { spark: sprite(softDot(col, mix(col, this.s.c3, 0.55)), 10, dpr), bloom: sprite(glow(col, mix(col, this.s.c3, 0.3)), 64, dpr, { blur: 8 }) };
    return this.tints[key];
  };
  Foil.prototype.spawn = function (p, initial) {
    var s = this.s;
    p.dead = false; p.k = (Math.random() * 6) | 0;
    p.size = (7 + p.z * 16) * R(0.8, 1.25) * (s.box ? 0.7 : 1);
    p.x = R(-0.05, 1.05) * s.W; p.y = initial ? R(-0.3, 1) * s.H : -20;
    p.fall = (14 + p.z * 30) * R(0.8, 1.2) * (s.box ? 0.6 : 1);
    p.rot = R(0, TAU); p.vr = R(-1.2, 1.2); p.flip = R(0, TAU); p.vf = R(1.4, 3.6) * (Math.random() < 0.5 ? -1 : 1);
    p.ph = R(0, TAU); p.A = R(6, 18); p.age = initial ? R(-1, 0) : 0;
    return p;
  };
  Foil.prototype.update = function (dt) {
    var s = this.s, live = 0;
    for (var i = 0; i < this.p.length; i++) {
      var p = this.p[i];
      if (p.dead) { if (s.emit) this.spawn(p, false); else continue; }
      p.age += dt; p.ph += dt * 1.1; p.rot += p.vr * dt; p.flip += p.vf * dt;
      p.vx = s.wind * (0.3 + 0.5 * p.z) + Math.sin(p.ph) * p.A;
      p.x += p.vx * dt; p.y += p.fall * dt;
      if (s.ptr.on) {
        var dx = p.x - s.ptr.x, dy = p.y - s.ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 12000) { var f = 1 - Math.sqrt(d2) / 110; p.x += s.ptr.vx * f * 0.6 * dt; p.vf += f * 6 * dt; }
      }
      if (p.y > s.H + 30) { p.dead = true; continue; }
      live++;
    }
    live += this.bokeh.update(dt);
    live += this.dust.update(dt);
    if (this.fore) live += this.fore.update(dt);
    if (s.emit && !s.box && !s.reduce && s.time > this.nextShell) { var side = Math.random() < 0.5; this.shell(0, side ? R(0.12, 0.32) : R(0.68, 0.88), R(0.16, 0.3), R(0.65, 0.95)); this.nextShell = s.time + R(3.5, 6.5); }
    for (var b = this.shells.length - 1; b >= 0; b--) { if (this.updateShell(this.shells[b], dt)) live++; else this.shells.splice(b, 1); }
    return live;
  };
  // One shell: rises on an eased trail, bursts into a sphere of sparks that
  // trail light, droop and glitter as they die.
  Foil.prototype.updateShell = function (b, dt) {
    var s = this.s;
    b.t += dt;
    if (b.t < 0) return true;
    if (!b.placed) {
      b.placed = true;
      // Keep the bloom off the greeting: move it to the other side if it would cover it.
      var rb = s.ribbon && !s.box ? s.ribbon.getBoundingClientRect() : null, o = s.origin();
      if (rb && rb.width && Math.abs(b.x - (rb.left + rb.right) / 2 + o.x) < rb.width / 2 + 300 && b.top < rb.bottom - o.y + 300) b.x = s.W - b.x;
    }
    if (b.t < 1) {
      var e = 1 - Math.pow(1 - b.t, 3), y = s.H * 1.02 + (b.top - s.H * 1.02) * e;
      b.trail.push({ x: b.x + Math.sin(b.t * 9) * 2, y: y }); if (b.trail.length > 22) b.trail.shift();
      return true;
    }
    if (!b.burst) {
      b.burst = true; b.trail.length = 0; b.flash = 1;
      var n = Math.round((s.box ? 56 : s.dark ? 190 : 170) * b.power), v0 = (s.box ? 95 : s.dark ? 400 : 360) * b.power;
      for (var i = 0; i < n; i++) {
        // Points on a sphere, seen from the front: an even ring of directions, a random depth.
        var a = (i / n) * TAU + R(-0.04, 0.04), outer = Math.random() < 0.7, sp = (outer ? R(0.9, 1) : R(0.4, 0.62)) * v0 * Math.sqrt(1 - Math.pow(R(-0.6, 0.6), 2));
        b.sparks.push({ x: b.x, y: b.top, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.94, life: R(1.8, 2.8), t: 0, tr: [], gl: Math.random() < 0.35 });
      }
    }
    b.flash = Math.max(0, b.flash - dt * 2.2);
    var drag = Math.exp(-(s.box ? 1.6 : s.dark ? 1.35 : 1.45) * dt), tl = s.box ? 12 : s.dark ? 22 : 18, alive = 0;
    for (var j = 0; j < b.sparks.length; j++) {
      var k = b.sparks[j]; if (k.t > k.life) continue;
      k.t += dt; k.vx *= drag; k.vy = k.vy * drag + 62 * dt;
      k.tr.push(k.x, k.y); if (k.tr.length > tl) k.tr.splice(0, 2);
      k.x += k.vx * dt; k.y += k.vy * dt; alive++;
    }
    return alive > 0;
  };
  Foil.prototype.draw = function (x) {
    var s = this.s, dpr = s.dpr;
    this.bokeh.draw(x);
    this.dust.draw(x);
    for (var q = 0; q < this.shells.length; q++) this.drawShell(x, this.shells[q]);
    for (var i = 0; i < this.p.length; i++) {
      var p = this.p[i]; if (p.dead || p.age < 0) continue;
      var L = s.dark ? s.lightAt(p.x, p.y) : 0;
      if (s.dark && p.z > 0.3) {
        // A short motion streak behind each flake, brighter in the light.
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = 'lighter';
        var gl = x.createLinearGradient(p.x - p.vx * 0.12, p.y - p.fall * 0.12, p.x, p.y);
        gl.addColorStop(0, rgba(s.c1, 0)); gl.addColorStop(1, rgba(s.c1, 0.22 + 0.5 * L));
        x.strokeStyle = gl; x.lineWidth = Math.max(0.6, p.size * 0.16); x.lineCap = 'round'; x.globalAlpha = Math.min(1, p.age / 0.8);
        x.beginPath(); x.moveTo(p.x - p.vx * 0.12, p.y - p.fall * 0.12); x.lineTo(p.x, p.y); x.stroke();
        x.globalCompositeOperation = 'source-over';
      }
      var c = Math.cos(p.flip), sn = Math.sin(p.flip), facing = c > 0.86 - L * 0.2;
      var img = facing ? this.lit[p.k] : this.flakes[p.k], sc = p.size / img.nominal;
      var sx = sc, sy = sc * Math.max(0.08, Math.abs(c)), cr = Math.cos(p.rot), sr = Math.sin(p.rot), k = sn * 0.3;
      x.setTransform(dpr * cr * sx, dpr * sr * sx, dpr * (cr * sx * k - sr * sy), dpr * (sr * sx * k + cr * sy), dpr * p.x, dpr * p.y);
      x.globalAlpha = Math.min(1, p.age / 0.8) * (0.55 + 0.45 * p.z) * (0.6 + 0.4 * Math.abs(c));
      x.drawImage(img, -img.dw / 2, -img.dh / 2, img.dw, img.dh);
      var th = 0.965 - L * 0.12;
      if (c > th) {
        // Facing the light: a brief star of it, bigger in the stage light.
        var g = (c - th) / (1 - th), gs = p.size * (2.4 + 3 * L) / this.flash.nominal;
        x.setTransform(dpr * gs, 0, 0, dpr * gs, dpr * p.x, dpr * p.y);
        x.globalCompositeOperation = this.s.blend; x.globalAlpha = g * 0.9;
        x.drawImage(this.flash, -this.flash.dw / 2, -this.flash.dh / 2, this.flash.dw, this.flash.dh);
        x.globalCompositeOperation = 'source-over';
      }
    }
    if (this.fore) this.fore.draw(x);
    x.globalAlpha = 1;
  };
  Foil.prototype.drawShell = function (x, b) {
    var s = this.s, dpr = s.dpr;
    if (b.t < 0) return;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalCompositeOperation = s.blend; x.lineCap = 'round';
    if (!b.burst) {
      for (var t = 1; t < b.trail.length; t++) {
        x.globalAlpha = (t / b.trail.length) * 0.85; x.strokeStyle = rgba(b.col, 1); x.lineWidth = 2 * (t / b.trail.length);
        x.beginPath(); x.moveTo(b.trail[t - 1].x, b.trail[t - 1].y); x.lineTo(b.trail[t].x, b.trail[t].y); x.stroke();
      }
    } else {
      if (b.flash > 0) {
        // The burst lights the air around it.
        var bl = b.tint ? b.tint.bloom : this.bloom, fs = (s.box ? 200 : s.dark ? 820 : 640) * b.power / bl.nominal;
        x.setTransform(dpr * fs, 0, 0, dpr * fs, dpr * b.x, dpr * b.top); x.globalAlpha = b.flash * (s.dark ? 0.42 : s.paper ? 0.3 : 0.25);
        x.drawImage(bl, -bl.dw / 2, -bl.dh / 2, bl.dw, bl.dh);
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      var spk = b.tint ? b.tint.spark : this.spark, hs = (s.paper ? 8 : 7) / spk.nominal;
      for (var j = 0; j < b.sparks.length; j++) {
        var k = b.sparks[j]; if (k.t > k.life) continue;
        var life = 1 - k.t / k.life, glitter = k.gl && life < 0.5 ? (Math.sin(k.t * 40 + j) > 0.2 ? 1 : 0.15) : 1;
        var col = s.paper ? mix(b.col, s.c2, Math.min(0.35, k.t / 6)) : mix(s.c3, b.col, Math.min(1, k.t / 0.9));
        if (k.tr.length >= 4) {
          // A tail of light: the last positions, fading out.
          x.globalAlpha = life * 0.55 * glitter; x.strokeStyle = rgba(col, 1); x.lineWidth = s.dark ? 1 + 1.6 * life : s.paper ? 0.9 + 1.4 * life : 1.4;
          x.beginPath(); x.moveTo(k.tr[0], k.tr[1]);
          for (var m = 2; m < k.tr.length; m += 2) x.lineTo(k.tr[m], k.tr[m + 1]);
          x.lineTo(k.x, k.y); x.stroke();
        }
        x.globalAlpha = life * glitter;
        x.setTransform(dpr * hs * (1 + life), 0, 0, dpr * hs * (1 + life), dpr * k.x, dpr * k.y);
        x.drawImage(spk, -spk.dw / 2, -spk.dh / 2, spk.dw, spk.dh);
        if (!s.box && (s.dark || b.tint) && (j & 3) === 0 && life > 0.3) {
          // Every fourth spark carries a little halo, so the bloom glows as a whole.
          var hh = b.tint ? b.tint.bloom : this.halo, gh = 26 * life / hh.nominal;
          x.setTransform(dpr * gh, 0, 0, dpr * gh, dpr * k.x, dpr * k.y); x.globalAlpha = life * (b.tint ? 0.16 : 0.22) * glitter;
          x.drawImage(hh, -hh.dw / 2, -hh.dh / 2, hh.dw, hh.dh);
        }
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  };

  /* ── Snow: three depths, pointer wind, settling on the header ─── */
  // c1 flakes, c2 the drift's shade, c3 the drift's light, c4 bokeh tint.
  function Snow(s, imgs) {
    this.s = s; var dpr = s.dpr;
    var pp = s.paper;
    this.far = sprite(pp ? paperFlake(s.c3, s.c2) : flake(s.c3, mix(s.c1, s.c2, 0.35), s.c2), 8, dpr, { blur: pp ? 0.5 : 0 });
    this.mid = sprite(pp ? paperFlake(s.c3, s.c2) : flake(s.c3, mix(s.c1, s.c2, 0.22), mix(s.c2, s.c4, 0.3)), 16, dpr, { blur: pp ? 0.2 : 0.4 });
    this.near = sprite(pp ? glassDisc(s.c3, s.c2) : bokeh(s.dark ? s.c3 : mix(s.c1, s.c2, 0.35), 0.75), 48, dpr, { blur: s.dark ? 7 : pp ? 3.5 : 3.2 });
    this.shade = pp ? sprite(glow(s.c2, s.c2), 32, dpr) : null;
    this.glow = sprite(glow(s.c1, s.c3), 32, dpr);
    this.crystal = imgs['snowflake.svg'] ? sprite(imgs['snowflake.svg'], 26, dpr) : null;
    // On paper a white crystal needs its own cool shadow to be seen.
    this.crystalShade = pp && this.crystal ? sprite(imgs['snowflake.svg'], 26, dpr, { blur: 1.4, tint: rgba(s.c2, 0.95) }) : null;
    this.layers = [
      { n: 130, size: pp ? [4, 7] : [2.4, 4.4], vy: [16, 30], a: pp ? [0.7, 1] : [0.55, 0.9], img: this.far, wk: 0.35, p: [] },
      { n: pp ? 84 : 60, size: pp ? [10, 19] : [6, 11], vy: [38, 62], a: [0.8, 1], img: this.mid, wk: 0.7, p: [], crystals: 0.14 },
      { n: s.dark ? 12 : pp ? 9 : 8, size: s.dark ? [44, 120] : pp ? [40, 96] : [26, 50], vy: [80, 130], a: s.dark ? [0.26, 0.5] : pp ? [0.55, 0.85] : [0.22, 0.42], img: this.near, wk: 1.1, p: [] }
    ];
    // Snow that has settled on the stage floor: flakes at rest, kept until there are too many.
    this.rest = []; this.restCap = Math.round(260 * Math.min(1.3, s.k + 0.2));
    var self = this;
    this.layers.forEach(function (L) {
      var n = Math.max(2, Math.round(L.n * s.k));
      for (var i = 0; i < n; i++) L.p.push(self.spawn(L, {}, true));
    });
    this.cols = []; this.colW = 5; this.drift = null; this.driftAt = -1;
    if (s.headerY() !== null) { this.prefill(0.45); }
    if (s.floor) for (var r = 0; r < this.restCap * 0.45; r++) { var f = s.floor; this.settle(f.cx + R(-0.9, 0.9) * f.rx, R(0.05, 0.85), s.dark || pp ? R(5, 11) : R(3, 7), true); }
  }
  Snow.prototype.settle = function (x, z, size, old) {
    var y = this.s.floorY(x, z); if (y === null) return false;
    var q = this.rest.length >= this.restCap ? this.rest.shift() : {};
    q.x = x; q.y = y; q.size = size * (0.55 + 0.6 * z); q.a = R(0.55, 0.95); q.t = old ? 2 : 0; q.z = z;
    this.rest.push(q);
    return true;
  };
  Snow.prototype.spawn = function (L, p, initial) {
    var s = this.s;
    p.dead = false; p.size = R(L.size[0], L.size[1]) * (s.box ? 0.7 : 1); p.vy = R(L.vy[0], L.vy[1]) * (s.box ? 0.55 : 1);
    p.x = R(-0.15, 1.15) * s.W; p.y = initial ? R(-0.1, 1) * s.H : -p.size - R(0, 40);
    p.ph = R(0, TAU); p.w = R(0.5, 1.4); p.A = R(6, 20) * (s.box ? 0.5 : 1); p.a = R(L.a[0], L.a[1]);
    p.cr = L.crystals && this.crystal && Math.random() < L.crystals; p.rot = R(0, TAU); p.vr = R(-0.6, 0.6);
    if (p.cr) p.size *= 2.4;
    p.age = initial ? 1 : 0;
    return p;
  };
  Snow.prototype.update = function (dt) {
    var s = this.s, hy = s.headerY(), live = 0, self = this;
    var settle = hy !== null && hy > 4 && hy < s.H, n = Math.ceil(s.W / this.colW) + 1;
    if (settle && this.cols.length !== n) { this.cols = []; for (var c = 0; c < n; c++) this.cols.push(0); }
    this.layers.forEach(function (L, li) {
      for (var i = 0; i < L.p.length; i++) {
        var p = L.p[i];
        if (p.dead) { if (s.emit) self.spawn(L, p, false); else continue; }
        p.age += dt; p.ph += p.w * dt; p.rot += p.vr * dt;
        var py = p.y;
        p.x += (s.wind * L.wk + Math.sin(p.ph) * p.A) * dt; p.y += p.vy * dt;
        if (settle && li > 0 && py < hy && p.y >= hy && p.x > s.hx0 && p.x < s.hx1 && Math.random() < (li === 1 ? 0.5 : 0.25)) {
          self.land(p.x, p.size * (p.cr ? 0.25 : 0.55)); p.dead = true; continue;
        }
        if (li < 2 && s.floor && !p.cr) {
          if (p.fz === undefined) p.fz = li === 0 ? R(0, 0.45) : R(0.35, 0.9);
          var fy = s.floorY(p.x, p.fz);
          if (fy !== null && py < fy && p.y >= fy && Math.random() < 0.55) { self.settle(p.x, p.fz, p.size); p.dead = true; p.fz = undefined; continue; }
        }
        if (p.y > s.H + p.size) { p.dead = true; continue; }
        if (p.x < -60) p.x += s.W + 120; else if (p.x > s.W + 60) p.x -= s.W + 120;
        live++;
      }
    });
    return live;
  };
  Snow.prototype.land = function (x, amt) {
    var c = this.cols, i = Math.round(x / this.colW), max = this.s.box ? 5 : 9;
    for (var k = -3; k <= 3; k++) {
      var j = i + k; if (j < 0 || j >= c.length) continue;
      c[j] = Math.min(max, c[j] + amt * (1 - Math.abs(k) / 4) * 0.5);
    }
    this.dirty = true;
  };
  Snow.prototype.prefill = function (k) {
    var s = this.s, n = Math.ceil(s.W / this.colW) + 1; this.cols = []; k = k || 1;
    for (var i = 0; i < n; i++) { var cx = i * this.colW; this.cols.push(cx < s.hx0 || cx > s.hx1 ? 0 : (2.5 + 2.5 * Math.abs(Math.sin(i * 0.21)) + Math.random()) * k); }
    this.dirty = true;
  };
  Snow.prototype.drawDrift = function (x, hy) {
    var c = this.cols, s = this.s, dpr = s.dpr, cw = this.colW;
    if (!c.length) return;
    if (this.dirty && (s.time - this.driftAt > 0.12 || this.driftAt < 0)) {
      // The snow slumps a little, then the drift is redrawn into its own sprite.
      for (var i = 1; i < c.length - 1; i++) c[i] = c[i] * 0.9 + (c[i - 1] + c[i + 1]) * 0.05;
      var h = 16, dc = this.drift && this.drift.width === Math.ceil(s.W * dpr) ? this.drift : canvas(s.W * dpr, h * dpr), g = dc.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, dc.width, dc.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var j0 = Math.max(0, Math.ceil(s.hx0 / cw)), j1 = Math.min(c.length - 1, Math.floor(s.hx1 / cw));
      g.beginPath(); g.moveTo(j0 * cw, h);
      for (var j = j0; j <= j1; j++) {
        var xx = j * cw, yy = h - 3 - c[j];
        if (j === j0) g.lineTo(xx, yy); else g.quadraticCurveTo(xx - cw / 2, h - 3 - (c[j - 1] + c[j]) / 2, xx, yy);
      }
      g.lineTo(j1 * cw, h); g.closePath();
      var gr = g.createLinearGradient(0, 2, 0, h); gr.addColorStop(0, rgba(s.c3, 1)); gr.addColorStop(0.55, rgba(mix(s.c3, s.c2, 0.18), 1)); gr.addColorStop(1, rgba(mix(s.c3, s.c2, 0.55), 1));
      g.shadowColor = rgba(s.c2, 0.6); g.shadowBlur = 4; g.shadowOffsetY = 1.5;
      g.fillStyle = gr; g.fill();
      g.shadowColor = 'transparent'; g.strokeStyle = rgba(s.c2, 0.45); g.lineWidth = 0.8; g.stroke();
      this.drift = dc; this.driftAt = s.time; this.dirty = false;
    }
    if (this.drift) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
      x.drawImage(this.drift, 0, Math.round((hy - 13) * dpr));
    }
  };
  Snow.prototype.drawRest = function (x) {
    var s = this.s, dpr = s.dpr, img = this.mid, g = this.glow, f = s.floor;
    if (f && s.paper) {
      // On paper: a cool shadow under a soft white bank of snow.
      var pr = Math.min(1, this.rest.length / this.restCap), sw = f.rx * 2 / this.shade.nominal;
      x.setTransform(dpr * sw, 0, 0, dpr * sw * f.ry / f.rx * 0.8, dpr * f.cx, dpr * (f.cy + f.ry * 0.42));
      x.globalAlpha = 0.1 + 0.12 * pr; x.drawImage(this.shade, -this.shade.dw / 2, -this.shade.dh / 2, this.shade.dw, this.shade.dh);
      x.setTransform(dpr * sw * 0.96, 0, 0, dpr * sw * f.ry / f.rx * 0.7, dpr * f.cx, dpr * (f.cy + f.ry * 0.3));
      x.globalAlpha = 0.45 + 0.4 * pr; x.drawImage(g, -g.dw / 2, -g.dh / 2, g.dw, g.dh);
    }
    if (f && s.dark) {
      // The settled snow as a whole: a pale frost across the floor that thickens as flakes land.
      var fr = Math.min(1, this.rest.length / this.restCap), fs = f.rx * 2.1 / g.nominal;
      x.setTransform(dpr * fs, 0, 0, dpr * fs * f.ry / f.rx, dpr * f.cx, dpr * (f.cy + f.ry * 0.25));
      x.globalAlpha = 0.16 + 0.22 * fr; x.globalCompositeOperation = 'lighter';
      x.drawImage(g, -g.dw / 2, -g.dh / 2, g.dw, g.dh); x.globalCompositeOperation = 'source-over';
    }
    for (var i = 0; i < this.rest.length; i++) {
      var q = this.rest[i]; q.t += 1 / 60;
      var sc = q.size / img.nominal, a = q.a * Math.min(1, q.t / 0.6) * (i < 12 && this.rest.length >= this.restCap ? i / 12 : 1);
      x.setTransform(dpr * sc, 0, 0, dpr * sc * 0.8, dpr * q.x, dpr * q.y); x.globalAlpha = a;
      x.drawImage(img, -img.dw / 2, -img.dh / 2, img.dw, img.dh);
      if (s.dark) {
        var L = s.lightAt(q.x, q.y);
        if (L > 0.1 && (i % 3) === 0) { var gs = q.size * 3 / g.nominal; x.setTransform(dpr * gs, 0, 0, dpr * gs * 0.6, dpr * q.x, dpr * q.y); x.globalCompositeOperation = 'lighter'; x.globalAlpha = L * 0.35 * (0.6 + 0.4 * Math.sin(s.time * 2 + i)); x.drawImage(g, -g.dw / 2, -g.dh / 2, g.dw, g.dh); x.globalCompositeOperation = 'source-over'; }
      }
    }
  };
  Snow.prototype.draw = function (x) {
    var s = this.s, dpr = s.dpr, hy = s.headerY(), self = this, g = this.glow;
    if (this.rest.length) this.drawRest(x);
    this.layers.forEach(function (L, li) {
      if (li === 2 && hy !== null && self.cols.length) self.drawDrift(x, hy);
      for (var i = 0; i < L.p.length; i++) {
        var p = L.p[i]; if (p.dead) continue;
        var img = p.cr ? self.crystal : L.img, sc = p.size / img.nominal, a = p.a * Math.min(1, p.age / 0.8);
        if (p.cr) { var cr = Math.cos(p.rot) * sc, sr = Math.sin(p.rot) * sc; x.setTransform(dpr * cr, dpr * sr, -dpr * sr, dpr * cr, dpr * p.x, dpr * p.y); } else x.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * p.x, dpr * p.y);
        if (p.cr && self.crystalShade) {
          var cs = self.crystalShade; x.globalAlpha = a * 0.6;
          x.drawImage(cs, -cs.dw / 2 + 1.5 / sc, -cs.dh / 2 + 2.5 / sc, cs.dw, cs.dh);
        }
        x.globalAlpha = a;
        if (li === 2 && s.dark) x.globalCompositeOperation = 'lighter';
        x.drawImage(img, -img.dw / 2, -img.dh / 2, img.dw, img.dh);
        x.globalCompositeOperation = 'source-over';
        if (s.dark && li < 2) {
          // Snow catching the stage light blooms.
          var Lt = s.lightAt(p.x, p.y);
          if (Lt > 0.06) { var gs = p.size * (li ? 3.2 : 4.5) / g.nominal; x.setTransform(dpr * gs, 0, 0, dpr * gs, dpr * p.x, dpr * p.y); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Lt * a * 0.7; x.drawImage(g, -g.dw / 2, -g.dh / 2, g.dw, g.dh); x.globalCompositeOperation = 'source-over'; }
        }
      }
    });
    x.globalAlpha = 1;
  };

  /* ── Eid al-Adha: geometry drawn in lines of light ────────────── */
  // Hexagons, triangles, circles and rhombi trace themselves, a glint runs
  // along their edges, then they fade. c1 and c2 the two lights, c3 the glint, c4 the chips.
  function Lines(s) {
    this.s = s; var dpr = s.dpr;
    this.spark = sprite(glint(s.c2, s.hi), 28, dpr);
    this.shapes = [];
    var n = Math.max(3, Math.round(9 * Math.min(1.4, s.k)));
    for (var i = 0; i < n; i++) this.shapes.push(this.spawnShape({}, R(-3, 0)));
    this.chips = new Twinkles(s, { count: 14, size: [6, 13], imgs: [sprite(chip(s.c4, s.c1), 20, dpr), sprite(chip(s.c2, s.c1), 20, dpr), sprite(chip(s.c4, s.c1), 20, dpr, { blur: 1.6 })], drift: [10, 22], speed: [0.5, 1.2], min: 0.55, spin: 3 });
    this.dust = new Twinkles(s, { count: 30, size: [3, 6], imgs: [sprite(softDot(s.c2, s.hi), 10, dpr)], drift: [5, 12], speed: [1.2, 3], min: 0.05 });
  }
  Lines.prototype.spawnShape = function (st, delay) {
    var s = this.s, side = Math.random() < 0.5, kinds = [3, 4, 6, 0];
    st.dead = false;
    var hy = s.headerY(), top = Math.min(0.5, Math.max(0.06, ((hy || 0) + 50) / s.H));
    st.r = (s.paper ? R(24, 54) : R(18, 44)) * (s.box ? 0.55 : 1);
    st.hidden = true;
    for (var tries = 0; tries < 14 && st.hidden; tries++) {
      if (tries === 8) st.r *= 0.65;
      st.x = (tries < 6 ? (side ? R(0.03, 0.3) : R(0.7, 0.97)) : R(0.03, 0.97)) * s.W; st.y = R(top, 0.92) * s.H;
      st.hidden = !(s.clearAt(st.x, st.y, st.r * 1.2) && s.clearAt(st.x, st.y, st.r * 0.7) && s.clearAt(st.x - st.r * 1.2, st.y, 4) && s.clearAt(st.x + st.r * 1.2, st.y, 4));
      side = !side;
    }
    st.rot = R(0, TAU); st.t = delay || 0; st.draw = R(1.4, 2); st.hold = R(2.2, 3.6); st.out = 1.2;
    st.n = pick(kinds); st.col = Math.random() < 0.55 ? this.s.c2 : this.s.c1;
    st.pts = [];
    if (st.n) for (var k = 0; k < st.n; k++) { var a = k * TAU / st.n; st.pts.push([Math.cos(a) * st.r, Math.sin(a) * st.r]); }
    return st;
  };
  Lines.prototype.update = function (dt) {
    var s = this.s, live = 0;
    for (var i = 0; i < this.shapes.length; i++) {
      var st = this.shapes[i]; if (st.dead) continue;
      st.t += dt;
      if (st.t > st.draw + st.hold + st.out) { if (s.emit) this.spawnShape(st, R(-1.5, 0)); else { st.dead = true; continue; } }
      live++;
    }
    return live + this.chips.update(dt) + this.dust.update(dt);
  };
  Lines.prototype.draw = function (x) {
    var s = this.s, dpr = s.dpr;
    this.dust.draw(x); this.chips.draw(x);
    x.lineJoin = 'round'; x.lineCap = 'round';
    for (var i = 0; i < this.shapes.length; i++) {
      var st = this.shapes[i]; if (st.dead || st.hidden || st.t < 0) continue;
      var drawn = Math.min(1, st.t / st.draw), e = 1 - Math.pow(1 - drawn, 3), fade = st.t > st.draw + st.hold ? 1 - (st.t - st.draw - st.hold) / st.out : 1;
      x.setTransform(dpr, 0, 0, dpr, dpr * st.x, dpr * st.y);
      x.rotate(st.rot + st.t * 0.06);
      x.beginPath();
      var per;
      if (st.n) {
        x.moveTo(st.pts[0][0], st.pts[0][1]);
        for (var k = 1; k < st.n; k++) x.lineTo(st.pts[k][0], st.pts[k][1]);
        x.closePath(); per = st.n * 2 * st.r * Math.sin(Math.PI / st.n);
      } else { x.arc(0, 0, st.r, 0, TAU); per = TAU * st.r; }
      x.setLineDash([per * e, per + 1]);
      x.globalAlpha = (s.paper ? 0.2 : 0.16) * fade; x.strokeStyle = rgba(st.col, 1); x.lineWidth = s.paper ? 7 : 6; x.stroke();
      x.globalAlpha = fade; x.lineWidth = s.paper ? 2.2 : 1.4; x.stroke();
      x.setLineDash([]);
      // An echo of the outline, a little larger and turned, drawn a beat later.
      var echo = Math.max(0, Math.min(1, (st.t - 0.35) / st.draw));
      if (echo > 0) {
        x.save(); x.rotate(Math.PI / (st.n || 8)); x.scale(1.22, 1.22);
        x.setLineDash([per * echo, per + 1]); x.globalAlpha = (s.paper ? 0.6 : 0.45) * fade; x.lineWidth = s.paper ? 1.2 : 0.8; x.stroke();
        x.setLineDash([]); x.restore();
      }
      // A small inner echo, offset in time.
      var inner = Math.max(0, Math.min(1, (st.t - 0.5) / st.draw));
      if (inner > 0) { x.beginPath(); x.arc(0, 0, st.r * 0.22, 0, TAU * inner); x.globalAlpha = 0.7 * fade; x.strokeStyle = rgba(st.col === s.c1 ? s.c2 : s.c1, 1); x.lineWidth = 1; x.stroke(); }
      if (drawn >= 1 && st.n) {
        var tt = (st.t - st.draw) * 0.8, v = Math.floor(tt) % st.n, f = tt - Math.floor(tt), q = st.pts[v], q2 = st.pts[(v + 1) % st.n];
        var gx = q[0] + (q2[0] - q[0]) * f, gy = q[1] + (q2[1] - q[1]) * f, gs = st.r * 1.1 / this.spark.nominal;
        x.transform(gs, 0, 0, gs, gx, gy); x.globalAlpha = fade * (0.55 + 0.45 * Math.sin(f * Math.PI));
        x.drawImage(this.spark, -this.spark.dw / 2, -this.spark.dh / 2, this.spark.dw, this.spark.dh);
      }
      x.globalCompositeOperation = 'source-over';
    }
    x.globalAlpha = 1;
  };

  /* ── light cast by the hanging forms ─────────────────────────── */
  // Each light form blooms, throws a soft cone of light downwards and a pool
  // of it on the floor (dark stage); on paper only a quiet halo.
  function Pools(s) {
    this.s = s; var dpr = s.dpr;
    this.halo = sprite(s.paper ? glow(s.c1, s.c4) : glow(s.c1, s.hi), 64, dpr);
    this.pool = sprite(function (x, wd) { var r = wd / 2, g = x.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, rgba(s.c1, 0.9)); g.addColorStop(0.4, rgba(s.c1, 0.35)); g.addColorStop(1, rgba(s.c1, 0)); x.fillStyle = g; x.fillRect(0, 0, wd, wd); }, 64, dpr);
  }
  Pools.prototype.update = function () { return 0; };
  Pools.prototype.draw = function (x) {
    var s = this.s, P = s.pendulums, dpr = s.dpr; if (!P) return;
    var dark = s.dark, f = s.floor;
    x.globalCompositeOperation = s.blend;
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; if (p.off || p.bx === undefined || p.drop > 0.6) continue;
      var on = (1 - p.drop) * (0.85 + 0.15 * Math.sin(s.time * 2.3 + p.ph * 3)), sc = p.scale;
      var hs = (dark ? 190 : s.paper ? 140 : 120) * sc / this.halo.nominal;
      x.setTransform(dpr * hs, 0, 0, dpr * hs, dpr * p.bx, dpr * p.by); x.globalAlpha = on * (dark ? 0.5 : s.paper ? 0.3 : 0.16);
      x.drawImage(this.halo, -this.halo.dw / 2, -this.halo.dh / 2, this.halo.dw, this.halo.dh);
      if (!dark && !s.paper) continue;
      var gy = f && Math.abs(p.bx - f.cx) < f.rx * 1.4 ? f.cy + f.ry * 0.4 : Math.min(s.H - 30, p.by + 260 + p.len);
      var top = p.by + 36 * sc, w0 = 10 * sc, w1 = 120 * sc;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var gr = x.createLinearGradient(0, top, 0, gy);
      gr.addColorStop(0, rgba(s.c1, (dark ? 0.16 : 0.14) * on)); gr.addColorStop(1, rgba(s.c1, 0));
      x.globalAlpha = 1; x.fillStyle = gr; x.beginPath();
      x.moveTo(p.bx - w0, top); x.lineTo(p.bx + w0, top); x.lineTo(p.bx + w1, gy); x.lineTo(p.bx - w1, gy); x.closePath(); x.fill();
      var ps = 220 * sc / this.pool.nominal;
      x.setTransform(dpr * ps, 0, 0, dpr * ps * 0.2, dpr * p.bx, dpr * gy); x.globalAlpha = on * (dark ? 0.32 : 0.4);
      x.drawImage(this.pool, -this.pool.dw / 2, -this.pool.dh / 2, this.pool.dw, this.pool.dh);
    }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  };

  /* ── Eid: constellations that draw themselves, then sparkle ────── */
  // A few points joined by lines of light, traced one after the other; each
  // point then flares; the figure fades and another begins elsewhere.
  function Constellations(s, count) {
    this.s = s; var dpr = s.dpr;
    this.flare = sprite(s.paper ? glint(mix(s.c1, s.c2, 0.3), s.c3) : glint(s.c1, s.hi), 32, dpr);
    this.dot = sprite(softDot(s.paper ? mix(s.c1, s.c2, 0.3) : s.c1, s.hi), 12, dpr);
    this.list = [];
    var n = Math.max(2, Math.round((count || 4) * Math.min(1.3, s.k + 0.2)));
    for (var i = 0; i < n; i++) this.list.push(this.spawn({}, -i * 1.1));
  }
  Constellations.prototype.spawn = function (c, delay) {
    var s = this.s, hy = s.headerY() || 0, k = s.box ? 0.5 : 1, side = Math.random() < 0.5;
    var cx, cy, r = R(70, 140) * k, pts, m = 4 + ((Math.random() * 4) | 0), clear = false;
    // Every point, and the middle of every line, must stay off words and controls.
    for (var t = 0; t < 12 && !clear; t++) {
      cx = (side ? R(0.06, 0.3) : R(0.7, 0.94)) * s.W; cy = R(hy + r + 20, Math.max(hy + r + 30, s.H * 0.62));
      pts = []; var a0 = R(0, TAU);
      for (var i = 0; i < m; i++) { var a = a0 + i * TAU / m + R(-0.35, 0.35), rr = r * R(0.45, 1); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8]); }
      if (Math.random() < 0.5) pts.push([cx + R(-0.15, 0.15) * r, cy + R(-0.15, 0.15) * r]);
      clear = true;
      for (var q = 0; q < pts.length && clear; q++) {
        if (!s.clearAt(pts[q][0], pts[q][1], 8)) clear = false;
        else if (q && !s.clearAt((pts[q][0] + pts[q - 1][0]) / 2, (pts[q][1] + pts[q - 1][1]) / 2, 6)) clear = false;
      }
      side = !side;
    }
    c.hidden = !clear;
    var segs = [], tot = 0;
    for (var j = 1; j < pts.length; j++) { var l = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); segs.push(l); tot += l; }
    c.pts = pts; c.segs = segs; c.len = tot; c.t = delay || 0; c.draw = R(1.6, 2.4); c.hold = R(2.6, 3.8); c.out = 1.4; c.dead = false; c.col = s.paper ? (Math.random() < 0.6 ? mix(s.c1, s.c2, 0.25) : s.c2) : Math.random() < 0.6 ? s.c1 : s.c4;
    return c;
  };
  Constellations.prototype.update = function (dt) {
    var live = 0;
    for (var i = 0; i < this.list.length; i++) {
      var c = this.list[i]; if (c.dead) continue;
      c.t += dt;
      if (c.t > c.draw + c.hold + c.out) { if (this.s.emit) this.spawn(c, R(-1.2, 0)); else { c.dead = true; continue; } }
      live++;
    }
    return live;
  };
  Constellations.prototype.draw = function (x) {
    var s = this.s, dpr = s.dpr;
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (var i = 0; i < this.list.length; i++) {
      var c = this.list[i]; if (c.dead || c.hidden || c.t < 0) continue;
      var e = Math.min(1, c.t / c.draw), want = (1 - Math.pow(1 - e, 2)) * c.len, fade = c.t > c.draw + c.hold ? Math.max(0, 1 - (c.t - c.draw - c.hold) / c.out) : 1;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = s.blend;
      // The line so far, as a wide soft pass and a fine bright one.
      for (var pass = 0; pass < 2; pass++) {
        x.beginPath(); x.moveTo(c.pts[0][0], c.pts[0][1]);
        var left = want, tipX = c.pts[0][0], tipY = c.pts[0][1];
        for (var j = 1; j < c.pts.length && left > 0; j++) {
          var f = Math.min(1, left / c.segs[j - 1]);
          tipX = c.pts[j - 1][0] + (c.pts[j][0] - c.pts[j - 1][0]) * f; tipY = c.pts[j - 1][1] + (c.pts[j][1] - c.pts[j - 1][1]) * f;
          x.lineTo(tipX, tipY); left -= c.segs[j - 1];
        }
        x.strokeStyle = rgba(c.col, 1); x.lineWidth = pass ? (s.paper ? 1.6 : 1.1) : (s.paper ? 7 : 5); x.globalAlpha = fade * (pass ? 0.9 : (s.dark ? 0.18 : s.paper ? 0.16 : 0.1)); x.stroke();
      }
      // The travelling point of light while it draws.
      if (e < 1) { var ds = 14 / this.dot.nominal; x.setTransform(dpr * ds, 0, 0, dpr * ds, dpr * tipX, dpr * tipY); x.globalAlpha = 1; x.drawImage(this.dot, -this.dot.dw / 2, -this.dot.dh / 2, this.dot.dw, this.dot.dh); }
      // Each point reached: a dot, then a flare that pulses.
      var acc = 0;
      for (var k = 0; k < c.pts.length; k++) {
        if (k > 0) acc += c.segs[k - 1];
        if (acc > want + 0.5) break;
        var age = c.t - (acc / c.len) * c.draw, pulse = Math.pow(0.5 + 0.5 * Math.sin(age * 3.2 + k * 1.7), 3);
        var fs = (s.box ? 14 : 26) * (0.6 + 0.8 * pulse) * Math.min(1, age * 3) / this.flare.nominal;
        x.setTransform(dpr * fs, 0, 0, dpr * fs, dpr * c.pts[k][0], dpr * c.pts[k][1]); x.globalAlpha = fade * (0.5 + 0.5 * pulse);
        x.drawImage(this.flare, -this.flare.dw / 2, -this.flare.dh / 2, this.flare.dw, this.flare.dh);
      }
      x.globalCompositeOperation = 'source-over';
    }
    x.globalAlpha = 1;
  };

  /* ── national days: a silk ribbon along the header ─────────────── */
  // A band of silk on the header's lower edge that ripples and turns in the
  // light, opening from the middle; it passes behind the mark in the header.
  // c1 the silk, c2 its shadow side, c3 the sheen.
  function Silk(s, o) {
    this.s = s; this.o = o || {}; this.t = R(0, 20); this.open = s.reduce ? 1 : 0;
    this.front = s.c1; this.back = mix(s.c1, [0, 0, 0], 0.22); this.deep = mix(s.c1, [0, 0, 0], 0.42);
  }
  Silk.prototype.update = function (dt) { this.t += dt; if (this.open < 1) this.open = Math.min(1, this.open + dt / 2); return this.s.emit || this.open < 1 ? 1 : 0; };
  Silk.prototype.draw = function (x) {
    var s = this.s, o = this.o, hy = s.headerY();
    if (hy === null || hy < -24 || hy > s.H + 24) return;
    var dpr = s.dpr, box = s.box, cx = (s.hx0 + s.hx1) / 2, e = 1 - Math.pow(1 - this.open, 3), half = (s.hx1 - s.hx0) / 2 * e + 1;
    var wd = (o.width || 9) * (box ? 0.55 : s.W < 600 ? 0.75 : 1), A = (o.amp || 3) * (box ? 0.5 : 1), step = box ? 3 : 5, t = this.t, gap = s.crestGap;
    var pts = [], X, i;
    for (X = cx - half; X <= cx + half + step; X += step) {
      var y = hy + (o.off || 2) + A * Math.sin(X * 0.011 - t * 1.5) + A * 0.5 * Math.sin(X * 0.029 + t * 1.05);
      var th = 1.2 * Math.sin(X * 0.0062 - t * 0.85) + 0.4 * Math.sin(X * 0.018 + t * 1.6), c = Math.cos(th);
      var hw = wd / 2 * (0.16 + 0.84 * Math.abs(c));
      pts.push({ x: X, y: y, t: y - hw, b: y + hw, c: c, th: th });
    }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = 'source-over';
    if (!s.dark) {
      // Its shadow on the page: one soft shape on each side of the mark.
      var runs = [[]];
      for (i = 0; i < pts.length; i++) { if (gap && pts[i].x > gap[0] && pts[i].x < gap[1]) { if (runs[runs.length - 1].length) runs.push([]); continue; } runs[runs.length - 1].push(pts[i]); }
      x.save(); x.shadowColor = rgba(this.deep, 0.45); x.shadowBlur = 7 * dpr; x.shadowOffsetY = 3 * dpr; x.fillStyle = rgba(this.deep, 1); x.globalAlpha = 0.5;
      runs.forEach(function (r) {
        if (r.length < 2) return;
        x.beginPath(); x.moveTo(r[0].x, r[0].t);
        for (var j = 1; j < r.length; j++) x.lineTo(r[j].x, r[j].t);
        for (j = r.length - 1; j >= 0; j--) x.lineTo(r[j].x, r[j].b);
        x.closePath(); x.fill();
      });
      x.restore();
    }
    x.globalAlpha = 1;
    for (i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      if (gap && b.x > gap[0] && a.x < gap[1]) continue;
      var lit = Math.pow(Math.max(0, Math.cos(b.th - 0.65)), 7), shade = 1 - Math.abs(b.c);
      var col = mix(mix(b.c >= 0 ? this.front : this.back, this.deep, shade * 0.55), s.c3, lit * 0.5);
      x.fillStyle = rgba(col, 1); x.beginPath();
      x.moveTo(a.x - 0.4, a.t); x.lineTo(b.x + 0.4, b.t); x.lineTo(b.x + 0.4, b.b); x.lineTo(a.x - 0.4, a.b); x.closePath(); x.fill();
    }
    // A fine bright edge where the silk faces the light.
    x.lineWidth = 0.8; x.lineCap = 'round';
    for (i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i];
      if (gap && p1.x > gap[0] && p0.x < gap[1]) continue;
      var sh = Math.pow(Math.max(0, Math.cos(p1.th - 0.65)), 4);
      if (sh < 0.08) continue;
      x.strokeStyle = rgba(s.c3, 0.75 * sh); x.beginPath(); x.moveTo(p0.x, p0.t + 0.6); x.lineTo(p1.x, p1.t + 0.6); x.stroke();
    }
  };

  /* ── Islamic New Year: shooting stars ──────────────────────────── */
  // Now and then a star crosses the sky on a long tail of light and leaves a
  // little dust that sparkles and falls. c1 the light, c2 its deep tone on paper.
  function Meteors(s, o) {
    this.s = s; this.o = o || {}; var dpr = s.dpr;
    this.head = sprite(s.paper ? glint(mix(s.c1, s.c2, 0.35), s.c3) : glint(s.c1, s.hi), 44, dpr);
    this.dot = sprite(softDot(s.paper ? mix(s.c1, s.c2, 0.4) : s.c1, s.paper ? s.c1 : s.hi), 10, dpr);
    this.tail = s.paper ? mix(s.c1, s.c2, 0.3) : s.c1;
    this.list = []; this.dust = [];
    this.next = 0.25;
    if (!s.reduce) { this.spawn(0.05); this.spawn(-0.7); this.next = 1.4; }
  }
  Meteors.prototype.spawn = function (t0) {
    var s = this.s, box = s.box, dir = s.windDir, hy = Math.max(0, s.headerY() || 0);
    var ang, sp, life, x0, y0, ok = false;
    for (var k = 0; k < 22 && !ok; k++) {
      ang = R(0.3, 0.55); sp = R(620, 940) * (box ? 0.45 : s.W < 600 ? 0.7 : 1); life = R(0.6, 0.95);
      x0 = (dir > 0 ? R(-0.05, 0.75) : R(0.25, 1.05)) * s.W; y0 = R(hy + 16, Math.max(hy + 40, s.H * 0.55));
      // The whole path crosses nothing if it can; else no words (a streak over a
      // headline would only distract; over a photograph it is a passing light).
      ok = true;
      for (var q = 0; q <= 6 && ok && !box; q++) { var f = q / 6 * life; ok = s.clearAt(x0 + dir * Math.cos(ang) * sp * f, y0 + Math.sin(ang) * sp * f, 10, k >= 11); }
    }
    if (!ok) return false;
    this.list.push({ x: x0, y: y0, vx: dir * Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t: t0 || 0, life: life, len: R(150, 280) * (box ? 0.4 : s.W < 600 ? 0.65 : 1), drop: 0 });
    return true;
  };
  Meteors.prototype.update = function (dt) {
    var s = this.s, live = 0, i;
    if (s.emit && s.time > this.next) this.next = s.time + (this.spawn(0) ? R(this.o.every ? this.o.every[0] : 1.1, this.o.every ? this.o.every[1] : 2.4) : 0.3);
    for (i = this.list.length - 1; i >= 0; i--) {
      var m = this.list[i]; m.t += dt;
      if (m.t < 0) { live++; continue; }
      if (m.t > m.life) { this.list.splice(i, 1); continue; }
      m.x += m.vx * dt; m.y += m.vy * dt; m.drop += dt;
      if (m.drop > 0.03) { m.drop = 0; if (this.dust.length < 180) this.dust.push({ x: m.x - m.vx * 0.02 + R(-3, 3), y: m.y - m.vy * 0.02 + R(-3, 3), t: 0, life: R(0.8, 1.8), size: R(2.6, 5.4) * (s.box ? 0.7 : 1), vy: R(4, 14), ph: R(0, TAU) }); }
      live++;
    }
    for (i = this.dust.length - 1; i >= 0; i--) {
      var q = this.dust[i]; q.t += dt; q.y += q.vy * dt;
      if (q.t > q.life) { this.dust.splice(i, 1); continue; }
      live++;
    }
    return live + (s.emit ? 1 : 0);
  };
  Meteors.prototype.draw = function (x) {
    var s = this.s, dpr = s.dpr, i;
    x.globalCompositeOperation = s.blend; x.lineCap = 'round';
    var dt = this.dot, hd = this.head;
    for (i = 0; i < this.dust.length; i++) {
      var q = this.dust[i], l = 1 - q.t / q.life, tw = 0.55 + 0.45 * Math.sin(q.t * 18 + q.ph), ds = q.size * (0.6 + 0.4 * l) / dt.nominal;
      x.setTransform(dpr * ds, 0, 0, dpr * ds, dpr * q.x, dpr * q.y); x.globalAlpha = l * tw * 0.9;
      x.drawImage(dt, -dt.dw / 2, -dt.dh / 2, dt.dw, dt.dh);
    }
    for (i = 0; i < this.list.length; i++) {
      var m = this.list[i]; if (m.t < 0) continue;
      var f = Math.min(1, m.t / 0.12) * (m.t > m.life - 0.3 ? Math.max(0, (m.life - m.t) / 0.3) : 1);
      var v = Math.hypot(m.vx, m.vy), L = Math.min(m.len, v * m.t), ux = m.vx / v, uy = m.vy / v, tx = m.x - ux * L, ty = m.y - uy * L;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = x.createLinearGradient(tx, ty, m.x, m.y);
      g.addColorStop(0, rgba(this.tail, 0)); g.addColorStop(0.7, rgba(this.tail, 0.5 * f)); g.addColorStop(1, rgba(s.paper ? this.tail : s.c3, 0.95 * f));
      x.globalAlpha = 1; x.strokeStyle = g;
      x.lineWidth = s.box ? 1.2 : 2.6; x.beginPath(); x.moveTo(tx, ty); x.lineTo(m.x, m.y); x.stroke();
      x.globalAlpha = 0.24; x.lineWidth = s.box ? 3 : 8; x.beginPath(); x.moveTo(tx + ux * L * 0.5, ty + uy * L * 0.5); x.lineTo(m.x, m.y); x.stroke();
      var hs = (s.box ? 18 : 34) / hd.nominal;
      x.setTransform(dpr * hs, 0, 0, dpr * hs, dpr * m.x, dpr * m.y); x.globalAlpha = f;
      x.drawImage(hd, -hd.dw / 2, -hd.dh / 2, hd.dw, hd.dh);
    }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  };

  /* ── Mawlid: blossoms of light ─────────────────────────────────── */
  // Blossoms open petal by petal where the page is free (never over words),
  // turn and drift up a little, glowing softly, then close and fade while
  // another opens elsewhere. c1 the green of their halo, c2 the gold heart, c3 the petals' light.
  function Blooms(s, o) {
    this.s = s; this.o = o || {}; var dpr = s.dpr;
    // Gold blossoms and green ones, lit from the heart out to a cream tip.
    this.petals = [
      sprite(bloomPetal(mix(s.c2, s.c3, 0.3), s.c3, mix(s.c2, s.c3, 0.2)), 40, dpr),
      sprite(bloomPetal(mix(s.c1, s.c3, 0.5), s.c3, mix(s.c1, s.c3, 0.35)), 40, dpr)
    ];
    this.heart = sprite(softDot(s.c2, mix(s.c2, s.c3, 0.55)), 16, dpr);
    this.halo = sprite(glow(s.paper ? mix(s.c2, s.c3, 0.4) : s.c1, s.c3), 64, dpr);
    this.ring = sprite(ring(s.paper ? mix(s.c2, s.c3, 0.15) : s.c3), 64, dpr);
    this.shade = s.paper ? sprite(softDot(s.c1, mix(s.c1, [0, 0, 0], 0.35)), 32, dpr, { blur: 3 }) : null;
    this.list = [];
    var n = Math.max(3, Math.round((this.o.count || 9) * s.k));
    for (var i = 0; i < n; i++) this.list.push(this.spawn({}, true));
  }
  // A free place in the first screen, away from words and from the other blossoms.
  Blooms.prototype.spawn = function (b, initial) {
    var s = this.s, o = this.o, box = s.box, hy = Math.max(0, s.headerY() || 0), ok = false;
    b.size = R(o.size ? o.size[0] : 24, o.size ? o.size[1] : 40) * (box ? 0.6 : 1);
    for (var k = 0; k < 40 && !ok; k++) {
      if (k === 14 || k === 28) b.size *= 0.78;
      b.x = R(0.03, 0.97) * s.W; b.y = R(hy + b.size + 8, s.H * 0.94);
      ok = box || s.clearAt(b.x, b.y, b.size * 0.85);
      for (var j = 0; j < this.list.length && ok; j++) { var q = this.list[j]; if (q !== b && !q.dead && !q.retry && Math.hypot(q.x - b.x, q.y - b.y) < (q.size + b.size) * 1.15) ok = false; }
    }
    b.retry = !ok; b.vis = 1; b.cover = false; b.chk = R(0, 0.3);
    b.vy = -R(3, 8) * (box ? 0.6 : 1); b.n = Math.random() < 0.7 ? 5 : 6; b.rot = R(0, TAU); b.vr = R(-0.25, 0.25);
    b.open = R(1.4, 2.4); b.life = R(7, 11); b.ph = R(0, TAU); b.img = this.petals[Math.random() < 0.65 ? 0 : 1];
    // Nowhere free just now: look again a little later.
    b.t = !ok ? -R(2, 4) : initial ? R(-2.5, b.life * 0.55) : R(-1.2, -0.2);
    b.dead = false;
    return b;
  };
  Blooms.prototype.update = function (dt) {
    var s = this.s, live = 0;
    for (var i = 0; i < this.list.length; i++) {
      var b = this.list[i]; if (b.dead) continue;
      b.t += dt; if (b.t < 0) { live++; continue; }
      if (b.retry) { if (s.emit) this.spawn(b, false); else b.dead = true; live++; continue; }
      b.y += b.vy * dt; b.x += (Math.sin(b.ph + b.t * 0.6) * 5 + s.wind * 0.08) * dt; b.rot += b.vr * dt;
      // Words met on the way (the page scrolled, a line grew): it fades to let them read.
      b.chk -= dt; if (b.chk <= 0 && !s.box) { b.chk = 0.3; b.cover = !s.clearAt(b.x, b.y, b.size * 0.5); }
      b.vis += ((b.cover ? 0 : 1) - b.vis) * Math.min(1, dt * 4);
      if (b.t > b.life) { if (s.emit) this.spawn(b, false); else { b.dead = true; continue; } }
      live++;
    }
    return live;
  };
  Blooms.prototype.draw = function (x) {
    var s = this.s, dpr = s.dpr;
    for (var i = 0; i < this.list.length; i++) {
      var b = this.list[i]; if (b.dead || b.t < 0 || b.retry) continue;
      // Opens with a little overshoot, like a bud letting go; closes a little as it fades.
      var u = Math.min(1, b.t / b.open), cl = clamp((b.life - b.t) / 1.8, 0, 1), open = clamp(1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.12, 0, 1.12) * (0.4 + 0.6 * cl);
      var hy = s.headerY(), fade = b.vis * Math.min(1, b.t / 0.9) * cl, breath = 1 + 0.04 * Math.sin(b.t * 1.8 + b.ph);
      // They fade before they reach the header, off its words.
      if (hy !== null && !s.box) fade *= clamp((b.y - hy - 24) / 90, 0, 1);
      if (fade <= 0.01) continue;
      var hs = b.size * 2.6 / this.halo.nominal;
      x.setTransform(dpr * hs, 0, 0, dpr * hs, dpr * b.x, dpr * b.y); x.globalCompositeOperation = s.blend;
      x.globalAlpha = fade * (s.dark ? 0.4 : 0.42) * open; x.drawImage(this.halo, -this.halo.dw / 2, -this.halo.dh / 2, this.halo.dw, this.halo.dh);
      if (b.t < 1.3) {
        // As it opens, a ring of light spreads from it and fades.
        var u1 = b.t / 1.3, rg = this.ring, rs = b.size * (0.8 + 1.6 * u1) / rg.nominal;
        x.setTransform(dpr * rs, 0, 0, dpr * rs, dpr * b.x, dpr * b.y); x.globalAlpha = (1 - u1) * (1 - u1) * 0.6 * b.vis;
        x.drawImage(rg, -rg.dw / 2, -rg.dh / 2, rg.dw, rg.dh);
      }
      x.globalCompositeOperation = 'source-over';
      if (this.shade) {
        var ss = b.size * 1.5 / this.shade.nominal;
        x.setTransform(dpr * ss, 0, 0, dpr * ss * 0.9, dpr * (b.x + 4), dpr * (b.y + 7)); x.globalAlpha = fade * 0.16 * open;
        x.drawImage(this.shade, -this.shade.dw / 2, -this.shade.dh / 2, this.shade.dw, this.shade.dh);
      }
      var img = b.img, ps = b.size * (0.42 + 0.58 * open) * breath / img.nominal;
      for (var k = 0; k < b.n; k++) {
        var a = b.rot + k * (TAU / b.n) * (0.25 + 0.75 * open), ca = Math.cos(a) * ps, sa = Math.sin(a) * ps;
        x.setTransform(dpr * ca, dpr * sa, -dpr * sa, dpr * ca, dpr * b.x, dpr * b.y);
        x.globalAlpha = fade * (0.82 + 0.18 * open);
        x.drawImage(img, -img.dw / 2, -img.dh + 1, img.dw, img.dh);
      }
      var cs = b.size * 0.3 / this.heart.nominal, hr = this.heart;
      x.setTransform(dpr * cs, 0, 0, dpr * cs, dpr * b.x, dpr * b.y); x.globalAlpha = fade;
      x.drawImage(hr, -hr.dw / 2, -hr.dh / 2, hr.dw, hr.dh);
      // Stamens: a ring of gold points that opens with the flower.
      var ts = b.size * 0.11 / hr.nominal, tr = b.size * 0.17 * open;
      for (var m = 0; m < 6; m++) {
        var ta = b.rot * 1.3 + m * TAU / 6;
        x.setTransform(dpr * ts, 0, 0, dpr * ts, dpr * (b.x + Math.cos(ta) * tr), dpr * (b.y + Math.sin(ta) * tr)); x.globalAlpha = fade * open;
        x.drawImage(hr, -hr.dw / 2, -hr.dh / 2, hr.dw, hr.dh);
      }
    }
    x.globalAlpha = 1;
  };

  /* ── a composite of systems ───────────────────────────────────── */
  function Group(list) { this.list = list.filter(Boolean); }
  Group.prototype.update = function (dt) { var n = 0; for (var i = 0; i < this.list.length; i++) n += this.list[i].update(dt) || 0; return n; };
  Group.prototype.draw = function (x) { for (var i = 0; i < this.list.length; i++) this.list[i].draw(x); };
  Group.prototype.resize = function () { for (var i = 0; i < this.list.length; i++) if (this.list[i].resize) this.list[i].resize(); };

  /* ── the effects ──────────────────────────────────────────────── */
  /*
   * art: files in assets/festive/ to load; canvas(s, imgs) → system;
   * hang: the light forms that hang under the header; crescent: a crescent of
   * light (true: among the hanging pieces, 'corner': alone); crest: a mark in
   * the header (yennayer | national); drift: snow settles on the header.
   */
  // Large, out-of-focus pieces drifting in front (a few on paper, more on a dark
  // stage). On a light page they only pass along the sides, half out of the frame.
  function fore(s, imgs, o) {
    if (s.box || !imgs.length) return null;
    o = o || {};
    var paper = !s.dark;
    return new Motes(s, { count: paper ? Math.min(3, o.count || 4) : o.count || 4, size: o.size || [130, 240], vy: o.vy || [16, 34], alpha: o.alpha || (paper ? (o.add ? [0.14, 0.26] : [0.4, 0.66]) : [0.16, 0.32]), imgs: imgs, sway: paper ? 10 : 26, spin: o.spin === undefined ? 0.5 : o.spin, add: !!o.add, edge: paper, windK: paper ? 0 : 0.3 });
  }
  function blurred(s, img, size) { return img ? [sprite(img, size || 72, s.dpr, { blur: 11, hue: s.tint ? s.tintCss : '', hueAmt: 0.6 })] : []; }
  function bokehs(s) { return [sprite(bokeh(s.c1, 0.7), 64, s.dpr, { blur: 9 }), sprite(bokeh(s.c4, 0.6), 64, s.dpr, { blur: 12 })]; }

  var EFFECTS = {
    foil: { canvas: function (s) { return new Foil(s); } },
    snow: { art: ['snowflake.svg'], drift: true, canvas: function (s, im) { return new Snow(s, im); } },
    // Valentine's Day: garden-rose petals in three depths; some come to rest along the header.
    petals: {
      art: ['petal-rose.svg'],
      canvas: function (s, im) {
        var a = im['petal-rose.svg'];
        return a ? new Group([
          new Tumblers(s, { art: [{ img: a, size: 48 }], count: 66, size: [15, 36], fall: [34, 62], sway: 34, flip: [1.3, 3], spin: 0.8, backAmt: 0.26, rest: true, ledge: 0.4 }),
          fore(s, blurred(s, a), { vy: [40, 70], spin: 1.2 })
        ]) : null;
      }
    },
    breeze: {
      art: ['petal-breeze.svg'], gust: true,
      canvas: function (s, im) {
        var a = im['petal-breeze.svg'];
        return a ? new Group([
          new Tumblers(s, { art: [{ img: a, size: 48 }], count: s.dark ? 54 : 60, size: [14, 31], fall: [20, 38], sway: 20, flip: [0.8, 2.2], spin: 1.3, gust: true, backAmt: 0.34, rest: true, ledge: 0.3 }),
          fore(s, blurred(s, a), { vy: [24, 44], spin: 1 })
        ]) : null;
      }
    },
    // Mother's Day: blush petals falling, paper hearts rising.
    hearts: {
      art: ['petal-blush.svg', 'heart-paper.svg'],
      canvas: function (s, im) {
        return new Group([
          im['petal-blush.svg'] && new Tumblers(s, { art: [{ img: im['petal-blush.svg'], size: 44 }], count: 52, size: [14, 31], fall: [26, 46], sway: 26, flip: [1, 2.4], backAmt: 0.36, rest: true, ledge: 0.35 }),
          im['heart-paper.svg'] && new Tumblers(s, { art: [{ img: im['heart-paper.svg'], size: 56 }], count: 16, size: [24, 46], fall: [18, 30], sway: 14, flip: [0.5, 1.1], spin: 0.25, rise: true, shadow: !s.dark, pointer: false, zPow: 0.8, backAmt: 0.12 }),
          fore(s, blurred(s, im['petal-blush.svg']).concat(blurred(s, im['heart-paper.svg'])), { vy: [-20, -36] })
        ]);
      }
    },
    mimosa: {
      art: ['mimosa.svg', 'leaf-mimosa.svg'],
      canvas: function (s, im) {
        return new Group([
          im['leaf-mimosa.svg'] && new Tumblers(s, { art: [{ img: im['leaf-mimosa.svg'], size: 56 }], count: 15, size: [30, 54], fall: [24, 40], sway: 22, flip: [0.6, 1.4], glide: true, tintable: false, backAmt: 0.25, rest: true }),
          im['mimosa.svg'] && new Tumblers(s, { art: [{ img: im['mimosa.svg'], size: 36 }], count: 60, size: [14, 30], fall: [30, 54], sway: 18, flip: [0.2, 0.5], spin: 2.2, backAmt: 0.1, rest: true, ledge: 0.4 }),
          new Twinkles(s, { count: 18, size: [2, 4], imgs: [sprite(softDot(s.c1, s.hi), 8, s.dpr)], drift: [8, 18], speed: [1, 2.5], min: 0.2, add: true }),
          fore(s, blurred(s, im['mimosa.svg'], 60), { size: [90, 170], vy: [30, 50] })
        ]);
      }
    },
    // Father's Day: round and long eucalyptus leaves gliding down like real leaves.
    eucalyptus: {
      art: ['leaf-eucalyptus.svg'],
      canvas: function (s, im) {
        var a = im['leaf-eucalyptus.svg'], art = [{ img: leafLong(mix(s.c1, s.c4, 0.4), s.c2, s.c3), size: 56, w: 1.1 }];
        if (a) art.push({ img: a, size: 52, w: 1 });
        return new Tumblers(s, { art: art, count: s.dark ? 40 : 42, size: [22, 44], fall: [26, 42], sway: 28, flip: [0.6, 1.2], glide: true, backAmt: 0.3, rest: true, ledge: 0.35 });
      }
    },
    // Ramadan: light forms hung in the free space under the header, a crescent,
    // slow stars and fine gold dust drifting down.
    lanterns: {
      hang: ['prism', 'capsule', 'prism'], crescent: true,
      canvas: function (s) {
        var dust = s.dark ? softDot(s.c1, s.hi) : softDot(mix(s.c1, s.c2, 0.35), s.c1);
        return new Group([
          new Pools(s),
          new Twinkles(s, { count: 24, fixed: true, size: [8, 16], imgs: [sprite(s.paper ? glint(mix(s.c1, s.c2, 0.3), s.c3) : glint(s.c4, s.hi), 24, s.dpr)], y: [0.04, 0.6], speed: [0.25, 0.7], min: 0.08, avoidCenter: true, add: true }),
          new Motes(s, { count: s.dark ? 30 : 44, size: s.dark ? [3, 7] : [3, 6.5], vy: [7, 16], alpha: s.dark ? [0.4, 0.9] : [0.55, 1], imgs: [sprite(dust, 12, s.dpr)], sway: 9, add: s.dark, twinkle: true }),
          fore(s, bokehs(s), { vy: [-8, -16], spin: 0, add: true })
        ]);
      }
    },
    // Eid al-Fitr: gold sequins turning and flashing in the light, settling
    // along the header, and golden light forms hung where they cover nothing.
    eid: {
      hang: ['orb', 'diamond', 'orb'],
      canvas: function (s) {
        var flash = sprite(s.paper ? glint(mix(s.c1, s.c2, 0.35), s.c3) : glint(s.c1, s.hi), 40, s.dpr);
        return new Group([
          new Pools(s),
          new Tumblers(s, { art: [
            { img: sequin(s.c1, s.c2, s.c3), size: 40, w: 1.5 },
            { img: sequin(s.c4, mix(s.c4, s.c2, 0.6), s.c3), size: 40, w: 1 },
            { img: sequin(s.c5, mix(s.c5, s.c2, 0.55), s.c3), size: 40, w: 0.6 }
          ], count: 84, size: [9, 19], fall: [40, 74], sway: 18, flip: [3, 6.5], spin: 1.2, backAmt: 0.35, tintable: false, ledge: 0.35, flash: flash, shadow: true }),
          new Twinkles(s, { count: 10, size: [16, 30], imgs: [flash], y: [0.05, 0.85], speed: [0.9, 2], min: 0, avoidCenter: true, add: true }),
          fore(s, bokehs(s), { vy: [10, 22], spin: 0, add: true })
        ]);
      }
    },
    // Eid al-Adha: cut facets in green and gold tumbling and flashing, and
    // figures drawn in lines of light at the sides.
    adha: {
      canvas: function (s) {
        var flash = sprite(s.paper ? glint(mix(s.c2, s.c1, 0.25), s.c3) : glint(s.c2, s.hi), 36, s.dpr);
        return new Group([
          new Lines(s),
          new Tumblers(s, { art: [
            { img: facet(4, s.c1, s.c2, s.c3), size: 40, w: 1.3 },
            { img: facet(3, s.c4, s.c2, s.c3), size: 40, w: 1 },
            { img: facet(6, s.c1, s.c2, s.c3), size: 40, w: 0.8 },
            { img: facet(4, s.c2, mix(s.c2, [0, 0, 0], 0.35), s.c3), size: 40, w: 0.7 }
          ], count: 60, size: [12, 26], fall: [32, 58], sway: 22, flip: [1.4, 3.4], spin: 1, backAmt: 0.3, tintable: false, ledge: 0.35, flash: flash, shadow: true }),
          fore(s, bokehs(s), { vy: [10, 20], spin: 0, add: true })
        ]);
      }
    },
    // Soft glows and stars (kept for custom occasions).
    candles: {
      crescent: 'corner',
      canvas: function (s) {
        var orb = s.dark ? glow(s.c1, s.hi) : glassDisc(mix(s.c1, s.c3, 0.5), mix(s.c1, s.c2, 0.5));
        return new Group([
          new Motes(s, { count: s.dark ? 12 : 16, size: s.dark ? [40, 120] : [14, 34], vy: [-3, -9], alpha: s.dark ? [0.18, 0.38] : [0.5, 0.85], imgs: [sprite(orb, 64, s.dpr), sprite(s.dark ? glow(s.c2, s.hi) : orb, 64, s.dpr, { blur: 2 })], breathe: true, sway: 12, add: s.dark }),
          new Twinkles(s, { count: 22, fixed: true, size: [11, 20], imgs: [sprite(s.paper ? glint(mix(s.c1, s.c2, 0.35), s.c3) : glint(s.c4, s.hi), 28, s.dpr)], y: [0.03, 0.6], speed: [0.2, 0.55], min: 0.18, avoidCenter: true, add: true }),
          new Constellations(s, s.dark ? 3 : 2),
          fore(s, bokehs(s), { vy: [-8, -16], spin: 0, add: true })
        ]);
      }
    },
    // Islamic New Year: a new moon drawn in light, stars cut from gold drifting
    // down and settling along the header, and shooting stars.
    newmoon: {
      moon: true,
      canvas: function (s) {
        var flash = sprite(s.paper ? glint(mix(s.c1, s.c2, 0.3), s.c3) : glint(s.c1, s.hi), 36, s.dpr);
        return new Group([
          new Twinkles(s, { count: 30, fixed: true, size: [12, 24], imgs: [sprite(s.paper ? glint(mix(s.c1, s.c2, 0.4), s.c3) : glint(s.c4, s.hi), 32, s.dpr)], y: [0.03, 0.66], speed: [0.35, 1], min: 0.1, avoidCenter: true, add: true, pulse: true }),
          new Tumblers(s, { art: [
            { img: starCut(s.c1, s.c2, s.c3), size: 40, w: 1.4 },
            { img: starCut(s.c4, mix(s.c4, s.c2, 0.6), s.c3), size: 40, w: 1 }
          ], count: 50, size: [10, 19], fall: [22, 40], sway: 16, flip: [1.2, 3], spin: 0.6, backAmt: 0.3, tintable: false, ledge: 0.4, flash: flash, shadow: true }),
          new Meteors(s, { every: [0.7, 1.6] }),
          fore(s, bokehs(s), { vy: [-8, -16], spin: 0, add: true })
        ]);
      }
    },
    // Mawlid: blossoms of light opening where the page is free, with fine golden motes rising.
    blooms: {
      canvas: function (s) {
        return new Group([
          new Blooms(s, { count: 11, size: [30, 48] }),
          new Motes(s, { count: 36, size: s.paper ? [4, 7.5] : [3, 6], vy: [-10, -22], alpha: [0.5, 0.95], imgs: [sprite(s.paper ? softDot(mix(s.c2, s.c1, 0.25), s.c2) : softDot(s.c2, s.hi), 10, s.dpr)], curl: 12, twinkle: true, add: s.dark, sway: 8 }),
          fore(s, bokehs(s), { vy: [-8, -16], spin: 0, add: true })
        ]);
      }
    },
    // Yennayer: the yaz drawn in light in the header, saffron threads
    // tumbling down and warm grains rising.
    yennayer: {
      crest: 'yennayer',
      canvas: function (s) {
        return new Group([
          new Tumblers(s, { art: [{ img: thread(s.c2, s.c1, s.c3), size: 40 }], count: 54, size: [20, 34], fall: [26, 44], sway: 20, flip: [1, 2.6], spin: 1.4, backAmt: 0.2, tintable: false, ledge: 0.35, shadow: true }),
          new Motes(s, { count: 40, size: s.dark ? [6, 14] : s.paper ? [5, 11] : [4, 9], vy: [-10, -26], alpha: [0.5, 0.95], imgs: s.paper ? [sprite(softDot(s.c1, mix(s.c1, s.c2, 0.4)), 12, s.dpr), sprite(softDot(s.c2, s.c2), 12, s.dpr)] : [sprite(softDot(s.c1, s.hi), 12, s.dpr), sprite(softDot(s.c2, s.hi), 12, s.dpr)], curl: 16, twinkle: true, add: s.dark, sway: 10 }),
          new Twinkles(s, { count: 8, size: [14, 24], imgs: [sprite(s.paper ? glint(mix(s.c1, s.c2, 0.3), s.c3) : glint(s.c1, s.hi), 28, s.dpr)], y: [0.1, 0.9], speed: [0.6, 1.4], min: 0, avoidCenter: true, add: true }),
          fore(s, bokehs(s), { vy: [-14, -26], spin: 0, add: true })
        ]);
      }
    },
    // National days: a red silk ribbon along the header, the green star drawn
    // in light at its middle, and red and green confetti.
    national: {
      crest: 'national', silk: true,
      canvas: function (s) {
        var hy = s.headerY(); hy = hy === null ? 0 : hy;
        return new Group([
          new Silk(s, {}),
          new Tumblers(s, { art: [
            { img: tape(s.c1, mix(s.c1, [0, 0, 0], 0.45), s.c3), size: 36, w: 1.3 },
            { img: tape(s.c2, mix(s.c2, [0, 0, 0], 0.45), s.c3), size: 36, w: 1 },
            { img: tape(s.c4, mix(s.c4, [0, 0, 0], 0.4), s.c3), size: 36, w: 0.3 }
          ], count: 64, size: [12, 21], fall: [46, 82], sway: 20, flip: [3.5, 7], spin: 2.4, backAmt: 0.3, tintable: false, ledge: 0.3, shadow: true }),
          new Twinkles(s, { count: 7, fixed: true, size: [10, 18], imgs: [sprite(s.paper ? glint(mix(s.c4, s.c1, 0.3), s.c3) : glint(s.c3, s.hi), 24, s.dpr)], y: [Math.max(0, (hy + 10) / s.H), Math.min(1, (hy + 70) / s.H)], speed: [0.5, 1.2], min: 0, add: true, avoidCenter: true })
        ]);
      }
    }
  };

  /* ── the scene ────────────────────────────────────────────────── */
  function Scene(host, cfg, opts) {
    opts = opts || {};
    this.cfg = cfg; this.box = !!opts.box; this.host = host || d.body;
    this.fx = EFFECTS[cfg.effect] || EFFECTS.petals;
    this.reduce = !!(mqReduce && mqReduce.matches) && !opts.ignoreReduce;
    this.dpr = Math.min(w.devicePixelRatio || 1, 2);
    this.ptr = { x: -9999, y: -9999, vx: 0, vy: 0, on: false, t: 0 };
    this.wind = 0; this.windDir = cfg.rtl ? -1 : 1; this.time = 0; this.emit = true;
    this.stats = { frames: 0, total: 0, max: 0, slow: 0 };
    this.paused = !this.box && cfg.pause !== false && store('local', 'yf-fx-paused') === '1';
    this.gusts = [];
    this.tick = this.tick.bind(this);
    this.build();
  }

  Scene.prototype.cls = function (extra) { return extra + ' yf-fx-k--' + this.cfg.effect; };

  Scene.prototype.build = function () {
    var cfg = this.cfg, host = this.host, self = this;
    this.root = el('div', this.cls('yf-fx' + (this.box ? ' yf-fx--box' : '') + (this.reduce ? ' is-still' : '')));
    this.root.setAttribute('aria-hidden', 'true');
    this.root.setAttribute('data-occasion', cfg.id || '');
    this.hero = null;
    if (!this.box && cfg.where === 'hero' && cfg.hero) { try { this.hero = d.querySelector(cfg.hero); } catch (e) { this.hero = null; } }
    var find = function (sel) { if (!sel) return null; try { return (self.box ? host : d).querySelector(sel); } catch (e) { return null; } };
    this.header = find(cfg.header);
    this.floorEl = find(cfg.floor || '[data-yf-fx-floor]');
    this.lampEl = find(cfg.lamp || '[data-yf-fx-light]');
    var wrap = this.box ? host : this.hero;
    if (wrap && w.getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';
    (wrap || d.body).appendChild(this.root);
    if (wrap) this.root.classList.add('is-local');
    this.cv = el('canvas', 'yf-fx-canvas' + (wrap ? ' is-local' : ' is-fixed') + (cfg.veil && !this.box ? ' is-veiled' : ''), this.root);
    this.ctx = this.cv.getContext('2d');
    this.palette();
    this.measure();
    // Hanging light forms and the greeting sit just under the header.
    this.hang = el('div', this.cls('yf-fx-hang' + (this.dark ? ' is-dark' : '')), this.box ? host : d.body);
    if (this.dark) this.root.classList.add('is-dark');
    this.hang.setAttribute('aria-hidden', 'true');
    this.placeHang();
    var base = cfg.base || '', files = (this.fx.art || []).slice();
    Promise.all(files.map(function (f) { return loadImg(base, f); })).then(function (list) {
      var im = {}; files.forEach(function (f, i) { im[f] = list[i]; });
      self.ready(im);
    });
  };

  // Colours from CSS: --yf-fx-c1 … --yf-fx-c4 (defaults per effect in festive.css), --yf-fx-tint.
  Scene.prototype.palette = function () {
    var r = this.root, grey = [200, 200, 200];
    this.c1 = cssColor(r, '--yf-fx-c1') || grey;
    this.c2 = cssColor(r, '--yf-fx-c2') || this.c1;
    this.c3 = cssColor(r, '--yf-fx-c3') || mix(this.c1, [255, 255, 255], 0.8);
    this.c4 = cssColor(r, '--yf-fx-c4') || this.c1;
    this.tint = cssColor(r, '--yf-fx-tint');
    this.tintCss = this.tint ? rgba(this.tint, 1) : '';
    // Additive light only reads on a dark surface; on paper it would wash out.
    var mode = (w.getComputedStyle(r).getPropertyValue('--yf-fx-surface') || '').trim();
    this.dark = mode ? mode === 'dark' : surfaceLum(this.box ? this.host : d.body) < 0.4;
    this.blend = this.dark ? 'lighter' : 'source-over';
    // A full light page (not an admin preview box): pieces get shadows and tinted light.
    this.paper = !this.dark && !this.box;
    this.c5 = cssColor(r, '--yf-fx-c5') || this.c1;
    // The bright core of sparks and glows: near white on dark, the accent itself on paper.
    this.hi = this.dark ? this.c3 : mix(this.c1, this.c3, 0.3);
  };

  Scene.prototype.measure = function () {
    var local = this.root.classList.contains('is-local');
    var r = local ? this.root.getBoundingClientRect() : { width: d.documentElement.clientWidth || w.innerWidth, height: w.innerHeight, left: 0, top: 0 };
    this.W = Math.max(40, Math.round(r.width)); this.H = Math.max(40, Math.round(r.height));
    this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
    this.cv.style.width = this.W + 'px'; this.cv.style.height = this.H + 'px';
    // On a dark stage light reads as points in the dark: give it more of them.
    this.k = budget(this.cfg, this.W, this.H, this.box) * (this.box ? 1 : this.dark ? 1.4 : 1.3);
    this.readHeader();
  };

  // Where the canvas sits in the viewport.
  Scene.prototype.origin = function () {
    if (this.box) { var br = this.host.getBoundingClientRect(); return { x: br.left, y: br.top }; }
    if (this.root.classList.contains('is-local')) { var rr = this.root.getBoundingClientRect(); return { x: rr.left, y: rr.top }; }
    return { x: 0, y: 0 };
  };
  /*
   * The page's anchors, in canvas coordinates: the header's bottom edge (and
   * its width), the stage floor ([data-yf-fx-floor]: an ellipse pieces come
   * to rest on) and the stage light ([data-yf-fx-light]: a beam that pieces
   * catch as they cross it; on a dark page without one, a soft light from above).
   */
  Scene.prototype.readHeader = function () {
    var o = this.origin();
    if (!this.header) { this.hb = null; this.hbDoc = 0; this.hx0 = 0; this.hx1 = this.W; } else {
      var hr = this.header.getBoundingClientRect();
      this.hb = hr.bottom - o.y; this.hx0 = Math.max(0, hr.left - o.x); this.hx1 = Math.min(this.W, hr.right - o.x);
      this.hbDoc = this.box ? this.hb : hr.bottom + (w.pageYOffset || 0);
    }
    // The mark in the header (Yennayer, national days): the silk ribbon passes behind it.
    this.crestGap = null;
    if (this.crestMark) { var mr = this.crestMark.getBoundingClientRect(); if (mr.width) this.crestGap = [mr.left - o.x - 2, mr.right - o.x + 2]; }
    this.floor = null; this.lamp = null;
    if (this.floorEl) {
      var fr = this.floorEl.getBoundingClientRect();
      if (fr.width > 40 && fr.bottom > 0 && fr.top < (w.innerHeight || 1e4)) this.floor = { cx: fr.left + fr.width / 2 - o.x, cy: fr.top + fr.height / 2 - o.y, rx: fr.width / 2, ry: Math.max(6, fr.height / 2) };
    }
    if (this.lampEl) {
      var lr = this.lampEl.getBoundingClientRect();
      if (lr.width > 10) this.lamp = { x: lr.left + lr.width / 2 - o.x, y: lr.top - o.y, w: lr.width, h: Math.max(lr.height, 200) };
    } else if (this.dark) this.lamp = { x: this.W / 2, y: -this.H * 0.1, w: this.W * 0.5, h: this.H * 1.1, soft: true };
  };
  // How much of the stage light falls on a point (0..1): a cone that widens and dims downwards.
  Scene.prototype.lightAt = function (x, y) {
    var L = this.lamp; if (!L) return 0;
    var t = (y - L.y) / L.h; if (t < -0.05 || t > 1.2) return 0;
    t = clamp(t, 0, 1);
    var hw = L.w * (0.16 + 0.34 * t), dx = (x - L.x) / hw;
    return Math.exp(-dx * dx * 1.4) * (1 - 0.5 * t) * (L.soft ? 0.55 : 1);
  };
  // Where a piece at depth z (0 back … 1 front) meets the floor at x, or null off the floor.
  Scene.prototype.floorY = function (x, z) {
    var f = this.floor; if (!f) return null;
    var u = (x - f.cx) / f.rx; if (u <= -0.94 || u >= 0.94) return null;
    return f.cy + (z * 2 - 1) * f.ry * Math.sqrt(1 - u * u) * 0.85;
  };
  // Is this spot free of text and controls? Used to place stars and shapes away from what people read.
  var TEXTY = /^(H[1-6]|P|A|BUTTON|LABEL|INPUT|SELECT|TEXTAREA|LI|DT|DD|BLOCKQUOTE|FIGCAPTION|SPAN|STRONG|EM|B|I|SMALL|NAV)$/;
  Scene.prototype.clearAt = function (x, y, r, wordsOnly) {
    if (this.box || !d.elementFromPoint) return true;
    var ox = this.root.classList.contains('is-local') ? this.root.getBoundingClientRect().left : 0, oy = this.root.classList.contains('is-local') ? this.root.getBoundingClientRect().top : 0;
    var pts = r ? [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]] : [[0, 0]];
    for (var i = 0; i < pts.length; i++) {
      var e = d.elementFromPoint(ox + x + pts[i][0], oy + y + pts[i][1]);
      if (!e) continue;
      if (TEXTY.test(e.tagName) || (e.closest && e.closest(wordsOnly ? 'button,h1,h2,h3,p,nav,label,[data-yf-fx-keep-clear]' : 'a,button,h1,h2,h3,p,nav,label,[data-yf-fx-keep-clear]'))) return false;
    }
    return true;
  };
  Scene.prototype.clearColumn = function (x, y0, y1, r) {
    if (this.box || !d.elementFromPoint) return true;
    for (var y = y0, i = 0; y > y1; y -= 36, i++) if (!this.clearAt(x + (i % 2 ? r : -r) * 0.5, y, 0)) return false;
    return true;
  };
  Scene.prototype.headerY = function () { return this.hb === undefined ? null : this.hb; };
  Scene.prototype.placeHang = function () { this.hang.style.top = Math.round(this.hbDoc || 0) + 'px'; };

  Scene.prototype.ready = function (im) {
    if (this.dead) return;
    this.imgs = im;
    this.sys = this.fx.canvas ? this.fx.canvas(this, im) : null;
    if (this.fx.drift && this.sys && this.reduce && this.sys.prefill) this.sys.prefill();
    if (this.fx.hang) { this.buildHanging(this.fx.hang, this.fx.crescent === true); this.fitHanging(); }
    var none = this.fx.crescent === true && this.pendulums && !this.pendulums.some(function (p) { return !p.off; });
    if (this.fx.crescent === 'corner' || this.fx.moon || none) {
      this.corner = el('div', 'yf-fx-corner' + (this.fx.moon ? ' yf-fx-corner--moon' : ''), this.hang);
      this.lightForm(this.corner, 'crescent');
      this.fitCorner();
    }
    if (this.fx.crest) { this.buildCrest(this.fx.crest); this.readHeader(); }
    if (!this.box && this.cfg.pause !== false && !this.reduce) this.buildToggle();
    if (this.cfg.ribbon) this.buildRibbon();
    if (this.toggle) this.placeToggle();
    // Web fonts move the text: place the hanging pieces again once they are in.
    var self = this;
    if (!this.box && d.fonts && d.fonts.ready && (this.pendulums || this.corner)) d.fonts.ready.then(function () { if (self.dead) return; self.fitHanging(); self.fitCorner(); self.placeRibbon(); });
    // The page's own entrance (words rising, fading in) moves things for a moment: look again once it has settled.
    if (!this.box) {
      [900, 2400, 4200, 7000].forEach(function (ms) { setTimeout(function () { if (!self.dead) self.settle(); }, ms); });
      // Words that change later (a name typed in, a line that wraps): the greeting keeps clear of them.
      this.watch = setInterval(function () { if (self.dead) { clearInterval(self.watch); return; } if (!d.hidden && !self.paused) self.settle(true); }, 4000);
    }
    this.listen();
    this.root.classList.add('is-ready'); this.hang.classList.add('is-ready');
    emit('yf:festive:start', { id: this.cfg.id, effect: this.cfg.effect });
    if (this.reduce) { this.still(); return; }
    if (this.paused) { this.setPaused(true, true); this.frame(1 / 60); this.drawOnly(); return; }
    this.start();
  };

  /* Reduced motion: one still frame (settled snow, a few stars), no loop. */
  Scene.prototype.still = function () {
    var x = this.ctx;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.cv.width, this.cv.height);
    if (!this.sys) return;
    if (this.fx.drift && this.sys.drawDrift) { var hy = this.headerY(); if (hy !== null) { if (!this.sys.cols.length) this.sys.prefill(); this.sys.dirty = true; this.sys.driftAt = -1; this.sys.drawDrift(x, hy); } if (this.sys.rest && this.sys.rest.length) this.sys.drawRest(x); return; }
    if (this.sys instanceof Group) {
      // Only what doesn't fall: stars and glows, frozen.
      for (var i = 0; i < this.sys.list.length; i++) { var y = this.sys.list[i]; if ((y instanceof Twinkles && !y.o.drift) || y instanceof Silk) y.draw(x); }
    }
  };

  /* ── light forms (DOM/SVG) ────────────────────────────────────── */
  /*
   * Modern geometric light forms, not ornament: a thin outline of light
   * (stroke: --yf-fx-line), a soft core (--yf-fx-core) and a halo. Kinds:
   * prism (a slim hexagon), capsule, orb, diamond, crescent.
   */
  Scene.prototype.lightForm = function (parent, kind) {
    var vb = kind === 'crescent' ? '0 0 60 60' : '0 0 40 100';
    var s = sv('svg', { viewBox: vb, class: 'yf-fx-form yf-fx-form--' + kind, focusable: 'false', 'aria-hidden': 'true' }, parent);
    var id = 'yffx' + (++uid), defs = sv('defs', {}, s), g = sv('radialGradient', { id: id, cx: '50%', cy: '50%', r: '50%' }, defs);
    sv('stop', { offset: '0', class: 'yf-fx-form__s0' }, g);
    sv('stop', { offset: '.55', class: 'yf-fx-form__s1' }, g);
    sv('stop', { offset: '1', class: 'yf-fx-form__s2' }, g);
    var core = 'url(#' + id + ')';
    switch (kind) {
      case 'capsule':
        sv('ellipse', { class: 'yf-fx-form__core', cx: '20', cy: '50', rx: '13', ry: '34', fill: core }, s);
        sv('rect', { class: 'yf-fx-form__line', x: '7', y: '6', width: '26', height: '88', rx: '13' }, s);
        sv('rect', { class: 'yf-fx-form__line is-faint', x: '14', y: '18', width: '12', height: '64', rx: '6' }, s);
        break;
      case 'orb':
        sv('circle', { class: 'yf-fx-form__core', cx: '20', cy: '58', r: '17', fill: core }, s);
        sv('path', { class: 'yf-fx-form__line', d: 'M20 4V36' }, s);
        sv('circle', { class: 'yf-fx-form__line', cx: '20', cy: '58', r: '16' }, s);
        sv('ellipse', { class: 'yf-fx-form__line is-faint', cx: '20', cy: '58', rx: '16', ry: '5' }, s);
        sv('ellipse', { class: 'yf-fx-form__line is-faint', cx: '20', cy: '58', rx: '5', ry: '16' }, s);
        break;
      case 'diamond':
        sv('ellipse', { class: 'yf-fx-form__core', cx: '20', cy: '54', rx: '12', ry: '24', fill: core }, s);
        sv('path', { class: 'yf-fx-form__line', d: 'M20 10L35 54 20 98 5 54Z' }, s);
        sv('path', { class: 'yf-fx-form__line is-faint', d: 'M20 10V98M5 54H35' }, s);
        break;
      case 'crescent':
        sv('circle', { class: 'yf-fx-form__core', cx: '30', cy: '30', r: '26', fill: core }, s);
        sv('path', { class: 'yf-fx-form__line', d: 'M38 7A24 24 0 1 0 53 38 19 19 0 1 1 38 7Z', pathLength: '1' }, s);
        sv('circle', { class: 'yf-fx-form__dot', cx: '44', cy: '22', r: '1.6' }, s);
        break;
      default: // prism
        sv('ellipse', { class: 'yf-fx-form__core', cx: '20', cy: '50', rx: '12', ry: '30', fill: core }, s);
        sv('path', { class: 'yf-fx-form__line', d: 'M20 4L34 22V78L20 96 6 78V22Z' }, s);
        sv('path', { class: 'yf-fx-form__line is-faint', d: 'M20 4V96M6 22L20 34 34 22M6 78L20 66 34 78' }, s);
    }
    return s;
  };

  Scene.prototype.buildHanging = function (kinds, withCrescent) {
    var Wd = this.box ? this.host.clientWidth : d.documentElement.clientWidth || w.innerWidth, self = this;
    var perSide = this.box ? 2 : Wd >= 1200 ? 3 : Wd >= 768 ? 2 : 1;
    var big = !this.box;
    var lens = this.box ? [22, 48, 34] : big ? [46, 128, 84] : [34, 84, 56], ats = this.box ? [0.07, 0.17, 0.27] : big ? [0.035, 0.08, 0.125] : [0.03, 0.065, 0.1], scales = this.box ? [0.5, 0.6, 0.45] : big ? [0.95, 1.2, 0.8] : [0.7, 0.86, 0.6];
    var slots = [];
    for (var i = 0; i < perSide; i++) {
      slots.push({ end: false, at: ats[i], len: lens[i], scale: scales[i], kind: kinds[i % kinds.length] });
      slots.push({ end: true, at: ats[i], len: lens[(i + 1) % 3], scale: scales[(i + 2) % 3], kind: kinds[(i + 1) % kinds.length] });
    }
    if (withCrescent) slots.push({ end: true, at: this.box ? 0.36 : Wd >= 768 ? 0.15 : 0.24, len: this.box ? 30 : 40, scale: this.box ? 0.5 : 0.9, kind: 'crescent' });
    this.pendulums = [];
    slots.forEach(function (sl, idx) {
      var item = el('div', 'yf-fx-pend yf-fx-pend--' + sl.kind + (sl.end ? ' is-end' : ''), self.hang);
      item.style.setProperty(sl.end ? 'inset-inline-end' : 'inset-inline-start', (sl.at * 100).toFixed(2) + '%');
      item.style.setProperty('--yf-fx-len', sl.len + 'px');
      item.style.setProperty('--yf-fx-scale', String(sl.scale));
      el('span', 'yf-fx-pend__cord', item);
      var body = el('span', 'yf-fx-pend__body', item);
      el('span', 'yf-fx-pend__halo', body);
      self.lightForm(body, sl.kind);
      var T = R(2.6, 3.6) * (0.85 + sl.len / 300);
      self.pendulums.push({ el: item, th: R(-0.05, 0.05), om: 0, w0: TAU / T, z: 0.07, drop: 1, dv: 0, delay: idx * 0.14, len: sl.len, scale: sl.scale, end: sl.end, at: sl.at, ph: R(0, TAU), kind: sl.kind });
    });
    if (this.reduce) this.pendulums.forEach(function (p) { p.drop = 0; p.th = 0; p.el.style.transform = 'none'; });
  };

  /*
   * Hang each light form where it covers no words and no pictures: at its
   * place if there is room under it, else nudged along, with a shorter cord,
   * a little smaller, or left out. Measured from the layout, again on resize.
   */
  Scene.prototype.fitHanging = function () {
    var P = this.pendulums; if (!P || !P.length || this.box) return;
    var Wd = this.hang.clientWidth || this.W, rtl = !!this.cfg.rtl, top = (this.hbDoc || 0) - (w.pageYOffset || 0), deep = 480;
    var obs = this.obstacles(top, top + deep, true, true), taken = [], spots = [], a;
    for (a = 0.012; a <= 0.47; a += 0.008) spots.push(a);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (p.at0 === undefined) { p.at0 = p.at; p.len0 = p.len; p.scale0 = p.scale; }
      var cres = p.kind === 'crescent', bw = cres ? 27 : 20, bh = cres ? 54 : 100, best = null;
      // The nearest free spot to where it would hang, along its own side.
      var near = spots.slice().sort(function (u, v) { return Math.abs(u - p.at0) - Math.abs(v - p.at0); });
      for (var t = 0; t < near.length && !best; t++) {
        var at = near[t], px = p.end === rtl ? Wd * at : Wd * (1 - at), hw = bw * p.scale0 + 16, clash = false, j;
        for (j = 0; j < taken.length; j++) if (Math.abs(taken[j] - px) < hw * 2) clash = true;
        if (clash) continue;
        var room = deep;
        for (j = 0; j < obs.length; j++) { var rc = obs[j]; if (rc.right > px - hw && rc.left < px + hw && rc.bottom > top) room = Math.min(room, rc.top - top - 14); }
        var sc = p.scale0, len = p.len0;
        if (len + bh * sc > room) { len = Math.max(16, room - bh * sc); if (len + bh * sc > room) { sc = (room - 16) / bh; len = 16; } }
        if (sc < p.scale0 * 0.7 || px - bw * sc < 8 || px + bw * sc > Wd - 8) continue;
        best = { at: at, len: len, scale: sc, px: px };
      }
      p.off = !best;
      p.el.style.display = best ? '' : 'none';
      if (!best) continue;
      p.at = best.at; p.len = best.len; p.scale = best.scale; taken.push(best.px);
      p.el.style.setProperty(p.end ? 'inset-inline-end' : 'inset-inline-start', (best.at * 100).toFixed(2) + '%');
      p.el.style.setProperty('--yf-fx-len', Math.round(best.len) + 'px');
      p.el.style.setProperty('--yf-fx-scale', best.scale.toFixed(3));
    }
  };
  // The crescent alone (new moon, soft glows): the first corner under the header that covers nothing.
  Scene.prototype.fitCorner = function () {
    var c = this.corner; if (!c || this.box) return;
    c.style.display = ''; c.style.removeProperty('width'); c.style.removeProperty('height');
    var Wd = this.hang.clientWidth || this.W, rtl = !!this.cfg.rtl, top = (this.hbDoc || 0) - (w.pageYOffset || 0), full = c.offsetWidth || 60, vh = w.innerHeight || this.H;
    var obs = this.obstacles(top - 10, vh, true, true), P = this.pendulums || [], i, j, k;
    for (i = 0; i < P.length; i++) { var p = P[i]; if (p.off) continue; var hw = 34 * p.scale + 12, px = p.end === rtl ? Wd * p.at : Wd * (1 - p.at); obs.push({ left: px - hw, right: px + hw, top: top, bottom: top + p.len + 110 * p.scale }); }
    // Just under the header first (full size, then smaller); then lower in the first
    // screen. In the free stretch of the row nearest the end side, off the page's edges
    // (on a laptop the strip beside the photo is narrow: the moon may come close to them).
    var tries = [], rows = [18, 60], sizes = [1, 0.84, 0.7, 0.56], edge = Math.min(Wd * 0.03, 24);
    for (j = 0; j < rows.length; j++) for (k = 0; k < sizes.length; k++) tries.push([rows[j], sizes[k]]);
    for (k = 0; k < 4; k++) for (j = 100; j < Math.min(vh - top, 620) - 40; j += 16) tries.push([j, sizes[k]]);
    for (i = 0; i < tries.length; i++) {
      var sz = Math.round(full * tries[i][1]), t = top + tries[i][0];
      if (t + sz > vh - 10) continue;
      var l = freeAt(obs, t, t + sz, edge, Wd - edge, rtl ? Wd * 0.08 : Wd * 0.92 - sz, sz, 6);
      if (l === null) continue;
      c.style.setProperty('inset-inline-start', Math.round(rtl ? Wd - l - sz : l) + 'px');
      c.style.setProperty('inset-inline-end', 'auto');
      c.style.top = tries[i][0] + 'px';
      if (tries[i][1] !== 1) { c.style.width = sz + 'px'; c.style.height = sz + 'px'; }
      this.yieldDecor();
      return;
    }
    c.style.display = 'none';
    this.yieldDecor();
  };

  // The yaz as one line of light, or the red line of light with the star traced in green.
  Scene.prototype.buildCrest = function (kind) {
    var host = this.header || (this.box ? this.host : null);
    if (!host) return;
    if (w.getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var crest = el('div', this.cls('yf-fx-crest yf-fx-crest--' + kind + (this.dark ? ' is-dark' : '')), host);
    crest.setAttribute('aria-hidden', 'true');
    el('span', 'yf-fx-crest__line', crest);
    var mark = el('span', 'yf-fx-crest__mark', crest);
    var s = sv('svg', { viewBox: '0 0 100 100', focusable: 'false', 'aria-hidden': 'true' }, mark);
    var dpath;
    if (kind === 'yennayer') {
      // ⵣ: a stem, a cup above and a cup below.
      dpath = 'M50 12V88M26 14c0 21 9 30 24 30s24-9 24-30M26 86c0-21 9-30 24-30s24 9 24 30';
    } else {
      var pts = [];
      for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * TAU / 5; pts.push([50 + 36 * Math.cos(a), 54 + 36 * Math.sin(a)]); }
      dpath = 'M' + [0, 2, 4, 1, 3].map(function (k) { return pts[k][0].toFixed(1) + ' ' + pts[k][1].toFixed(1); }).join('L') + 'Z';
    }
    sv('path', { class: 'yf-fx-crest__glow', d: dpath, pathLength: '1' }, s);
    sv('path', { class: 'yf-fx-crest__draw', d: dpath, pathLength: '1' }, s);
    if (this.fx.silk) crest.classList.add('has-silk');
    this.crest = crest; this.crestMark = mark;
    this.hang.classList.add('yf-fx-has-crest');
  };

  /*
   * The greeting: a glass pill under the header, a sweep of light across it,
   * the words revealed letter by letter (word by word in joined scripts such
   * as Arabic). It is placed where it covers no image and no text: under the
   * header in the middle, else at either end, else a little lower.
   */
  var JOINED = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/;
  Scene.prototype.buildRibbon = function () {
    var key = 'yf-fx-ribbon-' + this.cfg.id, text = String(this.cfg.ribbon), self = this;
    if (!this.box && !this.cfg.preview && store('session', key)) return;
    var r = el('div', 'yf-fx-ribbon', this.hang);
    r.setAttribute('aria-hidden', 'false');
    r.setAttribute('role', 'note');
    r.setAttribute('dir', this.cfg.dir || 'ltr');
    if (this.cfg.lang) r.setAttribute('lang', this.cfg.lang);
    var pill = el('div', 'yf-fx-ribbon__pill', r);
    el('i', 'yf-fx-ribbon__dot', pill);
    el('span', 'yf-fx-sr', pill).textContent = text;
    var t = el('span', 'yf-fx-ribbon__text', pill); t.setAttribute('aria-hidden', 'true');
    var parts = JOINED.test(text) ? text.split(/(\s+)/) : Array.from ? Array.from(text) : text.split('');
    parts.forEach(function (ch, i) { if (ch === '') return; var c = el('span', 'yf-fx-ribbon__ch', t); c.textContent = ch; c.style.setProperty('--i', String(i)); });
    el('span', 'yf-fx-ribbon__line', pill);
    this.ribbon = r;
    if (this.box) return;
    this.placeRibbon();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { self.placeRibbon(); });
    store('session', key, '1');
    var onScroll, tuck = function () { r.classList.add('is-tucked'); w.removeEventListener('scroll', onScroll); if (!self.dead) self.yieldDecor(); };
    onScroll = function () { if ((w.pageYOffset || 0) > 80) tuck(); };
    w.addEventListener('scroll', onScroll, { passive: true });
    setTimeout(tuck, 9000);
  };

  /*
   * What the greeting must not cover, as viewport rects within a band:
   * images, video, canvases, meaningful SVG (not aria-hidden), anything marked
   * data-yf-fx-keep-clear, and every visible run of text. Read straight from
   * the layout (pointer-events: none does not hide anything from it).
   */
  Scene.prototype.obstacles = function (top, bottom, noToggle, grow, controls) {
    var out = [], mine = [this.hang, this.root, this.toggle].filter(Boolean), rtl = !!this.cfg.rtl;
    var ours = function (e) { for (var i = 0; i < mine.length; i++) if (mine[i].contains(e)) return true; return false; };
    // Words still fading in count: they will be there in a moment.
    var seen = function (e) { return !e.checkVisibility || e.checkVisibility({ visibilityProperty: true }); };
    var add = function (rc) { if (rc.width > 2 && rc.height > 2 && rc.bottom > top && rc.top < bottom) out.push(rc); };
    // Pictures; with controls, every control too, even while it shows no words (an empty field, a slot about to be typed in).
    var list = d.querySelectorAll('img,picture,video,iframe,canvas,svg,[data-yf-fx-keep-clear]' + (controls ? ',a[href],button,input,select,textarea,[role="button"]' : '')), i;
    if (this.toggle && !noToggle) add(this.toggle.getBoundingClientRect());
    for (i = 0; i < list.length; i++) {
      var e = list[i];
      if (ours(e) || (e.tagName.toLowerCase() === 'svg' && (e.getAttribute('aria-hidden') === 'true' || (e.parentElement && e.parentElement.closest('svg')))) || (e.type === 'hidden')) continue;
      var rc = e.getBoundingClientRect();
      if (rc.bottom > top && rc.top < bottom && seen(e)) add(rc);
    }
    if (grow) {
      // A heading may also wrap onto another line as its words change: keep clear of its box and a little below it.
      var hs = d.querySelectorAll('h1,h2');
      for (i = 0; i < hs.length; i++) { if (ours(hs[i]) || !seen(hs[i])) continue; var hb = hs[i].getBoundingClientRect(); if (hb.width > 2 && hb.height > 2) add({ left: hb.left, right: hb.right, top: hb.top, bottom: hb.bottom + hb.height * 0.3, width: hb.width, height: hb.height * 1.3 }); }
    }
    var walk = d.createTreeWalker(d.body, 4), n, rg = d.createRange();
    while ((n = walk.nextNode())) {
      var pe = n.parentElement;
      if (!pe || !/\S/.test(n.nodeValue) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(pe.tagName) || ours(pe)) continue;
      var pr = pe.getBoundingClientRect();
      if (pr.bottom <= top || pr.top >= bottom || !pr.width || !seen(pe)) continue;
      rg.selectNodeContents(n);
      // A heading's words can change (a name being typed, another language): for
      // what hangs beside it, its lines may run on as far as the heading's own box.
      var rs = rg.getClientRects(), hd = grow && pe.closest('h1,h2'), hr = hd && hd.getBoundingClientRect();
      for (var k = 0; k < rs.length; k++) {
        var q = rs[k];
        add(hr ? { left: rtl ? hr.left : q.left, right: rtl ? q.right : hr.right, top: q.top, bottom: q.bottom, width: 9, height: q.height } : q);
      }
    }
    return out;
  };
  // Does a box (viewport px) meet an obstacle or a hanging light form?
  Scene.prototype.covers = function (b, obs) {
    var P = this.pendulums || [], i, top = (this.hbDoc || 0) - (w.pageYOffset || 0);
    for (i = 0; i < P.length; i++) {
      var p = P[i]; if (p.off) continue;
      var hw = 34 * p.scale + 12, px = p.end === !!this.cfg.rtl ? this.W * p.at : this.W * (1 - p.at);
      if (b.r > px - hw && b.l < px + hw && b.t < top + p.len + 110 * p.scale && b.b > top) return true;
    }
    for (i = 0; i < obs.length; i++) {
      var rc = obs[i];
      if (rc.right > b.l - 6 && rc.left < b.r + 6 && rc.bottom > b.t - 6 && rc.top < b.b + 6) return true;
    }
    return false;
  };
  /*
   * Where the greeting goes: under the header in the middle, at the start,
   * at the end; a little lower; then astride the header's lower edge; last,
   * low in the first screen. The first place that covers nothing wins.
   */
  Scene.prototype.placeRibbon = function () {
    var r = this.ribbon; if (!r || this.box) return;
    r.classList.add('is-placed'); r.classList.remove('is-off');
    var rw = r.offsetWidth, rh = r.offsetHeight, W = this.hang.clientWidth || this.W, top = (this.hbDoc || 0) - (w.pageYOffset || 0);
    var vh = w.innerHeight || this.H, rtl = !!this.cfg.rtl, pad = W < 600 ? 12 : Math.max(24, (this.hx0 || 0) + 16);
    var mark = this.crest ? (parseFloat(w.getComputedStyle(this.crest).getPropertyValue('--yf-fx-mark-size')) || 34) / 2 + 8 : 0;
    var X = { c: (W - rw) / 2, s: rtl ? W - pad - rw : pad, e: rtl ? pad : W - pad - rw };
    var low = vh - top - rh - 40;
    var cands = [['c', 12 + mark], ['s', 16], ['e', 16], ['c', 64 + mark], ['s', 64], ['e', 64], ['c', -rh / 2], ['s', -rh / 2], ['e', -rh / 2], ['c', low], ['s', low], ['e', low]];
    var obs = this.obstacles(top - rh, Math.max(top + 64 + mark + rh, vh), false, true, true);
    if (this.crestMark) obs.push(this.crestMark.getBoundingClientRect());
    // Each place may move a little along its row to clear something it would just touch.
    var pick0 = cands[0], px0 = X.c, lo = Math.min(pad, X.c), hi = Math.max(W - pad - rw, X.c), found = false;
    for (var i = 0; i < cands.length && !found; i++) {
      var c = cands[i], t = top + c[1];
      for (var j = 0; j <= 20 && !found; j++) {
        var l = X[c[0]] + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 8;
        if (l < lo || l > hi) continue;
        if (!this.covers({ l: l, t: t, r: l + rw, b: t + rh }, obs)) { pick0 = c; px0 = l; found = true; }
      }
    }
    // None free (a narrow screen): the first row of the first screen with room for it.
    for (var t2 = top + 8; t2 <= vh - rh - 16 && !found; t2 += 8) {
      var l2 = freeAt(obs, t2, t2 + rh, pad, W - pad, X.c, rw, 6);
      if (l2 !== null && !this.covers({ l: l2, t: t2, r: l2 + rw, b: t2 + rh }, obs)) { px0 = l2; pick0 = ['c', t2 - top]; found = true; }
    }
    // Nowhere: better no greeting than one over the words.
    if (!found) { r.classList.add('is-off'); this.yieldDecor(); return; }
    r.style.left = Math.round(px0) + 'px'; r.style.top = Math.round(pick0[1]) + 'px';
    r.setAttribute('data-place', pick0[0] + (pick0[1] < 0 ? '-edge' : pick0[1] === low ? '-low' : ''));
    this.yieldDecor();
  };

  /*
   * The page's own floating decoration, marked data-yf-fx-yield, steps aside
   * (fades out) while the moon or the greeting sits on it, and comes back when
   * they move on or leave. Pictures and words are kept clear of instead.
   */
  Scene.prototype.yieldDecor = function () {
    if (this.box) return;
    var list = d.querySelectorAll('[data-yf-fx-yield]'), boxes = [], r = this.ribbon, i, j;
    if (!list.length) return;
    if (this.corner && this.corner.style.display !== 'none') boxes.push(this.corner.getBoundingClientRect());
    if (r && r.classList.contains('is-placed') && !r.classList.contains('is-off') && !r.classList.contains('is-tucked')) boxes.push((r.querySelector('.yf-fx-ribbon__pill') || r).getBoundingClientRect());
    for (i = 0; i < list.length; i++) {
      var rc = list[i].getBoundingClientRect(), hit = false;
      // It drifts: leave it room to.
      for (j = 0; j < boxes.length && !hit; j++) { var b = boxes[j]; hit = b.width > 0 && rc.right > b.left - 28 && rc.left < b.right + 28 && rc.bottom > b.top - 28 && rc.top < b.bottom + 28; }
      list[i].classList.toggle('yf-fx-yielded', hit);
    }
  };

  // Once the page has settled: hang and place again; the greeting and the pause button move only if they now cover something.
  Scene.prototype.settle = function (light) {
    if (!light && this.pendulums) this.fitHanging();
    if (!light && this.corner) this.fitCorner();
    var r = this.ribbon, self = this;
    var covered = function (e, noToggle) {
      var rc = e.getBoundingClientRect(), obs = self.obstacles(rc.top - 10, rc.bottom + 10, noToggle, e === r, true);
      if (self.crestMark) obs.push(self.crestMark.getBoundingClientRect());
      return self.covers({ l: rc.left, t: rc.top, r: rc.right, b: rc.bottom }, obs);
    };
    if (r && (r.classList.contains('is-off') || covered(r, false))) this.placeRibbon();
    if (this.toggle && covered(this.toggle, true)) this.placeToggle();
  };

  Scene.prototype.buildToggle = function () {
    var b = el('button', this.cls('yf-fx-toggle' + (this.dark ? ' is-dark' : '')), d.body), T = this.cfg.i18n || {}, self = this;
    b.type = 'button';
    var ic = sv('svg', { viewBox: '0 0 24 24', width: '16', height: '16', focusable: 'false', 'aria-hidden': 'true' }, b);
    sv('path', { class: 'yf-fx-toggle__pause', d: 'M9 6v12M15 6v12' }, ic);
    sv('path', { class: 'yf-fx-toggle__play', d: 'M8.5 6.2v11.6L18 12z' }, ic);
    var lab = el('span', 'yf-fx-toggle__label', b);
    this.toggle = b;
    this.toggleText = function () {
      lab.textContent = self.paused ? (T.play || 'Play animation') : (T.pause || 'Pause animation');
      b.setAttribute('aria-pressed', self.paused ? 'true' : 'false');
      b.setAttribute('aria-label', lab.textContent);
      b.classList.toggle('is-paused', self.paused);
    };
    this.toggleText();
    b.addEventListener('click', function () { self.setPaused(!self.paused); });
  };
  // The pause button goes in a corner where it covers no words or images:
  // bottom start, bottom end, then halfway up either side.
  Scene.prototype.placeToggle = function () {
    var b = this.toggle; if (!b) return;
    b.classList.remove('is-end', 'is-mid');
    var rc = b.getBoundingClientRect(), bw = Math.max(38, rc.width), bh = Math.max(38, rc.height), vw = d.documentElement.clientWidth || w.innerWidth, vh = w.innerHeight || this.H;
    var rtl = !!this.cfg.rtl, obs = this.obstacles(0, vh, true, false, true), cands = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (var i = 0; i < cands.length; i++) {
      var end = cands[i][0], mid = cands[i][1], l = (!end) !== rtl ? 20 : vw - 20 - bw, t = mid ? vh / 2 - bh / 2 : rc.top;
      if (!this.covers({ l: l, t: t, r: l + bw, b: t + bh }, obs)) { b.classList.toggle('is-end', !!end); b.classList.toggle('is-mid', !!mid); return; }
    }
  };

  Scene.prototype.setPaused = function (on, quiet) {
    this.paused = !!on;
    [this.root, this.hang, this.crest].forEach(function (n) { if (n) n.classList.toggle('is-paused', !!on); });
    if (!this.box) store('local', 'yf-fx-paused', this.paused ? '1' : null);
    if (this.toggleText) this.toggleText();
    if (this.paused) this.stop(); else this.start();
    if (!quiet) emit(this.paused ? 'yf:festive:pause' : 'yf:festive:play', { id: this.cfg.id, effect: this.cfg.effect });
  };

  /* ── input and visibility ─────────────────────────────────────── */
  Scene.prototype.listen = function () {
    var self = this, lastScroll = w.pageYOffset || 0, pending = false;
    this.onMove = function (e) {
      var r = self.root.classList.contains('is-local') ? self.root.getBoundingClientRect() : { left: 0, top: 0 };
      var x = e.clientX - r.left, y = e.clientY - r.top, t = now(), dt = Math.max(8, t - self.ptr.t) / 1000;
      if (self.ptr.t && t - self.ptr.t < 120) { self.ptr.vx = self.ptr.vx * 0.6 + ((x - self.ptr.x) / dt) * 0.4; self.ptr.vy = self.ptr.vy * 0.6 + ((y - self.ptr.y) / dt) * 0.4; }
      self.ptr.x = x; self.ptr.y = y; self.ptr.t = t; self.ptr.on = true;
      self.ptr.vx = clamp(self.ptr.vx, -1500, 1500); self.ptr.vy = clamp(self.ptr.vy, -1500, 1500);
    };
    this.onLeave = function () { self.ptr.on = false; };
    this.moveTarget = this.box ? this.host : w;
    this.leaveTarget = this.box ? this.host : d.documentElement;
    this.moveTarget.addEventListener('pointermove', this.onMove, { passive: true });
    this.leaveTarget.addEventListener('pointerleave', this.onLeave, { passive: true });
    this.onScroll = function () {
      if (pending) return; pending = true;
      w.requestAnimationFrame(function () {
        pending = false;
        var y = w.pageYOffset || 0, v = y - lastScroll; lastScroll = y;
        self.readHeader();
        // Scrolling gives the hanging pieces a small push.
        if (self.pendulums) for (var i = 0; i < self.pendulums.length; i++) self.pendulums[i].om += clamp(v, -60, 60) * 0.0045 * (self.pendulums[i].end ? -1 : 1);
      });
    };
    if (!this.box) w.addEventListener('scroll', this.onScroll, { passive: true });
    // A sticky header slides away and back with a transition that outlasts the
    // last scroll event: follow it while it moves, so the snow on it goes along.
    if (!this.box && this.header) {
      this.onHeaderMove = function (e) {
        if (e.target !== self.header) return;
        self.hMoving = e.type === 'transitionrun';
        self.readHeader();
      };
      ['transitionrun', 'transitionend', 'transitioncancel'].forEach(function (t) { self.header.addEventListener(t, self.onHeaderMove); });
    }
    var rs = 0;
    this.onResize = function () {
      clearTimeout(rs);
      rs = setTimeout(function () { self.measure(); self.placeHang(); self.fitHanging(); self.fitCorner(); self.placeRibbon(); self.placeToggle(); if (self.sys && self.sys.resize) self.sys.resize(); if (self.reduce) self.still(); }, 150);
    };
    w.addEventListener('resize', this.onResize);
    this.onVis = function () { if (d.hidden) self.stop(); else self.start(); };
    d.addEventListener('visibilitychange', this.onVis);
    this.visible = true;
    if ('IntersectionObserver' in w && this.root.classList.contains('is-local')) {
      this.io = new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; if (self.visible) self.start(); else self.stop(); });
      this.io.observe(this.box ? this.host : this.root);
    }
    if (mqReduce && mqReduce.addEventListener) {
      this.onReduce = function () {
        if (!mqReduce.matches) return;
        self.reduce = true; self.root.classList.add('is-still'); self.stop(); self.still();
        if (self.pendulums) self.pendulums.forEach(function (p) { p.el.style.transform = 'none'; });
      };
      mqReduce.addEventListener('change', this.onReduce);
    }
  };

  /* ── the loop ─────────────────────────────────────────────────── */
  Scene.prototype.start = function () {
    if (this.raf || this.paused || this.dead || this.ended || this.reduce || d.hidden || !this.visible || !this.listening()) return;
    this.last = 0; this.raf = w.requestAnimationFrame(this.tick);
  };
  Scene.prototype.listening = function () { return !!this.onMove; };
  Scene.prototype.stop = function () { if (this.raf) w.cancelAnimationFrame(this.raf); this.raf = 0; };
  Scene.prototype.tick = function (t) {
    this.raf = w.requestAnimationFrame(this.tick);
    if (this.last && t - this.last < 12.5) return; // about 60 frames a second at most, also on 120 Hz screens
    var dt = this.last ? Math.min((t - this.last) / 1000, 0.05) : 1 / 60;
    this.last = t;
    var t0 = now();
    if (this.hMoving) this.readHeader();
    var busy = this.frame(dt);
    this.drawOnly();
    var ft = now() - t0;
    this.stats.frames++; this.stats.total += ft; if (ft > this.stats.max) this.stats.max = ft; if (ft > 8) this.stats.slow++;
    if (!this.emit && !busy) this.end();
  };
  Scene.prototype.frame = function (dt) {
    this.time += dt;
    var cfg = this.cfg;
    if (cfg.stopAfter > 0 && this.time > cfg.stopAfter && this.emit) this.emit = false;
    // Wind: a slow drift in the reading direction, and for snow the pointer's side of the screen.
    var target = this.windDir * 10 + Math.sin(this.time * 0.13) * 8 + Math.sin(this.time * 0.37 + 1.3) * 4;
    if (this.fx === EFFECTS.snow && this.ptr.on) target += (this.ptr.x / this.W - 0.5) * 2 * 70;
    this.wind += (target - this.wind) * Math.min(1, dt * 0.8);
    if (this.ptr.on && now() - this.ptr.t > 160) { this.ptr.vx *= 0.85; this.ptr.vy *= 0.85; }
    if (this.fx.gust) this.stepGusts(dt);
    var busy = this.sys ? this.sys.update(dt) : 0;
    return busy + this.stepPendulums(dt);
  };
  Scene.prototype.drawOnly = function () {
    var x = this.ctx;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, this.cv.width, this.cv.height);
    if (this.sys) this.sys.draw(x);
    x.setTransform(1, 0, 0, 1, 0, 0);
  };
  Scene.prototype.end = function () {
    this.stop(); this.ended = true;
    if (this.toggle) this.toggle.classList.add('is-done');
    this.root.classList.add('is-done');
    emit('yf:festive:end', { id: this.cfg.id, effect: this.cfg.effect });
  };

  // Spring gusts for the rose season: a front of wind that crosses the page.
  Scene.prototype.stepGusts = function (dt) {
    if (!this.nextGust) this.nextGust = this.time + R(1.5, 3);
    if (this.time > this.nextGust && this.emit) {
      this.gusts.push({ t: 0, x: this.windDir > 0 ? -200 : this.W + 200, v: this.windDir * R(260, 380) * (this.box ? 0.5 : 1), s: R(60, 110) * (this.box ? 0.6 : 1), life: R(3.5, 5) });
      this.nextGust = this.time + R(5, 9);
    }
    for (var i = this.gusts.length - 1; i >= 0; i--) {
      var g = this.gusts[i]; g.t += dt; g.x += g.v * dt;
      if (g.t > g.life) this.gusts.splice(i, 1);
    }
  };
  Scene.prototype.gustAt = function (x) {
    var f = 0;
    for (var i = 0; i < this.gusts.length; i++) {
      var g = this.gusts[i], e = Math.sin(Math.min(1, g.t / g.life) * Math.PI), dx = (x - g.x) / 320;
      f += this.windDir * g.s * e * Math.exp(-dx * dx);
    }
    return f;
  };

  // Hanging pieces: a damped pendulum each, lowered in on a spring, moved by breeze, pointer and scroll.
  Scene.prototype.stepPendulums = function (dt) {
    var P = this.pendulums; if (!P || !P.length) return 0;
    var moving = 0, ptr = this.ptr, top = this.box ? (this.hbDoc || 0) : (this.hbDoc || 0) - (w.pageYOffset || 0);
    var Wd = this.box ? this.host.clientWidth : this.W, rtl = this.cfg.rtl;
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; if (p.off) continue;
      if (p.delay > 0) { p.delay -= dt; moving++; continue; }
      p.dv += (-46 * p.drop - 9 * p.dv) * dt; p.drop += p.dv * dt;
      var breeze = this.emit ? (Math.sin(this.time * 0.7 + p.ph) * 0.6 + Math.sin(this.time * 1.9 + p.ph * 2) * 0.25) * 0.04 : 0;
      var acc = -p.w0 * p.w0 * (p.th - breeze) - 2 * p.z * p.w0 * p.om;
      if (ptr.on) {
        var startSide = p.end === !!rtl, px = startSide ? Wd * p.at : Wd * (1 - p.at), py = top + p.len + 40 * p.scale;
        var dx = ptr.x - px, dy = ptr.y - py;
        if (dx * dx + dy * dy < 4900) acc += clamp(ptr.vx, -600, 600) * 0.012;
      }
      p.om += acc * dt; p.th = clamp(p.th + p.om * dt, -0.6, 0.6);
      // Where the light form's centre is, for the light it casts (canvas).
      var sx = p.end === !!rtl ? Wd * p.at : Wd * (1 - p.at), dist = p.len + (p.kind === 'crescent' ? 27 : 50) * p.scale;
      p.bx = sx - Math.sin(p.th) * dist; p.by = top + p.drop * -(p.len + 120) + Math.cos(p.th) * dist;
      p.el.style.transform = 'translate3d(0,' + (p.drop * -(p.len + 120)).toFixed(1) + 'px,0) rotate(' + p.th.toFixed(4) + 'rad)';
      if (Math.abs(p.om) > 0.002 || Math.abs(p.drop) > 0.002 || this.emit) moving++;
    }
    return moving;
  };

  Scene.prototype.destroy = function () {
    this.dead = true; this.stop();
    if (this.watch) clearInterval(this.watch);
    if (this.io) this.io.disconnect();
    if (this.onMove) { this.moveTarget.removeEventListener('pointermove', this.onMove); this.leaveTarget.removeEventListener('pointerleave', this.onLeave); }
    if (this.onScroll) w.removeEventListener('scroll', this.onScroll);
    if (this.onHeaderMove) { var hd = this.header, hm = this.onHeaderMove; ['transitionrun', 'transitionend', 'transitioncancel'].forEach(function (t) { hd.removeEventListener(t, hm); }); }
    if (this.onResize) w.removeEventListener('resize', this.onResize);
    if (this.onVis) d.removeEventListener('visibilitychange', this.onVis);
    if (this.onReduce && mqReduce.removeEventListener) mqReduce.removeEventListener('change', this.onReduce);
    [this.root, this.hang, this.crest, this.toggle].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    if (!this.box) Array.prototype.forEach.call(d.querySelectorAll('.yf-fx-yielded'), function (n) { n.classList.remove('yf-fx-yielded'); });
    var i = API.scenes.indexOf(this); if (i >= 0) API.scenes.splice(i, 1);
  };

  /* ── public API ───────────────────────────────────────────────── */
  var API = {
    scenes: [],
    effects: Object.keys(EFFECTS),
    mount: function (host, cfg, opts) { var s = new Scene(host, cfg, opts); API.scenes.push(s); return s; },
    pause: function () { API.scenes.forEach(function (s) { s.setPaused(true); }); },
    play: function () { API.scenes.forEach(function (s) { s.setPaused(false); }); }
  };
  w.YFFestive = API;

  var cfg = w.yfFestive;
  if (!cfg || !cfg.effect) return;
  var boot = function () {
    if (!cfg.mobile && w.matchMedia && w.matchMedia('(max-width: 767px)').matches) return;
    API.site = API.mount(d.body, cfg, {});
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);
