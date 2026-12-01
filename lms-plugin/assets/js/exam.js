/* Yalla LMS: the exam player. Talks to yalla-lms/v1/exam/*. */
(function () {
	'use strict';
	var C = window.yallaExam;
	if (!C) { return; }
	var t = C.i18n;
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
	var pageEnd = {}, pageGone = {}, moved = false, challenge = '';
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
			var fd = new FormData(form);
			var guest = { name: fd.get('name') || '', email: fd.get('email') || '', phone: fd.get('phone') || '' };
			// The exam's own information-form fields: fields[id].
			var fields = {};
			fd.forEach(function (v, k) { var m = /^fields\[([a-z0-9_-]+)\]$/.exec(k); if (m) { fields[m[1]] = String(v); } });
			var fail = function (e) {
				btn.disabled = false;
				err.textContent = e.message;
				err.hidden = false;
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
				return api('start', Object.assign({
					exam: C.exam,
					password: fd.get('password') || '',
					guest: guest,
					fields: fields,
					challenge: challenge,
					code: fd.get('code') || ''
				}, h || {})).catch(function (e) { if (window.YallaCaptcha) { window.YallaCaptcha.took({ code: e.code }); } throw e; });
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
		if (C.auto) { form.querySelector('[name=agree]').checked = true; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
	}

	function goFull() {
		var d = document.documentElement;
		if (!document.fullscreenElement && d.requestFullscreen) {
			try { d.requestFullscreen().catch(function () {}); } catch (e) {}
		}
	}

	/* ---------------------------------------------------------------- boot */

	function boot(st) {
		if (st.status !== 'in_progress') { leave(st.result); return; }
		S = st; X = st.exam; C.resume = st.token;
		if (!X.full_screen && document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
		// Pages.
		pages = [];
		var per = X.per_page, qs = S.questions;
		if (per === 0) { pages.push(qs); } else { for (var i = 0; i < qs.length; i += per) { pages.push(qs.slice(i, i + per)); } }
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
		fin.onclick = function () { confirmFinish(); };
		if (!X.finish_early) { fin.hidden = true; }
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
		window.addEventListener('beforeunload', function () { flush(true); });
		setInterval(function () { if (Object.keys(dirty).length) { save(); } }, 15000);
	}

	var card, side, warn, navSaved;

	function layout() {
		play.innerHTML = '';
		warn = el('div', 'yx-warn');
		warn.hidden = true;
		play.appendChild(warn);
		var grid = el('div', 'yx-grid' + (X.nav_map ? '' : ' nomap'));
		card = el('section', 'yx-card');
		side = el('aside', 'yx-side');
		grid.appendChild(card);
		grid.appendChild(side);
		play.appendChild(grid);
		if (S.violations && X.max_violations) { showWarn(S.violations); }
	}

	/* -------------------------------------------------------------- render */

	function numbered() { return S.questions.filter(function (q) { return q.type !== 'info'; }); }

	function render() {
		card.innerHTML = '';
		var list = el('div', 'yx-qs');
		pages[page].forEach(function (q) { list.appendChild(question(q)); });
		card.appendChild(list);
		// Footer navigation.
		var nav = el('footer', 'yx-nav');
		var prev = el('button', 'yl-lbtn lg', '<span class="yl-dir">' + ic('arrow-left') + '</span>' + esc(t.prev));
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
		var next = el('button', 'yl-lbtn pri lg', last ? esc(t.finish) : esc(t.next) + ' <span class="yl-dir">' + ic('arrow-right') + '</span>');
		next.type = 'button';
		next.onclick = function () { if (last) { confirmFinish(); } else { go(page + 1); } };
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
		var h = $('h2', card);
		if (h && document.activeElement && document.activeElement !== document.body) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
		if (C.embed) { tellParent({ started: C.scroll ? 1 : 0 }); } else { window.scrollTo({ top: 0, behavior: 'smooth' }); }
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
			hd.appendChild(reportBtn(q, box));
			box.appendChild(hd);
		} else {
			box.appendChild(el('div', 'yx-qhd', '<span><b>' + esc(t.info) + '</b></span>'));
		}
		var blanks = q.type === 'fill_blanks' || q.type === 'fill_dropdown';
		var title = el(blanks ? 'div' : 'h2', 'yx-qt' + (blanks ? ' yx-blanks' : ''), rich(q.content));
		if (!blanks && plainText(q.content).length > 160) { title.classList.add('long'); }
		box.appendChild(title);
		if (q.image) { box.appendChild(el('figure', 'yx-qimg', '<img src="' + esc(q.image) + '" alt=""' + lazy + '>')); }
		if (X.show_hints && q.hint) {
			var hb = el('button', 'yx-hintbtn', ic('lightbulb') + '<span>' + esc(t.hint) + '</span>');
			hb.type = 'button';
			var hint = el('div', 'yx-hint', esc(q.hint));
			hint.hidden = true;
			hb.onclick = function () { hint.hidden = !hint.hidden; hb.setAttribute('aria-expanded', hint.hidden ? 'false' : 'true'); };
			box.appendChild(hb);
			box.appendChild(hint);
		}
		if (q.type === 'multiple') { box.appendChild(el('p', 'yx-sub', esc(q.min && q.max ? fmt(t.multiRange, q.min, q.max) : (q.min ? fmt(t.multiMin, q.min) : (q.max ? fmt(t.multiMax, q.max) : t.multi))))); }
		var body = R[q.type] ? R[q.type](q, title) : null;
		if (body) { box.appendChild(body); }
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
					showCheck(box, fb, r);
					if (!r.pending) { playSound(!!r.correct); }
					autoNext(fb);
				}).catch(function (e) { cb.disabled = false; toast(e.message); });
			};
			fb.appendChild(cb);
			box.appendChild(fb);
			if (checked[q.id]) { showCheck(box, fb, checked[q.id]); }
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
		fb.appendChild(note);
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

	function showCheck(box, fb, r) {
		box.classList.add('locked');
		$$('input,select,textarea,button.yx-opt,button.yx-star,.yx-ord button', box).forEach(function (x) { if (!x.classList.contains('yx-note')) { x.disabled = true; } });
		fb.innerHTML = '<div class="yx-fbbox ' + (r.pending ? '' : (r.correct ? 'ok' : 'b')) + '">' + ic(r.correct ? 'circle-check' : 'x') + // dom-sink-ok: server result, every text through esc()
			'<div><b>' + esc(r.correct ? t.correct : t.wrong) + '</b>' + (r.message ? '<p>' + esc(r.message) + '</p>' : '') +
			(!r.correct && r.answer ? '<p>' + esc(t.correctIs) + ' <b>' + esc(r.answer) + '</b></p>' : '') +
			(r.explanation ? '<div class="yx-fbex">' + rich(r.explanation) + '</div>' : '') + '</div></div>';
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
			var b = el('button', 'yx-opt' + (on ? ' on' : ''), '<span class="yx-let">' + (multi && on ? ic('check') : LETTERS[i]) + '</span><span class="yx-otx">' + rich(a.text) + '</span>' + (!imgs && a.image ? '<img src="' + esc(a.image) + '" alt=""' + lazy + '>' : ''));
			b.type = 'button';
			b.setAttribute('role', multi ? 'checkbox' : 'radio');
			b.setAttribute('aria-checked', on ? 'true' : 'false');
			b.onclick = function () { pick(a.id); };
			wrap.appendChild(b);
			if (imgs && a.image) {
				var tile = el('button', 'yx-tile' + (on ? ' on' : ''), '<img src="' + esc(a.image) + '" alt=""' + lazy + '><span class="yx-let">' + LETTERS[i] + '</span>');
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
				if (multi) { b.firstChild.innerHTML = o ? ic('check') : LETTERS[i]; }
			});
			if (tiles) { $$('.yx-tile', tiles).forEach(function (b, i) { b.classList.toggle('on', on(q.answers.filter(function (a) { return a.image; })[i].id)); }); }
		}
		if (tiles && tiles.children.length) { var f = document.createDocumentFragment(); f.appendChild(tiles); f.appendChild(wrap); var d = el('div'); d.appendChild(f); return d; }
		return wrap;
	}

	function textBox(q, multiline) {
		var d = el('div', 'yx-text');
		var i = el(multiline ? 'textarea' : 'input', 'yx-input');
		if (multiline) { i.rows = q.type === 'essay' ? 10 : 5; } else { i.type = 'text'; }
		i.placeholder = t.type;
		i.value = q.v || '';
		i.setAttribute('dir', 'auto');
		var cnt = el('div', 'yx-count');
		var words = q.length_unit === 'words';
		if (q.max_length && !words) { i.maxLength = q.max_length; }
		function count() {
			var v = i.value, n = words ? (v.trim() ? v.trim().split(/\s+/).length : 0) : v.length;
			if (q.max_length) { cnt.textContent = fmt(words ? t.words : t.chars, n, q.max_length); cnt.classList.toggle('bad', n > q.max_length); } else if (q.min_words || multiline) { cnt.textContent = fmt(t.wordsMin, v.trim() ? v.trim().split(/\s+/).length : 0); }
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
			i.placeholder = t.type;
			i.oninput = function () { q.v = i.value; mark(q, { v: i.value }); sideRenderSoon(); };
			return i;
		},
		date: function (q) {
			var i = el('input', 'yx-input yx-num');
			i.type = 'date';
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
				var row = el('div', 'yx-mrow', '<div class="yx-ml"><span class="yx-let">' + (i + 1) + '</span>' + (l.image ? '<img src="' + esc(l.image) + '" alt=""' + lazy + '>' : '') + '<span>' + esc(l.text) + '</span></div><span class="yx-marrow yl-dir">' + ic('arrow-right') + '</span>');
				var s = el('select', 'yx-input');
				s.appendChild(new Option(t.pick, ''));
				q.right.forEach(function (r) { s.appendChild(new Option(r.text, r.id)); });
				s.value = v[l.id] || '';
				s.setAttribute('aria-label', l.text);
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
					var li = el('li', 'yx-oi', '<span class="yx-grip">' + ic('grip-vertical') + '</span><span class="yx-let">' + (i + 1) + '</span>' + (it.image ? '<img src="' + esc(it.image) + '" alt=""' + lazy + '>' : '') + '<span class="yx-otx">' + esc(it.text) + '</span>');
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
			var d = el('div', 'yx-rate yx-r-' + q.style);
						var row = el('div', 'yx-rrow');
			for (var i = 1; i <= q.scale; i++) {
				(function (n) {
					var label = q.style === 'stars' ? ic('star-fill') : (q.style === 'emoji' ? ic('sentiment-' + (1 + Math.min(4, Math.round((n - 1) * 4 / Math.max(1, q.scale - 1))))) : String(n));
					var b = el('button', 'yx-star', label);
					b.type = 'button';
					b.setAttribute('aria-label', String(n));
					b.onclick = function () { setV(q, n); paint(); };
					row.appendChild(b);
				})(i);
			}
			function paint() { $$('.yx-star', row).forEach(function (b, i) { b.classList.toggle('on', q.style === 'stars' ? i < q.v : i + 1 === +q.v); b.setAttribute('aria-pressed', i + 1 === +q.v ? 'true' : 'false'); }); }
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
		if (bar) { bar.style.width = (nums.length ? done * 100 / nums.length : 0) + '%'; }
		var cur = pages[page].map(function (q) { return q.id; });
		var h = '';
		if (X.nav_map) {
			h += '<div class="yx-shd"><b>' + esc(t.questions) + '</b><span>' + esc(fmt(t.answeredOf, done, nums.length)) + '</span></div><div class="yx-map">';
			nums.forEach(function (q) {
				var cls = cur.indexOf(q.id) > -1 ? 'cur' : (answered(q) ? 'ans' : '');
				h += '<button type="button" class="' + cls + (q.flag ? ' flag' : '') + '" data-go="' + q.id + '"' + (!X.allow_back && pageOf(q.id) < page ? ' disabled' : '') + ' aria-label="' + esc(t.question + ' ' + q.num) + '">' + q.num + '</button>';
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
			tm.setAttribute('aria-label', clock(show));
		}
		if (left !== null && left <= 0) { finish(true); return; }
		if (qLeft !== null && qLeft <= 0) {
			qEndAt = 0;
			pageGone[page] = true;
			if (page < pages.length - 1) { go(page + 1); } else { finish(true); }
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

	/* -------------------------------------------------------------- finish */

	function confirmFinish() {
		var left = numbered().filter(function (q) { return !answered(q); }).length;
		modal(left ? fmt(t.unanswered, left) : t.confirm, function () { finish(false); });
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

	function finish(timeout) {
		if (finishing) { return; }
		finishing = true;
		clearTimeout(saveTimer);
		var cover = el('div', 'yx-cover', '<div class="yx-spin"></div><p>' + esc(timeout ? t.timeUp : t.saving) + '</p>');
		document.body.appendChild(cover);
		var all = {};
		S.questions.forEach(function (q) { if (dirty[q.id]) { all[q.id] = dirty[q.id]; } });
		api('finish', { token: S.token, answers: all, timeout: timeout ? 1 : 0 }).then(function (r) {
			dirty = {};
			if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
			leave(r.result);
		}).catch(function (e) {
			finishing = false;
			cover.remove();
			if (e.status === 404) { reloadState(); }
			dirty = Object.assign(all, dirty);
			if (e.data && e.data.question) { go(pageOf(+e.data.question)); }
			toast(e.message);
		});
	}

	function toast(msg) {
		var x = el('div', 'yx-toast', esc(msg));
		x.setAttribute('role', 'alert');
		document.body.appendChild(x);
		setTimeout(function () { x.classList.add('out'); setTimeout(function () { x.remove(); }, 400); }, 4200);
	}
})();
