/**
 * Flora Admin › Demo: runs the import (or the removal) step by step through
 * admin-ajax and shows the progress. Vanilla JS, no build step.
 */
(function () {
	'use strict';

	var C = window.yfDemo;
	var root = document.querySelector('[data-yf-demo]');
	if (!C || !root || !window.fetch || !window.FormData) {
		return;
	}

	var startBtn = root.querySelector('[data-yf-demo-start]');
	var removeBtn = root.querySelector('[data-yf-demo-remove]');
	var box = root.querySelector('[data-yf-demo-progress]');
	var bar = root.querySelector('[data-yf-demo-bar]');
	var fill = bar ? bar.querySelector('span') : null;
	var now = root.querySelector('[data-yf-demo-now]');
	var stepsList = root.querySelector('[data-yf-demo-steps]');
	var notes = root.querySelector('[data-yf-demo-notes]');
	var running = false;

	function t(key) {
		return (C.i18n && C.i18n[key]) || '';
	}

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

	function setBusy(on) {
		running = on;
		if (startBtn) { startBtn.disabled = on; }
		if (removeBtn) { removeBtn.disabled = on; }
		root.setAttribute('aria-busy', on ? 'true' : 'false');
	}

	function setPct(pct) {
		pct = Math.max(0, Math.min(100, Math.round(pct)));
		if (fill) { fill.style.inlineSize = pct + '%'; }
		if (bar) { bar.setAttribute('aria-valuenow', String(pct)); }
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

	function mode() {
		var r = root.querySelector('input[name="yf_demo_mode"]:checked');
		return r ? r.value : 'all';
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

	function runImport() {
		var m = mode();
		var plan = (C.plans && C.plans[m]) || [];
		if (!plan.length || running) { return; }
		if (!window.confirm(t('confirmImport'))) { return; }
		var total = plan.reduce(function (n, s) { return n + units(s); }, 0);
		var done = 0;
		var i = 0;
		box.hidden = false;
		notes.textContent = '';
		drawSteps(plan);
		setPct(0);
		setBusy(true);

		function next(offset) {
			if (i >= plan.length) {
				setPct(100);
				say(t('imported'));
				note(t('imported'), 'ok');
				setBusy(false);
				if (removeBtn) { removeBtn.disabled = false; }
				return;
			}
			var s = plan[i];
			markStep(s.id, 'run');
			say(s.label + ' — ' + t('working') + (s.total > 1 ? ' ' + Math.min(s.total, offset + s.batch) + ' / ' + s.total : ''));
			post({ action: 'yf_demo_step', mode: m, step: s.id, offset: offset })
				.then(function (r) {
					(r.notes || []).forEach(function (n) { note(n, 'w'); });
					done += 1;
					setPct(done / total * 100);
					if (r.next >= 0) {
						next(r.next);
					} else {
						markStep(s.id, 'done');
						i += 1;
						next(0);
					}
				})
				.catch(function (e) {
					markStep(s.id, 'bad');
					say(t('failed'));
					note(e.message, 'bad');
					setBusy(false);
				});
		}
		next(0);
	}

	function runRemove() {
		if (running) { return; }
		if (!window.confirm(t('confirmRemove'))) { return; }
		box.hidden = false;
		notes.textContent = '';
		stepsList.textContent = '';
		setPct(0);
		setBusy(true);
		say(t('removing'));
		var first = 0;

		function next() {
			post({ action: 'yf_demo_remove' })
				.then(function (r) {
					if (!first) { first = r.removed + r.remaining; }
					setPct(first ? (first - r.remaining) / first * 100 : 100);
					if (r.done) {
						setPct(100);
						say(t('removed'));
						note(t('removed'), 'ok');
						setBusy(false);
						if (removeBtn) { removeBtn.disabled = true; }
						return;
					}
					next();
				})
				.catch(function (e) {
					say(t('failed'));
					note(e.message, 'bad');
					setBusy(false);
				});
		}
		next();
	}

	if (startBtn) { startBtn.addEventListener('click', runImport); }
	if (removeBtn) { removeBtn.addEventListener('click', runRemove); }
	window.addEventListener('beforeunload', function (e) {
		if (running) {
			e.preventDefault();
			e.returnValue = t('leave');
			return t('leave');
		}
	});
}());
