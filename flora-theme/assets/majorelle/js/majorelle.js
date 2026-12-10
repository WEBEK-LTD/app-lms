/*
 * Majorelle — behaviour of the template's own pieces. Builds on window.YF
 * (assets/js/theme.js: layers, nav carets, reveal, toasts). No jQuery.
 *
 *   [data-mj-header]   folds the announcement line away on scroll
 *   [data-mj-mega]     the mega menu picture follows the link under the pointer or focus
 *   [data-mj-reveal]   image reveal (clip-path) once in view; [data-mj-rise] text rises
 *   [data-mj-rail]     horizontal rails: buttons, progress, keyboard
 *   [data-mj-slides]   hero slideshow: crossfade, pauses on hover and focus, off with reduced motion
 *   [data-mj-marquee]  the line of occasions: loops, pauses on hover and focus
 *   [data-mj-toc]      table of contents: marks the part being read
 *   [data-mj-gallery]  product gallery: thumbnails, zoom on hover, full screen
 *   [data-mj-card]     card message preview on the product page
 */
(function () {
	'use strict';
	var d = document;
	var w = window;
	var root = d.documentElement;
	var rtl = root.getAttribute('dir') === 'rtl';
	var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function $(s, c) { return (c || d).querySelector(s); }
	function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
	function on(el, ev, fn, opt) { if (el) { el.addEventListener(ev, fn, opt || false); } }
	function ready(fn) { if (d.readyState !== 'loading') { fn(); } else { on(d, 'DOMContentLoaded', fn); } }

	/* ── Header ─────────────────────────────────────────────────── */
	function header() {
		var h = $('[data-mj-header]');
		if (!h) { return; }
		var tb = $('.yf-topbar', h);
		var set = function () { h.style.setProperty('--mj-tb-h', (tb && tb.offsetParent ? tb.offsetHeight : 0) + 'px'); };
		set();
		on(w, 'resize', set, { passive: true });
		on(d, 'click', function (e) { if (e.target.closest && e.target.closest('[data-yf-topbar-close]')) { setTimeout(set, 30); } });
	}

	/* ── Mega menu pictures ─────────────────────────────────────── */
	function mega() {
		$$('[data-mj-mega]').forEach(function (panel) {
			var frame = $('.mj-mega__frame', panel);
			if (!frame) { return; }
			var img = $('img', frame);
			var current = null;
			var show = function (a) {
				var src = a.getAttribute('data-mj-img');
				if (!src || a === current) { return; }
				if (current) { current.classList.remove('is-shown'); }
				current = a;
				a.classList.add('is-shown');
				if (!img) {
					img = d.createElement('img');
					img.className = 'mj-mega__img';
					img.alt = '';
					frame.appendChild(img);
				}
				if (img.getAttribute('src') === src) { return; }
				var pre = new Image();
				pre.onload = function () {
					frame.classList.add('is-swapping');
					setTimeout(function () {
						img.removeAttribute('srcset');
						img.src = src;
						img.className = 'mj-mega__img';
						frame.classList.remove('is-swapping');
					}, reduce ? 0 : 160);
				};
				pre.src = src;
			};
			$$('[data-mj-img]', panel).forEach(function (a) {
				on(a, 'mouseenter', function () { show(a); });
				on(a, 'focus', function () { show(a); });
			});
		});
	}

	/* ── Reveal on scroll ───────────────────────────────────────── */
	function reveal(scope) {
		var els = $$('[data-mj-reveal]:not(.is-in),[data-mj-rise]:not(.is-in)', scope);
		if (!els.length) { return; }
		if (reduce || !('IntersectionObserver' in w)) {
			els.forEach(function (e) { e.classList.add('is-in'); });
			return;
		}
		// A photo hidden by its own clip-path never "intersects": watch its frame.
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (en) {
				if (en.isIntersecting) {
					(en.target._mj || [en.target]).forEach(function (t) { t.classList.add('is-in'); });
					io.unobserve(en.target);
				}
			});
		}, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
		els.forEach(function (e) {
			var r = e.getBoundingClientRect();
			if (r.top < (w.innerHeight || 800) * 0.92 && r.bottom > 0 && !root.classList.contains('mj-io')) {
				e.classList.add('is-in');
				return;
			}
			var watch = e.hasAttribute('data-mj-reveal') && e.parentElement ? e.parentElement : e;
			watch._mj = (watch._mj || []).concat(e);
			io.observe(watch);
		});
		root.classList.add('mj-io');
	}

	/* ── Rails ──────────────────────────────────────────────────── */
	function rails() {
		$$('[data-mj-rail]').forEach(function (rail) {
			var track = $('.mj-rail__track', rail);
			if (!track) { return; }
			var prev = $('.mj-rail__btn--prev', rail);
			var next = $('.mj-rail__btn--next', rail);
			var bar = $('.mj-rail__progress', rail);
			var pos = function () { return Math.abs(track.scrollLeft); };
			var update = function () {
				var max = track.scrollWidth - track.clientWidth;
				var p = max > 0 ? pos() / max : 1;
				if (prev) { prev.disabled = pos() < 4; }
				if (next) { next.disabled = pos() > max - 4; }
				if (bar) { bar.style.setProperty('--mj-p', Math.max(12, Math.min(100, (track.clientWidth / track.scrollWidth) * 100 + p * (100 - (track.clientWidth / track.scrollWidth) * 100))) + '%'); }
				rail.classList.toggle('is-static', max <= 4);
			};
			var go = function (dir) {
				var item = track.firstElementChild;
				var step = item ? item.getBoundingClientRect().width + 24 : track.clientWidth * 0.8;
				track.scrollBy({ left: (rtl ? -1 : 1) * dir * step * Math.max(1, Math.floor(track.clientWidth / step) - 0), behavior: reduce ? 'auto' : 'smooth' });
			};
			on(prev, 'click', function () { go(-1); });
			on(next, 'click', function () { go(1); });
			on(track, 'scroll', function () { w.requestAnimationFrame(update); }, { passive: true });
			on(w, 'resize', update, { passive: true });
			update();
		});
	}

	/* ── Hero slideshow ─────────────────────────────────────────── */
	function slides() {
		$$('[data-mj-slides]').forEach(function (box) {
			var items = $$('[data-mj-slide]', box);
			var dots = $$('[data-mj-dot]', box);
			var count = $('[data-mj-count]', box);
			var cap = $$('[data-mj-cap]', box);
			if (items.length < 2) { return; }
			var i = 0;
			var timer = null;
			var paused = false;
			var show = function (n) {
				i = (n + items.length) % items.length;
				items.forEach(function (it, k) {
					it.classList.toggle('is-on', k === i);
					it.setAttribute('aria-hidden', k === i ? 'false' : 'true');
				});
				cap.forEach(function (it, k) { it.classList.toggle('is-on', k === i); });
				dots.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
				if (count) { count.textContent = (i < 9 ? '0' : '') + (i + 1); }
			};
			var start = function () {
				if (reduce || timer) { return; }
				timer = setInterval(function () { if (!paused && !d.hidden) { show(i + 1); } }, 6500);
			};
			dots.forEach(function (b, k) { on(b, 'click', function () { show(k); }); });
			$$('[data-mj-step]', box).forEach(function (b) { on(b, 'click', function () { show(i + parseInt(b.getAttribute('data-mj-step'), 10)); }); });
			on(box, 'mouseenter', function () { paused = true; });
			on(box, 'mouseleave', function () { paused = false; });
			on(box, 'focusin', function () { paused = true; });
			on(box, 'focusout', function () { paused = false; });
			show(0);
			start();
		});
	}

	/* ── Marquee ────────────────────────────────────────────────── */
	function marquee() {
		$$('[data-mj-marquee]').forEach(function (m) {
			var track = $('.mj-marquee__track', m);
			if (!track || track.getAttribute('data-done')) { return; }
			track.setAttribute('data-done', '1');
			if (reduce) { m.classList.add('is-still'); return; }
			var copy = track.cloneNode(true);
			copy.setAttribute('aria-hidden', 'true');
			$$('a,button', copy).forEach(function (a) { a.setAttribute('tabindex', '-1'); });
			m.appendChild(copy);
			m.classList.add('is-moving');
		});
	}

	/* ── Table of contents ──────────────────────────────────────── */
	function toc() {
		$$('[data-mj-toc]').forEach(function (nav) {
			var links = $$('a[href^="#"]', nav);
			if (!links.length || !('IntersectionObserver' in w)) { return; }
			var map = {};
			links.forEach(function (a) { var t = d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); if (t) { map[t.id] = a; } });
			var io = new IntersectionObserver(function (entries) {
				entries.forEach(function (en) {
					if (en.isIntersecting && map[en.target.id]) {
						links.forEach(function (a) { a.removeAttribute('aria-current'); });
						map[en.target.id].setAttribute('aria-current', 'true');
					}
				});
			}, { rootMargin: '-20% 0px -70% 0px' });
			Object.keys(map).forEach(function (id) { io.observe(d.getElementById(id)); });
		});
	}

	/* ── FAQ: one open at a time inside a group ─────────────────── */
	function faq() {
		$$('[data-mj-faq]').forEach(function (g) {
			$$('details', g).forEach(function (det) {
				on(det, 'toggle', function () {
					if (det.open) { $$('details[open]', g).forEach(function (o) { if (o !== det) { o.open = false; } }); }
				});
			});
		});
	}

	/* ── Product gallery ────────────────────────────────────────── */
	function gallery() {
		$$('[data-mj-gallery]').forEach(function (g) {
			var main = $$('[data-mj-shot]', g);
			var thumbs = $$('[data-mj-thumb]', g);
			var stage = $('.mj-gal__stage', g);
			var show = function (n) {
				main.forEach(function (m, k) { m.classList.toggle('is-on', k === n); });
				thumbs.forEach(function (t, k) { t.setAttribute('aria-current', k === n ? 'true' : 'false'); });
				if (stage && w.innerWidth < 900) {
					var target = main[n];
					if (target) { stage.scrollTo({ left: target.offsetLeft * (rtl ? 1 : 1), behavior: reduce ? 'auto' : 'smooth' }); }
				}
			};
			thumbs.forEach(function (t, k) { on(t, 'click', function () { show(k); var shot = main[k]; if (shot && w.innerWidth >= 900) { shot.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } }); });
			// Zoom: the photo follows the pointer.
			main.forEach(function (m) {
				var img = $('img', m);
				if (!img || reduce) { return; }
				on(m, 'mousemove', function (e) {
					if (w.innerWidth < 900) { return; }
					var r = m.getBoundingClientRect();
					img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
					m.classList.add('is-zoom');
				});
				on(m, 'mouseleave', function () { m.classList.remove('is-zoom'); });
			});
			// Phones: the counter follows the swipe.
			if (stage) {
				var count = $('[data-mj-gcount]', g);
				on(stage, 'scroll', function () {
					var n = Math.round(Math.abs(stage.scrollLeft) / stage.clientWidth);
					if (count) { count.textContent = String(n + 1); }
					thumbs.forEach(function (t, k) { t.setAttribute('aria-current', k === n ? 'true' : 'false'); });
				}, { passive: true });
			}
			// Full screen.
			var box = $('[data-mj-lightbox]');
			$$('[data-mj-full]', g).forEach(function (b) {
				on(b, 'click', function (e) {
					e.preventDefault();
					if (!box || !w.YF) { return; }
					var inner = $('.mj-lightbox__img', box);
					if (inner) { inner.src = b.getAttribute('href'); }
					w.YF.open(box, b);
				});
			});
			// Variation images: WooCommerce tells us the photo of the chosen variation.
			var form = $('form.variations_form');
			if (form && main[0]) {
				var first = $('img', main[0]);
				var orig = first ? { src: first.src, srcset: first.getAttribute('srcset') || '' } : null;
				on(form, 'mj:variation', function (e) {
					var v = e.detail || {};
					if (!first || !orig) { return; }
					if (v.image && v.image.src) {
						first.src = v.image.src;
						if (v.image.srcset) { first.setAttribute('srcset', v.image.srcset); } else { first.removeAttribute('srcset'); }
					} else {
						first.src = orig.src;
						if (orig.srcset) { first.setAttribute('srcset', orig.srcset); }
					}
					show(0);
				});
			}
		});
	}

	/* ── Variation swatches ─────────────────────────────────────── */
	function swatches() {
		$$('[data-mj-swatches]').forEach(function (box) {
			var select = d.getElementById(box.getAttribute('data-mj-swatches'));
			if (!select) { return; }
			var buttons = $$('[data-value]', box);
			var sync = function () {
				buttons.forEach(function (b) {
					var opt = $('option[value="' + (w.CSS && CSS.escape ? CSS.escape(b.getAttribute('data-value')) : b.getAttribute('data-value')) + '"]', select);
					b.disabled = !opt || opt.disabled;
					b.setAttribute('aria-checked', select.value === b.getAttribute('data-value') ? 'true' : 'false');
					b.tabIndex = select.value === b.getAttribute('data-value') || (!select.value && b === buttons[0]) ? 0 : -1;
				});
			};
			buttons.forEach(function (b, k) {
				on(b, 'click', function () {
					select.value = select.value === b.getAttribute('data-value') ? '' : b.getAttribute('data-value');
					select.dispatchEvent(new Event('change', { bubbles: true }));
					if (w.jQuery) { w.jQuery(select).trigger('change'); }
					sync();
				});
				on(b, 'keydown', function (e) {
					var keys = rtl ? { ArrowLeft: 1, ArrowRight: -1 } : { ArrowLeft: -1, ArrowRight: 1 };
					var step = keys[e.key] || (e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0);
					if (!step) { return; }
					e.preventDefault();
					var n = buttons[(k + step + buttons.length) % buttons.length];
					n.focus();
					n.click();
				});
			});
			on(select, 'change', sync);
			var form = select.closest('form');
			if (form && w.jQuery) {
				w.jQuery(form).on('woocommerce_update_variation_values reset_data', function () { setTimeout(sync, 0); });
				w.jQuery(form).on('found_variation', function (ev, v) { form.dispatchEvent(new CustomEvent('mj:variation', { detail: v })); });
				w.jQuery(form).on('reset_image', function () { form.dispatchEvent(new CustomEvent('mj:variation', { detail: {} })); });
			}
			sync();
		});
	}

	/* ── Card message preview ───────────────────────────────────── */
	function cardPreview() {
		$$('[data-mj-card]').forEach(function (box) {
			var input = $('textarea', box);
			var out = $('[data-mj-card-out]', box);
			var left = $('[data-mj-card-left]', box);
			var max = parseInt(box.getAttribute('data-max') || '250', 10);
			if (!input || !out) { return; }
			var ph = out.getAttribute('data-ph') || '';
			var up = function () {
				var v = input.value.slice(0, max);
				out.textContent = v || ph;
				out.classList.toggle('is-ph', !v);
				if (left) { left.textContent = String(max - v.length); }
			};
			on(input, 'input', up);
			up();
		});
	}

	ready(function () {
		header();
		mega();
		reveal();
		rails();
		slides();
		marquee();
		toc();
		faq();
		gallery();
		swatches();
		cardPreview();
		on(d.body, 'yf:loaded', function (e) { reveal(e.target); });
	});
	w.MJ = { reveal: reveal };
}());
