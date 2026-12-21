/*
 * Ruban — the satin ribbon (docs/RUBAN.md §4, §9 and §10).
 *
 * One engine for every ribbon on a Ruban page: the long ribbon behind the
 * home sections, the pieces in front of them (the phone wrap, the strings the
 * collection tags hang from) and the bows. A centreline runs through anchor
 * points taken from the layout. Along it the ribbon twists: it narrows where
 * it turns over and shows its deeper back face. Four lengthwise bands give it
 * the satin sheen, its ends can be cut in a V, and a warm shadow sits under
 * it. It unspools as the page scrolls, a light sweeps over it now and then,
 * and the bows tie themselves when they come into view.
 *
 * Markup (only the root and two anchors per run are needed):
 *   data-rb-ribbon-root             the box the ribbon is drawn in
 *   data-rb-runs='{"main":{…}}'     run options; with it the root starts by itself
 *   data-rb-anchor="main:3"         a point of the run "main", in order 3
 *   data-rb-at="0.5,0.5 0.9,0.2"    where on the element, in fractions of its
 *                                   box; several pairs make several points
 *   data-rb-dx / data-rb-dy         offsets in px: one value, or one per point
 *   data-rb-physical                keep the point where it is in RTL (it is
 *                                   mirrored otherwise)
 *   data-rb-hang="main"             hangs from that run on two strings…
 *   data-rb-hole="0.5,0"            …tied at this point of the element
 *   data-rb-bow="120"               a bow 120px wide, its knot on the element's centre
 *   data-rb-rotate="-8"             the bow's angle in degrees
 *   data-rb-after="phone"           the bow ties once that run has unspooled
 *   data-rb-ignore                  text inside is left out of YFRibbon.check()
 *
 * Script: YFRibbon.page(root, { runs: { main: { width: 30 } } }) returns a
 * controller; YFRibbon.strip(svg, points, opts) draws one ribbon in an SVG of
 * your own; YFRibbon.bowSVG(size) returns a bow as markup; YFRibbon.check(root)
 * lists the places where a ribbon crosses text. Events: rb:ribbon on the root
 * after each drawing, rb:unspooled when a run is all out, rb:hang on a hung
 * element, rb:tied on a bow.
 *
 * Vanilla, no library. The SVG is built with createElementNS and attributes
 * that hold numbers; nothing from the page is parsed as markup. Positions
 * come from the layout boxes, so reveal animations do not move the route.
 * With reduced motion everything shows its final state.
 */
