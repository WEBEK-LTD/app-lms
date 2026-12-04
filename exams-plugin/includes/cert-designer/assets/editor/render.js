/* Yalla Certificate Designer: draws a v2 template as DOM (editor canvas, gallery thumbnails, preview).
 * This file is the reference for the template geometry (see class-schema.php):
 * x/w are percent of the canvas width W, y/h percent of its height H, every other length is
 * percent of W (CSS cqw, the paper is an inline-size container). Texts are only ever set with
 * textContent; picture addresses come from the server (attachments, the site logo, bundled assets). */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var SIZES = { a4: [210, 297], letter: [215.9, 279.4] };
  var SERIF = { amiri: 1, 'noto-naskh-arabic': 1, playfair: 1 };

  function wh(t) { var s = SIZES[t && t.size] || SIZES.a4; return t && t.orient === 'portrait' ? [s[0], s[1]] : [s[1], s[0]]; }
  // Font fallbacks as Fonts::chain() (PHP page and PDF): set from the screen's boot data.
  function family(key) {
    var all = (root.yallaCertDesigner && root.yallaCertDesigner.fontChains) || {};
    var chain = all[key] || [key, 'dejavu'];
    return chain.map(function (k) { return "'ycd-" + k + "'"; }).join(',') + ',' + (SERIF[key] ? 'Georgia,serif' : 'system-ui,Tahoma,sans-serif');
  }
  function div(cls) { var d = document.createElement('div'); if (cls) d.className = cls; return d; }
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]); });
    return e;
  }
  var VARS = ['student_name', 'course_title', 'exam_title', 'title', 'date', 'grade', 'score', 'code', 'instructor', 'signature', 'site_name', 'verify_url', 'issue_date_long'];
  /* Variables with their values; a known variable without a value becomes empty (like the PHP renderer). */
  // Same rule as Render\Layout::dark(): relative luminance under 0.18.
  function isDark(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return false;
    var l = 0, k = [0.2126, 0.7152, 0.0722];
    for (var i = 0; i < 3; i++) {
      var c = parseInt(m[1].substr(2 * i, 2), 16) / 255;
      l += k[i] * (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    }
    return l < 0.18;
  }

  function fill(text, vars) {
    text = String(text || '');
    if (!vars) return text;
    return text.replace(/\{([a-z_]+)\}/g, function (m, k) {
      if (Object.prototype.hasOwnProperty.call(vars, k) && vars[k] !== null && vars[k] !== undefined) return String(vars[k]);
      return VARS.indexOf(k) >= 0 ? '' : m;
    });
  }
  var ARABIC = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  function sorted(t) {
    return (t.elements || []).map(function (e, i) { return { e: e, i: i }; })
      .sort(function (a, b) { return ((a.e.z || 0) - (b.e.z || 0)) || (a.i - b.i); })
      .map(function (o) { return o.e; });
  }
  function url(u) { u = String(u || ''); return /^(https?:)?\/\//i.test(u) || u.charAt(0) === '/' ? u : ''; }

  /* A stand-in QR code (finder patterns + modules from the text), the real one is drawn on the issued certificate. */
  function qrMatrix(text) {
    var n = 25, m = [], i, j, h = 2166136261;
    text = String(text || 'yalla');
    for (i = 0; i < n; i++) { m.push([]); for (j = 0; j < n; j++) m[i].push(0); }
    for (i = 0; i < n * n; i++) {
      h ^= text.charCodeAt(i % text.length) + i; h = Math.imul(h, 16777619) >>> 0;
      m[Math.floor(i / n)][i % n] = (h >>> 7) & 1;
    }
    function finder(r, c) {
      for (var a = -1; a <= 7; a++) for (var b = -1; b <= 7; b++) {
        var rr = r + a, cc = c + b; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        var edge = a === 0 || a === 6 || b === 0 || b === 6, core = a >= 2 && a <= 4 && b >= 2 && b <= 4;
        m[rr][cc] = (a >= 0 && a <= 6 && b >= 0 && b <= 6 && (edge || core)) ? 1 : 0;
      }
    }
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
    for (i = 8; i < n - 8; i++) { m[6][i] = i % 2 ? 0 : 1; m[i][6] = i % 2 ? 0 : 1; }
    for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) m[18 + i][18 + j] = (Math.max(Math.abs(i), Math.abs(j)) !== 1) ? 1 : 0;
    return m;
  }
  function qr(e, text) {
    var m = qrMatrix(text), n = m.length, q = e.quiet ? 4 : 0, s = n + q * 2, d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) d += 'M' + (c + q) + ' ' + (r + q) + 'h1v1h-1z';
    var g = svg('svg', { viewBox: '0 0 ' + s + ' ' + s, preserveAspectRatio: 'xMidYMid meet', 'shape-rendering': 'crispEdges', 'class': 'ycd-fill' });
    if (e.bg) g.appendChild(svg('rect', { width: s, height: s, fill: e.bg }));
    g.appendChild(svg('path', { d: d, fill: e.color || '#141414' }));
    return g;
  }

  /* Seal: six badge styles in a 200 × 200 box; the text runs around the ring. */
  var STAR = 'M100 62l10.6 23.6 25.7 2.6-19.3 17.2 5.5 25.3L100 117.8 77.5 130.7l5.5-25.3-19.3-17.2 25.7-2.6z';
  /* A full circle that starts at the bottom and runs clockwise, so 50% of its length is the top. */
  function ringPath(r) { return 'M100 ' + (100 + r) + 'a' + r + ' ' + r + ' 0 1 1 0.01 0'; }
  function scallop(r, n, depth) {
    var d = '', i, a, rr;
    for (i = 0; i <= n * 2; i++) {
      a = Math.PI * i / n - Math.PI / 2; rr = i % 2 ? r - depth : r;
      d += (i ? 'L' : 'M') + (100 + rr * Math.cos(a)).toFixed(2) + ' ' + (100 + rr * Math.sin(a)).toFixed(2);
    }
    return d + 'z';
  }
  var sealUid = 0;
  function seal(e, vars, fam) {
    var c = e.color || '#B8862B', st = +e.style || 1, g = svg('svg', { viewBox: '0 0 200 200', preserveAspectRatio: 'xMidYMid meet', 'class': 'ycd-fill' });
    var id = 'ycd-seal-' + (++sealUid), textR = 70;
    if (st === 3) { // ribbons behind
      g.appendChild(svg('path', { d: 'M70 140 52 196l22-10 14 18 16-56z', fill: c, opacity: '.85' }));
      g.appendChild(svg('path', { d: 'M130 140l18 56-22-10-14 18-16-56z', fill: c, opacity: '.85' }));
    }
    if (st === 2 || st === 3) {
      g.appendChild(svg('path', { d: scallop(st === 3 ? 78 : 96, 24, 6), fill: c }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: st === 3 ? 64 : 80, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2 }));
      textR = st === 3 ? 0 : 66;
    } else if (st === 4) {
      g.appendChild(svg('path', { d: scallop(96, 16, 14), fill: c }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 72, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2 }));
      textR = 58;
    } else if (st === 5) {
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 94, fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-dasharray': '1 6', 'stroke-linecap': 'round' }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 86, fill: 'none', stroke: c, 'stroke-width': 1.5 }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 54, fill: 'none', stroke: c, 'stroke-width': 1.5 }));
    } else if (st === 6) {
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 94, fill: 'none', stroke: c, 'stroke-width': 6 }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 84, fill: 'none', stroke: c, 'stroke-width': 1.5 }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 52, fill: 'none', stroke: c, 'stroke-width': 1.5 }));
    } else {
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 95, fill: 'none', stroke: c, 'stroke-width': 3 }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 87, fill: 'none', stroke: c, 'stroke-width': 1 }));
      g.appendChild(svg('circle', { cx: 100, cy: 100, r: 54, fill: 'none', stroke: c, 'stroke-width': 1 }));
    }
    var light = st === 2 || st === 3 || st === 4;
    var star = svg('path', { d: STAR, fill: light ? '#FFFFFF' : c });
    if (st === 3) star.setAttribute('transform', 'translate(100 100) scale(1.25) translate(-100 -100)');
    g.appendChild(star);
    var text = fill(e.text, vars);
    if (text && textR) {
      /* Ring text: centred at the top, sized to fit 92% of the circumference.
         Arabic keeps its letters joined: no upper case, no letter spacing. */
      var ar = ARABIC.test(text), avail = 2 * Math.PI * textR * 0.92, fs = 15, track = ar ? 0 : 2;
      if (!ar) text = text.toUpperCase();
      var est = text.length * (fs * (ar ? 0.5 : 0.66) + track);
      if (est > avail) { fs = Math.max(6, fs * avail / est); track = ar ? 0 : track * fs / 15; est = text.length * (fs * (ar ? 0.5 : 0.66) + track); }
      g.appendChild(svg('path', { id: id, d: ringPath(textR), fill: 'none' }));
      var tx = svg('text', { fill: light ? '#FFFFFF' : c, 'font-size': fs.toFixed(2), 'font-weight': 700, 'letter-spacing': track ? track.toFixed(2) : null, 'text-anchor': 'middle', 'dominant-baseline': 'middle', style: 'font-family:' + fam });
      var tp = svg('textPath', { href: '#' + id, startOffset: '50%', textLength: est > avail ? avail.toFixed(1) : null, lengthAdjust: est > avail ? 'spacingAndGlyphs' : null });
      tp.textContent = text;
      tx.appendChild(tp); g.appendChild(tx);
    }
    return g;
  }

  /* Background patterns and frames are drawn in a box 1000 wide (units = thousandths of W). */
  function patternSvg(bg, H) {
    var p = bg.pattern, g = svg('svg', { viewBox: '0 0 1000 ' + H, preserveAspectRatio: 'none', 'class': 'ycd-layer', 'aria-hidden': 'true' });
    var grp = svg('g', { fill: 'none', stroke: bg.pattern_color || '#141414', opacity: ((+bg.pattern_opacity || 0) / 100).toFixed(2) });
    var d = '', x, y, k, i;
    if (p === 'dots') {
      grp.setAttribute('fill', bg.pattern_color || '#141414'); grp.setAttribute('stroke', 'none');
      for (y = 10; y < H; y += 20) for (x = 10; x < 1000; x += 20) d += 'M' + (x + 1.6) + ' ' + y + 'a1.6 1.6 0 1 0 -3.2 0a1.6 1.6 0 1 0 3.2 0';
      grp.appendChild(svg('path', { d: d }));
    } else if (p === 'lines') {
      for (k = -H; k < 1000; k += 14) d += 'M' + k + ' ' + H + 'L' + (k + H) + ' 0';
      grp.appendChild(svg('path', { d: d, 'stroke-width': 1 }));
    } else if (p === 'grid') {
      for (x = 25; x < 1000; x += 25) d += 'M' + x + ' 0V' + H;
      for (y = 25; y < H; y += 25) d += 'M0 ' + y + 'H1000';
      grp.appendChild(svg('path', { d: d, 'stroke-width': 0.8 }));
    } else if (p === 'guilloche' || p === 'waves') {
      var gu = p === 'guilloche', step = gu ? 60 : 24, amp = gu ? 18 : 5, lam = gu ? 120 : 80, n = gu ? 6 : 1;
      for (y = step / 2; y < H + step; y += step) {
        for (i = 0; i < n; i++) {
          var ph = 2 * Math.PI * i / n;
          d += 'M0 ' + (y + amp * Math.sin(ph)).toFixed(1);
          for (x = 5; x <= 1000; x += 5) d += 'L' + x + ' ' + (y + amp * Math.sin(2 * Math.PI * x / lam + ph)).toFixed(1);
        }
      }
      grp.appendChild(svg('path', { d: d, 'stroke-width': gu ? 0.6 : 0.8 }));
    }
    g.appendChild(grp);
    return g;
  }
  function frameSvg(f, H) {
    var g = svg('svg', { viewBox: '0 0 1000 ' + H, preserveAspectRatio: 'none', 'class': 'ycd-layer', 'aria-hidden': 'true' });
    var w = Math.max(0, +f.width || 0), o = (+f.inset || 0) * 10, c = f.color || '#141414';
    function box(off, sw) { var a = off + sw / 2; return svg('rect', { x: a, y: a, width: Math.max(0, 1000 - 2 * a), height: Math.max(0, H - 2 * a), fill: 'none', stroke: c, 'stroke-width': sw }); }
    function corners(off, sw, len) {
      var a = off + sw / 2, d = 'M' + a + ' ' + (a + len) + 'V' + a + 'H' + (a + len) +
        'M' + (1000 - a - len) + ' ' + a + 'H' + (1000 - a) + 'V' + (a + len) +
        'M' + (1000 - a) + ' ' + (H - a - len) + 'V' + (H - a) + 'H' + (1000 - a - len) +
        'M' + (a + len) + ' ' + (H - a) + 'H' + a + 'V' + (H - a - len);
      return svg('path', { d: d, fill: 'none', stroke: c, 'stroke-width': sw, 'stroke-linecap': 'square' });
    }
    if (!w || f.style === 'none') return g;
    if (f.style === 'thin') g.appendChild(box(o, w));
    else if (f.style === 'double') { g.appendChild(box(o, w)); g.appendChild(box(o + w * 2.5 + 4, Math.max(0.8, w / 3))); }
    else if (f.style === 'corners') g.appendChild(corners(o, w, 80));
    else if (f.style === 'inset') { g.appendChild(box(o, w)); g.appendChild(box(o + w + 6, Math.max(0.8, w / 4))); }
    else if (f.style === 'ornate') {
      var in2 = o + w * 2.5 + 4, s = 6 + w * 2;
      g.appendChild(box(o, w)); g.appendChild(box(in2, Math.max(0.8, w / 3))); g.appendChild(corners(in2 + 10, Math.max(0.8, w / 2), 50));
      [[o + w / 2, o + w / 2], [1000 - o - w / 2, o + w / 2], [1000 - o - w / 2, H - o - w / 2], [o + w / 2, H - o - w / 2]].forEach(function (p) {
        g.appendChild(svg('rect', { x: p[0] - s / 2, y: p[1] - s / 2, width: s, height: s, fill: c, transform: 'rotate(45 ' + p[0] + ' ' + p[1] + ')' }));
      });
    }
    return g;
  }

  function place(node, e) {
    var s = node.style;
    s.left = e.x + '%'; s.top = e.y + '%'; s.width = e.w + '%'; s.height = e.h + '%';
    s.transform = e.rot ? 'rotate(' + e.rot + 'deg)' : '';
    s.opacity = e.opacity === undefined ? '' : String(Math.max(0, Math.min(100, +e.opacity)) / 100);
  }

  function picture(e, src, opt) {
    var wrap = div('ycd-pic'), s = wrap.style;
    s.borderRadius = (+e.radius || 0) + 'cqw';
    if (+e.border_w) s.border = e.border_w + 'cqw solid ' + (e.border_c || '#141414');
    if (src) {
      var im = document.createElement('img');
      im.alt = ''; im.draggable = false; im.decoding = 'async';
      im.src = src;
      im.style.objectFit = e.fit === 'cover' ? 'cover' : 'contain';
      if (e.grayscale) im.style.filter = 'grayscale(1)';
      wrap.appendChild(im);
    } else if (opt.placeholders) {
      wrap.classList.add('is-empty');
    }
    return wrap;
  }

  function iconSvg(e, icons) {
    var d = icons && icons[e.name], vb = '0 -960 960 960', path = '';
    if (d && typeof d === 'object') { vb = d.vb || vb; path = (+e.fill && d.f) ? d.f : d.d; } else if (typeof d === 'string') path = d;
    if (!path && icons && +e.fill && icons[e.name + '-fill']) path = icons[e.name + '-fill'];
    var g = svg('svg', { viewBox: vb, preserveAspectRatio: 'xMidYMid meet', 'class': 'ycd-fill' });
    if (path) g.appendChild(svg('path', { d: path, fill: e.color || '#141414' }));
    else g.appendChild(svg('rect', { x: 0, y: vb.split(' ')[1], width: vb.split(' ')[2], height: vb.split(' ')[3], fill: 'none', stroke: e.color || '#141414', 'stroke-dasharray': '30 20', 'stroke-width': 12 }));
    return g;
  }

  /**
   * Draws a template.
   * @param {object} t   Template (v2).
   * @param {object} opt vars (null: show variables as written), logo, icons, qr (text), placeholders, editing (element id drawn raw).
   * @return {{paper: HTMLElement, nodes: object}}
   */
  function render(t, opt) {
    opt = opt || {};
    var size = wh(t), H = Math.round(1000 * size[1] / size[0]), bg = t.bg || {}, fonts = t.fonts || {};
    var paper = div('ycd-paper');
    paper.setAttribute('dir', 'ltr');
    paper.style.aspectRatio = size[0] + ' / ' + size[1];
    paper.style.background = bg.color || '#FFFFFF';
    paper.style.fontFamily = family(fonts.body || 'inter');
    var bgUrl = url(bg.image_url);
    if (bgUrl) {
      var bi = document.createElement('img');
      bi.className = 'ycd-layer ycd-bgimg'; bi.alt = ''; bi.draggable = false;
      bi.src = bgUrl;
      bi.style.objectFit = bg.image_fit === 'contain' ? 'contain' : 'cover';
      paper.appendChild(bi);
    }
    if (bg.pattern && bg.pattern !== 'none' && +bg.pattern_opacity > 0) paper.appendChild(patternSvg(bg, H));
    if (t.frame && t.frame.style && t.frame.style !== 'none') paper.appendChild(frameSvg(t.frame, H));
    var nodes = {}, sigs = (t.elements || []).filter(function (e) { return e.type === 'signature'; });
    var hasSig = sigs.some(function (e) { return e.id === 'sig'; }), firstSig = sigs.length ? sigs[0].id : '';
    sorted(t).forEach(function (e, idx) {
      if (e.hidden && !opt.showHidden) return;
      var n = div('ycd-el ycd-' + e.type);
      n.setAttribute('data-id', e.id);
      n.style.zIndex = String(10 + idx);
      if (e.hidden) n.classList.add('is-hidden');
      place(n, e);
      var vars = opt.editing === e.id ? null : opt.vars;
      if (e.type === 'text') {
        var tx = div('ycd-tx'), s = tx.style;
        n.style.justifyContent = e.valign === 'top' ? 'flex-start' : (e.valign === 'bottom' ? 'flex-end' : 'center');
        s.fontFamily = family(e.font || fonts.body || 'inter');
        s.fontSize = (+e.size || 2.4) + 'cqw';
        s.fontWeight = String(e.weight || 400);
        s.fontStyle = e.italic ? 'italic' : 'normal';
        s.color = e.color || '#141414';
        s.textAlign = e.align || 'center';
        s.lineHeight = String((+e.line || 120) / 100);
        s.letterSpacing = ((+e.spacing || 0) / 1000) + 'em';
        s.textTransform = e.upper ? 'uppercase' : 'none';
        tx.setAttribute('dir', e.dir === 'rtl' || e.dir === 'ltr' ? e.dir : 'auto');
        tx.textContent = fill(e.text, vars);
        n.appendChild(tx);
      } else if (e.type === 'image') {
        n.appendChild(picture(e, url(e.url), opt));
      } else if (e.type === 'logo') {
        n.appendChild(picture(e, url(opt.logo), opt));
      } else if (e.type === 'icon') {
        n.appendChild(iconSvg(e, opt.icons));
      } else if (e.type === 'rect' || e.type === 'ellipse') {
        var b = div('ycd-shape'), bs = b.style;
        bs.background = e.fill || 'transparent';
        if (e.stroke && +e.stroke_w) bs.border = e.stroke_w + 'cqw solid ' + e.stroke;
        bs.borderRadius = e.type === 'ellipse' ? '50%' : (+e.radius || 0) + 'cqw';
        n.appendChild(b);
      } else if (e.type === 'line') {
        var l = div('ycd-rule');
        l.style.borderTop = (+e.width || 0.15) + 'cqw ' + (e.style || 'solid') + ' ' + (e.color || '#141414');
        n.appendChild(l);
      } else if (e.type === 'qr') {
        n.appendChild(qr(e, opt.qr || (opt.vars && opt.vars.verify_url) || 'https://example.com/certificate/YL-0000'));
      } else if (e.type === 'signature') {
        // The main signature (id "sig", else the first one) without a picture of its own shows the site's signature.
        var main = e.id === 'sig' || (!hasSig && firstSig === e.id);
        var pic = picture({ fit: 'contain' }, url(e.url) || (main && !+e.attachment ? url(opt.signature) : ''), opt);
        pic.classList.add('ycd-sig-img');
        // Dark ink turns light on a dark page ("auto"), as the PDF and the public page do.
        if (e.invert === 'yes' || ((e.invert || 'auto') === 'auto' && isDark(bg.color))) pic.style.filter = 'invert(1)';
        n.appendChild(pic);
        var nm = fill(e.name, vars), rl = fill(e.role, vars);
        if (nm || rl || e.rule) {
          var cap = div('ycd-sig-cap'), cs = cap.style;
          cs.fontFamily = family(e.font || fonts.body || 'inter');
          cs.fontSize = (+e.size || 1.2) + 'cqw';
          cs.color = e.color || '#141414';
          if (e.rule) cs.borderTop = '0.08cqw solid ' + (e.color || '#141414');
          if (nm) { var a = div('ycd-sig-n'); a.setAttribute('dir', 'auto'); a.textContent = nm; cap.appendChild(a); }
          if (rl) { var r2 = div('ycd-sig-r'); r2.setAttribute('dir', 'auto'); r2.textContent = rl; cap.appendChild(r2); }
          n.appendChild(cap);
        }
      } else if (e.type === 'seal') {
        n.appendChild(seal(e, vars, family(e.font || fonts.head || 'inter')));
      }
      paper.appendChild(n);
      nodes[e.id] = n;
    });
    return { paper: paper, nodes: nodes, size: size };
  }

  root.YallaCertRender = { VARS: VARS, render: render, place: place, size: wh, family: family, fill: fill, sorted: sorted, seal: seal };
})(window);
