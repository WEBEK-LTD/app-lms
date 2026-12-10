/*
 * Yalla Flora theme.js (handle yf-theme, deferred, no dependencies).
 *
 * window.YF:
 *   YF.open( id|element, opener )  open a layer (.yf-modal, .yf-drawer, .yf-sheet, the search):
 *                                  focus moves inside and is trapped there; Esc and the backdrop close it.
 *   YF.close( [id|element] )       close it (the top one when no argument); focus goes back to the opener.
 *   YF.toggle( id, opener ), YF.isOpen( id )
 *   YF.countdown( [root] )         tick every [data-end] (ISO time or Unix seconds) inside root.
 *   YF.reveal( [root] )            fade-and-rise [data-yf-reveal] elements as they scroll into view.
 *   window.yallaThemeInit( el )    re-runs countdown + reveal inside el (chained, editor re-renders).
 *   YF.toast( message, [type], [ms] )
 *   YF.ready( fn ), YF.$, YF.$$, YF.emit
 * Markup hooks: [data-yf-open="id"], [data-yf-close], [data-yf-layer].
 * Events (bubbling): yf:open, yf:close, yf:countdown-end, yf:newsletter.
 */
(function () {
	'use strict';

	var d = document;
	var w = window;
	var root = d.documentElement;
	var C = w.yfConfig || {};
	var T = C.i18n || {};
	var YF = w.YF = w.YF || {};
	var reduce = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);

	function $(s, c) { return (c || d).querySelector(s); }
	function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
	function on(el, ev, fn, opt) { if (el) { el.addEventListener(ev, fn, opt || false); } }
	function emit(el, name, detail) {
		var e;
		try {
			e = new CustomEvent(name, { bubbles: true, detail: detail });
		} catch (x) {
			e = d.createEvent('CustomEvent');
			e.initCustomEvent(name, true, false, detail);
		}
		el.dispatchEvent(e);
	}
	function esc(s) {
		return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}
	function decode(s) {
		var t = d.createElement('textarea');
		t.innerHTML = String(s == null ? '' : s);
		return t.value;
	}
	function motionOff() { return reduce || (d.body && d.body.classList.contains('yf-no-motion')); }

	YF.$ = $;
	YF.$$ = $$;
	YF.emit = emit;
	YF.ready = function (fn) {
		if (d.readyState !== 'loading') { fn(); } else { on(d, 'DOMContentLoaded', fn); }
	};

	/* ── Layers: modals, drawers, sheets, search ─────────────────── */
	var stack = [];
	var FOCUSABLE = 'a[href],area[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
	var LAYER = '[data-yf-layer],.yf-modal,.yf-drawer,.yf-sheet';

	function getEl(id) { return typeof id === 'string' ? d.getElementById(id) : id; }
	function focusables(el) {
		return $$(FOCUSABLE, el).filter(function (n) {
			return n.offsetWidth || n.offsetHeight || n.getClientRects().length;
		});
	}
	function lock(onoff) {
		if (onoff) {
			root.style.setProperty('--yf-sb', (w.innerWidth - root.clientWidth) + 'px');
			root.classList.add('yf-locked');
		} else {
			root.classList.remove('yf-locked');
			root.style.removeProperty('--yf-sb');
		}
	}

	YF.open = function (id, opener) {
		var el = getEl(id);
		if (!el || el.classList.contains('is-open')) { return el; }
		el._yfOpener = opener || d.activeElement;
		el.hidden = false;
		if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); }
		void el.offsetWidth; // Start the transition from the closed state.
		el.classList.add('is-open');
		stack.push(el);
		lock(true);
		if (el._yfOpener && el._yfOpener.setAttribute && el._yfOpener.hasAttribute('aria-controls')) {
			el._yfOpener.setAttribute('aria-expanded', 'true');
		}
		var target = $('[data-yf-autofocus]', el) || $('input[type="search"]', el) || focusables(el)[0] || el;
		setTimeout(function () {
			try { target.focus({ preventScroll: true }); } catch (x) { target.focus(); }
		}, 40);
		emit(el, 'yf:open');
		return el;
	};

	YF.close = function (id) {
		var el = id ? getEl(id) : stack[stack.length - 1];
		if (!el || !el.classList.contains('is-open')) { return; }
		el.classList.remove('is-open');
		stack = stack.filter(function (x) { return x !== el; });
		if (!stack.length) { lock(false); }
		setTimeout(function () {
			if (!el.classList.contains('is-open')) { el.hidden = true; }
		}, motionOff() ? 0 : 450);
		var op = el._yfOpener;
		if (op && op.setAttribute && op.hasAttribute('aria-expanded')) { op.setAttribute('aria-expanded', 'false'); }
		if (op && op.focus && d.body.contains(op)) {
			try { op.focus({ preventScroll: true }); } catch (x) { op.focus(); }
		}
		emit(el, 'yf:close');
	};

	YF.isOpen = function (id) {
		var el = getEl(id);
		return !!(el && el.classList.contains('is-open'));
	};

	YF.toggle = function (id, opener) {
		return YF.isOpen(id) ? YF.close(id) : YF.open(id, opener);
	};

	on(d, 'click', function (e) {
		var t = e.target;
		var opener = t.closest('[data-yf-open]');
		if (opener) {
			e.preventDefault();
			YF.open(opener.getAttribute('data-yf-open'), opener);
			return;
		}
		var closer = t.closest('[data-yf-close]');
		if (closer) {
			e.preventDefault();
			YF.close(closer.getAttribute('data-yf-close') || closer.closest(LAYER));
			return;
		}
		if (t.matches && t.matches(LAYER) && t.classList.contains('is-open')) {
			YF.close(t); // Click on the backdrop.
		}
	});

	on(d, 'keydown', function (e) {
		var top = stack[stack.length - 1];
		if (!top) { return; }
		if (e.key === 'Escape' || e.key === 'Esc') {
			e.preventDefault();
			YF.close(top);
		} else if (e.key === 'Tab') {
			var f = focusables(top);
			if (!f.length) { e.preventDefault(); top.focus(); return; }
			var first = f[0];
			var last = f[f.length - 1];
			if (e.shiftKey && (d.activeElement === first || d.activeElement === top)) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && d.activeElement === last) {
				e.preventDefault();
				first.focus();
			} else if (!top.contains(d.activeElement)) {
				e.preventDefault();
				first.focus();
			}
		}
	});

	/* ── Toast ───────────────────────────────────────────────────── */
	var toastEl;
	var toastTimer;
	YF.toast = function (msg, type, ms) {
		if (!toastEl) {
			toastEl = d.createElement('div');
			toastEl.className = 'yf-toast';
			toastEl.setAttribute('role', 'status');
			toastEl.setAttribute('aria-live', 'polite');
			d.body.appendChild(toastEl);
		}
		toastEl.className = 'yf-toast' + (type ? ' yf-toast--' + type : '');
		toastEl.textContent = msg;
		void toastEl.offsetWidth;
		toastEl.classList.add('is-on');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, ms || 4200);
	};

	/* ── Countdowns ──────────────────────────────────────────────── */
	var cds = [];
	var cdTimer = 0;
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function cdRender(el, s) {
		var dd = Math.floor(s / 86400);
		var h = Math.floor((s % 86400) / 3600);
		var m = Math.floor((s % 3600) / 60);
		var sec = s % 60;
		var units = $$('[data-unit]', el);
		if (units.length) {
			units.forEach(function (u) {
				var k = u.getAttribute('data-unit');
				var v = k === 'd' ? String(dd) : k === 'h' ? pad(h) : k === 'm' ? pad(m) : pad(sec);
				if (u.textContent !== v) { u.textContent = v; }
				if (k === 'd') {
					var box = u.closest('.yf-countdown__u');
					if (box) { box.hidden = dd === 0; }
				}
			});
		} else {
			el.textContent = (dd ? dd + (T.days || 'd') + ' ' : '') + pad(h) + ':' + pad(m) + ':' + pad(sec);
		}
	}
	function cdTick() {
		var now = Date.now();
		cds = cds.filter(function (c) {
			if (!d.body.contains(c.el)) { return false; }
			var s = Math.max(0, Math.floor((c.end - now) / 1000));
			cdRender(c.el, s);
			if (s <= 0) {
				c.el.classList.add('is-over');
				emit(c.el, 'yf:countdown-end');
				return false;
			}
			return true;
		});
		if (!cds.length && cdTimer) {
			clearInterval(cdTimer);
			cdTimer = 0;
		}
	}
	YF.countdown = function (scope) {
		$$('[data-end]', scope).forEach(function (el) {
			if (el._yfCd) { return; }
			var raw = String(el.getAttribute('data-end')).trim();
			var end = /^\d+$/.test(raw) ? parseInt(raw, 10) * (raw.length <= 10 ? 1000 : 1) : Date.parse(raw);
			if (isNaN(end)) { return; }
			el._yfCd = 1;
			cds.push({ el: el, end: end });
		});
		cdTick();
		if (cds.length && !cdTimer) { cdTimer = setInterval(cdTick, 1000); }
	};

	/* ── Reveal on scroll ────────────────────────────────────────── */
	var io = null;
	YF.reveal = function (scope) {
		var els = $$('[data-yf-reveal]:not(.is-in)', scope);
		if (!els.length) { return; }
		if (motionOff() || !('IntersectionObserver' in w)) {
			els.forEach(function (e) { e.classList.add('is-in'); });
			return;
		}
		if (!io) {
			io = new IntersectionObserver(function (entries) {
				entries.forEach(function (en) {
					if (en.isIntersecting) {
						en.target.classList.add('is-in');
						io.unobserve(en.target);
					}
				});
			}, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
		}
		var first = !root.classList.contains('yf-io');
		var vh = w.innerHeight || root.clientHeight;
		els.forEach(function (e) {
			if (first) {
				var r = e.getBoundingClientRect();
				if (r.top < vh && r.bottom > 0) {
					e.classList.add('is-in'); // Already on screen: no animation, no flash.
					return;
				}
			}
			var p = e.parentNode;
			var i = p ? Array.prototype.indexOf.call(p.children, e) % 4 : 0;
			if (i) { e.style.setProperty('--yf-reveal-delay', (i * 90) + 'ms'); }
			io.observe(e);
		});
		root.classList.add('yf-io');
	};

	/* ── Header: sticky state, menus, announcement bar ───────────── */
	function header() {
		var h = $('[data-yf-header]');
		if (h) {
			var stuck = null;
			var ticking = false;
			var update = function () {
				ticking = false;
				var s = (w.pageYOffset || root.scrollTop) > 8;
				if (s !== stuck) {
					stuck = s;
					h.classList.toggle('is-stuck', s);
				}
			};
			on(w, 'scroll', function () {
				if (!ticking) {
					ticking = true;
					w.requestAnimationFrame(update);
				}
			}, { passive: true });
			update();
		}

		on(d, 'click', function (e) {
			var c = e.target.closest('.yf-nav__caret');
			if (c) {
				e.preventDefault();
				var li = c.parentNode;
				var open = !li.classList.contains('is-open');
				Array.prototype.forEach.call(li.parentNode.children, function (sib) {
					if (sib !== li && sib.classList.contains('is-open')) {
						sib.classList.remove('is-open');
						var sc = $('.yf-nav__caret', sib);
						if (sc) { sc.setAttribute('aria-expanded', 'false'); }
					}
				});
				li.classList.toggle('is-open', open);
				c.setAttribute('aria-expanded', open ? 'true' : 'false');
				return;
			}
			if (!e.target.closest('.yf-nav')) {
				$$('.yf-nav .is-open').forEach(function (li) {
					li.classList.remove('is-open');
					var sc = $('.yf-nav__caret', li);
					if (sc) { sc.setAttribute('aria-expanded', 'false'); }
				});
			}
		});

		on(d, 'keydown', function (e) {
			if ((e.key === 'Escape' || e.key === 'Esc') && !stack.length) {
				var li = d.activeElement && d.activeElement.closest ? d.activeElement.closest('.yf-nav .has-sub') : null;
				if (li) {
					li.classList.remove('is-open');
					var c = $('.yf-nav__caret', li);
					if (c) {
						c.setAttribute('aria-expanded', 'false');
						c.focus();
					}
					if (d.activeElement && d.activeElement.blur && li.contains(d.activeElement) && d.activeElement !== c) {
						d.activeElement.blur();
					}
				}
			}
		});

		var tb = $('[data-yf-topbar]');
		if (!tb) { return; }
		on($('[data-yf-topbar-close]', tb), 'click', function () {
			try { w.localStorage.setItem('yfTopbar', tb.getAttribute('data-hash') || '1'); } catch (x) { /* Private mode. */ }
			root.classList.add('yf-topbar-off');
		});
		var rot = $('[data-yf-rotator]', tb);
		if (!rot) { return; }
		var msgs = $$('.yf-topbar__msg', rot);
		var i = 0;
		var paused = false;
		var timer = 0;
		var show = function (n) {
			msgs[i].classList.remove('is-on');
			msgs[i].setAttribute('aria-hidden', 'true');
			$$('a', msgs[i]).forEach(function (a) { a.setAttribute('tabindex', '-1'); });
			i = (n + msgs.length) % msgs.length;
			msgs[i].classList.add('is-on');
			msgs[i].removeAttribute('aria-hidden');
			$$('a', msgs[i]).forEach(function (a) { a.removeAttribute('tabindex'); });
		};
		var start = function () {
			clearInterval(timer);
			if (!motionOff()) {
				timer = setInterval(function () {
					if (!paused && !d.hidden) { show(i + 1); }
				}, Math.max(3, C.interval || 6) * 1000);
			}
		};
		on(rot, 'mouseenter', function () { paused = true; });
		on(rot, 'mouseleave', function () { paused = false; });
		on(rot, 'focusin', function () { paused = true; });
		on(rot, 'focusout', function () { paused = false; });
		$$('[data-yf-rotate]', rot).forEach(function (b) {
			on(b, 'click', function () {
				show(i + parseInt(b.getAttribute('data-yf-rotate'), 10));
				start();
			});
		});
		start();
	}

	/* ── Live product suggestions (WooCommerce Store API) ────────── */
	function money(p) {
		if (!p || p.price == null) { return ''; }
		var minor = parseInt(p.currency_minor_unit, 10) || 0;
		var v = parseInt(p.price, 10) / Math.pow(10, minor);
		var s;
		try {
			s = new Intl.NumberFormat(C.lang || undefined, { minimumFractionDigits: minor, maximumFractionDigits: minor }).format(v);
		} catch (x) {
			s = v.toFixed(minor);
		}
		return esc(decode(p.currency_prefix || '')) + s + esc(decode(p.currency_suffix || ''));
	}

	function suggest() {
		if (!C.store || !w.fetch) { return; }
		$$('[data-yf-suggest-input]').forEach(function (inp) {
			var scope = inp.closest('[data-yf-suggest-scope]');
			var box = scope ? $('[data-yf-suggest]', scope) : null;
			if (!box) { return; }
			var idle = $('[data-yf-suggest-idle]', scope);
			var timer = 0;
			var ctrl = null;
			var last = '';
			var active = -1;

			function items() { return $$('.yf-suggest__item', box); }
			function hide() {
				box.hidden = true;
				box.innerHTML = '';
				inp.setAttribute('aria-expanded', 'false');
				inp.removeAttribute('aria-activedescendant');
				if (idle) { idle.hidden = false; }
				active = -1;
				last = '';
			}
			function render(list, q) {
				box.removeAttribute('aria-busy');
				if (idle) { idle.hidden = true; }
				inp.setAttribute('aria-expanded', 'true');
				box.hidden = false;
				active = -1;
				var all = (C.home || '/') + '?s=' + encodeURIComponent(q);
				if (!list || !list.length) {
					box.innerHTML = '<p class="yf-suggest__none">' + esc(T.noResults) + '</p>';
					return;
				}
				var html = '<p class="yf-eyebrow">' + esc(T.products) + '</p><ul class="yf-suggest__list" role="presentation">';
				list.forEach(function (p, n) {
					var img = p.images && p.images[0] ? (p.images[0].thumbnail || p.images[0].src) : '';
					html += '<li role="presentation"><a class="yf-suggest__item" role="option" id="' + esc(box.id) + '-' + n + '" href="' + esc(p.permalink) + '">' +
						'<span class="yf-suggest__img">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async">' : '') + '</span>' +
						'<span class="yf-suggest__name">' + esc(decode(p.name)) + '</span>' +
						'<span class="yf-suggest__price">' + money(p.prices) + '</span></a></li>';
				});
				html += '</ul><a class="yf-btn yf-btn--link yf-suggest__all" href="' + esc(all) + '">' + esc(T.viewAll) + '</a>';
				box.innerHTML = html;
			}
			function load(q) {
				if (q === last) { return; }
				last = q;
				if (ctrl) { ctrl.abort(); }
				ctrl = 'AbortController' in w ? new AbortController() : null;
				box.setAttribute('aria-busy', 'true');
				var url = C.store + (C.store.indexOf('?') > -1 ? '&' : '?') + 'search=' + encodeURIComponent(q) + '&per_page=6';
				w.fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
					.then(function (r) { return r.ok ? r.json() : []; })
					.then(function (list) { if (q === last) { render(list, q); } })
					.catch(function (err) {
						if (err && err.name === 'AbortError') { return; }
						box.hidden = false;
						box.innerHTML = '<p class="yf-suggest__none">' + esc(T.error) + '</p>';
					});
			}
			function move(step) {
				var list = items();
				if (!list.length) { return; }
				if (active > -1 && list[active]) { list[active].classList.remove('is-active'); list[active].removeAttribute('aria-selected'); }
				active = (active + step + list.length) % list.length;
				list[active].classList.add('is-active');
				list[active].setAttribute('aria-selected', 'true');
				inp.setAttribute('aria-activedescendant', list[active].id);
				list[active].scrollIntoView({ block: 'nearest' });
			}

			on(inp, 'input', function () {
				clearTimeout(timer);
				var q = inp.value.trim();
				if (q.length < 2) { hide(); return; }
				timer = setTimeout(function () { load(q); }, 220);
			});
			on(inp, 'keydown', function (e) {
				if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
				else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
				else if (e.key === 'Enter' && active > -1 && items()[active]) {
					e.preventDefault();
					w.location.href = items()[active].href;
				} else if ((e.key === 'Escape' || e.key === 'Esc') && !box.hidden && box.classList.contains('yf-suggest--drop')) {
					hide();
				}
			});
			if (box.classList.contains('yf-suggest--drop')) {
				on(d, 'click', function (e) {
					if (!scope.contains(e.target)) { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); }
				});
				on(inp, 'focus', function () {
					if (box.innerHTML && inp.value.trim().length > 1) { box.hidden = false; inp.setAttribute('aria-expanded', 'true'); }
				});
			}
		});
	}

	/* ── Newsletter forms ────────────────────────────────────────── */
	function newsletter() {
		on(d, 'submit', function (e) {
			var f = e.target.closest ? e.target.closest('[data-yf-newsletter]') : null;
			if (!f || !w.fetch || !w.FormData || !C.ajax) { return; }
			e.preventDefault();
			var msg = $('[data-yf-nl-msg]', f);
			var btn = $('button[type="submit"]', f);
			var email = $('[name="email"]', f);
			var consent = $('[name="consent"]', f);
			var say = function (text, ok) {
				if (msg) {
					msg.textContent = text || '';
					msg.className = 'yf-nl__msg ' + (ok ? 'is-ok' : 'is-bad');
				}
			};
			if (email) { email.removeAttribute('aria-invalid'); }
			if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
			if (msg) { msg.className = 'yf-nl__msg'; msg.textContent = T.sending || ''; }
			w.fetch(C.ajax, { method: 'POST', body: new FormData(f), credentials: 'same-origin' })
				.then(function (r) { return r.json(); })
				.then(function (res) {
					say(res.message, res.ok);
					if (res.ok) {
						f.classList.add('is-done');
						if (email) { email.value = ''; }
						if (consent) { consent.checked = false; }
					} else if (res.code === 'invalid' && email) {
						email.setAttribute('aria-invalid', 'true');
						email.focus();
					} else if (res.code === 'consent' && consent) {
						consent.focus();
					}
					emit(f, 'yf:newsletter', res);
				})
				.catch(function () { say(T.error, false); })
				.then(function () {
					if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
				});
		});
	}

	/* ── Small things: back to top, copy link, flash toast ───────── */
	function extras() {
		var top = $('[data-yf-top]');
		if (top) {
			var shown = false;
			var check = function () {
				var s = (w.pageYOffset || root.scrollTop) > 700;
				if (s === shown) { return; }
				shown = s;
				if (s) {
					top.hidden = false;
					w.requestAnimationFrame(function () { top.classList.add('is-on'); });
				} else {
					top.classList.remove('is-on');
				}
			};
			on(w, 'scroll', check, { passive: true });
			check();
			on(top, 'click', function () {
				w.scrollTo({ top: 0, behavior: motionOff() ? 'auto' : 'smooth' });
				var main = d.getElementById('yf-main');
				if (main) { main.focus({ preventScroll: true }); }
			});
		}

		on(d, 'click', function (e) {
			var b = e.target.closest('[data-yf-copy]');
			if (!b) { return; }
			var text = b.getAttribute('data-yf-copy');
			var done = function () { YF.toast(b.getAttribute('data-yf-copied') || text); };
			if (w.navigator.clipboard && w.navigator.clipboard.writeText) {
				w.navigator.clipboard.writeText(text).then(done, function () { w.prompt('', text); });
			} else {
				w.prompt('', text);
			}
		});

		$$('[data-yf-toast].is-on').forEach(function (t) {
			setTimeout(function () { t.classList.remove('is-on'); }, 6500);
		});
	}

	/* Re-initialise freshly rendered markup (the Yalla Editor calls this after
	   it re-renders a widget). Chains any earlier hook, e.g. sections.js. */
	var prevInit = w.yallaThemeInit;
	w.yallaThemeInit = function (el) {
		if (typeof prevInit === 'function') {
			try { prevInit(el); } catch (e) { /* another script's hook */ }
		}
		var scope = el && el.nodeType === 1 ? el : d;
		YF.countdown(scope);
		YF.reveal(scope);
	};

	YF.ready(function () {
		header();
		suggest();
		newsletter();
		extras();
		YF.countdown();
		YF.reveal();
		emit(d, 'yf:ready');
	});
}());
