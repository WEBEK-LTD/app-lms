/*
 * Majorelle — Light Stage motion (docs/LIGHT-STAGE.md §8). Vanilla JS, no
 * libraries; DOM is built with createElement (never innerHTML with data).
 * One requestAnimationFrame loop drives the scroll and pointer work.
 *
 *   [data-mj-stage]      hero: slides with progress ring, liquid change (WebGL,
 *                        canvas 2D fallback), parallax, drag to turn, tilt on phones
 *   [data-mj-tilt]       category tiles tilt with the pointer
 *   [data-mj-count]      numbers roll up from 0 in view
 *   [data-mj-loop]       moving line whose speed follows the scroll
 *   [data-mj-flash]      flip-digit countdown, swipeable deck, folds away at the end
 *   [data-mj-ring]       every product on a 3D ring (24 at most on the ring)
 *   [data-mj-ranks]      tabs, draggable rail, active rank
 *   [data-mj-scene]      tags and lines draw in; arrival countdown
 *   [data-mj-tubes]      colour lights rise; the lens follows and names the colour
 *   [data-mj-catalogue]  REST filters, FLIP re-ordering, show more + on scroll
 *   [data-mj-quick]      quick add with extras
 *   [data-mj-addons]     basket pill and free-gift meter
 *   [data-mj-panels]     occasions open on hover or focus
 *   [data-mj-cursor]     rose cursor naming the gesture: Drag, Turn, Add, Open
 *   add to basket        the product flies along an arc into the basket
 *   first visit          petals gather into the wordmark (once per session)
 */
