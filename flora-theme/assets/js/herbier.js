/*
 * Herbier — the living clock, the time of day, the navigation panels,
 * the hero's figures, the stem field, the colour strip, the shop's view
 * switch, morphing navigation (View Transitions), the pinned rail, reveals
 * and counters. Vanilla, no build step; every DOM write uses textContent,
 * attributes or createElement(NS). Motion is off when the visitor's device
 * asks for less of it.
 */
(function () {
	'use strict';

	var d = document;
	var w = window;
	var root = d.documentElement;
	var C = w.hbConfig || {};
	var T = C.i18n || {};
	var reduce = !w.matchMedia || w.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var motion = !reduce && C.motion !== false;

	function $(s, el) { return (el || d).querySelector(s); }
	function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
	function on(el, ev, fn, opt) { if (el) { el.addEventListener(ev, fn, opt || false); } }
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function ready(fn) { if (d.readyState !== 'loading') { fn(); } else { on(d, 'DOMContentLoaded', fn); } }

	/* ── Living clock ─────────────────────────────────────────────── */
	function fmtLeft(sec) {
		var h = Math.floor(sec / 3600);
		var m = Math.floor((sec % 3600) / 60);
		if (h <= 0 && m <= 0) { m = 1; }
		return (h > 0 ? h + ' ' + (T.h || 'h') + ' ' : '') + m + ' ' + (T.min || 'min');
	}
	function clocks() {
		var els = $$('[data-hb-clock]');
		if (!els.length) { return; }
		var first = els[0];
		var serverNow = parseInt(first.getAttribute('data-now'), 10) || Math.floor(Date.now() / 1000);
		var drift = serverNow - Math.floor(Date.now() / 1000);
		var offset = parseInt(first.getAttribute('data-offset'), 10) || 0;
		function tick() {
			var now = Math.floor(Date.now() / 1000) + drift;
			var local = new Date((now + offset) * 1000);
			var hh = pad(local.getUTCHours());
			var mm = pad(local.getUTCMinutes());
			var ss = pad(local.getUTCSeconds());
			els.forEach(function (el) {
				var t = $('[data-hb-clock-time]', el);
				if (t && t.firstChild) { t.firstChild.nodeValue = hh + ':' + mm; }
				var s = $('[data-hb-clock-s]', el);
				if (s) { s.textContent = ':' + ss; }
				var text = $('[data-hb-clock-text]', el);
				var dl = parseInt(el.getAttribute('data-deadline'), 10) || 0;
				var left = dl - now;
				if (text) {
					if (dl && left > 0) {
						text.textContent = (el.getAttribute('data-tpl') || T.sameDay || 'Same-day: %s left').replace('%s', fmtLeft(left));
						el.classList.add('is-open');
						el.classList.remove('is-closed');
					} else {
						var nx = el.getAttribute('data-next') || '';
						if (nx && text.textContent !== nx) { text.textContent = nx; }
						el.classList.remove('is-open');
						el.classList.add('is-closed');
					}
				}
			});
			// Time of day follows the shop's clock (when the owner leaves it on auto).
			if (C.tod === 'auto' && ss === '00') { setTod(local.getUTCHours()); }
			if (ss === '00' || !sunDone) { sun(now); sunDone = true; }
		}
		var sunDone = false;
		tick();
		setInterval(tick, 1000);
	}

	/* ── The sun: its place on the header's arc and in the sky ─────── */
	function sun(now) {
		var S = C.sun || {};
		var rise = parseInt(S.rise, 10) || 0;
		var set = parseInt(S.set, 10) || 0;
		if (!rise || !set) { return; }
		var f = (now - rise) / Math.max(1, set - rise);
		var up = f >= 0 && f <= 1;
		var g = Math.max(0, Math.min(1, f));
		var a = Math.PI * g;
		var W = C.sunWords || {};
		var phase = f < 0 ? 'before' : f > 1 ? 'after' : f < 0.1 ? 'rise' : f < 0.35 ? 'morning' : f < 0.65 ? 'high' : f < 0.9 ? 'afternoon' : 'low';
		$$('[data-hb-sun-dot]').forEach(function (c) {
			c.setAttribute('cx', (37 - 33 * Math.cos(a)).toFixed(2));
			c.setAttribute('cy', (34 - 33 * Math.sin(a)).toFixed(2));
			c.classList.toggle('is-down', !up);
		});
		$$('[data-hb-sun-trail]').forEach(function (p) { p.setAttribute('stroke-dasharray', (g * 100).toFixed(1) + ' 100'); });
		$$('[data-hb-sun-words]').forEach(function (el) { if (W[phase] && el.textContent !== W[phase]) { el.textContent = W[phase]; } });
		var sky = $('[data-hb-sun]');
		if (sky) {
			var x = up ? 8 + 84 * g : 78;
			var y = up ? 330 - 230 * Math.sin(a) : 120;
			if (C.rtl) { x = 100 - x; }
			sky.style.setProperty('--hb-sun-x', x.toFixed(2) + '%');
			sky.style.setProperty('--hb-sun-y', Math.round(y) + 'px');
		}
	}

	/* ── Header: glass after 40 px of scroll ──────────────────────── */
	function header() {
		var h = $('[data-hb-header]');
		if (!h) { return; }
		var raf = 0;
		function upd() {
			raf = 0;
			h.classList.toggle('is-glass', w.scrollY > 40);
		}
		on(w, 'scroll', function () { if (!raf) { raf = w.requestAnimationFrame(upd); } }, { passive: true });
		upd();
		// The language pill closes when the pointer goes elsewhere, or on Escape.
		var lang = $('[data-hb-lang]');
		if (lang) {
			on(d, 'click', function (e) { if (lang.open && !lang.contains(e.target)) { lang.open = false; } });
			on(d, 'keydown', function (e) { if (e.key === 'Escape' && lang.open) { lang.open = false; lang.querySelector('summary').focus(); } });
		}
	}

	/* ── Giant words fitted to their width (the footer's wordmark) ─── */
	function fit() {
		var els = $$('[data-hb-fit]');
		if (!els.length) { return; }
		function run() {
			els.forEach(function (el) {
				// "shrink": only ever smaller than the sheet's size (the hero's word);
				// otherwise the word fills its width exactly (the footer's wordmark).
				var shrink = el.getAttribute('data-hb-fit') === 'shrink';
				el.style.fontSize = '';
				var cs = w.getComputedStyle(el);
				var size = parseFloat(cs.fontSize) || 100;
				var want = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
				var range = d.createRange();
				range.selectNodeContents(el);
				var have = range.getBoundingClientRect().width;
				if (want > 0 && have > 0) {
					var fitted = size * want / have * 0.99;
					if (shrink) {
						if (have > want) { el.style.fontSize = fitted.toFixed(2) + 'px'; }
					} else {
						el.style.fontSize = Math.min(236, fitted).toFixed(2) + 'px';
					}
				}
			});
		}
		var t = 0;
		on(w, 'resize', function () { clearTimeout(t); t = setTimeout(run, 120); });
		if (d.fonts && d.fonts.ready) { d.fonts.ready.then(run); }
		run();
	}

	/* ── The bag bumps when something is added ────────────────────── */
	function bag() {
		function bump() {
			$$('[data-hb-bag]').forEach(function (b) {
				b.classList.toggle('is-bump', false);
				void b.offsetWidth;
				b.classList.toggle('is-bump', true);
			});
		}
		if (w.jQuery) { w.jQuery(d.body).on('added_to_cart', bump); }
		on(d, 'yf:added', bump);
	}

	function setTod(h) {
		var t = h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
		try { if (localStorage.getItem('hbTod')) { return; } } catch (e) {}
		if (root.getAttribute('data-hb-tod') !== t) { root.setAttribute('data-hb-tod', t); }
	}

	/* ── The visitor's own light (footer switch) ──────────────────── */
	function todSwitch() {
		var box = $('[data-hb-tod-switch]');
		if (!box) { return; }
		var btns = $$('[data-hb-tod-set]', box);
		function own() {
			try { return localStorage.getItem('hbTod') || ''; } catch (e) { return ''; }
		}
		function keep(k) {
			try {
				if (k === 'auto') { localStorage.setItem('hbTod', ''); } else { localStorage.setItem('hbTod', k); }
			} catch (e) {}
		}
		function mark() {
			var o = own();
			btns.forEach(function (b) {
				var k = b.getAttribute('data-hb-tod-set');
				b.setAttribute('aria-pressed', (o ? k === o : k === 'auto') ? 'true' : 'false');
			});
		}
		btns.forEach(function (b) {
			on(b, 'click', function () {
				var k = b.getAttribute('data-hb-tod-set');
				keep(k);
				if (k === 'auto') {
					var off = parseInt(C.offset, 10) || 0;
					setTod(new Date(Date.now() + off * 1000).getUTCHours());
				} else {
					root.setAttribute('data-hb-tod', k);
				}
				mark();
			});
		});
		mark();
	}

	/* ── The card, written live at checkout ─────────────────────────── */
	function cardPreview() {
		var box = $('[data-hb-cardw]');
		if (!box) { return; }
		var form = box.closest('form') || d;
		var sheet = $('[data-hb-card]', box);
		var to = $('[data-hb-card-to]', box);
		var day = $('[data-hb-card-day]', box);
		var msg = $('[data-yf-msg]', box);
		var fmt = null;
		try { fmt = new Intl.DateTimeFormat((C.lang || 'en') === 'ar' ? 'ar-MA-u-nu-latn' : (C.lang || 'en'), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch (e) { fmt = null; }
		var last = '';
		function sync() {
			var n = form.querySelector('[name="shipping_first_name"]');
			if (to) { to.textContent = n && n.value.trim() ? n.value.trim() : '—'; }
			var dt = form.querySelector('[name="yf_delivery_date"]');
			var v = dt ? dt.value : '';
			if (day && v !== last) {
				last = v;
				var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
				day.textContent = m && fmt ? fmt.format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : (v || '—');
			}
			if (sheet && msg) {
				var len = msg.value.length;
				sheet.style.setProperty('--hb-len', String(Math.min(1, len / 320)));
			}
		}
		on(form, 'input', sync);
		on(form, 'change', sync);
		if (msg && sheet) {
			on(msg, 'focus', function () { sheet.classList.add('is-writing'); });
			on(msg, 'blur', function () { sheet.classList.remove('is-writing'); });
		}
		setInterval(sync, 800);
		sync();
	}

	/* ── Navigation panels ────────────────────────────────────────── */
	function nav() {
		$$('.hb-nav__open').forEach(function (b) {
			on(b, 'click', function () {
				var li = b.closest('.hb-nav__item');
				var open = !li.classList.contains('is-open');
				$$('.hb-nav__item.is-open').forEach(function (x) {
					x.classList.remove('is-open');
					var bb = $('.hb-nav__open', x);
					if (bb) { bb.setAttribute('aria-expanded', 'false'); }
				});
				li.classList.toggle('is-open', open);
				b.setAttribute('aria-expanded', open ? 'true' : 'false');
			});
		});
		// Panels open from their button, not on focus: a keyboard walks the top
		// level and steps into a panel only when asked to.
		function shut(x, refocus) {
			x.classList.remove('is-open');
			var bb = $('.hb-nav__open', x);
			if (bb) {
				bb.setAttribute('aria-expanded', 'false');
				if (refocus) { bb.focus(); }
			}
		}
		on(d, 'keydown', function (e) {
			if (e.key === 'Escape') {
				$$('.hb-nav__item.is-open').forEach(function (x) { shut(x, x.contains(d.activeElement)); });
			}
		});
		on(d, 'click', function (e) {
			if (!e.target.closest('.hb-nav')) {
				$$('.hb-nav__item.is-open').forEach(function (x) { shut(x, false); });
			}
		});
		$$('.hb-nav__item.has-panel').forEach(function (li) {
			on(li, 'focusout', function (e) {
				if (li.classList.contains('is-open') && e.relatedTarget && !li.contains(e.relatedTarget)) { shut(li, false); }
			});
		});
	}

	/* ── Reading progress on the header rule ──────────────────────── */
	function progress() {
		var bar = $('[data-hb-progress]');
		if (!bar) { return; }
		var raf = 0;
		function upd() {
			raf = 0;
			var h = d.documentElement.scrollHeight - w.innerHeight;
			bar.style.setProperty('--p', h > 0 ? Math.min(1, Math.max(0, w.scrollY / h)).toFixed(4) : 0);
		}
		on(w, 'scroll', function () { if (!raf) { raf = w.requestAnimationFrame(upd); } }, { passive: true });
		upd();
	}

	/* ── Reveals (fallback where scroll-driven animations are missing) ── */
	function reveals() {
		var els = $$('[data-hb-reveal]');
		var sda = w.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
		// Inside a builder's preview (an iframe), everything shows at once.
		var framed = false;
		try { framed = w.self !== w.top; } catch (e) { framed = true; }
		if (framed) { root.classList.remove('hb-motion'); }
		if (!motion || sda || framed || !('IntersectionObserver' in w)) {
			els.forEach(function (e) { e.classList.add('is-in'); });
			return;
		}
		var io = new IntersectionObserver(function (en) {
			en.forEach(function (x) {
				if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); }
			});
		}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
		els.forEach(function (e) { io.observe(e); });
	}

	/* ── Counting numbers ─────────────────────────────────────────── */
	function counters() {
		$$('[data-hb-count]').forEach(function (el) {
			var to = parseInt(el.getAttribute('data-hb-count'), 10) || 0;
			var len = String(el.textContent).trim().length;
			function show(n) { var s = String(n); while (s.length < len) { s = '0' + s; } el.textContent = s; }
			if (!motion || !('IntersectionObserver' in w)) { return; }
			show(0);
			var io = new IntersectionObserver(function (en) {
				if (!en[0].isIntersecting) { return; }
				io.disconnect();
				var t0 = performance.now();
				(function step(t) {
					var p = Math.min(1, (t - t0) / 1400);
					var e = 1 - Math.pow(1 - p, 3);
					show(Math.round(to * e));
					if (p < 1) { requestAnimationFrame(step); }
				})(t0);
			});
			io.observe(el);
		});
	}

	/* ── Hero: numbered figures that turn into one another ────────── */
	function cycles() {
		$$('[data-hb-cycle]').forEach(function (box) {
			var items = $$('[data-hb-cycle-item]', box);
			var ticks = $$('[data-hb-cycle-go]', box);
			if (items.length < 2) { return; }
			var i = 0;
			var timer = 0;
			var ms = 6000;
			box.style.setProperty('--hb-cycle', ms / 1000 + 's');
			function go(n) {
				if (n === i) { return; }
				var prev = items[i];
				var next = items[n];
				items.forEach(function (it) { it.classList.remove('is-enter', 'is-leave'); });
				prev.classList.add('is-leave');
				prev.classList.remove('is-on');
				prev.setAttribute('aria-hidden', 'true');
				next.classList.add('is-on');
				next.removeAttribute('aria-hidden');
				if (motion) { next.classList.add('is-enter'); }
				ticks.forEach(function (t, k) {
					if (k === n) { t.setAttribute('aria-current', 'true'); } else { t.removeAttribute('aria-current'); }
				});
				// Restart the tick's meter.
				if (ticks[n]) { ticks[n].style.animation = 'none'; void ticks[n].offsetWidth; ticks[n].style.animation = ''; }
				setTimeout(function () { prev.classList.remove('is-leave'); }, 1200);
				i = n;
			}
			function start() { if (!reduce) { stop(); timer = setInterval(function () { go((i + 1) % items.length); }, ms); } }
			function stop() { if (timer) { clearInterval(timer); timer = 0; } }
			ticks.forEach(function (t) {
				on(t, 'click', function () { go(parseInt(t.getAttribute('data-hb-cycle-go'), 10) || 0); start(); });
			});
			on(box, 'mouseenter', stop);
			on(box, 'mouseleave', start);
			on(d, 'visibilitychange', function () { if (d.hidden) { stop(); } else { start(); } });
			start();
		});
	}

	/* ── The stem field ───────────────────────────────────────────── */
	var NS = 'http://www.w3.org/2000/svg';
	function geometry(n) {
		n = Math.max(1, Math.min(365, n | 0));
		var r = Math.max(3.2, Math.min(13, 46 / Math.sqrt(n)));
		var heads = [];
		var g = 2.399963229728653;
		for (var i = 0; i < n; i++) {
			var k = n === 1 ? 0 : Math.sqrt((i + 0.5) / n);
			var t = i * g;
			heads.push([Math.round((200 + k * Math.cos(t) * 150) * 10) / 10, Math.round((118 + k * Math.sin(t) * 88) * 10) / 10]);
		}
		heads.sort(function (a, b) { return a[1] - b[1]; });
		return { r: Math.round(r * 100) / 100, heads: heads };
	}
	function drawStems(fig, n) {
		var svg = $('[data-hb-stems-svg]', fig);
		if (!svg) { return; }
		var g = geometry(n);
		while (svg.firstChild) { svg.removeChild(svg.firstChild); }
		var gs = d.createElementNS(NS, 'g');
		gs.setAttribute('class', 'hb-stems__stems');
		var gh = d.createElementNS(NS, 'g');
		gh.setAttribute('class', 'hb-stems__heads');
		g.heads.forEach(function (h, i) {
			var cx = 200 + (h[0] - 200) * 0.12;
			var p = d.createElementNS(NS, 'path');
			p.setAttribute('d', 'M200 316 Q' + Math.round(cx * 10) / 10 + ' 230 ' + h[0] + ' ' + h[1]);
			p.setAttribute('pathLength', '1');
			p.setAttribute('style', '--i:' + (i % 60));
			gs.appendChild(p);
			var c = d.createElementNS(NS, 'circle');
			c.setAttribute('cx', h[0]);
			c.setAttribute('cy', h[1]);
			c.setAttribute('r', g.r);
			c.setAttribute('style', '--i:' + (i % 60));
			gh.appendChild(c);
		});
		var tie = d.createElementNS(NS, 'path');
		tie.setAttribute('class', 'hb-stems__tie');
		tie.setAttribute('d', 'M190 284 H210');
		svg.appendChild(gs);
		svg.appendChild(gh);
		svg.appendChild(tie);
		fig.classList.remove('is-drawn');
		void fig.offsetWidth;
		fig.classList.add('is-drawn');
		var num = $('[data-hb-stems-n]', fig);
		if (num) { num.textContent = String(n); }
		$$('[data-hb-stems-cell],[data-hb-stems-tag]').forEach(function (c) { c.textContent = String(n); });
	}
	function stems() {
		var fig = $('[data-hb-stems]');
		if (!fig) { return; }
		if (!motion || !('IntersectionObserver' in w)) {
			fig.classList.add('is-drawn');
		} else {
			var io = new IntersectionObserver(function (en) {
				if (en[0].isIntersecting) { fig.classList.add('is-drawn'); io.disconnect(); }
			}, { threshold: 0.3 });
			io.observe(fig);
		}
		var map = {};
		try { map = JSON.parse(fig.getAttribute('data-hb-vstems') || '{}') || {}; } catch (e) { map = {}; }
		var base = parseInt(fig.getAttribute('data-hb-stems'), 10) || 0;
		var pers = $$('[data-hb-per-stem]');
		// WooCommerce announces the chosen variation with jQuery events.
		if (w.jQuery) {
			w.jQuery(d.body).on('found_variation', 'form.variations_form', function (ev, v) {
				var n = v && map[v.variation_id] ? parseInt(map[v.variation_id], 10) : base;
				if (n && n !== parseInt(fig.getAttribute('data-hb-current') || base, 10)) {
					fig.setAttribute('data-hb-current', n);
					drawStems(fig, n);
				}
				if (v && v.display_price && n > 1) {
					pers.forEach(function (per) {
						var txt = per.textContent;
						var m = txt.match(/[\d.,\s]+/);
						if (m) {
							var each = v.display_price / n;
							per.textContent = txt.replace(m[0].trim(), each.toFixed(each < 10 ? 2 : 0));
						}
					});
				}
			});
		}
	}

	/* ── Shop: view switch, sort, colour strip ─────────────────────── */
	function shop() {
		$$('[data-hb-view]').forEach(function (a) {
			on(a, 'click', function () {
				d.cookie = 'hb_view=' + a.getAttribute('data-hb-view') + ';path=/;max-age=31536000;samesite=lax';
			});
		});
		$$('[data-hb-autosubmit]').forEach(function (s) {
			on(s, 'change', function () { if (s.form) { s.form.submit(); } });
		});
		$$('[data-hb-spectrum]').forEach(function (strip) {
			var band = $('.hb-strip-colour__band', strip);
			if (!band) { return; }
			var tip = d.createElement('span');
			tip.className = 'hb-strip-colour__tip';
			tip.hidden = true;
			strip.style.position = 'relative';
			strip.appendChild(tip);
			on(band, 'mousemove', function (e) {
				var a = e.target.closest('a');
				if (!a) { tip.hidden = true; return; }
				tip.textContent = a.getAttribute('title') || '';
				var r = strip.getBoundingClientRect();
				tip.style.left = (e.clientX - r.left) + 'px';
				tip.hidden = false;
			});
			on(band, 'mouseleave', function () { tip.hidden = true; });
		});
	}

	/* ── Morphing navigation (cross-document View Transitions) ─────── */
	function morph() {
		on(d, 'click', function (e) {
			var a = e.target.closest('[data-hb-morph]');
			if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) { return; }
			$$('.hb-vt').forEach(function (x) { x.style.viewTransitionName = ''; x.classList.remove('hb-vt'); });
			var row = a.closest('.hb-plate, .hb-index__row, .hb-pcard, .hb-row');
			var img = row ? (row.querySelector('.hb-pcard__img img') || row.querySelector('.hb-plate__fig') || row.querySelector('.hb-index__img img')) : null;
			if (img) {
				img.style.viewTransitionName = 'hb-specimen';
				img.classList.add('hb-vt');
			}
		});
		on(w, 'pageshow', function () {
			$$('.hb-vt').forEach(function (x) { x.style.viewTransitionName = ''; x.classList.remove('hb-vt'); });
		});
	}

	/* ── Pinned horizontal rail ───────────────────────────────────── */
	function pins() {
		var pinsEls = $$('[data-hb-pin]');
		if (!pinsEls.length) { return; }
		var wide = w.matchMedia('(min-width: 901px)');
		pinsEls.forEach(function (pin) {
			var track = $('.hb-plates--track', pin);
			var meter = $('[data-hb-pin-meter]', pin);
			var outer = $('[data-hb-pin-track]', pin);
			if (!track || !outer) { return; }
			var dist = 0;
			function layout() {
				if (!motion || !wide.matches) {
					pin.classList.remove('is-pinned');
					pin.style.height = '';
					track.style.removeProperty('--x');
					return;
				}
				pin.classList.add('is-pinned');
				dist = Math.max(0, track.scrollWidth - outer.clientWidth + parseFloat(getComputedStyle(outer).paddingLeft) * 2);
				pin.style.height = (w.innerHeight - 70 + dist) + 'px';
				upd();
			}
			function upd() {
				if (!pin.classList.contains('is-pinned')) {
					if (meter) {
						var m = outer.scrollWidth - outer.clientWidth;
						meter.parentNode.parentNode.style.setProperty('--p', m > 0 ? (0.08 + 0.92 * outer.scrollLeft / m).toFixed(3) : 1);
					}
					return;
				}
				var r = pin.getBoundingClientRect();
				var p = dist > 0 ? Math.min(1, Math.max(0, (70 - r.top) / dist)) : 0;
				var x = -p * dist * (C.rtl ? -1 : 1);
				track.style.setProperty('--x', x.toFixed(1) + 'px');
				if (meter) { meter.parentNode.parentNode.style.setProperty('--p', (0.08 + 0.92 * p).toFixed(3)); }
			}
			on(w, 'scroll', function () { w.requestAnimationFrame(upd); }, { passive: true });
			on(outer, 'scroll', function () { w.requestAnimationFrame(upd); }, { passive: true });
			on(w, 'resize', layout);
			on(w, 'load', layout);
			layout();
		});
	}

	/* ── Contents: the part being read ────────────────────────────── */
	function toc() {
		$$('[data-hb-toc]').forEach(function (nav) {
			var links = $$('a[href^="#"]', nav);
			var map = {};
			var heads = links.map(function (a) {
				var id = decodeURIComponent(a.getAttribute('href').slice(1));
				map[id] = a;
				return d.getElementById(id);
			}).filter(Boolean);
			if (!heads.length || !('IntersectionObserver' in w)) { return; }
			var io = new IntersectionObserver(function (en) {
				en.forEach(function (x) {
					if (x.isIntersecting) {
						links.forEach(function (l) { l.classList.remove('is-on'); });
						if (map[x.target.id]) { map[x.target.id].classList.add('is-on'); }
					}
				});
			}, { rootMargin: '-20% 0px -70% 0px' });
			heads.forEach(function (h) { io.observe(h); });
		});
	}

	/* ── Product page: the other views as buds, the delivery choice, the phone basket bar ── */
	function safeUrl(u) {
		try {
			var x = new URL(String(u || ''), w.location.href);
			return x.origin === w.location.origin ? x.href : '';
		} catch (e) { return ''; }
	}
	function pdBuds() {
		var stage = $('[data-hb-pd-img]');
		var buds = $$('[data-hb-bud]');
		if (!stage || buds.length < 2) { return; }
		buds.forEach(function (b) {
			on(b, 'click', function () {
				var src = safeUrl(b.getAttribute('data-hb-bud'));
				if (!src) { return; }
				var img = $('img', stage);
				if (!img) { return; }
				var swap = function () {
					img.removeAttribute('srcset');
					img.removeAttribute('sizes');
					img.src = src;
					img.classList.toggle('is-photo', b.getAttribute('data-cut') !== '1');
					stage.classList.remove('is-out');
				};
				buds.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
				if (!motion) { swap(); return; }
				stage.classList.add('is-out');
				setTimeout(swap, 220);
			});
		});
	}
	function when(fs) {
		var val = $('[data-hb-when-value]', fs);
		var pick = $('[data-hb-when-pick]', fs);
		var dateIn = $('[data-hb-when-date]', fs);
		var slot = $('[data-hb-when-slot]', fs);
		var msg = $('[data-hb-when-msg]', fs);
		var rest = safeUrl(fs.getAttribute('data-rest'));
		var anyLabel = slot && slot.options[0] ? slot.options[0].textContent : '';
		var touched = $('[data-hb-when-touched]', fs);
		// The day and time are saved only once the shopper touches the picker.
		on(fs, 'change', function () { if (touched) { touched.value = '1'; } });
		function loadSlots(date) {
			if (!slot) { return; }
			while (slot.options.length > 1) { slot.remove(1); }
			if (msg) { msg.textContent = ''; }
			if (!date || !rest) { return; }
			var url = rest + (rest.indexOf('?') < 0 ? '?' : '&') + 'date=' + encodeURIComponent(date) + '&zone=' + encodeURIComponent(fs.getAttribute('data-zone') || '') + '&lang=' + encodeURIComponent(fs.getAttribute('data-lang') || '') + '&lead=' + encodeURIComponent(fs.getAttribute('data-lead') || '0');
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
		}
		$$('input[name="yf_hb_when"]', fs).forEach(function (r) {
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
	function buyBar() {
		var bar = $('[data-hb-buybar]');
		var form = $('form.cart');
		if (!bar || !form) { return; }
		var own = $('.single_add_to_cart_button', form);
		on($('[data-hb-buy]', bar), 'click', function () {
			if (own && !own.disabled && !own.classList.contains('disabled')) { own.click(); }
			else { form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
		});
		// The bar steps aside while the form's own button is on screen.
		if (own && 'IntersectionObserver' in w) {
			new IntersectionObserver(function (en) { bar.classList.toggle('is-away', en[0].isIntersecting); }).observe(own);
		}
	}
	function productPage() {
		pdBuds();
		$$('[data-hb-when]').forEach(when);
		buyBar();
	}

	ready(function () {
		header();
		fit();
		bag();
		clocks();
		todSwitch();
		nav();
		progress();
		reveals();
		counters();
		cycles();
		stems();
		shop();
		morph();
		pins();
		toc();
		cardPreview();
		productPage();
	});
})();
