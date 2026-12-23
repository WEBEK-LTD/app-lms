/*
 * Yalla Flora — Atelier's app scene (module app, template-parts/sections/app.php).
 * One turn: the printed slip leaves the phone and lands beside its gift, the
 * phone moves to the next gift, the button is tapped, and the next slip
 * prints. Runs on assets/js/app-scene.js.
 */
(function (w) {
	'use strict';
	if (!w.YFAppScene) { return; }
	w.YFAppScene('[data-yf-app-bench]', function (box, scene) {
		var $$ = function (q) { return Array.prototype.slice.call(box.querySelectorAll(q)); };
		var gifts = $$('[data-yf-gift]');
		var prints = $$('.yf-s-app__print');
		var landed = $$('.yf-s-app__landed');
		var track = box.querySelector('[data-yf-track-app]');
		var n = gifts.length;
		if (n < 2 || prints.length !== n || !track) { return {}; }
		var now = 1; // The gift on the phone, its slip printed.
		var top = 1;
		prints[now].classList.add('is-first');

		function put(el, name) {
			['is-on', 'is-under', 'is-away'].forEach(function (c) { el.classList.toggle(c, c === name); });
		}
		return {
			first: 4600, // The scene comes in and its first slip prints.
			step: function () {
				var k = now;
				var next = (k + 1) % n;
				var last = (k + n - 1) % n;
				var gone = (k + n - 2) % n;
				prints[k].classList.remove('is-first');
				// The slip leaves the phone where it hangs, and lands.
				if (n > 2 && gone !== k) { put(landed[gone], landed[gone].classList.contains('is-under') ? 'is-away' : ''); }
				put(landed[last], 'is-under');
				top += 1;
				landed[k].style.zIndex = String(top);
				put(landed[k], '');
				landed[k].style.opacity = '1';
				void landed[k].offsetWidth; // From the phone, not from the pile.
				prints[k].classList.remove('is-out');
				put(landed[k], 'is-on');
				landed[k].style.opacity = '';
				// Its gift takes the bench.
				gifts.forEach(function (g, i) {
					g.classList.toggle('is-off', i !== k && g.classList.contains('is-on'));
					g.classList.toggle('is-on', i === k);
				});
				now = next;
				scene.wait(1100, function () {
					box.classList.remove('is-tapped');
					track.style.setProperty('--i', String(next));
					gifts.forEach(function (g) { g.classList.remove('is-off'); });
				});
				scene.wait(2300, function () { box.classList.add('is-tapped'); });
				scene.wait(2850, function () { prints[next].classList.add('is-out'); });
				return 7000;
			}
		};
	});
}(window));
