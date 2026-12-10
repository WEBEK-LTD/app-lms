/**
 * Sign-in (module auth). Vanilla, deferred, loaded for visitors only.
 *
 * Drives every [data-yf-auth] panel: tabs, the country picker, the WhatsApp
 * and email code requests, the 6-box code entry, the "nice to meet you" step,
 * and the header account link that opens the panel in a modal.
 * Talks to yalla-flora/v1/auth/* with the X-YF-Auth header. The server keeps
 * the WhatsApp OTP id and the key; the browser only ever sees a random token.
 *
 * window.YFAuth.init( root ) wires a panel added later; YFAuth.open( opener ).
 */
(function () {
	'use strict';

	var d = document;
	var w = window;
	var C = w.yfAuth || {};
	var T = C.i18n || {};
	var LEN = parseInt(C.length, 10) || 6;
	var nonce = C.nonce || '';

	if (!C.rest || !w.fetch) { return; }

	function $(s, r) { return (r || d).querySelector(s); }
	function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

	/* printf-light: %s and %1$s. */
	function fmt(s) {
		var a = arguments;
		var i = 0;
		return String(s || '').replace(/%(?:(\d+)\$)?s/g, function (m, n) {
			i++;
			var v = a[n ? parseInt(n, 10) : i];
			return v === undefined ? '' : v;
		});
	}

	/* Arabic-Indic and Persian digits to 0-9. */
	function latin(s) {
		return String(s || '')
			.replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
			.replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); });
	}

	function url(path, query) {
		var u = C.rest + path;
		if (query) { u += (u.indexOf('?') > -1 ? '&' : '?') + query; }
		return u;
	}

	function fail(j, status) {
		var e = new Error((j && j.message) || T.failed || 'Error');
		e.code = (j && j.code) || '';
		e.data = (j && j.data) || {};
		e.status = status || 0;
		return e;
	}

	function freshNonce() {
		return fetch(url('nonce'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
			.then(function (r) { return r.json(); })
			.then(function (j) {
				if (!j || !j.nonce) { throw fail(j); }
				nonce = j.nonce;
			});
	}

	/* One REST call; on an expired page nonce, refresh it and retry once. */
	function api(path, body, retried) {
		var opts = {
			method: body ? 'POST' : 'GET',
			credentials: 'same-origin',
			headers: { Accept: 'application/json', 'X-YF-Auth': nonce }
		};
		if (body) {
			opts.headers['Content-Type'] = 'application/json';
			opts.body = JSON.stringify(body);
		}
		return fetch(url(path), opts).then(function (r) {
			return r.json().then(null, function () { return {}; }).then(function (j) {
				if (r.ok) { return j; }
				if (r.status === 403 && j && j.code === 'yf_auth_expired' && !retried) {
					return freshNonce().then(function () { return api(path, body, true); });
				}
				throw fail(j, r.status);
			});
		}, function () { throw fail(null); });
	}

	function busy(btn, label) {
		if (!btn) { return function () {}; }
		var old = btn.textContent;
		btn.disabled = true;
		btn.classList.add('is-busy');
		btn.setAttribute('aria-busy', 'true');
		if (label) { btn.textContent = label; }
		return function () {
			btn.disabled = false;
			btn.classList.remove('is-busy');
			btn.removeAttribute('aria-busy');
			btn.textContent = old;
		};
	}

	function focus(el) {
		if (!el) { return; }
		try { el.focus({ preventScroll: false }); } catch (x) { el.focus(); }
	}

	function isRtl(el) {
		return (w.getComputedStyle(el).direction || d.documentElement.dir) === 'rtl';
	}

	/* ── Country picker ─────────────────────────────────────────── */
	function picker(root, cc) {
		var btn = $('[data-yf-cc-btn]', cc);
		var pop = $('[data-yf-cc-pop]', cc);
		var search = $('[data-yf-cc-search]', cc);
		var list = $('[data-yf-cc-list]', cc);
		var isoEl = $('[data-yf-cc-iso]', cc);
		var dialEl = $('[data-yf-cc-dial]', cc);
		var form = cc.closest('form') || root;
		var value = $('[data-yf-cc-value]', form);
		var tel = $('input[type="tel"]', cc);
		var src = $('[data-yf-auth-countries]', root);
		var data = [];
		var shown = [];
		var active = -1;
		var current = value ? value.value : '';

		if (!btn || !pop || !list) { return; }
		try { data = JSON.parse(src ? src.textContent : '[]') || []; } catch (x) { data = []; }
		if (!data.length) { btn.disabled = true; return; }

		search.setAttribute('role', 'combobox');
		search.setAttribute('aria-autocomplete', 'list');
		search.setAttribute('aria-expanded', 'false');

		function fold(s) {
			s = String(s || '').toLowerCase();
			return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
		}

		function render(q) {
			q = fold(latin(q).trim());
			var digits = q.replace(/[^0-9]/g, '');
			var plain = q.replace(/^\+/, '');
			shown = data.filter(function (c) {
				if (!q) { return true; }
				if (digits && digits === plain.replace(/\s/g, '')) { return String(c[2]).indexOf(digits) === 0; }
				return fold(c[1]).indexOf(plain) > -1 || fold(c[0]) === plain;
			});
			list.textContent = '';
			active = -1;
			if (!shown.length) {
				var none = d.createElement('li');
				none.className = 'yf-auth__empty';
				none.setAttribute('role', 'presentation');
				none.textContent = T.noMatch || '';
				list.appendChild(none);
				search.removeAttribute('aria-activedescendant');
				return;
			}
			var frag = d.createDocumentFragment();
			shown.forEach(function (c, i) {
				var li = d.createElement('li');
				li.className = 'yf-auth__opt-row';
				li.id = list.id + '-' + c[0];
				li.setAttribute('role', 'option');
				li.setAttribute('aria-selected', c[0] === current ? 'true' : 'false');
				li.setAttribute('data-i', String(i));
				var f = d.createElement('span');
				f.className = 'yf-auth__flag';
				f.setAttribute('aria-hidden', 'true');
				f.textContent = c[0];
				var n = d.createElement('span');
				n.textContent = c[1];
				var dl = d.createElement('span');
				dl.className = 'yf-auth__dial';
				dl.dir = 'ltr';
				dl.textContent = '+' + c[2];
				li.appendChild(f);
				li.appendChild(n);
				li.appendChild(dl);
				frag.appendChild(li);
				if (c[0] === current && !q) { active = i; }
			});
			list.appendChild(frag);
			move(active < 0 ? 0 : active, true);
		}

		function move(i, quiet) {
			var rows = $$('.yf-auth__opt-row', list);
			if (!rows.length) { return; }
			active = Math.max(0, Math.min(rows.length - 1, i));
			rows.forEach(function (r, k) { r.classList.toggle('is-active', k === active); });
			search.setAttribute('aria-activedescendant', rows[active].id);
			if (!quiet || active > 0) { rows[active].scrollIntoView({ block: 'nearest' }); }
		}

		function open() {
			pop.hidden = false;
			btn.setAttribute('aria-expanded', 'true');
			search.setAttribute('aria-expanded', 'true');
			search.value = '';
			render('');
			focus(search);
			d.addEventListener('click', outside, true);
		}

		function close(toBtn) {
			if (pop.hidden) { return; }
			pop.hidden = true;
			btn.setAttribute('aria-expanded', 'false');
			search.setAttribute('aria-expanded', 'false');
			d.removeEventListener('click', outside, true);
			if (toBtn) { focus(btn); }
		}

		function outside(e) {
			if (!cc.contains(e.target)) { close(false); }
		}

		function choose(c) {
			current = c[0];
			isoEl.textContent = c[0];
			dialEl.textContent = '+' + c[2];
			if (value) { value.value = c[0]; }
			close(false);
			focus(tel || btn);
		}

		btn.addEventListener('click', function () {
			if (pop.hidden) { open(); } else { close(true); }
		});
		btn.addEventListener('keydown', function (e) {
			if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && pop.hidden) {
				e.preventDefault();
				open();
			}
		});
		search.addEventListener('input', function () { render(search.value); });
		search.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowDown') { e.preventDefault(); move(active + 1); }
			else if (e.key === 'ArrowUp') { e.preventDefault(); move(active - 1); }
			else if (e.key === 'Home' && e.ctrlKey) { e.preventDefault(); move(0); }
			else if (e.key === 'End' && e.ctrlKey) { e.preventDefault(); move(shown.length - 1); }
			else if (e.key === 'Enter') {
				e.preventDefault();
				if (shown[active]) { choose(shown[active]); }
			} else if (e.key === 'Escape' || e.key === 'Esc') {
				e.preventDefault();
				e.stopPropagation(); // Keep the modal open.
				close(true);
			} else if (e.key === 'Tab') {
				close(false);
			}
		});
		list.addEventListener('mousedown', function (e) { e.preventDefault(); }); // Keep focus in search.
		list.addEventListener('click', function (e) {
			var li = e.target.closest('.yf-auth__opt-row');
			if (li) { choose(shown[parseInt(li.getAttribute('data-i'), 10)]); }
		});
		list.addEventListener('mousemove', function (e) {
			var li = e.target.closest('.yf-auth__opt-row');
			if (li) {
				var i = parseInt(li.getAttribute('data-i'), 10);
				if (i !== active) { move(i, true); }
			}
		});
	}

	/* ── A panel ────────────────────────────────────────────────── */
	function init(root) {
		if (!root || root._yfAuth) { return; }
		root._yfAuth = true;

		var msg = $('[data-yf-msg]', root);
		var start = $('[data-yf-stage="start"]', root);
		var codeForm = $('[data-yf-stage="code"]', root);
		var prof = $('[data-yf-stage="profile"]', root);
		var back = root.getAttribute('data-redirect') || '';
		var boxes = codeForm ? $$('[data-yf-digit]', codeForm) : [];
		var digitsWrap = codeForm ? $('[data-yf-digits]', codeForm) : null;
		var resendBtn = codeForm ? $('[data-yf-resend]', codeForm) : null;
		var timerEl = codeForm ? $('[data-yf-timer]', codeForm) : null;
		var st = { token: '', ch: '', path: '', body: null, from: null, verifying: false, tick: 0 };

		function say(text, type) {
			if (!msg) { return; }
			msg.textContent = text || '';
			msg.hidden = !text;
			msg.classList.toggle('is-error', type === 'error');
			msg.classList.toggle('is-ok', type === 'ok');
			msg.setAttribute('role', type === 'error' ? 'alert' : 'status');
		}

		function invalid(el, on) {
			if (!el) { return; }
			if (on) { el.setAttribute('aria-invalid', 'true'); } else { el.removeAttribute('aria-invalid'); }
		}

		/* A redirect target never leaves the shop: other origins fall back to this page. */
		function sameSite(to) {
			var u;
			try { u = new URL(String(to || ''), w.location.href); } catch (e) { u = null; }
			if (!u || u.origin !== w.location.origin || !/^https?:$/.test(u.protocol)) { u = new URL(w.location.href); }
			return u.pathname + u.search + u.hash;
		}

		function go(to) {
			say(T.welcome || '', 'ok');
			w.location.assign(sameSite(to || back));
		}

		/* Errors from the server: message, then the field or the next step. */
		function oops(e, form) {
			if (e.data && e.data.redirect && e.code === 'yf_auth_in') { go(e.data.redirect); return; }
			say(e.message || T.failed, 'error');
			if (e.data && e.data.field && form) {
				var f = form.querySelector('[name="' + e.data.field + '"]');
				invalid(f, true);
				focus(f);
			}
		}

		/* Tabs (WhatsApp / Email) */
		var tabs = $$('[data-yf-tab]', root);
		function select(name, moveFocus) {
			tabs.forEach(function (t) {
				var on = t.getAttribute('data-yf-tab') === name;
				t.setAttribute('aria-selected', on ? 'true' : 'false');
				t.tabIndex = on ? 0 : -1;
				if (on && moveFocus) { focus(t); }
			});
			$$('[data-yf-pane]', root).forEach(function (p) {
				p.hidden = p.getAttribute('data-yf-pane') !== name;
			});
			say('');
		}
		tabs.forEach(function (t, i) {
			t.addEventListener('click', function () { select(t.getAttribute('data-yf-tab'), false); });
			t.addEventListener('keydown', function (e) {
				var k = e.key;
				var n = -1;
				var next = isRtl(root) ? 'ArrowLeft' : 'ArrowRight';
				var prev = isRtl(root) ? 'ArrowRight' : 'ArrowLeft';
				if (k === next) { n = (i + 1) % tabs.length; }
				else if (k === prev) { n = (i - 1 + tabs.length) % tabs.length; }
				else if (k === 'Home') { n = 0; }
				else if (k === 'End') { n = tabs.length - 1; }
				if (n > -1) {
					e.preventDefault();
					select(tabs[n].getAttribute('data-yf-tab'), true);
				}
			});
		});

		/* Email views: password, code, register */
		root.addEventListener('click', function (e) {
			var b = e.target.closest('[data-yf-mview-go]');
			if (!b || !root.contains(b)) { return; }
			var pane = b.closest('[data-yf-pane]') || root;
			var name = b.getAttribute('data-yf-mview-go');
			var view = null;
			$$('[data-yf-mview]', pane).forEach(function (v) {
				var on = v.getAttribute('data-yf-mview') === name;
				v.hidden = !on;
				if (on) { view = v; }
			});
			pane.setAttribute('data-yf-mview-current', name);
			say('');
			if (view) { focus($('input:not([type="hidden"]):not([tabindex="-1"])', view)); }
		});

		/* Password eye */
		$$('[data-yf-eye]', root).forEach(function (b) {
			b.addEventListener('click', function () {
				var input = d.getElementById(b.getAttribute('aria-controls'));
				if (!input) { return; }
				var show = input.type === 'password';
				input.type = show ? 'text' : 'password';
				b.setAttribute('aria-pressed', show ? 'true' : 'false');
				b.setAttribute('aria-label', show ? (T.hide || '') : (T.show || ''));
			});
		});

		var cc = $('[data-yf-cc]', root);
		if (cc) { picker(root, cc); }

		/* Clear the invalid mark as people type. */
		root.addEventListener('input', function (e) {
			if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) { invalid(e.target, false); }
		});

		/* Step 1: ask for a code */
		function request(path, body, form, ch) {
			var btn = form ? $('button[type="submit"]', form) : null;
			var done = busy(btn, T.sending);
			say('');
			return api(path, body).then(function (j) {
				done();
				st.token = j.token;
				st.ch = ch;
				st.path = path;
				st.body = body;
				st.from = form;
				showCode(j.to, j.resend);
			}, function (e) {
				done();
				oops(e, form);
			});
		}

		var waForm = $('[data-yf-form="wa-send"]', root);
		if (waForm) {
			waForm.addEventListener('submit', function (e) {
				e.preventDefault();
				var tel = waForm.elements.phone;
				var phone = latin(tel.value).trim();
				if (phone.replace(/\D/g, '').length < 6) {
					invalid(tel, true);
					say(T.phone, 'error');
					focus(tel);
					return;
				}
				request('wa/send', {
					phone: phone,
					country: waForm.elements.country ? waForm.elements.country.value : '',
					website: waForm.elements.website ? waForm.elements.website.value : '',
					redirect: back
				}, waForm, 'wa');
			});
		}

		var mailForm = $('[data-yf-form="mail-send"]', root);
		if (mailForm) {
			mailForm.addEventListener('submit', function (e) {
				e.preventDefault();
				var input = mailForm.elements.email;
				var email = input.value.trim();
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
					invalid(input, true);
					say(T.email, 'error');
					focus(input);
					return;
				}
				request('mail/send', {
					email: email,
					website: mailForm.elements.website ? mailForm.elements.website.value : '',
					redirect: back
				}, mailForm, 'mail');
			});
		}

		/* Step 2: the code */
		function stopTimer() {
			if (st.tick) { w.clearInterval(st.tick); st.tick = 0; }
			if (timerEl) { timerEl.textContent = ''; }
		}

		function startTimer(sec) {
			stopTimer();
			if (!resendBtn) { return; }
			var left = parseInt(sec, 10) || parseInt(C.resend, 10) || 60;
			resendBtn.disabled = true;
			function paint() {
				var m = Math.floor(left / 60);
				var s = left % 60;
				timerEl.textContent = fmt(T.resendIn, m + ':' + (s < 10 ? '0' : '') + s);
			}
			paint();
			st.tick = w.setInterval(function () {
				left--;
				if (left <= 0) {
					stopTimer();
					resendBtn.disabled = false;
					return;
				}
				paint();
			}, 1000);
		}

		function clearDigits() {
			boxes.forEach(function (b) { b.value = ''; b.classList.remove('is-filled'); });
			if (digitsWrap) { digitsWrap.classList.remove('is-wrong'); }
		}

		function showCode(to, resend) {
			if (!codeForm) { return; }
			start.hidden = true;
			if (prof) { prof.hidden = true; }
			codeForm.hidden = false;
			var sent = $('[data-yf-sent-to]', codeForm);
			if (sent) { sent.textContent = to || ''; }
			clearDigits();
			startTimer(resend);
			focus(boxes[0]);
		}

		function backToStart() {
			stopTimer();
			st.token = '';
			clearDigits();
			codeForm.hidden = true;
			if (prof) { prof.hidden = true; }
			start.hidden = false;
			say('');
			var f = st.from && $('input:not([type="hidden"]):not([tabindex="-1"]):not([type="search"])', st.from);
			focus(f);
		}

		function code() {
			return boxes.map(function (b) { return b.value; }).join('');
		}

		function paint(b) { b.classList.toggle('is-filled', b.value !== ''); }

		function fill(v, from) {
			v = v.slice(0, LEN);
			var at = v.length >= LEN ? 0 : from;
			for (var k = 0; k < v.length && at + k < boxes.length; k++) {
				boxes[at + k].value = v.charAt(k);
				paint(boxes[at + k]);
			}
			var next = Math.min(at + v.length, boxes.length - 1);
			focus(boxes[next]);
			check();
		}

		function check() {
			var c = code();
			if (c.length === LEN && /^\d+$/.test(c)) { verify(); }
		}

		boxes.forEach(function (b, i) {
			b.removeAttribute('maxlength'); // Let iOS/Android one-time-code fill land in full.
			b.addEventListener('focus', function () { try { b.select(); } catch (x) {} });
			b.addEventListener('input', function () {
				if (digitsWrap) { digitsWrap.classList.remove('is-wrong'); }
				var v = latin(b.value).replace(/\D/g, '');
				if (v.length > 1) { fill(v, i); return; }
				b.value = v;
				paint(b);
				if (v && i < boxes.length - 1) { focus(boxes[i + 1]); }
				check();
			});
			b.addEventListener('keydown', function (e) {
				if (e.key === 'Backspace' && !b.value && i > 0) {
					e.preventDefault();
					boxes[i - 1].value = '';
					paint(boxes[i - 1]);
					focus(boxes[i - 1]);
				} else if (e.key === 'ArrowLeft' && i > 0) {
					e.preventDefault();
					focus(boxes[i - 1]);
				} else if (e.key === 'ArrowRight' && i < boxes.length - 1) {
					e.preventDefault();
					focus(boxes[i + 1]);
				}
			});
			b.addEventListener('paste', function (e) {
				var t = (e.clipboardData || w.clipboardData);
				var v = latin(t ? t.getData('text') : '').replace(/\D/g, '');
				e.preventDefault();
				if (v) { fill(v, i); }
			});
		});

		function verify() {
			if (st.verifying || !st.token) { return; }
			var c = code();
			if (c.length !== LEN) {
				say(T.digits, 'error');
				focus(boxes[c.length] || boxes[0]);
				return;
			}
			st.verifying = true;
			var done = busy($('button[type="submit"]', codeForm), T.checking);
			say('');
			api(st.ch === 'wa' ? 'wa/verify' : 'mail/verify', { token: st.token, code: c }).then(function (j) {
				st.verifying = false;
				if (j.step === 'done') {
					stopTimer();
					go(j.redirect);
					return; // Keep the button busy while the page changes.
				}
				done();
				if (j.step === 'profile') { showProfile(j); }
			}, function (e) {
				st.verifying = false;
				done();
				say(e.message || T.failed, 'error');
				if (e.code === 'yf_auth_wrong' || e.code === 'yf_auth_code') {
					clearDigits();
					if (digitsWrap) { digitsWrap.classList.add('is-wrong'); }
					focus(boxes[0]);
				} else if (e.code === 'yf_auth_expired_code' || e.code === 'yf_auth_tries') {
					clearDigits();
					stopTimer();
					st.token = '';
					if (resendBtn) { resendBtn.disabled = false; focus(resendBtn); }
				}
			});
		}

		if (codeForm) {
			codeForm.addEventListener('submit', function (e) { e.preventDefault(); verify(); });
			var backBtn = $('[data-yf-back]', codeForm);
			if (backBtn) { backBtn.addEventListener('click', backToStart); }
		}

		if (resendBtn) {
			resendBtn.addEventListener('click', function () {
				if (!st.path) { return; }
				var done = busy(resendBtn, T.sending);
				say('');
				api(st.path, st.body).then(function (j) {
					done();
					st.token = j.token;
					clearDigits();
					say(T.resent, 'ok');
					startTimer(j.resend);
					focus(boxes[0]);
				}, function (e) {
					done();
					say(e.message || T.failed, 'error');
					if (e.data && e.data.retry) { startTimer(e.data.retry); }
				});
			});
		}

		/* Step 3: new customers tell us their name */
		function showProfile(j) {
			if (!prof) { return; }
			stopTimer();
			codeForm.hidden = true;
			prof.hidden = false;
			['email', 'phone', 'terms'].forEach(function (k) {
				var box = $('[data-yf-need="' + k + '"]', prof);
				if (!box) { return; }
				box.hidden = !j[k];
				$$('input', box).forEach(function (inp) {
					if (inp.type === 'hidden') { return; }
					inp.disabled = !j[k];
					if (k !== 'email') { inp.required = !!j[k]; }
				});
			});
			say('');
			focus(prof.elements.name);
		}

		if (prof) {
			prof.addEventListener('submit', function (e) {
				e.preventDefault();
				var el = prof.elements;
				var body = { token: st.token, name: el.name.value.trim() };
				if (el.email && !el.email.disabled) { body.email = el.email.value.trim(); }
				if (el.phone && !el.phone.disabled) {
					body.phone = latin(el.phone.value).trim();
					body.country = el.country ? el.country.value : '';
				}
				if (el.terms && !el.terms.disabled) { body.terms = el.terms.checked; }
				var done = busy($('button[type="submit"]', prof), T.creating);
				say('');
				api('complete', body).then(function (j) {
					go(j.redirect);
				}, function (e) {
					done();
					if (e.code === 'yf_auth_expired_code') {
						backToStart();
						say(e.message, 'error');
						return;
					}
					oops(e, prof);
				});
			});
		}
	}

	/* ── The header account link and the modal ─────────────────── */
	var loaded = false;

	function pagePanel() {
		var modal = d.getElementById('yf-login');
		return $$('[data-yf-auth]').filter(function (p) { return !modal || !modal.contains(p); })[0] || null;
	}

	function openModal(opener) {
		var modal = d.getElementById('yf-login');
		var slot = modal ? $('[data-yf-auth-slot]', modal) : null;
		if (!modal || !slot || !w.YF || typeof w.YF.open !== 'function') { return false; }
		w.YF.open('yf-login', opener);
		if (loaded) { return true; }
		loaded = true;
		fetch(url('panel', 'redirect=' + encodeURIComponent(w.location.href)), {
			credentials: 'same-origin',
			headers: { Accept: 'application/json' }
		}).then(function (r) {
			if (!r.ok) { throw fail(null, r.status); }
			return r.json();
		}).then(function (j) {
			if (!j || !j.html) { throw fail(j); }
			if (j.nonce) { nonce = j.nonce; }
			slot.innerHTML = j.html;
			var p = $('[data-yf-auth]', slot);
			init(p);
			if (p) { focus($('.yf-auth__title', p)); }
		}).then(null, function () {
			loaded = false;
			if (w.YF.close) { w.YF.close('yf-login'); }
			if (opener && opener.href) { w.location.assign(opener.href); }
		});
		return true;
	}

	d.addEventListener('click', function (e) {
		var a = e.target.closest ? e.target.closest('[data-yf-auth-open]') : null;
		if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
		var here = pagePanel();
		if (here) {
			e.preventDefault();
			here.scrollIntoView({ block: 'start' });
			focus($('.yf-auth__title', here) || here);
			return;
		}
		if (openModal(a)) { e.preventDefault(); }
	});

	function boot() { $$('[data-yf-auth]').forEach(init); }
	if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', boot); } else { boot(); }

	w.YFAuth = { init: init, open: openModal };
}());