(function () {
	'use strict';
	var d = document;
	var w = window;
	var root = d.documentElement;
	var body = d.body;
	var rtl = root.getAttribute('dir') === 'rtl';
	var cfg = w.mjConfig || {};
	var reduce = (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) || body.classList.contains('mj-motion-off');
	var calm = reduce || body.classList.contains('mj-motion-calm');
	var fine = w.matchMedia && w.matchMedia('(pointer: fine)').matches;

	function $(s, c) { return (c || d).querySelector(s); }
	function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
	function on(el, ev, fn, opt) { if (el) { el.addEventListener(ev, fn, opt || false); } }
	// Only http(s) addresses, absolute or relative to the page, go into a picture or the address bar.
	function safeUrl(u) {
		if (typeof u !== 'string' || '' === u) { return ''; }
		try {
			var x = new URL(u, w.location.href);
			return 'https:' === x.protocol || 'http:' === x.protocol ? x.href : '';
		} catch (e) { return ''; }
	}
	function el(tag, cls, text) { var e = d.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined && text !== null) { e.textContent = text; } return e; }
	function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
	function inView(node, fn, opt) {
		if (!('IntersectionObserver' in w)) { fn(true); return; }
		var io = new IntersectionObserver(function (es) {
			es.forEach(function (e) { fn(e.isIntersecting, e); if (e.isIntersecting && opt && opt.once) { io.unobserve(node); } });
		}, { rootMargin: (opt && opt.margin) || '0px', threshold: (opt && opt.threshold) || 0 });
		io.observe(node);
		return io;
	}

	/* ── One frame loop for scroll and pointer work ─────────────── */
	var jobs = [];
	var looping = false;
	function frame() {
		looping = false;
		jobs.forEach(function (j) { j(); });
	}
	function tick() { if (!looping) { looping = true; w.requestAnimationFrame(frame); } }
	on(w, 'scroll', tick, { passive: true });
	on(w, 'resize', tick, { passive: true });

	/* ── Headings: letters rise one by one ──────────────────────── */
	function letters(scope) {
		// Right-to-left pages keep whole words (Arabic letters join; Latin
		// letters set one by one in an RTL line would come out reversed).
		if (reduce || rtl) { return; }
		$$('[data-mj-split] .mj-w__i:not([data-ch])', scope).forEach(function (wd) {
			wd.setAttribute('data-ch', '1');
			var text = wd.textContent;
			if (/[؀-ۿ]/.test(text)) { return; } // Arabic letters join: whole words rise.
			var base = parseInt(wd.style.getPropertyValue('--mj-i'), 10) || 0;
			wd.textContent = '';
			Array.prototype.forEach.call(text, function (c, i) {
				var s = el('span', 'mj-ch', c);
				s.style.setProperty('--mj-c', base * 3 + i);
				wd.appendChild(s);
			});
		});
	}

	/* ── Cursor: a rose circle naming the gesture ───────────────── */
	var cur = null;
	function cursor() {
		if (!fine || reduce) { return; }
		var labels = { drag: cfg.drag || 'Drag', turn: cfg.turn || 'Drag to turn', add: cfg.add || 'Add', open: cfg.open || 'Open' };
		cur = el('div', 'mj-cursor');
		cur.setAttribute('aria-hidden', 'true');
		body.appendChild(cur);
		var x = 0, y = 0;
		on(d, 'pointermove', function (e) {
			if (e.pointerType !== 'mouse') { return; }
			x = e.clientX; y = e.clientY;
			var t = e.target.closest ? e.target.closest('[data-mj-cursor]') : null;
			if (t) {
				var key = t.getAttribute('data-mj-cursor');
				cur.textContent = labels[key] || key;
				cur.style.transform = 'translate(' + x + 'px,' + y + 'px)';
				cur.classList.add('is-on');
			} else {
				cur.classList.remove('is-on');
			}
		}, { passive: true });
		on(d, 'pointerleave', function () { cur.classList.remove('is-on'); });
	}

	/* ── Hero stage ─────────────────────────────────────────────── */
	function stage(st) {
		var objs = $$('.mj-stage__obj', st);
		var cards = $$('.mj-stage__card', st);
		var thumbs = $$('[data-mj-go]', st);
		var giant = $('.mj-stage__giant', st);
		var word = $('[data-mj-giant]', st);
		var turn = $('[data-mj-turn]', st);
		var live = $('[data-mj-stage-live]', st);
		var canvas = $('.mj-stage__fx', st);
		var n = objs.length;
		var cur = 0;
		var busy = false;
		var dur = parseInt(st.getAttribute('data-mj-interval'), 10) || 6500;
		var t0 = performance.now();
		var paused = false;
		var visible = true;
		var elapsed = 0;

		function setTint(i) {
			var s = objs[i].getAttribute('data-tint') || '';
			s.split(';').forEach(function (p) {
				var kv = p.split(':');
				if (kv.length === 2) { st.style.setProperty(kv[0].trim(), kv[1].trim()); }
			});
		}
		function show(i) {
			if (busy || i === cur || !n) { return; }
			var from = objs[cur];
			var to = objs[i];
			busy = true;
			var done = function () {
				from.classList.remove('is-on');
				from.setAttribute('aria-hidden', 'true');
				to.classList.add('is-on');
				to.removeAttribute('aria-hidden');
				busy = false;
			};
			if (!calm) {
				liquid(from, to, canvas, turn, done);
			} else {
				done();
			}
			cards[cur].hidden = true; cards[cur].classList.remove('is-on');
			cards[i].hidden = false; cards[i].classList.add('is-on');
			if (thumbs.length) {
				thumbs[cur].classList.remove('is-on'); thumbs[cur].removeAttribute('aria-current');
				thumbs[i].classList.add('is-on'); thumbs[i].setAttribute('aria-current', 'true');
				thumbs[cur].style.setProperty('--p', 0);
			}
			if (word && giant) {
				giant.classList.add('is-swap');
				setTimeout(function () {
					var t = to.getAttribute('data-word') || '';
					word.textContent = t;
					giant.style.setProperty('--n', Math.max(4, t.length));
					giant.classList.remove('is-swap');
				}, calm ? 0 : 380);
			}
			setTint(i);
			if (live) { live.textContent = (cards[i].getAttribute('aria-label') || ''); }
			cur = i;
			elapsed = 0;
			t0 = performance.now();
		}
		thumbs.forEach(function (b) { on(b, 'click', function () { show(+b.getAttribute('data-mj-go')); }); });
		on(st, 'pointerenter', function () { paused = true; });
		on(st, 'pointerleave', function () { paused = false; t0 = performance.now() - elapsed; });
		on(st, 'focusin', function () { paused = true; });
		on(st, 'focusout', function () { paused = false; t0 = performance.now() - elapsed; });
		inView(st, function (v) { visible = v; if (v) { t0 = performance.now() - elapsed; } });
		on(d, 'visibilitychange', function () { if (!d.hidden) { t0 = performance.now() - elapsed; } });
		// Autoplay with the progress ring.
		if (n > 1 && !reduce) {
			var run = function (now) {
				if (!paused && visible && !d.hidden && !busy) {
					elapsed = now - t0;
					var p = clamp(elapsed / dur, 0, 1);
					if (thumbs[cur]) { thumbs[cur].style.setProperty('--p', p.toFixed(3)); }
					if (p >= 1) { show((cur + 1) % n); }
				}
				w.requestAnimationFrame(run);
			};
			w.requestAnimationFrame(run);
		}
		// Pointer parallax at different depths, and the drag that turns the bouquet.
		var layers = $$('[data-mj-depth]', st);
		var px = 0, py = 0, tx = 0, ty = 0, rot = 0, rotT = 0, dragging = false, x0 = 0, r0 = 0;
		if (!calm) {
			on(st, 'pointermove', function (e) {
				var r = st.getBoundingClientRect();
				tx = (e.clientX - r.left) / r.width - 0.5;
				ty = (e.clientY - r.top) / r.height - 0.5;
				if (dragging) { rotT = clamp(r0 + (e.clientX - x0) / 6, -28, 28); }
				tick();
			}, { passive: true });
			on(turn, 'pointerdown', function (e) {
				if (e.button) { return; }
				dragging = true; x0 = e.clientX; r0 = rotT;
				turn.setPointerCapture && turn.setPointerCapture(e.pointerId);
			});
			on(turn, 'pointermove', function (e) {
				if (dragging && e.pointerType !== 'mouse') {
					rotT = clamp(r0 + (e.clientX - x0) / 5, -28, 28);
					tick();
				}
			});
			var up = function (e) {
				if (!dragging) { return; }
				dragging = false;
				// A swipe on a phone changes the bouquet.
				var dx = e.clientX - x0;
				if (e.pointerType !== 'mouse' && Math.abs(dx) > 60) { show(((dx < 0) !== rtl ? cur + 1 : cur - 1 + n) % n); }
				rotT = 0;
				tick();
			};
			on(turn, 'pointerup', up);
			on(turn, 'pointercancel', up);
			jobs.push(function () {
				px += (tx - px) * 0.12; py += (ty - py) * 0.12; rot += (rotT - rot) * 0.15;
				layers.forEach(function (l) {
					var k = Number(l.getAttribute('data-mj-depth')) || 0.5;
					l.style.setProperty('--px', (px * k * 40).toFixed(1) + 'px');
					l.style.setProperty('--py', (py * k * 30).toFixed(1) + 'px');
					if (l.classList.contains('mj-stage__giant')) { l.style.transform = 'translate3d(' + (px * -18).toFixed(1) + 'px,' + (py * -10).toFixed(1) + 'px,0)'; }
				});
				objs.forEach(function (o) {
					o.style.setProperty('--ox', (px * 14).toFixed(1) + 'px');
					o.style.setProperty('--oy', (py * 8).toFixed(1) + 'px');
					o.style.setProperty('--ry', rot.toFixed(2) + 'deg');
					o.style.setProperty('--lit', (1 + rot / 160).toFixed(3));
				});
				if (Math.abs(tx - px) > 0.001 || Math.abs(rotT - rot) > 0.05) { tick(); }
			});
			tick();
			// Phones: tilting moves the petals (after a tap on iOS), else they drift.
			if (!fine && w.DeviceOrientationEvent) {
				var start = function () {
					on(w, 'deviceorientation', function (e) {
						if (e.gamma === null) { return; }
						tx = clamp(e.gamma / 45, -0.5, 0.5);
						ty = clamp((e.beta - 45) / 60, -0.5, 0.5);
						tick();
					}, { passive: true });
				};
				if (typeof w.DeviceOrientationEvent.requestPermission === 'function') {
					on(st, 'click', function ask() {
						st.removeEventListener('click', ask);
						w.DeviceOrientationEvent.requestPermission().then(function (s) { if (s === 'granted') { start(); } }).catch(function () {});
					});
				} else {
					start();
				}
			}
		}
	}

	/* The slide change: a liquid displacement between the two cut-outs
	 * (WebGL), else a 2D cross-fade on a canvas. Created on first use, after
	 * the first paint; nothing runs between changes. */
	var gl = null;
	var glProg = null;
	function snapshot(fig, W, H) {
		var c = d.createElement('canvas');
		c.width = W; c.height = H;
		var img = $('img', fig);
		if (!img || !img.complete || !img.naturalWidth) { return c; }
		var ctx = c.getContext('2d');
		var k = Math.min(W / img.naturalWidth, H / img.naturalHeight);
		var iw = img.naturalWidth * k, ih = img.naturalHeight * k;
		try { ctx.drawImage(img, (W - iw) / 2, H - ih, iw, ih); } catch (e) { /* cross-origin: leave empty */ }
		return c;
	}
	function liquid(from, to, canvas, box, done) {
		if (!canvas || !box) { done(); return; }
		var r = box.getBoundingClientRect();
		var dpr = Math.min(2, w.devicePixelRatio || 1);
		var W = Math.max(2, Math.round(r.width * dpr)), H = Math.max(2, Math.round(r.height * dpr));
		canvas.width = W; canvas.height = H;
		var a = snapshot(from, W, H), b = snapshot(to, W, H);
		var t0 = performance.now(), D = 950;
		var finish = function () { canvas.classList.remove('is-on'); box.classList.remove('is-fx'); from.style.opacity = ''; to.style.opacity = ''; done(); };
		from.style.opacity = '0'; to.style.opacity = '0';
		canvas.classList.add('is-on');
		if (!gl) {
			try {
				gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true }) || null;
			} catch (e) { gl = null; }
			if (gl) {
				var vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
				var fs = 'precision mediump float;varying vec2 v;uniform sampler2D A;uniform sampler2D B;uniform float t;' +
					'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
					'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
					'void main(){float k=n(v*6.+t*2.);vec2 dd=vec2(n(v*4.+3.+t),n(v*4.-t))-.5;float m=smoothstep(0.,1.,t*1.4-.2+(k-.5)*.6);' +
					'vec4 a=texture2D(A,v+dd*.18*m);vec4 b=texture2D(B,v-dd*.18*(1.-m));gl_FragColor=mix(a,b,m);}';
				var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
				glProg = gl.createProgram();
				gl.attachShader(glProg, sh(gl.VERTEX_SHADER, vs));
				gl.attachShader(glProg, sh(gl.FRAGMENT_SHADER, fs));
				gl.linkProgram(glProg);
				if (!gl.getProgramParameter(glProg, gl.LINK_STATUS)) { gl = null; }
				else {
					gl.useProgram(glProg);
					var buf = gl.createBuffer();
					gl.bindBuffer(gl.ARRAY_BUFFER, buf);
					gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
					var loc = gl.getAttribLocation(glProg, 'p');
					gl.enableVertexAttribArray(loc);
					gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
					gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
				}
			}
			if (!gl) { canvas.setAttribute('data-2d', '1'); }
		}
		if (gl && !canvas.getAttribute('data-2d')) {
			var tex = function (unit, src) {
				var tx = gl.createTexture();
				gl.activeTexture(gl.TEXTURE0 + unit);
				gl.bindTexture(gl.TEXTURE_2D, tx);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
				return tx;
			};
			var ta = tex(0, a), tb = tex(1, b);
			gl.uniform1i(gl.getUniformLocation(glProg, 'A'), 0);
			gl.uniform1i(gl.getUniformLocation(glProg, 'B'), 1);
			var ut = gl.getUniformLocation(glProg, 't');
			gl.viewport(0, 0, W, H);
			var step = function (now) {
				var t = clamp((now - t0) / D, 0, 1);
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.uniform1f(ut, t);
				gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
				if (t < 1) { w.requestAnimationFrame(step); } else { gl.deleteTexture(ta); gl.deleteTexture(tb); finish(); }
			};
			w.requestAnimationFrame(step);
			return;
		}
		var ctx = canvas.getContext('2d');
		var step2 = function (now) {
			var t = clamp((now - t0) / (D * 0.7), 0, 1);
			ctx.clearRect(0, 0, W, H);
			ctx.globalAlpha = 1 - t; ctx.drawImage(a, 0, 0);
			ctx.globalAlpha = t; ctx.drawImage(b, 0, 0);
			ctx.globalAlpha = 1;
			if (t < 1) { w.requestAnimationFrame(step2); } else { finish(); }
		};
		w.requestAnimationFrame(step2);
	}

	/* ── Tilt, counts, the moving line ─────────────────────────── */
	function tilt() {
		if (!fine || calm) { return; }
		$$('[data-mj-tilt]').forEach(function (t) {
			var a = $('.mj-tile__in', t) || t;
			on(t, 'pointermove', function (e) {
				var r = t.getBoundingClientRect();
				var x = (e.clientX - r.left) / r.width - 0.5;
				var y = (e.clientY - r.top) / r.height - 0.5;
				a.style.setProperty('--ty', (x * 16).toFixed(2) + 'deg');
				a.style.setProperty('--tx', (-y * 12).toFixed(2) + 'deg');
			});
			on(t, 'pointerleave', function () { a.style.setProperty('--ty', '0deg'); a.style.setProperty('--tx', '0deg'); });
		});
	}
	function counts() {
		$$('[data-mj-count]').forEach(function (c) {
			var to = parseInt(c.getAttribute('data-mj-count'), 10) || 0;
			if (reduce || !to) { return; }
			c.textContent = '0';
			inView(c, function (v) {
				if (!v) { return; }
				var t0 = performance.now();
				var step = function (now) {
					var p = clamp((now - t0) / 1400, 0, 1);
					c.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
					if (p < 1) { w.requestAnimationFrame(step); }
				};
				w.requestAnimationFrame(step);
			}, { once: true, threshold: 0.4 });
		});
	}
	function loops() {
		var tracks = $$('[data-mj-loop] .mj-loop__track');
		if (!tracks.length || reduce || !tracks[0].getAnimations) { return; }
		var y = w.pageYOffset, t = performance.now(), rate = 1;
		jobs.push(function () {
			var ny = w.pageYOffset, nt = performance.now();
			var v = Math.min(6, Math.abs(ny - y) / Math.max(1, nt - t) * 4);
			y = ny; t = nt;
			rate += ((1 + v) - rate) * 0.2;
			tracks.forEach(function (tr) { tr.getAnimations().forEach(function (an) { an.playbackRate = rate; }); });
			if (rate > 1.02) { setTimeout(tick, 60); }
		});
	}

	/* ── Flash sale: flip digits, the deck, the end ─────────────── */
	function flash(f) {
		var end = parseInt(f.getAttribute('data-mj-end'), 10) || 0;
		var groups = {};
		$$('.mj-flip__grp', f).forEach(function (g) { groups[g.getAttribute('data-mj-unit')] = $$('.mj-flip__d', g); });
		var set = function (unit, str) {
			(groups[unit] || []).forEach(function (dg, i) {
				var v = str.charAt(i);
				if (dg.getAttribute('data-v') === v) { return; }
				dg.setAttribute('data-v', v);
				var b = $('b', dg);
				if (reduce) { b.textContent = v; return; }
				dg.classList.remove('is-flip'); void dg.offsetWidth; dg.classList.add('is-flip');
				setTimeout(function () { b.textContent = v; }, 240);
			});
		};
		var pad = function (x) { return (x < 10 ? '0' : '') + x; };
		var timer = setInterval(function () {
			var left = Math.max(0, Math.floor((end - Date.now()) / 1000));
			set('d', pad(Math.min(99, Math.floor(left / 86400))));
			set('h', pad(groups.d ? Math.floor((left % 86400) / 3600) : Math.min(99, Math.floor(left / 3600))));
			set('m', pad(Math.floor((left % 3600) / 60)));
			set('s', pad(left % 60));
			if (end && left <= 0) {
				clearInterval(timer);
				// The sale has ended: prices go back, the section folds away.
				$$('[data-mj-price]', f).forEach(function (p) {
					var was = p.getAttribute('data-was');
					if (was) { p.textContent = was; }
				});
				f.style.maxHeight = f.offsetHeight + 'px';
				setTimeout(function () { f.classList.add('is-ended'); }, 1200);
			}
		}, 1000);
		deck($('[data-mj-deck]', f));
	}
	function deck(dk) {
		if (!dk) { return; }
		var cards = $$('.mj-deck__card', dk);
		if (cards.length < 2) { return; }
		var order = cards.slice();
		var place = function () { order.forEach(function (c, i) { c.style.setProperty('--d', i); c.setAttribute('aria-hidden', i ? 'true' : 'false'); }); };
		place();
		var top = null, x0 = 0, dx = 0, v = 0, lt = 0, lx = 0, moved = false;
		on(dk, 'pointerdown', function (e) {
			if (e.button || (e.target.closest && e.target.closest('[data-yf-add],[data-yf-quick]'))) { return; }
			top = order[0]; x0 = e.clientX; dx = 0; v = 0; lt = performance.now(); lx = e.clientX; moved = false;
			top.classList.add('is-dragging');
		});
		on(w, 'pointermove', function (e) {
			if (!top) { return; }
			dx = e.clientX - x0;
			if (Math.abs(dx) > 5) { moved = true; }
			var now = performance.now();
			v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
			top.style.setProperty('--dx', dx + 'px');
			top.style.setProperty('--dr', (dx / 14).toFixed(1) + 'deg');
		});
		var release = function () {
			if (!top) { return; }
			var c = top; top = null;
			c.classList.remove('is-dragging');
			if (Math.abs(dx) > 90 || Math.abs(v) > 0.6) {
				// The top card flies off; the next one rises.
				var dir = (dx || v) > 0 ? 1 : -1;
				c.style.setProperty('--dx', (dir * 700) + 'px');
				c.style.setProperty('--dr', (dir * 40) + 'deg');
				c.classList.add('is-gone');
				setTimeout(function () {
					order.push(order.shift());
					c.classList.remove('is-gone');
					c.style.setProperty('--dx', '0px'); c.style.setProperty('--dr', '0deg');
					place();
				}, reduce ? 0 : 420);
			} else {
				c.style.setProperty('--dx', '0px'); c.style.setProperty('--dr', '0deg');
			}
		};
		on(w, 'pointerup', release);
		on(w, 'pointercancel', release);
		on(dk, 'click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
		on(dk, 'dragstart', function (e) { e.preventDefault(); });
	}

	/* ── The ring of every product ──────────────────────────────── */
	function ring(r) {
		var raw;
		try { raw = JSON.parse($('[data-mj-ring-data]', r).textContent || '[]'); } catch (e) { raw = []; }
		// Pictures and links leave the page's own data only as http(s) addresses.
		var data = (Array.isArray(raw) ? raw : []).filter(function (it) { return it && 'object' === typeof it; }).map(function (it) {
			it.img = safeUrl(it.img);
			it.link = safeUrl(it.link);
			return it;
		});
		var N = data.length;
		if (N < 3) { return; }
		var sec = r.closest('.mj-ringsec') || r.parentNode;
		var nEl = $('[data-mj-ring-n]', sec), link = $('[data-mj-ring-link]', sec), noEl = $('[data-mj-ring-no]', sec);
		var catEl = $('[data-mj-ring-cat]', sec), wasEl = $('[data-mj-ring-was]', sec), prEl = $('[data-mj-ring-price]', sec);
		var stageEl = el('div', 'mj-ring__stage');
		r.appendChild(stageEl);
		r.classList.add('is-live');
		// Desktop: 12 places on a ring of about 600 px, the front one at 280 px.
		// Phones: a coverflow of three, each fully on the screen.
		var narrow = r.clientWidth < 600;
		var SLOTS = Math.min(narrow ? 9 : 12, N);
		var step = 360 / SLOTS;
		var radius = function () { return narrow ? r.clientWidth * 0.36 : clamp(r.clientWidth * 0.46, 300, 680); };
		var pool = [];
		for (var i = 0; i < SLOTS; i++) {
			var b = el('button', 'mj-ring__item');
			b.type = 'button';
			b.tabIndex = -1;
			var im = el('img');
			im.alt = '';
			im.decoding = 'async';
			b.appendChild(im);
			stageEl.appendChild(b);
			pool.push({ b: b, img: im, idx: -1 });
		}
		var pos = 0, target = 0, vel = 0, dragging = false, x0 = 0, p0 = 0, lx = 0, lt = 0, moved = false;
		var sign = rtl ? -1 : 1;
		var wrap = function (k) { return ((k % N) + N) % N; };
		var current = -1;
		var meta = function (k) {
			if (k === current) { return; }
			current = k;
			var it = data[k];
			if (nEl) { nEl.textContent = ('00' + (k + 1)).slice(-3); }
			if (link) { link.textContent = it.name; link.href = it.link; }
			if (noEl) { noEl.textContent = it.no; }
			if (catEl) { catEl.textContent = it.c; }
			if (wasEl) { wasEl.textContent = it.w || ''; }
			if (prEl) { prEl.textContent = it.p; }
		};
		var R = radius();
		on(w, 'resize', function () { narrow = r.clientWidth < 600; R = radius(); draw(); });
		var draw = function () {
			var base = Math.round(pos);
			pool.forEach(function (s, j) {
				var off = j - Math.floor(SLOTS / 2);
				var k = wrap(base + off);
				var rel = (base + off) - pos;
				var ang = rel * step * sign;
				var rad = ang * Math.PI / 180;
				var depth = (Math.cos(rad) + 1) / 2; // 1 front, 0 back
				if (s.idx !== k) {
					s.idx = k;
					s.img.removeAttribute('src');
					s.img.className = data[k].cut ? '' : 'is-win';
					s.b.setAttribute('aria-label', data[k].name);
					s.b.setAttribute('data-k', k);
				}
				// Pictures load only near the front.
				if (!s.img.getAttribute('src') && data[k].img && Math.abs(rel) < 7) { s.img.src = data[k].img; }
				// A wide, shallow ellipse: the full width across, little depth.
				var x = Math.sin(rad) * R, z = (Math.cos(rad) - 1) * (narrow ? R : Math.min(R, 260));
				// Front about 280 px tall, its neighbours about 200, the next ones smaller.
				var sc = narrow ? 0.3 + depth * 0.5 : 0.35 + Math.pow(depth, 6) * 0.8;
				s.b.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
				s.b.style.zIndex = String(Math.round(depth * 100));
				// About five show at once: the front, two each side; the back half stays out of sight.
				s.b.style.opacity = depth < (narrow ? 0.7 : 0.55) ? '0' : '1';
				if (!calm) { s.b.style.filter = 'blur(' + ((1 - depth) * 4).toFixed(1) + 'px) saturate(' + (0.4 + depth * 0.6).toFixed(2) + ')'; }
			});
			meta(wrap(Math.round(pos)));
		};
		var anim = function () {
			if (!dragging) {
				if (Math.abs(vel) > 0.002) { target += vel; vel *= 0.92; if (Math.abs(vel) <= 0.002) { target = Math.round(target); } }
				pos += (target - pos) * (reduce ? 1 : 0.12);
			}
			draw();
			if (dragging || Math.abs(target - pos) > 0.001 || Math.abs(vel) > 0.002) { w.requestAnimationFrame(anim); } else { pos = target; draw(); running = false; }
		};
		var running = false;
		var go = function () { if (!running) { running = true; w.requestAnimationFrame(anim); } };
		on(r, 'pointerdown', function (e) {
			if (e.button) { return; }
			dragging = true; moved = false; x0 = e.clientX; p0 = pos; lx = e.clientX; lt = performance.now(); vel = 0;
			r.setPointerCapture && r.setPointerCapture(e.pointerId);
			go();
		});
		on(r, 'pointermove', function (e) {
			if (!dragging) { return; }
			var dx = e.clientX - x0;
			if (Math.abs(dx) > 5) { moved = true; }
			pos = p0 - (dx / (R * 0.5)) * sign;
			target = pos;
			var now = performance.now();
			vel = -((e.clientX - lx) / Math.max(1, now - lt)) * 0.06 * sign;
			lx = e.clientX; lt = now;
		});
		var up = function (e) {
			if (!dragging) { return; }
			dragging = false;
			if (!moved && e.target.closest && e.target.closest('.mj-ring__item')) {
				var k = parseInt(e.target.closest('.mj-ring__item').getAttribute('data-k'), 10);
				var delta = k - wrap(Math.round(pos));
				if (delta > N / 2) { delta -= N; } else if (delta < -N / 2) { delta += N; }
				if (delta === 0) { if (data[k].link) { location.href = data[k].link; } return; }
				target = Math.round(pos) + delta; vel = 0;
			} else if (Math.abs(vel) < 0.01) {
				target = Math.round(pos);
			}
			go();
		};
		on(r, 'pointerup', up);
		on(r, 'pointercancel', up);
		var nudge = function (k) { vel = 0; target = Math.round(target) + k; go(); };
		on($('[data-mj-ring-next]', sec), 'click', function () { nudge(1); });
		on($('[data-mj-ring-prev]', sec), 'click', function () { nudge(-1); });
		on(r, 'keydown', function (e) {
			if (e.key === 'ArrowRight') { nudge(rtl ? -1 : 1); e.preventDefault(); }
			if (e.key === 'ArrowLeft') { nudge(rtl ? 1 : -1); e.preventDefault(); }
			if (e.key === 'Enter' && data[wrap(Math.round(pos))].link) { location.href = data[wrap(Math.round(pos))].link; }
		});
		draw();
	}

	/* ── Rails dragged with inertia (best sellers, the shelf) ───── */
	function railDrag(t) {
		if (!fine) { return; }
		var down = false, x0 = 0, s0 = 0, v = 0, lx = 0, lt = 0, moved = false, raf = 0;
		on(t, 'pointerdown', function (e) {
			if (e.pointerType !== 'mouse' || e.button) { return; }
			down = true; moved = false; x0 = e.clientX; s0 = t.scrollLeft; lx = e.clientX; lt = Date.now(); v = 0;
			w.cancelAnimationFrame(raf);
			t.style.scrollSnapType = 'none';
		});
		on(w, 'pointermove', function (e) {
			if (!down) { return; }
			var dx = e.clientX - x0;
			if (Math.abs(dx) > 4) { moved = true; }
			t.scrollLeft = s0 - dx;
			var now = Date.now();
			v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
		});
		on(w, 'pointerup', function () {
			if (!down) { return; }
			down = false;
			var vel = -v * 16;
			var step = function () {
				vel *= 0.94;
				t.scrollLeft += vel;
				if (Math.abs(vel) > 0.5 && !reduce) { raf = w.requestAnimationFrame(step); } else { t.style.scrollSnapType = ''; }
			};
			raf = w.requestAnimationFrame(step);
		});
		on(t, 'click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
		on(t, 'dragstart', function (e) { e.preventDefault(); });
	}

	/* ── Best sellers ───────────────────────────────────────────── */
	function ranks(rk) {
		var tabs = $$('[data-mj-tab]', rk);
		var bar = $('[data-mj-rank-progress]', rk);
		var active = function () { return $$('.mj-ranks__panel', rk).filter(function (p) { return !p.hidden; })[0]; };
		var update = function () {
			var p = active();
			if (!p) { return; }
			var rail = $('.mj-ranks__rail', p);
			var items = $$('.mj-rank', rail);
			var rr = rail.getBoundingClientRect();
			var best = 0, bd = 1e9;
			items.forEach(function (it, i) {
				var b = it.getBoundingClientRect();
				var dd = Math.abs((rtl ? rr.right - b.right : b.left - rr.left) - 40);
				if (dd < bd) { bd = dd; best = i; }
			});
			items.forEach(function (it, i) { it.classList.toggle('is-on', i === best); });
			if (bar) { bar.style.setProperty('--p', ((best + 1) / items.length * 100).toFixed(1) + '%'); }
		};
		$$('.mj-ranks__rail', rk).forEach(function (rail) {
			railDrag(rail);
			on(rail, 'scroll', function () { w.requestAnimationFrame(update); }, { passive: true });
		});
		tabs.forEach(function (t) {
			on(t, 'click', function () {
				tabs.forEach(function (o) {
					var sel = o === t;
					o.setAttribute('aria-selected', sel ? 'true' : 'false');
					o.tabIndex = sel ? 0 : -1;
					var panel = d.getElementById(o.getAttribute('aria-controls'));
					if (panel) { panel.hidden = !sel; }
				});
				update();
			});
			on(t, 'keydown', function (e) {
				var i = tabs.indexOf(t);
				var k = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : (e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0);
				if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click(); }
			});
		});
		var move = function (k) {
			var p = active();
			var rail = p && $('.mj-ranks__rail', p);
			if (!rail) { return; }
			var it = $('.mj-rank', rail);
			rail.scrollBy({ left: (it ? it.offsetWidth : 330) * k * (rtl ? -1 : 1), behavior: reduce ? 'auto' : 'smooth' });
		};
		on($('[data-mj-rank-next]', rk), 'click', function () { move(1); });
		on($('[data-mj-rank-prev]', rk), 'click', function () { move(-1); });
		inView(rk, function (v) { if (v) { $$('.mj-rank', rk).forEach(function (r) { r.classList.add('is-seen'); }); } }, { once: true, threshold: 0.2 });
		update();
	}

	/* ── Scene: tags and lines, arrival countdown ───────────────── */
	function scene(sc) {
		inView(sc, function (v) { if (v) { sc.classList.add('is-in'); } }, { once: true, threshold: 0.3 });
		$$('[data-mj-until]', sc).forEach(function (b) {
			var until = parseInt(b.getAttribute('data-mj-until'), 10);
			var left = $('[data-mj-left]', b);
			var upd = function () {
				var m = Math.floor((until - Date.now()) / 60000);
				if (m < 0) { clearInterval(id); return; }
				if (left && w.mjHm) { left.textContent = w.mjHm(m); }
			};
			var id = setInterval(upd, 30000);
		});
	}

	/* ── Colour: lights rise, the lens names the colour ─────────── */
	function tubes(tb) {
		inView(tb, function (v) { if (v) { tb.classList.add('is-in'); } }, { once: true, threshold: 0.25 });
		var row = $('.mj-tubes__row', tb);
		var bars = $$('i', row);
		var lens = $('[data-mj-lens]', tb);
		var inner = $('.mj-lens__in', lens);
		var lab = $('[data-mj-lens-lab]', lens);
		var labels = {};
		try { labels = JSON.parse(tb.getAttribute('data-labels') || '{}'); } catch (e) { labels = {}; }
		var shop = tb.getAttribute('data-shop') || '/';
		var group = '';
		var lensBars = [];
		for (var i = 0; i < 17; i++) { var b = el('i'); inner.appendChild(b); lensBars.push(b); }
		var at = function (clientX) {
			var r = tb.getBoundingClientRect();
			var x = clamp(clientX - r.left, 0, r.width);
			var idx = clamp(Math.floor(x / r.width * bars.length), 0, bars.length - 1);
			lens.style.setProperty('--lx', (x - lens.offsetWidth / 2).toFixed(0) + 'px');
			lensBars.forEach(function (lb, j) {
				var src = bars[clamp(idx - 8 + j, 0, bars.length - 1)];
				lb.style.background = 'linear-gradient(180deg,' + src.style.getPropertyValue('--c') + ',' + src.style.getPropertyValue('--c') + ')';
				lb.style.height = src.style.getPropertyValue('--h');
			});
			group = bars[idx].getAttribute('data-g') || '';
			lab.textContent = labels[group] || '';
			tb.classList.add('is-live');
		};
		on(tb, 'pointermove', function (e) { at(e.clientX); }, { passive: true });
		on(tb, 'pointerdown', function (e) { at(e.clientX); });
		on(tb, 'click', function () {
			if (group) { location.href = shop + (shop.indexOf('?') > -1 ? '&' : '?') + 'mj_colour=' + encodeURIComponent(group); }
		});
		// The lens rests over the first colour until the visitor moves it.
		inView(tb, function (v) { if (v) { var r = tb.getBoundingClientRect(); at(r.left + r.width * 0.22); } }, { once: true, threshold: 0.4 });
	}

	/* ── Catalogue: filters over REST, FLIP, more ───────────────── */
	function svgEl(tag, attrs) {
		var e = d.createElementNS('http://www.w3.org/2000/svg', tag);
		Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
		return e;
	}
	function plusIcon() {
		var s = svgEl('svg', { viewBox: '0 0 14 14', width: '14', height: '14', 'aria-hidden': 'true', focusable: 'false' });
		s.appendChild(svgEl('path', { d: 'M7 0v14M0 7h14', stroke: 'currentColor', 'stroke-width': '1.6' }));
		return s;
	}
	function budIcon(tpl) { return tpl ? tpl.cloneNode(true) : null; }
	function buildCard(c, bud) {
		var li = el('li');
		li.setAttribute('data-id', c.id);
		var a = el('article', 'mj-card yf-card');
		a.setAttribute('data-product-id', c.id);
		if (c.tint) { a.style.setProperty('--mj-tint-1', c.tint[0]); a.style.setProperty('--mj-tint-2', c.tint[1]); }
		var no = el('p', 'mj-card__no mj-mono', 'No. ');
		no.appendChild(el('span', 'mj-num', c.no));
		a.appendChild(no);
		if (c.badge) { a.appendChild(el('p', 'mj-card__badge mj-mono' + (c.badge[0] === 'sale' ? ' is-sale' : ''), c.badge[1])); }
		if (bud) {
			var wb = el('button', 'mj-card__wish yf-wish yf-card__wish');
			wb.type = 'button';
			wb.setAttribute('data-yf-wish', c.id);
			wb.setAttribute('aria-pressed', c.wish ? 'true' : 'false');
			wb.setAttribute('aria-label', (cfg.save || 'Save %s').replace('%s', c.name));
			wb.appendChild(budIcon(bud));
			a.appendChild(wb);
		}
		var ob = el('a', 'mj-card__obj');
		ob.href = c.link; ob.tabIndex = -1; ob.setAttribute('aria-hidden', 'true');
		if (c.img) {
			var im = el('img', c.cut ? 'mj-cut mj-card__img' : 'mj-card__img');
			im.src = c.img; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
			if (c.cut) { ob.appendChild(im); } else { var win = el('span', 'mj-window mj-card__img'); win.appendChild(im); ob.appendChild(win); }
		}
		a.appendChild(ob);
		var h = el('h3', 'mj-card__title');
		var hl = el('a', '', c.name); hl.href = c.link;
		h.appendChild(hl);
		a.appendChild(h);
		if (c.meta) { a.appendChild(el('p', 'mj-card__meta mj-mono', c.meta)); }
		var foot = el('div', 'mj-card__foot');
		var pr = el('p', 'mj-card__price mj-num');
		if (c.was) { pr.appendChild(el('s', '', c.was)); pr.appendChild(d.createTextNode(' ')); }
		pr.appendChild(el('span', '', c.price));
		foot.appendChild(pr);
		if (c.add) {
			var add = el('a', 'mj-round mj-card__add yf-card__add');
			add.href = c.url;
			add.setAttribute(c.add === 'add' ? 'data-yf-add' : 'data-yf-quick', c.id);
			add.setAttribute('data-mj-cursor', 'add');
			add.setAttribute('aria-label', (c.add === 'add' ? (cfg.addTo || 'Add %s to your basket') : (cfg.choose || 'Choose a size of %s')).replace('%s', c.name));
			if (c.add === 'add') { add.rel = 'nofollow'; } else { add.setAttribute('aria-haspopup', 'dialog'); }
			add.appendChild(plusIcon());
			foot.appendChild(add);
		}
		a.appendChild(foot);
		li.appendChild(a);
		return li;
	}
	function catalogue(cat) {
		var grid = $('[data-mj-grid]', cat);
		var endpoint = cat.getAttribute('data-endpoint');
		var per = parseInt(cat.getAttribute('data-per'), 10) || 12;
		var lang = cat.getAttribute('data-lang') || '';
		var moreWrap = $('[data-mj-more-wrap]', cat), more = $('[data-mj-more]', cat), ringEl = $('[data-mj-more-ring]', cat), note = $('[data-mj-more-note]', cat);
		var showing = $('[data-mj-showing]', cat), empty = $('[data-mj-empty]', cat);
		var budTpl = $('.mj-bud', cat);
		var state = { cat: cat.getAttribute('data-cat') || '0', tag: cat.getAttribute('data-tag') || '0', s: cat.getAttribute('data-s') || '', colour: cat.getAttribute('data-colour') || '', price: '', sort: 'best', sale: cat.getAttribute('data-sale') || '0' };
		var ids = null, total = parseInt(cat.getAttribute('data-total'), 10) || 0, shown = $$('li', grid).length, loading = false;
		var url = function (offset) {
			var q = ['offset=' + offset, 'limit=' + per];
			Object.keys(state).forEach(function (k) { if (state[k] && state[k] !== '0') { q.push(k + '=' + encodeURIComponent(state[k])); } });
			if (lang) { q.push('lang=' + lang); }
			return endpoint + (endpoint.indexOf('?') > -1 ? '&' : '?') + q.join('&');
		};
		var words = function () {
			if (showing) { showing.textContent = (cfg.showing || 'Showing %1$s of %2$s').replace('%1$s', shown).replace('%2$s', total); }
			if (ringEl) { ringEl.style.strokeDashoffset = String(Math.round(100 - 100 * shown / Math.max(1, total))); }
			if (note) { note.textContent = (cfg.moreNote || '%1$d of %2$d').replace('%1$d', shown).replace('%2$d', total).replace('%3$d', Math.max(0, total - shown)); }
			if (moreWrap) { moreWrap.hidden = shown >= total; }
			if (empty) { empty.hidden = total > 0; }
		};
		var flip = function (fn) {
			var before = {};
			$$('li', grid).forEach(function (li) { before[li.getAttribute('data-id')] = li.getBoundingClientRect(); });
			fn();
			if (calm) { return; }
			$$('li', grid).forEach(function (li) {
				var b = before[li.getAttribute('data-id')];
				var a = li.getBoundingClientRect();
				if (b) {
					var dx = b.left - a.left, dy = b.top - a.top;
					if (dx || dy) { li.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' }); }
				} else {
					li.animate([{ opacity: 0, transform: 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
				}
			});
		};
		var pending = false;
		var apply = function () {
			if (loading) { pending = true; return; }
			loading = true;
			grid.classList.add('is-busy');
			grid.setAttribute('aria-busy', 'true');
			fetch(url(0), { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (res) {
				ids = res.ids || [];
				total = res.total || 0;
				var keep = {};
				$$('li', grid).forEach(function (li) { keep[li.getAttribute('data-id')] = li; });
				flip(function () {
					var frag = d.createDocumentFragment();
					(res.items || []).forEach(function (c) { frag.appendChild(keep[c.id] || buildCard(c, budTpl)); });
					while (grid.firstChild) { grid.removeChild(grid.firstChild); }
					grid.appendChild(frag);
				});
				shown = (res.items || []).length;
				words();
				countActive();
				body.dispatchEvent(new CustomEvent('yf:loaded', { bubbles: true }));
			}).catch(function () {}).then(function () {
				loading = false;
				grid.classList.remove('is-busy');
				grid.setAttribute('aria-busy', 'false');
				if (pending) { pending = false; apply(); }
			});
		};
		var loadMore = function () {
			if (loading || shown >= total) { return; }
			loading = true;
			if (moreWrap) { moreWrap.classList.add('is-loading'); }
			fetch(url(shown), { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (res) {
				total = res.total || total;
				(res.items || []).forEach(function (c, i) {
					if ($('li[data-id="' + c.id + '"]', grid)) { return; }
					var li = buildCard(c, budTpl);
					grid.appendChild(li);
					if (!calm) { li.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); }
				});
				shown = $$('li', grid).length;
				words();
				grid.dispatchEvent(new CustomEvent('yf:loaded', { bubbles: true }));
			}).catch(function () {}).then(function () {
				loading = false;
				if (moreWrap) { moreWrap.classList.remove('is-loading'); }
			});
		};
		// It also loads by itself as you scroll: on the shop at once, on a page
		// once "Show more" has been used (so the page's end stays reachable).
		var auto = cat.getAttribute('data-auto') === 'scroll';
		on(more, 'click', function () { auto = true; loadMore(); });
		if (moreWrap) { inView(moreWrap, function (v) { if (v && auto) { loadMore(); } }, { margin: '0px 0px 400px 0px' }); }
		$$('[data-mj-f-cat]', cat).forEach(function (a) {
			on(a, 'click', function (e) {
				e.preventDefault();
				$$('[data-mj-f-cat]', cat).forEach(function (o) { o.classList.toggle('is-on', o === a); o.setAttribute('aria-pressed', o === a ? 'true' : 'false'); });
				state.cat = a.getAttribute('data-mj-f-cat');
				apply();
			});
		});
		$$('[data-mj-f-colour]', cat).forEach(function (b) {
			on(b, 'click', function () {
				var g = b.getAttribute('data-mj-f-colour');
				state.colour = state.colour === g ? '' : g;
				$$('[data-mj-f-colour]', cat).forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-mj-f-colour') === state.colour ? 'true' : 'false'); });
				apply();
			});
		});
		on($('[data-mj-f-price]', cat), 'change', function (e) { state.price = e.target.value; apply(); });
		var bar = $('.mj-filters__bar', cat);
		var tog = $('[data-mj-ftoggle]', cat);
		on(tog, 'click', function () {
			var open = !bar.classList.contains('is-open');
			bar.classList.toggle('is-open', open);
			tog.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
		var countActive = function () {
			var n = (state.price ? 1 : 0) + (state.colour ? 1 : 0) + (state.sort !== 'best' ? 1 : 0);
			var b = $('[data-mj-fcount]', cat);
			if (b) { b.textContent = String(n); b.hidden = !n; }
		};
		var sTimer = 0;
		on($('[data-mj-f-s]', cat), 'input', function (e) {
			clearTimeout(sTimer);
			sTimer = setTimeout(function () { state.s = e.target.value.trim(); apply(); }, 280);
		});
		on($('[data-mj-f-sort]', cat), 'change', function (e) { state.sort = e.target.value; apply(); });
		$$('[data-mj-view]', cat).forEach(function (b) {
			on(b, 'click', function () {
				var v = b.getAttribute('data-mj-view');
				$$('[data-mj-view]', cat).forEach(function (o) { o.setAttribute('aria-checked', o === b ? 'true' : 'false'); });
				flip(function () { cat.classList.toggle('is-index', v === 'index'); });
				if (v === 'colour' || state.sort === 'colour') { state.sort = v === 'colour' ? 'colour' : 'best'; apply(); }
			});
		});
	}

	/* ── Quick add with extras ──────────────────────────────────── */
	function wcAjax(endpoint) {
		var p = w.wc_add_to_cart_params;
		return p && p.wc_ajax_url ? p.wc_ajax_url.replace('%%endpoint%%', endpoint) : (cfg.home || '/') + '?wc-ajax=' + endpoint;
	}
	function quick() {
		on(d, 'click', function (e) {
			var chip = e.target.closest && e.target.closest('[data-mj-extra]');
			if (chip) {
				chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
				var q = chip.closest('[data-mj-quick]');
				var go = $('[data-mj-quick-add]', q);
				var sum = parseFloat(go.getAttribute('data-base')) || 0;
				$$('[data-mj-extra][aria-pressed="true"]', q).forEach(function (c) { sum += parseFloat(c.getAttribute('data-price')) || 0; });
				var t = $('[data-mj-quick-total]', q);
				if (t) { t.textContent = t.textContent.replace(/[\d\s.,]+/, ' ' + Math.round(sum).toLocaleString('en-US').replace(/,/g, ' ') + ' ').trim(); }
				return;
			}
			var go2 = e.target.closest && e.target.closest('[data-mj-quick-add]');
			if (!go2) { return; }
			e.preventDefault();
			var card = go2.closest('.mj-card');
			var main = card && $('.mj-card__add[data-yf-add]', card);
			var extras = $$('[data-mj-extra][aria-pressed="true"]', go2.closest('[data-mj-quick]')).map(function (c) { return c.getAttribute('data-mj-extra'); });
			go2.setAttribute('aria-busy', 'true');
			var chain = Promise.resolve();
			extras.forEach(function (id) {
				chain = chain.then(function () {
					var fd = new FormData();
					fd.append('product_id', id);
					fd.append('quantity', '1');
					return fetch(wcAjax('add_to_cart'), { method: 'POST', body: fd, credentials: 'same-origin' });
				});
			});
			chain.then(function () {
				go2.removeAttribute('aria-busy');
				if (main) { main.click(); }
			});
		});
	}

	/* ── The flight into the basket ─────────────────────────────── */
	function flight() {
		var src = null;
		on(d, 'pointerdown', function (e) {
			var b = e.target.closest && e.target.closest('[data-yf-add],[data-mj-quick-add],.single_add_to_cart_button');
			if (!b) { src = null; return; }
			var scope = b.closest('.mj-card,.mj-shelf__item,.mj-deck__card,.mj-rank,.mj-stage,.mj-scenesec,.mj-product,.yf-qv') || d;
			src = $('.mj-stage__obj.is-on img,.mj-card__obj img,.mj-shelf__obj img,.mj-deck__obj img,.mj-rank__obj img,.mj-scene__obj img,.mj-gal__shot.is-on img,.mj-gal__shot img,.yf-qv img', scope);
		}, true);
		on(body, 'yf:added', function () {
			// The basket drawer stays shut here, so a header hidden by the scroll comes back to catch the photo.
			var away = $$('[data-mj-header].is-hidden,.mj-tabbar.is-hidden');
			away.forEach(function (h) { h.classList.remove('is-hidden'); });
			if (away.length) { body.classList.remove('mj-head-off'); }
			w.setTimeout(function () { land(12); }, away.length && !calm ? 420 : 0);
		});
		function land(wait) {
			var bags = $$('[data-mj-bagpill],.mj-tabbar .yf-cartbtn,.mj-header .yf-cartbtn,.yf-cartbtn').filter(function (b) {
				var r = b.getBoundingClientRect();
				return r.width > 0 && r.bottom > 0 && r.top < w.innerHeight && !b.classList.contains('is-empty');
			});
			var bag = bags[0];
			// A bar still sliding back in is caught on a later frame.
			if (!bag && wait > 0) { w.setTimeout(function () { land(wait - 1); }, 60); return; }
			if (!bag) { return; }
			var bump = function () {
				bag.classList.remove('is-bloom', 'is-bump'); void bag.offsetWidth;
				bag.classList.add(bag.hasAttribute('data-mj-bagpill') ? 'is-bump' : 'is-bloom');
			};
			if (!src || calm) { bump(); return; }
			var a = src.getBoundingClientRect();
			var z = bag.getBoundingClientRect();
			if (!a.width) { bump(); return; }
			var size = Math.min(140, Math.max(60, a.width * 0.6));
			var sx = a.left + a.width / 2, sy = a.top + a.height / 2;
			var ex = z.left + z.width / 2, ey = z.top + z.height / 2;
			var cx = (sx + ex) / 2, cy = Math.min(sy, ey) - 160;
			var fly = el('div', 'mj-flyer');
			fly.style.width = size + 'px'; fly.style.height = size + 'px';
			var im = el('img'); im.src = src.currentSrc || src.src; im.alt = '';
			fly.appendChild(im);
			var trail = svgEl('svg', { class: 'mj-trail', 'aria-hidden': 'true' });
			var path = svgEl('path', { d: 'M' + sx + ' ' + sy + ' Q' + cx + ' ' + cy + ' ' + ex + ' ' + ey });
			trail.appendChild(path);
			body.appendChild(trail);
			body.appendChild(fly);
			var t0 = performance.now(), D = 900;
			var step = function (now) {
				var t = clamp((now - t0) / D, 0, 1);
				var e2 = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
				var x = (1 - e2) * (1 - e2) * sx + 2 * (1 - e2) * e2 * cx + e2 * e2 * ex;
				var y = (1 - e2) * (1 - e2) * sy + 2 * (1 - e2) * e2 * cy + e2 * e2 * ey;
				var s = 1 - e2 * 0.8;
				fly.style.transform = 'translate(' + (x - size / 2) + 'px,' + (y - size / 2) + 'px) scale(' + s.toFixed(3) + ') rotate(' + (-14 * e2).toFixed(1) + 'deg)';
				trail.style.opacity = String(1 - t);
				if (t < 1) { w.requestAnimationFrame(step); } else { fly.remove(); trail.remove(); bump(); }
			};
			w.requestAnimationFrame(step);
		}
	}

	/* ── Add-ons: basket pill and free-gift meter ───────────────── */
	function addons(ad) {
		var pillT = $('[data-mj-bag-total]', ad), pillC = $('[data-mj-bag-count]', ad);
		var meter = $('[data-mj-meter]', ad);
		on(body, 'yf:added', function () {
			fetch((cfg.store || '/wp-json/wc/store/v1/') + 'cart', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (c) {
				if (!c || !c.totals) { return; }
				var minor = Math.pow(10, c.totals.currency_minor_unit || 0);
				var sub = (parseInt(c.totals.total_items, 10) + parseInt(c.totals.total_items_tax || 0, 10)) / minor;
				var money = (c.totals.currency_prefix || '') + Math.round(sub).toLocaleString('en-US').replace(/,/g, ' ') + (c.totals.currency_suffix || '');
				if (pillT) { pillT.textContent = money.trim(); }
				if (pillC) { pillC.textContent = String(c.items_count || 0); }
				var pill = $('[data-mj-bagpill]', ad);
				if (pill) { pill.classList.toggle('is-empty', !c.items_count); }
				if (meter) {
					var min = parseFloat(meter.getAttribute('data-min')) || 0;
					var pct = min ? clamp(sub / min, 0, 1) : 1;
					var fill = $('[data-mj-meter-fill]', meter);
					if (fill) { fill.style.setProperty('--p', pct.toFixed(3)); }
					var bar = $('[role="progressbar"]', meter);
					if (bar) { bar.setAttribute('aria-valuenow', String(Math.round(pct * 100))); }
					var tx = $('[data-mj-meter-text]', meter);
					var gift = meter.getAttribute('data-gift') || '';
					if (tx) {
						tx.textContent = pct >= 1 ? (cfg.giftOn || '%s is on us with this order.').replace('%s', gift)
							: (cfg.giftLeft || 'Add %1$s more and %2$s is on us.').replace('%1$s', (c.totals.currency_prefix || '') + Math.ceil(min - sub) + (c.totals.currency_suffix || '')).replace('%2$s', gift);
					}
				}
			}).catch(function () {});
		});
		$$('[data-mj-rail-drag]', ad).forEach(railDrag);
	}

	/* ── Wishlist: the bud opens, petals burst ─────────────────── */
	function burst() {
		on(d, 'click', function (e) {
			var b = e.target.closest && e.target.closest('.mj-card__wish');
			if (!b || calm || b.getAttribute('aria-pressed') === 'true') { return; }
			var box = el('span', 'mj-burst');
			box.setAttribute('aria-hidden', 'true');
			for (var i = 0; i < 8; i++) {
				var p = el('i');
				var ang = i / 8 * Math.PI * 2;
				p.style.setProperty('--bx', Math.cos(ang) * 30 + 'px');
				p.style.setProperty('--by', Math.sin(ang) * 30 + 'px');
				p.style.setProperty('--br', (ang * 57) + 'deg');
				box.appendChild(p);
			}
			b.appendChild(box);
			setTimeout(function () { box.remove(); }, 800);
		}, true);
	}

	/* ── Occasions ──────────────────────────────────────────────── */
	function panels(list) {
		var items = $$('.mj-pan', list);
		var open = function (it) { items.forEach(function (o) { o.classList.toggle('is-open', o === it); }); };
		items.forEach(function (it) {
			on(it, 'pointerenter', function (e) { if (e.pointerType === 'mouse') { open(it); } });
			on(it, 'focusin', function () { open(it); });
		});
	}

	/* ── First visit: petals gather into the wordmark ──────────── */
	function opening() {
		if (reduce || calm || !$('[data-mj-stage]')) { return; }
		try { if (w.sessionStorage.getItem('mjOpened')) { return; } w.sessionStorage.setItem('mjOpened', '1'); } catch (e) { return; }
		var word = $('.mj-header .mj-word');
		var o = el('div', 'mj-open');
		o.setAttribute('aria-hidden', 'true');
		for (var i = 0; i < 16; i++) {
			var p = el('i', 'mj-petal');
			p.style.setProperty('--x', (Math.random() * 100).toFixed(0) + '%');
			p.style.setProperty('--y', (Math.random() * 100).toFixed(0) + '%');
			p.style.setProperty('--s', (20 + Math.random() * 30).toFixed(0) + 'px');
			p.style.setProperty('--r', (Math.random() * 360).toFixed(0) + 'deg');
			p.style.setProperty('--i', i);
			o.appendChild(p);
		}
		if (word) { var wd = word.cloneNode(true); wd.removeAttribute('href'); o.appendChild(wd); }
		body.appendChild(o);
		var close = function () { o.classList.add('is-out'); setTimeout(function () { o.remove(); }, 800); };
		on(o, 'click', close);
		on(d, 'keydown', close, { once: true });
		setTimeout(close, 1100);
	}

	/* ── Product page: delivery choice, basket bar, photos ──────── */
	function when(fs) {
		var val = $('[data-mj-when-value]', fs);
		var pick = $('[data-mj-when-pick]', fs);
		var dateIn = $('[data-mj-when-date]', fs);
		var slot = $('[data-mj-when-slot]', fs);
		var msg = $('[data-mj-when-msg]', fs);
		var anyLabel = slot && slot.options[0] ? slot.options[0].textContent : '';
		var loadSlots = function (date) {
			if (!slot) { return; }
			while (slot.options.length > 1) { slot.remove(1); }
			if (msg) { msg.textContent = ''; }
			if (!date) { return; }
			var url = fs.getAttribute('data-rest') + '?date=' + encodeURIComponent(date) + '&zone=' + encodeURIComponent(fs.getAttribute('data-zone') || '') + '&lang=' + encodeURIComponent(fs.getAttribute('data-lang') || '');
			fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (day) {
				if (!day || day.open === false) { if (msg) { msg.textContent = (day && day.message) || ''; } val.value = ''; return; }
				(day.slots || []).forEach(function (s) {
					if (!s.available) { return; }
					var o = d.createElement('option');
					o.value = s.id;
					o.textContent = s.label + (s.feeText ? ' · ' + s.feeText : '');
					slot.appendChild(o);
				});
				slot.options[0].textContent = anyLabel;
				val.value = date;
			}).catch(function () {});
		};
		$$('input[name="yf_mj_when"]', fs).forEach(function (r) {
			on(r, 'change', function () {
				var isPick = r.value === 'pick';
				if (pick) { pick.hidden = !isPick; }
				if (isPick) { val.value = dateIn && dateIn.value ? dateIn.value : ''; if (dateIn) { dateIn.focus(); } }
				else { val.value = r.getAttribute('data-date') || ''; if (slot) { slot.value = ''; } }
			});
		});
		on(dateIn, 'change', function () { loadSlots(dateIn.value); });
		if (dateIn && dateIn.value) { loadSlots(dateIn.value); }
	}
	function product() {
		$$('[data-mj-when]').forEach(when);
		var bar = $('[data-mj-buybar]');
		var form = $('form.cart');
		if (bar && form) {
			on($('[data-mj-buy]', bar), 'click', function () {
				var b = $('.single_add_to_cart_button', form);
				if (b && !b.disabled && !b.classList.contains('disabled')) { b.click(); }
				else { form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
			});
			// The bar steps aside while the form's own button is on screen.
			var own = $('.single_add_to_cart_button', form);
			if (own) { inView(own, function (v) { bar.classList.toggle('is-away', v); }); }
		}
		var box = d.getElementById('mj-lightbox');
		$$('[data-mj-full]').forEach(function (a) {
			on(a, 'click', function (e) {
				if (!box || !w.YF || !w.YF.open) { return; }
				e.preventDefault();
				var img = $('img', box);
				if (img) { img.src = a.href; img.alt = ''; }
				w.YF.open(box, a);
			});
		});
		// A variation with its own photo takes the scene's place.
		on(body, 'yf:variation', function (e) {
			var v = e.detail || {};
			var obj = $('.mj-scene--product .mj-scene__obj');
			if (!obj) { return; }
			var img = $('img', obj);
			if (!img) { return; }
			if (!img.getAttribute('data-src0')) { img.setAttribute('data-src0', img.currentSrc || img.src); img.setAttribute('data-srcset0', img.getAttribute('srcset') || ''); }
			var vsrc = v.image ? safeUrl(v.image.src) : '';
			if (vsrc && v.image_id && String(v.image_id) !== String(obj.getAttribute('data-att') || '')) {
				img.removeAttribute('srcset');
				img.src = vsrc;
				obj.classList.add('is-photo');
			} else {
				img.src = safeUrl(img.getAttribute('data-src0'));
				if (img.getAttribute('data-srcset0')) { img.setAttribute('srcset', img.getAttribute('data-srcset0')); }
				obj.classList.remove('is-photo');
			}
		});
	}

	function ready(fn) { if (d.readyState !== 'loading') { fn(); } else { on(d, 'DOMContentLoaded', fn); } }
	ready(function () {
		opening();
		// After majorelle.js has split the headings into words.
		setTimeout(function () { letters(); }, 0);
		cursor();
		$$('[data-mj-stage]').forEach(stage);
		tilt();
		counts();
		loops();
		$$('[data-mj-flash]').forEach(flash);
		$$('[data-mj-ring]').forEach(ring);
		$$('[data-mj-ranks]').forEach(ranks);
		$$('[data-mj-scene]').forEach(scene);
		$$('[data-mj-tubes]').forEach(tubes);
		$$('[data-mj-catalogue]').forEach(catalogue);
		$$('[data-mj-addons]').forEach(addons);
		$$('[data-mj-panels]').forEach(panels);
		product();
		quick();
		flight();
		burst();
		on(body, 'yf:loaded', function (e) { letters(e.target); });
	});
}());