(function () {
	'use strict';

	var d = document;
	var w = window;
	var NS = 'http://www.w3.org/2000/svg';
	var mq = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : null;
	var reduce = !mq || mq.matches;

	var STEP = 3;          // centreline sampling, px
	var SPAN = 2.6;        // the most a chunk may turn (rad), so one gradient can follow it
	var CHUNK = 900;       // the longest chunk, px
	var LIGHT = [0.42, 0.91]; // the direction the light sweeps in
	var BANDS = [[0, 0.25, -0.18], [0.25, 0.5, 0.12], [0.5, 0.75, 0.05], [0.75, 1, -0.22]];
	var FRONT = { d: [201, 74, 42], m: [255, 140, 94], l: [255, 206, 182] };
	var BACK = { d: [176, 58, 34], m: [236, 104, 66], l: [255, 170, 140] };
	var SHADOW_BACK = { dy: 12, blur: 9, color: '#E25F37', opacity: 0.22 };
	var SHADOW_FRONT = { dy: 10, blur: 8, color: '#B9401F', opacity: 0.3 };
	var STRINGS = ['#C99A86', '#B8836E'];
	var BOW_COLOURS = {
		L: ['#FFC6A8', '#FF9466', '#E85E37', '#C9472A'],
		R: ['#FFB892', '#FF8A5B', '#E25F37', '#B9401F'],
		T: ['#D9542F', '#FF9C72', '#E86A42'],
		K: ['#FFC2A3', '#F27447', '#C9472A'],
		shadeL: '#B9401F',
		shadeR: '#9E3418',
		hi: '#FFE0D0'
	};

	/* ── Helpers ──────────────────────────────────────────────────── */
	function on(el, ev, fn, opt) { if (el) { el.addEventListener(ev, fn, opt || false); } }
	function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
	function ready(fn) { if (d.readyState !== 'loading') { fn(); } else { on(d, 'DOMContentLoaded', fn); } }
	function num(v, def) { v = parseFloat(v); return isFinite(v) ? v : def; }
	function r1(v) { return Math.round(v * 10) / 10; }
	function r4(v) { return Math.round(v * 10000) / 10000; }
	function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
	function motion() {
		if (reduce) { return false; }
		if (d.documentElement.getAttribute('data-rb-motion') === 'off') { return false; }
		return !(w.rbConfig && w.rbConfig.motion === false);
	}
	var uid = 0;
	function nid(p) { uid += 1; return 'rb' + p + uid.toString(36); }

	function svgEl(tag, attrs, parent) {
		var n = d.createElementNS(NS, tag);
		if (attrs) {
			for (var k in attrs) {
				if (own(attrs, k) && attrs[k] !== null && attrs[k] !== undefined) { n.setAttribute(k, String(attrs[k])); }
			}
		}
		if (parent) { parent.appendChild(n); }
		return n;
	}
	function emit(target, name, detail) {
		var e;
		try {
			e = new CustomEvent(name, { bubbles: true, detail: detail || {} });
		} catch (x) {
			e = d.createEvent('CustomEvent');
			e.initCustomEvent(name, true, false, detail || {});
		}
		target.dispatchEvent(e);
	}
	function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
	function hex(c) {
		var s = '#';
		for (var i = 0; i < 3; i++) {
			var v = clamp(Math.round(c[i]), 0, 255);
			s += (v < 16 ? '0' : '') + v.toString(16);
		}
		return s;
	}
	function parseColour(s) {
		s = String(s || '').trim();
		var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
		if (m) {
			var h = m[1];
			if (h.length === 3) { h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
			return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
		}
		m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(s);
		return m ? [+m[1], +m[2], +m[3]] : null;
	}
	function pairs(s) {
		var out = [];
		String(s || '').trim().split(/\s+/).forEach(function (p) {
			var xy = p.split(',');
			if (xy.length === 2 && isFinite(parseFloat(xy[0])) && isFinite(parseFloat(xy[1]))) { out.push([parseFloat(xy[0]), parseFloat(xy[1])]); }
		});
		return out;
	}
	function nums(s) {
		var out = [];
		String(s || '').trim().split(/\s+/).forEach(function (p) { if (isFinite(parseFloat(p))) { out.push(parseFloat(p)); } });
		return out;
	}
	function pick(list, k) {
		if (!list.length) { return 0; }
		if (list.length === 1) { return list[0]; }
		return list[k] !== undefined ? list[k] : 0;
	}

	/* ── Colour ───────────────────────────────────────────────────── */
	// The palette is a token: --rb-ribbon-dark, --rb-ribbon-mid and
	// --rb-ribbon-light set the front face, the back face follows them;
	// --rb-ribbon-width sets the base width (30px).
	function palette(node) {
		var cs = w.getComputedStyle(node);
		var dk = parseColour(cs.getPropertyValue('--rb-ribbon-dark'));
		var md = parseColour(cs.getPropertyValue('--rb-ribbon-mid'));
		var lt = parseColour(cs.getPropertyValue('--rb-ribbon-light'));
		var base = clamp(num(cs.getPropertyValue('--rb-ribbon-width'), 30), 8, 80);
		if (!dk || !md || !lt) { return { front: FRONT, back: BACK, base: base, custom: false }; }
		var deep = mix(dk, [40, 8, 16], 0.25);
		return {
			front: { d: dk, m: md, l: lt },
			back: { d: mix(dk, deep, 0.55), m: mix(md, dk, 0.3), l: mix(lt, md, 0.45) },
			base: base,
			custom: true
		};
	}
	function shade(F, v) { return v < 0.5 ? mix(F.d, F.m, v * 2) : mix(F.m, F.l, (v - 0.5) * 2); }
	function bowColours(p) {
		if (!p || !p.custom) { return BOW_COLOURS; }
		var f = p.front;
		var b = p.back;
		return {
			L: [hex(mix(f.l, f.m, 0.25)), hex(f.m), hex(mix(f.m, f.d, 0.55)), hex(f.d)],
			R: [hex(mix(f.l, f.m, 0.45)), hex(f.m), hex(mix(f.m, f.d, 0.6)), hex(b.d)],
			T: [hex(mix(f.m, f.d, 0.7)), hex(mix(f.m, f.l, 0.2)), hex(mix(f.m, f.d, 0.35))],
			K: [hex(mix(f.l, f.m, 0.3)), hex(mix(f.m, f.d, 0.3)), hex(f.d)],
			shadeL: hex(b.d),
			shadeR: hex(mix(b.d, [0, 0, 0], 0.15)),
			hi: hex(mix(f.l, [255, 255, 255], 0.5))
		};
	}

	/* ── Geometry ─────────────────────────────────────────────────── */
	// A Catmull-Rom centreline through the points, sampled every `step` px.
	function spline(P, step) {
		var out = [];
		for (var i = 0; i < P.length - 1; i++) {
			var p0 = P[i - 1] || P[i];
			var p1 = P[i];
			var p2 = P[i + 1];
			var p3 = P[i + 2] || P[i + 1];
			var n = Math.max(2, Math.ceil(Math.sqrt((p2[0] - p1[0]) * (p2[0] - p1[0]) + (p2[1] - p1[1]) * (p2[1] - p1[1])) / step));
			for (var k = 0; k < n; k++) {
				var t = k / n;
				var t2 = t * t;
				var t3 = t2 * t;
				out.push([
					0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
					0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
				]);
			}
		}
		out.push(P[P.length - 1]);
		return out;
	}

	// Samples, normals, length so far, the twist (cos of the turn) and the
	// half-width at each sample; then the chunks it is drawn in.
	function geometry(P, o) {
		var raw = spline(P, STEP);
		var S = [raw[0]];
		for (var q = 1; q < raw.length; q++) {
			var last = S[S.length - 1];
			if (Math.abs(raw[q][0] - last[0]) + Math.abs(raw[q][1] - last[1]) > 0.01) { S.push(raw[q]); }
		}
		var n = S.length;
		if (n < 3) { return null; }
		var X = [], Y = [], NX = [], NY = [], A = [], C = [], HW = [];
		var W = o.width, rate = o.rate, ph0 = o.phase, wob = o.wobble;
		var acc = 0, pnx = 0, pny = -1;
		for (var i = 0; i < n; i++) {
			var a = S[i > 0 ? i - 1 : 0];
			var b = S[i < n - 1 ? i + 1 : n - 1];
			var tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.sqrt(tx * tx + ty * ty);
			var nx = pnx, ny = pny;
			if (tl > 1e-6) { nx = -ty / tl; ny = tx / tl; }
			pnx = nx;
			pny = ny;
			if (i > 0) {
				var ex = S[i][0] - S[i - 1][0], ey = S[i][1] - S[i - 1][1];
				acc += Math.sqrt(ex * ex + ey * ey);
			}
			var c = Math.cos(ph0 + acc * rate + wob * Math.sin(acc / 430 + ph0));
			X.push(S[i][0]);
			Y.push(S[i][1]);
			NX.push(nx);
			NY.push(ny);
			A.push(acc);
			C.push(c);
			HW.push(W / 2 * (0.1 + 0.9 * Math.abs(c)));
		}
		if (acc < 4) { return null; }
		var G = { n: n, X: X, Y: Y, NX: NX, NY: NY, A: A, C: C, HW: HW, len: acc, W: W };
		G.chunks = chunks(G);
		var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
		for (i = 0; i < n; i++) {
			x0 = Math.min(x0, X[i] - HW[i]);
			x1 = Math.max(x1, X[i] + HW[i]);
			y0 = Math.min(y0, Y[i] - HW[i]);
			y1 = Math.max(y1, Y[i] + HW[i]);
		}
		G.box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
		return G;
	}

	// A chunk keeps one face, turns less than SPAN and is at most CHUNK long,
	// so a single linear gradient along a fixed axis can shade each band.
	function chunks(G) {
		var n = G.n, X = G.X, Y = G.Y, C = G.C, A = G.A, out = [];
		function face(i) { return C[i] + C[i + 1] >= 0 ? 1 : -1; }
		function ang(i) { return Math.atan2(Y[i + 1] - Y[i], X[i + 1] - X[i]); }
		var start = 0, f0 = face(0), th = ang(0), lo = th, hi = th;
		for (var i = 1; i < n - 1; i++) {
			var f = face(i), t = ang(i);
			while (t - th > Math.PI) { t -= 2 * Math.PI; }
			while (t - th < -Math.PI) { t += 2 * Math.PI; }
			th = t;
			var nlo = Math.min(lo, t), nhi = Math.max(hi, t);
			if (f !== f0 || nhi - nlo > SPAN || A[i] - A[start] > CHUNK) {
				out.push({ a: start, b: i, face: f0, lo: lo, hi: hi });
				start = i;
				f0 = f;
				lo = t;
				hi = t;
			} else {
				lo = nlo;
				hi = nhi;
			}
		}
		out.push({ a: start, b: n - 1, face: f0, lo: lo, hi: hi });
		return out;
	}

	function seek(A, s) {
		var lo = 0, hi = A.length - 2;
		if (hi < 0) { return 0; }
		while (lo < hi) {
			var m = (lo + hi + 1) >> 1;
			if (A[m] <= s) { lo = m; } else { hi = m - 1; }
		}
		return lo;
	}
	// Position, normal and half-width at length s (straight on past the ends).
	function at(G, s) {
		var n = G.n, A = G.A, i, j, t, e, tx, ty, tl;
		if (s <= 0 || s >= G.len) {
			var end = s >= G.len;
			i = end ? n - 1 : 0;
			j = end ? n - 2 : 1;
			tx = G.X[i] - G.X[j];
			ty = G.Y[i] - G.Y[j];
			tl = Math.sqrt(tx * tx + ty * ty) || 1;
			e = end ? s - G.len : -s;
			return { x: G.X[i] + tx / tl * e, y: G.Y[i] + ty / tl * e, nx: G.NX[i], ny: G.NY[i], hw: G.HW[i] };
		}
		i = seek(A, s);
		j = Math.min(i + 1, n - 1);
		t = A[j] > A[i] ? (s - A[i]) / (A[j] - A[i]) : 0;
		var nx = G.NX[i] + (G.NX[j] - G.NX[i]) * t, ny = G.NY[i] + (G.NY[j] - G.NY[i]) * t;
		var nl = Math.sqrt(nx * nx + ny * ny) || 1;
		return {
			x: G.X[i] + (G.X[j] - G.X[i]) * t,
			y: G.Y[i] + (G.Y[j] - G.Y[i]) * t,
			nx: nx / nl,
			ny: ny / nl,
			hw: G.HW[i] + (G.HW[j] - G.HW[i]) * t
		};
	}
	// A point across the ribbon: u = 0 is one edge, 1 the other.
	function across(G, s, u) {
		var p = at(G, s), k = p.hw * (1 - 2 * u);
		return [p.x + p.nx * k, p.y + p.ny * k];
	}
	// A point at a fixed distance from the centreline.
	function beside(G, s, off) {
		var p = at(G, s);
		return [p.x + p.nx * off, p.y + p.ny * off];
	}

	// Ramer–Douglas–Peucker: the edges of a band need far fewer points than
	// the samples it was computed from.
	function simplify(p, eps) {
		var n = p.length;
		if (n < 3) { return p; }
		var keep = [];
		keep[0] = true;
		keep[n - 1] = true;
		var stack = [[0, n - 1]];
		while (stack.length) {
			var seg = stack.pop(), a = seg[0], b = seg[1];
			var ax = p[a][0], ay = p[a][1], dx = p[b][0] - ax, dy = p[b][1] - ay;
			var len = Math.sqrt(dx * dx + dy * dy), md = -1, mi = -1;
			for (var i = a + 1; i < b; i++) {
				var dd = len > 1e-9 ? Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / len : Math.abs(p[i][0] - ax) + Math.abs(p[i][1] - ay);
				if (dd > md) {
					md = dd;
					mi = i;
				}
			}
			if (md > eps) {
				keep[mi] = true;
				stack.push([a, mi], [mi, b]);
			}
		}
		var out = [];
		for (var k = 0; k < n; k++) { if (keep[k]) { out.push(p[k]); } }
		return out;
	}
	// The edge u of the ribbon from length sa to sb.
	function edge(G, u, sa, sb) {
		var A = G.A, n = G.n, k = 1 - 2 * u, pts = [across(G, sa, u)];
		for (var i = Math.max(0, seek(A, sa)); i < n && A[i] < sb; i++) {
			if (A[i] > sa) { pts.push([G.X[i] + G.NX[i] * G.HW[i] * k, G.Y[i] + G.NY[i] * G.HW[i] * k]); }
		}
		pts.push(across(G, sb, u));
		return simplify(pts, 0.25);
	}
	function poly(pts) {
		var s = [];
		for (var i = 0; i < pts.length; i++) { s.push((i ? 'L' : 'M') + r1(pts[i][0]) + ' ' + r1(pts[i][1])); }
		return s.join('') + 'Z';
	}
	function line(pts) {
		var s = [];
		for (var i = 0; i < pts.length; i++) { s.push((i ? 'L' : 'M') + r1(pts[i][0]) + ' ' + r1(pts[i][1])); }
		return s.join('');
	}

	/* ── Painting ─────────────────────────────────────────────────── */
	// Keep only the gradient stops that a straight blend cannot stand in for.
	function stopsNeeded(o, c, tol) {
		var n = o.length, out = [0], a = 0;
		for (var j = 2; j < n; j++) {
			var oa = o[a], dn = o[j] - oa, ok = true;
			for (var k = a + 1; k < j && ok; k++) {
				var t = dn > 1e-9 ? (o[k] - oa) / dn : 0;
				for (var q = 0; q < 3; q++) {
					if (Math.abs(c[a][q] + (c[j][q] - c[a][q]) * t - c[k][q]) > tol) {
						ok = false;
						break;
					}
				}
			}
			if (!ok) {
				out.push(j - 1);
				a = j - 1;
			}
		}
		if (n > 1) { out.push(n - 1); }
		return out;
	}
	// One gradient per band along the chunk's axis (the middle of the
	// directions it takes), with the satin shading of the reference drawing.
	function paints(G, ch, defs, idp, pal) {
		var a = ch.a, b = ch.b, X = G.X, Y = G.Y, C = G.C;
		var mid = (ch.lo + ch.hi) / 2, ux = Math.cos(mid), uy = Math.sin(mid);
		var idx = [], P = [], i, k;
		for (i = a; i < b; i += 2) { idx.push(i); }
		idx.push(b);
		var x0 = X[a], y0 = Y[a], last = -Infinity;
		for (k = 0; k < idx.length; k++) {
			var p = (X[idx[k]] - x0) * ux + (Y[idx[k]] - y0) * uy;
			if (p < last) { p = last; }
			P.push(p);
			last = p;
		}
		var p0 = P[0], p1 = P[P.length - 1], span = p1 - p0;
		var O = P.map(function (v) { return span > 0 ? (v - p0) / span : 0; });
		var F = ch.face > 0 ? pal.front : pal.back, out = [];
		for (var j = 0; j < 4; j++) {
			var sh = BANDS[j][2] * ch.face, cols = [];
			for (k = 0; k < idx.length; k++) { cols.push(shade(F, clamp(Math.pow(Math.abs(C[idx[k]]), 0.8) + sh, 0, 1))); }
			if (span < 2) {
				out.push(hex(cols[cols.length >> 1]));
				continue;
			}
			var keep = stopsNeeded(O, cols, 2);
			var gid = idp + j;
			var lg = svgEl('linearGradient', {
				id: gid,
				gradientUnits: 'userSpaceOnUse',
				x1: r1(x0 + ux * p0),
				y1: r1(y0 + uy * p0),
				x2: r1(x0 + ux * p1),
				y2: r1(y0 + uy * p1)
			}, defs);
			for (var q = 0; q < keep.length; q++) { svgEl('stop', { offset: r4(O[keep[q]]), 'stop-color': hex(cols[keep[q]]) }, lg); }
			out.push('url(#' + gid + ')');
		}
		return out;
	}
	function chunkBox(G, ch) {
		var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
		for (var i = ch.a; i <= ch.b; i++) {
			x0 = Math.min(x0, G.X[i] - G.HW[i]);
			x1 = Math.max(x1, G.X[i] + G.HW[i]);
			y0 = Math.min(y0, G.Y[i] - G.HW[i]);
			y1 = Math.max(y1, G.Y[i] + G.HW[i]);
		}
		return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
	}
	function shadowFilter(defs, id, bb, sh) {
		var m = sh.blur * 3 + 4;
		var f = svgEl('filter', {
			id: id,
			filterUnits: 'userSpaceOnUse',
			x: r1(bb.x - m),
			y: r1(bb.y - m + Math.min(0, sh.dy)),
			width: r1(bb.w + 2 * m),
			height: r1(bb.h + 2 * m + Math.abs(sh.dy)),
			'color-interpolation-filters': 'sRGB'
		}, defs);
		svgEl('feDropShadow', { dx: 0, dy: sh.dy, stdDeviation: sh.blur, 'flood-color': sh.color, 'flood-opacity': sh.opacity }, f);
	}
	function sheenGradient(defs, id) {
		var g = svgEl('linearGradient', {
			id: id,
			gradientUnits: 'userSpaceOnUse',
			x1: 0,
			y1: 0,
			x2: r1(LIGHT[0] * 700),
			y2: r1(LIGHT[1] * 700),
			gradientTransform: 'translate(0 -100000)'
		}, defs);
		[[0, 0], [0.34, 0], [0.5, 0.62], [0.66, 0], [1, 0]].forEach(function (s) {
			svgEl('stop', { offset: s[0], 'stop-color': '#fff', 'stop-opacity': s[1] }, g);
		});
		return g;
	}

	/* ── A run: one ribbon, drawn in chunks, revealed from a head ─── */
	function Run(name, G, o, parent, defs, pal, sheenId) {
		var len = G.len, D = o.width * 0.95;
		var ns = o.notch === 'start' || o.notch === 'both';
		var ne = o.notch === 'end' || o.notch === 'both';
		var id = nid('r');
		this.name = name;
		this.G = G;
		this.o = o;
		this.len = len;
		this.W = o.width;
		this.D = D;
		this.h = -1;
		this.hangers = [];
		this.box = G.box;
		this.g = svgEl('g', { 'class': 'rb-run', 'data-rb-run': name }, parent);
		this.clipRef = 'url(#' + id + 'c)';
		this.clipPath = svgEl('path', { d: 'M0 0' }, svgEl('clipPath', { id: id + 'c', clipPathUnits: 'userSpaceOnUse' }, defs));
		this.chunks = [];
		// The V cut: the inner bands stop short of the outer ones.
		var bands = BANDS.map(function (bd) {
			var t0 = D * (1 - Math.abs(2 * bd[0] - 1)), t1 = D * (1 - Math.abs(2 * bd[1] - 1));
			return { u0: bd[0], u1: bd[1], a0: ns ? t0 : 0, a1: ns ? t1 : 0, b0: len - (ne ? t0 : 0), b1: len - (ne ? t1 : 0) };
		});
		var count = G.chunks.length;
		for (var k = 0; k < count; k++) {
			var ch = G.chunks[k], s0 = G.A[ch.a], s1 = G.A[ch.b], ov = k ? 1.5 : 0;
			var cg = svgEl('g', { 'class': 'rb-chunk', visibility: 'hidden' }, this.g);
			var host = cg;
			if (o.shadow) {
				shadowFilter(defs, id + 'f' + k, chunkBox(G, ch), o.shadow);
				host = svgEl('g', { filter: 'url(#' + id + 'f' + k + ')' }, cg);
			}
			var bg = svgEl('g', null, host);
			var fill = paints(G, ch, defs, id + 'g' + k + '_', pal);
			for (var j = 0; j < 4; j++) {
				var B = bands[j];
				var e0a = Math.max(s0 - ov, B.a0), e0b = Math.min(s1, B.b0), e1a = Math.max(s0 - ov, B.a1), e1b = Math.min(s1, B.b1);
				if (e0b - e0a < 0.3 || e1b - e1a < 0.3) { continue; }
				svgEl('path', {
					d: poly(edge(G, B.u0, e0a, e0b).concat(edge(G, B.u1, e1a, e1b).reverse())),
					fill: fill[j],
					stroke: fill[j],
					'stroke-width': 0.6,
					'stroke-linejoin': 'round'
				}, bg);
			}
			var sp = null;
			if (sheenId) {
				var outl = [];
				if (ns && k === 0) { outl.push(across(G, D, 0.5)); }
				outl = outl.concat(edge(G, 0, s0 - ov, s1));
				if (ne && k === count - 1) { outl.push(across(G, len - D, 0.5)); }
				outl = outl.concat(edge(G, 1, s0 - ov, s1).reverse());
				sp = svgEl('path', { d: poly(outl), fill: 'url(#' + sheenId + ')', opacity: ch.face > 0 ? 1 : 0.45, 'class': 'rb-sheen' }, cg);
			}
			this.chunks.push({ s0: s0, s1: s1, g: cg, bands: bg, sheen: sp, st: 0 });
		}
	}
	Run.prototype.end = function () { return this.len + this.D; };
	// Show the ribbon up to length h: chunks behind the head show whole, the
	// chunks under it are clipped to a V-cut leading end, the rest wait.
	Run.prototype.head = function (h) {
		var D = this.D, end = this.end();
		h = clamp(h, 0, end);
		if (Math.abs(h - this.h) < 0.05 && h < end) { return false; }
		this.h = h;
		var from = Infinity;
		for (var i = 0; i < this.chunks.length; i++) {
			var ch = this.chunks[i];
			var st = h >= end || ch.s1 <= h - D - 1 ? 2 : (ch.s0 >= h ? 0 : 1);
			if (st === 1 && ch.s0 < from) { from = ch.s0; }
			if (st !== ch.st) {
				ch.g.setAttribute('visibility', st ? 'visible' : 'hidden');
				if (st === 1) {
					ch.bands.setAttribute('clip-path', this.clipRef);
					if (ch.sheen) { ch.sheen.setAttribute('clip-path', this.clipRef); }
				} else {
					ch.bands.removeAttribute('clip-path');
					if (ch.sheen) { ch.sheen.removeAttribute('clip-path'); }
				}
				ch.st = st;
			}
		}
		if (from < Infinity) { this.clipPath.setAttribute('d', this.clipD(from, h)); }
		for (var k = 0; k < this.hangers.length; k++) {
			var H = this.hangers[k];
			if (!H.on && h >= H.s + D * 0.5) { hangOn(H, true); }
		}
		return true;
	};
	Run.prototype.clipD = function (from, h) {
		var G = this.G, k = this.W / 2 + 3, start = from - 6;
		var tip = Math.min(h, this.len + 2), apex = Math.max(start, Math.min(h - this.D, this.len + 2));
		var L = [], R = [];
		for (var s = start; s < tip; s += 6) {
			L.push(beside(G, s, k));
			R.push(beside(G, s, -k));
		}
		L.push(beside(G, tip, k));
		R.push(beside(G, tip, -k));
		L.push(beside(G, apex, 0));
		return poly(L.concat(R.reverse()));
	};
	Run.prototype.remove = function () {
		if (this.g.parentNode) { this.g.parentNode.removeChild(this.g); }
	};

	/* ── Hangers: two strings and a knot from a run to an element ──── */
	function hangOn(H, animate) {
		H.on = true;
		H.g.setAttribute('visibility', 'visible');
		var el = H.el;
		el.classList.remove('rb-hang-wait');
		if (!animate || !motion() || !H.knot.animate) {
			el.classList.add('is-hung');
			emit(el, 'rb:hang', { run: H.run });
			return;
		}
		H.strands.forEach(function (p, i) {
			var len = p.getTotalLength ? p.getTotalLength() : 200;
			p.style.strokeDasharray = r1(len) + 'px ' + r1(len + 4) + 'px';
			var a = p.animate([{ strokeDashoffset: r1(len) + 'px' }, { strokeDashoffset: '0px' }], { duration: 720, delay: i * 70, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
			a.onfinish = function () { p.style.strokeDasharray = ''; };
		});
		H.knot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out', fill: 'backwards' });
		w.setTimeout(function () {
			el.classList.add('is-hung');
			emit(el, 'rb:hang', { run: H.run });
		}, 420);
	}

	/* ── Bows ─────────────────────────────────────────────────────── */
	var BOW_VIEW = '-130 -90 260 240';
	var KNOT_Y = 94 / 240; // where the knot sits in the drawing's height
	function linear(defs, id, x1, y1, x2, y2, stops) {
		var g = svgEl('linearGradient', { id: id, x1: x1, y1: y1, x2: x2, y2: y2 }, defs);
		stops.forEach(function (s) { svgEl('stop', { offset: s[0], 'stop-color': s[1] }, g); });
	}
	// The one bow drawing: two loops with an inner shadow and a highlight, a
	// knot and two V-cut tails. Its knot is at (0, 4).
	function bowInto(svg, c, id) {
		var defs = svgEl('defs', null, svg);
		linear(defs, id + 'L', 0, 0, 1, 1, [[0, c.L[0]], [0.35, c.L[1]], [0.7, c.L[2]], [1, c.L[3]]]);
		linear(defs, id + 'R', 1, 0, 0, 1, [[0, c.R[0]], [0.4, c.R[1]], [0.75, c.R[2]], [1, c.R[3]]]);
		linear(defs, id + 'T', 0, 0, 1, 0, [[0, c.T[0]], [0.45, c.T[1]], [1, c.T[2]]]);
		var rg = svgEl('radialGradient', { id: id + 'K', cx: 0.4, cy: 0.35, r: 0.7 }, defs);
		[[0, c.K[0]], [0.6, c.K[1]], [1, c.K[2]]].forEach(function (s) { svgEl('stop', { offset: s[0], 'stop-color': s[1] }, rg); });
		var tails = svgEl('g', { 'class': 'rb-bow__tails' }, svg);
		svgEl('path', { d: 'M-6 10C-22 50-44 96-64 132L-40 124L-30 146C-14 104 4 56 12 14Z', fill: 'url(#' + id + 'T)' }, tails);
		svgEl('path', { d: 'M6 10C26 46 50 88 80 120L54 122L52 146C30 104 10 60-10 16Z', fill: 'url(#' + id + 'T)', opacity: 0.95 }, tails);
		var left = svgEl('g', { 'class': 'rb-bow__loop rb-bow__loop--start' }, svg);
		svgEl('path', { d: 'M0 4C-30-62-126-84-118-22C-112 22-50 26 0 4Z', fill: 'url(#' + id + 'L)' }, left);
		svgEl('path', { d: 'M-8 0C-40-40-92-50-96-24C-74-6-38 2-8 0Z', fill: c.shadeL, opacity: 0.38 }, left);
		svgEl('path', { d: 'M-20-30C-50-56-90-58-104-40', stroke: c.hi, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: 0.55 }, left);
		var right = svgEl('g', { 'class': 'rb-bow__loop rb-bow__loop--end' }, svg);
		svgEl('path', { d: 'M0 4C30-62 126-84 118-22C112 22 50 26 0 4Z', fill: 'url(#' + id + 'R)' }, right);
		svgEl('path', { d: 'M8 0C40-40 92-50 96-24C74-6 38 2 8 0Z', fill: c.shadeR, opacity: 0.38 }, right);
		svgEl('path', { d: 'M24-34C54-58 92-56 106-36', stroke: c.hi, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: 0.5 }, right);
		var knot = svgEl('g', { 'class': 'rb-bow__knot' }, svg);
		svgEl('ellipse', { cx: 0, cy: 4, rx: 21, ry: 25, fill: 'url(#' + id + 'K)' }, knot);
		svgEl('path', { d: 'M-12-12C-4-18 6-18 12-10', stroke: c.hi, 'stroke-width': 3, fill: 'none', opacity: 0.6 }, knot);
		return { tails: tails, left: left, right: right, knot: knot };
	}
	function bowSVG(size) {
		size = clamp(num(size, 120), 8, 2000);
		var svg = svgEl('svg', { viewBox: BOW_VIEW, width: r1(size), height: r1(size * 240 / 260), 'aria-hidden': 'true', focusable: 'false' });
		bowInto(svg, BOW_COLOURS, nid('s'));
		return new XMLSerializer().serializeToString(svg);
	}

	var bows = [];
	var bowIO = null;
	function bowFor(host) {
		for (var i = 0; i < bows.length; i++) { if (bows[i].host === host) { return bows[i]; } }
		return null;
	}
	function makeBow(host) {
		if (!host || host.nodeType !== 1) { return null; }
		var B = bowFor(host);
		if (B) { return B; }
		var size = clamp(num(host.getAttribute('data-rb-bow'), 120), 8, 2000);
		var rot = clamp(num(host.getAttribute('data-rb-rotate'), 0), -360, 360);
		if (w.getComputedStyle(host).position === 'static') { host.style.position = 'relative'; }
		var svg = svgEl('svg', { viewBox: BOW_VIEW, width: r1(size), height: r1(size * 240 / 260), 'aria-hidden': 'true', focusable: 'false', 'class': 'rb-bow' });
		var ky = r4(KNOT_Y * 100) + '%';
		var s = svg.style;
		s.position = 'absolute';
		s.left = '50%';
		s.top = '50%';
		s.width = r1(size) + 'px';
		s.height = r1(size * 240 / 260) + 'px';
		s.maxWidth = 'none';
		s.maxHeight = 'none';
		s.overflow = 'visible';
		s.pointerEvents = 'none';
		s.transformOrigin = '50% ' + ky;
		s.transform = 'translate(-50%,-' + ky + ') rotate(' + rot + 'deg)';
		var parts = bowInto(svg, bowColours(palette(host)), nid('b'));
		host.appendChild(svg);
		host.setAttribute('data-rb-bow-ready', '1');
		B = { host: host, svg: svg, parts: parts, tied: false, idle: [], after: host.getAttribute('data-rb-after') || '', seen: false };
		bows.push(B);
		if (!motion() || !svg.animate) {
			B.tied = true;
			host.classList.add('is-tied');
			return B;
		}
		[parts.tails, parts.left, parts.right, parts.knot].forEach(function (p) { p.style.opacity = '0'; });
		if (!bowIO && 'IntersectionObserver' in w) {
			bowIO = new IntersectionObserver(function (es) {
				es.forEach(function (e) {
					var b = bowFor(e.target);
					if (!b) { return; }
					b.seen = e.isIntersecting;
					if (e.isIntersecting) { maybeTie(b); }
					b.idle.forEach(function (a) { if (e.isIntersecting) { a.play(); } else { a.pause(); } });
				});
			}, { threshold: 0.3 });
		}
		if (bowIO) { bowIO.observe(host); } else { tie(B); }
		return B;
	}
	function runState(name) {
		var known = false, done = false;
		ctrls.forEach(function (c) {
			if (c.runs[name]) {
				known = true;
				if (c.state[name] && c.state[name].done) { done = true; }
			}
		});
		return known ? (done ? 'done' : 'running') : 'none';
	}
	function maybeTie(B) {
		if (B.tied) { return; }
		if (B.after && runState(B.after) === 'running') { return; }
		tie(B);
	}
	function part(node, frames, dur, delay, done) {
		node.style.transformOrigin = '0px 0px';
		node.style.transformBox = 'view-box';
		var a = node.animate(frames, { duration: dur, delay: delay, fill: 'backwards' });
		node.style.opacity = '';
		if (done) { a.onfinish = done; }
		return a;
	}
	function tie(B) {
		if (typeof B === 'object' && B && B.nodeType === 1) { B = makeBow(B); }
		if (!B || B.tied) { return; }
		B.tied = true;
		var P = B.parts;
		var spring = 'cubic-bezier(.25,.8,.35,1)', settle = 'cubic-bezier(.45,0,.35,1)';
		if (!P.left.animate) {
			[P.tails, P.left, P.right, P.knot].forEach(function (p) { p.style.opacity = ''; });
			B.host.classList.add('is-tied');
			emit(B.host, 'rb:tied', {});
			return;
		}
		part(P.left, [
			{ opacity: 0, transform: 'scale(.12) rotate(-38deg)', easing: spring },
			{ opacity: 1, transform: 'scale(1.08) rotate(4deg)', offset: 0.62, easing: settle },
			{ opacity: 1, transform: 'none' }
		], 900, 0);
		part(P.right, [
			{ opacity: 0, transform: 'scale(.12) rotate(38deg)', easing: spring },
			{ opacity: 1, transform: 'scale(1.08) rotate(-4deg)', offset: 0.62, easing: settle },
			{ opacity: 1, transform: 'none' }
		], 900, 70);
		part(P.knot, [
			{ opacity: 0, transform: 'scale(.2)', easing: spring },
			{ opacity: 1, transform: 'scale(1.18)', offset: 0.55, easing: settle },
			{ opacity: 1, transform: 'none' }
		], 520, 160);
		part(P.tails, [
			{ opacity: 0, transform: 'scale(1,.05)', easing: spring },
			{ opacity: 1, transform: 'scale(1,1.1)', offset: 0.58, easing: settle },
			{ opacity: 1, transform: 'scale(1,.97)', offset: 0.82, easing: settle },
			{ opacity: 1, transform: 'none' }
		], 860, 430, function () {
			B.host.classList.add('is-tied');
			emit(B.host, 'rb:tied', {});
			idle(B);
		});
	}
	// After tying, the bow breathes: the tails sway and the loops lift, a
	// little, out of step. It pauses offscreen.
	function idle(B) {
		if (!motion()) { return; }
		var P = B.parts, loop = { direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' };
		function opts(dur, delay) { return { duration: dur, delay: delay, direction: loop.direction, iterations: loop.iterations, easing: loop.easing }; }
		B.idle = [
			P.tails.animate([{ transform: 'rotate(-1.2deg)' }, { transform: 'rotate(1.5deg)' }], opts(2700, 0)),
			P.left.animate([{ transform: 'none' }, { transform: 'rotate(-1.8deg) scale(1.015)' }], opts(3100, 240)),
			P.right.animate([{ transform: 'none' }, { transform: 'rotate(1.8deg) scale(1.015)' }], opts(3400, 120))
		];
		if (!B.seen && bowIO) { B.idle.forEach(function (a) { a.pause(); }); }
	}
	function bowsAfter(run) {
		bows.forEach(function (B) { if (!B.tied && B.after === run && (B.seen || !bowIO)) { tie(B); } });
	}

	/* ── Layout ───────────────────────────────────────────────────── */
	function docPos(el) {
		var x = 0, y = 0;
		while (el) {
			x += el.offsetLeft;
			y += el.offsetTop;
			var p = el.offsetParent;
			if (p) {
				x += p.clientLeft || 0;
				y += p.clientTop || 0;
			}
			el = p;
		}
		return [x, y];
	}
	function rootBase(root) {
		var p = docPos(root);
		return [p[0] + (root.clientLeft || 0), p[1] + (root.clientTop || 0)];
	}
	// The layout box of an element in the root's space (transforms ignored).
	function measure(el, root, base) {
		if (el === root) { return { x: 0, y: 0, w: root.clientWidth, h: root.clientHeight, r: root.clientWidth, b: root.clientHeight }; }
		var b;
		if (el.offsetParent) {
			var p = docPos(el);
			b = { x: p[0] - base[0], y: p[1] - base[1], w: el.offsetWidth, h: el.offsetHeight };
		} else {
			var r = el.getBoundingClientRect(), q = root.getBoundingClientRect();
			b = { x: r.left - q.left - root.clientLeft, y: r.top - q.top - root.clientTop, w: r.width, h: r.height };
		}
		b.r = b.x + b.w;
		b.b = b.y + b.h;
		return b;
	}
	function shown(el) { return el.getClientRects().length > 0; }
	function ownerRoot(el) { return el.closest ? el.closest('[data-rb-ribbon-root]') : null; }

	/* ── The controller of one root ───────────────────────────────── */
	var ctrls = [];
	function ctrlFor(root) {
		for (var i = 0; i < ctrls.length; i++) { if (ctrls[i].root === root) { return ctrls[i]; } }
		return null;
	}

	function Ctrl(root, opts) {
		var self = this;
		this.root = root;
		this.opts = opts || {};
		this.runs = {};
		this.state = {};
		this.hangers = [];
		this.sig = '';
		this.mq = {};
		this.inView = true;
		this.fresh = true;
		this.vp = null;
		this.sheen = { grads: [], active: false, next: 0, t0: 0, q0: 0, q1: 0, timer: 0 };
		if (w.getComputedStyle(root).position === 'static') { root.style.position = 'relative'; }
		this.onLoad = function () { self.schedule(); };
		on(root, 'load', this.onLoad, true);
		if (w.ResizeObserver) {
			this.ro = new ResizeObserver(function () { self.schedule(); });
			this.ro.observe(root);
		}
		if ('IntersectionObserver' in w) {
			this.io = new IntersectionObserver(function (es) {
				es.forEach(function (e) {
					self.inView = e.isIntersecting;
					if (e.isIntersecting) {
						self.fresh = true;
						wake();
					}
				});
			}, { rootMargin: '200px 0px' });
			this.io.observe(root);
		}
		ctrls.push(this);
		this.draw(true);
	}
	Ctrl.prototype.schedule = function (force) {
		var self = this;
		if (force) { this.force = true; }
		w.clearTimeout(this.tm);
		this.tm = w.setTimeout(function () {
			var f = self.force;
			self.force = false;
			self.draw(f);
		}, 200);
	};
	Ctrl.prototype.set = function (opts) {
		this.opts = opts || {};
		this.draw(true);
		return this;
	};
	Ctrl.prototype.layer = function (kind) {
		var root = this.root, c = root.children, svg = null, i;
		for (i = 0; i < c.length; i++) {
			if (c[i].namespaceURI === NS && c[i].getAttribute('data-rb-layer') === kind) {
				svg = c[i];
				break;
			}
		}
		if (!svg) {
			svg = svgEl('svg', { 'data-rb-layer': kind, 'aria-hidden': 'true', focusable: 'false', 'class': 'rb-layer rb-layer--' + kind });
			if (kind === 'back') { root.insertBefore(svg, root.firstChild); } else { root.appendChild(svg); }
		}
		var s = svg.style;
		s.position = 'absolute';
		s.left = '0';
		s.top = '0';
		s.pointerEvents = 'none';
		s.overflow = this.opts.overflow === 'hidden' ? 'hidden' : 'visible';
		if (w.getComputedStyle(svg).zIndex === 'auto') { s.zIndex = kind === 'back' ? '1' : '6'; }
		var g = null;
		for (i = 0; i < svg.childNodes.length; i++) {
			var n = svg.childNodes[i];
			if (n.nodeType === 1 && n.getAttribute('data-rb-owned') !== null) {
				g = n;
				break;
			}
		}
		if (g) { svg.removeChild(g); }
		g = svgEl('g', { 'data-rb-owned': '' }, svg);
		return { svg: svg, g: g, defs: svgEl('defs', null, g) };
	};
	Ctrl.prototype.runOpts = function (name, pal) {
		var all = this.opts.runs || {}, src = own(all, name) && all[name] ? all[name] : {};
		var front = src.layer === 'front';
		var o = {
			layer: front ? 'front' : 'back',
			width: clamp(num(src.width, 30), 4, 160) * pal.base / 30,
			phase: src.phase !== undefined ? num(src.phase, 0) : phaseOf(name),
			rate: num(src.rate, Math.PI / 1200),
			wobble: num(src.wobble, 0.55),
			notch: /^(start|end|both)$/.test(src.notch || '') ? src.notch : 'none',
			unspool: /^(scroll|reveal|none)$/.test(src.unspool || '') ? src.unspool : (front ? 'reveal' : 'scroll'),
			duration: clamp(num(src.duration, 1400), 100, 10000),
			media: typeof src.media === 'string' ? src.media : (front ? '' : '(min-width: 768px)'),
			sheen: src.sheen !== false && this.opts.sheen !== false,
			points: typeof src.points === 'function' ? src.points : null
		};
		var sh = src.shadow === false ? null : (front ? SHADOW_FRONT : SHADOW_BACK);
		if (sh && pal.custom) {
			sh = { dy: sh.dy, blur: sh.blur, opacity: sh.opacity, color: hex(front ? pal.back.d : mix(pal.front.m, pal.front.d, 0.6)) };
		}
		if (sh && src.shadow && typeof src.shadow === 'object') {
			sh = {
				dy: num(src.shadow.dy, sh.dy),
				blur: num(src.shadow.blur, sh.blur),
				opacity: num(src.shadow.opacity, sh.opacity),
				color: parseColour(src.shadow.color) ? hex(parseColour(src.shadow.color)) : sh.color
			};
		}
		o.shadow = sh;
		if (o.media) { this.watch(o.media); }
		o.ok = !o.media || !w.matchMedia || w.matchMedia(o.media).matches;
		return o;
	};
	function phaseOf(name) {
		var h = 0;
		for (var i = 0; i < name.length; i++) { h = (h * 31 + name.charCodeAt(i)) % 6283; }
		return h / 1000;
	}
	Ctrl.prototype.watch = function (q) {
		if (this.mq[q] || !w.matchMedia) { return; }
		var self = this, m = w.matchMedia(q), fn = function () { self.schedule(true); };
		if (m.addEventListener) { m.addEventListener('change', fn); } else if (m.addListener) { m.addListener(fn); }
		this.mq[q] = { m: m, fn: fn };
	};
	// Every anchor of this root (not of a root inside it), run by run, in order.
	Ctrl.prototype.collect = function (rtl, base) {
		var root = this.root, out = {}, list = root.querySelectorAll('[data-rb-anchor]');
		for (var i = 0; i < list.length; i++) {
			var a = list[i];
			if (ownerRoot(a) !== root || !shown(a)) { continue; }
			var b = measure(a, root, base);
			var at = pairs(a.getAttribute('data-rb-at'));
			if (!at.length) { at = [[0.5, 0.5]]; }
			var dxs = nums(a.getAttribute('data-rb-dx')), dys = nums(a.getAttribute('data-rb-dy'));
			var flip = rtl && !a.hasAttribute('data-rb-physical');
			var toks = String(a.getAttribute('data-rb-anchor') || '').trim().split(/\s+/);
			for (var t = 0; t < toks.length; t++) {
				var m = /^([A-Za-z0-9_-]+):(-?\d+(?:\.\d+)?)$/.exec(toks[t]);
				if (!m) { continue; }
				for (var k = 0; k < at.length; k++) {
					var fx = flip ? 1 - at[k][0] : at[k][0], dx = flip ? -pick(dxs, k) : pick(dxs, k);
					if (!own(out, m[1])) { out[m[1]] = []; }
					out[m[1]].push({ o: parseFloat(m[2]) + k * 0.001, i: i, x: b.x + b.w * fx + dx, y: b.y + b.h * at[k][1] + pick(dys, k) });
				}
			}
		}
		for (var name in out) {
			if (!own(out, name)) { continue; }
			out[name].sort(function (p, q) { return p.o - q.o || p.i - q.i; });
			var pts = [];
			out[name].forEach(function (p) {
				var l = pts[pts.length - 1];
				if (!l || Math.abs(l[0] - p.x) + Math.abs(l[1] - p.y) > 0.5) { pts.push([p.x, p.y]); }
			});
			out[name] = pts;
		}
		return out;
	};
	Ctrl.prototype.draw = function (force) {
		var root = this.root, self = this;
		if (!root.isConnected) {
			this.destroy();
			return;
		}
		var Wd = root.clientWidth, Ht = root.clientHeight;
		var cs = w.getComputedStyle(root), rtl = cs.direction === 'rtl';
		var pal = palette(root), base = rootBase(root);
		var anchors = this.collect(rtl, base);
		var names = [], name;
		for (name in anchors) { if (own(anchors, name)) { names.push(name); } }
		var cfg = this.opts.runs || {};
		for (name in cfg) { if (own(cfg, name) && names.indexOf(name) < 0) { names.push(name); } }
		var opts = {}, sig = [Wd, Ht, rtl ? 1 : 0, pal.base, hex(pal.front.m), motion() ? 1 : 0].join(',');
		names.forEach(function (nm) {
			var o = self.runOpts(nm, pal), P = null;
			if (o.ok) {
				P = o.points ? o.points(function (el) { return measure(el, root, base); }, root) : anchors[nm];
			}
			if (!P || P.length < 2) { return; }
			o.P = P;
			opts[nm] = o;
			sig += '|' + nm + ':' + P.map(function (p) { return Math.round(p[0]) + ',' + Math.round(p[1]); }).join(' ');
		});
		var hangs = this.hangSpecs(rtl, base);
		hangs.forEach(function (h) { sig += '|h' + Math.round(h.x) + ',' + Math.round(h.y); });
		if (!force && sig === this.sig) { return; }
		this.sig = sig;

		var back = this.layer('back'), front = this.layer('front');
		[back.svg, front.svg].forEach(function (s) {
			s.setAttribute('width', Wd);
			s.setAttribute('height', Ht);
			s.setAttribute('viewBox', '0 0 ' + Wd + ' ' + Ht);
			s.style.width = Wd + 'px';
			s.style.height = Ht + 'px';
			s.style.maxWidth = 'none';
			s.style.maxHeight = 'none';
		});
		var useSheen = motion() && this.opts.sheen !== false;
		this.sheen.grads = [];
		var sheenIds = { back: null, front: null };
		if (useSheen) {
			sheenIds.back = nid('s');
			sheenIds.front = nid('s');
			this.sheen.grads.push(sheenGradient(back.defs, sheenIds.back), sheenGradient(front.defs, sheenIds.front));
		}
		var runs = {};
		for (name in opts) {
			if (!own(opts, name)) { continue; }
			var o = opts[name], G = geometry(o.P, o);
			if (!G) { continue; }
			var L = o.layer === 'front' ? front : back;
			var R = new Run(name, G, o, L.g, L.defs, pal, o.sheen ? sheenIds[o.layer] : null);
			runs[name] = R;
			if (!own(this.state, name)) { this.state[name] = { done: false, frac: 0, t0: 0, told: false }; }
		}
		this.runs = runs;
		this.hang(hangs, front.g);
		for (name in runs) {
			if (!own(runs, name)) { continue; }
			var Rn = runs[name], st = this.state[name];
			if (!motion() || Rn.o.unspool === 'none' || st.done) { this.finish(Rn, st); } else { Rn.head(st.frac * Rn.end()); }
		}
		this.fresh = true;
		wake();
		var summary = {};
		for (name in runs) {
			if (own(runs, name)) { summary[name] = { length: Math.round(runs[name].len), chunks: runs[name].chunks.length, layer: runs[name].o.layer }; }
		}
		emit(root, 'rb:ribbon', { runs: summary });
		if (this.debugOn) { this.debug(); }
	};
	Ctrl.prototype.hangSpecs = function (rtl, base) {
		var root = this.root, out = [], list = root.querySelectorAll('[data-rb-hang]');
		for (var i = 0; i < list.length; i++) {
			var el = list[i];
			if (ownerRoot(el) !== root || !shown(el)) { continue; }
			var b = measure(el, root, base), hole = pairs(el.getAttribute('data-rb-hole'))[0] || [0.5, 0];
			var fx = rtl && !el.hasAttribute('data-rb-physical') ? 1 - hole[0] : hole[0];
			out.push({ el: el, run: String(el.getAttribute('data-rb-hang') || '').trim(), x: b.x + b.w * fx, y: b.y + b.h * hole[1] });
		}
		return out;
	};
	// Tie each hanger to the point of its run that is above it and closest
	// across; draw the two strands and the knot in the front layer.
	Ctrl.prototype.hang = function (specs, parent) {
		var self = this;
		this.hangers = [];
		specs.forEach(function (sp) {
			var R = self.runs[sp.run], el = sp.el;
			if (!R) {
				el.classList.remove('rb-hang-wait');
				el.classList.add('rb-no-ribbon', 'is-hung');
				return;
			}
			var G = R.G, best = -1, score = Infinity;
			for (var i = 0; i < G.n; i++) {
				var dy = sp.y - G.Y[i];
				if (dy < -80 || dy > 300) { continue; }
				var sc = Math.abs(G.X[i] - sp.x) + Math.abs(dy) * 0.06;
				if (sc < score) {
					score = sc;
					best = i;
				}
			}
			if (best < 0) {
				el.classList.remove('rb-hang-wait');
				el.classList.add('rb-no-ribbon', 'is-hung');
				return;
			}
			el.classList.remove('rb-no-ribbon');
			var bx = G.X[best], by = G.Y[best], hx = sp.x, hy = sp.y, drop = Math.abs(hy - by);
			var c1 = clamp(drop * 0.6, 8, 30), c2 = clamp(drop * 0.5, 10, 40);
			var g = svgEl('g', { 'class': 'rb-hanger', visibility: 'hidden' }, parent);
			var strands = [-6, 6].map(function (dx, k) {
				return svgEl('path', {
					d: 'M' + r1(bx + dx) + ' ' + r1(by - 4) + 'C' + r1(bx + dx * 1.6) + ' ' + r1(by + c1) + ' ' + r1(hx + dx * 0.6) + ' ' + r1(hy - c2) + ' ' + r1(hx) + ' ' + r1(hy),
					stroke: STRINGS[k],
					'stroke-width': 2,
					fill: 'none',
					'stroke-linecap': 'round'
				}, g);
			});
			var knot = svgEl('ellipse', { cx: r1(bx), cy: r1(by - 2), rx: 7, ry: 9, fill: STRINGS[1] }, g);
			var H = { el: el, run: sp.run, g: g, strands: strands, knot: knot, s: G.A[best], on: false };
			self.hangers.push(H);
			R.hangers.push(H);
			if (el.classList.contains('is-hung')) {
				hangOn(H, false);
			} else if (motion()) {
				el.classList.add('rb-hang-wait');
			}
		});
	};
	Ctrl.prototype.finish = function (R, st) {
		R.head(R.end());
		st.done = true;
		st.frac = 1;
		if (!st.told) {
			st.told = true;
			emit(this.root, 'rb:unspooled', { run: R.name });
			bowsAfter(R.name);
		}
	};
	// One frame: move each run's head towards where the page is, run the
	// reveals, and sweep the light. Returns true while anything still moves.
	Ctrl.prototype.step = function (t, dt, scrolled) {
		var busy = false, ih = w.innerHeight || 800, name;
		if (scrolled || this.fresh || !this.vp) {
			var rect = this.root.getBoundingClientRect(), top = -rect.top - (this.root.clientTop || 0);
			this.vp = [top, top + ih];
			this.fresh = false;
			scrolled = true;
		}
		var vpTop = this.vp[0], vpBot = this.vp[1];
		for (name in this.runs) {
			if (!own(this.runs, name)) { continue; }
			var R = this.runs[name], S = this.state[name];
			if (S.done) { continue; }
			if (!motion() || R.o.unspool === 'none') {
				this.finish(R, S);
				continue;
			}
			if (R.o.unspool === 'scroll') {
				if (scrolled || R.target === undefined) {
					var G = R.G, lineY = vpBot - ih * 0.14, i = R.ti || 0;
					while (i < G.n && G.Y[i] <= lineY) { i++; }
					R.ti = i;
					R.target = Math.max(R.target || 0, i >= G.n ? R.end() : G.A[i]);
				}
				var cur = Math.max(0, R.h), gap = R.target - cur;
				if (gap > ih * 1.5) {
					cur = R.target - ih * 1.5;
					gap = ih * 1.5;
				}
				if (gap > 0.05) {
					var mv = gap * (1 - Math.exp(-dt / 180));
					mv = Math.min(Math.max(mv, Math.min(gap, 0.09 * dt)), 2.4 * dt);
					R.head(gap - mv < 0.05 ? R.target : cur + mv);
					busy = true;
				}
				S.frac = R.h / R.end();
				if (R.h >= R.end() - 0.05) { this.finish(R, S); }
			} else {
				if (!S.t0 && R.box.y < vpBot - ih * 0.12 && R.box.y + R.box.h > vpTop) { S.t0 = t; }
				if (S.t0) {
					var p = clamp((t - S.t0) / R.o.duration, 0, 1);
					var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
					R.head(e * R.end());
					S.frac = R.h / R.end();
					if (p >= 1) { this.finish(R, S); } else { busy = true; }
				}
			}
		}
		if (this.sweep(t)) { busy = true; }
		return busy;
	};
	// Now and then a soft light crosses the part of the ribbon on screen.
	Ctrl.prototype.sweep = function (t) {
		var S = this.sheen, self = this;
		if (!S.grads.length || !motion()) { return false; }
		if (!S.active) {
			if (!this.inView || d.hidden) { return false; }
			if (!S.next) { S.next = t + 1400; }
			if (t < S.next) {
				w.clearTimeout(S.timer);
				S.timer = w.setTimeout(function () { self.fresh = true; wake(); }, S.next - t + 20);
				return false;
			}
			var Wd = this.root.clientWidth, v = this.vp || [0, w.innerHeight || 800];
			S.q0 = v[0] * LIGHT[1] - 260;
			S.q1 = Wd * LIGHT[0] + v[1] * LIGHT[1] + 260;
			S.t0 = t;
			S.active = true;
		}
		var p = clamp((t - S.t0) / 2600, 0, 1);
		var e = 0.5 - Math.cos(p * Math.PI) / 2;
		var q = S.q0 + (S.q1 - S.q0) * e - 350;
		var tr = p >= 1 ? 'translate(0 -100000)' : 'translate(' + r1(LIGHT[0] * q) + ' ' + r1(LIGHT[1] * q) + ')';
		S.grads.forEach(function (g) { g.setAttribute('gradientTransform', tr); });
		if (p >= 1) {
			S.active = false;
			S.next = t + 6000 + Math.random() * 3000;
			w.clearTimeout(S.timer);
			S.timer = w.setTimeout(function () { self.fresh = true; wake(); }, S.next - t + 20);
			return false;
		}
		return true;
	};
	Ctrl.prototype.destroy = function () {
		var i = ctrls.indexOf(this);
		if (i >= 0) { ctrls.splice(i, 1); }
		if (this.ro) { this.ro.disconnect(); }
		if (this.io) { this.io.disconnect(); }
		w.clearTimeout(this.tm);
		w.clearTimeout(this.sheen.timer);
		this.root.removeEventListener('load', this.onLoad, true);
		for (var q in this.mq) {
			if (own(this.mq, q)) {
				var m = this.mq[q].m;
				if (m.removeEventListener) { m.removeEventListener('change', this.mq[q].fn); } else if (m.removeListener) { m.removeListener(this.mq[q].fn); }
			}
		}
		var c = this.root.children;
		for (var k = c.length - 1; k >= 0; k--) {
			if (c[k].namespaceURI === NS && c[k].getAttribute('data-rb-layer')) {
				for (var j = c[k].childNodes.length - 1; j >= 0; j--) {
					var n = c[k].childNodes[j];
					if (n.nodeType === 1 && n.getAttribute('data-rb-owned') !== null) { c[k].removeChild(n); }
				}
			}
		}
		this.runs = {};
	};
	// Debugging aid (?rb-debug in the address): the anchors, numbered, the
	// centrelines, and the places where a ribbon crosses text, in the console.
	Ctrl.prototype.debug = function () {
		this.debugOn = true;
		var front = null, c = this.root.children, i;
		for (i = 0; i < c.length; i++) {
			if (c[i].namespaceURI === NS && c[i].getAttribute('data-rb-layer') === 'front') { front = c[i]; }
		}
		if (!front) { return []; }
		var g = null;
		for (i = 0; i < front.childNodes.length; i++) {
			if (front.childNodes[i].nodeType === 1 && front.childNodes[i].getAttribute('data-rb-owned') !== null) { g = front.childNodes[i]; }
		}
		if (!g) { return []; }
		var dg = svgEl('g', { 'class': 'rb-debug' }, g);
		for (var name in this.runs) {
			if (!own(this.runs, name)) { continue; }
			var R = this.runs[name], pts = [];
			for (var s = 0; s <= R.len; s += 6) { pts.push(beside(R.G, s, 0)); }
			svgEl('path', { d: line(pts), stroke: '#13774B', 'stroke-width': 1.5, 'stroke-dasharray': '6 5', fill: 'none' }, dg);
			R.o.P.forEach(function (p, k) {
				svgEl('circle', { cx: r1(p[0]), cy: r1(p[1]), r: 5, fill: '#13774B' }, dg);
				var tx = svgEl('text', { x: r1(p[0] + 8), y: r1(p[1] - 8), 'font-size': 12, fill: '#13774B', 'font-family': 'monospace' }, dg);
				tx.textContent = name + ' ' + k;
			});
		}
		var hits = check(this.root);
		hits.forEach(function (h) { svgEl('circle', { cx: r1(h.x), cy: r1(h.y), r: 9, fill: 'none', stroke: '#B4235F', 'stroke-width': 3 }, dg); });
		if (hits.length && w.console) { w.console.warn('Ruban ribbon crosses text in ' + hits.length + ' places', hits); }
		return hits;
	};

	/* ── Text check: where does a ribbon cross text? ──────────────── */
	function textRects(root) {
		var out = [], rr = root.getBoundingClientRect(), range = d.createRange();
		var tw = d.createTreeWalker(root, 4, null, false), n;
		var skip = '[data-rb-layer],[data-rb-bow],[data-rb-ignore],script,style,noscript,template';
		while ((n = tw.nextNode())) {
			if (!/\S/.test(n.nodeValue)) { continue; }
			var p = n.parentNode;
			if (!p || p.nodeType !== 1 || (p.closest && p.closest(skip))) { continue; }
			range.selectNodeContents(n);
			var rs = range.getClientRects();
			for (var i = 0; i < rs.length; i++) {
				var r = rs[i];
				if (r.width < 1 || r.height < 1) { continue; }
				out.push({
					l: r.left - rr.left - root.clientLeft,
					t: r.top - rr.top - root.clientTop,
					r: r.right - rr.left - root.clientLeft,
					b: r.bottom - rr.top - root.clientTop,
					text: n.nodeValue.trim().slice(0, 40),
					el: p
				});
			}
		}
		return out;
	}
	// Is the element painted above the back layer? Only an element (or an
	// ancestor below the root) positioned with a z-index of its own can be.
	function above(el, root, z) {
		for (var n = el; n && n !== root && n.nodeType === 1; n = n.parentNode) {
			var cs = w.getComputedStyle(n);
			if (cs.position !== 'static' && cs.zIndex !== 'auto') { return parseInt(cs.zIndex, 10) >= z; }
		}
		return false;
	}
	// A crossing does not show when the text sits on an opaque surface that
	// is painted above the ribbon (a card, the flash band, the pull tab).
	function covered(hit, root, z, base) {
		for (var n = hit.el; n && n !== root && n.nodeType === 1; n = n.parentNode) {
			var cs = w.getComputedStyle(n), bg = parseColour(cs.backgroundColor), alpha = 1;
			var m = /rgba\([^)]*,\s*([\d.]+)\s*\)/.exec(cs.backgroundColor);
			if (m) { alpha = parseFloat(m[1]); }
			if ((bg && alpha >= 0.9) || (cs.backgroundImage && cs.backgroundImage !== 'none')) {
				var b = measure(n, root, base);
				if (hit.x >= b.x && hit.x <= b.r && hit.y >= b.y && hit.y <= b.b) { return above(n, root, z); }
			}
		}
		return false;
	}
	function check(root, opts) {
		var C = ctrlFor(root);
		if (!C) { return []; }
		opts = opts || {};
		var rects = textRects(root), rows = {}, hits = [], k, base = rootBase(root), z = 1;
		var c = root.children;
		for (k = 0; k < c.length; k++) {
			if (c[k].namespaceURI === NS && c[k].getAttribute('data-rb-layer') === 'back') { z = parseInt(w.getComputedStyle(c[k]).zIndex, 10) || 0; }
		}
		rects.forEach(function (r, i) {
			for (var y = Math.floor(r.t / 100); y <= Math.floor(r.b / 100); y++) { (rows[y] = rows[y] || []).push(i); }
		});
		for (var name in C.runs) {
			if (!own(C.runs, name)) { continue; }
			var R = C.runs[name];
			if (R.o.layer === 'front' && !opts.all) { continue; }
			var lastHit = -1;
			for (var s = 0; s <= R.len; s += 6) {
				var p = at(R.G, s), m = p.hw + 2, cand = rows[Math.floor(p.y / 100)] || [];
				for (k = 0; k < cand.length; k++) {
					var r = rects[cand[k]];
					if (p.x + m > r.l && p.x - m < r.r && p.y + m > r.t && p.y - m < r.b) {
						if (cand[k] !== lastHit) { hits.push({ run: name, at: Math.round(s), x: Math.round(p.x), y: Math.round(p.y), text: r.text, el: r.el }); }
						lastHit = cand[k];
						break;
					}
				}
			}
		}
		return opts.covered ? hits.map(function (h) { h.covered = covered(h, root, z, base); return h; }) : hits.filter(function (h) { return !covered(h, root, z, base); });
	}

	/* ── One ticker for every root ────────────────────────────────── */
	var raf = 0, lastT = 0, scrollDirty = true;
	function wake() { if (!raf && w.requestAnimationFrame) { raf = w.requestAnimationFrame(tick); } }
	function tick(t) {
		raf = 0;
		var dt = lastT ? Math.min(64, t - lastT) : 16, busy = false, scrolled = scrollDirty;
		lastT = t;
		scrollDirty = false;
		for (var i = 0; i < ctrls.length; i++) {
			if (ctrls[i].step(t, dt, scrolled)) { busy = true; }
		}
		if (busy) { wake(); } else { lastT = 0; }
	}

	/* ── Public ───────────────────────────────────────────────────── */
	function page(root, opts) {
		if (!root || root.nodeType !== 1) { return null; }
		if (!root.hasAttribute('data-rb-ribbon-root')) { root.setAttribute('data-rb-ribbon-root', ''); }
		var C = ctrlFor(root);
		if (C) { return opts ? C.set(opts) : C; }
		C = new Ctrl(root, opts);
		if (/[?&]rb-debug\b/.test(w.location.search)) { C.debug(); }
		return C;
	}
	// A ribbon of its own in an SVG (or a <g>) you made: points in its units.
	function strip(target, points, opts) {
		if (!target || !points || points.length < 2) { return null; }
		opts = opts || {};
		var svg = target.ownerSVGElement || target;
		var pal = palette(svg.parentNode && svg.parentNode.nodeType === 1 ? svg.parentNode : d.documentElement);
		var o = {
			width: clamp(num(opts.width, 30), 2, 200),
			phase: num(opts.phase, 0.3),
			rate: num(opts.rate, Math.PI / 1200),
			wobble: num(opts.wobble, 0.55),
			notch: /^(start|end|both)$/.test(opts.notch || '') ? opts.notch : 'none',
			shadow: opts.shadow === false ? null : (opts.shadow && typeof opts.shadow === 'object' ? {
				dy: num(opts.shadow.dy, 10),
				blur: num(opts.shadow.blur, 8),
				opacity: num(opts.shadow.opacity, 0.3),
				color: parseColour(opts.shadow.color) ? hex(parseColour(opts.shadow.color)) : SHADOW_FRONT.color
			} : SHADOW_FRONT)
		};
		var G = geometry(points.map(function (p) { return [num(p[0], 0), num(p[1], 0)]; }), o);
		if (!G) { return null; }
		var g = svgEl('g', { 'class': 'rb-strip' }, target);
		var R = new Run('strip', G, o, g, svgEl('defs', null, g), pal, null);
		if (opts.animate && motion() && w.requestAnimationFrame) {
			var t0 = 0, dur = clamp(num(opts.duration, 1200), 100, 10000);
			var frame = function (t) {
				if (!t0) { t0 = t; }
				var p = clamp((t - t0) / dur, 0, 1);
				R.head((1 - Math.pow(1 - p, 3)) * R.end());
				if (p < 1) { w.requestAnimationFrame(frame); }
			};
			R.head(0);
			w.requestAnimationFrame(frame);
		} else {
			R.head(R.end());
		}
		return { length: G.len, node: g, remove: function () { if (g.parentNode) { g.parentNode.removeChild(g); } } };
	}
	function scan(scope) {
		scope = scope || d;
		var list = [];
		if (scope.nodeType === 1 && scope.hasAttribute('data-rb-ribbon-root')) { list.push(scope); }
		Array.prototype.forEach.call(scope.querySelectorAll('[data-rb-ribbon-root][data-rb-runs]'), function (r) { list.push(r); });
		list.forEach(function (r) {
			if (!r.hasAttribute('data-rb-runs')) { return; }
			var cfg = {};
			try { cfg = JSON.parse(r.getAttribute('data-rb-runs')) || {}; } catch (e) { cfg = {}; }
			page(r, cfg && typeof cfg === 'object' && cfg.runs ? cfg : { runs: cfg });
		});
		Array.prototype.forEach.call(scope.querySelectorAll('[data-rb-bow]:not([data-rb-bow-ready])'), makeBow);
	}
	function redrawAll(force) { ctrls.forEach(function (c) { c.schedule(force === true); }); }

	on(w, 'scroll', function () {
		scrollDirty = true;
		wake();
	}, { passive: true });
	on(w, 'resize', function () {
		scrollDirty = true;
		redrawAll();
	});
	on(w, 'load', function () { redrawAll(); });
	on(d, 'visibilitychange', function () {
		if (!d.hidden) {
			scrollDirty = true;
			wake();
		}
	});
	if (d.fonts) {
		if (d.fonts.ready && d.fonts.ready.then) { d.fonts.ready.then(function () { redrawAll(); }); }
		on(d.fonts, 'loadingdone', function () { redrawAll(); });
	}
	if (mq) {
		var mqChange = function () {
			reduce = mq.matches;
			if (reduce) {
				bows.forEach(function (B) {
					B.idle.forEach(function (a) { a.cancel(); });
					B.idle = [];
					if (!B.tied) {
						B.tied = true;
						[B.parts.tails, B.parts.left, B.parts.right, B.parts.knot].forEach(function (p) { p.style.opacity = ''; });
						B.host.classList.add('is-tied');
					}
				});
			}
			redrawAll(true);
		};
		if (mq.addEventListener) { mq.addEventListener('change', mqChange); } else if (mq.addListener) { mq.addListener(mqChange); }
	}

	w.YFRibbon = {
		version: '1.0.0',
		page: page,
		strip: strip,
		bowSVG: bowSVG,
		bow: makeBow,
		tie: tie,
		scan: scan,
		redraw: function (root) {
			var C = root ? ctrlFor(root) : null;
			if (C) { C.draw(true); } else { ctrls.forEach(function (c) { c.draw(true); }); }
		},
		check: check,
		debug: function (root) {
			var C = root ? ctrlFor(root) : null;
			return C ? C.debug() : [];
		}
	};

	ready(function () { scan(d); });
}());
