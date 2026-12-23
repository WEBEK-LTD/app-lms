/*
 * Majorelle — the app's stage (module app, template-parts/majorelle/sections/
 * app.php). One turn: the gifts fold flat onto the screen, the screen scrolls
 * to its next page, the next gifts stand up. The phone turns a little with
 * the scroll and the pointer, and the gifts keep facing the visitor.
 * Runs on assets/js/app-scene.js.
 */
(function (w, d) {
	'use strict';
	if (!w.YFAppScene) { return; }
	w.YFAppScene('[data-mj-app]', function (box, scene) {
		var $$ = function (q) { return Array.prototype.slice.call(box.querySelectorAll(q)); };
		var stands = $$('.mj-app__stand');
		var pages = $$('.mj-app__page');
		var track = box.querySelector('.mj-app__track');
		var world = box.querySelector('.mj-app__world');
		var sheen = box.querySelector('.mj-app__sheen');
		var next = box.querySelector('[data-mj-app-next]');
		var calm = d.body.classList.contains('mj-motion-calm');
		var dir = d.documentElement.dir === 'rtl' ? -1 : 1;
		var now = 0;
		var busy = false;
		if (!track || !world) { return {}; }

		function up(k, on) {
			stands.forEach(function (s) { if (+s.getAttribute('data-s') === k) { s.classList.toggle('is-up', on); } });
			if (pages[k]) { pages[k].classList.toggle('is-up', on); }
		}
		function turn() {
			if (busy || pages.length < 2) { return; }
			var to = (now + 1) % pages.length;
			var gap = scene.motion ? [620, 660, 700] : [0, 0, 0];
			busy = true;
			box.classList.add('is-set');
			up(now, false);
			scene.wait(gap[0], function () {
				track.style.setProperty('--i', String(to));
				scene.wait(gap[1], function () {
					up(to, true);
					now = to;
					scene.wait(gap[2], function () { busy = false; });
				});
			});
		}
		up(0, true);
		if (next) {
			next.addEventListener('click', function () {
				turn();
				scene.again(7600);
			});
		}
		if (!scene.motion) { return {}; }

		// The phone's turn: from the scroll, and a touch of the pointer.
		var rx = 60, rz = -35, tx = 60, tz = -35, px = 0, py = 0, raf = 0;
		function draw() {
			raf = 0;
			rx += (tx + py * -4 - rx) * 0.085;
			rz += (tz + px * 7 - rz) * 0.085;
			var a = rx.toFixed(2);
			var b = (rz * dir).toFixed(2);
			world.style.transform = 'rotateX(' + a + 'deg) rotateZ(' + b + 'deg)';
			stands.forEach(function (s) {
				s.style.transform = 'translateZ(.3em) rotateZ(' + (-b) + 'deg) rotateX(' + (-a) + 'deg)';
			});
			if (sheen) { sheen.style.transform = 'translateX(' + ((rz + 31) * 1.7).toFixed(2) + '%)'; }
			if (Math.abs(tx + py * -4 - rx) > 0.03 || Math.abs(tz + px * 7 - rz) > 0.03) { move(); }
		}
		function move() { if (!raf && scene.shown) { raf = w.requestAnimationFrame(draw); } }
		if (w.matchMedia('(hover: hover) and (pointer: fine)').matches) {
			var host = box.closest('.mj-app') || box;
			host.addEventListener('pointermove', function (e) {
				var r = host.getBoundingClientRect();
				px = ((e.clientX - r.left) / r.width - 0.5) * dir;
				py = (e.clientY - r.top) / r.height - 0.5;
				move();
			}, { passive: true });
			host.addEventListener('pointerleave', function () { px = py = 0; move(); });
		}
		return {
			first: 6600,
			step: pages.length > 1 && !calm ? function () { turn(); return 7600; } : null,
			progress: function (p) {
				tx = 63 - p * 12;
				tz = -41 + p * 20;
				move();
			}
		};
	});
}(window, document));
