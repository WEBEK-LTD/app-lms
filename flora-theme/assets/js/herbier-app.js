/*
 * Herbier — the phone that walks along the glass wall (module app,
 * template-parts/herbier/sections/app.php). It sets --x, the flower it stands
 * at; herbier-app.css does the walking. It walks by itself, goes to a flower
 * the pointer or the keyboard is on, and turns with a swipe on phones.
 * Runs on assets/js/app-scene.js.
 */
(function (w) {
	'use strict';
	if (!w.YFAppScene) { return; }
	w.YFAppScene('[data-hb-app]', function (wall, scene) {
		var $$ = function (q) { return Array.prototype.slice.call(wall.querySelectorAll(q)); };
		var links = $$('.hb-app__row a');
		var bays = $$('.hb-app__lens .hb-app__bay');
		var cards = $$('.hb-app__card');
		var n = links.length;
		var x = parseInt(wall.style.getPropertyValue('--x'), 10) || 0;
		var way = 1;
		var narrow = w.matchMedia('(max-width: 759px)');
		if (n < 2) { return {}; }

		function go(to) {
			to = Math.max(0, Math.min(n - 1, to));
			if (to === x) { return; }
			way = to > x ? 1 : -1;
			x = to;
			wall.classList.add('is-set');
			wall.style.setProperty('--x', String(x));
			bays.forEach(function (b, i) { b.classList.toggle('is-on', i === x); });
			cards.forEach(function (c, i) { c.classList.toggle('is-on', i === x); });
		}
		links.forEach(function (a, i) {
			a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { go(i); } });
			// The phone comes to stand before the flower in focus, so the ring goes round the phone.
			a.addEventListener('focus', function () {
				var key = a.matches(':focus-visible');
				wall.classList.toggle('is-key', key);
				if (key || !narrow.matches) { go(i); }
			});
			a.addEventListener('blur', function () { wall.classList.remove('is-key'); });
			// On a phone a tap brings the flower to the phone, the next one opens it. A key press opens it at once.
			a.addEventListener('click', function (e) {
				if (e.timeStamp - swiped < 400) { e.preventDefault(); return; }
				if (narrow.matches && i !== x && e.detail) { e.preventDefault(); go(i); scene.again(5200); }
			});
		});

		// A swipe turns the wall.
		var sx = null, sy = 0, swiped = -1000;
		wall.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
		wall.addEventListener('pointerup', function (e) {
			if (sx === null) { return; }
			var dx = e.clientX - sx;
			var dy = e.clientY - sy;
			sx = null;
			if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy)) { return; }
			var rtl = w.getComputedStyle(wall).direction === 'rtl' ? -1 : 1;
			swiped = e.timeStamp;
			go(x + (dx * rtl < 0 ? 1 : -1));
			scene.again(5200);
		});
		wall.addEventListener('pointercancel', function () { sx = null; });

		return {
			first: 2600,
			step: function () {
				if (x + way > n - 1 || x + way < 0) { way = -way; }
				go(x + way);
				return 3700;
			}
		};
	});
}(window));
