/**
 * Flora Admin › Demo: the template gallery. Picking a template brings its
 * colours, name and numbers to the import panel; the previews scroll through
 * the home page on hover and lean towards the pointer; the import (or the
 * removal) runs step by step through admin-ajax while the picked template is
 * drawn in on its card. Vanilla JS, no build step.
 */
(function () {
	'use strict';

	var C = window.yfDemo;
	var root = document.querySelector('[data-yf-demo]');
	if (!C || !root || !window.fetch || !window.FormData) {
		return;
	}

	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
	var cards = Array.prototype.slice.call(root.querySelectorAll('.yf-dg__card'));
	var startBtn = root.querySelector('[data-yf-demo-start]');
	var removeBtn = root.querySelector('[data-yf-demo-remove]');
	var form = root.querySelector('[data-yf-dg-form]');
	var box = root.querySelector('[data-yf-demo-progress]');
	var bar = root.querySelector('[data-yf-demo-bar]');
	var fill = bar ? bar.querySelector('span') : null;
	var pctEl = root.querySelector('[data-yf-dg-pct]');
	var runK = root.querySelector('[data-yf-dg-run-k]');
	var now = root.querySelector('[data-yf-demo-now]');
	var stepsList = root.querySelector('[data-yf-demo-steps]');
	var notes = root.querySelector('[data-yf-demo-notes]');
	var end = root.querySelector('[data-yf-dg-end]');
	var back = root.querySelector('[data-yf-dg-back]');
	var bandName = root.querySelector('[data-yf-dg-name]');
	var srTitle = root.querySelector('[data-yf-dg-title]');
	var btnLabel = root.querySelector('[data-yf-dg-btn]');
	var facts = root.querySelector('[data-yf-dg-facts]');
	var dlg = root.querySelector('[data-yf-dg-dialog]');
	var running = false;
	var tpl = '';
	var shown = 0;

	function t(key) {
		return (C.i18n && C.i18n[key]) || '';
	}

	function fmt(s) {
		var args = Array.prototype.slice.call(arguments, 1), i = 0;
		return String(s || '').replace(/%(?:(\d+)\$)?[sd]/g, function (m, n) {
			var v = n ? args[n - 1] : args[i++];
			return v === undefined ? '' : String(v);
		});
	}

	function scopeNow() {
		var r = root.querySelector('input[name="yf_demo_scope"]:checked');
		return r ? r.value : 'all';
	}

	function restart(el, cls) {
		el.classList.remove(cls);
		void el.offsetWidth;
		el.classList.add(cls);
	}

	// ---------- numbers ----------
	function countTo(el, to) {
		var from = parseInt(el.textContent.replace(/\D/g, ''), 10) || 0;
		var token = (el.yfCount || 0) + 1;
		el.yfCount = token;
		if (reduce || from === to) {
			el.textContent = String(to);
			return;
		}
		var t0 = null;
		var tick = function (ts) {
			if (el.yfCount !== token) { return; }
			t0 = t0 || ts;
			var p = Math.min(1, (ts - t0) / 700);
			el.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
			if (p < 1) { window.requestAnimationFrame(tick); }
		};
		window.requestAnimationFrame(tick);
	}

	function drawFacts() {
		var g = C.tpls[tpl] || {};
		var s = (g.scopes || {})[scopeNow()];
		var f = s ? s.facts : {};
		var k = 0;
		Array.prototype.forEach.call(facts.querySelectorAll('[data-fact]'), function (el) {
			var n = parseInt(f[el.getAttribute('data-fact')], 10) || 0;
			el.hidden = !n;
			if (!n) { return; }
			el.style.animationDelay = (k++ * 60) + 'ms';
			el.style.animation = 'none';
			void el.offsetWidth;
			el.style.animation = '';
			countTo(el.querySelector('b'), n);
		});
	}

	// ---------- the dock (narrow screens: the panel sits below the gallery) ----------
	var dock = root.querySelector('[data-yf-dg-dock]');
	var dockName = root.querySelector('[data-yf-dg-dock-name]');
	var dockScope = root.querySelector('[data-yf-dg-dock-scope]');
	var dockBtn = root.querySelector('[data-yf-dg-dock-go]');
	var dockLabel = root.querySelector('[data-yf-dg-dock-btn]');
	function drawDock() {
		if (!dock) { return; }
		var g = C.tpls[tpl] || {};
		if (dockName) {
			dockName.textContent = g.name || '';
			dockName.className = 'yf-dg__dock-name' + (g.font ? ' yf-dg__name--' + g.font : '');
		}
		if (dockLabel) { dockLabel.textContent = fmt(t('importBtn'), g.label || ''); }
		var r = root.querySelector('input[name="yf_demo_scope"]:checked');
		var b = r && r.parentNode ? r.parentNode.querySelector('.yf-dg__scope-t b') : null;
		if (dockScope) { dockScope.textContent = b ? b.textContent : ''; }
		if (dockBtn) { dockBtn.disabled = !startBtn || startBtn.disabled; }
	}

	// ---------- picking a template ----------
	function pick(key, first) {
		var g = C.tpls[key];
		if (!g) { return; }
		tpl = key;
		cards.forEach(function (c) { c.classList.toggle('is-picked', c.getAttribute('data-tpl') === key); });
		root.style.setProperty('--tpl', g.c[0]);
		root.style.setProperty('--tpl-d', g.c[1]);
		root.style.setProperty('--tpl-d2', g.c[2]);
		if (srTitle) { srTitle.textContent = fmt(t('importTitle'), g.label); }
		if (btnLabel) { btnLabel.textContent = fmt(t('importBtn'), g.label); }
		if (bandName) {
			bandName.textContent = g.name;
			bandName.className = 'yf-dg__band-name' + (g.font ? ' yf-dg__name--' + g.font : '');
			if (!first && !reduce) { restart(bandName, 'is-swap'); }
		}
		var scopes = g.scopes || {};
		var keep = '';
		Array.prototype.forEach.call(root.querySelectorAll('input[name="yf_demo_scope"]'), function (r) {
			r.disabled = !scopes[r.value] || (C.noWc && r.value === 'shop');
			if (r.checked && !r.disabled) { keep = r.value; }
		});
		if (!keep) {
			Array.prototype.some.call(root.querySelectorAll('input[name="yf_demo_scope"]'), function (r) {
				if (!r.disabled) { r.checked = true; return true; }
				return false;
			});
		}
		if (startBtn) { startBtn.disabled = running || !Object.keys(scopes).length; }
		if (!first) { drawFacts(); }
		drawDock();
	}

	root.addEventListener('change', function (e) {
		var el = e.target;
		if (running || !el || el.type !== 'radio') { return; }
		if (el.name === 'yf_demo_tpl') { pick(el.value, false); }
		if (el.name === 'yf_demo_scope') { drawFacts(); drawDock(); }
	});

	var panelEl = root.querySelector('[data-yf-dg-panel]');
	if (dock && panelEl && 'IntersectionObserver' in window) {
		new window.IntersectionObserver(function (en) {
			dock.classList.toggle('is-away', en[0].isIntersecting);
		}, { threshold: 0.12 }).observe(panelEl);
	}
	if (dockBtn && startBtn) {
		dockBtn.addEventListener('click', function () {
			if (!startBtn.disabled) { startBtn.click(); }
		});
	}

	// ---------- previews: scroll on hover, lean towards the pointer ----------
	function measure() {
		Array.prototype.forEach.call(root.querySelectorAll('.yf-dg__view img'), function (img) {
			var view = img.parentNode;
			var shift = Math.max(0, img.offsetHeight - view.clientHeight);
			img.style.setProperty('--shift', shift + 'px');
			img.style.setProperty('--dur', Math.max(3, Math.min(9, shift / 170)).toFixed(2) + 's');
		});
	}
	Array.prototype.forEach.call(root.querySelectorAll('.yf-dg__view img'), function (img) {
		if (!img.complete) { img.addEventListener('load', measure); }
	});
	measure();
	if (window.ResizeObserver) {
		new window.ResizeObserver(measure).observe(root.querySelector('.yf-dg__gallery') || root);
	} else {
		window.addEventListener('resize', measure);
	}

	if (fine && !reduce) {
		cards.forEach(function (card) {
			var stage = card.querySelector('.yf-dg__stage');
			var raf = 0, x = 0, y = 0;
			var apply = function () {
				raf = 0;
				card.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%');
				card.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
				card.style.setProperty('--px', (x * -10).toFixed(1) + 'px');
				card.style.setProperty('--py', (y * -6).toFixed(1) + 'px');
				card.style.setProperty('--qx', (x * 14).toFixed(1) + 'px');
				card.style.setProperty('--qy', (y * 10).toFixed(1) + 'px');
			};
			card.addEventListener('pointermove', function (e) {
				var r = stage.getBoundingClientRect();
				x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
				y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
				if (!raf) { raf = window.requestAnimationFrame(apply); }
			});
			card.addEventListener('pointerleave', function () {
				x = 0; y = 0;
				if (!raf) { raf = window.requestAnimationFrame(apply); }
			});
		});
	}

	// ---------- talking to the server ----------
	function post(data) {
		var fd = new FormData();
		fd.append('nonce', C.nonce);
		Object.keys(data).forEach(function (k) {
			fd.append(k, data[k]);
		});
		return fetch(C.ajax, { method: 'POST', credentials: 'same-origin', body: fd })
			.then(function (r) {
				return r.json().catch(function () {
					throw new Error(r.status + ' ' + r.statusText);
				});
			})
			.then(function (json) {
				if (!json || !json.success) {
					var msg = json && json.data && json.data.message ? json.data.message : t('failed');
					throw new Error(msg);
				}
				return json.data;
			});
	}

	// ---------- the confirm ----------
	function ask(kind, then) {
		var g = C.tpls[tpl] || {};
		var title = kind === 'remove' ? t('askRemove') : fmt(t('askImport'), g.label);
		var lines = [];
		if (kind === 'remove') {
			lines.push(t('confirmRemove'));
		} else {
			if (scopeNow() !== 'shop') { lines.push(fmt(t('becomes'), g.label)); }
			lines.push(t('askImportP'));
		}
		if (!dlg || typeof dlg.showModal !== 'function') {
			if (window.confirm(title + '\n\n' + lines.join('\n'))) { then(); }
			return;
		}
		dlg.classList.toggle('is-remove', kind === 'remove');
		dlg.querySelector('[data-yf-dg-dlg-t]').textContent = title;
		var body = dlg.querySelector('[data-yf-dg-dlg-p]');
		body.textContent = '';
		lines.forEach(function (l) {
			var p = document.createElement('p');
			p.textContent = l;
			body.appendChild(p);
		});
		dlg.querySelector('[data-yf-dg-dlg-yes]').textContent = kind === 'remove' ? t('yesRemove') : t('yesImport');
		dlg.returnValue = '';
		var done = function () {
			dlg.removeEventListener('close', done);
			if (dlg.returnValue === 'yes') { then(); }
		};
		dlg.addEventListener('close', done);
		dlg.showModal();
	}

	// ---------- progress ----------
	function setBusy(on) {
		running = on;
		if (startBtn) { startBtn.disabled = on; }
		if (removeBtn) { removeBtn.disabled = on; }
		if (dockBtn) { dockBtn.disabled = on; }
		root.classList.toggle('is-running', on);
		root.setAttribute('aria-busy', on ? 'true' : 'false');
		Array.prototype.forEach.call(root.querySelectorAll('input[name="yf_demo_tpl"]'), function (r) { r.disabled = on; });
	}

	function setPct(pct, card) {
		pct = Math.max(0, Math.min(100, Math.round(pct)));
		if (fill) { fill.style.inlineSize = pct + '%'; }
		if (bar) { bar.setAttribute('aria-valuenow', String(pct)); }
		if (pctEl && pct !== shown) { countTo(pctEl, pct); shown = pct; }
		if (card) { card.style.setProperty('--p', String(pct / 100)); }
	}

	function say(text) {
		if (now) { now.textContent = text; }
	}

	function note(text, kind) {
		if (!notes || !text) { return; }
		var li = document.createElement('li');
		li.textContent = text;
		if (kind) { li.className = 'is-' + kind; }
		notes.appendChild(li);
	}

	function drawSteps(plan) {
		stepsList.textContent = '';
		plan.forEach(function (s) {
			var li = document.createElement('li');
			li.setAttribute('data-step', s.id);
			li.textContent = s.label;
			stepsList.appendChild(li);
		});
	}

	function markStep(id, state) {
		var li = stepsList.querySelector('[data-step="' + id + '"]');
		if (li) { li.className = 'is-' + state; }
	}

	function units(s) {
		return Math.max(1, Math.ceil(s.total / Math.max(1, s.batch)));
	}

	function openRun(kind) {
		root.classList.remove('is-done', 'is-failed');
		form.hidden = true;
		box.hidden = false;
		end.hidden = true;
		notes.textContent = '';
		stepsList.textContent = '';
		shown = -1;
		setPct(0);
		if (runK) { runK.textContent = kind === 'remove' ? t('removing') : t('building'); }
		var at = panelEl ? panelEl.getBoundingClientRect().top : 0;
		if (panelEl && (at < 0 || at > window.innerHeight * 0.5)) { panelEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
	}

	function finish(ok, card) {
		setBusy(false);
		root.classList.add(ok ? 'is-done' : 'is-failed');
		end.hidden = false;
		if (card) {
			card.classList.remove('is-building');
			if (ok) { restart(card, 'is-built'); }
		}
	}

	function runImport() {
		var g = C.tpls[tpl];
		var s = g && g.scopes ? g.scopes[scopeNow()] : null;
		var plan = s && C.plans ? C.plans[s.mode] || [] : [];
		if (!plan.length || running) { return; }
		var mode = s.mode;
		var card = root.querySelector('.yf-dg__card.is-picked');
		var total = plan.reduce(function (n, st) { return n + units(st); }, 0);
		var done = 0;
		var i = 0;
		setBusy(true);
		openRun('import');
		drawSteps(plan);
		if (card) {
			card.classList.remove('is-built');
			card.style.setProperty('--p', '0');
			card.classList.add('is-building');
		}

		function next(offset) {
			if (i >= plan.length) {
				setPct(100, card);
				if (runK) { runK.textContent = t('ready'); }
				say(t('imported'));
				finish(true, card);
				if (removeBtn) { removeBtn.disabled = false; removeBtn.hidden = false; }
				return;
			}
			var st = plan[i];
			markStep(st.id, 'run');
			say(fmt(t('stepOf'), i + 1, plan.length) + ' · ' + st.label + (st.total > 1 ? ' — ' + Math.min(st.total, offset + st.batch) + ' / ' + st.total : ' — ' + t('working')));
			post({ action: 'yf_demo_step', mode: mode, step: st.id, offset: offset })
				.then(function (r) {
					(r.notes || []).forEach(function (n) { note(n, 'w'); });
					done += 1;
					setPct(done / total * 100, card);
					if (r.next >= 0) {
						next(r.next);
					} else {
						markStep(st.id, 'done');
						i += 1;
						next(0);
					}
				})
				.catch(function (e) {
					markStep(st.id, 'bad');
					say(t('failed'));
					note(e.message, 'bad');
					finish(false, card);
				});
		}
		next(0);
	}

	function runRemove() {
		if (running) { return; }
		setBusy(true);
		// The removal is not about one template: the band says what is going on.
		root.classList.add('is-removing');
		var bandK = root.querySelector('[data-yf-dg-band-k]');
		if (bandK) { bandK.textContent = t('removeK'); }
		if (bandName) {
			bandName.textContent = t('demo');
			bandName.className = 'yf-dg__band-name is-plain';
		}
		openRun('remove');
		say(t('removing'));
		var first = 0;

		function next() {
			post({ action: 'yf_demo_remove' })
				.then(function (r) {
					if (!first) { first = r.removed + r.remaining; }
					setPct(first ? (first - r.remaining) / first * 100 : 100);
					if (r.done) {
						setPct(100);
						say(t('nothingYet'));
						finish(true, null);
						if (runK) { runK.textContent = t('removed'); }
						if (removeBtn) { removeBtn.hidden = true; }
						return;
					}
					if (first) { say(String(first - r.remaining) + ' / ' + String(first)); }
					next();
				})
				.catch(function (e) {
					say(t('failed'));
					note(e.message, 'bad');
					finish(false, null);
				});
		}
		next();
	}

	if (startBtn) { startBtn.addEventListener('click', function () { if (!running) { ask('import', runImport); } }); }
	if (removeBtn) { removeBtn.addEventListener('click', function () { if (!running) { ask('remove', runRemove); } }); }
	if (back) { back.addEventListener('click', function () { window.location.reload(); }); }
	window.addEventListener('beforeunload', function (e) {
		if (running) {
			e.preventDefault();
			e.returnValue = t('leave');
			return t('leave');
		}
	});

	// ---------- start ----------
	var first = root.querySelector('input[name="yf_demo_tpl"]:checked');
	if (first) { pick(first.value, true); }
}());
