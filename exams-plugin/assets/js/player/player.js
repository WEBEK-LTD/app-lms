/* Yalla Exams: the exam player. Talks to yalla-exams/v1/player/*. */
(function () {
	'use strict';
	var C = window.yallaExam;
	if (!C) { return; }
	var t = C.i18n;
	var G = C.cfg || {};
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	var ic = function (n) { return C.icons[n] || ''; };
	var fmt = function (s) { var a = Array.prototype.slice.call(arguments, 1), i = 0; return s.replace(/%(\d\$)?d|%(\d\$)?s/g, function (m, p1, p2) { var k = p1 || p2; return k ? a[parseInt(k, 10) - 1] : a[i++]; }); };
	var esc = function (s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; };
	var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (html != null) { e.innerHTML = html; } return e; };
	var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

	// Rich text from the server is already filtered there (wp_kses); this is a second
	// line of defence: only harmless tags and attributes survive.
	var OK_TAGS = /^(P|BR|B|STRONG|I|EM|U|SUP|SUB|CODE|PRE|SPAN|DIV|UL|OL|LI|BLOCKQUOTE|H2|H3|H4|A|IMG|FIGURE|FIGCAPTION|TABLE|THEAD|TBODY|TR|TH|TD|HR|MARK|S|SMALL)$/;
	/** The text of some HTML, read from an inert template: no tag survives and nothing runs. */
	function plainText(html) {
		var tpl = document.createElement('template');
		tpl.innerHTML = String(html == null ? '' : html);
		return tpl.content.textContent || '';
	}
	function rich(html) {
		var tpl = document.createElement('template');
		tpl.innerHTML = String(html == null ? '' : html);
		(function clean(node) {
			Array.prototype.slice.call(node.children).forEach(function (n) {
				if (!OK_TAGS.test(n.tagName)) { n.replaceWith(document.createTextNode(n.textContent)); return; }
				Array.prototype.slice.call(n.attributes).forEach(function (at) {
					var name = at.name.toLowerCase(), v = at.value.trim();
					var keep = name === 'class' || name === 'alt' || name === 'title' || name === 'dir' || name === 'lang' || name === 'width' || name === 'height' || name.indexOf('data-') === 0 ||
						((name === 'href' || name === 'src') && /^(https?:|\/|#)/i.test(v) && !/^\/\//.test(v));
					if (!keep) { n.removeAttribute(at.name); }
				});
				if (n.tagName === 'A') { n.setAttribute('rel', 'noopener nofollow'); n.setAttribute('target', '_blank'); }
				if (n.tagName === 'IMG' && C.lazy) { n.setAttribute('loading', 'lazy'); }
				clean(n);
			});
		})(tpl.content);
		var d = document.createElement('div');
		d.appendChild(tpl.content);
		return d.innerHTML;
	}

	// Only ever leave for a page on this site.
	function leave(url) {
		var u;
		try { u = new URL(url, location.href); } catch (e) { u = null; }
		if (u && u.origin === location.origin && /^https?:$/.test(u.protocol)) { location.assign(u.href); } else { location.reload(); }
	}

	var start = $('[data-yx-start]'), play = $('[data-yx-play]'), live = $('[data-yx-live]');
	var S = null, X = null, pages = [], page = 0, dirty = {}, savedAt = 0, saveTimer = null, saving = false, endAt = 0, qEndAt = 0, finishing = false, checked = {}, lastViolation = 0, ticker = null;
	var pageEnd = {}, pageGone = {}, moved = false, challenge = '', leaving = false;
	// This tab's seat: with "one open attempt per student", the last tab to open the attempt holds it.
	var SEAT = (function () { var a = new Uint8Array(12), s = ''; (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < a.length; i++) { s += ('0' + a[i].toString(16)).slice(-2); } return s; })();
	var lazy = C.lazy ? ' loading="lazy"' : '';

	/* ------------------------------------------- dates, embed and sounds */

	// Settings › Exams › Start and end dates use › Student's time zone: the same moment in this browser's zone.
	$$('time[data-yl-when="student"]').forEach(function (tm) {
		var d = new Date(tm.getAttribute('datetime'));
		if (isNaN(d.getTime()) || !window.Intl) { return; }
		try {
			tm.textContent = new Intl.DateTimeFormat(document.documentElement.lang || undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, numberingSystem: 'latn', timeZoneName: 'short' }).format(d);
			tm.title = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
		} catch (e) {}
	});

	// [yalla_exam] inside a lesson or page: tell the page our height, and when the exam starts.
	function tellParent(extra) {
		if (!C.embed || window.parent === window) { return; }
		try { window.parent.postMessage(Object.assign({ yl: 'exam', h: Math.ceil(document.documentElement.scrollHeight) }, extra || {}), location.origin); } catch (e) {}
	}
	if (C.embed) {
		tellParent();
		if (window.ResizeObserver) { new ResizeObserver(function () { tellParent(); }).observe(document.body); } else { setInterval(tellParent, 1000); }
	}

	// Settings › Exams › Answer sounds: played when an answer is checked; the student can mute them.
	var SOUND_KEY = 'yalla_exam_mute', snd = {};
	['right', 'wrong'].forEach(function (k) {
		var u = C.sounds && C.sounds[k];
		if (u && /^https?:/i.test(u)) { var a = document.createElement('audio'); a.preload = 'auto'; a.src = u; a.setAttribute('data-yx-snd', k); a.hidden = true; document.body.appendChild(a); snd[k] = a; } // dom-sink-ok: server config (media library or plugin file), not DOM text; http(s) only
	});
	var muteBtn = $('[data-yx-mute]');
	function muted() { return !!stored(SOUND_KEY); }
	function paintMute() {
		if (!muteBtn) { return; }
		var m = muted();
		muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
		muteBtn.setAttribute('aria-label', m ? t.unmute : t.mute);
		muteBtn.title = m ? t.unmute : t.mute;
		muteBtn.innerHTML = ic(m ? 'volume-x' : 'volume-2');
	}
	if (muteBtn) { paintMute(); muteBtn.onclick = function () { store(SOUND_KEY, muted() ? null : 1); paintMute(); }; }
	function playSound(ok) {
		var a = snd[ok ? 'right' : 'wrong'];
		if (!a || muted()) { return; }
		try { a.currentTime = 0; var p = a.play(); if (p && p.catch) { p.catch(function () {}); } } catch (e) {}
	}

	/* ------------------------------------------------------------- network */

	function api(path, data, method) {
		var opts = { method: method || 'POST', credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce } };
		if (data instanceof FormData) { data.append('seat', SEAT); } else if (data) { data = Object.assign({}, data, { seat: SEAT }); }
		if (data instanceof FormData) { opts.body = data; } else if (data && opts.method !== 'GET') { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(data); }
		var url = C.rest + path;
		if (opts.method === 'GET' && data) { url += (url.indexOf('?') < 0 ? '?' : '&') + new URLSearchParams(data).toString(); }
		return fetch(url, opts).then(function (r) {
			return r.json().catch(function () { return {}; }).then(function (j) {
				if (!r.ok) { var e = new Error(j && j.message ? j.message : t.network); e.code = j && j.code; e.data = j && j.data; e.status = r.status; if (e.code === 'moved') { showMoved(); } throw e; }
				return j;
			});
		}, function () { var e = new Error(t.network); e.code = 'network'; throw e; });
	}

	/* --------------------------------------------------------------- start */

	var form = $('[data-yx-start-form]');
	var GUEST_KEY = 'yalla_exam_guest';
	// Resuming a timed attempt: the time left keeps counting down on the start page.
	var leftEl = $('[data-yx-left]');
	if (leftEl) {
		var leftEnd = Date.now() + (parseInt(leftEl.getAttribute('data-yx-left'), 10) || 0) * 1000;
		var leftTick = setInterval(function () {
			var l = (leftEnd - Date.now()) / 1000;
			if (!leftEl.isConnected || l <= 0) { clearInterval(leftTick); }
			leftEl.textContent = clock(l);
		}, 1000);
	}
	function store(k, v) { try { if (v === null) { localStorage.removeItem(k); } else { localStorage.setItem(k, JSON.stringify(v)); } } catch (e) {} }
	function stored(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
	if (form) {
		// Settings › Exams › Show information form once: a guest's details from last time.
		var known = C.remember ? stored(GUEST_KEY) : null, fields = $$('input[name=name],input[name=email],input[name=phone]', form);
		if (known && fields.length && fields.every(function (i) { return !i.required || known[i.name]; })) {
			fields.forEach(function (i) { i.value = known[i.name] || ''; i.closest('label').hidden = true; });
			var who = el('p', 'yx-mut yx-known', esc(fmt(t.asGuest, known.name || known.email || '')) + ' ');
			var ch = el('button', 'yx-link', esc(t.notYou));
			ch.type = 'button';
			ch.onclick = function () { store(GUEST_KEY, null); fields.forEach(function (i) { i.value = ''; i.closest('label').hidden = false; }); who.remove(); };
			who.appendChild(ch);
			form.insertBefore(who, form.firstChild);
		}
		var vbox = $('[data-yx-verify]', form);
		form.addEventListener('submit', function (ev) {
			ev.preventDefault();
			var err = $('.yx-err', form), btn = $('button[type=submit]', form);
			err.hidden = true;
			if (!form.checkValidity()) { var bad = $(':invalid', form); if (bad) { bad.focus(); if (bad.reportValidity) { bad.reportValidity(); } } return; }
			var fd = new FormData(form);
			// Pick categories: at least one topic.
			if ($('.yx-cats-pick', form) && !fd.getAll('cats[]').length) { err.textContent = t.pickTopic; err.hidden = false; var c0 = $('input[name="cats[]"]', form); if (c0) { c0.focus(); } return; }
			var guest = { name: fd.get('name') || '', email: fd.get('email') || '', phone: fd.get('phone') || '' };
			// The exam's own information-form fields: fields[id].
			var fields = {};
			fd.forEach(function (v, k) { var m = /^fields\[([a-z0-9_-]+)\](\[\])?$/.exec(k); if (!m) { return; } if (m[2]) { (fields[m[1]] = fields[m[1]] || []).push(String(v)); } else { fields[m[1]] = String(v); } });
			var fail = function (e) {
				btn.disabled = false;
				err.textContent = e.message;
				err.hidden = false;
				// Payments: a paid exam (or a payment still to come) offers its checkout.
				// Only this site's own checkout (Paywall::checkout_url is always home_url): any other address gets no button.
				var pay = '';
				if (e.data && typeof e.data.checkout === 'string') {
					try { var pu = new URL(e.data.checkout, location.href); if (pu.origin === location.origin && /^https?:$/.test(pu.protocol)) { pay = pu.href; } } catch (x) { pay = ''; }
				}
				if (pay && !$('[data-yx-pay]', form)) {
					var pb = el('a', 'yl-lbtn pri yx-paybtn', ic('credit-card')), pl = document.createElement('span');
					pl.textContent = t.buy;
					pb.appendChild(pl);
					pb.href = pay;
					pb.setAttribute('data-yx-pay', '');
					err.parentNode.insertBefore(pb, err.nextSibling);
				}
				if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
			};
			// Settings › Exams › Verify identity by WhatsApp: a code first, then the exam.
			if (vbox && !C.resume && !challenge) {
				btn.disabled = true;
				api('verify', { exam: C.exam, guest: guest }).then(function (r) {
					challenge = r.challenge;
					btn.disabled = false;
					vbox.hidden = false;
					$('[data-yx-sent]', vbox).textContent = fmt(t.codeSent, '\u2066' + r.sent_to + '\u2069');
					var ci = $('input[name=code]', vbox); ci.required = true; ci.focus();
				}).catch(fail);
				return;
			}
			if (C.full) { goFull(); }
			btn.disabled = true;
			// Settings › Login › reCAPTCHA / Turnstile (guests and exams with an information form).
			var cap = window.YallaCaptcha && window.YallaCaptcha.on && !C.resume ? window.YallaCaptcha.fields('exam') : Promise.resolve({});
			var p = C.resume ? api('state', { token: C.resume, claim: 1 }, 'GET') : cap.then(function (h) {
				var cats = fd.getAll('cats[]').map(function (v) { return parseInt(v, 10) || 0; }).filter(function (c) { return c > 0 || c === -1; });
				return api('start', Object.assign({
					exam: C.exam,
					password: fd.get('password') || '',
					guest: guest,
					fields: fields,
					challenge: challenge,
					code: fd.get('code') || '',
					cats: cats,
					selective: cats.length ? 1 : 0,
					training: C.training ? 1 : 0,
					training_ids: C.training ? (stored('yx_training_' + C.exam) || []) : [],
					chain: C.chain || 0,
					url_params: C.params || {}
				}, h || {})).then(function (st) {
					// The check gives a pass for the next start on this page (st.human).
					if (window.YallaCaptcha && window.YallaCaptcha.took) { window.YallaCaptcha.took(st || {}); }
					return st;
				}, function (e) {
					if (window.YallaCaptcha) {
						if (window.YallaCaptcha.took) { window.YallaCaptcha.took({ code: e.code }); }
						// A widget token works once: clear it so the next press asks again.
						if (window.YallaCaptcha.reset) { window.YallaCaptcha.reset(); }
					}
					throw e;
				});
			});
			p.then(function (st) {
				if (C.remember && (guest.name || guest.email)) { store(GUEST_KEY, guest); }
				boot(st);
			}).catch(function (e) {
				if (e.code === 'verify' && vbox) {
					var ci = $('input[name=code]', vbox);
					if (ci) { ci.value = ''; }
					// An expired or used-up code: the next press sends a new one.
					if (e.data && ['expired', 'used', 'too_many_attempts', 'locked'].indexOf(e.data.reason) > -1) { challenge = ''; vbox.hidden = true; if (ci) { ci.required = false; } }
				}
				fail(e);
			});
		});
		// Limitations › Show the password: an eye button.
		var reveal = $('[data-yx-reveal]', form);
		if (reveal) {
			reveal.onclick = function () {
				var pi = $('input[name=password]', form), show = pi.type === 'password';
				pi.type = show ? 'text' : 'password';
				reveal.setAttribute('aria-pressed', show ? 'true' : 'false');
				reveal.classList.toggle('on', show);
			};
		}
		if (C.auto) { var ag = form.querySelector('[name=agree]'); if (ag) { ag.checked = true; } form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
	}

	function goFull() {
		var d = document.documentElement;
		if (!document.fullscreenElement && d.requestFullscreen) {
			try { d.requestFullscreen().catch(function () {}); } catch (e) {}
		}
	}

	/* ---------------------------------------------------------------- boot */

	// A closed exam: the countdown to its opening (or the next attempt), then the page opens it.
	$$('[data-yx-countdown]').forEach(function (cd) {
		var at = (parseInt(cd.getAttribute('data-yx-countdown'), 10) || 0) * 1000, b = $('b', cd);
		if (cd.getAttribute('data-type') === 'enddate') {
			try { b.textContent = new Date(at).toLocaleString(document.documentElement.lang || undefined, { dateStyle: 'medium', timeStyle: 'short', numberingSystem: 'latn' }); } catch (e) { b.textContent = new Date(at).toLocaleString(); }
			return;
		}
		var draw = function () {
			var l = Math.max(0, (at - Date.now()) / 1000), d = Math.floor(l / 86400);
			b.textContent = (d ? fmt(t.daysLeft, d) + ' ' : '') + clock(l % 86400);
			if (l <= 0) { clearInterval(iv); setTimeout(function () { location.reload(); }, 1500); }
		};
		var iv = setInterval(draw, 1000);
		draw();
	});
	// Limitations: the exam's redirect for this taker, after its delay.
	var gateGo = $('[data-yx-gate][data-yx-redirect]');
	if (gateGo) {
		var gUrl = gateGo.getAttribute('data-yx-redirect'), gLeft = parseInt(gateGo.getAttribute('data-yx-delay'), 10) || 0, gNote = $('[data-yx-redirect-note]', gateGo);
		var gTick = function () {
			if (gNote) { gNote.textContent = fmt(t.redirectIn, gLeft); }
			if (gLeft <= 0) { clearInterval(gIv); var u = null; try { u = new URL(gUrl, location.href); } catch (e) { u = null; } if (u && /^https?:$/.test(u.protocol)) { (window.top || window).location.assign(u.href); } return; }
			gLeft--;
		};
		var gIv = setInterval(gTick, 1000);
		gTick();
	}

	function boot(st) {
		if (st.status !== 'in_progress') { leave(st.result); return; }
		S = st; X = st.exam; C.resume = st.token;
		if (!X.full_screen && document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
		// Pages.
		pages = [];
		var per = X.per_page, qs = S.questions;
		X.cfg = X.cfg || G;
		G = X.cfg;
		if (G.chat) { per = 1; X.per_page = 1; }
		// Settings › Questions per page › Custom: "3,5,4" (the last count repeats).
		if (!G.chat && G.pages && G.pages.length) {
			for (var ci = 0, k = 0; ci < qs.length; k++) { var n = G.pages[Math.min(k, G.pages.length - 1)] || 1; pages.push(qs.slice(ci, ci + n)); ci += n; }
		} else if (per === 0) { pages.push(qs); } else { for (var i = 0; i < qs.length; i += per) { pages.push(qs.slice(i, i + per)); } }
		page = 0;
		// Resume on the first unanswered page.
		if (X.allow_back) {
			for (var p = 0; p < pages.length; p++) { if (pages[p].some(function (q) { return q.type !== 'info' && !answered(q); })) { page = p; break; } }
		}
		start.hidden = true;
		play.hidden = false;
		live.hidden = false;
		document.body.classList.add('yx-playing');
		$('[data-yx-progress]').hidden = false;
		var back = $('[data-yx-back]'); if (back) { back.hidden = true; }
		var fin = $('[data-yx-finish]');
		fin.onclick = function () { confirmFinish(true); };
		if (!X.finish_early) { fin.hidden = true; }
		var pz = $('[data-yx-pause]');
		if (pz) { pz.onclick = pause; }
		extrasOnBoot();
		// Timer.
		if (S.left !== null && S.left !== undefined) { endAt = Date.now() + S.left * 1000; }
		layout();
		render();
		tellParent({ started: 1 });
		// The first question takes the focus (and with it the frame), once the page has moved to the exam.
		if (C.scroll) { setTimeout(function () { var fq = $('.yx-q', card); if (fq) { fq.setAttribute('tabindex', '-1'); fq.focus({ preventScroll: true }); } }, 150); }
		ticker = setInterval(tick, 500);
		tick();
		guards();
		noCopy();
		window.addEventListener('beforeunload', function (e) {
			flush(true);
			// Settings › Confirm before leaving the page.
			if (G.leave && !finishing && !leaving) { e.preventDefault(); e.returnValue = t.leave; return t.leave; }
		});
		setInterval(function () { if (Object.keys(dirty).length) { save(); } }, 15000);
	}

	var card, side, warn, navSaved;

	function layout() {
		play.innerHTML = '';
		warn = el('div', 'yx-warn');
		warn.hidden = true;
		play.appendChild(warn);
		var grid = el('div', 'yx-grid' + (X.nav_map ? '' : ' nomap') + ' yx-nav-' + (G.nav_pos || 'right') + ' yx-nav-' + (G.nav_place || 'inside') + (G.nav_scroll ? ' yx-nav-scroll' : '') + (G.nav_square ? ' yx-nav-square' : ''));
		card = el('section', 'yx-card');
		card.setAttribute('aria-live', 'off');
		side = el('aside', 'yx-side');
		side.setAttribute('aria-label', t.questions);
		grid.appendChild(card);
		grid.appendChild(side);
		play.appendChild(grid);
		if (S.violations && X.max_violations) { showWarn(S.violations); }
	}

	/* -------------------------------------------------------------- render */

	function numbered() { return S.questions.filter(function (q) { return q.type !== 'info'; }); }

	function render() {
		card.innerHTML = '';
		// Chat-style exam: the questions so far as a conversation above the current one.
		if (G.chat) { card.appendChild(chatLog()); }
		var list = el('div', 'yx-qs' + (G.animation && G.animation !== 'none' ? ' yx-anim-' + G.animation : ''));
		pages[page].forEach(function (q) { list.appendChild(question(q)); });
		card.appendChild(list);
		// Settings › Live progress bar above the question.
		if (G.live_bar && G.live_bar !== 'default') {
			var lb = el('div', 'yx-livebar');
			lb.setAttribute('aria-hidden', 'true');
			lb.appendChild(el('i', 'yx-lbfill'));
			card.insertBefore(lb, card.firstChild);
		}
		// Footer navigation.
		var nav = el('footer', 'yx-nav');
		var AR = { 'default': ['arrow-left', 'arrow-right'], long_arrow: ['long-arrow-left', 'long-arrow-right'], arrow_circle_o: ['arrow-circle-left', 'arrow-circle-right'], arrow_circle: ['double-arrow-left', 'double-arrow-right'] }[G.arrow_type || 'default'] || ['arrow-left', 'arrow-right'];
		var prev = el('button', 'yl-lbtn lg' + (G.arrows ? ' yl-sq yx-arrow' : ''), '<span class="yl-dir">' + ic(AR[0]) + '</span>' + (G.arrows ? '' : esc(t.prev)));
		if (G.arrows) { prev.setAttribute('aria-label', t.prev); }
		prev.type = 'button';
		prev.disabled = page === 0;
		prev.hidden = !X.allow_back;
		prev.onclick = function () { go(page - 1); };
		navSaved = el('span', 'yx-saved');
		var clear = el('button', 'yl-lbtn ghost lg', esc(t.clear));
		clear.type = 'button';
		clear.hidden = !X.clear;
		clear.onclick = function () {
			pages[page].forEach(function (q) { if (q.type !== 'info' && !checked[q.id]) { setV(q, null); } });
			render();
		};
		var last = page === pages.length - 1;
		var next = el('button', 'yl-lbtn pri lg' + (G.arrows && !last ? ' yl-sq yx-arrow' : ''), last ? esc(t.finish) : (G.arrows ? '' : esc(t.next) + ' ') + '<span class="yl-dir">' + ic(AR[1]) + '</span>');
		next.type = 'button';
		if (G.arrows && !last) { next.setAttribute('aria-label', t.next); }
		next.setAttribute('data-yx-next', '');
		next.onclick = function () { forward(last); };
		// Settings › Next button off: answering moves on (the last page keeps its Finish button).
		if (!G.next_btn && !last) { next.hidden = true; }
		nav.appendChild(prev);
		nav.appendChild(navSaved);
		nav.appendChild(el('span', 'yx-grow'));
		nav.appendChild(clear);
		nav.appendChild(next);
		card.appendChild(nav);
		// Per-question timer: each page gets its questions' time once; coming back doesn't restart it.
		qEndAt = 0;
		if (X.time_mode === 'question' && X.question_time) {
			var n = pages[page].filter(function (q) { return q.type !== 'info'; }).length;
			if (n && !pageGone[page]) {
				if (!pageEnd[page]) { pageEnd[page] = Date.now() + X.question_time * n * 1000; }
				qEndAt = pageEnd[page];
			}
			if (pageGone[page]) { lockPage(); }
		}
		sideRender();
		savedLabel();
		var h = $('.yx-qs h2', card) || $('h2', card);
		if (!G.no_focus && h && document.activeElement && document.activeElement !== document.body) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
		counter();
		autoplay();
		if (C.embed) { tellParent({ started: C.scroll ? 1 : 0 }); } else if (G.chat && page) { list.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else { window.scrollTo({ top: 0, behavior: 'smooth' }); }
	}

	function go(p) {
		if (p < 0 || p >= pages.length || (p < page && !X.allow_back)) { return; }
		if (Object.keys(dirty).length) { save(); }
		page = p;
		render();
	}

	function question(q) {
		var box = el('article', 'yx-q yx-t-' + q.type);
		box.dataset.q = q.id;
		var total = numbered().length;
		if (q.type !== 'info') {
			var meta = [fmt('%s', t.of + ' ' + total)];
			if (X.show_type) { meta.push(q.label); }
			if (X.show_points && q.points) { meta.push((+q.points) + ' ' + (+q.points === 1 ? t.point : t.points)); }
			if (G.max_points && q.points && !X.show_points) { meta.push(fmt(t.maxPoints, +q.points)); }
			var hd = el('div', 'yx-qhd', '<span><b>' + esc(t.question + ' ' + q.num) + '</b> ' + esc(meta.join(' · ')) + (q.required ? ' <i class="yx-req">' + esc(t.required) + '</i>' : '') + '</span>');
			if (X.mark_review) {
				var fl = el('button', 'yx-flag' + (q.flag ? ' on' : ''), ic(q.flag ? 'bookmark-fill' : 'bookmark') + '<span>' + esc(q.flag ? t.reviewed : t.review) + '</span>');
				fl.type = 'button';
				fl.setAttribute('aria-pressed', q.flag ? 'true' : 'false');
				fl.onclick = function () {
					q.flag = !q.flag;
					mark(q, { flag: q.flag });
					fl.classList.toggle('on', q.flag);
					fl.firstChild.outerHTML = ic(q.flag ? 'bookmark-fill' : 'bookmark');
					fl.setAttribute('aria-pressed', q.flag ? 'true' : 'false');
					fl.lastChild.textContent = q.flag ? t.reviewed : t.review;
					sideRender();
				};
				hd.appendChild(fl);
			}
			if (C.reasons && Object.keys(C.reasons).length) { hd.appendChild(reportBtn(q, box)); }
			if (G.tts && window.speechSynthesis) { hd.appendChild(speakBtn(q)); }
			box.appendChild(hd);
		} else {
			box.appendChild(el('div', 'yx-qhd', '<span><b>' + esc(t.info) + '</b></span>'));
		}
		// Settings › Show the question's category (and its description) and tags.
		if ((G.category && q.cat) || (G.tags && q.tags && q.tags.length)) {
			var cm = el('div', 'yx-qcat');
			if (G.category && q.cat) { var cs = el('span', 'yx-chip', ic('folder')); cs.appendChild(document.createTextNode(q.cat)); cm.appendChild(cs); }
			if (G.tags && q.tags) { q.tags.forEach(function (tg) { var ts = el('span', 'yx-chip', ic('tag')); ts.appendChild(document.createTextNode(tg)); cm.appendChild(ts); }); }
			box.appendChild(cm);
			if (G.category && G.cat_desc && q.cat_d) { var cd = el('p', 'yx-sub'); cd.textContent = q.cat_d; box.appendChild(cd); }
		}
		var blanks = q.type === 'fill_blanks' || q.type === 'fill_dropdown';
		var title = el(blanks ? 'div' : 'h2', 'yx-qt' + (blanks ? ' yx-blanks' : ''), numLabel(q) + rich(q.content));
		if (!blanks && plainText(q.content).length > 160) { title.classList.add('long'); }
		// Builder › Hide the question text: kept for screen readers only.
		if (q.hide && !blanks) { title.classList.add('yx-sr'); }
		box.appendChild(title);
		// Builder › Background image: a picture band above the question's answers.
		if (q.bg) {
			var bgb = el('div', 'yx-qbg');
			bgb.setAttribute('role', 'presentation');
			bgb.style.backgroundImage = 'url(' + JSON.stringify(String(q.bg)) + ')';
			box.insertBefore(bgb, box.firstChild);
		}
		if (q.image) { box.appendChild(el('figure', 'yx-qimg', '<img src="' + esc(q.image) + '" alt=""' + lazy + '>')); }
		if (G.zoom) { zoomable(box); }
		// Settings › Hint: an icon, a text link, a button, or always shown.
		if (X.show_hints && q.hint && G.hint !== 'hide') {
			var hlabel = G.hint === 'text' && G.hint_text ? G.hint_text : (G.hint === 'button' && G.hint_button ? G.hint_button : t.hint);
			var hb = el('button', 'yx-hintbtn yx-hint-' + (G.hint || 'default'), (G.hint === 'text' ? '' : ic('lightbulb')) + '<span>' + esc(hlabel) + '</span>');
			hb.type = 'button';
			hb.setAttribute('aria-expanded', 'false');
			var hint = el('div', 'yx-hint', esc(q.hint));
			hint.hidden = true;
			hb.onclick = function () { hint.hidden = !hint.hidden; hb.setAttribute('aria-expanded', hint.hidden ? 'false' : 'true'); if (!hint.hidden) { track('hint', q.id); } };
			box.appendChild(hb);
			box.appendChild(hint);
		}
		if (q.type === 'multiple') { box.appendChild(el('p', 'yx-sub', esc(q.min && q.max ? fmt(t.multiRange, q.min, q.max) : (q.min ? fmt(t.multiMin, q.min) : (q.max ? fmt(t.multiMax, q.max) : t.multi))))); }
		var body = R[q.type] ? R[q.type](q, title) : null;
		if (body) { box.appendChild(body); }
		// Builder › Note under the question.
		if (q.qnote) { box.appendChild(el('div', 'yx-qnote', ic('info') + '<div>' + rich(q.qnote) + '</div>')); }
		if (q.note && q.type !== 'info') {
			var n = el('textarea', 'yx-input yx-note');
			n.placeholder = t.note;
			n.rows = 2;
			n.value = q.note_v || '';
			n.oninput = function () { q.note_v = n.value; mark(q, { note: n.value }); };
			box.appendChild(n);
		}
		if (X.instant && q.points && ['essay', 'file_upload', 'rating', 'info'].indexOf(q.type) < 0) {
			var fb = el('div', 'yx-fb');
			var cb = el('button', 'yl-lbtn', esc(t.check));
			cb.type = 'button';
			cb.onclick = function () {
				if (!answered(q)) { return; }
				cb.disabled = true;
				var ans = {}; ans[q.id] = { v: q.v };
				api('check', { token: S.token, question: q.id, answers: ans }).then(function (r) {
					delete dirty[q.id];
					checked[q.id] = r;
					showCheck(box, fb, r, q);
					if (!r.pending) { playSound(!!r.correct); }
					if (G.stop_on_wrong && !r.pending && !r.correct) { stopWrong(); return; }
					autoNext(fb);
				}).catch(function (e) { cb.disabled = false; toast(e.message); });
			};
			fb.appendChild(cb);
			box.appendChild(fb);
			if (checked[q.id]) { showCheck(box, fb, checked[q.id], q); }
		}
		return box;
	}

	// Correct answer display time: after this many seconds the next question opens (one question per page).
	var nextTimer = null;
	function autoNext(fb) {
		clearInterval(nextTimer);
		var secs = +X.feedback_time || 0;
		if (!secs || X.per_page !== 1 || page >= pages.length - 1) { return; }
		var at = page, left = secs, note = el('p', 'yx-nextin');
		note.setAttribute('role', 'status');
		note.textContent = fmt(t.nextIn, left);
		// Settings › Waiting time: the countdown to the next question is shown.
		if (G.waiting) { fb.appendChild(note); }
		nextTimer = setInterval(function () {
			left--;
			if (page !== at || finishing) { clearInterval(nextTimer); return; }
			if (left <= 0) { clearInterval(nextTimer); go(at + 1); return; }
			note.textContent = fmt(t.nextIn, left);
		}, 1000);
	}

	// "Report this question": a reason and a few words, sent to the instructor.
	var reported = {};
	function reportBtn(q, box) {
		var b = el('button', 'yx-report', ic('flag') + '<span></span>');
		b.type = 'button';
		$('span', b).textContent = reported[q.id] ? t.reported : t.report;
		b.title = t.report;
		b.setAttribute('aria-label', t.report);
		b.disabled = !!reported[q.id];
		b.onclick = function () {
			if ($('.yx-repbox', box)) { return; }
			var f = el('form', 'yx-repbox');
			var lab = el('b'); lab.textContent = t.reportTitle; f.appendChild(lab);
			var sel = el('select'); sel.name = 'reason'; sel.setAttribute('aria-label', t.reportTitle);
			Object.keys(C.reasons || {}).forEach(function (k) { sel.appendChild(new Option(C.reasons[k], k)); });
			f.appendChild(sel);
			var ta = el('textarea'); ta.rows = 3; ta.maxLength = 2000; ta.setAttribute('dir', 'auto'); ta.placeholder = t.reportText; ta.setAttribute('aria-label', t.reportText);
			f.appendChild(ta);
			var row = el('div'), send = el('button', 'yl-lbtn pri'), no = el('button', 'yl-lbtn');
			send.type = 'submit'; send.textContent = t.reportSend; no.type = 'button'; no.textContent = t.cancel;
			no.onclick = function () { box.removeChild(f); };
			row.appendChild(send); row.appendChild(no); f.appendChild(row);
			f.onsubmit = function (ev) {
				ev.preventDefault();
				send.disabled = true;
				api('report', { token: S.token, question: q.id, reason: sel.value, text: ta.value }).then(function (r) {
					reported[q.id] = true; box.removeChild(f); b.disabled = true; $('span', b).textContent = t.reported; b.title = t.reported; b.setAttribute('aria-label', t.reported); toast(r.message);
				}).catch(function (e) { send.disabled = false; toast(e.message); });
			};
			box.appendChild(f);
			sel.focus();
		};
		return b;
	}

	function showCheck(box, fb, r, q) {
		box.classList.add('locked');
		$$('input,select,textarea,button.yx-opt,button.yx-star,.yx-ord button', box).forEach(function (x) { if (!x.classList.contains('yx-note')) { x.disabled = true; } });
		// Settings › Right/wrong icons on the picked answer.
		if (q && !r.pending && G.rw_icon && G.rw_icon !== 'none') {
			var picked = Array.isArray(q.v) ? q.v.map(String) : [String(q.v)];
			$$('.yx-opt', box).forEach(function (b) {
				if (picked.indexOf(b.getAttribute('data-aid')) < 0) { return; }
				b.classList.add(r.correct ? 'is-ok' : 'is-bad');
				var set = { 'default': ['check', 'x'], circle: ['circle-check', 'circle-x'], thumb: ['thumb-up', 'thumb-down'] }[G.rw_icon] || ['check', 'x'];
				var m = el('span', 'yx-rw', ic(r.correct ? set[0] : set[1]));
				m.setAttribute('aria-hidden', 'true');
				b.appendChild(m);
			});
		}
		var msg = G.rw === false ? '' : r.message;
		var answer = G.only_wrong ? '' : r.answer;
		var parts = '<div><b>' + esc(r.correct ? t.correct : t.wrong) + '</b>' + (msg ? '<p>' + esc(msg) + '</p>' : '') +
			(!r.correct && answer ? '<p>' + esc(t.correctIs) + ' <b>' + esc(answer) + '</b></p>' : '') +
			(r.explanation ? '<div class="yx-fbex">' + rich(r.explanation) + '</div>' : '') + '</div>';
		fb.innerHTML = '<div class="yx-fbbox ' + (r.pending ? '' : (r.correct ? 'ok' : 'b')) + '" role="status">' + ic(r.correct ? 'circle-check' : 'x') + parts + '</div>'; // dom-sink-ok: server result, every text through esc() or rich()
		// Settings › Show the messages before the buttons.
		if (G.msg_first) { var bx = $('.yx-fbbox', fb), nav = $('.yx-nav', card); if (bx && nav) { nav.parentNode.insertBefore(fb, nav); } }
	}

	/* ------------------------------------------------------ answer helpers */

	function answered(q) {
		var v = q.v;
		if (q.type === 'info') { return true; }
		if (v === null || v === undefined) { return false; }
		if (Array.isArray(v)) { return v.length > 0; }
		if (typeof v === 'object') { return Object.keys(v).some(function (k) { return String(v[k]).length > 0; }); }
		if (q.type === 'file_upload' || q.type === 'rating') { return +v > 0; }
		return String(v).trim() !== '';
	}

	function mark(q, part) {
		dirty[q.id] = Object.assign(dirty[q.id] || {}, part);
		// An answer clears the "left empty" message under the question.
		var qb = card && $('[data-q="' + q.id + '"]', card);
		if (qb && 'v' in part) { qErr(qb, ''); }
		clearTimeout(saveTimer);
		saveTimer = setTimeout(save, 900);
	}

	function setV(q, v) {
		q.v = v;
		mark(q, { v: v });
		sideRender();
	}

	function save() {
		if (saving || !S || finishing) { return Promise.resolve(); }
		var sending = dirty;
		if (!Object.keys(sending).length) { return Promise.resolve(); }
		dirty = {};
		saving = true;
		savedLabel(t.saving);
		return api('save', { token: S.token, answers: sending }).then(function (r) {
			saving = false;
			savedAt = Date.now();
			if (r.left !== null && r.left !== undefined) { endAt = Date.now() + r.left * 1000; }
			savedLabel();
		}).catch(function (e) {
			saving = false;
			// Keep unsent changes; newer edits win.
			Object.keys(sending).forEach(function (k) { dirty[k] = Object.assign({}, sending[k], dirty[k] || {}); });
			if (e.status === 409 || e.status === 404) { reloadState(); return; }
			savedLabel(t.offline, true);
		});
	}

	function flush(beacon) {
		if (!S || finishing || !Object.keys(dirty).length) { return; }
		if (beacon && navigator.sendBeacon) {
			var b = new Blob([JSON.stringify({ token: S.token, answers: dirty, seat: SEAT })], { type: 'application/json' });
			navigator.sendBeacon(C.rest + 'save?_wpnonce=' + encodeURIComponent(C.nonce), b);
		}
	}

	function reloadState() {
		api('state', { token: S.token }, 'GET').then(function (st) { if (st.status !== 'in_progress') { leave(st.result); } }).catch(function () {});
	}

	function savedLabel(text, bad) {
		if (!navSaved) { return; }
		navSaved.classList.toggle('bad', !!bad);
		if (text) { navSaved.textContent = text; return; }
		if (!savedAt) { navSaved.textContent = ''; return; }
		var s = Math.round((Date.now() - savedAt) / 1000);
		navSaved.textContent = s < 5 ? t.savedNow : t.saved + ' ' + (s < 60 ? rtf(-s, 'second') : rtf(-Math.round(s / 60), 'minute'));
	}

	var RTF = null;
	function rtf(n, unit) {
		try {
			RTF = RTF || new Intl.RelativeTimeFormat((document.documentElement.lang || 'en') + '-u-nu-latn', { numeric: 'auto' });
			return RTF.format(n, unit || 'second');
		} catch (e) { return ''; }
	}

	/* ------------------------------------------------------------- renderers */

	function choiceRows(q, multi) {
		var wrap = el('div', 'yx-opts yx-l-' + (q.layout || 'list'));
		var sel = multi ? (Array.isArray(q.v) ? q.v.slice() : []) : q.v;
		var imgs = q.layout === 'images';
		var tiles = imgs ? el('div', 'yx-tiles') : null;
		q.answers.forEach(function (a, i) {
			var on = multi ? sel.indexOf(a.id) > -1 : sel === a.id;
			var b = el('button', 'yx-opt' + (on ? ' on' : ''), '<span class="yx-let">' + (multi && on ? ic('check') : esc(letter(i))) + '</span><span class="yx-otx">' + rich(a.text) + '</span>' + (!imgs && a.image ? '<img src="' + esc(a.image) + '" alt=""' + lazy + '>' : ''));
			b.setAttribute('data-aid', a.id);
			b.type = 'button';
			b.setAttribute('role', multi ? 'checkbox' : 'radio');
			b.setAttribute('aria-checked', on ? 'true' : 'false');
			b.onclick = function () { pick(a.id); };
			wrap.appendChild(b);
			if (imgs && a.image) {
				var tile = el('button', 'yx-tile' + (on ? ' on' : ''), '<img src="' + esc(a.image) + '" alt=""' + lazy + '><span class="yx-let">' + LETTERS[i] + '</span>');
				// Styles › Image captions: the answer's text on or beside its picture.
				if (/\byx-cap-/.test(document.body.className) && plainText(a.text).trim()) { var cap = el('span', 'yx-cap'); cap.textContent = plainText(a.text); tile.appendChild(cap); }
				tile.type = 'button';
				tile.tabIndex = -1;
				tile.setAttribute('aria-hidden', 'true');
				tile.onclick = function () { pick(a.id); };
				tiles.appendChild(tile);
			}
		});
		function pick(id) {
			if (multi) {
				var k = sel.indexOf(id);
				if (k > -1) { sel.splice(k, 1); } else { if (q.max && sel.length >= q.max) { sel.shift(); } sel.push(id); }
				setV(q, sel.slice());
			} else {
				setV(q, id);
			}
			sel = multi ? sel : id;
			var on = function (aid) { return multi ? sel.indexOf(aid) > -1 : sel === aid; };
			$$('.yx-opt', wrap).forEach(function (b, i) {
				var o = on(q.answers[i].id);
				b.classList.toggle('on', o);
				b.setAttribute('aria-checked', o ? 'true' : 'false');
				if (multi) { b.firstChild.innerHTML = o ? ic('check') : esc(letter(i)); }
			});
			if (tiles) { $$('.yx-tile', tiles).forEach(function (b, i) { b.classList.toggle('on', on(q.answers.filter(function (a) { return a.image; })[i].id)); }); }
			if (!multi) { picked(q); }
		}
		if (tiles && tiles.children.length) { var f = document.createDocumentFragment(); f.appendChild(tiles); f.appendChild(wrap); var d = el('div'); d.appendChild(f); return d; }
		return wrap;
	}

	function textBox(q, multiline) {
		var d = el('div', 'yx-text');
		var i = el(multiline ? 'textarea' : 'input', 'yx-input');
		if (multiline) { i.rows = q.type === 'essay' ? 10 : 5; } else { i.type = 'text'; }
		i.placeholder = q.ph || t.type;
		i.value = q.v || '';
		i.setAttribute('dir', 'auto');
		var cnt = el('div', 'yx-count');
		var words = q.length_unit === 'words';
		if (q.max_length && !words) { i.maxLength = q.max_length; }
		function count() {
			var v = i.value, n = words ? (v.trim() ? v.trim().split(/\s+/).length : 0) : v.length;
			if (q.max_length) { cnt.textContent = fmt(words ? t.words : t.chars, n, q.max_length); cnt.classList.toggle('bad', n > q.max_length); } else if (q.counter && !words) { cnt.textContent = fmt(t.charCount, n); } else if (q.counter || q.min_words || multiline) { cnt.textContent = fmt(t.wordsMin, v.trim() ? v.trim().split(/\s+/).length : 0); }
		}
		i.oninput = function () { q.v = i.value; mark(q, { v: i.value }); count(); sideRenderSoon(); };
		count();
		d.appendChild(i);
		d.appendChild(cnt);
		return d;
	}

	var sideT = null;
	function sideRenderSoon() { clearTimeout(sideT); sideT = setTimeout(sideRender, 300); }

	function inlineBlanks(q, title, makeField) {
		$$('[data-blank]', title).forEach(function (span) {
			var k = span.getAttribute('data-blank');
			var f = makeField(k, span.getAttribute('data-ph') || '');
			f.classList.add('yx-bf');
			var cur = q.v && typeof q.v === 'object' && !Array.isArray(q.v) ? q.v[k] : '';
			f.value = cur || '';
			var on = function () {
				var v = Object.assign({}, q.v && typeof q.v === 'object' && !Array.isArray(q.v) ? q.v : {});
				v[k] = f.value;
				q.v = v;
				mark(q, { v: v });
				sideRenderSoon();
			};
			f.addEventListener(f.tagName === 'SELECT' ? 'change' : 'input', on);
			f.setAttribute('aria-label', k.replace('_', ' '));
			span.replaceWith(f);
		});
		return null;
	}

	var R = {
		single: function (q) { return choiceRows(q, false); },
		multiple: function (q) { return choiceRows(q, true); },
		true_false: function (q) {
			return choiceRows(Object.assign(q, { answers: [{ id: 'true', text: esc(t['true']) }, { id: 'false', text: esc(t['false']) }], layout: 'grid' }), false);
		},
		dropdown: function (q) {
			var s = el('select', 'yx-input yx-select');
			s.appendChild(new Option(t.pick, ''));
			q.answers.forEach(function (a) { var o = new Option(plainText(a.text), a.id); s.appendChild(o); });
			s.value = q.v || '';
			s.onchange = function () { setV(q, s.value || null); };
			return s;
		},
		short_text: function (q) { return textBox(q, false); },
		long_text: function (q) { return textBox(q, true); },
		essay: function (q) { return textBox(q, true); },
		number: function (q) {
			var i = el('input', 'yx-input yx-num');
			i.type = 'number';
			i.step = 'any';
			i.inputMode = 'decimal';
			if (q.min !== '' && q.min !== null) { i.min = q.min; }
			if (q.max !== '' && q.max !== null) { i.max = q.max; }
			i.value = q.v == null ? '' : q.v;
			i.placeholder = q.ph || t.type;
			// Builder › Message when left empty: also when the box holds something that isn't a number.
			i.oninput = function () { q.v = i.value; mark(q, { v: i.value }); sideRenderSoon(); qErr(i, i.validity && i.validity.badInput ? (q.empty || t.notNumber) : ''); };
			return i;
		},
		date: function (q) {
			var i = el('input', 'yx-input yx-num');
			i.type = 'date';
			if (q.ph) { i.setAttribute('aria-description', q.ph); i.title = q.ph; }
			i.value = q.v || '';
			i.onchange = function () { setV(q, i.value || null); };
			return i;
		},
		fill_blanks: function (q, title) {
			return inlineBlanks(q, title, function (k, ph) { var i = el('input', 'yx-input'); i.type = 'text'; i.placeholder = ph; i.setAttribute('dir', 'auto'); return i; });
		},
		fill_dropdown: function (q, title) {
			return inlineBlanks(q, title, function (k) {
				var s = el('select', 'yx-input');
				s.appendChild(new Option(t.pick, ''));
				(q.options[k] || []).forEach(function (o) { s.appendChild(new Option(o, o)); });
				return s;
			});
		},
		matching: function (q) {
			var d = el('div', 'yx-match');
			var v = q.v && typeof q.v === 'object' && !Array.isArray(q.v) ? Object.assign({}, q.v) : {};
			q.left.forEach(function (l, i) {
				var row = el('div', 'yx-mrow', '<div class="yx-ml"><span class="yx-let">' + (i + 1) + '</span>' + (l.image ? '<img src="' + esc(l.image) + '" alt=""' + lazy + '>' : '') + '<span>' + rich(l.text) + '</span></div><span class="yx-marrow yl-dir">' + ic('arrow-right') + '</span>');
				var s = el('select', 'yx-input');
				s.appendChild(new Option(t.pick, ''));
				q.right.forEach(function (r) { s.appendChild(new Option(r.text, r.id)); });
				s.value = v[l.id] || '';
				s.setAttribute('aria-label', plainText(l.text));
				s.onchange = function () {
					v = Object.assign({}, q.v || {});
					if (s.value) { v[l.id] = s.value; } else { delete v[l.id]; }
					setV(q, Object.keys(v).length ? v : null);
					row.classList.toggle('on', !!s.value);
				};
				row.classList.toggle('on', !!s.value);
				row.appendChild(s);
				d.appendChild(row);
			});
			return d;
		},
		ordering: function (q) {
			var d = el('div', 'yx-ordwrap');
			d.appendChild(el('p', 'yx-mut', esc(t.dragHint)));
			var ol = el('ol', 'yx-ord');
			var by = {};
			q.items.forEach(function (it) { by[it.id] = it; });
			var order = Array.isArray(q.v) && q.v.length === q.items.length ? q.v.slice() : q.items.map(function (it) { return it.id; });
			function draw() {
				ol.innerHTML = '';
				order.forEach(function (id, i) {
					var it = by[id];
					if (!it) { return; }
					var li = el('li', 'yx-oi', '<span class="yx-grip">' + ic('grip-vertical') + '</span><span class="yx-let">' + (i + 1) + '</span>' + (it.image ? '<img src="' + esc(it.image) + '" alt=""' + lazy + '>' : '') + '<span class="yx-otx">' + rich(it.text) + '</span>');
					li.draggable = true;
					li.dataset.id = id;
					var up = el('button', 'yx-mv', ic('chevron-up')); up.type = 'button'; up.setAttribute('aria-label', t.up); up.disabled = i === 0;
					var dn = el('button', 'yx-mv', ic('chevron-down')); dn.type = 'button'; dn.setAttribute('aria-label', t.down); dn.disabled = i === order.length - 1;
					up.onclick = function () { move(i, i - 1, true); };
					dn.onclick = function () { move(i, i + 1, true); };
					li.appendChild(up);
					li.appendChild(dn);
					ol.appendChild(li);
				});
			}
			function move(a, b, focus) {
				if (b < 0 || b >= order.length) { return; }
				var x = order.splice(a, 1)[0];
				order.splice(b, 0, x);
				setV(q, order.slice());
				draw();
				if (focus) { var btns = $$('.yx-mv', ol.children[b]); (btns[a > b ? 0 : 1] || btns[0]).focus(); }
			}
			var dragId = null;
			ol.addEventListener('dragstart', function (e) { var li = e.target.closest('.yx-oi'); if (li) { dragId = li.dataset.id; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} } });
			ol.addEventListener('dragend', function () { dragId = null; $$('.drag', ol).forEach(function (x) { x.classList.remove('drag'); }); });
			ol.addEventListener('dragover', function (e) {
				if (!dragId) { return; }
				e.preventDefault();
				var over = e.target.closest('.yx-oi');
				if (!over || over.dataset.id === dragId) { return; }
				var from = order.indexOf(dragId), to = order.indexOf(over.dataset.id);
				var r = over.getBoundingClientRect();
				if ((from < to && e.clientY > r.top + r.height / 2) || (from > to && e.clientY < r.top + r.height / 2)) {
					order.splice(from, 1);
					order.splice(to, 0, dragId);
					draw();
					var li = $('[data-id="' + CSS.escape(dragId) + '"]', ol); if (li) { li.classList.add('drag'); }
				}
			});
			ol.addEventListener('drop', function (e) { e.preventDefault(); setV(q, order.slice()); });
			// Touch: long-press free, simple pointer drag.
			var pid = null;
			ol.addEventListener('pointerdown', function (e) {
				if (e.pointerType === 'mouse' || !e.target.closest('.yx-grip')) { return; }
				pid = e.target.closest('.yx-oi').dataset.id;
				e.preventDefault();
			});
			ol.addEventListener('pointermove', function (e) {
				if (!pid) { return; }
				var over = document.elementFromPoint(e.clientX, e.clientY);
				over = over && over.closest('.yx-oi');
				if (over && over.dataset.id !== pid) { var a = order.indexOf(pid), b = order.indexOf(over.dataset.id); order.splice(a, 1); order.splice(b, 0, pid); draw(); }
			});
			ol.addEventListener('pointerup', function () { if (pid) { pid = null; setV(q, order.slice()); } });
			draw();
			d.appendChild(ol);
			return d;
		},
		file_upload: function (q) {
			var d = el('div', 'yx-upload');
			var name = el('div', 'yx-upname');
			var inp = el('input');
			inp.type = 'file';
			inp.accept = (q.file_types || []).map(function (x) { return '.' + x; }).join(',');
			inp.hidden = true;
			var btn = el('button', 'yl-lbtn', ic('upload') + '<span>' + esc(t.upload) + '</span>');
			btn.type = 'button';
			btn.onclick = function () { inp.click(); };
			var hint = el('p', 'yx-mut', esc((q.file_types || []).join(', ').toUpperCase() + ' · ' + q.max_mb + ' MB'));
			if (q.v) { name.innerHTML = ic('file') + '<span>' + esc(q.v_name || '#' + q.v) + '</span>'; }
			inp.onchange = function () {
				var f = inp.files[0];
				if (!f) { return; }
				// Larger than the limit: the server would never receive it, so say the limit now.
				if (q.max_mb && f.size > q.max_mb * 1048576) { toast(hint.textContent); inp.value = ''; return; }
				var fd = new FormData();
				fd.append('token', S.token);
				fd.append('question', q.id);
				fd.append('file', f);
				btn.disabled = true;
				name.textContent = t.uploading;
				api('upload', fd).then(function (r) {
					btn.disabled = false;
					q.v = r.id;
					q.v_name = r.name || f.name;
					name.innerHTML = ic('file') + '<span>' + esc(q.v_name) + '</span>';
					sideRender();
				}).catch(function (e) { btn.disabled = false; name.textContent = ''; toast(e.message); inp.value = ''; });
			};
			d.appendChild(btn);
			d.appendChild(inp);
			d.appendChild(name);
			d.appendChild(hint);
			return d;
		},
		rating: function (q) {
			var d = el('div', 'yx-rate yx-r-' + (q.style === 'emoji' ? 'faces' : q.style));
						var row = el('div', 'yx-rrow');
			for (var i = 1; i <= q.scale; i++) {
				(function (n) {
					var face = 'sentiment-' + (1 + Math.min(4, Math.round((n - 1) * 4 / Math.max(1, q.scale - 1))));
					var label = q.style === 'stars' ? ic('star-fill') : (q.style === 'hearts' ? ic('heart-fill') : ((q.style === 'faces' || q.style === 'emoji') ? ic(face) : String(n)));
					var b = el('button', 'yx-star', label);
					b.type = 'button';
					b.setAttribute('aria-label', String(n));
					b.onclick = function () { setV(q, n); paint(); };
					row.appendChild(b);
				})(i);
			}
			function paint() { $$('.yx-star', row).forEach(function (b, i) { b.classList.toggle('on', q.style === 'stars' || q.style === 'hearts' ? i < q.v : i + 1 === +q.v); b.setAttribute('aria-pressed', i + 1 === +q.v ? 'true' : 'false'); }); }
			d.appendChild(row);
			if (q.low || q.high) { d.appendChild(el('div', 'yx-rlab', '<span>' + esc(q.low) + '</span><span>' + esc(q.high) + '</span>')); }
			paint();
			return d;
		},
		info: function () { return null; }
	};

	/* ---------------------------------------------------------------- side */

	function sideRender() {
		if (!side) { return; }
		var nums = numbered(), done = nums.filter(answered).length;
		var bar = $('[data-yx-progress] > i');
		var pctDone = nums.length ? Math.round(done * 100 / nums.length) : 0;
		if (bar) { bar.style.width = pctDone + '%'; }
		$$('.yx-lbfill').forEach(function (f) { f.style.width = pctDone + '%'; });
		var pb = $('[data-yx-progress]');
		if (pb) { pb.setAttribute('role', 'progressbar'); pb.setAttribute('aria-valuenow', String(pctDone)); pb.setAttribute('aria-valuemin', '0'); pb.setAttribute('aria-valuemax', '100'); pb.setAttribute('aria-label', fmt(t.answeredOf, done, nums.length)); }
		var pt = $('[data-yx-pct]');
		if (pt) { pt.textContent = pctDone + '%'; }
		var cur = pages[page].map(function (q) { return q.id; });
		var h = '';
		if (X.nav_map) {
			h += '<div class="yx-shd"><b>' + esc(t.questions) + '</b><span>' + esc(fmt(t.answeredOf, done, nums.length)) + '</span></div><div class="yx-map">';
			(G.nav_info ? S.questions : nums).forEach(function (q) {
				var cls = cur.indexOf(q.id) > -1 ? 'cur' : (answered(q) ? 'ans' : '');
				var lab = q.type === 'info' ? ic('info') : String(q.num);
				h += '<button type="button" class="' + cls + (q.flag ? ' flag' : '') + (q.type === 'info' ? ' info' : '') + '" data-go="' + q.id + '"' + (cur.indexOf(q.id) > -1 ? ' aria-current="step"' : '') + (!X.allow_back && pageOf(q.id) < page ? ' disabled' : '') + ' aria-label="' + esc(q.type === 'info' ? t.info : t.question + ' ' + q.num) + '">' + lab + '</button>';
			});
			h += '</div><div class="yx-legend"><span><i class="ans"></i>' + esc(t.answeredL) + '</span><span><i class="cur"></i>' + esc(t.current) + '</span>' + (X.mark_review ? '<span><i class="flag"></i>' + esc(t.forReview) + '</span>' : '') + '<span><i></i>' + esc(t.notAnswered) + '</span></div>';
		}
		h += '<dl class="yx-facts2"><div><dt>' + esc(t.total) + '</dt><dd><bdi dir="ltr">' + (+X.total) + '</bdi></dd></div><div><dt>' + esc(t.pass) + '</dt><dd><bdi dir="ltr">' + X.pass_mark + '%</bdi></dd></div><div><dt>' + esc(t.attempt) + '</dt><dd>' + (X.max_attempts ? esc(fmt(t.attemptOf, S.attempt, X.max_attempts)) : S.attempt) + '</dd></div>' + (X.negative ? '<div><dt>' + esc(t.negative) + '</dt><dd><bdi dir="ltr">−' + X.negative + '%</bdi></dd></div>' : '') + '</dl>';
		side.innerHTML = h;
		$$('[data-go]', side).forEach(function (b) { b.onclick = function () { go(pageOf(+b.getAttribute('data-go'))); }; });
	}

	function pageOf(id) {
		for (var p = 0; p < pages.length; p++) { if (pages[p].some(function (q) { return q.id === id; })) { return p; } }
		return 0;
	}

	/* --------------------------------------------------------------- timer */

	function clock(sec) {
		sec = Math.max(0, Math.ceil(sec));
		var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
		return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s).padStart(2, '0');
	}

	var baseTitle = document.title, said = {};
	// Screen readers hear the time left at 5 minutes and 1 minute.
	function announce(sec) {
		var say = $('[data-yx-timer-say]');
		[300, 60].forEach(function (mark) {
			if (say && sec <= mark && sec > mark - 2 && !said[mark]) { said[mark] = 1; say.textContent = fmt(t.timeLeftT, clock(sec)); }
		});
	}

	function tick() {
		if (finishing) { return; }
		var tm = $('[data-yx-timer]'), now = Date.now();
		var left = endAt ? (endAt - now) / 1000 : null;
		var qLeft = X.time_mode === 'question' && qEndAt ? (qEndAt - now) / 1000 : null;
		var show = qLeft !== null ? (left !== null ? Math.min(left, qLeft) : qLeft) : left;
		if (show !== null) {
			tm.hidden = false;
			$('b', tm).textContent = clock(show);
			tm.classList.toggle('low', show <= 60);
			tm.classList.toggle('red', !!G.timer_red && show <= 60);
			tm.setAttribute('aria-label', fmt(t.timeLeftT, clock(show)));
			if (G.timer_title) { document.title = clock(show) + ' · ' + baseTitle; }
			announce(show);
		}
		if (left !== null && left <= 0) { if (!infoOpen) { done(true); } return; }
		if (qLeft !== null && qLeft <= 0) {
			qEndAt = 0;
			pageGone[page] = true;
			if (page < pages.length - 1) { go(page + 1); } else if (!infoOpen) { done(true); }
		}
		if (now % 5000 < 500) { savedLabel(); }
	}

	/* -------------------------------------------------------------- guards */

// A page whose question time ran out: answers stay as they were.
function lockPage() {
	card.classList.add('yx-gone');
	$$('input,select,textarea,button.yx-opt,button.yx-tile,button.yx-star,.yx-ord button,.yx-flag,.yx-upload button', card).forEach(function (x) { x.disabled = true; });
	var c = $('.yx-nav .yl-lbtn.ghost', card); if (c) { c.hidden = true; }
}

// Settings › Exams › Block copy, paste and right-click.
function noCopy() {
	if (!C.noCopy) { return; }
	document.body.classList.add('yx-nocopy');
	var stop = function (e) {
		if (finishing || !S) { return; }
		e.preventDefault();
		var now = Date.now();
		if (!stop.t || now - stop.t > 3000) { stop.t = now; toast(t.copyOff); }
	};
	['copy', 'cut', 'paste', 'contextmenu', 'drop'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (ev === 'drop' && e.target.closest && e.target.closest('.yx-ord')) { return; } stop(e); }); });
}

