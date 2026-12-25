/**
 * Flora Admin › Campaigns: the emails, the gallery of designs, the people and
 * the results of an email. The server gives the first picture as data
 * (yfCmp.first); everything after that goes through yfKit.post().
 */
(function () {
	'use strict';
	var K = window.yfKit, C = window.yfCmp, at = document.getElementById('yf-cmp');
	if (!K || !at) {
		return;
	}
	var t = K.t, tn = K.tn, h = K.h, icon = K.icon, num = K.num, svg = K.svg;

	/* -------------------------------------------------------- small things */

	/** The language an email is shown in: the one this admin reads, when it has it. */
	function langOf(d) {
		return d.langs.indexOf(C.lang) > -1 ? C.lang : d.langs[0];
	}

	function langName(l) {
		return (C.langs[l] || {}).name || l;
	}

	/** Buttons to look at an email in another language. */
	function langSeg(langs, now, go) {
		return langs.length < 2 ? null : K.seg({ label: t('language'), value: now, go: go, list: langs.map(function (l) {
			return [l, langName(l)];
		}) });
	}

	function deviceSeg(now, go) {
		return K.seg({ label: t('screen'), value: now, go: go, list: [['wide', t('computer'), 'laptop'], ['phone', t('phone'), 'smartphone']] });
	}

	/** The designs behind some cards, asked for a few at a time. */
	var looked = {}, waiting = [], lookSoon = K.later(function () {
		var some = waiting.splice(0, 8);
		if (waiting.length) {
			lookSoon();
		}
		K.post('peek', { emails: ids('email'), designs: ids('design') }).then(function (r) {
			some.forEach(function (x) {
				var d = (r[x.kind + 's'] || {})[x.id];
				looked[x.kind + x.id] = d;
				if (d) {
					x.go(d);
				}
			});
		}, function () { /* The card keeps its quiet ground. */ });
		function ids(kind) {
			return some.filter(function (x) {
				return x.kind === kind;
			}).map(function (x) {
				return x.id;
			});
		}
	}, 60);

	function look(kind, id, go) {
		if (looked[kind + id]) {
			go(looked[kind + id]);
			return;
		}
		waiting.push({ kind: kind, id: id, go: go });
		lookSoon();
	}

	/** An email's top, seen small; it runs down to its end under the pointer. */
	function thumb(o) {
		var p = new K.Preview({ width: 680 }), box = h(o.go ? 'button' : 'div', { type: o.go ? 'button' : null, cls: 'yc-thumb', 'aria-label': o.go ? o.label : null, onclick: o.go }, [p.box]);
		K.near(box, function () {
			if (o.design) {
				p.show(o.design, o.lang || langOf(o.design));
			} else {
				look(o.kind, o.id, function (d) {
					p.show(d, langOf(d));
				});
			}
		});
		box.preview = p;
		return box;
	}

	function bar(part, all, cls) {
		return h('span', { cls: 'yc-bar' + (cls ? ' ' + cls : ''), vars: { '--v': all ? Math.min(1, part / all) : 0 } }, [h('i')]);
	}

	/** How long until a moment, in the largest units. */
	function until(utc) {
		var s = Math.round((Date.parse(utc.replace(' ', 'T') + 'Z') - Date.now()) / 1000), f;
		if (isNaN(s) || s <= 0) {
			return '';
		}
		try {
			f = new Intl.RelativeTimeFormat(C.locale + '-u-nu-latn', { numeric: 'always' });
			return s < 5400 ? f.format(Math.max(1, Math.round(s / 60)), 'minute') : (s < 129600 ? f.format(Math.round(s / 3600), 'hour') : f.format(Math.round(s / 86400), 'day'));
		} catch (e) {
			return '';
		}
	}

	function pill(c) {
		var kind = { draft: '', scheduled: 'brand', sending: 'brand', paused: 'w', sent: 'ok', canceled: '' }[c.status];
		return h('span', { cls: 'yl-tag yc-pill ' + kind + (c.status === 'sending' ? ' is-live' : '') }, [c.status === 'sending' ? h('i', { cls: 'yc-dot' }) : icon({ draft: 'pencil', scheduled: 'clock', paused: 'pause', sent: 'check', canceled: 'x' }[c.status], 14), c.label]);
	}

	/** What can be done with an email from its card or its results. */
	function doings(c, o) {
		function act(what, extra) {
			return K.post('act', Object.assign({ id: c.id, act: what }, extra || {})).then(function (r) {
				if (r.url && !(what === 'copy' && o.copied)) {
					K.go(r.url);
				} else if (r.gone) {
					o.gone(c);
				} else if (what === 'copy') {
					o.copied(r.card, r.url);
				} else if (r.card) {
					o.change(r.card, what);
				}
				return r;
			}, K.wrong);
		}
		return {
			act: act,
			rename: function () {
				K.askName({ title: t('rename'), value: c.name }).then(function (name) {
					if (name) {
						act('rename', { name: name });
					}
				});
			},
			remove: function () {
				K.ask({ title: t('delete_email', c.name), text: c.sent ? t('delete_sent') : t('delete_draft'), yes: t('delete'), danger: true }).then(function (yes) {
					if (yes) {
						act('delete');
					}
				});
			},
			stop: function () {
				K.ask({ title: t('stop_title'), text: t('stop_text', num(c.sent), num(Math.max(0, c.total - c.sent - c.failed))), yes: t('stop'), danger: true }).then(function (yes) {
					if (yes) {
						act('cancel');
					}
				});
			},
			keep: function () {
				K.post('create', { from: 'email:' + c.id, as: 'design', name: c.name }).then(function (r) {
					K.say(t('kept_design'), 'ok', { text: t('open'), go: function () {
						K.go(r.url);
					} });
				}, K.wrong);
			}
		};
	}

	function menuOf(c, o) {
		var d = doings(c, o), left = c.sent - c.opened;
		return [
			c.status === 'draft' ? { text: t('edit'), icon: 'pencil', go: function () {
				K.go(c.edit);
			} } : null,
			o.results && c.sent ? { text: t('results'), icon: 'bar-chart', go: function () {
				K.go(c.open);
			} } : null,
			c.status === 'sending' ? { text: t('pause'), icon: 'pause', go: function () {
				d.act('pause');
			} } : null,
			c.status === 'paused' ? { text: t('resume'), icon: 'play', go: function () {
				d.act('resume');
			} } : null,
			c.status === 'scheduled' ? { text: t('unschedule'), icon: 'pencil', go: function () {
				d.act('cancel');
			} } : null,
			{ text: t('rename'), icon: 'type', go: d.rename },
			{ text: t('duplicate'), icon: 'copy', go: function () {
				d.act('copy');
			} },
			(c.status === 'sent' || c.status === 'canceled') && left > 0 && c.opened ? { text: t('again', num(left)), icon: 'refresh-cw', go: function () {
				d.act('again');
			} } : null,
			{ text: t('keep_design'), icon: 'bookmark', go: d.keep },
			{ line: true },
			c.status === 'sending' || c.status === 'paused' ? { text: t('stop'), icon: 'x', danger: true, go: d.stop } : null,
			c.status !== 'sending' ? { text: t('delete'), icon: 'trash-2', danger: true, go: d.remove } : null
		];
	}

	/** Keeps sending while a screen is open, and says how far it is. */
	function runner(get, change) {
		var id = null, eye = null, off = false, leaving = 0, fresh = true;
		function next(ms) {
			clearTimeout(id);
			id = setTimeout(step, ms);
		}
		function ids(list) {
			return list.map(function (c) {
				return c.id;
			});
		}
		/** While a batch leaves, the numbers follow it. */
		function watch(list) {
			var mine = leaving;
			clearTimeout(eye);
			eye = setTimeout(function () {
				if (off || document.hidden || mine !== leaving) {
					return;
				}
				K.post('state', { ids: ids(list) }).then(function (r) {
					if (mine === leaving) {
						r.cards.forEach(change);
						watch(list);
					}
				}, function () { /* The batch itself tells. */ });
			}, 1100);
		}
		function step() {
			var list = get(), going = list.filter(function (c) {
				return c.status === 'sending';
			}), rest = list.filter(function (c) {
				return c.status === 'scheduled' || c.status === 'paused'; // Another screen, or the clock, may move them.
			});
			if (off || document.hidden || (!going.length && !rest.length)) {
				return;
			}
			leaving++;
			if (going.length) {
				watch(going);
			}
			K.post(going.length ? 'tick' : 'state', { ids: ids(going.concat(rest)) }).then(function (r) {
				var held = true;
				leaving++;
				r.cards.forEach(function (c) {
					held = held && (c.status !== 'sending' || c.wait !== '');
					change(c);
				});
				next(!going.length || held ? (fresh ? 2500 : 20000) : (r.busy ? 1300 : 700));
				fresh = false;
			}, function () {
				next(30000);
			});
		}
		document.addEventListener('visibilitychange', function () {
			if (!document.hidden) {
				next(300);
			}
		});
		return { wake: function () {
			fresh = true;
			next(400);
		}, stop: function () {
			off = true;
		} };
	}

	/* ------------------------------------------------------------ the list */

	function list(d) {
		var cards = {}, grid = h('div', { cls: 'yc-grid' }), foot = h('div', { cls: 'yc-more' }), state = { status: '', q: '' }, seq = 0, tally = d.list.counts, tabs, run, tools;

		function counts(n) {
			return {
				'': n.draft + n.scheduled + n.sending + n.paused + n.sent + n.canceled,
				going: n.scheduled + n.sending + n.paused,
				draft: n.draft,
				sent: n.sent + n.canceled
			};
		}

		/** One more here, one less there: the numbers on the filters follow. */
		function moved(from, to) {
			if (from !== to) {
				tally[from] = Math.max(0, tally[from] - 1);
				if (to) {
					tally[to]++;
				}
				tabs.count(counts(tally));
			}
		}

		function change(c) {
			var x = cards[c.id], was;
			if (!x) {
				return;
			}
			was = x.c.status;
			x.set(c);
			moved(was, c.status);
			if (was === 'sending' && c.status === 'sent') {
				K.burst(x.box, 34);
				K.say(t('sent_all', c.name, num(c.sent)), 'ok');
			}
			if (c.status !== was) {
				run.wake();
			}
		}

		function card(c) {
			var me = { c: c }, tag = h('div', { cls: 'yc-tags' }), name = h('a', { cls: 'yc-name ym-own', dir: 'auto' }), who = h('p', { cls: 'yc-who' }), body = h('div', { cls: 'yc-body' }), more, handlers;
			handlers = {
				results: true,
				change: change,
				copied: function (n, url) {
					var e;
					tally.draft++;
					tabs.count(counts(tally));
					if ((state.status === '' || state.status === 'draft') && !state.q) {
						e = card(n);
						e.classList.add('is-new');
						grid.insertBefore(e, grid.firstChild);
						e.scrollIntoView({ block: 'nearest', behavior: K.calm ? 'auto' : 'smooth' });
					}
					K.say(t('copied'), 'ok', { text: t('open'), go: function () {
						K.go(url);
					} });
				},
				gone: function () {
					moved(me.c.status, '');
					me.box.classList.add('is-gone');
					setTimeout(function () {
						me.box.remove();
						delete cards[me.c.id];
						if (!Object.keys(cards).length) {
							load(true);
						}
					}, 320);
				}
			};
			more = h('button', { type: 'button', cls: 'ym-x', 'aria-label': t('more_for', c.name), 'aria-haspopup': 'menu', onclick: function () {
				K.menu(more, menuOf(me.c, handlers));
			} }, [icon('ellipsis', 20)]);
			me.box = h('article', { cls: 'yl-tile yc-card' }, [
				thumb({ kind: 'email', id: c.id, label: t('open_x', c.name), go: function () {
					K.go(me.c.status === 'draft' ? me.c.edit : me.c.open);
				} }),
				h('div', { cls: 'yc-in' }, [h('div', { cls: 'yc-top' }, [tag, more]), h('h3', {}, [name]), who, body])
			]);
			me.set = function (n) {
				var d = doings(n, handlers), left, box;
				me.c = n;
				K.add(K.empty(tag), [pill(n), n.repeats ? h('span', { cls: 'yl-tag' }, [icon('repeat-event', 14), t('every_' + n.repeats)]) : null]);
				name.textContent = n.name;
				name.href = K.safeUrl(n.status === 'draft' ? n.edit : n.open);
				who.textContent = [n.who || (n.status === 'draft' ? t('nobody_yet') : ''), n.when].filter(Boolean).join(' · ');
				K.empty(body);
				me.box.setAttribute('data-status', n.status);
				if (n.status === 'draft') {
					body.appendChild(h('a', { cls: 'yl-btn', href: K.safeUrl(n.edit) }, [icon('pencil', 16), t('continue')]));
				} else if (n.status === 'scheduled') {
					body.appendChild(h('div', { cls: 'yc-leaves' }, [icon('send-later', 20), h('b', { text: until(n.at) || t('any_minute') }), h('span', { text: tn('people', n.total || 0) })]));
					if (!n.total) {
						body.firstChild.lastChild.remove();
					}
				} else if (n.status === 'sending' || (n.status === 'paused' && n.total)) {
					left = n.sent + n.failed;
					box = h('div', { cls: 'yc-going' }, [
						h('div', {}, [h('b', { text: num(left) }), ' ' + t('of_n', num(n.total)), h('span', { cls: 'yl-grow' }), h('span', { text: K.percent(left, n.total, 0) })]),
						bar(left, n.total, n.status === 'sending' && !n.wait ? 'is-run' : ''),
						n.wait || n.note ? h('p', { text: n.wait || n.note }) : null,
						n.status === 'paused' ? h('button', { type: 'button', cls: 'yl-btn', onclick: function () {
							d.act('resume');
						} }, [icon('play', 16), t('resume')]) : null
					]);
					body.appendChild(box);
				} else {
					body.appendChild(h('dl', { cls: 'yc-nums' }, [
						figure(t('opened_short'), K.percent(n.opened, n.sent), n.opened, n.sent),
						figure(t('clicked_short'), K.percent(n.clicked, n.sent), n.clicked, n.sent),
						n.orders ? h('div', {}, [h('dt', { text: tn('orders', n.orders) }), h('dd', { text: n.revenue || num(n.orders) })]) : h('div', {}, [h('dt', { text: t('delivered') }), h('dd', {}, [num(n.sent), n.status === 'canceled' && n.total > n.sent ? h('small', { text: ' / ' + num(n.total) }) : null])])
					]));
				}
			};
			me.set(c);
			cards[c.id] = me;
			return me.box;
		}

		function load(fresh) {
			var mine = ++seq;
			grid.classList.toggle('is-busy', !!fresh);
			K.post('list', { status: state.status, q: state.q, from: fresh ? 0 : grid.children.length }).then(function (r) {
				if (mine === seq) {
					draw(r, fresh);
				}
			}, function (e) {
				grid.classList.remove('is-busy');
				K.wrong(e);
			});
		}

		function draw(r, fresh) {
			var base;
			tally = r.counts;
			grid.classList.remove('is-busy');
			if (fresh) {
				cards = {};
				K.empty(grid);
			}
			base = grid.children.length;
			r.cards.forEach(function (c, i) {
				var e;
				if (cards[c.id]) {
					return;
				}
				e = card(c);
				e.style.setProperty('--n', i);
				grid.appendChild(e);
			});
			if (!grid.children.length) {
				grid.appendChild(h('div', { cls: 'ym-none' }, [icon('search', 28), h('p', { text: state.q ? t('none_found', state.q) : t('none_here') })]));
			}
			K.empty(foot);
			if (r.more) {
				foot.appendChild(h('button', { type: 'button', cls: 'yl-btn', text: t('show_more'), onclick: function () {
					load(false);
				} }));
			}
			tabs.count(counts(tally));
			if (base === 0 || fresh) {
				run.wake();
			}
		}

		tabs = filters([['', t('all')], ['going', t('going')], ['draft', t('drafts')], ['sent', t('sent_ones')]], function (v) {
			state.status = v;
			load(true);
		});
		tools = h('div', { cls: 'yc-tools' }, [tabs, h('span', { cls: 'yl-grow' }), search(t('search_emails'), function (q) {
			state.q = q;
			load(true);
		})]);
		run = runner(function () {
			return Object.keys(cards).map(function (k) {
				return cards[k].c;
			});
		}, change);

		warnings(d.shop);
		if (!counts(d.list.counts)['']) {
			hello(d);
			return;
		}
		if (d.garden.length) {
			at.appendChild(garden(d));
		}
		K.add(at, [tools, grid, foot]);
		draw(d.list, true);
	}

	function figure(name, value, part, all) {
		return h('div', {}, [h('dt', { text: name }), h('dd', { text: value }), bar(part, all)]);
	}

	/** Filters with how many each holds. */
	function filters(list, go) {
		var now = list[0][0], n = {}, box = h('div', { cls: 'yc-filters', role: 'group', 'aria-label': t('show') });
		function draw() {
			K.empty(box);
			list.forEach(function (x) {
				box.appendChild(h('button', { type: 'button', 'aria-pressed': x[0] === now ? 'true' : 'false', cls: x[0] === now ? 'on' : '', onclick: function () {
					if (now !== x[0]) {
						now = x[0];
						draw();
						go(now);
					}
				} }, [x[1], n[x[0]] !== undefined ? h('i', { text: num(n[x[0]]) }) : null]));
			});
		}
		box.count = function (c) {
			n = c;
			draw();
		};
		box.set = function (v) {
			now = v;
			draw();
		};
		draw();
		return box;
	}

	function search(label, go) {
		return h('div', { cls: 'ym-search' }, [icon('search', 17), h('input', { type: 'search', cls: 'yl-field', placeholder: label, 'aria-label': label, oninput: K.later(function (e) {
			go(e.target.value.trim());
		}, 300) })]);
	}

	/** What stands in the way of any email of this shop. */
	function warnings(list) {
		(list || []).forEach(function (w) {
			at.appendChild(h('div', { cls: 'yl-alert w yc-warn', role: 'note' }, [icon('triangle-alert', 18), h('span', { cls: 'yl-grow', text: w.text }), w.go ? h('a', { cls: 'yl-btn', href: K.safeUrl(w.go), text: t('fix') }) : null]));
		});
	}

	/** Before the first email: three designs the shop could send today. */
	function hello(d) {
		var fan = h('div', { cls: 'yc-fan' });
		d.hello.forEach(function (x, i) {
			var e = thumb({ design: x.design, label: t('look_at', x.name), go: function () {
				K.go(C.urls.designs + '#' + x.id);
			} });
			e.style.setProperty('--n', i);
			fan.appendChild(e);
		});
		at.appendChild(h('section', { cls: 'yl-tile yc-hello' }, [
			h('div', { cls: 'yc-hello-in' }, [
				K.bloom(9, 'is-open'),
				h('h2', { text: t('hello_title') }),
				h('p', { text: t('hello_text') }),
				h('div', { cls: 'yc-row' }, [
					h('a', { cls: 'yl-btn brand lg', href: K.safeUrl(C.urls.designs) }, [icon('palette', 18), t('choose_design')]),
					h('button', { type: 'button', cls: 'yl-btn lg', onclick: function (e) {
						make('blank', '', e.currentTarget);
					} }, [icon('plus', 18), t('start_empty')])
				]),
				h('p', { cls: 'yc-side' }, [icon('users', 16), h('a', { href: K.safeUrl(C.urls.people), text: t('add_people_first') })])
			]),
			fan
		]));
	}

	/** Makes a new draft and opens it in the studio. */
	function make(from, lookId, b, more) {
		return K.working(b, K.post('create', Object.assign({ from: from, look: lookId || '' }, more || {}))).then(function (r) {
			K.go(r.url);
		}, K.wrong);
	}

	/* ------------------------------------------------------------ the garden */

	/**
	 * The last emails as flowers: how high each stands is how many opened it,
	 * how large its bloom is how many people it reached.
	 */
	function garden(d) {
		var top = 0, big = 1, plot = h('div', { cls: 'yc-plot' }), tip = h('div', { cls: 'yc-tip', role: 'presentation' }), p = d.pulse, hero, box, max;
		d.garden.forEach(function (c) {
			top = Math.max(top, 100 * c.opened / c.sent);
			big = Math.max(big, c.sent);
		});
		max = Math.max(40, Math.min(100, Math.ceil((top + 6) / 20) * 20));
		[0, max / 2, max].forEach(function (y) {
			plot.appendChild(h('span', { cls: 'yc-lineat', vars: { '--y': y / max } }, [h('i', { text: K.hundredth(y) })]));
		});
		d.garden.forEach(function (c, i) {
			var rate = 100 * c.opened / c.sent, a;
			function show() {
				K.add(K.empty(tip), [h('b', { own: c.name }), h('span', { text: c.when }), h('dl', {}, [
					h('dt', { text: t('delivered') }), h('dd', { text: num(c.sent) }),
					h('dt', { text: t('opened') }), h('dd', { text: K.percent(c.opened, c.sent) }),
					h('dt', { text: t('clicked') }), h('dd', { text: K.percent(c.clicked, c.sent) }),
					c.orders ? h('dt', { text: tn('orders', c.orders) }) : null, c.orders ? h('dd', { text: c.revenue }) : null
				])]);
				var r = a.getBoundingClientRect(), f = plot.getBoundingClientRect(), x = r.left - f.left + r.width / 2, w = tip.offsetWidth / 2;
				tip.style.left = Math.max(w - 8, Math.min(f.width - w + 8, x)) + 'px';
				tip.style.bottom = Math.min(62, rate / max * 100) + '%';
				tip.classList.add('is-on');
			}
			function hide() {
				tip.classList.remove('is-on');
			}
			a = h('a', { cls: 'yc-flower k' + (i % 3) + (rate / max < 0.15 ? ' is-bud' : ''), href: K.safeUrl(c.open), 'aria-label': t('flower', c.name, K.percent(c.opened, c.sent), num(c.sent)), vars: { '--h': (rate / max).toFixed(3), '--s': (0.62 + 0.62 * Math.sqrt(c.sent / big)).toFixed(2), '--n': i }, onpointerenter: show, onfocus: show, onpointerleave: hide, onblur: hide }, [
				h('span', { cls: 'yc-plant' }, [h('i', { cls: 'yc-stem' }), h('i', { cls: 'yc-leaf' }), h('i', { cls: 'yc-leaf is-r' }), K.bloom(8)]),
				h('span', { cls: 'yc-label', own: c.name })
			]);
			plot.appendChild(a);
		});
		plot.appendChild(tip);
		hero = h('b', { cls: 'yc-hero' });
		box = h('section', { cls: 'yl-tile yc-garden', 'aria-label': t('garden') }, [
			h('div', { cls: 'yc-pulse' }, [
				h('span', { cls: 'yl-mut', text: t('last_30') }),
				hero,
				h('span', { text: tn('emails_out', p.sent) }),
				h('dl', {}, [
					h('div', {}, [h('dt', { text: t('opened') }), h('dd', { text: p.opened === null ? '–' : K.hundredth(p.opened) })]),
					h('div', {}, [h('dt', { text: t('clicked') }), h('dd', { text: p.clicked === null ? '–' : K.hundredth(p.clicked, 1) })]),
					h('div', {}, [h('dt', { text: tn('orders', p.orders) }), h('dd', { text: p.orders ? p.revenue : '0' })])
				])
			]),
			h('div', { cls: 'yc-bed' }, [h('header', {}, [h('h2', { cls: 'yl-h2', text: t('garden') }), h('span', { cls: 'yl-mut', text: t('garden_how') })]), plot])
		]);
		K.near(box, function () {
			K.countUp(hero, p.sent);
			box.classList.add('is-up');
		});
		return box;
	}

	/* ---------------------------------------------------------- the results */

	function report(d) {
		var c = d.card, head = h('header', { cls: 'yc-rhead' }), live = h('div'), tiles = h('div', { cls: 'yc-tiles' }), rest = h('div', { cls: 'yc-two' }), run, was = null, freshAt = Date.now(), people;

		function top() {
			var d2 = doings(c, handlers), more, left = c.sent - c.opened, done = c.status === 'sent' || c.status === 'canceled';
			more = h('button', { type: 'button', cls: 'yl-btn', 'aria-haspopup': 'menu', 'aria-label': t('more'), onclick: function () {
				K.menu(more, menuOf(c, handlers));
			} }, [icon('ellipsis', 18)]);
			K.add(K.empty(head), [
				h('a', { cls: 'yc-back', href: K.safeUrl(C.urls.list) }, [icon('arrow-left', 17), t('all_emails')]),
				h('div', { cls: 'yc-title' }, [h('h1', { cls: 'yl-h1', own: c.name }), h('div', { cls: 'yc-tags' }, [pill(c), c.repeats ? h('span', { cls: 'yl-tag' }, [icon('repeat-event', 14), t('every_' + c.repeats)]) : null]), h('p', { cls: 'yl-mut', text: [c.when, c.who, c.status === 'canceled' && c.total > c.sent ? t('stopped_at', num(c.sent), num(c.total)) : ''].filter(Boolean).join(' · ') })]),
				h('div', { cls: 'yc-row' }, [
					c.status === 'sending' ? h('button', { type: 'button', cls: 'yl-btn', onclick: function () {
						d2.act('pause');
					} }, [icon('pause', 16), t('pause')]) : null,
					c.status === 'paused' ? h('button', { type: 'button', cls: 'yl-btn brand', onclick: function () {
						d2.act('resume');
					} }, [icon('play', 16), t('resume')]) : null,
					done && c.opened && left > 0 ? h('button', { type: 'button', cls: 'yl-btn', onclick: function (e) {
						K.working(e.currentTarget, d2.act('again'));
					} }, [icon('refresh-cw', 16), t('again', num(left))]) : null,
					h('button', { type: 'button', cls: 'yl-btn', onclick: function (e) {
						K.working(e.currentTarget, K.post('act', { id: c.id, act: 'copy' })).then(function (r) {
							K.go(r.url);
						}, K.wrong);
					} }, [icon('copy', 16), t('duplicate')]),
					more
				])
			]);
		}

		var handlers = {
			results: false,
			change: function (n) {
				change(n);
				run.wake();
			},
			gone: function () {
				K.go(C.urls.list);
			}
		};

		function change(n) {
			var before = c;
			c = n;
			if (before.status !== n.status || before.name !== n.name || before.opened !== n.opened || before.when !== n.when) {
				top();
			}
			way();
			kpis();
			if (before.status === 'sending' && n.status === 'sent') {
				K.burst(live.firstChild || tiles, 60);
				K.say(t('sent_all', n.name, num(n.sent)), 'ok');
			}
			if (Date.now() - freshAt > 12000 || before.status !== n.status) {
				again();
			}
		}

		function again() {
			freshAt = Date.now();
			K.post('report', { id: c.id, mail: false }).then(function (r) {
				r.mail = d.mail;
				d = r;
				body();
				people.load();
			}, function () { /* Next time. */ });
		}

		/** While it is on its way: a ring that closes with every email. */
		function way() {
			var done = c.sent + c.failed, k, n = live.firstChild;
			if (c.status !== 'sending' && c.status !== 'paused') {
				if (n) {
					n.classList.add('is-gone');
					setTimeout(function () {
						K.empty(live);
					}, 400);
				}
				return;
			}
			if (!n) {
				n = h('section', { cls: 'yl-tile yc-way' }, [
					h('div', { cls: 'yc-ring' }, [svg('svg', { viewBox: '0 0 120 120', 'aria-hidden': 'true' }, [svg('circle', { cx: 60, cy: 60, r: 52, 'class': 't' }), svg('circle', { cx: 60, cy: 60, r: 52, 'class': 'v', pathLength: 100 })]), K.bloom(8)]),
					h('div', { cls: 'yc-way-in' }, [h('b'), h('p', { role: 'status' }), h('span', { cls: 'yl-mut' })])
				]);
				live.appendChild(n);
			}
			k = c.total ? done / c.total : 0;
			n.style.setProperty('--v', Math.round(k * 1000) / 10);
			n.style.setProperty('--open', 0.35 + 0.65 * k);
			n.classList.toggle('is-run', c.status === 'sending' && !c.wait);
			n.querySelector('b').textContent = num(done) + ' / ' + num(c.total);
			n.querySelector('p').textContent = c.status === 'paused' ? (c.note || t('paused_text')) : (c.wait || t('leaving'));
			n.querySelector('.yl-mut').textContent = c.status === 'sending' ? t('keep_open') : '';
		}

		function kpis() {
			var list = [
				['mail-send', t('delivered'), c.sent, num, c.failed ? tn('failed', c.failed) : t('no_failed')],
				d.opens ? ['mail-open', t('opened'), c.sent ? 100 * c.opened / c.sent : 0, rate, tn('people', c.opened)] : null,
				d.clicks ? ['click', t('clicked'), c.sent ? 100 * c.clicked / c.sent : 0, rate, tn('people', c.clicked)] : null,
				['shopping-bag', t('orders_from'), c.orders, num, c.revenue || t('no_orders')],
				['leave', t('left'), c.unsubs, num, c.sent && c.unsubs ? K.percent(c.unsubs, c.sent, 1) : t('nobody_left')]
			].filter(Boolean);
			function rate(x) {
				return K.hundredth(x, x < 10 ? 1 : 0);
			}
			if (tiles.children.length !== list.length) {
				K.empty(tiles);
				list.forEach(function (x, i) {
					tiles.appendChild(h('div', { cls: 'yl-tile yc-tile', vars: { '--n': i } }, [h('span', {}, [icon(x[0], 17), x[1]]), h('b'), h('small')]));
				});
				was = null;
			}
			list.forEach(function (x, i) {
				var e = tiles.children[i], b = e.querySelector('b');
				if (was === null) {
					K.countUp(b, x[2], x[3]);
				} else if (b.textContent !== x[3](x[2])) {
					b.textContent = x[3](x[2]);
				}
				e.querySelector('small').textContent = x[4];
			});
			was = true;
		}

		function body() {
			var side = h('div', { cls: 'yc-stackup' });
			K.empty(rest);
			if (c.sent && (d.opens || d.clicks)) {
				rest.appendChild(overTime(d));
			}
			if (Object.keys(d.langs).length > 1) {
				side.appendChild(byLang(d));
			}
			if (d.errors.length) {
				side.appendChild(h('section', { cls: 'yl-tile yl-card yc-errors' }, [h('h2', { cls: 'yl-h2', text: t('why_failed') }), h('ul', {}, d.errors.map(function (x) {
					return h('li', {}, [h('b', { text: num(x[1]) }), h('span', { text: x[0] || t('no_reason') })]);
				}))]));
			}
			if (side.firstChild) {
				rest.appendChild(side);
			}
			if (d.clicks && d.links.length) {
				rest.appendChild(whereClicked(d));
			} else if (d.mail) {
				rest.appendChild(whereClicked(d, true));
			}
		}

		top();
		way();
		kpis();
		body();
		people = reached(c);
		K.add(at, [head, live, tiles, rest, people.box, h('p', { cls: 'yl-mut yc-fine', text: t('estimate') })]);
		run = runner(function () {
			return [c];
		}, change);
		run.wake();
	}

	/** Opens and clicks, step by step: two lines on one scale. */
	function overTime(d) {
		var x = d.time, n = x.at.length, last = Math.min(n - 1, x.now), quiet, sets = [], box, plot, tip, cur = -1, W = 0, H = 230, L = 40, R = 14, T = 16, B = 28, max = 1, dots = [], cross, table;
		if (d.opens) {
			sets.push(['opens', t('opened'), x.opens]);
		}
		if (d.clicks) {
			sets.push(['clicks', t('clicked'), x.clicks]);
		}
		sets.forEach(function (s) {
			max = Math.max(max, Math.max.apply(null, s[2]));
			s[2] = s[2].slice(0, last + 1);
		});
		quiet = sets.every(function (s) {
			return Math.max.apply(null, s[2]) === 0;
		});
		max = nice(max);
		function nice(v) {
			var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), k = v / p;
			v = (k <= 1 ? 1 : (k <= 2 ? 2 : (k <= 4 ? 4 : (k <= 5 ? 5 : (k <= 8 ? 8 : 10))))) * p;
			return Math.max(4, v);
		}
		function px(i) {
			return L + (n > 1 ? i * (W - L - R) / (n - 1) : 0);
		}
		function py(v) {
			return T + (1 - v / max) * (H - T - B);
		}
		function draw() {
			var s, i, every, y, ticks, steps = max % 4 === 0 ? 4 : (max % 5 === 0 ? 5 : 2);
			W = plot.clientWidth;
			H = Math.max(230, plot.clientHeight);
			if (!W) {
				return;
			}
			K.empty(plot);
			s = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
			for (i = 0; i <= steps; i++) {
				y = Math.round(py(max * i / steps)) + 0.5;
				s.appendChild(svg('line', { x1: L, x2: W - R, y1: y, y2: y, 'class': 'g' }));
				s.appendChild(text(L - 8, y + 4, num(max * i / steps), 'end'));
			}
			// The days when there are several, else the hours; never closer than a word is wide.
			ticks = x.day.length > 2 ? x.day : x.ax.map(function (a, k) {
				return k;
			});
			every = Math.max(1, Math.ceil(ticks.length / Math.max(2, Math.floor((W - L) / 74))));
			for (i = 0; i < ticks.length; i += every) {
				s.appendChild(text(px(ticks[i]), H - 8, x.ax[ticks[i]], ticks[i] === 0 ? 'start' : (px(ticks[i]) > W - 40 ? 'end' : 'middle')));
			}
			dots = [];
			if (quiet) {
				plot.appendChild(s);
				plot.appendChild(h('p', { cls: 'yc-quiet' }, [K.bloom(6), h('span', { text: t('no_opens_yet') })]));
				return;
			}
			sets.forEach(function (one) {
				var line = one[2].map(function (v, k) {
					return (k ? 'L' : 'M') + px(k).toFixed(1) + ' ' + py(v).toFixed(1);
				}).join('');
				s.appendChild(svg('path', { d: line + 'L' + px(last) + ' ' + py(0) + 'L' + px(0) + ' ' + py(0) + 'Z', 'class': 'a ' + one[0] }));
				s.appendChild(svg('path', { d: line, 'class': 'l ' + one[0], pathLength: 1 }));
			});
			cross = svg('line', { y1: T, y2: H - B, 'class': 'x' });
			s.appendChild(cross);
			sets.forEach(function (one) {
				var c = svg('circle', { r: 5, 'class': 'd ' + one[0], cx: px(last), cy: py(one[2][last]) });
				dots.push(c);
				s.appendChild(c);
			});
			plot.appendChild(s);
			plot.appendChild(tip);
			hide();
			function text(tx, ty, say, side) {
				var e = svg('text', { x: tx, y: ty, 'text-anchor': side });
				e.textContent = say;
				return e;
			}
		}
		function show(i) {
			var left;
			if (quiet) {
				return;
			}
			cur = Math.max(0, Math.min(last, i));
			plot.classList.add('is-on');
			cross.setAttribute('x1', px(cur));
			cross.setAttribute('x2', px(cur));
			K.add(K.empty(tip), [h('b', { text: x.at[cur] })].concat(sets.map(function (one, k) {
				dots[k].setAttribute('cx', px(cur));
				dots[k].setAttribute('cy', py(one[2][cur]));
				return h('span', {}, [h('i', { cls: 'yc-key ' + one[0] }), one[1], h('strong', { text: num(one[2][cur]) })]);
			})));
			tip.classList.add('is-on');
			left = px(cur) + 14;
			tip.style.left = (left + tip.offsetWidth > W ? px(cur) - 14 - tip.offsetWidth : left) + 'px';
			tip.style.top = T + 'px';
		}
		function hide() {
			plot.classList.remove('is-on');
			tip.classList.remove('is-on');
			dots.forEach(function (c, k) {
				c.setAttribute('cx', px(last));
				c.setAttribute('cy', py(sets[k][2][last]));
			});
		}
		tip = h('div', { cls: 'yc-tip is-chart' });
		plot = h('div', { cls: 'yc-chart', dir: 'ltr', tabindex: '0', role: 'img', 'aria-label': quiet ? t('no_opens_yet') : t('chart_says', x.at[best(sets[0][2])], sets[0][1], num(sets[0][2][best(sets[0][2])])), onpointermove: function (e) {
			var r = plot.getBoundingClientRect();
			show(Math.round((e.clientX - r.left - L) / Math.max(1, W - L - R) * (n - 1)));
		}, onpointerleave: hide, onblur: hide, onfocus: function () {
			show(last);
		}, onkeydown: function (e) {
			var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
			if (step) {
				e.preventDefault();
				show(cur + step);
			}
		} });
		function best(list) {
			return list.indexOf(Math.max.apply(null, list));
		}
		table = h('div', { cls: 'yl-tbl-wrap', hidden: true }, [h('table', { cls: 'yl-tbl' }, [
			h('thead', {}, [h('tr', {}, [h('th', { text: t('when') })].concat(sets.map(function (s) {
				return h('th', { cls: 'r', text: s[1] });
			})))]),
			h('tbody', {}, x.at.slice(0, last + 1).map(function (a, i) {
				return h('tr', {}, [h('td', { text: a })].concat(sets.map(function (s) {
					return h('td', { cls: 'r num', text: num(s[2][i]) });
				})));
			}))
		])]);
		box = h('section', { cls: 'yl-tile yl-card yc-time' }, [
			h('header', {}, [h('h2', { cls: 'yl-h2', text: t('when_opened') }), h('span', { cls: 'yc-legend' }, sets.map(function (s) {
				return h('span', {}, [h('i', { cls: 'yc-key ' + s[0] }), s[1]]);
			})), h('button', { type: 'button', cls: 'yl-btn ghost', 'aria-pressed': 'false', onclick: function (e) {
				var on = table.hidden;
				table.hidden = !on;
				plot.hidden = on;
				e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
				e.currentTarget.lastChild.textContent = on ? t('as_chart') : t('as_table');
				if (!on) {
					draw();
				}
			} }, [icon('list', 16), h('span', { text: t('as_table') })])]),
			plot, table
		]);
		if (window.ResizeObserver) {
			new ResizeObserver(function () {
				if (plot.clientWidth && (plot.clientWidth !== W || Math.abs(Math.max(230, plot.clientHeight) - H) > 1)) {
					draw();
				}
			}).observe(plot);
		}
		setTimeout(draw, 0);
		return box;
	}

	function byLang(d) {
		return h('section', { cls: 'yl-tile yl-card yc-langs' }, [h('h2', { cls: 'yl-h2', text: t('by_language') }), h('table', { cls: 'yl-tbl' }, [
			h('thead', {}, [h('tr', {}, [h('th', { text: t('language') }), h('th', { cls: 'r', text: t('delivered') }), h('th', { text: t('opened') }), h('th', { text: t('clicked') })])]),
			h('tbody', {}, Object.keys(d.langs).sort(function (a, b) {
				return d.langs[b][0] - d.langs[a][0];
			}).map(function (l) {
				var x = d.langs[l];
				return h('tr', {}, [h('td', { text: langName(l) }), h('td', { cls: 'r num', text: num(x[0]) }), h('td', {}, [h('div', { cls: 'yc-cellbar' }, [h('b', { text: K.percent(x[1], x[0]) }), bar(x[1], x[0])])]), h('td', {}, [h('div', { cls: 'yc-cellbar' }, [h('b', { text: K.percent(x[2], x[0]) }), bar(x[2], x[0], 'is-b')])])]);
			}))
		])]);
	}

	/** The email itself, with what each link drew on the link. */
	function whereClicked(d, bare) {
		var langs = Object.keys(d.mail), now = langs.indexOf(C.lang) > -1 ? C.lang : langs[0], pins = h('div', { cls: 'yc-pins' }), side = h('ol', { cls: 'yc-links' }), p, rows = {}, total = 0, spots = [], subject = h('p', { cls: 'yc-subject' });
		p = new K.Preview({ width: 680, tall: true, read: true, ready: function (doc) {
			var seen = {};
			spots = [];
			total = 0;
			[].forEach.call(doc.querySelectorAll('a[href]'), function (a) {
				var m = /yf-go=[^&]*-(\d+)(?:$|[^\d])/.exec(a.getAttribute('href'));
				a.addEventListener('click', function (e) {
					e.preventDefault();
				});
				if (m && d.links[+m[1]] && !bare) {
					spots.push([+m[1], a]);
					if (!seen[m[1]]) {
						seen[m[1]] = 1;
						total += d.links[+m[1]].n;
					}
				}
			});
			names(Object.keys(seen).map(Number));
			place();
		} });
		/** The links of this language, the most followed first. */
		function names(list) {
			var most = 1;
			rows = {};
			K.empty(side);
			list.sort(function (a, b) {
				return d.links[b].n - d.links[a].n;
			}).slice(0, 12).forEach(function (i, at) {
				var x = d.links[i];
				most = at ? most : Math.max(1, x.n);
				rows[i] = h('li', { cls: x.n ? '' : 'is-none', onpointerenter: function () {
					light(i, true);
				}, onpointerleave: function () {
					light(i, false);
				} }, [h('a', { href: K.safeUrl(x.url), target: '_blank', rel: 'noopener', title: short(x.url), own: x.name || short(x.url) }), h('span', { cls: 'num', text: tn('clicks', x.n) }), bar(x.n, most)]);
				side.appendChild(rows[i]);
			});
		}
		function place() {
			var seen = {};
			K.empty(pins);
			spots.forEach(function (s) {
				var r = s[1].getBoundingClientRect(), x = d.links[s[0]], pin, img = s[1].querySelector('img');
				if (img) {
					r = img.getBoundingClientRect();
				}
				if (!r.width || seen[s[0]] || !x.n) {
					return;
				}
				seen[s[0]] = 1;
				pin = h('span', { cls: 'yc-pin', 'data-link': s[0], title: t('share', K.percent(x.n, total, 0), tn('clicks', x.n)), text: K.percent(x.n, total, 0), vars: { '--w': (0.25 + 0.75 * x.n / total).toFixed(2) } });
				// On a picture in its middle; on words beside them, so that they can be read.
				pin.style.left = Math.min((img ? r.left + r.width / 2 : r.right) * p.k + (img ? 0 : 16), p.box.clientWidth - 26) + 'px';
				pin.style.top = (img ? r.top + r.height / 2 : r.top) * p.k + 'px';
				pin.addEventListener('pointerenter', function () {
					light(s[0], true);
				});
				pin.addEventListener('pointerleave', function () {
					light(s[0], false);
				});
				pins.appendChild(pin);
			});
		}
		function light(i, on) {
			[].forEach.call(pins.querySelectorAll('[data-link="' + i + '"]'), function (e) {
				e.classList.toggle('is-lit', on);
			});
			if (rows[i]) {
				rows[i].classList.toggle('is-lit', on);
			}
		}
		function show(l) {
			now = l;
			subject.textContent = window.yfMail.personal(d.mail[l].subject, K.me(l));
			p.put(K.finish(d.mail[l].html, l));
		}
		p.box.appendChild(pins);
		if (window.ResizeObserver) {
			new ResizeObserver(K.later(place, 80)).observe(p.box);
		}
		setTimeout(function () {
			show(now);
		}, 0);
		return h('section', { cls: 'yl-tile yl-card yc-where' + (bare ? ' is-bare' : '') }, [
			h('header', {}, [h('h2', { cls: 'yl-h2', text: bare ? t('the_email') : t('where_clicked') }), langSeg(langs, now, show)]),
			h('div', { cls: 'yc-where-in' }, [h('div', { cls: 'yc-mail' }, [subject, p.box]), bare ? null : side])
		]);
	}

	/** An address without what the theme added to it. */
	function short(url) {
		var u;
		try {
			u = new URL(url);
			['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
				u.searchParams.delete(k);
			});
			url = (u.host === window.location.host ? '' : u.host) + decodeURI(u.pathname) + (u.search === '?' ? '' : u.search);
			return url === '/' ? t('home') : url;
		} catch (e) {
			return url;
		}
	}

	/** Who received it, and what each did. */
	function reached(c) {
		var state = { show: 'all', q: '', page: 1 }, body = h('tbody'), foot = h('div', { cls: 'yc-pager' }), seq = 0, box, head, csv;
		function load() {
			var mine = ++seq;
			csv.href = K.safeUrl(C.urls.csv + '&id=' + c.id + '&show=' + state.show);
			box.classList.add('is-busy');
			K.post('reached', { id: c.id, show: state.show, q: state.q, page: state.page }).then(function (r) {
				if (mine !== seq) {
					return;
				}
				box.classList.remove('is-busy');
				K.empty(body);
				r.rows.forEach(function (p) {
					var what = p.status === 'failed' ? ['b', t('failed_one')] : (p.left ? ['w', t('left_one')] : (p.clicks ? ['ok', t('clicked_one')] : (p.opens ? ['ok', t('opened_one')] : (p.status === 'sent' ? ['', t('delivered_one')] : ['', t('waiting')]))));
					body.appendChild(h('tr', {}, [
						h('td', { 'data-label': t('person') }, [h('div', { cls: 'yc-person' }, [h('span', { cls: 'yl-av', text: (p.name || p.email).charAt(0).toUpperCase() }), h('div', {}, [p.user ? h('a', { href: K.safeUrl(p.user) }, [h('b', { own: p.name || p.email })]) : h('b', { own: p.name || p.email }), p.name ? h('span', { text: p.email }) : null])])]),
						h('td', { 'data-label': t('language'), text: langName(p.lang) }),
						h('td', { 'data-label': t('state') }, [h('span', { cls: 'yl-tag ' + what[0], text: what[1] }), p.error ? h('small', { cls: 'yc-why', text: p.error }) : null]),
						h('td', { cls: 'r num', 'data-label': t('opens'), text: p.opens ? num(p.opens) : '–' }),
						h('td', { cls: 'r num', 'data-label': t('clicks_n'), text: p.clicks ? num(p.clicks) : '–' }),
						h('td', { 'data-label': t('when'), text: p.opened || p.sent || '–' })
					]));
				});
				if (!r.rows.length) {
					body.appendChild(h('tr', {}, [h('td', { colspan: '6', cls: 'yc-nobody', text: state.q ? t('none_found', state.q) : t('nobody_here') })]));
				}
				pager(foot, r.n, state.page, 50, function (n) {
					state.page = n;
					load();
				});
			}, function (e) {
				box.classList.remove('is-busy');
				K.wrong(e);
			});
		}
		csv = h('a', { cls: 'yl-btn' }, [icon('download', 16), t('csv')]);
		head = filters([['all', t('all')], ['opened', t('opened')], ['unopened', t('unopened')], ['clicked', t('clicked')], ['failed', t('failed_ones')], ['left', t('left')]], function (v) {
			state.show = v;
			state.page = 1;
			load();
		});
		box = h('section', { cls: 'yl-tile yl-card yc-people' }, [
			h('header', {}, [h('h2', { cls: 'yl-h2', text: t('who_got') }), csv]),
			h('div', { cls: 'yc-tools' }, [head, h('span', { cls: 'yl-grow' }), search(t('search_people'), function (q) {
				state.q = q;
				state.page = 1;
				load();
			})]),
			h('div', { cls: 'yl-tbl-wrap' }, [h('table', { cls: 'yl-tbl yc-stack' }, [h('thead', {}, [h('tr', {}, [h('th', { text: t('person') }), h('th', { text: t('language') }), h('th', { text: t('state') }), h('th', { cls: 'r', text: t('opens') }), h('th', { cls: 'r', text: t('clicks_n') }), h('th', { text: t('when') })])]), body])]),
			foot
		]);
		K.near(box, load);
		return { box: box, load: load };
	}

	function pager(box, n, page, per, go) {
		var last = Math.max(1, Math.ceil(n / per));
		K.empty(box);
		if (n) {
			box.appendChild(h('span', { cls: 'yl-mut', text: t('rows', num((page - 1) * per + 1), num(Math.min(n, page * per)), num(n)) }));
		}
		if (last > 1) {
			K.add(box, [h('span', { cls: 'yl-grow' }), h('button', { type: 'button', cls: 'yl-btn', disabled: page <= 1, onclick: function () {
				go(page - 1);
			} }, [icon('arrow-left', 16), t('prev')]), h('button', { type: 'button', cls: 'yl-btn', disabled: page >= last, onclick: function () {
				go(page + 1);
			} }, [t('next'), icon('arrow-right', 16)])]);
		}
	}

	/* ---------------------------------------------------------- the gallery */

	function designs(d) {
		var lookNow = '', lang = C.lang, cards = [], grid, looks, own;

		/** A design wearing the look chosen above. */
		function dressed(x) {
			return lookNow ? Object.assign({}, x, { look: lookNow, style: {} }) : x;
		}
		function langFor(x) {
			return x.langs.indexOf(lang) > -1 ? lang : x.langs[0];
		}

		looks = h('div', { cls: 'yc-looks', role: 'radiogroup', 'aria-label': t('look') });
		function drawLooks() {
			K.empty(looks);
			[''].concat(Object.keys(C.kit.looks)).forEach(function (k) {
				var l = C.kit.looks[k];
				looks.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': k === lookNow ? 'true' : 'false', cls: k === lookNow ? 'on' : '', onclick: function () {
					lookNow = k;
					drawLooks();
					cards.forEach(function (c) {
						c();
					});
				} }, [l ? swatch(l) : h('span', { cls: 'yc-swatch is-all' }, [icon('palette', 16)]), h('span', { text: l ? l.name : t('own_look') })]));
			});
		}
		drawLooks();

		function card(x, i, o) {
			var box, pic, seen = false, design = x.design || null;
			function draw() {
				if (seen && design) {
					pic.preview.show(o.plain ? design : dressed(design), langFor(design));
				}
			}
			pic = thumb({ design: null, kind: o.kind, id: x.id, label: t('look_at', x.name), go: function () {
				if (design) {
					big(x, design, o);
				}
			} });
			box = h('article', { cls: 'yc-design', id: 'd-' + o.kind + '-' + x.id, vars: { '--n': i % 8 } }, [pic, h('div', { cls: 'yc-design-in' }, [h('div', {}, [h('h3', { own: x.name }), x['for'] || x.when ? h('p', { text: x['for'] || x.when }) : null]), o.more ? o.more(x, box) : null])]);
			cards.push(draw);
			K.near(pic, function () {
				seen = true;
				if (design) {
					draw();
				}
			});
			if (!design) {
				K.near(pic, function () {
					look(o.kind, x.id, function (got) {
						design = got;
						draw();
					});
				});
			}
			return box;
		}

		/** One design, large: in each look, each language, on each screen. */
		function big(x, design, o) {
			var look2 = lookNow && !o.plain ? lookNow : design.look, l = langFor(design), wide = 'wide', p, m, use, stage, row;
			function now() {
				return look2 === design.look ? design : Object.assign({}, design, { look: look2, style: {} });
			}
			function draw() {
				p.show(now(), l);
				subject.textContent = K.finish(window.yfMail.esc(now().subject[l] || ''), l).replace(/&amp;/g, '&').replace(/&#039;/g, '’').replace(/&quot;/g, '”');
			}
			var subject = h('b');
			p = new K.Preview({ width: 720, tall: true, motion: true, read: true });
			stage = h('div', { cls: 'yc-stage', 'data-screen': 'wide', tabindex: '0', role: 'region', 'aria-label': t('preview') }, [h('div', { cls: 'yc-screen' }, [h('div', { cls: 'yc-inbox' }, [h('span', { cls: 'yl-av', text: (C.base.l[l].site || '•').charAt(0).toUpperCase() }), h('div', {}, [h('span', { text: C.base.l[l].site }), subject])]), p.box])]);
			row = h('div', { cls: 'yc-looks is-side', role: 'radiogroup', 'aria-label': t('look') });
			function drawRow() {
				K.empty(row);
				Object.keys(C.kit.looks).forEach(function (k) {
					row.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': k === look2 ? 'true' : 'false', cls: k === look2 ? 'on' : '', onclick: function () {
						look2 = k;
						drawRow();
						draw();
					} }, [swatch(C.kit.looks[k]), h('span', { text: C.kit.looks[k].name })]));
				});
			}
			drawRow();
			use = h('button', { type: 'button', cls: 'yl-btn brand lg wide', onclick: function () {
				make(o.kind + ':' + x.id, look2 === design.look ? '' : look2, use);
			} }, [icon('mail', 18), t('use_design')]);
			m = K.modal({ label: x.name, cls: 'is-big', head: h('h2', { own: x.name }), kids: [stage, h('aside', { cls: 'yc-about' }, [
				x['for'] ? h('p', { cls: 'yl-mut', text: x['for'] }) : null,
				h('div', { cls: 'yc-row' }, [langSeg(design.langs, l, function (v) {
					l = v;
					draw();
				}), deviceSeg(wide, function (v) {
					stage.setAttribute('data-screen', v);
					p.size(v === 'phone' ? 390 : 720);
				})]),
				o.plain ? null : h('h3', { text: t('look') }),
				o.plain ? null : row,
				h('span', { cls: 'yl-grow' }),
				use,
				h('p', { cls: 'yl-mut yc-fine', text: t('use_hint') })
			])], onclose: function () {
				p.end();
			} });
			draw();
			use.focus({ preventScroll: true });
		}

		function mineMenu(x, box) {
			var b = h('button', { type: 'button', cls: 'ym-x', 'aria-haspopup': 'menu', 'aria-label': t('more_for', x.name), onclick: function () {
				K.menu(b, [
					{ text: t('edit'), icon: 'pencil', go: function () {
						K.go(C.urls.studio + '&design=' + x.id);
					} },
					{ text: t('rename'), icon: 'type', go: function () {
						K.askName({ title: t('rename'), value: x.name }).then(function (name) {
							if (name) {
								K.post('design', { act: 'rename', id: x.id, name: name }).then(function (r) {
									x.name = r.name;
									b.closest('.yc-design').querySelector('h3').textContent = r.name;
								}, K.wrong);
							}
						});
					} },
					{ line: true },
					{ text: t('delete'), icon: 'trash-2', danger: true, go: function () {
						K.ask({ title: t('delete_design', x.name), text: t('delete_design_text'), yes: t('delete'), danger: true }).then(function (yes) {
							if (yes) {
								K.post('design', { act: 'delete', id: x.id }).then(function () {
									var e = b.closest('.yc-design');
									e.classList.add('is-gone');
									setTimeout(function () {
										e.remove();
									}, 320);
								}, K.wrong);
							}
						});
					} }
				]);
			} }, [icon('ellipsis', 20)]);
			return b;
		}

		grid = h('div', { cls: 'yc-designs' }, [
			h('button', { type: 'button', cls: 'yc-blank', vars: { '--n': 0 }, onclick: function (e) {
				make('blank', lookNow, e.currentTarget);
			} }, [K.bloom(8), h('div', {}, [h('b', { text: t('start_empty') }), h('span', { text: t('start_empty_text') })]), h('i', { cls: 'yc-bricks', 'aria-hidden': 'true' }, [h('i'), h('i'), h('i'), h('i'), h('i')]), icon('arrow-right', 20)])
		].concat(d.starters.map(function (x, i) {
			return card(x, i + 1, { kind: 'starter' });
		})));

		own = d.mine.length ? h('div', { cls: 'yc-designs is-small' }, d.mine.map(function (x, i) {
			return card(x, i, { kind: 'design', plain: true, more: mineMenu });
		})) : h('div', { cls: 'yl-tile yc-note' }, [icon('bookmark', 22), h('p', { text: t('mine_none') }), h('button', { type: 'button', cls: 'yl-btn', onclick: function (e) {
			make('blank', '', e.currentTarget, { as: 'design', name: t('my_design') });
		} }, [icon('plus', 16), t('new_design')])]);

		K.add(at, [
			h('div', { cls: 'yc-dress' }, [looks, langSeg(C.shopLangs, lang, function (v) {
				lang = v;
				cards.forEach(function (c) {
					c();
				});
			})]),
			grid,
			h('header', { cls: 'yc-sec' }, [h('h2', { cls: 'yl-h2', text: t('mine') }), d.mine.length ? h('button', { type: 'button', cls: 'yl-btn', onclick: function (e) {
				make('blank', '', e.currentTarget, { as: 'design', name: t('my_design') });
			} }, [icon('plus', 16), t('new_design')]) : null]),
			own,
			d.emails.length ? h('header', { cls: 'yc-sec' }, [h('h2', { cls: 'yl-h2', text: t('earlier') })]) : null,
			d.emails.length ? h('div', { cls: 'yc-designs is-small' }, d.emails.map(function (x, i) {
				return card(x, i, { kind: 'email', plain: true });
			})) : null
		]);

		// Straight to one of them (from the first screen).
		d.starters.some(function (x) {
			if (window.location.hash === '#' + x.id) {
				setTimeout(function () {
					big(x, x.design, { kind: 'starter' });
				}, 250);
				return true;
			}
			return false;
		});
	}

	/** A look at a glance: its paper, its accent, its petals. */
	function swatch(l) {
		return h('span', { cls: 'yc-swatch', 'aria-hidden': 'true', vars: { '--a': l.bg, '--b': l.accent, '--p1': l.petal[1], '--p2': l.petal[2], '--i': l.ink } }, [h('i'), h('i'), h('i')]);
	}

	/* ----------------------------------------------------------- the people */

	function people(d) {
		var state = { show: 'all', list: 0, from: '', q: '', page: 1 }, picked = {}, body = h('tbody'), foot = h('div', { cls: 'yc-pager' }), side = h('div', { cls: 'yc-lists' }), tabs, seq = 0, box, bulk, all, csv, lists = d.lists, now = d, title = h('h2', { cls: 'yl-h2' });

		function load(keep) {
			var mine = ++seq;
			if (!keep) {
				picked = {};
			}
			csv.href = K.safeUrl(C.urls.csv + '&show=' + state.show + '&list=' + state.list + '&from=' + state.from + '&q=' + encodeURIComponent(state.q));
			box.classList.add('is-busy');
			K.post('contacts', state).then(function (r) {
				if (mine === seq) {
					box.classList.remove('is-busy');
					draw(r);
				}
			}, function (e) {
				box.classList.remove('is-busy');
				K.wrong(e);
			});
		}

		function draw(r) {
			now = r;
			lists = r.lists;
			tabs.count(r.counts);
			drawLists();
			K.empty(body);
			r.rows.forEach(function (p) {
				var name = (p.first + ' ' + p.last).trim(), check = h('input', { type: 'checkbox', 'aria-label': t('select_x', p.email), onchange: function () {
					if (check.checked) {
						picked[p.email] = 1;
					} else {
						delete picked[p.email];
					}
					tr.classList.toggle('is-on', check.checked);
					drawBulk();
				} }), tr;
				check.checked = !!picked[p.email];
				tr = h('tr', { cls: check.checked ? 'is-on' : '' }, [
					h('td', { cls: 'yc-check' }, [check]),
					h('td', { 'data-label': t('person') }, [h('button', { type: 'button', cls: 'yc-person', onclick: function () {
						edit(p);
					} }, [h('span', { cls: 'yl-av', text: (name || p.email).charAt(0).toUpperCase() }), h('div', {}, [h('b', { own: name || p.email }), name ? h('span', { text: p.email }) : null])])]),
					h('td', { 'data-label': t('state') }, [h('span', { cls: 'yl-tag ' + ({ active: 'ok', pending: 'w', bad: 'b' }[p.status] || ''), text: p.label })]),
					h('td', { 'data-label': t('language'), text: p.lang ? langName(p.lang) : '–' }),
					h('td', { cls: 'yl-wrap', 'data-label': t('lists') }, [p.lists.length ? h('span', { cls: 'yc-in-lists' }, p.lists.map(function (x) {
						return h('i', { own: x });
					})) : h('span', { cls: 'yl-faint', text: '–' })]),
					h('td', { 'data-label': t('from') }, [h('span', { title: p.agreed || null, text: p.from }), h('small', { cls: 'yc-why', text: p.day })])
				]);
				body.appendChild(tr);
			});
			if (!r.rows.length) {
				body.appendChild(h('tr', {}, [h('td', { colspan: '6', cls: 'yc-nobody' }, [state.q ? t('none_found', state.q) : (r.everyone ? t('nobody_here') : t('nobody_yet_text'))])]));
			}
			title.textContent = state.list ? (lists.filter(function (l) {
				return l.id === state.list;
			})[0] || {}).name || t('everyone') : t('everyone');
			pager(foot, r.n, r.page, r.per, function (n) {
				state.page = n;
				load(true);
				box.scrollIntoView({ block: 'start', behavior: K.calm ? 'auto' : 'smooth' });
			});
			drawBulk();
		}

		function drawBulk() {
			var list = Object.keys(picked), n = list.length, here = now.rows.length;
			all.checked = here > 0 && now.rows.every(function (p) {
				return picked[p.email];
			});
			all.indeterminate = n > 0 && !all.checked;
			bulk.classList.toggle('is-on', n > 0);
			K.empty(bulk);
			if (!n) {
				return;
			}
			function act(what, extra, say) {
				return K.post('contacts_act', Object.assign({ act: what, emails: list }, extra || {})).then(function () {
					K.say(say, 'ok');
					load();
				}, K.wrong);
			}
			K.add(bulk, [
				h('b', { text: tn('chosen', n) }),
				h('button', { type: 'button', cls: 'yl-btn', 'aria-haspopup': 'menu', onclick: function (e) {
					K.menu(e.currentTarget, lists.map(function (l) {
						return { text: l.name, icon: 'folder', go: function () {
							act('list', { list: l.id }, t('put_on', l.name));
						} };
					}).concat([lists.length ? { line: true } : null, { text: t('new_list'), icon: 'folder-plus', go: function () {
						newList().then(function (id) {
							if (id) {
								act('list', { list: id }, t('done'));
							}
						});
					} }]), { start: true });
				} }, [icon('folder-plus', 16), t('add_to_list')]),
				state.list ? h('button', { type: 'button', cls: 'yl-btn', onclick: function () {
					act('unlist', { list: state.list }, t('done'));
				} }, [icon('x', 16), t('off_list')]) : null,
				h('button', { type: 'button', cls: 'yl-btn', onclick: function () {
					K.ask({ title: tn('leave_title', n), text: t('leave_text'), yes: t('leave_yes'), danger: true }).then(function (yes) {
						if (yes) {
							act('leave', {}, t('done'));
						}
					});
				} }, [icon('leave', 16), t('leave_yes')]),
				h('button', { type: 'button', cls: 'yl-btn danger', onclick: function () {
					K.ask({ title: tn('delete_people', n), text: t('delete_people_text'), yes: t('delete'), danger: true }).then(function (yes) {
						if (yes) {
							act('delete', {}, t('done'));
						}
					});
				} }, [icon('trash-2', 16), t('delete')])
			]);
		}

		/* The lists. */

		function newList(l) {
			return K.askName({ title: l ? t('rename') : t('new_list'), text: l ? '' : t('new_list_text'), value: l ? l.name : '', hint: t('list_hint') }).then(function (name) {
				if (!name) {
					return 0;
				}
				return K.post('a_list', { act: 'save', id: l ? l.id : 0, name: name }).then(function (r) {
					lists = r.lists;
					drawLists();
					return r.id;
				}, function (e) {
					K.wrong(e);
					return 0;
				});
			});
		}

		function drawLists() {
			K.empty(side);
			K.add(side, [h('header', {}, [h('h2', { cls: 'yl-h2', text: t('lists') }), h('button', { type: 'button', cls: 'ym-x', 'aria-label': t('new_list'), title: t('new_list'), onclick: function () {
				newList();
			} }, [icon('folder-plus', 19)])]), one({ id: 0, name: t('everyone'), n: now.everyone })].concat(lists.map(one)));
			if (!lists.length) {
				side.appendChild(h('p', { cls: 'yl-mut', text: t('lists_text') }));
			}
			function one(l) {
				var on = state.list === l.id, more = l.id ? h('button', { type: 'button', cls: 'ym-x', 'aria-haspopup': 'menu', 'aria-label': t('more_for', l.name), onclick: function () {
					K.menu(more, [{ text: t('rename'), icon: 'type', go: function () {
						newList(l);
					} }, { text: t('delete'), icon: 'trash-2', danger: true, go: function () {
						K.ask({ title: t('delete_list', l.name), text: t('delete_list_text'), yes: t('delete'), danger: true }).then(function (yes) {
							if (yes) {
								K.post('a_list', { act: 'delete', id: l.id }).then(function (r) {
									lists = r.lists;
									if (state.list === l.id) {
										state.list = 0;
									}
									load();
								}, K.wrong);
							}
						});
					} }]);
				} }, [icon('ellipsis', 18)]) : null;
				return h('div', { cls: 'yc-list' + (on ? ' on' : '') }, [h('button', { type: 'button', 'aria-pressed': on ? 'true' : 'false', onclick: function () {
					state.list = l.id;
					state.page = 1;
					load();
				} }, [icon(l.id ? 'folder' : 'users', 17), h('span', { own: l.name }), h('i', { text: num(l.n) })]), more || h('span', { cls: 'yc-gap' })]);
			}
		}

		/* One person. */

		function edit(p) {
			var f = p || { id: 0, email: '', first: '', last: '', lang: C.lang, 'in': state.list ? [state.list] : [] }, email, first, last, lang = f.lang || C.lang, checks = [], m, err = h('p', { cls: 'yc-err', role: 'alert' }), ok;
			email = h('input', { type: 'email', cls: 'yl-field', value: f.email, autocomplete: 'off', dir: 'ltr', autofocus: !p });
			first = h('input', { type: 'text', cls: 'yl-field', value: f.first, autocomplete: 'off' });
			last = h('input', { type: 'text', cls: 'yl-field', value: f.last, autocomplete: 'off' });
			function save(e) {
				if (e) {
					e.preventDefault();
				}
				err.textContent = '';
				K.working(ok, K.post('contact', { id: f.id, email: email.value, first: first.value, last: last.value, lang: lang, lists: checks.filter(function (c) {
					return c.checked;
				}).map(function (c) {
					return +c.value;
				}) })).then(function () {
					m.close();
					K.say(t('saved'), 'ok');
					load(true);
				}, function (x) {
					err.textContent = x.text;
				});
			}
			ok = h('button', { type: 'button', cls: 'yl-btn pri', onclick: save, text: t('save') });
			m = K.modal({ title: p ? t('edit_person') : t('add_person'), cls: 'is-small', kids: [h('form', { cls: 'yc-form', onsubmit: save }, [
				h('label', {}, [h('span', { text: t('email') }), email]),
				h('div', { cls: 'yc-pair' }, [h('label', {}, [h('span', { text: t('first_name') }), first]), h('label', {}, [h('span', { text: t('last_name') }), last])]),
				h('div', {}, [h('span', { cls: 'yc-lab', text: t('language') }), K.seg({ label: t('language'), value: lang, go: function (v) {
					lang = v;
				}, list: Object.keys(C.langs).map(function (l) {
					return [l, langName(l)];
				}) })]),
				lists.length ? h('div', {}, [h('span', { cls: 'yc-lab', text: t('lists') }), h('div', { cls: 'yc-checks' }, lists.map(function (l) {
					var c = h('input', { type: 'checkbox', value: l.id });
					c.checked = f['in'].indexOf(l.id) > -1;
					checks.push(c);
					return h('label', {}, [c, h('span', { own: l.name })]);
				}))]) : null,
				p && p.agreed ? h('p', { cls: 'yl-mut yc-fine', text: t('agreed_how', p.agreed) }) : null,
				p ? null : h('p', { cls: 'yl-mut yc-fine', text: t('by_hand') }),
				err,
				h('button', { type: 'submit', cls: 'ym-hide', tabindex: '-1', 'aria-hidden': 'true' })
			])], foot: [h('button', { type: 'button', cls: 'yl-btn ghost', text: t('cancel'), onclick: function () {
				m.close();
			} }), ok] });
		}

		/* The table. */

		all = h('input', { type: 'checkbox', 'aria-label': t('select_all'), onchange: function () {
			now.rows.forEach(function (p) {
				if (all.checked) {
					picked[p.email] = 1;
				} else {
					delete picked[p.email];
				}
			});
			draw(now);
		} });
		bulk = h('div', { cls: 'yc-bulk', role: 'region', 'aria-label': t('chosen_label') });
		csv = h('a', { cls: 'yl-btn' }, [icon('download', 16), t('csv')]);
		tabs = filters([['all', t('all')], ['active', d.states.active], ['pending', d.states.pending], ['left', d.states.left], ['bad', d.states.bad]], function (v) {
			state.show = v;
			state.page = 1;
			load();
		});
		box = h('section', { cls: 'yl-tile yl-card yc-people' }, [
			h('header', {}, [title, h('div', { cls: 'yc-row' }, [csv, h('button', { type: 'button', cls: 'yl-btn', onclick: function () {
				edit(null);
			} }, [icon('user-plus', 16), t('add_person')])])]),
			h('div', { cls: 'yc-tools' }, [tabs]),
			h('div', { cls: 'yc-tools' }, [search(t('search_people'), function (q) {
				state.q = q;
				state.page = 1;
				load();
			}), h('select', { cls: 'yl-field yc-from', 'aria-label': t('from'), onchange: function (e) {
				state.from = e.target.value;
				state.page = 1;
				load();
			} }, [['', t('from_any')], ['form', t('from_form')], ['popup', t('from_popup')], ['import', t('from_file')], ['manual', t('from_hand')]].map(function (x) {
				return h('option', { value: x[0], text: x[1] });
			}))]),
			h('div', { cls: 'yl-tbl-wrap' }, [h('table', { cls: 'yl-tbl yc-stack' }, [h('thead', {}, [h('tr', {}, [h('th', { cls: 'yc-check' }, [all]), h('th', { text: t('person') }), h('th', { text: t('state') }), h('th', { text: t('language') }), h('th', { text: t('lists') }), h('th', { text: t('from') })])]), body])]),
			foot, bulk
		]);
		K.add(at, [
			h('section', { cls: 'yl-tile yc-door' }, [
				h('div', { cls: 'yc-drop', 'data-drop': '' }, [icon('file-up', 30), h('h2', { text: t('import_title') }), h('p', { text: t('import_text') })]),
				h('div', { cls: 'yc-row' }, [h('button', { type: 'button', cls: 'yl-btn brand', onclick: function () {
					imports(null);
				} }, [icon('file-up', 17), t('import_file')]), h('button', { type: 'button', cls: 'yl-btn', onclick: function () {
					imports(null, true);
				} }, [icon('clipboard-list', 17), t('import_paste')])])
			]),
			h('div', { cls: 'yc-cols' }, [h('aside', { cls: 'yl-tile yl-card' }, [side]), box])
		]);
		window.yfImport.dropping(at.querySelector('.yc-door'), function (file) {
			imports(file);
		});
		draw(d);
		csv.href = K.safeUrl(C.urls.csv + '&show=all');

		function imports(file, paste) {
			window.yfImport.open({ file: file, paste: paste, list: state.list, lists: lists, newList: newList, done: function () {
				load();
			} });
		}
	}

	/* -------------------------------------------------------------- opening */

	({ list: list, report: report, designs: designs, people: people })[C.page](C.first);
}());
