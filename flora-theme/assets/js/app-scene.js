/*
 * Yalla Flora — the clock under every template's app scene (module app).
 *
 * window.YFAppScene(selector, setup) finds the scenes, once each, and runs
 * setup(box, scene) on them. setup returns what the scene does:
 *
 *   step()       one turn of the scene; returns the milliseconds until the
 *                next one. Turns run only while the scene is on screen, the
 *                tab is open, nobody is pointing at it or holding the pause
 *                button, and never with reduced motion.
 *   first        milliseconds before the first turn (700).
 *   progress(p)  0 as the scene enters the screen from below, 1 as it leaves
 *                at the top; at most once a frame, only while on screen.
 *
 * The page's markup is already the scene's settled state: without this
 * script, or with reduced motion, nothing is missing.
 */
(function (w, d) {
	'use strict';
	if (w.YFAppScene) { return; }
	var root = d.documentElement;
	var kinds = [];
	root.classList.add('yf-app-js');

	function still() {
		var b = d.body;
		return (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
			(b && (b.classList.contains('yf-no-motion') || b.classList.contains('mj-motion-off')));
	}

	function start(box, setup) {
		var scene = { motion: !still(), shown: false };
		var held = false;
		var paused = false;
		var waiting = true;
		var timer = 0;
		var turned = false;
		var does;
		scene.wait = function (ms, fn) { return w.setTimeout(fn, ms); };
		function ready() { return scene.motion && scene.shown && !held && !paused && !d.hidden && does.step; }
		function plan(ms) {
			w.clearTimeout(timer);
			waiting = false;
			timer = w.setTimeout(function () {
				if (!ready()) { waiting = true; return; }
				turned = true;
				plan(does.step() || 5000);
			}, ms);
		}
		function wake() { if (waiting && ready()) { plan(turned ? 700 : does.first || 700); } }
		// After a visitor moved the scene by hand: the next turn waits its full time.
		scene.again = function (ms) { if (!waiting) { plan(ms); } };

		box.classList.add(scene.motion ? 'is-live' : 'is-still');
		does = setup(box, scene) || {};

		var btn = box.querySelector('[data-yf-app-pause]');
		if (btn) {
			btn.addEventListener('click', function () {
				paused = !paused;
				btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
				box.classList.toggle('is-paused', paused);
				wake();
			});
		}
		Array.prototype.forEach.call(box.querySelectorAll('[data-yf-app-hold]'), function (h) {
			h.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; } });
			h.addEventListener('pointerleave', function () { held = false; wake(); });
			h.addEventListener('focusin', function () { held = true; });
			h.addEventListener('focusout', function () { held = false; wake(); });
		});
		d.addEventListener('visibilitychange', wake);

		var framed = false;
		function measure() {
			framed = false;
			var r = box.getBoundingClientRect();
			var vh = w.innerHeight || root.clientHeight;
			does.progress(Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))));
		}
		function moved() { if (does.progress && scene.motion && scene.shown && !framed) { framed = true; w.requestAnimationFrame(measure); } }
		if (does.progress && scene.motion) {
			w.addEventListener('scroll', moved, { passive: true });
			w.addEventListener('resize', moved);
		}

		if (!('IntersectionObserver' in w)) {
			scene.shown = true;
			box.classList.add('is-in');
			wake();
			return;
		}
		// The next gifts wait behind the phone's edge, where lazy loading never
		// sees them: their pictures load once the scene is a screen away.
		if (scene.motion) {
			var near = new IntersectionObserver(function (es) {
				if (!es.some(function (e) { return e.isIntersecting; })) { return; }
				near.disconnect();
				Array.prototype.forEach.call(box.querySelectorAll('img[loading="lazy"]'), function (img) { img.loading = 'eager'; });
			}, { rootMargin: '100% 0px' });
			near.observe(box);
		}
		var io = new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				scene.shown = e.isIntersecting;
				if (e.isIntersecting && (e.intersectionRatio > 0.16 || e.boundingClientRect.top < 0)) { box.classList.add('is-in'); }
				if (e.isIntersecting) { moved(); wake(); }
			});
		}, { threshold: [0, 0.17, 0.4] });
		io.observe(box);
	}

	function scan(scope) {
		scope = scope && scope.querySelectorAll ? scope : d;
		kinds.forEach(function (k) {
			var list = Array.prototype.slice.call(scope.querySelectorAll(k.sel));
			if (scope !== d && scope.matches && scope.matches(k.sel)) { list.unshift(scope); }
			list.forEach(function (box) {
				if (box.hasAttribute('data-yf-app-on')) { return; }
				box.setAttribute('data-yf-app-on', '');
				start(box, k.setup);
			});
		});
	}

	w.YFAppScene = function (sel, setup) {
		kinds.push({ sel: sel, setup: setup });
		scan(d);
	};

	// A builder's canvas draws a section again when it changes: Yalla Editor
	// calls yallaThemeInit, Elementor's hook calls yfSectionsInit.
	['yallaThemeInit', 'yfSectionsInit'].forEach(function (name) {
		var before = w[name];
		w[name] = function (el) {
			if (typeof before === 'function') { before.apply(this, arguments); }
			scan(el);
		};
	});
}(window, document));
