/**
 * From a file or a pasted text to the contacts, in three steps: the file, its
 * columns, where the people go. The People tab and the studio both open it.
 * Its styles stand at the end of mail-kit.css.
 */
(function () {
	'use strict';
	var K = window.yfKit;
	if (!K) {
		return;
	}
	var C = K.C, t = K.t, tn = K.tn, h = K.h, icon = K.icon, num = K.num, svg = K.svg;

	/** Makes a place accept a file that is let go over it. */
	function dropping(e, go) {
		var n = 0;
		e.addEventListener('dragenter', function (x) {
			if (x.dataTransfer && [].indexOf.call(x.dataTransfer.types, 'Files') > -1) {
				x.preventDefault();
				n++;
				e.classList.add('is-over');
			}
		});
		e.addEventListener('dragover', function (x) {
			x.preventDefault();
		});
		e.addEventListener('dragleave', function () {
			n = Math.max(0, n - 1);
			if (!n) {
				e.classList.remove('is-over');
			}
		});
		e.addEventListener('drop', function (x) {
			x.preventDefault();
			n = 0;
			e.classList.remove('is-over');
			if (x.dataTransfer.files[0]) {
				go(x.dataTransfer.files[0]);
			}
		});
	}

	/** A new list, by its name: its number, or 0. */
	function newList() {
		return K.askName({ title: t('new_list'), text: t('new_list_text'), hint: t('list_hint') }).then(function (name) {
			return !name ? 0 : K.post('a_list', { act: 'save', id: 0, name: name }).then(function (r) {
				return r.id;
			}, function (e) {
				K.wrong(e);
				return 0;
			});
		});
	}

	/**
	 * The window.
	 *
	 * o: file (one that was dropped), paste (start with the box to paste in), list (chosen already), lists, newList (makes one, gives its number), done (list).
	 */
	function importer(o) {
		var file = o.file || null, text = '', got = null, cols = [], head = true, m, body = h('div', { cls: 'yc-imp' }), foot = h('div', { cls: 'yc-imp-foot' }), list = o.list || 0, lang = C.lang, agreed = false, lists = o.lists, busy = false;
		m = K.modal({ title: t('import_title'), cls: 'is-wide is-import', kids: [body, foot], hold: true, onclose: function () {
			if (busy) {
				busy = false;
			}
		} });

		function steps(n) {
			return h('ol', { cls: 'yc-steps', 'aria-label': t('step_n', num(n), '3') }, [t('imp_1'), t('imp_2'), t('imp_3')].map(function (x, i) {
				return h('li', { cls: i + 1 < n ? 'done' : (i + 1 === n ? 'on' : ''), 'aria-current': i + 1 === n ? 'step' : null }, [h('i', {}, [i + 1 < n ? icon('check', 14) : num(i + 1)]), x]);
			}));
		}

		function first(err) {
			var input = h('input', { type: 'file', cls: 'ym-hide', accept: '.csv,.txt,.tsv,.xlsx,.vcf,text/csv,text/plain', onchange: function () {
				if (input.files[0]) {
					file = input.files[0];
					text = '';
					read();
				}
			} }), area = h('textarea', { cls: 'yl-field', rows: 7, dir: 'auto', placeholder: 'sara@example.com\nKarim Alami <karim@example.com>', 'aria-label': t('import_paste') }), zone;
			area.value = text;
			zone = h('button', { type: 'button', cls: 'yc-drop is-big', onclick: function () {
				input.click();
			} }, [icon('file-up', 36), h('b', { text: t('drop_here') }), h('span', { text: t('drop_kinds') })]);
			dropping(zone, function (f) {
				file = f;
				text = '';
				read();
			});
			K.add(K.empty(body), [steps(1), err ? h('div', { cls: 'yl-alert b', role: 'alert' }, [icon('triangle-alert', 17), h('span', { text: err })]) : null, zone, input, h('div', { cls: 'yc-or' }, [h('span', { text: t('or_paste') })]), area]);
			K.add(K.empty(foot), [h('span', { cls: 'yl-grow' }), h('button', { type: 'button', cls: 'yl-btn pri', onclick: function (e) {
				if (area.value.trim() === '') {
					area.focus();
					return;
				}
				text = area.value;
				file = null;
				read(e.currentTarget);
			} }, [h('span', { text: t('next') }), icon('arrow-right', 16)])]);
			(o.paste ? area : zone).focus();
		}

		function read(b) {
			var p = K.post('import_look', file ? {} : { text: text }, file);
			body.classList.add('is-busy');
			if (b) {
				K.working(b, p);
			}
			p.then(function (r) {
				body.classList.remove('is-busy');
				got = r;
				head = !!r.head;
				cols = r.cols.map(function (c) {
					return c.slice();
				});
				second();
			}, function (e) {
				body.classList.remove('is-busy');
				first(e.text);
			});
		}

		function second(err) {
			var kinds = [['', t('col_skip')], ['email', t('email')], ['first', t('first_name')], ['last', t('last_name')], ['name', t('col_name')], ['lang', t('language')], ['status', t('col_status')]], table;
			table = h('table', { cls: 'yl-tbl yc-cols-tbl' }, [
				h('thead', {}, [h('tr', {}, cols.map(function (c) {
					var s = h('select', { cls: 'yl-field', 'aria-label': t('col_holds', num(c[0] + 1)), onchange: function () {
						if (s.value !== '' && s.value !== 'status') {
							cols.forEach(function (x) {
								if (x !== c && x[1] === s.value) {
									x[1] = '';
								}
							});
						}
						c[1] = s.value;
						second();
					} }, kinds.map(function (k) {
						return h('option', { value: k[0], text: k[1] });
					}));
					s.value = c[1];
					return h('th', { cls: c[1] ? 'is-used' : '' }, [s]);
				}))]),
				h('tbody', {}, got.rows.map(function (r, i) {
					return h('tr', { cls: i === 0 && head ? 'is-head' : '' }, cols.map(function (c) {
						return h('td', { cls: c[1] ? 'is-used' : '', dir: 'auto', text: r[c[0]] === undefined ? '' : r[c[0]] });
					}));
				}))
			]);
			K.add(K.empty(body), [steps(2), err ? h('div', { cls: 'yl-alert b', role: 'alert' }, [icon('triangle-alert', 17), h('span', { text: err })]) : null,
				h('p', { cls: 'yc-imp-say' }, [h('b', { dir: 'auto', text: file ? file.name : t('pasted') }), ' · ', got.more ? t('rows_over', num(got.n)) : tn('rows_in', got.n)]),
				h('p', { cls: 'yl-mut', text: t('cols_text') }), h('div', { cls: 'yl-tbl-wrap' }, [table]),
				K.toggle({ label: t('has_head'), value: head, go: function (v) {
					head = v;
					second();
				} })]);
			K.add(K.empty(foot), [h('button', { type: 'button', cls: 'yl-btn ghost', onclick: function () {
				first();
			} }, [icon('arrow-left', 16), t('back')]), h('span', { cls: 'yl-grow' }), h('button', { type: 'button', cls: 'yl-btn pri', disabled: !cols.some(function (c) {
				return c[1] === 'email';
			}), onclick: function () {
				third();
			} }, [h('span', { text: t('next') }), icon('arrow-right', 16)])]);
		}

		function third() {
			var go, box = h('div', { cls: 'yc-checks is-pick', role: 'radiogroup', 'aria-label': t('which_list') }), yes = h('input', { type: 'checkbox', onchange: function () {
				agreed = yes.checked;
				go.disabled = !agreed;
			} });
			yes.checked = agreed;
			function drawLists() {
				K.empty(box);
				[{ id: 0, name: t('no_list') }].concat(lists).forEach(function (l) {
					box.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': l.id === list ? 'true' : 'false', cls: l.id === list ? 'on' : '', onclick: function () {
						list = l.id;
						drawLists();
					} }, [icon(l.id ? 'folder' : 'users', 16), l.name]));
				});
				box.appendChild(h('button', { type: 'button', cls: 'is-new', onclick: function () {
					(o.newList || newList)().then(function (id) {
						if (id) {
							K.post('sources', { lists: true }).then(function (r) {
								lists = r.lists;
								list = id;
								drawLists();
							}, K.wrong);
						}
					});
				} }, [icon('plus', 16), t('new_list')]));
			}
			drawLists();
			go = h('button', { type: 'button', cls: 'yl-btn brand', disabled: !agreed, onclick: function () {
				take(go);
			} }, [icon('user-plus', 17), h('span', { text: t('add_them') })]);
			K.add(K.empty(body), [steps(3),
				h('div', { cls: 'yc-field' }, [h('span', { cls: 'yc-lab', text: t('which_list') }), box]),
				h('div', { cls: 'yc-field' }, [h('span', { cls: 'yc-lab', text: t('which_lang') }), K.seg({ label: t('which_lang'), value: lang, go: function (v) {
					lang = v;
				}, list: Object.keys(C.langs).map(function (l) {
					return [l, C.langs[l].name];
				}) }), h('p', { cls: 'yl-mut yc-fine', text: t('which_lang_text') })]),
				h('label', { cls: 'yc-agree' }, [yes, h('span', {}, [h('b', { text: t('agree') }), h('small', { text: t('agree_text') })])])
			]);
			K.add(K.empty(foot), [h('button', { type: 'button', cls: 'yl-btn ghost', onclick: function () {
				second();
			} }, [icon('arrow-left', 16), t('back')]), h('span', { cls: 'yl-grow' }), go]);
		}

		function take(b) {
			K.working(b, K.post('import_take', { text: file ? '' : text, cols: cols, head: head }, file)).then(function (r) {
				put(r);
			}, function (e) {
				second(e.text);
			});
		}

		/** Adds them a few hundred at a time, so that no server is asked for too much at once. */
		function put(r) {
			var done = 0, n = r.people.length, sum = { added: 0, updated: 0, unsub: 0, invalid: 0 }, ring, says;
			busy = true;
			ring = h('div', { cls: 'yc-ring is-big' }, [svg('svg', { viewBox: '0 0 120 120', 'aria-hidden': 'true' }, [svg('circle', { cx: 60, cy: 60, r: 52, 'class': 't' }), svg('circle', { cx: 60, cy: 60, r: 52, 'class': 'v', pathLength: 100 })]), K.bloom(8)]);
			says = h('p', { cls: 'yc-imp-count', role: 'status' });
			K.add(K.empty(body), [h('div', { cls: 'yc-imp-run' }, [ring, says])]);
			K.empty(foot);
			function step() {
				says.textContent = t('adding', num(done), num(n));
				ring.style.setProperty('--v', n ? 100 * done / n : 100);
				ring.style.setProperty('--open', 0.35 + 0.65 * (n ? done / n : 1));
				if (done >= n) {
					end();
					return;
				}
				K.post('import_add', { people: r.people.slice(done, done + 400), list: list, lang: lang, agreed: true, file: file ? file.name : '' }).then(function (x) {
					Object.keys(sum).forEach(function (k) {
						sum[k] += x[k] || 0;
					});
					done = Math.min(n, done + 400);
					step();
				}, function (e) {
					K.add(K.empty(foot), [h('p', { cls: 'yc-err', text: e.text }), h('span', { cls: 'yl-grow' }), h('button', { type: 'button', cls: 'yl-btn pri', text: t('try_again'), onclick: function () {
						K.empty(foot);
						step();
					} })]);
				});
			}
			function end() {
				var out = [[sum.updated, 'imp_updated'], [r.twice, 'imp_twice'], [r.left + sum.unsub, 'imp_left'], [r.bad.length !== undefined ? r.bad.length : r.bad, 'imp_bad']].filter(function (x) {
					return x[0];
				});
				busy = false;
				ring.classList.add('is-done');
				K.burst(ring, 46);
				says.textContent = '';
				K.add(says, [h('b', { text: tn('imp_added', sum.added) })]);
				if (out.length) {
					says.parentNode.appendChild(h('ul', { cls: 'yc-imp-out' }, out.map(function (x) {
						return h('li', { text: tn(x[1], x[0]) });
					})));
				}
				K.add(K.empty(foot), [h('span', { cls: 'yl-grow' }), h('button', { type: 'button', cls: 'yl-btn pri', text: t('done'), onclick: function () {
					m.close();
				} })]);
				o.done(list);
			}
			step();
		}

		if (file) {
			body.classList.add('is-busy');
			first();
			read();
		} else {
			first();
		}
	}

	window.yfImport = { open: importer, dropping: dropping };
}());
