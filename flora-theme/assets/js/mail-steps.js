/**
 * The email studio, what surrounds the page: the bar at the top, who receives
 * the email, when it leaves, the previews and the test. It puts the whole
 * screen together and starts it.
 */
(function () {
	'use strict';
	var S = window.yfStudio, K = window.yfKit, at = document.getElementById('yf-cmp');
	if (!S || !S.workshop || !at) {
		return;
	}
	var C = K.C, O = C.studio, h = K.h, t = K.t, tn = K.tn, icon = K.icon, svg = K.svg, num = K.num;
	var own = S.kind === 'design', steps = {}, bar, mac = /Mac|iP(hone|ad|od)/.test(navigator.platform || '');
	var MOD = mac ? '⌘' : 'Ctrl';

	function langName(l) {
		return C.langs[l].name;
	}

	/* ------------------------------------------------------ the bar on top */

	function topBar() {
		var name, state, tabs, undo, redo, next, room;

		room = h('span', { cls: 'ys-name', 'data-v': S.name });
		name = h('input', { type: 'text', cls: 'ym-own', dir: 'auto', maxlength: 180, value: S.name, 'aria-label': t('name'), title: t('name_hint'), readonly: S.locked || null, oninput: function () {
			room.setAttribute('data-v', name.value);
			if (name.value.trim() !== '') {
				S.name = name.value.trim();
				S.dirty('name');
			}
		}, onblur: function () {
			name.value = S.name;
			room.setAttribute('data-v', S.name);
		}, onkeydown: function (e) {
			if (e.key === 'Enter' || e.key === 'Escape') {
				name.blur();
			}
		} });
		room.appendChild(name);

		state = h('button', { type: 'button', cls: 'ys-state', onclick: function () {
			S.save().catch(function () { /* It says so itself. */ });
		} });
		function saying() {
			var x = { saved: ['check', 'saved_all'], due: ['ellipsis', 'saving'], busy: ['refresh-cw', 'saving'], failed: ['triangle-alert', 'not_saved'] }[S.saved];
			state.className = 'ys-state is-' + S.saved;
			K.empty(state);
			K.add(state, [icon(x[0], 16), h('span', { text: t(x[1]) })]);
		}
		S.on('saved', saying);
		saying();

		undo = K.button({ icon: 'undo', label: t('undo') + ' (' + MOD + '+Z)', cls: 'ys-tool', size: 20, go: S.undo });
		redo = K.button({ icon: 'redo', label: t('redo') + ' (' + MOD + '+Shift+Z)', cls: 'ys-tool', size: 20, go: S.redo });
		function able() {
			undo.disabled = !S.can().undo;
			redo.disabled = !S.can().redo;
		}
		S.on('history', able);
		able();

		tabs = own ? null : h('nav', { cls: 'ys-steps', 'aria-label': t('steps') }, [['design', 'step_design', 'brush'], ['people', 'step_people', 'users'], ['send', 'step_send', 'send']].map(function (x, i) {
			return h('button', { type: 'button', 'data-s': x[0], onclick: function () {
				step(x[0]);
			} }, [h('i', { text: num(i + 1) }), icon(x[2], 18), h('span', { text: t(x[1]) })]);
		}));

		next = h('button', { type: 'button', cls: 'yl-btn brand ys-next', onclick: function () {
			if (own) {
				K.working(next, S.save().then(function () {
					return K.post('create', { from: 'design:' + S.id });
				})).then(function (r) {
					K.go(r.url);
				}, K.wrong);
			} else {
				step(S.step === 'design' ? 'people' : 'send');
			}
		} });

		bar = h('header', { cls: 'ys-top' }, [
			h('div', { cls: 'ys-top-a' }, [
				h('a', { cls: 'ys-tool ys-back', href: K.safeUrl(own ? C.urls.designs : C.urls.list), 'aria-label': own ? t('all_designs') : t('all_emails'), title: own ? t('all_designs') : t('all_emails'), onclick: function (e) {
					var a = e.currentTarget;
					if (S.saved !== 'saved' && !S.locked && !e.ctrlKey && !e.metaKey) {
						e.preventDefault();
						S.save().then(function () {
							K.go(a.href);
						}, function () { /* It stays here with what is not saved. */ });
					}
				} }, [icon('arrow-left', 21)]),
				room, S.locked ? null : state
			]),
			tabs,
			h('div', { cls: 'ys-top-z' }, [
				h('span', { cls: 'ys-pair ys-of-design' }, [undo, redo]),
				K.button({ icon: 'eye', label: t('preview'), cls: 'ys-tool', size: 20, go: preview }),
				K.button({ icon: 'mail-send', label: t('test'), cls: 'ys-tool', size: 20, go: test }),
				h('button', { type: 'button', cls: 'ys-tool', 'aria-label': t('more'), title: t('more'), 'aria-haspopup': 'menu', onclick: function (e) {
					more(e.currentTarget);
				} }, [icon('ellipsis', 21)]),
				next
			])
		]);

		bar.sync = function () {
			K.empty(next);
			next.hidden = !own && S.step === 'send';
			K.add(next, own ? [icon('mail', 18), h('span', { text: t('use_in_email') })] : [h('span', { text: t(S.step === 'design' ? 'step_people' : 'step_send') }), icon('arrow-right', 18)]);
			if (tabs) {
				[].forEach.call(tabs.children, function (b) {
					var on = b.getAttribute('data-s') === S.step;
					b.classList.toggle('on', on);
					if (on) {
						b.setAttribute('aria-current', 'step');
					} else {
						b.removeAttribute('aria-current');
					}
				});
			}
		};
		return bar;
	}

	function more(b) {
		var theme = document.querySelector('[data-yl-theme-toggle]'), light = K.root.getAttribute('data-yl-theme') === 'light';
		K.menu(b, [
			{ icon: 'bookmark', text: own ? t('copy_design') : t('keep_design'), go: function () {
				K.askName({ title: own ? t('copy_design') : t('keep_design'), text: t('keep_text'), value: S.name, yes: t('keep') }).then(function (n) {
					if (n) {
						K.post('design', { act: 'save', name: n, design: S.design }).then(function () {
							K.say(t('kept_design'), 'ok', { text: t('open'), go: function () {
								leave(C.urls.designs);
							} });
						}, K.wrong);
					}
				});
			} },
			own ? null : { icon: 'copy', text: t('duplicate_email'), go: function () {
				S.save().then(function () {
					return K.post('create', { from: 'email:' + S.id });
				}).then(function (r) {
					K.go(r.url);
				}, K.wrong);
			} },
			{ line: 1 },
			{ icon: 'keyboard', text: t('shortcuts'), key: '?', go: keys },
			theme ? { icon: light ? 'moon' : 'sun', text: t(light ? 'go_dark' : 'go_light'), go: function () {
				theme.click();
			} } : null,
			S.locked ? null : { line: 1 },
			S.locked ? null : { icon: 'trash-2', text: t('delete'), danger: true, go: function () {
				K.ask({ title: own ? t('delete_design', S.name) : t('delete_email', S.name), text: own ? t('delete_design_text') : t('delete_draft'), yes: t('delete'), danger: true }).then(function (yes) {
					if (yes) {
						K.post(own ? 'design' : 'act', { act: 'delete', id: S.id }).then(function () {
							S.forget();
							K.go(own ? C.urls.designs : C.urls.list);
						}, K.wrong);
					}
				});
			} }
		]);
	}

	/** Goes elsewhere once everything is saved. */
	function leave(url) {
		S.save().then(function () {
			K.go(url);
		}, function () { /* It stays, with what is not saved. */ });
	}

	/** The small bar under the page: which screen, which language. */
	function dock() {
		var box = h('div', { cls: 'ys-dock' }), device = K.seg({ label: t('screen'), value: S.device, cls: 'ys-dev', list: [['computer', t('computer'), 'laptop'], ['phone', t('phone'), 'smartphone']], go: S.setDevice }), lang = h('span', { cls: 'ys-tongues' });
		function draw() {
			var few = S.design.langs, miss = Object.keys(C.langs).filter(function (l) {
				return few.indexOf(l) < 0;
			});
			K.empty(lang);
			lang.appendChild(K.seg({ label: t('language'), value: S.lang, list: few.map(function (l) {
				return [l, langName(l)];
			}), go: S.setLang }));
			if (miss.length && !S.locked) {
				lang.appendChild(K.button({ icon: 'plus', label: t('add_language'), cls: 'ys-tool', size: 18, go: function (e) {
					K.menu(e.currentTarget, miss.map(function (l) {
						return { text: langName(l), icon: 'plus', go: function () {
							S.language(l);
						} };
					}), { start: true });
				} }));
			}
		}
		S.on('lang', draw);
		S.on('device', function () {
			device.set(S.device);
		});
		draw();
		device.set(S.device);
		K.add(box, [device, h('i', { cls: 'ys-gap' }), lang]);
		return box;
	}

	/* --------------------------------------------------------- the previews */

	/** The email as people receive it, on a computer and on a phone side by side. */
	function preview() {
		var lang = S.lang, wide = new K.Preview({ width: 760, tall: true, motion: true, read: true }), slim = new K.Preview({ width: 390, tall: true, motion: true, read: true }), body, inbox = h('div', { cls: 'ys-note-in' }), m, seg = S.small() ? 'phone' : 'both';
		function draw() {
			var s = S.say(S.design.subject, lang), p = S.say(S.design.pre, lang), from = S.design.from || O.from.name;
			wide.show(S.design, lang);
			slim.show(S.design, lang);
			K.empty(inbox);
			inbox.setAttribute('dir', C.langs[lang].dir);
			K.add(inbox, [h('i', { text: Array.from(from.trim())[0] || '·' }), h('span', {}, [h('b', { text: from }), h('b', { cls: 'is-subject', text: s ? K.finish(s, lang) : t('subject_empty') }), p ? h('small', { text: K.finish(p, lang) }) : null]), h('time', { text: t('now') })]);
		}
		body = h('div', { cls: 'ys-view', 'data-show': seg }, [
			h('div', { cls: 'ys-dev-wide' }, [h('div', { cls: 'ys-dev-bar', 'aria-hidden': 'true' }, [h('i'), h('i'), h('i')]), h('div', { cls: 'ys-dev-in' }, [wide.box])]),
			h('div', { cls: 'ys-dev-slim' }, [h('div', { cls: 'ys-dev-in' }, [inbox, slim.box])])
		]);
		S.colors(body);
		m = K.modal({ label: t('preview'), cls: 'is-big is-view', head: h('div', { cls: 'ys-view-head' }, [
			h('h2', { text: t('preview') }),
			K.seg({ label: t('screen'), value: seg, cls: 'ys-view-dev', list: [['wide', t('computer'), 'laptop'], ['phone', t('phone'), 'smartphone']].concat(S.small() ? [] : [['both', t('both'), 'monitor-smartphone']]), go: function (v) {
				body.setAttribute('data-show', v);
				setTimeout(function () {
					wide.measure();
					slim.measure();
				}, 60);
			} }),
			S.design.langs.length > 1 ? K.seg({ label: t('language'), value: lang, list: S.design.langs.map(function (l) {
				return [l, langName(l)];
			}), go: function (l) {
				lang = l;
				draw();
			} }) : null
		]), kids: [body, h('p', { cls: 'ys-view-note', text: t('preview_note') })], onclose: function () {
			wide.end();
			slim.end();
		} });
		draw();
		return m;
	}

	/** Sends it to a few addresses, exactly as it will arrive. */
	function test() {
		var to, langs = [S.lang], note = h('div', { cls: 'ys-test-out', role: 'status' }), ok, m, pick = null;
		function send(e) {
			if (e) {
				e.preventDefault();
			}
			if (to.value.trim() === '') {
				to.focus();
				return;
			}
			K.empty(note);
			K.working(ok, S.save().then(function () {
				return K.post('test', { id: S.id, kind: S.kind, to: to.value, langs: langs });
			})).then(function (r) {
				var who = [];
				r.sent.forEach(function (x) {
					if (who.indexOf(x[0]) < 0) {
						who.push(x[0]);
					}
				});
				O.testTo = to.value;
				K.empty(note);
				note.appendChild(h('p', { cls: 'yl-alert ok' }, [icon('circle-check', 17), h('span', { text: t('test_sent', who.join(', ')) })]));
				K.burst(ok, 22);
			}, function (x) {
				K.empty(note);
				note.appendChild(h('p', { cls: 'yl-alert b', role: 'alert' }, [icon('triangle-alert', 17), h('span', {}, [x.text || t('failed'), x.go ? h('a', { href: K.safeUrl(x.go), target: '_blank', rel: 'noopener', text: t('sending_settings') }) : null])]));
			});
		}
		if (S.design.langs.length > 1) {
			pick = h('div', { cls: 'ys-f' }, [h('div', { cls: 'ys-lab' }, [h('span', { text: t('test_langs') })]), h('div', { cls: 'ys-langs' }, S.design.langs.map(function (l) {
				var b = h('button', { type: 'button', 'aria-pressed': 'false', lang: l, onclick: function () {
					langs = langs.indexOf(l) > -1 ? langs.filter(function (x) {
						return x !== l;
					}) : langs.concat([l]);
					langs = langs.length ? langs : [l];
					mark();
				} }, [icon('check', 16), h('span', { text: langName(l) })]);
				b.yeLang = l;
				return b;
			}))]);
		}
		function mark() {
			[].forEach.call(pick ? pick.querySelectorAll('button') : [], function (b) {
				var on = langs.indexOf(b.yeLang) > -1;
				b.classList.toggle('on', on);
				b.setAttribute('aria-pressed', on ? 'true' : 'false');
				b.replaceChild(icon(on ? 'check' : 'plus', 16), b.firstChild);
			});
		}
		mark();
		to = h('input', { type: 'text', inputmode: 'email', cls: 'yl-field', dir: 'ltr', value: O.testTo, 'aria-label': t('test_to'), autocapitalize: 'off', spellcheck: 'false' });
		ok = h('button', { type: 'button', cls: 'yl-btn brand', onclick: send }, [icon('mail-send', 17), h('span', { text: t('test_send') })]);
		m = K.modal({ title: t('test_title'), cls: 'is-small', kids: [h('form', { cls: 'ys-form', onsubmit: send }, [
			h('p', { cls: 'ym-say', text: t('test_text') }),
			h('div', { cls: 'ys-f' }, [h('div', { cls: 'ys-lab' }, [h('span', { text: t('test_to') })]), to, h('p', { cls: 'ys-hint', text: t('test_hint') })]),
			pick, note
		])], foot: [h('button', { type: 'button', cls: 'yl-btn ghost', text: t('close'), onclick: function () {
			m.close();
		} }), ok] });
	}

	/** Every key the studio knows. */
	function keys() {
		var list = [
			[[MOD, 'Z'], 'undo'], [[MOD, t('k_shift'), 'Z'], 'redo'], [[MOD, 'S'], 'key_save'],
			[[t('k_enter')], 'key_enter'], [[t('k_esc')], 'key_esc'], [['↑', '↓'], 'key_walk'], [['Alt', '↑ ↓'], 'key_move'],
			[[MOD, 'D'], 'duplicate'], [[t('k_delete')], 'delete'], [[MOD, 'C'], 'key_copy'], [[MOD, 'X'], 'key_cut'], [[MOD, 'V'], 'key_paste'],
			[[MOD, 'B'], 'fmt_b'], [[MOD, 'I'], 'fmt_e'], [[MOD, 'U'], 'fmt_u'], [[MOD, 'K'], 'fmt_a'], [['?'], 'shortcuts']
		];
		K.modal({ title: t('shortcuts'), kids: [h('dl', { cls: 'ys-keys' }, list.map(function (x) {
			return h('div', {}, [h('dt', { dir: 'ltr' }, x[0].map(function (k) {
				return h('kbd', { text: k });
			})), h('dd', { text: t(x[1]) })]);
		})), h('p', { cls: 'ys-hint', text: t('key_note') })] });
	}
	S.on('keys', keys);

	/* ----------------------------------------------------------- the people */

	var known = { n: null, busy: false }; // How many receive it, once the server has said.

	/** A sunflower whose seeds are the people: one for each of the first sixty, then more slowly. */
	function sunflower() {
		var g = svg('g', { 'class': 'ys-seeds' }), petals = svg('g', { 'class': 'ys-rays' }), buds = svg('g', { 'class': 'ys-buds' }), e, i, shown = [], old = 0;
		function petal(n) {
			return svg('path', { d: 'M0-62C13-76 12-100 0-112C-12-100-13-76 0-62Z', vars: { '--a': n * 360 / 21 + 'deg', '--i': n } });
		}
		for (i = 0; i < 21; i++) {
			petals.appendChild(petal(i));
			buds.appendChild(petal(i));
		}
		e = svg('svg', { viewBox: '-120 -120 240 240', 'class': 'ys-sun', 'aria-hidden': 'true' }, [buds, petals, svg('circle', { r: 63, 'class': 'ys-disc' }), g]);
		e.grow = function (n, langs) {
			var want = n < 1 ? 0 : (n <= 60 ? n : Math.min(320, Math.round(60 + 42 * Math.log2(n / 60)))), all = 0, keys = Object.keys(langs), cut = [], sum = 0, x, a, r, c;
			keys.forEach(function (l) {
				all += langs[l];
			});
			keys.forEach(function (l, j) {
				sum += langs[l];
				cut.push([all ? sum / all : 1, j % 3]);
			});
			e.classList.toggle('is-open', n > 0);
			for (x = shown.length; x < want; x++) {
				a = x * 2.399963;
				c = svg('circle', { r: 1, 'class': 's', vars: { '--i': Math.max(0, x - old) } });
				c.yeA = a;
				g.appendChild(c);
				shown.push(c);
			}
			while (shown.length > want) {
				shown.pop().remove();
			}
			r = want > 1 ? 55 / Math.sqrt(want) : 0;
			shown.forEach(function (s, j) {
				var d = r * Math.sqrt(j + 0.5), k = ((j * 7919) % want) / want, tint = 0;
				cut.some(function (y) {
					tint = y[1];
					return k < y[0];
				});
				s.style.setProperty('--x', (Math.cos(s.yeA) * d).toFixed(2) + 'px');
				s.style.setProperty('--y', (Math.sin(s.yeA) * d).toFixed(2) + 'px');
				s.style.setProperty('--r', Math.max(1.7, Math.min(7, r * 0.72)).toFixed(2));
				s.setAttribute('data-l', tint);
			});
			old = want;
		};
		return e;
	}

	function people() {
		var a = S.audience, src = null, seq = 0, box = h('div', { cls: 'ys-wrap' }), left = h('div', { cls: 'ys-main' }), sun = sunflower(), big = h('b', { cls: 'ys-big', text: '0' }), word = h('span'), whom = h('em', { dir: 'auto' }), facts = h('ul', { cls: 'ys-facts' }), some = h('div', { cls: 'ys-some' }), side, was = 0;

		function has(w) {
			return a.who.indexOf(w) > -1;
		}
		function change(fn) {
			if (S.locked) {
				K.say(t('locked_say'));
				return;
			}
			fn();
			S.dirty('audience');
			draw();
			count();
		}
		function flip(w) {
			change(function () {
				a.who = has(w) ? a.who.filter(function (x) {
					return x !== w;
				}) : a.who.concat([w]);
			});
		}

		/** Asks the server who that is. */
		var count = K.later(function () {
			var mine = ++seq;
			side.classList.add('is-busy');
			K.post('people', { audience: a }).then(function (r) {
				if (mine === seq) {
					side.classList.remove('is-busy');
					known.n = r.n;
					tell(r);
				}
			}, function (e) {
				side.classList.remove('is-busy');
				K.wrong(e);
			});
		}, 260);

		function tell(r) {
			var s = r.stats, langs = s.langs && !Array.isArray(s.langs) ? s.langs : {}, list = [], keys = Object.keys(langs);
			K.countUp(big, r.n, null, was);
			was = r.n;
			word.textContent = tn('receive', r.n);
			whom.textContent = r.says || '';
			sun.grow(r.n, langs);
			if (keys.length > 1) {
				keys.forEach(function (l, i) {
					list.push(h('li', { cls: 'is-lang' }, [h('i', { 'data-l': i % 3 }), h('span', { text: t('read_in', langName(l)) }), h('b', { text: num(langs[l]) })]));
				});
			}
			[['filtered', 'out_filtered'], ['rest', 'out_rest'], ['unsub', 'out_unsub'], ['bad', 'out_bad'], ['invalid', 'out_invalid']].forEach(function (x) {
				if (s[x[0]]) {
					list.push(h('li', {}, [h('span', { text: tn(x[1], s[x[0]]) })]));
				}
			});
			if (r.eta) {
				list.push(h('li', {}, [icon('clock', 15), h('span', { text: t('eta', r.eta) })]));
			}
			K.add(K.empty(facts), list);
			K.empty(some);
			if (r.sample.length) {
				K.add(some, r.sample.slice(0, 5).map(function (p) {
					return h('div', {}, [h('i', { 'aria-hidden': 'true', text: Array.from(p.name || p.email)[0].toUpperCase() }), h('span', {}, [p.name ? h('b', { dir: 'auto', text: p.name }) : null, h('small', { dir: 'ltr', text: p.email })])]);
				}));
				if (r.n > 5) {
					some.appendChild(h('p', { cls: 'ys-hint', text: tn('and_more', r.n - 5) }));
				}
			}
			if (r.typed && r.typed.length !== a.typed.length) {
				a.typed = r.typed; // Addresses the server could not read are gone.
				draw();
			}
		}

		function card(w, ic, title, desc, n) {
			var on = has(w);
			return h('button', { type: 'button', role: 'checkbox', 'aria-checked': on ? 'true' : 'false', cls: 'ys-who' + (on ? ' on' : ''), onclick: function () {
				flip(w);
			} }, [h('span', { cls: 'ys-who-ic' }, [icon(ic, 22)]), h('span', { cls: 'yl-grow' }, [h('b', { text: title }), desc ? h('small', { text: desc }) : null]), h('em', { text: n === undefined ? '…' : num(n) }), h('i', { cls: 'ys-tick' }, [icon('check', 15)])]);
		}

		/** One person, or a few: found by name, or written out. */
		var find = null;
		function few() {
			var input, list, box2, seen = 0, hits = [], on = -1;
			function add(text) {
				var got = String(text).match(/[^\s<>,;"'()]+@[^\s<>,;"'()]+\.[^\s<>,;"'()]+/g) || [];
				if (!got.length) {
					return false;
				}
				input.value = ''; // The box is drawn again: what it held is taken once.
				change(function () {
					got.forEach(function (e) {
						e = e.toLowerCase();
						if (a.typed.indexOf(e) < 0 && a.typed.length < 500) {
							a.typed.push(e);
						}
					});
					if (!has('typed')) {
						a.who.push('typed');
					}
				});
				return true;
			}
			function show() {
				K.empty(list);
				list.hidden = !hits.length;
				input.setAttribute('aria-expanded', hits.length ? 'true' : 'false');
				hits.forEach(function (x, i) {
					list.appendChild(h('button', { type: 'button', role: 'option', tabindex: '-1', cls: 'ym-opt' + (i === on ? ' is-on' : ''), 'aria-selected': i === on ? 'true' : 'false', onpointerdown: function (e) {
						e.preventDefault();
					}, onclick: function () {
						take(x);
					} }, [h('span', { cls: 'ys-av', text: Array.from(x.name || x.email)[0].toUpperCase() }), h('span', { cls: 'yl-grow' }, [h('b', { dir: 'auto', text: x.name || x.email }), h('small', { text: (x.name ? x.email + ' · ' : '') + x.from })])]));
				});
			}
			function take(x) {
				hits = [];
				on = -1;
				input.value = '';
				add(x.email);
				find();
			}
			var ask = K.later(function () {
				var q = input.value.trim(), mine = ++seen;
				if (q.length < 2) {
					hits = [];
					show();
					return;
				}
				K.post('who', { q: q }).then(function (r) {
					if (mine === seen && document.activeElement === input) {
						hits = r.items.filter(function (x) {
							return a.typed.indexOf(x.email) < 0;
						});
						on = -1;
						show();
					}
				}, function () { /* An address can still be written out. */ });
			}, 220);
			input = h('input', { type: 'text', cls: 'yl-field', dir: 'auto', placeholder: t('few_hint'), 'aria-label': t('few'), role: 'combobox', 'aria-expanded': 'false', autocapitalize: 'off', spellcheck: 'false', autocomplete: 'off', oninput: ask, onkeydown: function (e) {
				if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hits.length) {
					e.preventDefault();
					on = (on + (e.key === 'ArrowDown' ? 1 : hits.length - (on < 0 ? 0 : 1))) % hits.length;
					show();
				} else if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
					if (on > -1) {
						e.preventDefault();
						take(hits[on]);
					} else if (add(input.value)) {
						e.preventDefault();
						find();
					} else if (e.key === 'Enter') {
						e.preventDefault();
					}
				} else if (e.key === 'Escape' && hits.length) {
					e.stopPropagation();
					hits = [];
					show();
				} else if (e.key === 'Backspace' && input.value === '' && a.typed.length) {
					change(function () {
						a.typed.pop();
						tidy();
					});
					find();
				}
			}, onpaste: function (e) {
				var s = e.clipboardData.getData('text/plain');
				if ((s.match(/@/g) || []).length > 0 && add(s)) {
					e.preventDefault();
					find();
				}
			}, onblur: function () {
				if (!add(input.value)) {
					hits = [];
					show();
				}
			} });
			list = h('div', { cls: 'ys-hits', role: 'listbox', hidden: true });
			box2 = h('div', { cls: 'ys-few' }, a.typed.slice(0, 60).map(function (e) {
				return h('span', { cls: 'ys-chip' }, [h('span', { dir: 'ltr', text: e }), h('button', { type: 'button', 'aria-label': t('take_off', e), onclick: function () {
					change(function () {
						a.typed = a.typed.filter(function (x) {
							return x !== e;
						});
						tidy();
					});
				} }, [icon('x', 14)])]);
			}).concat([a.typed.length > 60 ? h('span', { cls: 'ys-chip', text: tn('and_more', a.typed.length - 60) }) : null, h('span', { cls: 'ys-few-in' }, [input, list])]));
			find = function () {
				var i = left.querySelector('.ys-few input');
				if (i) {
					i.focus();
				}
			};
			return box2;
		}
		function tidy() {
			if (!a.typed.length) {
				a.who = a.who.filter(function (x) {
					return x !== 'typed';
				});
			}
		}

		/** The people of an earlier email, by what they did with it. */
		var chosen = 0;
		function earlier() {
			var list = src ? src.emails : [], e, now;
			if (!list.length) {
				return null;
			}
			if (!chosen) {
				a.who.some(function (w) {
					var m = /^(opened|unopened|clicked):(\d+)$/.exec(w);
					chosen = m ? Number(m[2]) : 0;
					return chosen;
				});
				chosen = chosen || list[0].id;
			}
			now = list.filter(function (x) {
				return x.id === chosen;
			})[0] || list[0];
			e = h('select', { cls: 'yl-field', 'aria-label': t('which_email'), onchange: function () {
				chosen = Number(e.value);
				draw();
			} }, list.map(function (x) {
				return h('option', { value: x.id, text: x.name + ' (' + x.when + ')' });
			}));
			e.value = String(now.id);
			return part('earlier', 'earlier_text', [h('div', { cls: 'ys-line' }, [e]), h('div', { cls: 'ys-whos is-3' }, [['unopened', 'mail', now.unopened], ['opened', 'mail-open', now.opened], ['clicked', 'click', now.clicked]].map(function (x) {
				return card(x[0] + ':' + now.id, x[1], t('did_' + x[0]), '', x[2]);
			})), h('div', { cls: 'ys-few' }, a.who.filter(function (w) {
				return /^(opened|unopened|clicked):/.test(w) && w.split(':')[1] !== String(now.id);
			}).map(function (w) {
				var id = Number(w.split(':')[1]), x = list.filter(function (y) {
					return y.id === id;
				})[0];
				return h('span', { cls: 'ys-chip' }, [h('span', { text: t('did_' + w.split(':')[0]) + ': ' + (x ? x.name : '#' + id) }), h('button', { type: 'button', 'aria-label': t('take_off', x ? x.name : id), onclick: function () {
					flip(w);
				} }, [icon('x', 14)])]);
			}))]);
		}

		function part(title, text, kids) {
			return h('section', { cls: 'ys-part' }, [h('header', {}, [h('h2', { text: t(title) }), text ? h('p', { text: t(text) }) : null])].concat(kids));
		}

		function number(k, min, max, label) {
			var e = h('input', { type: 'number', cls: 'yl-field ys-days', min: min, max: max, value: a[k], 'aria-label': label, onchange: function () {
				change(function () {
					a[k] = Math.max(min, Math.min(max, Number(e.value) || min));
				});
			} });
			return e;
		}

		function narrow() {
			var orders = h('select', { cls: 'yl-field', 'aria-label': t('by_orders'), onchange: function () {
				change(function () {
					a.orders = orders.value;
				});
			} }, ['any', 'buyers', 'repeat', 'never', 'recent', 'lapsed'].map(function (x) {
				return h('option', { value: x, text: t('orders_' + x) });
			}));
			orders.value = a.orders;
			return part('narrow', '', [
				h('div', { cls: 'ys-sift' }, [
					h('div', { cls: 'ys-f' }, [h('div', { cls: 'ys-lab' }, [h('span', { text: t('by_orders') })]), orders, a.orders === 'recent' || a.orders === 'lapsed' ? h('label', { cls: 'ys-in-days' }, [h('span', { text: t(a.orders === 'recent' ? 'in_last' : 'not_since') }), number('days', 1, 3650, t('days')), h('span', { text: t('days') })]) : null]),
					C.shopLangs.length > 1 ? h('div', { cls: 'ys-f' }, [h('div', { cls: 'ys-lab' }, [h('span', { text: t('who_read') })]), h('div', { cls: 'ys-langs' }, C.shopLangs.map(function (l) {
						var on = !a.langs.length || a.langs.indexOf(l) > -1;
						return h('button', { type: 'button', cls: on ? 'on' : '', 'aria-pressed': on ? 'true' : 'false', lang: l, onclick: function () {
							change(function () {
								var all = a.langs.length ? a.langs.slice() : C.shopLangs.slice();
								all = on ? all.filter(function (x) {
									return x !== l;
								}) : all.concat([l]);
								a.langs = !all.length || all.length === C.shopLangs.length ? [] : all;
							});
						} }, [icon(on ? 'check' : 'plus', 16), h('span', { text: langName(l) })]);
					}))]) : null
				]),
				K.toggle({ label: t('give_rest'), desc: t('give_rest_text'), value: a.rest > 0, go: function (v) {
					change(function () {
						a.rest = v ? 7 : 0;
					});
				} }),
				a.rest > 0 ? h('label', { cls: 'ys-in-days' }, [h('span', { text: t('who_had') }), number('rest', 1, 365, t('days')), h('span', { text: t('days') })]) : null
			]);
		}

		function imports(paste) {
			window.yfImport.open({ paste: paste, lists: src ? src.lists : [], done: function (list) {
				load(function () {
					var w = list ? 'list:' + list : 'contacts';
					if (!has(w)) {
						flip(w);
					} else {
						count();
					}
				});
			} });
		}

		function draw() {
			var n = src ? src.n : {}, lists = src ? src.lists : [];
			var top = box.parentNode ? box.parentNode.scrollTop : 0, on = document.activeElement && left.contains(document.activeElement) ? [].indexOf.call(left.querySelectorAll('button,input,select'), document.activeElement) : -1;
			K.empty(left);
			K.add(left, [
				h('div', { cls: 'ys-title' }, [h('h1', { text: t('who_title') }), h('p', { text: t('who_text') })]),
				part('groups', '', [h('div', { cls: 'ys-whos' }, [
					card('members', 'user', t('members'), t('members_text'), n.members),
					card('customers', 'shopping-bag', t('customers'), t('customers_text'), n.customers),
					card('signups', 'flower', t('signups'), t('signups_text'), n.signups),
					card('contacts', 'users', t('contacts'), t('contacts_text'), n.contacts)
				])]),
				part('few', 'few_text', [few()]),
				part('lists', 'lists_text', [h('div', { cls: 'ys-whos is-3' }, lists.map(function (l) {
					return card('list:' + l.id, 'folder', l.name, '', l.n);
				}).concat([h('button', { type: 'button', cls: 'ys-who is-new', onclick: function () {
					imports(false);
				} }, [h('span', { cls: 'ys-who-ic' }, [icon('file-up', 22)]), h('span', { cls: 'yl-grow' }, [h('b', { text: t('add_file') }), h('small', { text: t('add_file_text') })])])]))]),
				earlier(), narrow()
			]);
			if (S.locked) {
				left.setAttribute('inert', '');
			}
			if (on > -1) {
				on = left.querySelectorAll('button,input,select')[on];
				if (on && !on.closest('.ys-few')) {
					on.focus({ preventScroll: true });
				}
			}
			if (box.parentNode) {
				box.parentNode.scrollTop = top;
			}
		}

		function load(then) {
			K.post('sources', {}).then(function (r) {
				src = r;
				draw();
				if (then) {
					then();
				}
			}, K.wrong);
		}

		side = h('aside', { cls: 'ys-aside ys-count', 'aria-live': 'polite' }, [sun, h('div', { cls: 'ys-total' }, [big, word, whom]), facts, some, h('button', { type: 'button', cls: 'yl-btn brand lg wide', onclick: function () {
			step('send');
		} }, [h('span', { text: t('to_send') }), icon('arrow-right', 18)])]);
		word.textContent = tn('receive', 0);
		K.add(box, [left, side]);
		draw();
		return { el: box, show: function () {
			load();
			count();
		} };
	}

	/* ---------------------------------------------------------- the sending */

	/** An envelope in the colours of the email, with the email looking out of it. */
	function envelope() {
		var p = new K.Preview({ width: 640 }), e, to = h('b'), says = h('span');
		e = h('div', { cls: 'ys-env' }, [
			h('div', { cls: 'ys-env-back' }),
			h('div', { cls: 'ys-env-flap' }, [svg('svg', { viewBox: '0 0 400 190', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [svg('path', { d: 'M14 190C6 190 0 184 4 176L176 14C190 1 210 1 224 14L396 176C400 184 394 190 386 190Z' })])]),
			h('div', { cls: 'ys-env-letter' }, [p.box]),
			h('div', { cls: 'ys-env-front' }, [svg('svg', { viewBox: '0 0 400 260', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [
				svg('path', { d: 'M0 18C0 6 8 4 16 11L178 140C191 150 209 150 222 140L384 11C392 4 400 6 400 18V236C400 249 389 260 376 260H24C11 260 0 249 0 236Z', 'class': 'f' }),
				svg('path', { d: 'M8 254L168 132M392 254L232 132', 'class': 'g' })
			]), h('div', { cls: 'ys-env-to' }, [to, says])]),
			K.bloom(9, 'ys-env-bloom')
		]);
		return { el: e, draw: function (n, who) {
			S.colors(e);
			p.show(Object.assign({}, S.design, { motion: false }), S.lang);
			to.textContent = n === null ? '…' : tn('people', n);
			says.textContent = who || '';
		}, go: function (then) {
			if (K.calm) {
				then();
				return;
			}
			e.classList.add('is-in');
			setTimeout(function () {
				e.classList.add('is-shut');
			}, 620);
			setTimeout(function () {
				e.classList.add('is-sealed');
				K.burst(e, 26);
			}, 1180);
			setTimeout(function () {
				e.classList.add('is-gone');
				K.burst(e, 60);
			}, 1980);
			setTimeout(then, 3000);
		} };
	}

	/** A moment of the shop's clock, in words; it always opens a line. */
	function human(x, hour) {
		var p = x.split(/[-T:]/).map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3], p[4])), o = { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' };
		if (!hour) {
			o.weekday = o.month = 'long';
			o.day = 'numeric';
		}
		try {
			x = new Intl.DateTimeFormat(C.locale + '-u-nu-latn-ca-gregory', o).format(d);
			x = /^fr/.test(C.locale) ? x.replace(/(^|\s)1(?= [a-zéû])/, '$11er') : x;
			return x.charAt(0).toUpperCase() + x.slice(1);
		} catch (e) {
			return x.replace('T', ' ');
		}
	}

	function send() {
		var box = h('div', { cls: 'ys-wrap' }), left = h('div', { cls: 'ys-main' }), when = h('div'), moment = h('section', { cls: 'ys-part' }), checks = h('div', { cls: 'ys-checks', 'aria-live': 'polite' }), env = envelope(), facts = h('dl', { cls: 'ys-letter' }), go, seq = 0, last = null, plan = S.plan, later = plan.at !== '', side, lang = S.lang;

		function changed() {
			S.plan = plan;
			S.dirty('plan');
			draw();
			look();
		}

		/** The day and the hour, with the moments people usually mean. */
		function moments() {
			var list = [], x = S.moment(0, '19:00');
			if (S.clock().getUTCHours() < 17) {
				list.push([x, t('tonight')]);
			}
			x = S.moment(1, '10:00');
			list.push([x, t('tomorrow_at', human(x, true))], [S.moment(S.nextDay(5), '18:00'), null], [S.moment(S.nextDay(0), '11:00'), null]);
			O.days.slice(0, 6).forEach(function (o) {
				var at2 = S.moment(-3, '10:00', o[0]);
				if (at2 > S.moment(0) && list.length < 6) {
					list.push([at2, t('before_day', o[1])]);
				}
			});
			return list.map(function (y) {
				return h('button', { type: 'button', cls: plan.at === y[0] ? 'on' : '', text: y[1] || human(y[0]), title: human(y[0]), onclick: function () {
					plan.at = y[0];
					changed();
				} });
			});
		}

		function draw() {
			var day, time;
			function both() {
				if (day.value && time.value) {
					plan.at = day.value + 'T' + time.value.slice(0, 5);
					changed();
				}
			}
			function way(v, ic, title, text) {
				var on = v === later;
				return h('button', { type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', cls: 'ys-who ys-way' + (on ? ' on' : ''), onclick: function () {
					if (later !== v) {
						later = v;
						plan.at = v ? S.moment(1, '10:00') : '';
						plan.repeats = v ? plan.repeats : '';
						changed();
					}
				} }, [h('span', { cls: 'ys-who-ic' }, [icon(ic, 22)]), h('span', { cls: 'yl-grow' }, [h('b', { text: title }), h('small', { text: text })]), h('i', { cls: 'ys-tick' }, [icon('check', 15)])]);
			}
			K.empty(when);
			when.appendChild(h('div', { cls: 'ys-whos', role: 'radiogroup', 'aria-label': t('when') }, [way(false, 'send', t('when_now'), t('when_now_text')), way(true, 'send-later', t('when_later'), t('when_later_text'))]));
			if (later) {
				day = h('input', { type: 'date', cls: 'yl-field', min: S.moment(0).slice(0, 10), value: plan.at.slice(0, 10), 'aria-label': t('day'), onchange: both });
				time = h('input', { type: 'time', cls: 'yl-field', value: plan.at.slice(11, 16), 'aria-label': t('hour'), onchange: both });
				K.add(when, [
					h('div', { cls: 'ys-moment' }, [h('div', { cls: 'ys-line' }, [day, time]), h('div', { cls: 'ys-quick' }, moments()), h('p', { cls: 'ys-hint', text: t('zone', O.zone) })]),
					h('div', { cls: 'ys-f ys-again' }, [h('div', { cls: 'ys-lab' }, [h('span', { text: t('repeat') })]), K.seg({ label: t('repeat'), value: plan.repeats, cls: 'ys-seg', list: [['', t('once')], ['week', t('every_week')], ['month', t('every_month')], ['year', t('every_year')]], go: function (v) {
						plan.repeats = v;
						changed();
					} }), plan.repeats ? h('p', { cls: 'ys-hint', text: t('repeat_text') }) : null])
				]);
			}
			letter();
		}

		/** What stands on the envelope. */
		function letter() {
			var s = S.say(S.design.subject, lang), p = S.say(S.design.pre, lang), n = last ? last.n : known.n;
			env.draw(n, last ? last.who : '');
			K.empty(facts);
			[['from', S.design.from || O.from.name, O.from.email], ['subject', s ? K.finish(s, lang) : t('subject_empty'), p ? K.finish(p, lang) : ''], ['when', later ? human(plan.at) : t('when_now'), later && plan.repeats ? t('every_' + plan.repeats) : (last && last.eta ? t('eta', last.eta) : '')]].forEach(function (x) {
				K.add(facts, [h('dt', { text: t(x[0]) }), h('dd', { dir: 'auto' }, [h('b', { text: x[1] }), x[2] ? h('small', { text: x[2] }) : null])]);
			});
			K.empty(go);
			K.add(go, [icon(later ? 'send-later' : 'send', 19), h('span', { text: n === null ? t(later ? 'schedule' : 'send') : tn(later ? 'schedule_n' : 'send_n', n) })]);
		}

		function rows(list) {
			var stop = 0, order = { stop: 0, warn: 1, tip: 2 };
			K.empty(checks);
			list.slice().sort(function (x, y) {
				return order[x.level] - order[y.level];
			}).forEach(function (x) {
				var act = null;
				stop += x.level === 'stop' ? 1 : 0;
				if (x.go) {
					act = h('a', { cls: 'yl-btn', href: K.safeUrl(x.go), target: '_blank', rel: 'noopener' }, [h('span', { text: t('open') }), icon('external-link', 15)]);
				} else if (x.code === 'people') {
					act = K.button({ text: t('choose_people'), go: function () {
						step('people');
					} });
				} else if (x.code !== 'local') {
					act = K.button({ text: t('fix'), go: function () {
						fix(x);
					} });
				}
				checks.appendChild(h('div', { cls: 'ys-check is-' + x.level }, [icon(x.level === 'tip' ? 'lightbulb' : 'triangle-alert', 19), h('p', { text: x.text }), act]));
			});
			if (!list.length) {
				checks.appendChild(h('div', { cls: 'ys-check is-fine' }, [K.bloom(8), h('p', {}, [h('b', { text: t('all_good') }), h('small', { text: t('all_good_text') })])]));
			}
			go.disabled = stop > 0 || S.locked;
			go.classList.toggle('is-off', stop > 0);
		}

		/** Saves, then has the server look everything over. A planned email too: a flower or a code in it may be gone since. */
		var look = K.later(function () {
			var mine = ++seq;
			box.classList.add('is-busy');
			(S.locked ? Promise.resolve() : S.save()).then(function () {
				return K.post('check', { id: S.id, at: plan.at, repeats: plan.repeats });
			}).then(function (r) {
				if (mine === seq) {
					box.classList.remove('is-busy');
					last = r;
					known.n = r.n;
					rows(r.list);
					letter();
				}
			}, function (e) {
				if (mine === seq) {
					box.classList.remove('is-busy');
					rows([{ level: 'stop', code: 'local', text: e.text || t('failed') }]);
				}
			});
		}, 200);

		function launch() {
			var n = last ? last.n : 0;
			function fire() {
				K.working(go, S.save().then(function () {
					return K.post('launch', { id: S.id, at: plan.at });
				})).then(function (r) {
					S.locked = true;
					S.forget();
					box.classList.add('is-sent');
					left.setAttribute('inert', '');
					env.go(function () {
						if (r.card.status === 'scheduled') {
							done(r.card);
						} else {
							K.go(r.card.open);
						}
					});
				}, function (e) {
					K.wrong(e);
					look();
				});
			}
			if (later) {
				fire(); // It can be taken back until then, so nothing is asked.
				return;
			}
			K.ask({ title: tn('send_title', n), text: t('send_text'), yes: t('send_yes'), no: t('not_yet') }).then(function (yes) {
				if (yes) {
					fire();
				}
			});
		}

		/** Scheduled: what happens now. */
		function done(card) {
			K.empty(side);
			K.add(side, [K.bloom(10, 'is-large'), h('h2', { text: t('scheduled_title') }), h('p', { text: t('scheduled_text', card.when, tn('people', last ? last.n : 0)) }), h('div', { cls: 'ys-done' }, [
				h('a', { cls: 'yl-btn brand lg wide', href: K.safeUrl(C.urls.list) }, [h('span', { text: t('all_emails') })]),
				h('a', { cls: 'yl-btn lg wide', href: K.safeUrl(C.urls.designs) }, [icon('plus', 17), h('span', { text: t('another') })])
			])]);
			side.classList.add('is-done');
		}

		go = h('button', { type: 'button', cls: 'yl-btn brand lg wide ys-go', onclick: launch });
		side = h('aside', { cls: 'ys-aside ys-out' }, [env.el, facts, S.locked ? null : go, h('p', { cls: 'ys-hint', text: t('go_hint') })]);
		K.add(left, [
			h('div', { cls: 'ys-title' }, [h('h1', { text: t('send_heading') }), h('p', { text: t('send_heading_text') })]),
			K.add(moment, [h('header', {}, [h('h2', { text: t('when') })]), when]),
			h('section', { cls: 'ys-part' }, [h('header', {}, [h('h2', { text: t('before') }), K.button({ icon: 'refresh-cw', label: t('look_again'), cls: 'ys-tool', size: 17, go: function () {
				look();
			} })]), checks, h('div', { cls: 'ys-tryout' }, [icon('mail-send', 22), h('p', {}, [h('b', { text: t('test_first') }), h('small', { text: t('test_first_text') })]), K.button({ text: t('test'), go: test })])])
		]);
		K.add(box, [left, side]);
		draw();
		if (S.locked) {
			moment.setAttribute('inert', '');
		}
		window.addEventListener('focus', function () {
			if (S.step === 'send' && !S.locked) {
				look(); // Something may have been put right in another tab.
			}
		});
		return { el: box, show: function () {
			lang = S.lang;
			letter();
			look();
		} };
	}

	/** Takes the shop to what needs its hand. */
	function fix(x) {
		step('design');
		if (x.lang && S.design.langs.indexOf(x.lang) > -1) {
			S.setLang(x.lang);
		}
		if (x.block && S.find(x.block)) {
			S.pick(x.block);
			S.show(x.block);
		} else {
			S.pick(null);
			if (/^(subject|long|pre)$/.test(x.code)) {
				S.focus(x.code === 'pre' ? 'pre' : 'subject', x.lang || S.lang);
			}
		}
		if (S.small() && (x.block || /^(subject|long|pre)$/.test(x.code))) {
			S.sheet('set');
		}
	}

	/* ------------------------------------------------------- all of it at once */

	function step(x) {
		var make = { people: people, send: send };
		if (own || !/^(design|people|send)$/.test(x)) {
			x = 'design';
		}
		S.drop();
		K.closeMenu();
		S.unfloat();
		S.step = x;
		at.setAttribute('data-step', x);
		if (!steps[x]) {
			steps[x] = make[x]();
			steps[x].wrap = h('div', { cls: 'ys-page is-' + x }, [steps[x].el]);
			at.appendChild(steps[x].wrap);
		}
		Object.keys(steps).forEach(function (y) {
			steps[y].wrap.hidden = y !== x;
		});
		bar.sync();
		try {
			window.history.replaceState(null, '', x === 'design' ? window.location.pathname + window.location.search : '#' + x);
		} catch (e) { /* The address stays as it was. */ }
		if (steps[x].show) {
			steps[x].wrap.scrollTop = 0;
			steps[x].show();
		} else {
			S.resize();
		}
	}
	S.go = step;

	/** An email that waits for its hour: it shows, and can be brought back. */
	function lockBar() {
		var b = K.button({ icon: 'undo', text: t('unschedule'), cls: 'yl-btn', go: function () {
			K.working(b, K.post('act', { id: S.id, act: 'cancel' })).then(function () {
				window.location.reload();
			}, K.wrong);
		} });
		return h('div', { cls: 'ys-lock', role: 'status' }, [icon('send-later', 19), h('span', { text: t('locked_bar', O.when) }), b]);
	}

	function begin() {
		var shop = S.workshop();
		K.empty(at);
		at.classList.add('ys');
		at.appendChild(topBar());
		if (S.locked) {
			at.appendChild(lockBar());
		}
		steps.design = { el: shop, wrap: h('div', { cls: 'ys-page is-design' }, [shop]) };
		shop.querySelector('.ys-stage').parentNode.appendChild(dock());
		at.appendChild(steps.design.wrap);
		step(window.location.hash.slice(1) || 'design');
		S.start();
	}
	begin();
}());
