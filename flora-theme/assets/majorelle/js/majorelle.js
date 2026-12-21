/*
 * Majorelle — behaviour of the template's own pieces. Builds on window.YF
 * (assets/js/theme.js: layers, nav carets, reveal, toasts). No jQuery.
 *
 *   [data-mj-header]   the floating glass bar: stuck look, hides on the way down, the same-day clock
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
	// Only http(s) addresses, absolute or relative to the page, go into a picture or the address bar.
	function safeUrl(u) {
		if (typeof u !== 'string' || '' === u) { return ''; }
		try {
			var x = new URL(u, w.location.href);
			return 'https:' === x.protocol || 'http:' === x.protocol ? x.href : '';
		} catch (e) { return ''; }
	}

	/* ── Header: the floating glass bar, the clock, the footer sweep ─ */
	function header() {
		var h = $('[data-mj-header]');
		var tabs = $('.mj-tabbar');
		var sweep = $('[data-mj-sweep]');
		var last = w.pageYOffset;
		var ticking = false;
		var frame = function () {
			ticking = false;
			var y = w.pageYOffset;
			var down = y > last + 4;
			var up = y < last - 4;
			if (h) {
				h.classList.toggle('is-stuck', y > 40);
				if (down && y > 320 && !h.contains(d.activeElement)) { h.classList.add('is-hidden'); }
				if (up || y < 320) { h.classList.remove('is-hidden'); }
				// Sticky bars (the shop filters) sit under the header, or take its place when it hides.
				d.body.classList.toggle('mj-head-off', h.classList.contains('is-hidden'));
			}
			if (tabs) {
				if (down && y > 320) { tabs.classList.add('is-hidden'); }
				if (up) { tabs.classList.remove('is-hidden'); }
			}
			if (sweep && !reduce) {
				var r = sweep.getBoundingClientRect();
				var vh = w.innerHeight;
				if (r.top < vh && r.bottom > 0) {
					var p = 1 - Math.min(1, Math.max(0, (r.top + r.height) / (vh + r.height)));
					sweep.style.setProperty('--mj-sweep', (100 - p * 100).toFixed(1) + '%');
				}
			}
			last = y;
		};
		on(w, 'scroll', function () { if (!ticking) { ticking = true; w.requestAnimationFrame(frame); } }, { passive: true });
		frame();
		if (sweep && reduce) { sweep.style.setProperty('--mj-sweep', '50%'); }
		clock();
	}

	/* The same-day clock counts down to the cut-off in Delivery settings. */
	// Minutes as "2h 28m", in the page's language (Western digits).
	function hm(m) {
		var cfg = w.mjConfig || {};
		return m >= 60
			? String(cfg.hm || '%1$dh %2$dm').replace('%1$d', Math.floor(m / 60)).replace('%2$d', m % 60)
			: String(cfg.mOnly || '%dm').replace('%d', m);
	}
	w.mjHm = hm;

	function clock() {
		var c = $('[data-mj-clock]');
		if (!c) { return; }
		var t = $('[data-mj-clock-text]', c);
		var until = parseInt(c.getAttribute('data-until'), 10) || 0;
		var next = c.getAttribute('data-next') === '1';
		var cfg = w.mjConfig || {};
		var tick = function () {
			var m = Math.floor((until - Date.now()) / 60000);
			if (until && m >= 0) {
				t.textContent = String(cfg.left || '%s').replace('%s', '\u2068' + hm(m) + '\u2069');
				c.classList.remove('is-next');
				return true;
			}
			t.textContent = next ? (cfg.next || '') : (cfg.later || '');
			c.classList.add('is-next');
			return false;
		};
		if (tick()) {
			var id = setInterval(function () { if (!tick()) { clearInterval(id); } }, 20000);
		}
	}

	/* ── Mega menu pictures ─────────────────────────────────────── */
	function mega() {
		$$('[data-mj-mega]').forEach(function (panel) {
			var frame = $('.mj-mega__frame', panel);
			if (!frame) { return; }
			var img = $('img', frame);
			var current = null;
			var show = function (a) {
				var src = safeUrl(a.getAttribute('data-mj-img'));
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

	/* ── Hero slideshow: an arch rises over the last photo ──────── */
	function slides() {
		$$('[data-mj-slides]').forEach(function (box) {
			var items = $$('[data-mj-slide]', box);
			var caps = $$('[data-mj-cap]', box);
			var marks = $$('[data-mj-mark]', box);
			var live = $('[data-mj-live]', box);
			var peek = $('[data-mj-peek]', box);
			var win = $('.mj-hero__window', box);
			if (items.length < 2) { return; }
			var i = 0;
			var timer = null;
			var paused = false;
			var DUR = 6500;
			box.style.setProperty('--mj-slide-dur', DUR + 'ms');
			var show = function (n, user) {
				var next = (n + items.length) % items.length;
				if (next === i && !user) { return; }
				var prev = items[i];
				i = next;
				items.forEach(function (it, k) {
					it.classList.toggle('is-on', k === i);
					it.classList.toggle('is-prev', it === prev && k !== i);
					it.setAttribute('aria-hidden', k === i ? 'false' : 'true');
				});
				caps.forEach(function (it, k) {
					it.classList.toggle('is-on', k === i);
					if (k === i) { it.removeAttribute('tabindex'); } else { it.setAttribute('tabindex', '-1'); }
				});
				marks.forEach(function (m, k) {
					m.setAttribute('aria-current', k === i ? 'true' : 'false');
					m.classList.remove('is-run');
					if (k === i && !reduce) { void m.offsetWidth; m.classList.add('is-run'); }
				});
				if (peek) {
					var nx = items[(i + 1) % items.length];
					var src = $('img', nx);
					var pimg = $('img', peek);
					if (src && pimg) { pimg.src = src.currentSrc || src.src; pimg.removeAttribute('srcset'); }
				}
				if (live && user) { live.textContent = (i + 1) + ' / ' + items.length + (caps[i] ? ' — ' + caps[i].textContent.replace(/\s+/g, ' ').trim() : ''); }
				restart();
			};
			var restart = function () {
				if (timer) { clearTimeout(timer); }
				if (reduce) { return; }
				timer = setTimeout(function tick() {
					if (paused || d.hidden) { timer = setTimeout(tick, 500); return; }
					show(i + 1);
				}, DUR);
			};
			var pause = function (v) { paused = v; box.classList.toggle('is-paused', v); };
			marks.forEach(function (m, k) { on(m, 'click', function () { show(k, true); }); });
			$$('[data-mj-step]', box).forEach(function (b) { on(b, 'click', function () { show(i + parseInt(b.getAttribute('data-mj-step'), 10), true); }); });
			on(peek, 'click', function () { show(i + 1, true); });
			on(box, 'mouseenter', function () { pause(true); });
			on(box, 'mouseleave', function () { pause(false); });
			on(box, 'focusin', function () { pause(true); });
			on(box, 'focusout', function () { pause(false); });
			on(box, 'keydown', function (e) {
				if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
					e.preventDefault();
					show(i + ((e.key === 'ArrowRight') !== rtl ? 1 : -1), true);
				}
			});
			// Swipe or drag the window.
			if (win) {
				var x0 = null;
				on(win, 'pointerdown', function (e) { x0 = e.clientX; });
				on(win, 'pointerup', function (e) {
					if (x0 === null) { return; }
					var dx = e.clientX - x0;
					x0 = null;
					if (Math.abs(dx) > 40) { show(i + ((dx < 0) !== rtl ? 1 : -1), true); }
				});
			}
			show(0);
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
					var full = safeUrl(b.getAttribute('href'));
					if (inner && full) { inner.src = full; }
					w.YF.open(box, b);
				});
			});
			// Variation images: WooCommerce tells us the photo of the chosen variation.
			var form = $('form.variations_form');
			if (form && main[0]) {
				var first = $('img', main[0]);
				var orig = first ? { src: first.src, srcset: first.getAttribute('srcset') || '' } : null;
				on(form, 'yf:variation', function (e) {
					var v = e.detail || {};
					if (!first || !orig) { return; }
					var vsrc = v.image ? safeUrl(v.image.src) : '';
					if (vsrc) {
						first.src = vsrc;
						if (v.image.srcset) { first.setAttribute('srcset', v.image.srcset); } else { first.removeAttribute('srcset'); }
					} else {
						first.src = safeUrl(orig.src);
						if (orig.srcset) { first.setAttribute('srcset', orig.srcset); }
					}
					show(0);
				});
			}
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

	/* ── Headlines arrive word by word from a mask ──────────────── */
	function split(scope) {
		$$('[data-mj-split]:not([data-mj-done])', scope).forEach(function (h) {
			h.setAttribute('data-mj-done', '1');
			if (reduce) { return; }
			var n = 0;
			var walk = function (node) {
				Array.prototype.slice.call(node.childNodes).forEach(function (c) {
					if (c.nodeType === 3) {
						var parts = c.textContent.split(/(\s+)/);
						var frag = d.createDocumentFragment();
						// Punctuation right after an accent (", kept") stays on its line.
						var glue = parts[0] && c.previousSibling && c.previousSibling.nodeType === 1 ? c.previousSibling : null;
						parts.forEach(function (p, pi) {
							if (!p) { return; }
							if (pi === 0 && glue) {
								var nb = d.createElement('span');
								nb.style.whiteSpace = 'nowrap';
								node.insertBefore(nb, glue);
								nb.appendChild(glue);
								var wg = d.createElement('span');
								wg.className = 'mj-w';
								var ig = d.createElement('span');
								ig.className = 'mj-w__i';
								ig.style.setProperty('--mj-i', n++);
								ig.textContent = p;
								wg.appendChild(ig);
								nb.appendChild(wg);
								return;
							}
							if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
							var w = d.createElement('span');
							w.className = 'mj-w';
							var inner = d.createElement('span');
							inner.className = 'mj-w__i';
							inner.style.setProperty('--mj-i', n++);
							inner.textContent = p;
							w.appendChild(inner);
							frag.appendChild(w);
						});
						node.replaceChild(frag, c);
					} else if (c.nodeType === 1) {
						walk(c);
					}
				});
			};
			walk(h);
			h.classList.add('mj-words');
			h.setAttribute('data-mj-rise', '');
		});
	}

	/* ── Rails: drag with momentum, a "Drag" cursor ──────────────── */
	var cursor = null;
	function cur(label, x, y) {
		if (!cursor) {
			cursor = d.createElement('div');
			cursor.className = 'mj-cursor';
			cursor.setAttribute('aria-hidden', 'true');
			d.body.appendChild(cursor);
		}
		if (label === null) { cursor.classList.remove('is-on'); return; }
		cursor.textContent = label;
		cursor.style.transform = 'translate(' + x + 'px,' + y + 'px)';
		cursor.classList.add('is-on');
	}
	function drag() {
		var fine = w.matchMedia && w.matchMedia('(pointer: fine)').matches;
		$$('.mj-rail__track,.mj-gal__stage').forEach(function (t) {
			if (!fine || t.classList.contains('mj-gal__stage')) { return; }
			var down = false, x0 = 0, s0 = 0, v = 0, last = 0, lt = 0, moved = false, raf = 0;
			var label = (w.mjConfig && w.mjConfig.drag) || 'Drag';
			on(t, 'pointermove', function (e) { if (e.pointerType === 'mouse') { cur(label, e.clientX, e.clientY); } });
			on(t, 'pointerleave', function () { cur(null); });
			on(t, 'pointerdown', function (e) {
				if (e.pointerType !== 'mouse' || e.button !== 0) { return; }
				down = true; moved = false; x0 = e.clientX; s0 = t.scrollLeft; last = e.clientX; lt = Date.now(); v = 0;
				cancelAnimationFrame(raf);
				t.classList.add('is-dragging');
			});
			on(w, 'pointermove', function (e) {
				if (!down) { return; }
				var dx = e.clientX - x0;
				if (Math.abs(dx) > 4) { moved = true; }
				t.scrollLeft = s0 - dx;
				var now = Date.now();
				v = (e.clientX - last) / Math.max(1, now - lt);
				last = e.clientX; lt = now;
			});
			on(w, 'pointerup', function () {
				if (!down) { return; }
				down = false;
				t.classList.remove('is-dragging');
				if (reduce) { return; }
				var vel = -v * 16;
				var step = function () {
					vel *= 0.94;
					t.scrollLeft += vel;
					if (Math.abs(vel) > 0.5) { raf = requestAnimationFrame(step); }
				};
				raf = requestAnimationFrame(step);
			});
			on(t, 'click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
			on(t, 'dragstart', function (e) { e.preventDefault(); });
		});
	}

	/* ── Marquee speed follows the scroll ────────────────────────── */
	function marqueeSpeed() {
		var tracks = $$('.mj-marquee.is-moving .mj-marquee__track');
		if (!tracks.length || reduce || !tracks[0].getAnimations) { return; }
		var y = w.pageYOffset, t = Date.now(), rate = 1;
		var loop = function () {
			var ny = w.pageYOffset, nt = Date.now();
			var speed = Math.min(6, Math.abs(ny - y) / Math.max(1, nt - t) * 3);
			y = ny; t = nt;
			rate += ((1 + speed) - rate) * 0.08;
			tracks.forEach(function (tr) { tr.getAnimations().forEach(function (a) { a.playbackRate = rate; }); });
			requestAnimationFrame(loop);
		};
		requestAnimationFrame(loop);
	}

	/* ── Buttons: magnetic pull and a fill from the pointer side ─── */
	function magnet() {
		if (reduce || !(w.matchMedia && w.matchMedia('(pointer: fine)').matches)) { return; }
		$$('.mj-btn:not(.mj-btn--line)').forEach(function (b) {
			on(b, 'pointerenter', function (e) {
				var r = b.getBoundingClientRect();
				b.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
				b.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
			});
			on(b, 'pointermove', function (e) {
				var r = b.getBoundingClientRect();
				var x = (e.clientX - r.left - r.width / 2) / r.width;
				var y = (e.clientY - r.top - r.height / 2) / r.height;
				b.style.transform = 'translate(' + (x * 6).toFixed(1) + 'px,' + (y * 5).toFixed(1) + 'px)';
			});
			on(b, 'pointerleave', function () { b.style.transform = ''; });
		});
	}

	/* ── Add to basket: the photo flies into the basket, which blooms ── */
	function flight() {
		var src = null;
		on(d, 'pointerdown', function (e) {
			var b = e.target.closest && e.target.closest('[data-yf-add],.single_add_to_cart_button,.yf-qv .single_add_to_cart_button');
			if (!b) { return; }
			var scope = b.closest('.mj-card,.mj-product,.yf-qv') || d;
			src = $('.mj-card__img,.mj-gal__shot.is-on img,.mj-gal__shot img,.yf-qv img', scope);
		}, true);
		on(d.body, 'yf:added', function () {
			var bag = $$('.mj-tabbar .yf-cartbtn,.mj-header .yf-cartbtn,.yf-cartbtn').filter(function (b) { return b.getBoundingClientRect().width > 0; })[0];
			if (!bag) { return; }
			bag.classList.remove('is-bloom'); void bag.offsetWidth; bag.classList.add('is-bloom');
			if (!src || reduce) { return; }
			var a = src.getBoundingClientRect();
			var z = bag.getBoundingClientRect();
			if (!a.width) { return; }
			var f = d.createElement('div');
			f.className = 'mj-fly';
			f.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;background-image:url("' + (src.currentSrc || src.src) + '")';
			d.body.appendChild(f);
			var dx = z.left + z.width / 2 - (a.left + a.width / 2);
			var dy = z.top + z.height / 2 - (a.top + a.height / 2);
			if (f.animate) {
				f.animate([
					{ transform: 'translate(0,0) scale(1)', borderRadius: '0', opacity: 1 },
					{ transform: 'translate(' + dx * 0.6 + 'px,' + (dy * 0.6 - 60) + 'px) scale(.35) rotate(-8deg)', borderRadius: '50%', opacity: 1, offset: 0.6 },
					{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.06)', borderRadius: '50%', opacity: 0.2 }
				], { duration: 700, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () { f.remove(); };
			} else { f.remove(); }
			src = null;
		});
	}

	/* ── View transitions: the photo travels from its card ───────── */
	function transitions() {
		if (reduce) { return; }
		on(d, 'click', function (e) {
			var a = e.target.closest && e.target.closest('.mj-card__title a,.mj-card__photo');
			if (!a) { return; }
			var card = a.closest('.mj-card');
			var img = card ? $('.mj-card__img', card) : null;
			$$('[style*="view-transition-name"]').forEach(function (x) { x.style.viewTransitionName = ''; });
			if (img) { img.style.viewTransitionName = 'mj-photo'; }
		});
	}

	/* ── Hover-reveal lists: the photo follows the pointer ───────── */
	function reveals() {
		$$('[data-mj-hover]').forEach(function (list) {
			var fig = $('.mj-hover__fig', list);
			var img = fig ? $('img', fig) : null;
			if (!fig) { return; }
			var fine = w.matchMedia && w.matchMedia('(pointer: fine)').matches;
			$$('[data-mj-hover-img]', list).forEach(function (row) {
				on(row, 'pointerenter', function () {
					if (!fine) { return; }
					var src = safeUrl(row.getAttribute('data-mj-hover-img'));
					if (!img) { img = d.createElement('img'); img.alt = ''; fig.appendChild(img); }
					if (src && img.getAttribute('src') !== src) { img.src = src; }
					img.className = row.getAttribute('data-mj-hover-tone') === 'light' ? 'mj-tone-light' : '';
					fig.classList.add('is-on');
				});
				on(row, 'pointerleave', function () { fig.classList.remove('is-on'); });
			});
			on(list, 'pointermove', function (e) {
				if (!fine) { return; }
				var r = list.getBoundingClientRect();
				fig.style.transform = 'translate(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px)';
			});
		});
	}

	/* ── Sticky narrative: the pinned number follows the step read ── */
	function narrative() {
		$$('[data-mj-sticky]').forEach(function (sec) {
			var pin = $('[data-mj-pin]', sec);
			var steps = $$('[data-mj-stepi]', sec);
			if (!pin || !steps.length || !('IntersectionObserver' in w)) { return; }
			var io = new IntersectionObserver(function (en) {
				en.forEach(function (x) {
					if (!x.isIntersecting) { return; }
					var k = parseInt(x.target.getAttribute('data-mj-stepi'), 10);
					steps.forEach(function (s, j) { s.classList.toggle('is-now', j === k); });
					pin.setAttribute('data-n', k);
					$$('[data-mj-pinv]', pin).forEach(function (v, j) { v.classList.toggle('is-on', j === k); });
				});
			}, { rootMargin: '-45% 0px -45% 0px' });
			steps.forEach(function (s) { io.observe(s); });
		});
	}

	/* ── Numbers count up once ───────────────────────────────────── */
	function counters() {
		$$('[data-mj-count-to]').forEach(function (el) {
			var to = parseInt(el.getAttribute('data-mj-count-to'), 10);
			if (reduce || !('IntersectionObserver' in w) || !to) { return; }
			el.textContent = '0';
			var io = new IntersectionObserver(function (en) {
				if (!en[0].isIntersecting) { return; }
				io.disconnect();
				var t0 = null;
				var stepf = function (t) {
					t0 = t0 || t;
					var p = Math.min(1, (t - t0) / 900);
					el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
					if (p < 1) { requestAnimationFrame(stepf); }
				};
				requestAnimationFrame(stepf);
			});
			io.observe(el);
		});
	}

	/* ── Checkout progress (mechanics only: no styling here) ─────────
	 * The checkout form gets data-mj-done (steps completed), data-mj-total
	 * and --mj-co-progress (0…1); "mj:checkout-step" fires on each change,
	 * so the template's own progress drawing can follow. */
	function checkoutProgress() {
		var steps = $$('[data-yf-step]').filter(function (s) { return s.getAttribute('data-yf-step') !== 'pay'; });
		if (!steps.length) { return; }
		var rootEl = steps[0].closest('form') || d.body;
		var last = -1;
		var update = function () {
			var done = steps.filter(function (s) { return s.classList.contains('is-done'); }).length;
			if (done === last) { return; }
			last = done;
			rootEl.setAttribute('data-mj-done', String(done));
			rootEl.setAttribute('data-mj-total', String(steps.length));
			rootEl.style.setProperty('--mj-co-progress', (done / steps.length).toFixed(3));
			try { rootEl.dispatchEvent(new CustomEvent('mj:checkout-step', { bubbles: true, detail: { done: done, total: steps.length } })); } catch (x) {}
		};
		if ('MutationObserver' in w) {
			var mo = new MutationObserver(update);
			steps.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ['class'] }); });
		}
		update();
	}

	/* ── Order placed (mechanics only) ───────────────────────────────
	 * [data-mj-celebrate] is printed on the thank-you page; it gets is-on
	 * (never with reduced motion) and "mj:order-placed" fires with the
	 * order number. */
	function orderPlaced() {
		var c = $('[data-mj-celebrate]');
		if (!c) { return; }
		w.requestAnimationFrame(function () {
			setTimeout(function () {
				if (!reduce) { c.classList.add('is-on'); }
				try { c.dispatchEvent(new CustomEvent('mj:order-placed', { bubbles: true, detail: { order: c.getAttribute('data-order') || '' } })); } catch (x) {}
			}, 120);
		});
	}

	/* ── Lightbox: pinch and wheel zoom, drag to pan, double tap resets ── */
	function pinch() {
		var box = $('[data-mj-lightbox]');
		var img = box ? $('.mj-lightbox__img', box) : null;
		if (!img) { return; }
		var sc = 1, tx = 0, ty = 0, start = null;
		var pts = new Map();
		img.style.touchAction = 'none';
		var apply = function () { img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')'; };
		var reset = function () { sc = 1; tx = 0; ty = 0; apply(); };
		var dist = function () {
			if (pts.size < 2) { return 0; }
			var v = Array.from(pts.values());
			return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y);
		};
		var begin = function (x, y) { start = { sc: sc, tx: tx, ty: ty, d: dist(), x: x, y: y }; };
		on(img, 'pointerdown', function (e) {
			img.setPointerCapture(e.pointerId);
			pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
			begin(e.clientX, e.clientY);
		});
		on(img, 'pointermove', function (e) {
			if (!pts.has(e.pointerId) || !start) { return; }
			pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
			if (pts.size >= 2 && start.d) {
				sc = Math.max(1, Math.min(5, start.sc * dist() / start.d));
			} else if (pts.size === 1 && sc > 1) {
				tx = start.tx + (e.clientX - start.x);
				ty = start.ty + (e.clientY - start.y);
			}
			apply();
		});
		var up = function (e) {
			pts['delete'](e.pointerId);
			if (pts.size) { begin(e.clientX, e.clientY); } else { start = null; }
			if (sc <= 1) { reset(); }
		};
		on(img, 'pointerup', up);
		on(img, 'pointercancel', up);
		on(img, 'wheel', function (e) {
			e.preventDefault();
			sc = Math.max(1, Math.min(5, sc * (e.deltaY < 0 ? 1.15 : 0.87)));
			if (sc === 1) { tx = 0; ty = 0; }
			apply();
		}, { passive: false });
		on(img, 'dblclick', function () { if (sc > 1) { reset(); } else { sc = 2.5; apply(); } });
		on(box, 'yf:close', reset);
	}

	/* Checkout on a phone: the order folds into one line, "1 item · 424 MAD". */
	function checkoutBag() {
		var bag = $('.yf-co__bag');
		var n = bag && $('.yf-co__bag-n', bag);
		if (!n) { return; }
		var base = n.textContent;
		var sync = function () {
			var t = $('.order-total .amount');
			var v = base + (t ? ' \u00b7 ' + t.textContent.replace(/\s+/g, ' ').trim() : '');
			if (n.textContent !== v) { n.textContent = v; }
		};
		sync();
		if (w.matchMedia && w.matchMedia('(max-width: 760px)').matches) { bag.open = false; }
		var review = $('.woocommerce-checkout-review-order') || $('form.checkout');
		if (review && w.MutationObserver) { new MutationObserver(sync).observe(review, { childList: true, subtree: true }); }
	}

	ready(function () {
		split();
		header();
		mega();
		reveal();
		rails();
		slides();
		marquee();
		toc();
		faq();
		gallery();
		cardPreview();
		drag();
		marqueeSpeed();
		magnet();
		// The flight to the basket is mj-stage.js (an arc into the visible basket).
		transitions();
		reveals();
		narrative();
		counters();
		checkoutProgress();
		checkoutBag();
		orderPlaced();
		pinch();
		on(d.body, 'yf:loaded', function (e) { reveal(e.target); });
	});
	w.MJ = { reveal: reveal };
}());
