/*
 * Yalla Flora — shop module (vanilla, no jQuery, no build step).
 *
 * Cart fragments, mini cart drawer, add to cart without leaving the page,
 * quick view, variation forms with swatches, quantity steppers, wishlist,
 * product gallery, carousels, filter sheet, "Load more", sticky bar and
 * recently viewed. Settings come from window.yfShop (inc/modules/shop/setup.php).
 */
(function () {
	'use strict';

	var C = window.yfShop || {};
	var T = C.i18n || {};
	var doc = document;
	var html = doc.documentElement;

	html.classList.add('yf-js');

	/* ------------------------------------------------------------- helpers */

	function $(sel, root) { return (root || doc).querySelector(sel); }
	function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
	function isRtl() { return (html.getAttribute('dir') || getComputedStyle(html).direction) === 'rtl'; }
	function lang() { return (html.getAttribute('lang') || '').slice(0, 2).toLowerCase(); }
	function wcAjax(ep) { return String(C.wcAjax || '/?wc-ajax=%%endpoint%%').replace('%%endpoint%%', ep); }
	function emit(el, name, detail) {
		var ev;
		try { ev = new CustomEvent(name, { bubbles: true, detail: detail }); } catch (e) { ev = doc.createEvent('CustomEvent'); ev.initCustomEvent(name, true, false, detail); }
		el.dispatchEvent(ev);
	}
	function fire(el, name) {
		var ev;
		try { ev = new Event(name, { bubbles: true }); } catch (e) { ev = doc.createEvent('HTMLEvents'); ev.initEvent(name, true, false); }
		el.dispatchEvent(ev);
	}
	function jq(el, name, args) {
		// WooCommerce-compatible jQuery events for other plugins, when jQuery is on the page.
		if (window.jQuery) { try { window.jQuery(el).trigger(name, args || []); } catch (e) { /* ignore */ } }
	}
	function getCookie(name) {
		var m = doc.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)'));
		return m ? decodeURIComponent(m[1]) : '';
	}
	function setCookie(name, value, days) {
		var exp = new Date(Date.now() + days * 864e5).toUTCString();
		doc.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + exp + '; path=' + (C.cookiePath || '/') + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
	}
	function live(msg) {
		var el = $('[data-yf-live]');
		if (!el) { return; }
		el.textContent = '';
		setTimeout(function () { el.textContent = msg; }, 60);
	}
	function toJson(r) {
		if (!r.ok) { return r.json().catch(function () { return null; }).then(function (b) { var e = new Error((b && b.message) || r.statusText); e.body = b; throw e; }); }
		return r.json();
	}
	function post(url, body) {
		return fetch(url, { method: 'POST', credentials: 'same-origin', body: body }).then(toJson);
	}
	function rest(path, opts) {
		opts = opts || {};
		var headers = { 'Accept': 'application/json' };
		if (C.nonce) { headers['X-WP-Nonce'] = C.nonce; }
		if (opts.json) { headers['Content-Type'] = 'application/json'; }
		var url = String(C.rest || '/wp-json/yalla-flora/v1/') + path;
		url += (url.indexOf('?') > -1 ? '&' : '?') + 'lang=' + encodeURIComponent(lang());
		return fetch(url, {
			method: opts.method || 'GET',
			credentials: 'same-origin',
			headers: headers,
			body: opts.json ? JSON.stringify(opts.json) : undefined
		}).then(toJson);
	}
	function nodeFrom(markup) {
		var t = doc.createElement('template');
		t.innerHTML = String(markup).trim();
		return t.content.firstElementChild;
	}
	function focusables(root) {
		return $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root).filter(function (el) {
			return el.offsetParent !== null || el === doc.activeElement;
		});
	}

	/* ------------------------------------------------------------ overlays */

	var stack = [];

	function openOverlay(root, opener) {
		if (!root || root.classList.contains('is-open')) { return; }
		if (root._usesHidden === undefined) { root._usesHidden = root.hasAttribute('hidden'); }
		if (root._usesHidden) { root.hidden = false; }
		void root.offsetWidth; // Start the transition from the closed state.
		root.classList.add('is-open');
		root._opener = opener || doc.activeElement;
		if (root._opener && root._opener.setAttribute && root._opener.hasAttribute('aria-expanded')) { root._opener.setAttribute('aria-expanded', 'true'); }
		stack.push(root);
		html.classList.add('yf-noscroll');
		var panel = $('[role="dialog"]', root) || root;
		setTimeout(function () {
			var f = focusables(panel);
			(f.length ? f[0] : panel).focus({ preventScroll: true });
		}, 40);
	}

	function closeOverlay(root) {
		if (!root || !root.classList.contains('is-open')) { return; }
		root.classList.remove('is-open');
		stack = stack.filter(function (r) { return r !== root; });
		if (!stack.length) { html.classList.remove('yf-noscroll'); }
		if (root._usesHidden) {
			setTimeout(function () { if (!root.classList.contains('is-open')) { root.hidden = true; } }, 420);
		}
		var op = root._opener;
		if (op && op.setAttribute && op.hasAttribute('aria-expanded')) { op.setAttribute('aria-expanded', 'false'); }
		if (op && op.focus && doc.body.contains(op)) { op.focus({ preventScroll: true }); }
	}

	doc.addEventListener('keydown', function (e) {
		var top = stack[stack.length - 1];
		if (e.key === 'Escape') {
			if (top) { e.preventDefault(); closeOverlay(top); return; }
			$$('[data-yf-fgroup][open]').forEach(function (d) { d.open = false; });
			return;
		}
		if (e.key === 'Tab' && top) {
			var panel = $('[role="dialog"]', top) || top;
			var f = focusables(panel);
			if (!f.length) { e.preventDefault(); return; }
			var first = f[0], last = f[f.length - 1];
			if (e.shiftKey && (doc.activeElement === first || !panel.contains(doc.activeElement))) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && (doc.activeElement === last || !panel.contains(doc.activeElement))) { e.preventDefault(); first.focus(); }
		}
	});

	/* ----------------------------------------------------------- fragments */

	var FRAG_KEY = 'yf_frag';

	function applyFragments(f) {
		if (!f) { return; }
		Object.keys(f).forEach(function (sel) {
			if (sel.indexOf('yf_') === 0) { return; }
			var targets;
			try { targets = $$(sel); } catch (e) { return; }
			targets.forEach(function (el) {
				var n = nodeFrom(f[sel]);
				if (n) { el.parentNode.replaceChild(n, el); }
			});
		});
		emit(doc.body, 'yf:cart-updated', f);
	}

	function storeFragments(res) {
		if (!res || !res.fragments) { return; }
		try {
			var keep = {};
			Object.keys(res.fragments).forEach(function (k) { if (k.indexOf('[data-yf-') === 0) { keep[k] = res.fragments[k]; } });
			sessionStorage.setItem(FRAG_KEY, JSON.stringify({ hash: res.cart_hash || '', f: keep }));
		} catch (e) { /* private mode */ }
	}

	function handleCart(res) {
		if (!res || !res.fragments) { throw new Error('no fragments'); }
		applyFragments(res.fragments);
		storeFragments(res);
		return res;
	}

	function refreshCart() {
		return post(wcAjax('get_refreshed_fragments'), new FormData()).then(handleCart).catch(function () {});
	}

	function initFragments() {
		var hash = getCookie('woocommerce_cart_hash');
		var stored = null;
		try { stored = JSON.parse(sessionStorage.getItem(FRAG_KEY) || 'null'); } catch (e) { stored = null; }
		if (stored && hash && stored.hash === hash) { applyFragments(stored.f); }
		else if (hash || (stored && stored.hash)) { refreshCart(); }
	}

	doc.addEventListener('yf:refresh-cart', refreshCart);
	window.addEventListener('pageshow', function (e) { if (e.persisted) { refreshCart(); } });

	/* ------------------------------------------------------------ mini cart */

	function drawer() { return $('[data-yf-minicart]'); }

	function openDrawer(opener) {
		var d = drawer();
		if (!d) { location.href = C.cartUrl; return; }
		openOverlay(d, opener);
	}

	function miniQty(li, qty) {
		var body = $('[data-yf-minicart-body]');
		if (!body || !li) { return; }
		var fd = new FormData();
		fd.append('key', li.getAttribute('data-key'));
		fd.append('qty', String(Math.max(0, qty)));
		fd.append('nonce', body.getAttribute('data-nonce') || '');
		body.classList.add('is-busy');
		body.setAttribute('aria-busy', 'true');
		var key = li.getAttribute('data-key');
		post(wcAjax('yf_cart_qty'), fd).then(handleCart).then(function () {
			live(T.updated || '');
			jq(doc.body, 'removed_from_cart');
			var again = $('[data-yf-minicart-body] [data-key="' + key + '"] [data-yf-mini-step="1"]');
			var panel = $('.yf-minicart__panel');
			(again || panel).focus({ preventScroll: true });
		}).catch(function () {
			live(T.error || '');
			refreshCart();
		}).then(function () {
			var b = $('[data-yf-minicart-body]');
			if (b) { b.classList.remove('is-busy'); b.removeAttribute('aria-busy'); }
		});
	}

	/* --------------------------------------------------------- add to cart */

	function afterAdd(source, res) {
		live(T.added || '');
		if (source) {
			source.classList.add('is-added');
			setTimeout(function () { source.classList.remove('is-added'); }, 1800);
		}
		jq(doc.body, 'added_to_cart', [res && res.fragments, res && res.cart_hash, window.jQuery && source ? window.jQuery(source) : null]);
		emit(doc.body, 'yf:added', res);
		if (C.isCart) { location.reload(); return; }
		var qv = $('[data-yf-qv]');
		if (qv && qv.classList.contains('is-open')) { closeOverlay(qv); }
		if (C.drawer) { openDrawer(source); }
	}

	function quickAdd(a) {
		var id = a.getAttribute('data-yf-add');
		var fd = new FormData();
		fd.append('product_id', id);
		fd.append('quantity', '1');
		a.classList.add('is-busy');
		a.setAttribute('aria-busy', 'true');
		post(wcAjax('add_to_cart'), fd).then(function (res) {
			if (!res || res.error) {
				location.href = (res && res.product_url) || a.href;
				return;
			}
			handleCart(res);
			afterAdd(a, res);
		}).catch(function () {
			location.href = a.href;
		}).then(function () {
			a.classList.remove('is-busy');
			a.removeAttribute('aria-busy');
		});
	}

	function formMessage(form, markup) {
		var old = form.parentNode.querySelector('.yf-form-msg');
		if (old) { old.parentNode.removeChild(old); }
		if (!markup) { return; }
		var box = doc.createElement('div');
		box.className = 'yf-form-msg';
		box.innerHTML = markup;
		form.parentNode.insertBefore(box, form);
		box.setAttribute('tabindex', '-1');
		box.focus({ preventScroll: false });
	}

	function submitProductForm(form, submitter) {
		var fd = new FormData(form);
		if (!fd.has('add-to-cart')) {
			var b = (submitter && submitter.name === 'add-to-cart') ? submitter : $('[name="add-to-cart"]', form);
			if (b) { fd.append('add-to-cart', b.value); }
		}
		fd.append('yf_atc', '1');
		var btn = $('.single_add_to_cart_button', form);
		if (btn) { btn.classList.add('loading', 'is-busy'); btn.setAttribute('aria-busy', 'true'); }
		formMessage(form, '');
		post(wcAjax('get_refreshed_fragments'), fd).then(function (res) {
			if (!res || !res.fragments) { throw new Error('no fragments'); }
			if (res.fragments.yf_error) {
				handleCart(res);
				formMessage(form, res.fragments.yf_error);
				return;
			}
			handleCart(res);
			afterAdd(btn, res);
		}).catch(function () {
			// The add may have gone through: show the basket as it is rather than posting twice.
			formMessage(form, '<p class="woocommerce-error yf-notice yf-notice--error" role="alert">' + (T.error || '') + '</p>');
			refreshCart();
		}).then(function () {
			if (btn) { btn.classList.remove('loading', 'is-busy'); btn.removeAttribute('aria-busy'); }
		});
	}

	doc.addEventListener('submit', function (e) {
		var form = e.target;
		if (!form.matches || !form.matches('form.cart') || form.closest('.woocommerce-cart-form')) { return; }
		var sub = e.submitter || null;
		var variable = form.hasAttribute('data-yf-variations');
		if (variable && form._yfVar && !form._yfVar.ready()) {
			e.preventDefault();
			form._yfVar.needChoice();
			return;
		}
		if (sub && sub.classList.contains('yf-buy-now')) { return; } // Straight to the checkout, natively.
		if ((form.getAttribute('method') || 'get').toLowerCase() !== 'post' || form.matches('.grouped_form') || $('input[type="file"]', form)) { return; }
		e.preventDefault();
		submitProductForm(form, sub);
	});

	/* ------------------------------------------------------------ variations */

	function Variations(form) {
		this.form = form;
		var raw = form.getAttribute('data-product_variations');
		try { this.vars = JSON.parse(raw); } catch (e) { this.vars = false; }
		this.selects = $$('.variations select', form);
		this.vid = $('input[name="variation_id"]', form);
		this.btn = $('.single_add_to_cart_button', form);
		this.buy = $('.yf-buy-now', form);
		this.out = $('.single_variation', form);
		this.reset = $('.reset_variations', form);
		this.qty = $('input.qty', form);
		this.scope = form.closest('.yf-product, .yf-qv__grid') || doc;
		this.price = $('[data-yf-price]', this.scope);
		this.priceHtml = this.price ? this.price.innerHTML : '';
		this.main = form.closest('.yf-product') !== null;
		this.current = null;
		this.img = this.firstImage();
		if (this.img) {
			this.imgOrig = {
				src: this.img.getAttribute('src') || '',
				srcset: this.img.getAttribute('srcset') || '',
				sizes: this.img.getAttribute('sizes') || '',
				alt: this.img.getAttribute('alt') || '',
				large: this.img.getAttribute('data-large_image') || '',
				href: this.img.parentNode && this.img.parentNode.tagName === 'A' ? this.img.parentNode.getAttribute('href') : ''
			};
		}
		var self = this;
		this.selects.forEach(function (s) { s.addEventListener('change', function () { self.update(); }); });
		if (this.reset) {
			this.reset.addEventListener('click', function (e) {
				e.preventDefault();
				self.selects.forEach(function (s) { s.value = ''; });
				self.update();
				var a = $('.reset_variations_alert', form);
				if (a) { a.textContent = T.choose || ''; }
			});
		}
		form._yfVar = this;
		this.update();
	}

	Variations.prototype.firstImage = function () {
		var slide = $('.woocommerce-product-gallery__image img, .yf-qv__slide img', this.scope === doc ? doc : this.scope);
		return slide || null;
	};

	Variations.prototype.chosen = function () {
		var out = {};
		this.selects.forEach(function (s) { out[s.name] = s.value; });
		return out;
	};

	Variations.prototype.match = function (attrs) {
		if (!Array.isArray(this.vars)) { return []; }
		return this.vars.filter(function (v) {
			return Object.keys(attrs).every(function (k) {
				if (attrs[k] === '') { return true; }
				var want = v.attributes ? v.attributes[k] : undefined;
				return want === undefined || want === '' || want === null || want === attrs[k];
			});
		});
	};

	Variations.prototype.ready = function () {
		var v = this.current;
		return !!(v && this.vid && +this.vid.value > 0 && v.is_purchasable !== false && v.is_in_stock !== false && v.variation_is_visible !== false && v.variation_is_active !== false);
	};

	Variations.prototype.needChoice = function () {
		var all = this.selects.every(function (s) { return s.value !== ''; });
		if (this.out) {
			var need = doc.createElement('p');
			need.className = 'yf-variation-need';
			need.setAttribute('role', 'alert');
			need.textContent = all ? (T.unavailable || '') : (T.choose || '');
			this.out.textContent = '';
			this.out.appendChild(need);
		}
		var empty = this.selects.filter(function (s) { return s.value === ''; })[0];
		var target = null;
		if (empty) {
			var group = $('[data-yf-swatches="' + empty.name + '"]', this.form);
			target = group ? $('.yf-swatch:not([disabled])', group) : empty;
		}
		this.form.scrollIntoView({ behavior: 'smooth', block: 'center' });
		if (target) { setTimeout(function () { target.focus({ preventScroll: true }); }, 350); }
	};

	Variations.prototype.paintSwatches = function () {
		var self = this;
		var attrs = this.chosen();
		this.selects.forEach(function (s) {
			var group = $('[data-yf-swatches="' + s.name + '"]', self.form);
			var chosenEl = s.closest('.yf-attr') ? $('[data-yf-chosen]', s.closest('.yf-attr')) : null;
			if (chosenEl) {
				var opt = s.options[s.selectedIndex];
				chosenEl.textContent = s.value && opt ? opt.text : '';
			}
			if (!group) { return; }
			$$('.yf-swatch', group).forEach(function (b) {
				var val = b.getAttribute('data-value');
				var on = val === s.value;
				b.classList.toggle('is-on', on);
				b.setAttribute('aria-pressed', on ? 'true' : 'false');
				if (!Array.isArray(self.vars)) { return; }
				var test = {};
				Object.keys(attrs).forEach(function (k) { test[k] = k === s.name ? val : attrs[k]; });
				var found = self.match(test);
				var any = found.length > 0;
				var inStock = found.some(function (v) { return v.is_in_stock !== false && v.variation_is_active !== false; });
				b.disabled = !any;
				b.classList.toggle('is-off', !any);
				b.classList.toggle('is-oos', any && !inStock);
			});
		});
		if (this.reset) { this.reset.style.visibility = this.selects.some(function (s) { return s.value !== ''; }) ? 'visible' : 'hidden'; }
	};

	Variations.prototype.update = function () {
		var self = this;
		var attrs = this.chosen();
		var all = this.selects.every(function (s) { return s.value !== ''; });
		this.paintSwatches();
		if (!all) { this.show(null); return; }
		if (Array.isArray(this.vars)) {
			var found = this.match(attrs);
			this.show(found.length ? found[0] : false);
			return;
		}
		// Many variations: ask WooCommerce.
		var fd = new FormData();
		Object.keys(attrs).forEach(function (k) { fd.append(k, attrs[k]); });
		fd.append('product_id', this.form.getAttribute('data-product_id'));
		post(wcAjax('get_variation'), fd).then(function (v) { self.show(v || false); }).catch(function () { self.show(false); });
	};

	Variations.prototype.setButton = function (ok) {
		[this.btn, this.buy].forEach(function (b) {
			if (!b) { return; }
			b.classList.toggle('disabled', !ok);
			b.classList.toggle('wc-variation-selection-needed', !ok);
			b.setAttribute('aria-disabled', ok ? 'false' : 'true');
		});
	};

	Variations.prototype.swapImage = function (img) {
		var el = this.img;
		if (!el) { return; }
		var o = this.imgOrig;
		var use = img && img.src ? {
			src: img.src, srcset: img.srcset || '', sizes: img.sizes || '', alt: img.alt || o.alt,
			large: img.full_src || img.src, href: img.full_src || img.src
		} : o;
		if (el.getAttribute('src') === use.src) { return; }
		el.setAttribute('src', use.src);
		if (use.srcset) { el.setAttribute('srcset', use.srcset); } else { el.removeAttribute('srcset'); }
		if (use.sizes) { el.setAttribute('sizes', use.sizes); }
		el.setAttribute('alt', use.alt);
		if (use.large) { el.setAttribute('data-large_image', use.large); el.setAttribute('data-src', use.large); }
		if (el.parentNode && el.parentNode.tagName === 'A' && use.href) { el.parentNode.setAttribute('href', use.href); }
		var slide = el.closest('.woocommerce-product-gallery__image, .yf-qv__slide');
		var zoom = slide ? $('.zoomImg', slide) : null;
		if (zoom && use.large) { zoom.setAttribute('src', use.large); }
		var track = el.closest('[data-yf-track]');
		if (track && slide) { goToSlide(track, 0); }
	};

	Variations.prototype.show = function (v) {
		var form = this.form;
		this.current = v || null;
		if (!v) {
			if (this.vid) { this.vid.value = ''; fire(this.vid, 'change'); }
			if (this.out) {
				this.out.innerHTML = v === false ? '<p class="yf-variation-need" role="alert">' + (T.unavailable || '') + '</p>' : '';
			}
			if (this.price) { this.price.innerHTML = this.priceHtml; }
			if (this.main) { setSticky(null); }
			this.swapImage(null);
			this.setButton(false);
			jq(form, 'reset_data');
			emit(form, 'yf:variation', null);
			return;
		}
		if (this.vid) { this.vid.value = v.variation_id; fire(this.vid, 'change'); }
		var body = '';
		if (v.variation_description) { body += '<div class="woocommerce-variation-description">' + v.variation_description + '</div>'; }
		if (v.availability_html) { body += '<div class="woocommerce-variation-availability">' + v.availability_html + '</div>'; }
		if (this.out) { this.out.innerHTML = body; }
		if (this.price && v.price_html) { this.price.innerHTML = v.price_html.replace(/^\s*<span class="price">([\s\S]*)<\/span>\s*$/, '$1'); }
		else if (this.price) { this.price.innerHTML = this.priceHtml; }
		if (this.qty) {
			if (v.min_qty !== undefined && v.min_qty !== '') { this.qty.min = v.min_qty; }
			this.qty.max = v.max_qty !== undefined && v.max_qty !== '' && v.max_qty !== null ? v.max_qty : '';
			if (this.qty.max !== '' && +this.qty.value > +this.qty.max) { this.qty.value = this.qty.max; }
			var wrap = this.qty.closest('.quantity');
			if (wrap) { wrap.hidden = v.is_sold_individually === 'yes'; }
		}
		this.swapImage(v.image);
		var ok = this.ready();
		this.setButton(ok);
		if (this.main) { setSticky(v, this.price ? this.price.innerHTML : ''); }
		jq(form, 'found_variation', [v]);
		jq(form, 'show_variation', [v, ok]);
		emit(form, 'yf:variation', v);
	};

	function initVariations(root) {
		$$('[data-yf-variations]', root).forEach(function (f) { if (!f._yfVar) { new Variations(f); } });
	}

	// Swatch → its hidden select.
	function pickSwatch(b) {
		var group = b.closest('[data-yf-swatches]');
		var wrap = group ? group.closest('.yf-swatched') : null;
		var select = wrap ? $('select', wrap) : null;
		if (!select || b.disabled) { return; }
		var val = b.getAttribute('data-value');
		select.value = select.value === val ? '' : val;
		fire(select, 'change');
	}

	/* ------------------------------------------------------ quantity stepper */

	function step(btn) {
		var wrap = btn.closest('[data-yf-qty]');
		var input = wrap ? $('input', wrap) : null;
		if (!input || input.readOnly) { return; }
		var s = parseFloat(input.step) || 1;
		var min = input.min !== '' ? parseFloat(input.min) : 0;
		var max = input.max !== '' ? parseFloat(input.max) : Infinity;
		var val = parseFloat(input.value);
		if (isNaN(val)) { val = min; }
		var next = Math.min(max, Math.max(min, val + s * (+btn.getAttribute('data-yf-step'))));
		if (next === val) { return; }
		input.value = next;
		fire(input, 'input');
		fire(input, 'change');
	}

	// The cart page updates itself shortly after a quantity changes.
	var cartTimer = null;
	doc.addEventListener('change', function (e) {
		var t = e.target;
		if (t.matches && t.matches('[data-yf-autosubmit]') && t.form) { t.form.submit(); return; }
		var form = t.closest ? t.closest('[data-yf-cart-form]') : null;
		if (!form || !t.matches('input.qty')) { return; }
		clearTimeout(cartTimer);
		cartTimer = setTimeout(function () {
			var b = $('[name="update_cart"]', form);
			if (!b) { return; }
			b.disabled = false;
			form.classList.add('is-busy');
			if (form.requestSubmit) { form.requestSubmit(b); } else { b.click(); }
		}, 700);
	});

	/* --------------------------------------------------------------- wishlist */

	function wishIds() {
		if (Array.isArray(C.wishIds)) { return C.wishIds.map(Number); }
		var c = getCookie('yf_wishlist');
		return c ? c.split('.').map(Number).filter(Boolean) : [];
	}

	function paintHearts(ids, root) {
		ids = ids || wishIds();
		$$('[data-yf-wish]', root).forEach(function (b) {
			b.setAttribute('aria-pressed', ids.indexOf(+b.getAttribute('data-yf-wish')) > -1 ? 'true' : 'false');
		});
		if (!root) {
			$$('[data-yf-wish-count], [data-yf-wishlist-count]').forEach(function (n) {
				n.textContent = String(ids.length);
				n.hidden = !ids.length;
			});
		}
	}

	function toggleWish(b) {
		var id = +b.getAttribute('data-yf-wish');
		var was = b.getAttribute('aria-pressed') === 'true';
		$$('[data-yf-wish="' + id + '"]').forEach(function (x) { x.setAttribute('aria-pressed', was ? 'false' : 'true'); });
		b.classList.add('is-busy');
		rest('wishlist', { method: 'POST', json: { id: id } }).then(function (res) {
			if (Array.isArray(C.wishIds)) { C.wishIds = res.ids; }
			paintHearts(res.ids);
			live(res.on ? (T.saved || '') : (T.removed || ''));
			emit(doc.body, 'yf:wishlist', res);
			if (!res.on) {
				var list = b.closest('[data-yf-wishlist]');
				var item = list ? b.closest('.yf-grid__item') : null;
				if (item) {
					item.classList.add('is-leaving');
					setTimeout(function () { if (item.parentNode) { item.parentNode.removeChild(item); } }, 400);
				}
			}
		}).catch(function () {
			$$('[data-yf-wish="' + id + '"]').forEach(function (x) { x.setAttribute('aria-pressed', was ? 'true' : 'false'); });
			live(T.error || '');
		}).then(function () { b.classList.remove('is-busy'); });
	}

	/* ---------------------------------------------------------------- gallery */

	function slidesOf(track) {
		return Array.prototype.slice.call(track.children).filter(function (el) { return el.nodeType === 1; });
	}

	function goToSlide(track, i) {
		var slides = slidesOf(track);
		var s = slides[Math.max(0, Math.min(slides.length - 1, i))];
		if (!s) { return; }
		var tr = track.getBoundingClientRect();
		var sr = s.getBoundingClientRect();
		var rtl = getComputedStyle(track).direction === 'rtl';
		track.scrollBy({ left: rtl ? sr.right - tr.right : sr.left - tr.left, behavior: 'smooth' });
	}

	function trackIndex(track) {
		var w = track.clientWidth || 1;
		return Math.round(Math.abs(track.scrollLeft) / w);
	}

	function initTrack(track) {
		if (track._yf) { return; }
		track._yf = true;
		var root = track.closest('[data-yf-gallery], .yf-qv__media') || track.parentNode;
		var thumbs = $$('[data-yf-thumb]', root);
		var n = $('[data-yf-gallery-n]', root);
		var last = -1;
		function paint() {
			var i = trackIndex(track);
			if (i === last) { return; }
			last = i;
			slidesOf(track).forEach(function (s, k) { s.classList.toggle('flex-active-slide', k === i); });
			thumbs.forEach(function (t, k) {
				t.classList.toggle('is-on', k === i);
				t.setAttribute('aria-selected', k === i ? 'true' : 'false');
			});
			if (n) { n.textContent = String(i + 1); }
		}
		var raf = 0;
		track.addEventListener('scroll', function () {
			if (raf) { return; }
			raf = requestAnimationFrame(function () { raf = 0; paint(); });
		}, { passive: true });
		thumbs.forEach(function (t) {
			t.addEventListener('click', function () { goToSlide(track, +t.getAttribute('data-yf-thumb')); });
		});
		track.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') { return; }
			e.preventDefault();
			var fwd = (e.key === 'ArrowRight') !== (getComputedStyle(track).direction === 'rtl');
			goToSlide(track, trackIndex(track) + (fwd ? 1 : -1));
		});
		paint();
	}

	/* -------------------------------------------------------------- carousels */

	function paintCarousel(c) {
		var list = $('.yf-grid', c);
		if (!list) { return; }
		var x = Math.abs(list.scrollLeft);
		var atStart = x < 4;
		var atEnd = x + list.clientWidth >= list.scrollWidth - 4;
		$$('.yf-carousel__btn', c).forEach(function (b) {
			b.disabled = +b.getAttribute('data-yf-dir') < 0 ? atStart : atEnd;
		});
		c.classList.toggle('is-static', atStart && atEnd);
	}

	function initCarousels(root) {
		$$('[data-yf-carousel]', root).forEach(function (c) {
			if (c._yf) { return; }
			c._yf = true;
			var list = $('.yf-grid', c);
			if (!list) { return; }
			list.addEventListener('scroll', function () { paintCarousel(c); }, { passive: true });
			window.addEventListener('resize', function () { paintCarousel(c); });
			paintCarousel(c);
		});
	}

	function scrollCarousel(btn) {
		var c = btn.closest('[data-yf-carousel]');
		var list = c ? $('.yf-grid', c) : null;
		if (!list) { return; }
		var dir = +btn.getAttribute('data-yf-dir');
		if (isRtl()) { dir = -dir; }
		list.scrollBy({ left: dir * Math.max(200, list.clientWidth * 0.85), behavior: 'smooth' });
	}

	/* ------------------------------------------------------------ quick view */

	function openQuick(a) {
		var qv = $('[data-yf-qv]');
		var id = a.getAttribute('data-yf-quick');
		if (!qv || !id) { location.href = a.href; return; }
		var box = $('[data-yf-qv-content]', qv);
		box.innerHTML = '<div class="yf-qv__loading" role="status"><span class="yf-skel yf-qv__skel-img"></span><span class="yf-qv__skel-lines"><span class="yf-skel"></span><span class="yf-skel"></span><span class="yf-skel"></span></span><span class="screen-reader-text">' + (T.loading || '') + '</span></div>';
		openOverlay(qv, a);
		rest('quick-view/' + encodeURIComponent(id)).then(function (res) {
			box.innerHTML = res.html || '';
			initScope(box);
			var title = $('.yf-qv__title', box);
			if (title) {
				var panel = $('[role="dialog"]', qv);
				if (panel) { panel.setAttribute('aria-label', title.textContent); }
			}
			var first = $('.yf-swatch, select, .single_add_to_cart_button', box);
			if (first) { first.focus({ preventScroll: true }); }
		}).catch(function () {
			location.href = a.href;
		});
	}

	/* ---------------------------------------------------------------- sheets */

	function openSheet(btn) {
		var root = doc.getElementById(btn.getAttribute('data-yf-sheet-open'));
		if (root) { openOverlay(root, btn); }
	}

	// Desktop filter popovers: one open at a time, closed by a click outside.
	doc.addEventListener('toggle', function (e) {
		var d = e.target;
		if (!d.matches || !d.matches('[data-yf-fgroup]') || !d.open) { return; }
		if (d.closest('.yf-filters.is-open')) { return; }
		$$('[data-yf-fgroup][open]').forEach(function (o) { if (o !== d) { o.open = false; } });
	}, true);

	/* ------------------------------------------------------------- load more */

	function loadMore(a) {
		var grid = $('[data-yf-grid]');
		if (!grid) { location.href = a.href; return; }
		a.classList.add('is-busy');
		a.setAttribute('aria-busy', 'true');
		var before = grid.children.length;
		fetch(a.href, { credentials: 'same-origin' }).then(function (r) {
			if (!r.ok) { throw new Error(r.statusText); }
			return r.text();
		}).then(function (text) {
			var d = new DOMParser().parseFromString(text, 'text/html');
			var items = $$('[data-yf-grid] > li', d);
			if (!items.length) { throw new Error('empty'); }
			items.forEach(function (li) {
				var n = doc.importNode(li, true);
				n.classList.add('is-new');
				grid.appendChild(n);
			});
			var wrap = a.closest('[data-yf-more-wrap]');
			var nextWrap = $('[data-yf-more-wrap]', d);
			if (wrap) {
				if (nextWrap) { wrap.parentNode.replaceChild(doc.importNode(nextWrap, true), wrap); } else { wrap.parentNode.removeChild(wrap); }
			}
			var pages = $('.yf-pages');
			var nextPages = $('.yf-pages', d);
			if (pages && nextPages) { pages.parentNode.replaceChild(doc.importNode(nextPages, true), pages); }
			paintHearts(null, grid);
			var firstNew = grid.children[before];
			var link = firstNew ? $('.yf-card__title a', firstNew) : null;
			if (link) { link.focus({ preventScroll: true }); }
		}).catch(function () {
			location.href = a.href;
		});
	}

	/* ------------------------------------------------------------ sticky bar */

	var sticky = null;

	function setSticky(v, priceHtml) {
		if (!sticky) { return; }
		var p = $('[data-yf-sticky-price]', sticky);
		var b = $('[data-yf-sticky-add]', sticky);
		if (p) { p.innerHTML = v && priceHtml ? priceHtml : (p._orig || p.innerHTML); }
		if (b) { b.textContent = v ? (T.add || b.textContent) : (T.chooseSize || b.textContent); }
	}

	function initSticky() {
		sticky = $('[data-yf-sticky]');
		var form = $('.yf-product__summary form.cart');
		var btn = form ? $('.single_add_to_cart_button', form) : null;
		if (!sticky || !btn || !('IntersectionObserver' in window)) { sticky = null; return; }
		var p = $('[data-yf-sticky-price]', sticky);
		if (p) { p._orig = p.innerHTML; }
		sticky.hidden = false;
		new IntersectionObserver(function (entries) {
			var e = entries[0];
			var gone = !e.isIntersecting && e.boundingClientRect.top < 0;
			sticky.classList.toggle('is-on', gone);
			html.classList.toggle('yf-has-sticky', gone);
		}).observe(btn);
		$('[data-yf-sticky-add]', sticky).addEventListener('click', function () {
			if (form._yfVar && !form._yfVar.ready()) { form._yfVar.needChoice(); return; }
			if (form.requestSubmit) { form.requestSubmit(btn); } else { btn.click(); }
		});
		if (form._yfVar && form._yfVar.current) { setSticky(form._yfVar.current, form._yfVar.price ? form._yfVar.price.innerHTML : ''); }
	}

	/* ------------------------------------------------------- recently viewed */

	function initRecent() {
		var main = $('.yf-product[data-yf-product]');
		var ids = getCookie('yf_rv').split('.').map(Number).filter(Boolean);
		if (main) {
			var id = +main.getAttribute('data-yf-product');
			ids = [id].concat(ids.filter(function (x) { return x !== id; })).slice(0, 12);
			if (C.recent) { setCookie('yf_rv', ids.join('.'), 60); }
		}
		var sec = $('[data-yf-recent]');
		if (!sec || !C.recent) { return; }
		var ex = +sec.getAttribute('data-exclude');
		var show = ids.filter(function (x) { return x !== ex; }).slice(0, 10);
		if (!show.length) { return; }
		var load = function () {
			rest('cards?ids=' + show.join(',') + '&exclude=' + ex).then(function (res) {
				if (!res.html) { return; }
				var box = $('[data-yf-recent-list]', sec);
				box.innerHTML = res.html;
				sec.hidden = false;
				initScope(box);
			}).catch(function () {});
		};
		if ('IntersectionObserver' in window) {
			var io = new IntersectionObserver(function (en) {
				if (en[0].isIntersecting) { io.disconnect(); load(); }
			}, { rootMargin: '600px 0px' });
			sec.hidden = false;
			sec.classList.add('is-pending');
			io.observe(sec);
		} else {
			load();
		}
	}

	/* ------------------------------------------------------------------ clicks */

	doc.addEventListener('click', function (e) {
		var t = e.target.closest ? e.target.closest('a, button, summary') : null;
		if (!t) {
			if (!e.target.closest || !e.target.closest('[data-yf-fgroup]')) {
				$$('[data-yf-fgroup][open]').forEach(function (d) { if (!d.closest('.yf-filters.is-open')) { d.open = false; } });
			}
			return;
		}
		if (!t.closest('[data-yf-fgroup]')) {
			$$('[data-yf-fgroup][open]').forEach(function (d) { if (!d.closest('.yf-filters.is-open')) { d.open = false; } });
		}
		if (t.hasAttribute('data-yf-cart-open')) {
			if (C.isCart || !drawer()) { return; }
			e.preventDefault();
			openDrawer(t);
			return;
		}
		if (t.hasAttribute('data-yf-cart-close')) { e.preventDefault(); closeOverlay(drawer()); return; }
		if (t.hasAttribute('data-yf-mini-step')) {
			e.preventDefault();
			var li = t.closest('[data-key]');
			if (li) { miniQty(li, (+li.getAttribute('data-qty') || 0) + (+t.getAttribute('data-yf-mini-step'))); }
			return;
		}
		if (t.hasAttribute('data-yf-mini-remove')) { e.preventDefault(); miniQty(t.closest('[data-key]'), 0); return; }
		if (t.hasAttribute('data-yf-add')) { e.preventDefault(); quickAdd(t); return; }
		if (t.hasAttribute('data-yf-quick')) { e.preventDefault(); openQuick(t); return; }
		if (t.hasAttribute('data-yf-qv-close')) { e.preventDefault(); closeOverlay($('[data-yf-qv]')); return; }
		if (t.hasAttribute('data-yf-wish')) { e.preventDefault(); toggleWish(t); return; }
		if (t.hasAttribute('data-yf-step')) { e.preventDefault(); step(t); return; }
		if (t.hasAttribute('data-yf-sheet-open')) { e.preventDefault(); openSheet(t); return; }
		if (t.hasAttribute('data-yf-sheet-close')) { e.preventDefault(); closeOverlay(t.closest('[data-yf-sheet]')); return; }
		if (t.classList.contains('yf-swatch')) { e.preventDefault(); pickSwatch(t); return; }
		if (t.classList.contains('yf-carousel__btn')) { e.preventDefault(); scrollCarousel(t); return; }
		if (t.hasAttribute('data-yf-more')) { e.preventDefault(); loadMore(t); return; }
	});

	// Scrims are divs: close on click too.
	doc.addEventListener('click', function (e) {
		var s = e.target;
		if (!s.hasAttribute) { return; }
		if (s.hasAttribute('data-yf-cart-close') && s.tagName === 'DIV') { closeOverlay(drawer()); }
		else if (s.hasAttribute('data-yf-qv-close') && s.tagName === 'DIV') { closeOverlay($('[data-yf-qv]')); }
		else if (s.hasAttribute('data-yf-sheet-close') && s.tagName === 'DIV') { closeOverlay(s.closest('[data-yf-sheet]')); }
	});

	/* -------------------------------------------------------------------- init */

	function initScope(root) {
		initVariations(root);
		$$('[data-yf-track]', root).forEach(initTrack);
		initCarousels(root);
		paintHearts(null, root);
	}

	function init() {
		initScope(doc);
		paintHearts();
		initFragments();
		initSticky();
		initRecent();
	}

	if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