// Settings › Exams › One open attempt per student: another tab took this attempt over.
function showMoved() {
	if (moved || !S) { return; }
	moved = true;
	clearTimeout(saveTimer);
	var m = el('div', 'yx-modal', '<div class="yx-mbox" role="dialog" aria-modal="true"><p></p><div class="yx-mact"><button type="button" class="yl-lbtn pri lg" data-here></button></div></div>');
	$('p', m).textContent = t.moved;
	$('[data-here]', m).textContent = t.takeOver;
	$('[data-here]', m).onclick = function () {
		api('state', { token: S.token, claim: 1 }, 'GET').then(function (st) {
			m.remove();
			moved = false;
			if (st.status !== 'in_progress') { leave(st.result); return; }
			var byId = {};
			st.questions.forEach(function (q) { byId[q.id] = q; });
			S.questions.forEach(function (q) { if (byId[q.id]) { q.v = byId[q.id].v; q.flag = byId[q.id].flag; q.note_v = byId[q.id].note_v; } });
			dirty = {};
			if (st.left !== null && st.left !== undefined) { endAt = Date.now() + st.left * 1000; }
			render();
		}).catch(function (e) { m.remove(); moved = false; toast(e.message); });
	};
	document.body.appendChild(m);
}

	function guards() {
		// Track Users: tab changes and the time away, copies.
		var away = 0;
		document.addEventListener('visibilitychange', function () {
			if (finishing || !S) { return; }
			if (document.hidden) { away = Date.now(); track('tab_change', ''); } else if (away) { track('tab_back', Math.round((Date.now() - away) / 1000)); away = 0; }
		});
		document.addEventListener('copy', function () { if (S && !finishing) { track('copy', ''); } });
		if (!X.max_violations) { return; }
		var report = function () {
			if (finishing || Date.now() - lastViolation < 2500) { return; }
			lastViolation = Date.now();
			save();
			api('violation', { token: S.token }).then(function (r) {
				if (r.result) { finishing = true; leave(r.result); return; }
				showWarn(r.violations);
			}).catch(function () {});
		};
		document.addEventListener('visibilitychange', function () { if (document.hidden) { report(); } });
		window.addEventListener('blur', function () { setTimeout(function () { if (!document.hasFocus()) { report(); } }, 400); });
		if (X.full_screen) {
			document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && !finishing) { report(); } });
		}
	}

	function showWarn(n) {
		warn.hidden = false;
		warn.innerHTML = ic('triangle-alert') + '<span>' + esc(fmt(t.left, X.max_violations)) + '</span>' + (X.full_screen && !document.fullscreenElement ? '<button type="button" class="yx-refs">' + ic('arrow-right') + '</button>' : '') + '<b>' + esc(fmt(t.attemptOf, n, X.max_violations)) + '</b>';
		var b = $('.yx-refs', warn);
		if (b) { b.setAttribute('aria-label', 'Full screen'); b.onclick = function () { goFull(); b.remove(); }; }
	}

	/* -------------------------------------------------------------- extras */

	// Settings › Answers numbering: 1. 1) A. A) a. a) (none: a plain marker).
	function numFmt(i, style) {
		if (!style || style === 'none') { return ''; }
		var n = /^1/.test(style) ? String(i + 1) : (style.charAt(0) === 'a' ? LETTERS.charAt(i % 26).toLowerCase() : LETTERS.charAt(i % 26));
		return n + style.charAt(1);
	}
	// In the answer's badge a full stop adds nothing: "A." shows as A, "a)" keeps its bracket.
	function letter(i) { return G.anum === undefined || G.anum === '' ? LETTERS.charAt(i % 26) : numFmt(i, G.anum).replace(/\.$/, ''); }
	// Settings › Questions numbering: a number before the question's text.
	function numLabel(q) {
		if (!G.qnum || G.qnum === 'none' || q.type === 'info' || !q.num) { return ''; }
		return '<span class="yx-qn">' + esc(numFmt(q.num - 1, G.qnum)) + '</span> ';
	}

	// Track Users: what the student does during the exam (tab changes, hints, copies).
	function track(type, value) {
		if (!S || finishing || !G.track) { return; }
		api('event', { token: S.token, type: type, value: String(value == null ? '' : value) }).catch(function () {});
	}

	// A message under the box of a question (left empty, not a number).
	function qErr(node, msg) {
		var box = node.closest ? node.closest('.yx-q') : null;
		if (!box) { return; }
		var e = $('.yx-qerr', box);
		if (!msg) { if (e) { e.remove(); } return; }
		if (!e) { e = el('p', 'yx-err yx-qerr'); e.setAttribute('role', 'alert'); box.appendChild(e); }
		e.textContent = msg;
	}

	// Results › Info form after the exam, else straight to the result.
	function done(timeout, extra) { if (G.info_after) { infoAfter(timeout, extra); } else { finish(timeout, extra); } }

	// Next, or Finish on the last page; with "finish after a wrong answer", the page is checked first.
	function forward(last) {
		var open = pages[page].filter(function (q) { return q.type !== 'info' && q.points && answered(q) && !checked[q.id] && ['essay', 'file_upload', 'rating'].indexOf(q.type) < 0; });
		var move = function () { if (last) { confirmFinish(false); } else { go(page + 1); } };
		if (!G.stop_on_wrong || !open.length) { move(); return; }
		Promise.all(open.map(function (q) {
			var ans = {}; ans[q.id] = { v: q.v };
			return api('check', { token: S.token, question: q.id, answers: ans }).then(function (r) { delete dirty[q.id]; checked[q.id] = r; return r; });
		})).then(function (rs) {
			if (rs.some(function (r) { return !r.pending && !r.correct; })) { stopWrong(); } else { move(); }
		}).catch(function (e) { toast(e.message); });
	}
	function stopWrong() {
		toast(t.stopWrong);
		$$('input,select,textarea,button', card).forEach(function (x) { x.disabled = true; });
		setTimeout(function () { done(false, { stop: 1 }); }, 1600);
	}

	// Next button off: choosing an answer moves on (one question per page).
	function picked(q) {
		if (G.next_btn || X.instant || page >= pages.length - 1 || pages[page].length !== 1) { return; }
		var at = page;
		setTimeout(function () { if (page === at && !finishing) { forward(false); } }, 450);
	}

	// Header: "3 of 10".
	function counter() {
		var c = $('[data-yx-counter]');
		if (!c || !G.counter) { return; }
		var nums = numbered(), first = pages[page].filter(function (q) { return q.type !== 'info'; })[0];
		if (!first) { c.hidden = true; return; }
		c.hidden = false;
		c.textContent = fmt(t.qOf, first.num, nums.length);
	}

	// Settings › Autoplay the question's audio.
	function autoplay() {
		if (!G.autoplay) { return; }
		var au = $('.yx-qs audio', card);
		if (au) { try { var pr = au.play(); if (pr && pr.catch) { pr.catch(function () {}); } } catch (e) {} }
	}

	// Settings › Read the question aloud (the device's own voices; nothing leaves the browser).
	function speakBtn(q) {
		var b = el('button', 'yx-speak', ic('speak'));
		b.type = 'button';
		b.title = t.speak;
		b.setAttribute('aria-label', t.speak);
		b.setAttribute('aria-pressed', 'false');
		b.onclick = function () {
			var ss = window.speechSynthesis;
			if (ss.speaking) { ss.cancel(); b.setAttribute('aria-pressed', 'false'); return; }
			var words = plainText(q.content);
			(q.answers || []).forEach(function (a, i) { words += '. ' + (letter(i) ? letter(i) + ' ' : '') + plainText(a.text); });
			var u = new SpeechSynthesisUtterance(words);
			var want = String(G.tts_voice || ''), voices = ss.getVoices();
			if (want) {
				var v = voices.filter(function (x) { return x.name === want || x.voiceURI === want; })[0] || voices.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(want.toLowerCase()) === 0; })[0];
				if (v) { u.voice = v; u.lang = v.lang; } else if (/^[a-z]{2}(-[a-z]{2})?$/i.test(want)) { u.lang = want; }
			} else { u.lang = document.documentElement.lang || 'en'; }
			u.onend = function () { b.setAttribute('aria-pressed', 'false'); };
			b.setAttribute('aria-pressed', 'true');
			ss.speak(u);
		};
		return b;
	}

	// Settings › Image zoom: the question's images open full size.
	function zoomable(box) {
		$$('.yx-qimg img, .yx-qt img', box).forEach(function (img) {
			var b = el('button', 'yx-zoom', ic('zoom-in'));
			b.type = 'button';
			b.setAttribute('aria-label', t.zoom);
			b.onclick = function () { zoom(img.currentSrc || img.src, b); };
			img.classList.add('yx-zoomable');
			img.onclick = function () { zoom(img.currentSrc || img.src, b); };
			img.parentNode.insertBefore(b, img.nextSibling);
		});
	}
	function zoom(src, back) {
		var m = el('div', 'yx-modal yx-zoombox');
		var box = el('div', 'yx-zbox');
		box.setAttribute('role', 'dialog');
		box.setAttribute('aria-modal', 'true');
		box.setAttribute('aria-label', t.zoom);
		var im = el('img');
		im.src = src;
		im.alt = '';
		var x = el('button', 'yl-lbtn yl-sq yx-zclose', ic('x'));
		x.type = 'button';
		x.setAttribute('aria-label', t.close);
		box.appendChild(im);
		box.appendChild(x);
		m.appendChild(box);
		var close = function () { m.remove(); document.removeEventListener('keydown', key); if (back) { back.focus(); } };
		var key = function (e) { if (e.key === 'Escape') { close(); } };
		x.onclick = close;
		m.onclick = function (e) { if (e.target === m) { close(); } };
		document.addEventListener('keydown', key);
		document.body.appendChild(m);
		x.focus();
	}

	// Chat-style exam: every question before this one, with the student's answer.
	function answerText(q) {
		var v = q.v;
		if (v === null || v === undefined || v === '') { return t.notAnswered; }
		var byId = function (id) { var a = (q.answers || []).filter(function (x) { return String(x.id) === String(id); })[0]; return a ? plainText(a.text) : String(id); };
		if (Array.isArray(v)) { return v.map(q.answers ? byId : String).join(', '); }
		if (typeof v === 'object') { return Object.keys(v).map(function (k) { return String(v[k]); }).join(', '); }
		if (q.answers && q.answers.length && ['single', 'multiple', 'true_false', 'dropdown'].indexOf(q.type) > -1) { return byId(v); }
		return String(v);
	}
	function chatLog() {
		var log = el('div', 'yx-chatlog');
		log.setAttribute('aria-label', t.questions);
		for (var p = 0; p < page; p++) {
			pages[p].forEach(function (q) {
				var a = el('div', 'yx-bub yx-bub-q');
				a.textContent = plainText(q.content);
				log.appendChild(a);
				if (q.type === 'info') { return; }
				var b = el('div', 'yx-bub yx-bub-a');
				var who = el('span', 'yx-sr');
				who.textContent = t.chatYou + ': ';
				b.appendChild(who);
				b.appendChild(document.createTextNode(answerText(q)));
				var r = checked[q.id];
				if (r && !r.pending) { b.classList.add(r.correct ? 'ok' : 'bad'); }
				log.appendChild(b);
			});
		}
		return log;
	}

	// Save & resume: the answers are kept, the timer stops, the student comes back later.
	function pause() {
		var pz = $('[data-yx-pause]');
		if (pz) { pz.disabled = true; }
		save().then(function () { return api('pause', { token: S.token }); }).then(function (r) {
			leaving = true;
			finishing = true;
			toast(t.paused);
			setTimeout(function () { leave(r.url); }, 1200);
		}).catch(function (e) { if (pz) { pz.disabled = false; } toast(e.message); });
	}

	// The finish cover: Settings › Loader (spinner, bars, hourglass, text or the exam's own image).
	function loader(text) {
		var kind = G.loader || 'default';
		var cover = el('div', 'yx-cover yx-ld-' + kind);
		cover.setAttribute('role', 'status');
		if (kind === 'custom_gif' && G.loader_gif) {
			var im = el('img');
			im.src = G.loader_gif;
			im.alt = '';
			im.width = G.loader_w || 80;
			cover.appendChild(im);
		} else if (kind !== 'text') {
			var sp = el('div', 'yx-spin');
			if (kind === 'facebook' || kind === 'ripple' || kind === 'dual_ring') { sp.appendChild(el('i')); sp.appendChild(el('i')); sp.appendChild(el('i')); }
			cover.appendChild(sp);
		}
		var p = el('p');
		p.textContent = kind === 'text' && G.loader_text ? plainText(G.loader_text) : text;
		cover.appendChild(p);
		return cover;
	}

	// Results › Information form after the exam: name, email, phone and the exam's own fields.
	var infoOpen = false;
	function infoAfter(timeout, extra) {
		var ask = G.ask || {}, fields = G.info_fields || [];
		var need = ask.name || ask.email || ask.phone || fields.length;
		if (!need) { finish(timeout, extra); return; }
		if (infoOpen) { return; }
		infoOpen = true;
		var known = stored(GUEST_KEY) || {};
		var m = el('div', 'yx-modal yx-infobox');
		var f = el('form', 'yx-mbox yx-form');
		f.setAttribute('role', 'dialog');
		f.setAttribute('aria-modal', 'true');
		f.noValidate = true;
		var h = el('h2');
		h.id = 'yx-info-h';
		h.textContent = G.info_title || t.infoTitle;
		f.setAttribute('aria-labelledby', 'yx-info-h');
		f.appendChild(h);
		var input = function (name, label, type, req, value) {
			var l = el('label'), sp = el('span');
			sp.textContent = label;
			if (req) { var r = el('i', 'yx-req'); r.setAttribute('aria-hidden', 'true'); r.textContent = ' *'; sp.appendChild(r); }
			l.appendChild(sp);
			var i = el(type === 'textarea' ? 'textarea' : (type === 'select' ? 'select' : 'input'));
			i.name = name;
			if (type !== 'textarea' && type !== 'select') { i.type = type; }
			if (type === 'email') { i.autocomplete = 'email'; }
			if (name === 'g_name') { i.autocomplete = 'name'; }
			if (type === 'tel') { i.autocomplete = 'tel'; }
			i.setAttribute('dir', 'auto');
			i.required = !!req;
			if (value) { i.value = value; }
			l.appendChild(i);
			f.appendChild(l);
			return i;
		};
		if (ask.name) { input('g_name', ask.name, 'text', true, known.name); }
		if (ask.email) { input('g_email', ask.email, 'email', true, known.email); }
		if (ask.phone) { input('g_phone', ask.phone, 'tel', false, known.phone); }
		fields.forEach(function (fd) {
			var help = function (node) { if (fd.help) { var hn = el('small', 'yx-form-note'); hn.textContent = fd.help; node.appendChild(hn); } };
			if (fd.type === 'radio' || fd.type === 'checkbox') {
				var fs = el('fieldset', 'yx-choice'), lg = el('legend');
				lg.textContent = fd.label + (fd.required ? ' *' : '');
				fs.appendChild(lg);
				fs.setAttribute('data-field', fd.id);
				fs.setAttribute('data-kind', fd.type);
				fd.options.forEach(function (o, n) {
					var l = el('label'), ip = el('input'), sp = el('span');
					ip.type = fd.type; ip.name = 'f_' + fd.id; ip.value = o;
					if (fd.type === 'radio' && fd.required && !n) { ip.required = true; }
					sp.textContent = o;
					l.appendChild(ip); l.appendChild(document.createTextNode(' ')); l.appendChild(sp);
					fs.appendChild(l);
				});
				help(fs);
				f.appendChild(fs);
				return;
			}
			var kind = { number: 'number', date: 'date', email: 'email', tel: 'tel', url: 'url', select: 'select', textarea: 'textarea' }[fd.type] || 'text';
			var i = input('f_' + fd.id, fd.label, kind, fd.required);
			if (fd.type === 'select') { i.appendChild(new Option(fd.placeholder || t.pick, '')); fd.options.forEach(function (o) { i.appendChild(new Option(o, o)); }); }
			if (fd.placeholder && fd.type !== 'select') { i.placeholder = fd.placeholder; }
			if (fd.type === 'country') { i.autocomplete = 'country-name'; }
			if (['number', 'date', 'email', 'tel', 'url'].indexOf(fd.type) > -1) { i.setAttribute('dir', 'ltr'); }
			i.setAttribute('data-field', fd.id);
			help(i.parentNode);
		});
		var err = el('p', 'yx-err');
		err.setAttribute('role', 'alert');
		err.hidden = true;
		f.appendChild(err);
		var act = el('div', 'yx-mact');
		if (!timeout && !(extra && extra.stop)) {
			var no = el('button', 'yl-lbtn lg');
			no.type = 'button';
			no.textContent = t.keep;
			no.onclick = function () { infoOpen = false; m.remove(); };
			act.appendChild(no);
		}
		var go3 = el('button', 'yl-lbtn pri lg');
		go3.type = 'submit';
		go3.textContent = t.see;
		act.appendChild(go3);
		f.appendChild(act);
		f.onsubmit = function (ev) {
			ev.preventDefault();
			if (!f.checkValidity()) { var bad = $(':invalid', f); if (bad) { bad.focus(); if (bad.reportValidity) { bad.reportValidity(); } } return; }
			var g = { name: f.g_name ? f.g_name.value : '', email: f.g_email ? f.g_email.value : '', phone: f.g_phone ? f.g_phone.value : '' };
			var vals = {};
			$$('[data-field]', f).forEach(function (i) {
				if (i.tagName === 'FIELDSET') {
					var on = $$('input:checked', i).map(function (x) { return x.value; });
					vals[i.getAttribute('data-field')] = i.getAttribute('data-kind') === 'checkbox' ? on : (on[0] || '');
				} else { vals[i.getAttribute('data-field')] = i.value; }
			});
			if (C.remember && (g.name || g.email)) { store(GUEST_KEY, g); }
			m.hidden = true;
			finish(timeout, Object.assign({ guest: g, fields: vals }, extra || {}), function (e) { m.hidden = false; err.textContent = e.message; err.hidden = false; });
		};
		m.appendChild(f);
		document.body.appendChild(m);
		var first = $('input,select,textarea', f);
		if (first) { first.focus(); }
	}

	// Background music, keyboard, Enter, header extras and the exam's own button texts.
	var music = null;
	function extrasOnBoot() {
		if (G.texts) { ['next', 'prev', 'finish', 'clear', 'check', 'see', 'save'].forEach(function (k) { if (G.texts[k]) { t[k] = G.texts[k]; } }); }
		if (G.no_copy) { C.noCopy = true; }
		var msg = $('[data-yx-timer-msg]');
		if (msg && G.timer_before) { msg.textContent = plainText(G.timer_before); msg.hidden = false; }
		if (G.percent && !$('[data-yx-pct]')) {
			var pc = el('span', 'yx-pct');
			pc.setAttribute('data-yx-pct', '');
			pc.setAttribute('aria-hidden', 'true');
			var lv = $('[data-yx-live]');
			if (lv) { lv.insertBefore(pc, lv.firstChild); }
		}
		if (G.live_bar && G.live_bar !== 'default') { document.body.classList.add('yx-lb-' + G.live_bar); }
		var mb = $('[data-yx-music]');
		if (mb && G.music) {
			music = new Audio(G.music);
			music.loop = true;
			var paintM = function () {
				var on = !music.paused;
				mb.innerHTML = ic(on ? 'music' : 'music-off'); // dom-sink-ok: static icon markup from the page config
				mb.setAttribute('aria-pressed', on ? 'true' : 'false');
				mb.setAttribute('aria-label', on ? t.musicOff : t.musicOn);
				mb.title = on ? t.musicOff : t.musicOn;
			};
			music.onplay = paintM;
			music.onpause = paintM;
			mb.onclick = function () { if (music.paused) { var pr = music.play(); if (pr && pr.catch) { pr.catch(function () {}); } } else { music.pause(); } };
			try { var p0 = music.play(); if (p0 && p0.catch) { p0.catch(function () {}); } } catch (e) {}
			paintM();
		}
		document.addEventListener('keydown', keys);
	}
	function typing(n) { return n && (n.tagName === 'TEXTAREA' || n.tagName === 'SELECT' || n.isContentEditable || (n.tagName === 'INPUT' && ['checkbox', 'radio', 'button', 'submit'].indexOf(n.type) < 0)); }
	function keys(e) {
		if (!S || finishing || $('.yx-modal') || e.altKey || e.ctrlKey || e.metaKey) { return; }
		var n = e.target, last = page === pages.length - 1;
		// Settings › Enter key: Enter in an answer field moves on.
		if (e.key === 'Enter' && G.enter && n && n.tagName === 'INPUT' && typing(n)) {
			e.preventDefault();
			forward(last);
			return;
		}
		if (!G.keyboard || typing(n)) { return; }
		var rtl = getComputedStyle(document.body).direction === 'rtl';
		if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') && !last) { e.preventDefault(); var nb = $('[data-yx-next]', card); if (!nb || !nb.hidden || !G.next_btn) { forward(false); } return; }
		if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft') && X.allow_back && page > 0) { e.preventDefault(); go(page - 1); return; }
		var q = n && n.closest ? n.closest('.yx-q') : null;
		q = q || $('.yx-q', card);
		if (!q) { return; }
		var opts = $$('.yx-opt:not([disabled])', q);
		if (!opts.length) { return; }
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			var i = opts.indexOf(document.activeElement);
			i = e.key === 'ArrowDown' ? (i + 1) % opts.length : (i <= 0 ? opts.length - 1 : i - 1);
			opts[i].focus();
			return;
		}
		if (/^[1-9]$/.test(e.key) && opts[+e.key - 1]) { e.preventDefault(); opts[+e.key - 1].focus(); opts[+e.key - 1].click(); }
	}

	/* -------------------------------------------------------------- finish */

	// early: from the Finish button in the top bar (before the last page).
	function confirmFinish(early) {
		var left = numbered().filter(function (q) { return !answered(q); }).length;
		var ask = left || (early && page < pages.length - 1 ? G.confirm_early : G.confirm_see);
		var go2 = function () { done(false); };
		if (!ask) { go2(); return; }
		modal(left ? fmt(t.unanswered, left) : (early && page < pages.length - 1 ? t.confirm : t.confirmSee), go2);
	}

	function modal(text, yes) {
		var m = el('div', 'yx-modal', '<div class="yx-mbox" role="dialog" aria-modal="true"><p></p><div class="yx-mact"><button type="button" class="yl-lbtn lg" data-no></button><button type="button" class="yl-lbtn pri lg" data-yes></button></div></div>');
		$('p', m).textContent = text;
		$('[data-no]', m).textContent = t.keep;
		$('[data-yes]', m).textContent = t.yes;
		var close = function () { m.remove(); document.removeEventListener('keydown', key); };
		var key = function (e) { if (e.key === 'Escape') { close(); } };
		$('[data-no]', m).onclick = close;
		$('[data-yes]', m).onclick = function () { close(); yes(); };
		m.onclick = function (e) { if (e.target === m) { close(); } };
		document.addEventListener('keydown', key);
		document.body.appendChild(m);
		$('[data-yes]', m).focus();
	}

	function finish(timeout, extra, onFail) {
		if (finishing) { return; }
		finishing = true;
		infoOpen = false;
		clearTimeout(saveTimer);
		if (music) { music.pause(); }
		if (window.speechSynthesis) { window.speechSynthesis.cancel(); }
		var cover = loader(timeout ? (plainText(G.timer_after) || t.timeUp) : t.saving);
		document.body.appendChild(cover);
		var all = {};
		S.questions.forEach(function (q) { if (dirty[q.id]) { all[q.id] = dirty[q.id]; } });
		api('finish', Object.assign({ token: S.token, answers: all, timeout: timeout ? 1 : 0 }, extra || {})).then(function (r) {
			leaving = true;
			dirty = {};
			if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
			finished(r);
			leave(r.result);
		}).catch(function (e) {
			finishing = false;
			cover.remove();
			if (e.status === 404) { reloadState(); }
			dirty = Object.assign(all, dirty);
			if (e.data && e.data.question) {
				go(pageOf(+e.data.question));
				var qb = $('[data-q="' + (+e.data.question) + '"]', card);
				if (qb) { qErr(qb, e.message); qb.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
			}
			if (onFail) { onFail(e); } else { toast(e.message); }
		});
	}

	// The exam is over: "yalla-exams:finished" on the page that shows the result
	// (result.js fires it there), or here when the exam goes on to another page;
	// an embedded exam also tells its page (same site only).
	function finished(r) {
		var d = r && r.finished;
		if (!d) { return; }
		var detail = { exam: d.exam, attempt: d.attempt, passed: d.passed, score: d.score };
		if (C.embed && window.parent !== window) {
			try { window.parent.postMessage({ yl: 'exam', event: 'yalla-exams:finished', detail: detail }, location.origin); } catch (e) {}
		}
		var u = null;
		try { u = new URL(r.result, location.href); } catch (e) {}
		if (u && u.origin === location.origin && u.searchParams.get('result')) {
			try { sessionStorage.setItem('yx_finished', JSON.stringify(detail)); return; } catch (e) {}
		}
		document.dispatchEvent(new CustomEvent('yalla-exams:finished', { detail: detail }));
	}

	function toast(msg) {
		var x = el('div', 'yx-toast', esc(msg));
		x.setAttribute('role', 'alert');
		document.body.appendChild(x);
		setTimeout(function () { x.classList.add('out'); setTimeout(function () { x.remove(); }, 400); }, 4200);
	}
})();
