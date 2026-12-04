/* Yalla Exams: the result page (share, rating and reviews, answer toggle, coupon, redirect). */
(function () {
	'use strict';
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

	// Rich text from the server is filtered there (wp_kses); this keeps only harmless tags and attributes.
	var OK_TAGS = /^(P|BR|B|STRONG|I|EM|U|SPAN|DIV|UL|OL|LI|A|MARK|SMALL|H3|H4)$/;
	function rich(html) {
		var tpl = document.createElement('template');
		tpl.innerHTML = String(html == null ? '' : html); // dom-sink-ok: inert template, cleaned below before use
		(function clean(node) {
			Array.prototype.slice.call(node.children).forEach(function (n) {
				if (!OK_TAGS.test(n.tagName)) { n.replaceWith(document.createTextNode(n.textContent)); return; }
				Array.prototype.slice.call(n.attributes).forEach(function (at) {
					var name = at.name.toLowerCase(), v = at.value.trim();
					var keep = name === 'class' || name === 'dir' || name === 'lang' || (name === 'href' && /^(https?:|\/|#)/i.test(v) && !/^\/\//.test(v));
					if (!keep) { n.removeAttribute(at.name); }
				});
				if (n.tagName === 'A') { n.setAttribute('rel', 'noopener nofollow'); n.setAttribute('target', '_blank'); }
				clean(n);
			});
		})(tpl.content);
		return tpl.content;
	}

	function post(url, nonce, data) {
		return fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce }, body: JSON.stringify(data) })
			.then(function (r) { return r.json().then(function (j) { if (!r.ok) { throw j; } return j; }); });
	}

	/* Share: the device's share sheet, else copy the link. */
	var sh = $('[data-yx-share]');
	if (sh) {
		sh.addEventListener('click', function () {
			var d = { title: document.title, text: sh.getAttribute('data-text'), url: sh.getAttribute('data-url') }, note = $('.yx-share-note');
			if (navigator.share) { navigator.share(d).catch(function () {}); return; }
			var done = function () { if (note) { note.textContent = note.getAttribute('data-copied') || ''; note.hidden = false; } };
			if (navigator.clipboard) { navigator.clipboard.writeText(d.text + ' ' + d.url).then(done, function () {}); }
		});
	}

	/* Coupon: copy. */
	$$('[data-yx-copy]').forEach(function (b) {
		b.addEventListener('click', function () {
			var src = $('[data-yx-copy-src]');
			if (src && navigator.clipboard) { navigator.clipboard.writeText(src.textContent).then(function () { b.classList.add('done'); }); }
		});
	});

	/* Results › Show/hide toggle of the answers. */
	var tg = $('[data-yx-toggle]');
	if (tg) {
		tg.addEventListener('click', function () {
			var list = document.getElementById(tg.getAttribute('aria-controls')), on = tg.getAttribute('aria-checked') !== 'true';
			tg.setAttribute('aria-checked', on ? 'true' : 'false');
			if (list) { list.hidden = !on; }
		});
	}

	/* Rating, thank-you, latest reviews and "load more". */
	var box = $('[data-yx-rate]');
	var T = {};
	try { T = JSON.parse(box ? box.getAttribute('data-t') : '{}') || {}; } catch (e) { T = {}; }
	function review(rv) {
		var a = document.createElement('article'), hd = document.createElement('div'), b = document.createElement('b'), st = document.createElement('span'), tm = document.createElement('time');
		a.className = 'yx-review';
		b.textContent = rv.name;
		st.className = 'yx-stars-s';
		st.setAttribute('role', 'img');
		st.setAttribute('aria-label', rv.stars + ' / 5');
		st.textContent = '';
		for (var i = 0; i < 5; i++) { var s = document.createElement('i'); s.className = 'yx-dot' + (i < rv.stars ? ' on' : ''); st.appendChild(s); }
		tm.textContent = rv.date;
		hd.appendChild(b); hd.appendChild(st); hd.appendChild(tm);
		a.appendChild(hd);
		if (rv.text) { var p = document.createElement('p'); p.textContent = rv.text; a.appendChild(p); }
		return a;
	}
	var f = box && $('form', box);
	if (f) {
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			var err = $('.yx-err', f), btn = $('button[type=submit]', f), fd = new FormData(f);
			if (!fd.get('stars')) { var r1 = $('input[name=stars]', f); if (r1) { r1.focus(); } return; }
			btn.disabled = true; err.hidden = true;
			post(box.getAttribute('data-rest') + 'rate', box.getAttribute('data-nonce'), { token: box.getAttribute('data-yx-rate'), stars: parseInt(fd.get('stars'), 10) || 0, comment: fd.get('comment') || '', anonymous: fd.get('anonymous') ? 1 : 0 })
				.then(function (j) {
					var done = $('[data-yx-rate-done]', box);
					f.remove();
					if (done) {
						done.textContent = '';
						done.appendChild(rich(j.thanks));
						if (j.summary && j.summary.average !== null) {
							var p = document.createElement('p'); p.className = 'yx-avg-rate';
							var bb = document.createElement('b'); bb.textContent = String(j.summary.average);
							var sp = document.createElement('span'); sp.textContent = (T.avg || '') + ' · ' + j.summary.count;
							p.appendChild(bb); p.appendChild(sp); done.appendChild(p);
						}
						done.hidden = false;
						done.setAttribute('tabindex', '-1');
						done.focus();
					}
					var list = $('[data-yx-reviews]', box);
					if (list && j.reviews) {
						$$('.yx-review', list).forEach(function (n) { n.remove(); });
						var more = $('[data-yx-more-reviews]', list);
						j.reviews.forEach(function (rv) { list.insertBefore(review(rv), more); });
						list.hidden = false;
					}
				})
				.catch(function (j) { btn.disabled = false; err.textContent = (j && j.message) || T.failed; err.hidden = false; });
		});
	}
	var more = box && $('[data-yx-more-reviews]', box);
	if (more) {
		more.addEventListener('click', function () {
			var off = parseInt(more.getAttribute('data-offset'), 10) || 0;
			more.disabled = true;
			fetch(box.getAttribute('data-rest') + 'reviews?exam=' + encodeURIComponent(box.getAttribute('data-exam')) + '&offset=' + off, { credentials: 'same-origin' })
				.then(function (r) { return r.json(); })
				.then(function (j) {
					(j.reviews || []).forEach(function (rv) { more.parentNode.insertBefore(review(rv), more); });
					more.setAttribute('data-offset', String(off + (j.reviews || []).length));
					more.disabled = false;
					if (!j.more) {
						var p = document.createElement('p'); p.className = 'yx-mut'; p.textContent = T.none || '';
						more.replaceWith(p);
					}
				})
				.catch(function () { more.disabled = false; });
		});
	}

	/* Trainings: a guest's questions still to master stay in this browser. */
	var tr = $('[data-yx-training]');
	if (tr) {
		try {
			var left = JSON.parse(tr.getAttribute('data-yx-training') || '[]');
			var key = 'yx_training_' + tr.getAttribute('data-exam');
			if (left.length) { localStorage.setItem(key, JSON.stringify(left)); } else { localStorage.removeItem(key); }
		} catch (e) {}
	}

	/* Redirect after the result (exam, score range or condition), with its countdown. */
	var go = $('[data-yx-redirect]');
	if (go) {
		var url = go.getAttribute('data-yx-redirect'), delay = parseInt(go.getAttribute('data-yx-delay'), 10) || 0, note = $('[data-yx-redirect-note]');
		var u = null;
		try { u = new URL(url, location.href); } catch (e) { u = null; }
		if (u && /^https?:$/.test(u.protocol)) {
			var before = note ? (note.getAttribute('data-before') || '') : '';
			var paint = function () { if (note) { note.textContent = (before ? before + ' ' : '') + '00:' + String(Math.max(0, delay)).padStart(2, '0'); } };
			paint();
			var t = setInterval(function () {
				delay--;
				paint();
				if (delay <= 0) { clearInterval(t); (window.top || window).location.assign(u.href); }
			}, 1000);
			if (delay <= 0) { clearInterval(t); (window.top || window).location.assign(u.href); }
		}
	}

	// Just finished (player.js hands it over): "yalla-exams:finished" for popups on this page.
	(function () {
		var d = null;
		try { d = JSON.parse(sessionStorage.getItem('yx_finished') || 'null'); sessionStorage.removeItem('yx_finished'); } catch (e) { d = null; }
		if (!d || typeof d !== 'object') { return; }
		var detail = { exam: +d.exam || 0, attempt: +d.attempt || 0, passed: typeof d.passed === 'boolean' ? d.passed : null, score: typeof d.score === 'number' ? d.score : null };
		var fire = function () { document.dispatchEvent(new CustomEvent('yalla-exams:finished', { detail: detail })); };
		// After the page's other scripts have added their listeners.
		if (document.readyState === 'complete') { setTimeout(fire, 0); } else { window.addEventListener('load', fire); }
	})();

	// Inside [yalla_exam]: tell the page our height.
	if (document.body.classList.contains('yx-embedded') && window.parent !== window) {
		var tell = function () { try { window.parent.postMessage({ yl: 'exam', h: Math.ceil(document.documentElement.scrollHeight) }, location.origin); } catch (e) {} };
		tell();
		if (window.ResizeObserver) { new ResizeObserver(tell).observe(document.body); }
	}
})();
