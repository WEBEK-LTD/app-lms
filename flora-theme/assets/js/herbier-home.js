/*
 * Herbier, Greenhouse — the home sections in motion (docs/GREENHOUSE.md §9).
 * The BLOOM hero (petals that open with the scroll, the stem slider), the
 * Colour Bloom (drag, the wheel and the arrow keys, with inertia and a snap
 * to a petal; the lens reads the product under the notch), the colour
 * families, the corridor walk, the sun sale's clock, and the Index (rows
 * that keep coming, the floating cut-out, the flight into the bag).
 *
 * Vanilla, no library. Every DOM write uses textContent, attributes on
 * created nodes, or URLs that passed a same-origin check. Offscreen work
 * pauses (IntersectionObserver); with reduced motion the final states show.
 */
(function () {
	'use strict';

	var d = document;
	var w = window;
	var root = d.documentElement;
	var C = w.hbConfig || {};
	var reduce = !w.matchMedia || w.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var motion = !reduce && C.motion !== false;
	var rtl = root.getAttribute('dir') === 'rtl';

	function $(s, el) { return (el || d).querySelector(s); }
	function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
	function on(el, ev, fn, opt) { if (el) { el.addEventListener(ev, fn, opt || false); } }
	function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function ready(fn) { if (d.readyState !== 'loading') { fn(); } else { on(d, 'DOMContentLoaded', fn); } }
	function safeUrl(u) {
		try {
			var x = new URL(String(u || ''), w.location.href);
			if (x.origin !== w.location.origin) { return ''; }
			return x.href;
		} catch (e) { return ''; }
	}
	function visible(el, cb) {
		if (!('IntersectionObserver' in w)) { cb(true); return; }
		new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { rootMargin: '120px 0px' }).observe(el);
	}

	/* ── The product table printed on the page ─────────────────────── */
	var DATA = null;
	function data() {
		if (DATA) { return DATA; }
		var el = d.getElementById('hb-rows');
		var raw = { keys: [], rows: [], fam: {} };
		try { raw = JSON.parse(el ? el.textContent : '{}'); } catch (e) {}
		var keys = raw.keys || [];
		var rows = (raw.rows || []).map(function (r) {
			var o = {};
			keys.forEach(function (k, i) { o[k] = r[i]; });
			return o;
		});
		var by = {};
		rows.forEach(function (r) { by[r.id] = r; });
		DATA = { rows: rows, by: by, fam: raw.fam || {} };
		return DATA;
	}
	function picture(r, cls) {
		var img = d.createElement('img');
		var src = safeUrl(r.img);
		if (src) { img.src = src; }
		img.alt = '';
		img.decoding = 'async';
		img.loading = 'lazy';
		if (cls) { img.className = cls; }
		if (!r.cut) { img.classList.add('is-photo'); }
		return img;
	}

	/* ── BLOOM hero ───────────────────────────────────────────────── */
	function hero() {
		var el = $('[data-hb-hero]');
		if (!el) { return; }
		var buds = $$('[data-hb-bud]', el);
		var flowers = $$('[data-hb-hero-img]', el);
		var tag = $('[data-hb-hero-tag]', el);
		var cur = 0;
		var inView = true;
		var hover = false;

		// The bud opens on the first paint, then further as the page scrolls.
		w.requestAnimationFrame(function () { el.classList.add('is-ready'); });
		if (motion) {
			var raf = 0;
			var idle = 0;
			var upd = function () {
				raf = 0;
				var h = el.offsetHeight || 1;
				var f = clamp(w.scrollY / (h * 0.55), 0, 1);
				el.style.setProperty('--open', (0.8 + 0.2 * f).toFixed(3));
			};
			on(w, 'scroll', function () {
				if (!inView) { return; }
				el.classList.add('is-scrolling');
				clearTimeout(idle);
				idle = setTimeout(function () { el.classList.remove('is-scrolling'); }, 160);
				if (!raf) { raf = w.requestAnimationFrame(upd); }
			}, { passive: true });
		}

		function select(i, focus) {
			if (!buds.length) { return; }
			i = (i + buds.length) % buds.length;
			if (i === cur) { return; }
			var old = flowers[cur];
			var next = flowers[i];
			if (old) {
				old.classList.remove('is-on');
				old.classList.add('is-out');
				old.setAttribute('aria-hidden', 'true');
				setTimeout(function () { old.classList.remove('is-out'); }, 750);
			}
			if (next) {
				next.classList.remove('is-out');
				next.classList.add('is-on');
				next.removeAttribute('aria-hidden');
			}
			buds.forEach(function (b, k) {
				b.classList.toggle('is-on', k === i);
				b.setAttribute('aria-selected', k === i ? 'true' : 'false');
				b.tabIndex = k === i ? 0 : -1;
			});
			var b = buds[i];
			if (tag && b) {
				var set = function (k, v) { var t = $('[data-t="' + k + '"]', tag); if (t) { t.textContent = v; } };
				set('no', b.getAttribute('data-no') || '');
				set('n', b.getAttribute('data-n') || '');
				set('fam', b.getAttribute('data-fam') || '—');
				set('pt', b.getAttribute('data-pt') || '');
				set('rt', b.getAttribute('data-rt') || '');
				var sd = $('[data-t="sd"]', tag);
				if (sd) { sd.hidden = b.getAttribute('data-sd') !== '1'; }
				var u = safeUrl(b.getAttribute('data-u'));
				if (u) { tag.href = u; }
				tag.classList.remove('is-swap');
				void tag.offsetWidth;
				tag.classList.add('is-swap');
			}
			if (focus && b) { b.focus(); }
			cur = i;
		}
		buds.forEach(function (b, k) {
			b.tabIndex = k === 0 ? 0 : -1;
			on(b, 'click', function () { select(k); restart(); });
			on(b, 'keydown', function (e) {
				var n = { ArrowDown: 1, ArrowRight: rtl ? -1 : 1, ArrowUp: -1, ArrowLeft: rtl ? 1 : -1 }[e.key];
				if (n) { e.preventDefault(); select(cur + n, true); restart(); }
			});
		});

		// Auto-advance every 6 s while the hero is seen and not handled.
		var ms = parseInt(el.getAttribute('data-auto'), 10) || 0;
		var timer = 0;
		function restart() {
			clearInterval(timer);
			if (!motion || !ms || buds.length < 2) { return; }
			timer = setInterval(function () { if (inView && !hover && !d.hidden) { select(cur + 1); } }, ms);
		}
		on(el, 'pointerenter', function () { hover = true; });
		on(el, 'pointerleave', function () { hover = false; });
		on(el, 'focusin', function () { hover = true; });
		on(el, 'focusout', function () { hover = false; });
		visible(el, function (v) { inView = v; });
		restart();
	}

	/* ── Colour Bloom and the families ─────────────────────────────── */
	function bloom() { $$('[data-hb-bloom]').forEach(bloomOne); }
	function bloomOne(sec) {
		var wheel = $('[data-hb-wheel]', sec);
		var g = $('[data-hb-petals]', sec);
		var paths = $$('path', g);
		var N = paths.length;
		if (!N) { return; }
		var D = data();
		var lens = $('[data-hb-lens]', sec);
		var bar = $('[data-hb-lens-bar]', sec);
		var fams = $$('[data-hb-fam]', sec);
		var famBox = $('[data-hb-fams]', sec);
		var go = $('[data-hb-fam-go]', sec);
		var dir = rtl ? -1 : 1;
		var step = 360 / N;
		var theta = parseFloat(g.getAttribute('data-theta')) || 0;
		var at = -1;
		var vel = 0;
		var anim = 0;
		var shop = safeUrl(sec.getAttribute('data-shop'));

		visible(sec, function (v) { if (v) { sec.classList.add('is-in'); } });
		if (!motion) { sec.classList.add('is-in'); }

		function indexAt(t) { return ((Math.round(-t / step) % N) + N) % N; }
		function render() {
			g.setAttribute('transform', 'rotate(' + theta.toFixed(3) + ')');
			var i = indexAt(theta);
			if (i !== at) { read(i); }
		}
		function read(i) {
			if (paths[at]) { paths[at].classList.remove('is-at'); }
			at = i;
			var p = paths[i];
			p.classList.add('is-at');
			var r = D.by[p.getAttribute('data-id')];
			if (!r) { return; }
			var meta = (D.fam[r.f] ? D.fam[r.f] + ' · ' : '') + r.pt;
			[lens, bar].forEach(function (box) {
				if (!box) { return; }
				var u = safeUrl(r.u);
				if (u) { box.href = u; }
				var n = $('[data-hb-lens-n]', box);
				var m = $('[data-hb-lens-m]', box);
				if (n) { n.textContent = r.n; }
				if (m) { m.textContent = meta; }
			});
			var holder = lens ? $('[data-hb-lens-img]', lens) : null;
			if (holder) {
				while (holder.firstChild) { holder.removeChild(holder.firstChild); }
				holder.appendChild(picture(r));
				lens.classList.remove('is-swap');
				void lens.offsetWidth;
				lens.classList.add('is-swap');
			}
			fams.forEach(function (b) { b.classList.toggle('is-cur', b.getAttribute('data-hb-fam') === r.f); });
		}
		function snapTo(target) {
			cancelAnimationFrame(anim);
			var from = theta;
			var t0 = 0;
			var dur = motion ? 520 : 0;
			if (!dur) { theta = target; render(); return; }
			var tick = function (ts) {
				if (!t0) { t0 = ts; }
				var k = clamp((ts - t0) / dur, 0, 1);
				var e = 1 - Math.pow(1 - k, 3);
				theta = from + (target - from) * e;
				render();
				if (k < 1) { anim = w.requestAnimationFrame(tick); }
			};
			anim = w.requestAnimationFrame(tick);
		}
		function nearest() { return Math.round(theta / step) * step; }
		function bring(i) {
			// The shortest turn that puts petal i under the notch.
			var target = -i * step;
			var diff = ((target - theta) % 360 + 540) % 360 - 180;
			snapTo(theta + diff);
		}
		function glide() {
			cancelAnimationFrame(anim);
			var tick = function () {
				vel *= 0.94;
				theta += vel;
				render();
				if (Math.abs(vel) > 0.04) { anim = w.requestAnimationFrame(tick); } else { snapTo(nearest()); }
			};
			anim = w.requestAnimationFrame(tick);
		}

		// Drag (mouse or thumb): the angle around the centre follows the pointer.
		var drag = null;
		function ang(e) {
			var b = wheel.getBoundingClientRect();
			return Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2)) * 180 / Math.PI;
		}
		on(wheel, 'pointerdown', function (e) {
			if (e.button && e.button !== 0) { return; }
			if (e.target.closest && e.target.closest('[data-hb-lens]')) { return; }
			cancelAnimationFrame(anim);
			drag = { a: ang(e), x: e.clientX, y: e.clientY, moved: false, t: e.timeStamp, id: e.pointerId, target: e.target };
			vel = 0;
		});
		on(w, 'pointermove', function (e) {
			if (!drag || e.pointerId !== drag.id) { return; }
			if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) { return; }
			if (!drag.moved) {
				drag.moved = true;
				wheel.classList.add('is-drag');
				try { wheel.setPointerCapture(e.pointerId); } catch (x) {}
			}
			var a = ang(e);
			var da = ((a - drag.a + 540) % 360) - 180;
			drag.a = a;
			theta += da;
			vel = da;
			render();
		}, { passive: true });
		function end(e) {
			if (!drag || e.pointerId !== drag.id) { return; }
			var was = drag;
			drag = null;
			wheel.classList.remove('is-drag');
			if (was.moved) {
				if (motion && Math.abs(vel) > 0.3) { glide(); } else { snapTo(nearest()); }
				return;
			}
			// A tap on a petal brings it under the lens.
			var p = was.target && was.target.closest ? was.target.closest('path[data-id]') : null;
			if (p) { bring(paths.indexOf(p)); }
		}
		on(w, 'pointerup', end);
		on(w, 'pointercancel', end);

		// The wheel turns it while the pointer is over the bloom itself.
		var wt = 0;
		on(wheel, 'wheel', function (e) {
			var b = wheel.getBoundingClientRect();
			var dx = e.clientX - (b.left + b.width / 2);
			var dy = e.clientY - (b.top + b.height / 2);
			if (Math.hypot(dx, dy) > b.width * 0.47) { return; }
			e.preventDefault();
			cancelAnimationFrame(anim);
			theta += clamp((e.deltaY || e.deltaX), -60, 60) * 0.12 * dir;
			render();
			clearTimeout(wt);
			wt = setTimeout(function () { snapTo(nearest()); }, 140);
		}, { passive: false });

		// Arrow keys: one petal at a time; Enter opens the product under the lens.
		on(wheel, 'keydown', function (e) {
			var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
			if (n) { e.preventDefault(); bring((at + n * dir + N) % N); return; }
			if (e.key === 'Home') { e.preventDefault(); bring(0); return; }
			if (e.key === 'End') { e.preventDefault(); bring(N - 1); return; }
			if (e.key === 'Enter' && lens) { lens.click(); }
		});

		// Families: hover dims the other petals, choosing one keeps only it.
		var chosen = '';
		function dim(f) {
			g.classList.toggle('is-dim', !!f);
			paths.forEach(function (p) { p.classList.toggle('is-keep', !!f && p.getAttribute('data-f') === f); });
		}
		fams.forEach(function (b) {
			var f = b.getAttribute('data-hb-fam');
			on(b, 'pointerenter', function () { if (famBox) { famBox.classList.add('is-hover'); } dim(f); });
			on(b, 'pointerleave', function () { if (famBox) { famBox.classList.remove('is-hover'); } dim(chosen); });
			on(b, 'click', function () {
				chosen = chosen === f ? '' : f;
				fams.forEach(function (x) { x.setAttribute('aria-pressed', x === b && chosen ? 'true' : 'false'); });
				dim(chosen);
				if (go) {
					go.hidden = !chosen;
					if (chosen && shop) {
						var u = new URL(shop);
						u.searchParams.set('colour', chosen);
						var safe = safeUrl(u.href);
						if (safe) { go.href = safe; }
						var t = $('[data-hb-fam-go-t]', go);
						var lab = $('.hb-fam-b__l', b);
						if (t && lab) { t.textContent = (C.i18n && C.i18n.seeAll ? C.i18n.seeAll : 'See all the %s').replace('%s', lab.textContent); }
					}
				}
				if (chosen) {
					for (var i = 0; i < N; i++) {
						if (paths[i].getAttribute('data-f') === chosen) { bring(i); break; }
					}
				}
			});
		});

		render();
	}

	/* ── The corridor walk ─────────────────────────────────────────── */
	function corridor() {
		var el = $('[data-hb-corridor]');
		if (!el) { return; }
		var panes = $$('[data-hb-pane]', el);
		var world = $('[data-hb-world]', el);
		var door = $('[data-hb-door]', el);
		var list = $('.hb-gh__panes', el);
		var rows = Math.ceil(panes.length / 2);
		var wide = w.matchMedia ? w.matchMedia('(min-width: 900px)') : { matches: true };
		var on3d = false;
		var inView = false;
		// The walk ends with the last panes still close and the door just ahead,
		// so the pin never runs on over an empty stage.
		var depth = Math.max(1, rows - 1) * 430 + 320;
		var raf = 0;
		var z = panes.map(function (p) { return parseFloat(p.style.getPropertyValue('--z')) || 0; });

		function progress() {
			var r = el.getBoundingClientRect();
			var vh = w.innerHeight || 1;
			if (el.classList.contains('is-pinned')) {
				return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
			}
			return clamp((vh - r.top) / (vh + r.height), 0, 1) * 0.55;
		}
		function paint() {
			raf = 0;
			if (!on3d) { return; }
			var p = progress();
			world.style.setProperty('--p', p.toFixed(4));
			world.style.setProperty('--depth', depth + 'px');
			panes.forEach(function (pane, i) {
				var zz = z[i] + p * depth;
				pane.style.setProperty('--vis', clamp((620 - zz) / 240, 0, 1).toFixed(3));
				var gl = pane.querySelector('.hb-pane__gl');
				if (gl) { gl.style.setProperty('--g', clamp(8 + ((zz + 1500) / 2100) * 74, 4, 90).toFixed(1) + '%'); }
			});
			if (door) { door.style.setProperty('--glow', p.toFixed(3)); }
		}
		function mode() {
			on3d = motion && wide.matches;
			el.classList.toggle('is-3d', on3d);
			paint();
		}
		on(w, 'scroll', function () { if (inView && !raf) { raf = w.requestAnimationFrame(paint); } }, { passive: true });
		on(w, 'resize', function () { mode(); });
		visible(el, function (v) { inView = v; if (v) { paint(); } });
		mode();

		// Arrows: a step down (or back up) the corridor; on phones, one pane.
		$$('[data-hb-walk]', el).forEach(function (b) {
			on(b, 'click', function () {
				var n = parseInt(b.getAttribute('data-hb-walk'), 10) || 1;
				if (on3d && el.classList.contains('is-pinned')) {
					var span = el.offsetHeight - w.innerHeight;
					var top = el.getBoundingClientRect().top + w.scrollY;
					var p = clamp(progress() + n / (rows + 1), 0, 1);
					w.scrollTo({ top: top + p * span, behavior: motion ? 'smooth' : 'auto' });
				} else if (list) {
					var card = list.querySelector('.hb-gh__li');
					var dx = (card ? card.getBoundingClientRect().width + 18 : 300) * n * (rtl ? -1 : 1);
					list.scrollBy({ left: dx, behavior: motion ? 'smooth' : 'auto' });
				}
			});
		});
	}

	/* ── Sun sale: the clock and the sun on its arc ─────────────────── */
	function sale() {
		var el = $('[data-hb-sale]');
		if (!el) { return; }
		var start = parseInt(el.getAttribute('data-hb-start'), 10) || 0;
		var end = parseInt(el.getAttribute('data-hb-end'), 10) || 0;
		var drift = (parseInt(el.getAttribute('data-hb-now'), 10) || Math.floor(Date.now() / 1000)) - Math.floor(Date.now() / 1000);
		var digits = $$('.hb-ss__d', el);
		var units = $('[data-hb-sale-units]', el);
		var sun = $('[data-hb-sale-sun]', el);
		var trail = $('[data-hb-sale-trail]', el);
		var sr = $('[data-hb-sale-sr]', el);
		var inView = true;
		function tick() {
			if (!inView) { return; }
			var now = Math.floor(Date.now() / 1000) + drift;
			var left = Math.max(0, end - now);
			var parts;
			var day = left >= 86400;
			if (day) {
				parts = [Math.floor(left / 86400), Math.floor((left % 86400) / 3600), Math.floor((left % 3600) / 60)];
			} else {
				parts = [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60];
			}
			digits.forEach(function (dg, i) {
				var v = pad(parts[i] || 0);
				if (dg.textContent !== v) {
					dg.textContent = v;
					if (motion) {
						dg.classList.remove('is-flip');
						void dg.offsetWidth;
						dg.classList.add('is-flip');
					}
				}
			});
			if (units) {
				var label = units.getAttribute(day ? 'data-day' : 'data-hour') || '';
				if (label && units.textContent !== label) { units.textContent = label; }
			}
			var f = end > start ? clamp((now - start) / (end - start), 0, 1) : 0.5;
			// The upper part of the arc only: 135° at the start, 45° at the end.
			var deg = 135 - 90 * f;
			var a = deg * Math.PI / 180;
			if (sun) {
				sun.style.setProperty('--x', (50 + 50 * Math.cos(a)).toFixed(2) + '%');
				sun.style.setProperty('--y', (50 - 50 * Math.sin(a)).toFixed(2) + '%');
			}
			if (trail) { trail.setAttribute('stroke-dasharray', ((180 - deg) / 180 * 100).toFixed(2) + ' 100'); }
			if (sr && now % 60 === 0) {
				var h = Math.floor(left / 3600);
				var m = Math.floor((left % 3600) / 60);
				sr.textContent = (h ? h + ' ' + (C.i18n && C.i18n.h ? C.i18n.h : 'h') + ' ' : '') + m + ' ' + (C.i18n && C.i18n.min ? C.i18n.min : 'min');
			}
		}
		visible(el, function (v) { inView = v; if (v) { tick(); } });
		setInterval(tick, 1000);
		tick();
	}

	/* ── The Index ─────────────────────────────────────────────────── */
	function index() {
		var el = $('[data-hb-index]');
		if (!el) { return; }
		var D = data();
		var list = $('[data-hb-ix-rows]', el);
		var count = $('[data-hb-ix-count]', el);
		var sentinel = $('[data-hb-ix-more]', el);
		var flo = $('[data-hb-float]', el);
		var L = {};
		try { L = JSON.parse((d.getElementById('hb-ix-i18n') || {}).textContent || '{}'); } catch (e) {}
		var first = parseInt(el.getAttribute('data-first'), 10) || 10;
		var key = 'all';
		var rows = D.rows.slice();
		var shown = $$('.hb-row', list).length;
		var icon = $('.hb-row__ad svg', list);
		var fmt = function (n) { try { return new Intl.NumberFormat(root.lang || undefined).format(n); } catch (e) { return String(n); } };

		function pass(r) {
			if (key === 'all') { return true; }
			if (key === 'best') { return r.b > 0; }
			if (key === 'sale') { return r.pct > 0; }
			return (r.cats || []).indexOf(parseInt(key, 10)) !== -1;
		}
		function filtered() {
			var out = rows.filter(pass);
			if (key === 'best') { out.sort(function (a, b) { return a.b - b.b; }); }
			return out;
		}
		function txt(tag, cls, text) {
			var e = d.createElement(tag);
			if (cls) { e.className = cls; }
			if (text !== undefined) { e.textContent = text; }
			return e;
		}
		function row(r, k) {
			var li = txt('li', 'hb-row is-new');
			li.setAttribute('data-id', r.id);
			li.style.setProperty('--d', String(k % 20));
			li.appendChild(txt('span', 'hb-row__no hb-m', (L.no || 'No.') + ' ' + String(r.no).padStart(3, '0')));
			var a = txt('a', 'hb-row__nm');
			var u = safeUrl(r.u);
			if (u) { a.href = u; }
			if (r.b) { a.appendChild(txt('span', 'hb-row__bdg hb-m', (L.best || 'Best seller · %d').replace('%d', r.b))); }
			a.appendChild(txt('span', 'hb-row__t', r.n));
			li.appendChild(a);
			var st = r.st ? (r.st === 1 ? (L.stem || '%d stem') : (L.stems || '%d stems')).replace('%d', r.st) : (D.fam[r.f] || '');
			li.appendChild(txt('span', 'hb-row__st hb-m', st));
			var dot = txt('i', 'hb-row__dot');
			if (/^#[0-9a-f]{3,8}$/i.test(r.hx)) { dot.style.background = r.hx; }
			dot.setAttribute('aria-hidden', 'true');
			li.appendChild(dot);
			var pr = txt('span', 'hb-row__pr');
			if (r.rt) { pr.appendChild(txt('s', '', r.rt)); pr.appendChild(d.createTextNode(' ')); }
			pr.appendChild(txt('b', '', r.pt));
			li.appendChild(pr);
			var ad = txt('a', 'hb-row__ad');
			if (u) { ad.href = u; }
			if (r.add) {
				ad.setAttribute('data-yf-add', String(r.id));
				ad.setAttribute('rel', 'nofollow');
				ad.setAttribute('aria-label', (L.add || 'Add %s to the basket').replace('%s', r.n));
			} else {
				ad.setAttribute('aria-label', (L.choose || 'Choose %s').replace('%s', r.n));
			}
			if (icon) { ad.appendChild(icon.cloneNode(true)); }
			li.appendChild(ad);
			return li;
		}
		function more(n) {
			var all = filtered();
			var to = Math.min(all.length, shown + n);
			var frag = d.createDocumentFragment();
			for (var i = shown; i < to; i++) { frag.appendChild(row(all[i], i - shown)); }
			list.appendChild(frag);
			shown = to;
			tally(all.length);
		}
		function tally(total) {
			if (!count) { return; }
			var tpl = shown >= total ? (count.getAttribute('data-tpl-end') || '') : (count.getAttribute(capped() ? 'data-tpl-short' : 'data-tpl') || '');
			count.textContent = tpl.replace('%1$s', fmt(shown)).replace('%2$s', fmt(total));
			if (allBtn) {
				var hide = !capped() || shown >= total;
				allBtn.hidden = hide;
				if (!hide) { allBtn.textContent = (allBtn.getAttribute('data-tpl') || '%s').replace('%s', fmt(total)); }
			}
		}
		// Phones stop at 24 rows; "Show all" opens the rest in place.
		var phone = w.matchMedia ? w.matchMedia('(max-width: 760px)') : { matches: false };
		var allBtn = $('[data-hb-ix-all]', el);
		var open = false;
		var CAP = 24;
		function capped() { return phone.matches && !open; }
		on(allBtn, 'click', function () {
			open = true;
			var before = shown;
			more(filtered().length);
			var next = list.children[before];
			var link = next ? $('a', next) : null;
			if (link) { link.focus({ preventScroll: true }); }
		});
		// The server drew the first rows of "All"; the rest come as the list scrolls.
		if ('IntersectionObserver' in w && sentinel) {
			new IntersectionObserver(function (es) {
				es.forEach(function (e) {
					if (!e.isIntersecting) { return; }
					var total = filtered().length;
					if (capped()) { if (shown < Math.min(CAP, total)) { more(Math.min(CAP, total) - shown); } }
					else if (shown < total) { more(20); }
				});
			}, { rootMargin: '600px 0px' }).observe(sentinel);
		} else {
			more(rows.length);
		}
		$$('[data-hb-ix-tab]', el).forEach(function (b) {
			on(b, 'click', function () {
				key = b.getAttribute('data-hb-ix-tab') || 'all';
				$$('[data-hb-ix-tab]', el).forEach(function (x) {
					x.classList.toggle('is-on', x === b);
					x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
				});
				while (list.firstChild) { list.removeChild(list.firstChild); }
				shown = 0;
				open = false;
				more(capped() ? Math.min(first, CAP) : first);
			});
		});
		tally(rows.length);

		floatHover(el, list, flo, D);
	}

	/* ── The cut-out that floats beside the pointer over a list's rows ── */
	function floatHover(el, list, flo, D) {
		if (flo && w.matchMedia && w.matchMedia('(hover: hover)').matches) {
		var holder = $('.hb-ix__float-img', flo);
		var stamp = $('.hb-ix__stamp', flo);
		var tx = 0;
		var ty = 0;
		var cx = 0;
		var cy = 0;
		var live = false;
		var id = 0;
		var loop = function () {
			cx += (tx - cx) * (motion ? 0.16 : 1);
			cy += (ty - cy) * (motion ? 0.16 : 1);
			flo.style.setProperty('--fx', cx.toFixed(1) + 'px');
			flo.style.setProperty('--fy', cy.toFixed(1) + 'px');
			if (live && (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5)) { w.requestAnimationFrame(loop); } else { live = false; }
		};
		on(list, 'pointermove', function (e) {
			var li = e.target.closest ? e.target.closest('.hb-row') : null;
			if (!li) { return; }
			var b = el.getBoundingClientRect();
			tx = e.clientX - b.left + (rtl ? -290 : 50);
			ty = e.clientY - b.top - 150;
			var r = D.by[li.getAttribute('data-id')];
			if (r && r.id !== id) {
				id = r.id;
				while (holder.firstChild) { holder.removeChild(holder.firstChild); }
				holder.appendChild(picture(r));
				stamp.classList.remove('is-on');
				if (r.pct > 0) {
					stamp.textContent = '−' + r.pct + '%';
					void stamp.offsetWidth;
					stamp.classList.add('is-on');
				}
			}
			if (!flo.classList.contains('is-on')) { cx = tx; cy = ty; flo.classList.add('is-on'); }
			if (!live) { live = true; w.requestAnimationFrame(loop); }
		});
		on(list, 'pointerleave', function () { flo.classList.remove('is-on'); id = 0; });
	}
	}

	function shopRows() {
		var shop = $('[data-hb-shop]');
		var list = shop ? $('[data-hb-ix-rows]', shop) : null;
		if (list) { floatHover(shop, list, $('[data-hb-float]', shop), data()); }
	}

	/* ── Adding: a cut-out flies into the bag ──────────────────────── */
	function flight() {
		on(d, 'click', function (e) {
			var a = e.target.closest ? e.target.closest('[data-yf-add]') : null;
			if (!a || !motion) { return; }
			var D = data();
			var r = D.by[a.getAttribute('data-yf-add')];
			var bags = $$('[data-hb-bag]').filter(function (b) { return b.offsetParent !== null; });
			var bag = bags[bags.length - 1];
			if (!r || !bag || !r.img) { return; }
			var from = a.getBoundingClientRect();
			var to = bag.getBoundingClientRect();
			var img = picture(r);
			img.loading = 'eager';
			img.className = 'hb-fly';
			img.style.cssText = 'position:fixed;z-index:200;left:' + (from.left + from.width / 2 - 40) + 'px;top:' + (from.top + from.height / 2 - 40) + 'px;width:80px;height:80px;object-fit:contain;pointer-events:none';
			d.body.appendChild(img);
			var dx = to.left + to.width / 2 - (from.left + from.width / 2);
			var dy = to.top + to.height / 2 - (from.top + from.height / 2);
			if (img.animate) {
				img.animate([
					{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
					{ transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 120) + 'px) scale(.8) rotate(-12deg)', opacity: 1, offset: 0.55 },
					{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.2) rotate(-20deg)', opacity: 0.4 }
				], { duration: 820, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = function () { if (img.parentNode) { img.parentNode.removeChild(img); } };
			} else {
				setTimeout(function () { if (img.parentNode) { img.parentNode.removeChild(img); } }, 50);
			}
		}, true);
	}

	/* ── Magnetic buttons ─────────────────────────────────────────── */
	function magnets() {
		if (!motion || !w.matchMedia || !w.matchMedia('(hover: hover)').matches) { return; }
		$$('[data-hb-magnet], .hb-btn, .hb-pill, .hb-bag').forEach(function (b) {
			on(b, 'pointermove', function (e) {
				var r = b.getBoundingClientRect();
				var x = (e.clientX - (r.left + r.width / 2)) / r.width;
				var y = (e.clientY - (r.top + r.height / 2)) / r.height;
				b.style.transform = 'translate(' + (x * 8).toFixed(1) + 'px,' + (y * 6).toFixed(1) + 'px)';
			});
			on(b, 'pointerleave', function () { b.style.transform = ''; });
		});
	}

	ready(function () {
		hero();
		bloom();
		corridor();
		sale();
		index();
		shopRows();
		flight();
		magnets();
	});
})();
