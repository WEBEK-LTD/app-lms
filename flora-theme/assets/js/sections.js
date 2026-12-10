/*
 * Yalla Flora — page sections (module "sections").
 * Vanilla, deferred, no dependencies. Each behaviour binds once per element,
 * so window.yfSectionsInit(el) is safe to call again after a builder
 * re-renders a widget (the Yalla Editor calls window.yallaThemeInit, which is
 * chained below; Elementor calls yfSectionsInit through an inline hook).
 */
(function () {
	'use strict';

	var doc = document;
	var root = doc.documentElement;
	var cfg = window.yfSections || {};
	var t = cfg.i18n || {};
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	root.classList.add('yf-sec-js');

	function all(scope, sel) {
		var out = [];
		if (!scope || !scope.querySelectorAll) { return out; }
		if (scope.matches && scope.matches(sel)) { out.push(scope); }
		Array.prototype.push.apply(out, scope.querySelectorAll(sel));
		return out;
	}
	function once(el, key) {
		var k = 'yfSec' + key;
		if (el.dataset[k]) { return false; }
		el.dataset[k] = '1';
		return true;
	}
	function rtl(el) {
		return (el.closest('[dir]') || root).getAttribute('dir') === 'rtl' || getComputedStyle(el).direction === 'rtl';
	}
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function fmt(s, a, b) { return String(s || '%1$s / %2$s').replace('%1$s', a).replace('%2$s', b); }

	/* ---------------------------------------------------------- reveal */
	var io = null;
	if ('IntersectionObserver' in window && !reduce) {
		io = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
			});
		}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
	}
	function reveal(scope) {
		var vh = window.innerHeight || root.clientHeight;
		all(scope, '[data-yf-reveal]').forEach(function (el) {
			if (!once(el, 'Rev')) { return; }
			if (!io) { el.classList.add('is-in'); return; }
			var r = el.getBoundingClientRect();
			if (r.top < vh && r.bottom > 0) { el.classList.add('is-in'); return; }
			io.observe(el);
		});
	}

	/* --------------------------------------------------- scrolling rows */
	function carousel(box) {
		var track = box.querySelector('[data-yf-track]');
		if (!track) { return; }
		var prev = box.querySelector('[data-yf-prev]');
		var next = box.querySelector('[data-yf-next]');
		function state() {
			var max = track.scrollWidth - track.clientWidth;
			var x = Math.abs(track.scrollLeft);
			if (prev) { prev.disabled = x <= 2; }
			if (next) { next.disabled = x >= max - 2; }
			var nav = (prev || next) ? (prev || next).closest('.yf-s-nav') : null;
			if (nav) { nav.hidden = max <= 2; }
		}
		function go(dir) {
			var step = Math.max(track.clientWidth * 0.85, 160) * dir * (rtl(track) ? -1 : 1);
			track.scrollBy({ left: step, behavior: reduce ? 'auto' : 'smooth' });
		}
		if (prev) { prev.addEventListener('click', function () { go(-1); }); }
		if (next) { next.addEventListener('click', function () { go(1); }); }
		var raf = 0;
		track.addEventListener('scroll', function () {
			if (raf) { return; }
			raf = requestAnimationFrame(function () { raf = 0; state(); });
		}, { passive: true });
		if ('ResizeObserver' in window) { new ResizeObserver(state).observe(track); } else { window.addEventListener('resize', state); }
		state();
	}

	/* --------------------------------------------------- hero slideshow */
	function slideshow(show) {
		var frames = show.querySelectorAll('[data-yf-frame]');
		var slides = show.querySelectorAll('[data-yf-slide]');
		var dots = show.querySelectorAll('[data-yf-dot]');
		var btn = show.querySelector('[data-yf-pause]');
		var n = slides.length;
		if (n < 2) { return; }
		var ms = Math.max(4000, parseInt(show.getAttribute('data-interval'), 10) || 7000);
		var cur = 0, timer = 0, started = 0, left = ms;
		var paused = false, hold = { hover: false, focus: false, away: false, hidden: false };
		var auto = !reduce;

		show.style.setProperty('--yf-int', ms + 'ms');

		function set(list, i) {
			for (var k = 0; k < list.length; k++) {
				var on = k === i;
				list[k].classList.toggle('is-on', on);
			}
		}
		function show_(i) {
			cur = (i + n) % n;
			set(frames, cur);
			set(slides, cur);
			set(dots, cur);
			for (var k = 0; k < n; k++) {
				var on = k === cur;
				if (on) { slides[k].removeAttribute('aria-hidden'); slides[k].removeAttribute('inert'); }
				else { slides[k].setAttribute('aria-hidden', 'true'); slides[k].setAttribute('inert', ''); }
				if (dots[k]) { if (on) { dots[k].setAttribute('aria-current', 'true'); } else { dots[k].removeAttribute('aria-current'); } }
			}
		}
		function held() { return paused || hold.hover || hold.focus || hold.away || hold.hidden; }
		function stop() {
			if (timer) { clearTimeout(timer); timer = 0; left = Math.max(400, left - (Date.now() - started)); }
		}
		function run() {
			if (!auto || timer || held()) { return; }
			started = Date.now();
			timer = setTimeout(function () { timer = 0; left = ms; show_(cur + 1); run(); }, left);
		}
		function sync() {
			show.classList.toggle('is-paused', paused);
			show.classList.toggle('is-hold', !paused && held());
			if (held()) { stop(); } else { run(); }
		}
		function jump(i) { stop(); left = ms; show_(i); sync(); }

		for (var d = 0; d < dots.length; d++) {
			(function (i) { dots[i].addEventListener('click', function () { jump(i); }); })(d);
		}
		if (btn) {
			btn.addEventListener('click', function () {
				paused = !paused;
				btn.setAttribute('aria-label', paused ? (t.play || 'Play') : (t.pause || 'Pause'));
				btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
				if (!paused) { left = ms; show_(cur); }
				sync();
			});
		}
		show.addEventListener('mouseenter', function () { hold.hover = true; sync(); });
		show.addEventListener('mouseleave', function () { hold.hover = false; sync(); });
		show.addEventListener('focusin', function () { hold.focus = true; sync(); });
		show.addEventListener('focusout', function (e) { if (!show.contains(e.relatedTarget)) { hold.focus = false; sync(); } });
		show.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') { return; }
			if (!e.target.closest('[data-yf-dot]')) { return; }
			var dir = (e.key === 'ArrowRight' ? 1 : -1) * (rtl(show) ? -1 : 1);
			jump(cur + dir);
			if (dots[cur]) { dots[cur].focus(); }
			e.preventDefault();
		});
		doc.addEventListener('visibilitychange', function () { hold.hidden = doc.hidden; sync(); });
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) { hold.away = !en[0].isIntersecting; sync(); }, { threshold: 0.2 }).observe(show);
		}
		if (auto) { show.classList.add('is-auto'); }
		show_(0);
		sync();
	}

	/* ----------------------------------------------------- testimonials */
	function quotes(box) {
		var slides = box.querySelectorAll('[data-yf-slide]');
		var n = slides.length;
		var now = box.querySelector('[data-yf-now]');
		var cur = 0;
		for (var k = 0; k < n; k++) {
			if (slides[k].classList.contains('is-on')) { cur = k; }
			slides[k].removeAttribute('hidden');
		}
		function go(i) {
			cur = (i + n) % n;
			for (var k = 0; k < n; k++) {
				var on = k === cur;
				slides[k].classList.toggle('is-on', on);
				if (on) { slides[k].removeAttribute('aria-hidden'); slides[k].removeAttribute('inert'); }
				else { slides[k].setAttribute('aria-hidden', 'true'); slides[k].setAttribute('inert', ''); }
			}
			if (now) { now.textContent = pad(cur + 1); }
		}
		go(cur);
		if (n < 2) {
			var ctrl = box.querySelector('.yf-s-quotes__ctrl');
			if (ctrl) { ctrl.hidden = true; }
			return;
		}
		var prev = box.querySelector('[data-yf-prev]');
		var next = box.querySelector('[data-yf-next]');
		if (prev) { prev.addEventListener('click', function () { go(cur - 1); }); }
		if (next) { next.addEventListener('click', function () { go(cur + 1); }); }
		box.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') { return; }
			if (e.target.closest('input,textarea,select')) { return; }
			go(cur + (e.key === 'ArrowRight' ? 1 : -1) * (rtl(box) ? -1 : 1));
		});
		var x0 = null, y0 = 0;
		box.addEventListener('pointerdown', function (e) {
			if (e.pointerType === 'mouse' || e.target.closest('button,a')) { return; }
			x0 = e.clientX; y0 = e.clientY;
		}, { passive: true });
		box.addEventListener('pointerup', function (e) {
			if (x0 === null) { return; }
			var dx = e.clientX - x0, dy = e.clientY - y0;
			x0 = null;
			if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) { return; }
			go(cur + (dx < 0 ? 1 : -1) * (rtl(box) ? -1 : 1));
		}, { passive: true });
		box.addEventListener('pointercancel', function () { x0 = null; }, { passive: true });
	}

	/* -------------------------------------------------------- countdown */
	var clocks = [];
	var tick = 0;
	function clock(el) {
		var end = Date.parse(el.getAttribute('data-yf-end'));
		if (isNaN(end)) { return; }
		clocks.push({ el: el, end: end, u: {
			d: el.querySelector('[data-u="d"]'), h: el.querySelector('[data-u="h"]'),
			m: el.querySelector('[data-u="m"]'), s: el.querySelector('[data-u="s"]')
		}, day: el.querySelector('[data-cell="d"]') });
		paint();
		if (!tick) { tick = setInterval(paint, 1000); }
	}
	function paint() {
		var now = Date.now();
		clocks = clocks.filter(function (c) {
			if (!c.el.isConnected) { return false; }
			var left = Math.max(0, Math.floor((c.end - now) / 1000));
			var v = { d: Math.floor(left / 86400), h: Math.floor(left % 86400 / 3600), m: Math.floor(left % 3600 / 60), s: left % 60 };
			['d', 'h', 'm', 's'].forEach(function (k) {
				var txt = pad(v[k]);
				if (c.u[k] && c.u[k].textContent !== txt) { c.u[k].textContent = txt; }
			});
			if (c.day) { c.day.classList.toggle('is-zero', v.d === 0); }
			if (left === 0) {
				c.el.classList.add('is-over');
				if (t.over) { c.el.setAttribute('aria-label', t.over); }
				return false;
			}
			return true;
		});
		if (!clocks.length && tick) { clearInterval(tick); tick = 0; }
	}

	/* -------------------------------------------------------------- faq */
	function faq(list) {
		list.addEventListener('toggle', function (e) {
			var d = e.target;
			if (!d || d.tagName !== 'DETAILS' || !d.open) { return; }
			list.querySelectorAll('details[open]').forEach(function (o) { if (o !== d) { o.open = false; } });
		}, true);
	}

	/* ------------------------------------------------------------- init */
	function init(scope) {
		scope = scope && scope.nodeType === 1 ? scope : doc;
		if (scope === doc) { scope = doc.body || root; }
		reveal(scope);
		all(scope, '[data-yf-carousel]').forEach(function (el) { if (once(el, 'Car')) { carousel(el); } });
		all(scope, '[data-yf-slides]').forEach(function (el) { if (once(el, 'Show')) { slideshow(el); } });
		all(scope, '[data-yf-quotes]').forEach(function (el) { if (once(el, 'Quo')) { quotes(el); } });
		all(scope, '[data-yf-end]').forEach(function (el) { if (once(el, 'End')) { clock(el); } });
		all(scope, '[data-yf-single]').forEach(function (el) { if (once(el, 'Faq')) { faq(el); } });
	}

	window.yfSectionsInit = init;

	/* Chain the builders' hook instead of replacing it. */
	var before = window.yallaThemeInit;
	window.yallaThemeInit = function (el) {
		if (typeof before === 'function') { try { before(el); } catch (e) { /* another module */ } }
		init(el);
	};

	if (doc.readyState === 'loading') {
		doc.addEventListener('DOMContentLoaded', function () { init(doc); });
	} else {
		init(doc);
	}
}());
