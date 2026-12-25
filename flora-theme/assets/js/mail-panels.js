/**
 * The email studio, the panels around the page: blocks and ready sections to
 * take from, the look, the layers, and the settings of what is chosen.
 *
 * The settings are built from the fields of each block (inc/modules/campaigns/
 * design.php), named in admin-studio.php. Each control reads the design again
 * after every change, wherever that change was made.
 */
(function () {
	'use strict';
	var S = window.yfStudio, K = window.yfKit, R = window.yfRich, Y = window.yfMail;
	if (!S || !S.page) {
		return;
	}
	var C = K.C, O = C.studio, h = K.h, t = K.t, icon = K.icon, svg = K.svg;

	/* ------------------------------------------------------ small drawings */

	function flower(x, y, r, a, b, n) {
		var kids = [], i;
		n = n || 6;
		for (i = 0; i < n; i++) {
			kids.push(svg('ellipse', { cx: x, cy: y - r * 0.58, rx: r * 0.33, ry: r * 0.5, fill: a, transform: 'rotate(' + i * 360 / n + ' ' + x + ' ' + y + ')' }));
		}
		kids.push(svg('circle', { cx: x, cy: y, r: r * 0.24, fill: b || 'var(--y)' }));
		return svg('g', {}, kids);
	}
	function bars(list, fill) {
		return list.map(function (b) {
			return svg('rect', { x: b[0], y: b[1], width: b[2], height: b[3] || 3, rx: (b[3] || 3) / 2, fill: fill || 'var(--i2)' });
		});
	}
	function letters(s, x, y, size, fill) {
		var e = svg('text', { x: x, y: y, 'text-anchor': 'middle', 'font-size': size, fill: fill || 'var(--i)' });
		e.textContent = s;
		return e;
	}

	/** What each block looks like, in the colours of this very email. */
	var MINI = {
		heading: function () { return [letters('Aa', 32, 29, 27)]; },
		text: function () { return bars([[10, 9, 44], [10, 16, 40], [10, 23, 44], [10, 30, 25]]); },
		button: function () { return [svg('rect', { x: 11, y: 12, width: 42, height: 17, rx: 8.5, fill: 'var(--b)' })].concat(bars([[22, 19, 20]], 'var(--bt)')); },
		card: function () { return [svg('g', { transform: 'rotate(-5 32 20)' }, [svg('rect', { x: 14, y: 5, width: 36, height: 30, rx: 3, fill: '#fff', stroke: 'var(--l)' })].concat(bars([[19, 11, 25], [19, 17, 20]]), [svg('path', { d: 'M20 28c3-5 5 3 7 0s3-3 5-1 4 0 8-2', fill: 'none', stroke: 'var(--a)', 'stroke-width': 1.8, 'stroke-linecap': 'round' })]))]; },
		links: function () { return bars([[5, 18, 14], [25, 18, 14], [45, 18, 14]], 'var(--i)'); },
		scene: function () { return [svg('circle', { cx: 32, cy: 20, r: 16, fill: 'var(--t)' }), svg('circle', { cx: 32, cy: 20, r: 11, fill: 'var(--a)', opacity: 0.28 }), flower(32, 19, 13, 'var(--a)')]; },
		image: function () { return [svg('rect', { x: 11, y: 5, width: 42, height: 30, rx: 5, fill: 'var(--t)' }), svg('circle', { cx: 42, cy: 14, r: 4, fill: 'var(--a)' }), svg('path', { d: 'M11 30l12-12 9 9 6-5 15 12.6A5 5 0 0 1 48 35H16a5 5 0 0 1-5-5Z', fill: 'var(--a)', opacity: 0.55 })]; },
		petals: function () { return [[12, 8, -30], [27, 23, 40], [40, 9, 10], [52, 26, -60], [15, 31, 80]].map(function (p) { return svg('path', { d: 'M0-6C4-4 5 3 0 6C-5 3-4-4 0-6Z', fill: 'var(--a)', opacity: 0.45 + (p[0] % 3) * 0.2, transform: 'translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')' }); }); },
		products: function () { return [9, 34].reduce(function (a, x) { return a.concat([svg('rect', { x: x, y: 4, width: 21, height: 23, rx: 4, fill: 'var(--t)' }), flower(x + 10.5, 15.5, 8, 'var(--a)')], bars([[x + 3, 31, 15, 2.6]], 'var(--i)')); }, []); },
		coupon: function () { return [svg('path', { d: 'M9 8h46a3 3 0 0 1 3 3v4a5 5 0 0 0 0 10v4a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-4a5 5 0 0 0 0-10v-4a3 3 0 0 1 3-3Z', fill: 'var(--t)' }), svg('path', { d: 'M40 11v18', stroke: 'var(--a)', 'stroke-width': 1.6, 'stroke-dasharray': '2.4 2.6' }), letters('%', 24, 27, 19, 'var(--a)')]; },
		count: function () { return [4, 19, 34, 49].map(function (x, i) { return svg('g', {}, [letters('0217'[i], x + 6, 25, 19)]); }).concat(bars([[6, 31, 8, 2], [21, 31, 8, 2], [36, 31, 8, 2], [51, 31, 8, 2]], 'var(--a)')); },
		date: function () { return bars([[25, 5, 14, 2.6]]).concat([letters('14', 32, 28, 23, 'var(--a)')], bars([[22, 33, 20, 3]], 'var(--i)')); },
		review: function () { return [12, 22, 32, 42, 52].map(function (x) { return svg('path', { d: 'M0-4.6 1.4-1.5 4.8-1.2 2.2 1 3 4.4 0 2.6-3 4.4-2.2 1-4.8-1.2-1.4-1.5Z', fill: 'var(--a)', transform: 'translate(' + x + ' 11)' }); }).concat(bars([[12, 21, 40], [17, 28, 30]], 'var(--i)')); },
		app: function () { return [svg('rect', { x: 9, y: 4, width: 18, height: 32, rx: 4, fill: 'var(--i)' }), svg('rect', { x: 11, y: 6.5, width: 14, height: 27, rx: 2, fill: 'var(--t)' }), flower(18, 19, 6, 'var(--a)'), svg('rect', { x: 33, y: 10, width: 23, height: 8.6, rx: 4.3, fill: 'var(--i)' }), svg('rect', { x: 33, y: 22, width: 23, height: 8.6, rx: 4.3, fill: 'var(--i)' })]; },
		logo: function () { return [flower(18, 20, 10, 'var(--a)')].concat(bars([[31, 14, 24, 4], [31, 22, 16, 3]], 'var(--i)')); },
		social: function () { return [11, 25, 39, 53].map(function (x) { return svg('circle', { cx: x, cy: 20, r: 5, fill: 'var(--i)' }); }); },
		line: function () { return [svg('rect', { x: 8, y: 19, width: 48, height: 2, rx: 1, fill: 'var(--i)' })]; },
		space: function () { return [svg('path', { d: 'M10 7h44M10 33h44', stroke: 'var(--l2)', 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }), svg('path', { d: 'M32 12v16M28 15l4-4 4 4M28 25l4 4 4-4', fill: 'none', stroke: 'var(--a)', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]; },
		html: function () { return [svg('path', { d: 'M22 11 12 20l10 9M42 11l10 9-10 9M35 8l-6 24', fill: 'none', stroke: 'var(--i)', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]; }
	};
	/** What the choices of a field look like. */
	var WAYS = {
		'scene.shape': {
			halo: function () { return [svg('circle', { cx: 32, cy: 20, r: 17, fill: 'var(--t)' }), svg('circle', { cx: 32, cy: 20, r: 11, fill: 'var(--a)', opacity: 0.35 })]; },
			sun: function () { return [svg('circle', { cx: 32, cy: 24, r: 15, fill: 'var(--a)' })]; },
			bloom: function () { return [flower(32, 20, 19, 'var(--t)', 'var(--a)', 8)]; },
			ribbon: function () { return [svg('path', { d: 'M2 28C16 4 26 38 40 18S58 8 63 14', fill: 'none', stroke: 'var(--a)', 'stroke-width': 7, 'stroke-linecap': 'round' })]; },
			steps: function () { return [svg('path', { d: 'M8 38V28h16v-9h16v-9h16v28Z', fill: 'var(--t)' }), svg('path', { d: 'M8 28h16v-9h16v-9h16', fill: 'none', stroke: 'var(--a)', 'stroke-width': 2.4 })]; },
			orbit: function () { return [svg('ellipse', { cx: 32, cy: 20, rx: 24, ry: 9, fill: 'none', stroke: 'var(--a)', 'stroke-width': 1.8, transform: 'rotate(-18 32 20)' }), svg('ellipse', { cx: 32, cy: 20, rx: 24, ry: 9, fill: 'none', stroke: 'var(--a)', 'stroke-width': 1.8, opacity: 0.45, transform: 'rotate(18 32 20)' }), svg('circle', { cx: 32, cy: 20, r: 6, fill: 'var(--t)' })]; }
		},
		'products.look': {
			pair: function () { return [[8, 23], [33, 23]].map(function (p) { return svg('rect', { x: p[0], y: 6, width: p[1], height: 28, rx: 4, fill: 'var(--t)' }); }); },
			trio: function () { return [5, 24, 43].map(function (x) { return svg('rect', { x: x, y: 8, width: 16, height: 24, rx: 3.5, fill: 'var(--t)' }); }); },
			rows: function () { return [svg('rect', { x: 8, y: 4, width: 20, height: 14, rx: 3, fill: 'var(--t)' }), svg('rect', { x: 36, y: 22, width: 20, height: 14, rx: 3, fill: 'var(--t)' })].concat(bars([[33, 8, 22], [33, 13, 14], [8, 26, 22], [16, 31, 14]])); },
			one: function () { return [svg('rect', { x: 12, y: 3, width: 40, height: 24, rx: 4, fill: 'var(--t)' })].concat(bars([[20, 31, 24, 4]], 'var(--i)')); }
		},
		'products.pic': {
			stage: function () { return [svg('rect', { x: 14, y: 3, width: 36, height: 34, rx: 6, fill: 'var(--t)' }), svg('ellipse', { cx: 32, cy: 32, rx: 12, ry: 3, fill: 'var(--a)', opacity: 0.35 }), flower(32, 19, 12, 'var(--a)')]; },
			photo: function () { return MINI.image(); }
		},
		'button.kind': {
			solid: function () { return MINI.button(); },
			outline: function () { return [svg('rect', { x: 11, y: 12, width: 42, height: 17, rx: 8.5, fill: 'none', stroke: 'var(--i)', 'stroke-width': 1.8 })].concat(bars([[22, 19, 20]], 'var(--i)')); },
			link: function () { return bars([[18, 15, 28]], 'var(--i)').concat(bars([[18, 23, 28, 2]], 'var(--a)')); }
		},
		'date.look': {
			big: function () { return MINI.date(); },
			side: function () { return [svg('rect', { x: 8, y: 8, width: 21, height: 24, rx: 4, fill: 'var(--t)' }), letters('14', 18.5, 25, 13)].concat(bars([[35, 12, 20], [35, 19, 22], [35, 26, 14]])); }
		},
		'line.kind': {
			hair: function () { return [svg('rect', { x: 8, y: 19.5, width: 48, height: 1, fill: 'var(--i)' })]; },
			bold: function () { return [svg('rect', { x: 8, y: 18, width: 48, height: 4, rx: 1, fill: 'var(--i)' })]; },
			dots: function () { return [22, 32, 42].map(function (x) { return svg('circle', { cx: x, cy: 20, r: 2.8, fill: 'var(--i)' }); }); },
			short: function () { return [svg('rect', { x: 23, y: 18, width: 18, height: 4, rx: 1, fill: 'var(--i)' })]; }
		}
	};
	['image.ratio', 'scene.ratio'].forEach(function (key) {
		WAYS[key] = {};
		['', '1:1', '4:5', '3:4', '4:3', '3:2', '16:9'].forEach(function (v) {
			WAYS[key][v] = function () {
				var p = v === '' ? [4, 3] : v.split(':').map(Number), f = Math.min(44 / p[0], 30 / p[1]), w = p[0] * f, y = p[1] * f;
				return [svg('rect', { x: 32 - w / 2, y: 20 - y / 2, width: w, height: y, rx: 3, fill: v === '' ? 'none' : 'var(--t)', stroke: 'var(--a)', 'stroke-width': 1.5, 'stroke-dasharray': v === '' ? '3 3' : null })];
			};
		});
	});

	function mini(draw) {
		return svg('svg', { viewBox: '0 0 64 40', 'class': 'ys-mini', 'aria-hidden': 'true' }, draw());
	}

	/** The colours of the email, for the drawings of the panels. */
	function paint(e) {
		var s = Y.style(S.design, S.rtl()), dark = Y.dark(s.paper);
		[['--a', s.accent], ['--b', s.btn], ['--bt', s.btnt], ['--t', s.tint], ['--i', s.ink], ['--i2', Y.mix(s.ink2, s.paper, 55)], ['--l', s.line], ['--l2', Y.mix(s.ink2, s.paper, 45)], ['--p', s.paper], ['--y', dark ? '#fff' : s.petal[0] === '#ffffff' ? '#ffd76e' : s.petal[0]], ['--hf', s.hf], ['--hw', s.hw]].forEach(function (x) {
			e.style.setProperty(x[0], x[1]);
		});
	}

	/** The letters of the emails, for their names and samples in the panels. */
	function faces() {
		var css = '';
		if (document.getElementById('ys-faces')) {
			return;
		}
		Object.keys(C.kit.fonts).forEach(function (f) {
			C.kit.fonts[f].files.forEach(function (x) {
				css += "@font-face{font-family:'" + C.kit.fonts[f].name + "';font-style:" + x[2] + ';font-weight:' + x[1] + ';' + (x[3] ? 'font-stretch:' + x[3] + ';' : '') + 'font-display:swap;src:url(' + K.data.base.root + '/?yf-font=' + x[0] + ") format('woff2')}";
			});
		});
		document.head.appendChild(h('style', { id: 'ys-faces', text: css }));
	}

	/* -------------------------------------------------------- the controls */

	/** A setting with its name above it. */
	function field(label, kids, o) {
		o = o || {};
		return h('div', { cls: 'ys-f' + (o.cls ? ' ' + o.cls : ''), 'data-f': o.id }, [label ? h('div', { cls: 'ys-lab' }, [h('span', { text: label }), o.side || null]) : null].concat(kids, [o.hint ? h('p', { cls: 'ys-hint', text: o.hint }) : null]));
	}

	function group(title, kids, o) {
		return h('section', { cls: 'ys-group' + (o && o.cls ? ' ' + o.cls : '') }, [title ? h('h3', { text: title }) : null].concat(kids));
	}

	/** A number to slide. late: only told when it is let go (its picture takes a moment to draw). */
	function slider(o) {
		var range, box, own = false;
		function show(v) {
			range.value = v;
			box.value = v;
			range.style.setProperty('--p', (v - o.min) / (o.max - o.min) * 100 + '%');
		}
		function give(v, key) {
			v = Math.max(o.min, Math.min(o.max, Math.round(Number(v)) || 0));
			show(v);
			if (v !== o.get()) {
				own = true;
				o.set(v, key);
				own = false;
			}
		}
		range = h('input', { type: 'range', min: o.min, max: o.max, step: 1, cls: 'ys-range', 'aria-label': o.label, oninput: function () {
			if (o.late) {
				show(Number(range.value));
			} else {
				give(range.value, 'slide-' + o.id);
			}
		}, onchange: function () {
			give(range.value, o.late ? '' : 'slide-' + o.id);
		}, ondblclick: function () {
			if (o.def !== undefined) {
				give(o.def, '');
			}
		} });
		box = h('input', { type: 'text', inputmode: 'numeric', cls: 'ys-num', 'aria-label': o.label, onfocus: function () {
			box.select();
		}, onchange: function () {
			give(box.value, '');
		}, onkeydown: function (e) {
			var by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
			if (by) {
				e.preventDefault();
				give(o.get() + by * (e.shiftKey ? 10 : 1), 'slide-' + o.id);
			} else if (e.key === 'Enter') {
				give(box.value, '');
			}
		} });
		show(o.get());
		return { el: field(o.label, [h('div', { cls: 'ys-slide' }, [range, h('span', { cls: 'ys-unit' }, [box, o.unit ? h('i', { text: o.unit }) : null])])], { hint: o.hint }), sync: function () {
			if (!own && document.activeElement !== box) {
				show(o.get());
			}
		} };
	}

	/** One of a few, side by side or as small drawings. */
	function choice(o) {
		var draw = WAYS[o.id], box, set;
		if (!draw) {
			box = K.seg({ list: o.of, value: o.get(), label: o.label, cls: 'ys-seg' + (o.of.length > 4 && !o.of[0][2] ? ' is-many' : ''), go: function (v) {
				o.set(v, '');
			} });
			set = box.set;
		} else {
			box = h('div', { cls: 'ys-ways', role: 'radiogroup', 'aria-label': o.label }, o.of.map(function (x) {
				return h('button', { type: 'button', role: 'radio', 'data-v': x[0], title: x[1], 'aria-label': x[1], onclick: function () {
					o.set(x[0], '');
					set(x[0]);
				} }, [mini(draw[x[0]]), h('span', { text: x[1] })]);
			}));
			set = function (v) {
				[].forEach.call(box.children, function (b) {
					var on = b.getAttribute('data-v') === String(v);
					b.classList.toggle('on', on);
					b.setAttribute('aria-checked', on ? 'true' : 'false');
				});
			};
			set(o.get());
		}
		return { el: field(o.label, [box], { hint: o.hint }), sync: function () {
			if (!box.contains(document.activeElement) || draw) {
				set(o.get());
			}
		} };
	}

	function flag(o) {
		var e = K.toggle({ label: o.label, desc: o.hint, value: o.get(), go: function (v) {
			o.set(v, '');
		} });
		return { el: h('div', { cls: 'ys-f' }, [e]), sync: function () {
			e.querySelector('input').checked = !!o.get();
		} };
	}

	var NAMES = ['paper', 'bg', 'soft', 'tint', 'accent', 'acct', 'btn', 'ink', 'ink2'];

	/** A colour: one of the look, so that it changes with it, or one of one's own. */
	function color(o) {
		var box = h('div', { cls: 'ys-dots', role: 'radiogroup', 'aria-label': o.label });
		function show() {
			var now = o.get(), s = Y.style(S.design, false), hex = /^#/.test(now), seen = {};
			K.empty(box);
			function dot(v, name, cls, c) {
				box.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': now === v ? 'true' : 'false', cls: 'ys-dot' + cls + (now === v ? ' on' : ''), title: name, 'aria-label': name, vars: c ? { '--c': c } : {}, onclick: function () {
					o.set(v, '');
					show();
				} }));
			}
			dot('', o.none ? t('c_none') : t('c_auto'), o.none ? ' is-none' : ' is-auto', null);
			NAMES.forEach(function (n) {
				if (!seen[s[n]] || now === n) {
					dot(n, t('c_' + n), '', s[n]);
				}
				seen[s[n]] = 1;
			});
			box.appendChild(h('label', { cls: 'ys-dot is-own' + (hex ? ' on' : ''), title: t('own_color'), vars: hex ? { '--c': now } : {} }, [h('input', { type: 'color', value: hex ? now : s.accent, 'aria-label': t('own_color'), oninput: function (e) {
				o.set(e.target.value.toLowerCase(), 'tint-' + o.id);
			}, onchange: show })]));
		}
		show();
		return { el: field(o.label, [box], { hint: o.hint }), sync: function () {
			if (!box.contains(document.activeElement) || document.activeElement.type !== 'color') {
				show();
			}
		} };
	}

	/* ------------------------------------------- texts, in every language */

	/** The same text in each language of the email. rich: with marks and lines of its own. */
	function texts(o) {
		var langs = S.design.langs, boxes = {}, few = langs.length < 2, head = null;
		function other(l) { // What that language shows while it has no words of its own.
			var v = o.get();
			return v[l] ? '' : S.say(v, l);
		}
		function put(l, v) {
			var x = o.get();
			if (v === '') {
				delete x[l];
			} else {
				x[l] = v;
			}
		}
		function row(l, e) {
			return h('div', { cls: 'ys-tongue' + (few ? ' is-one' : '') }, [few ? null : h('i', { text: C.langs[l].name }), e]);
		}
		langs.forEach(function (l) {
			var e;
			if (o.rich) {
				e = h('div', { cls: 'ys-write', contenteditable: S.locked ? 'false' : 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': o.label + (few ? '' : ': ' + C.langs[l].name), dir: C.langs[l].dir, lang: l, spellcheck: 'true' });
				S.script(e);
				e.addEventListener('focus', function () {
					if (o.follow !== false) {
						S.setLang(l);
					}
					S.write({ el: e, key: o.id, lang: l, canvas: false, was: null, set: function (html) {
						put(l, html);
					} });
				});
				e.addEventListener('blur', function () {
					setTimeout(function () {
						if (S.pen() && S.pen().el === e && !S.aside() && !K.busyWindow() && document.hasFocus() && document.activeElement !== e) {
							S.drop();
							sync();
						}
					}, 0);
				});
				e.addEventListener('mouseup', later);
				e.addEventListener('keyup', later);
			} else {
				e = h('input', { type: 'text', cls: 'yl-field', dir: C.langs[l].dir, lang: l, maxlength: 300, 'aria-label': o.label + (few ? '' : ': ' + C.langs[l].name), onfocus: function () {
					if (o.follow !== false) {
						S.setLang(l);
					}
				}, oninput: function () {
					S.change('line-' + o.id + l, function () {
						put(l, e.value);
					});
				} });
			}
			boxes[l] = e;
		});
		function later() {
			var p = S.pen(), e = p && p.el, s;
			if (e && !p.canvas) {
				s = R.selection(e, R.read(e));
				if (s) {
					p.was = s;
					S.tell('pen');
				}
			}
		}
		function sync() {
			langs.forEach(function (l) {
				var e = boxes[l], v = o.get()[l] || '', hint = other(l);
				if (o.rich) {
					e.setAttribute('data-hint', hint ? R.words(R.parse(hint)) : (o.empty || ''));
					if (S.pen() && S.pen().el === e) {
						return;
					}
					if (e.yeWas !== v) {
						e.yeWas = v;
						S.fill(e, R.write(R.parse(v), true));
					} else if (e.yeWas === v && R.write(R.read(e)) !== v) {
						S.fill(e, R.write(R.parse(v), true));
					}
				} else {
					e.setAttribute('placeholder', hint || o.empty || '');
					if (document.activeElement !== e && e.value !== v) {
						e.value = v;
					}
				}
			});
		}
		sync();
		if (o.rich) {
			head = h('span', { cls: 'ys-marks' }, S.formats(['b', 'e', 'a', 'k', 'tag']));
		}
		return { el: field(o.label, langs.map(function (l) {
			return row(l, boxes[l]);
		}), { side: head, hint: o.hint, id: o.id }), sync: sync, words: function (p) { // Written on the page: the box here says the same.
			if (!p || p.el !== boxes[p.lang]) {
				sync();
			}
		} };
	}

	/* ------------------------------------------------- things of the shop */

	/** An address, written or chosen from the shop's own pages. */
	function address(o) {
		var e = h('input', { type: 'text', cls: 'yl-field', dir: 'ltr', placeholder: o.empty || 'https://', 'aria-label': o.label, onchange: function () {
			var v = e.value.trim(), url = R.link(v);
			e.classList.toggle('is-wrong', v !== '' && url === '');
			if (v === '' || url !== '') {
				e.value = url;
				o.set(url, '');
			}
		} });
		function sync() {
			if (document.activeElement !== e) {
				e.value = o.get();
				e.classList.remove('is-wrong');
			}
		}
		sync();
		return { el: field(o.label, [h('div', { cls: 'ys-line' }, [e, K.button({ icon: 'shopping-bag', label: t('from_shop'), cls: 'yl-btn ys-sq', go: function () {
			K.pick({ what: 'links', title: t('where_to'), hint: t('find_link'), row: S.linkRow, go: function (r) {
				o.set(r[0].url, '');
				e.value = r[0].url;
			} });
		} })])], { hint: o.hint }), sync: sync };
	}

	/** Something of the shop that is chosen: how it looks, and a way to choose another. */
	function chosen(o) {
		var box = h('div', { cls: 'ys-thing' });
		function show() {
			K.empty(box);
			K.add(box, o.show());
		}
		show();
		return { el: field(o.label, [box], { hint: o.hint }), sync: show, show: show };
	}

	var known = {}; // Products by id, as the pickers show them.

	function learn(ids, then) {
		var miss = ids.filter(function (id) {
			return !known[id];
		});
		if (!miss.length) {
			return true;
		}
		miss.forEach(function (id) {
			known[id] = { id: id, name: '…' };
		});
		K.post('find', { what: 'products', ids: miss }).then(function (r) {
			r.items.forEach(function (x) {
				known[x.id] = x;
			});
			then();
		}, function () { /* Its name comes when it is asked again. */ });
		return false;
	}

	function productRow(x) {
		return [x.img ? h('img', { src: K.safeUrl(x.img), alt: '', loading: 'lazy' }) : h('span', { cls: 'ys-noimg' }, [icon('flower', 22)]), h('span', { cls: 'yl-grow' }, [h('b', { text: x.name }), h('small', { text: (x.price || '') + (x.off ? ' · ' + t('sold_out') : '') })])];
	}

	function product(o) {
		var me = chosen({ label: o.label, hint: o.hint, show: function () {
			var id = o.get(), x;
			if (id) {
				learn([id], function () {
					me.show();
				});
			}
			x = id ? known[id] : null;
			return [
				h('button', { type: 'button', cls: 'ys-pickme', onclick: ask }, x ? productRow(x) : [h('span', { cls: 'ys-noimg' }, [icon('sparkles', 20)]), h('span', { cls: 'yl-grow' }, [h('b', { text: t('auto_flower') }), h('small', { text: t('auto_flower_text') })])]),
				x ? K.button({ icon: 'x', label: t('auto_flower'), cls: 'ys-tool', go: function () {
					o.set(0, '');
					me.show();
				} }) : null
			];
		} });
		function ask() {
			K.pick({ what: 'products', title: t('which_flowers'), hint: t('find_product'), grid: true, picked: o.get() ? [String(o.get())] : [], only: function (x) {
				return x.cut || !o.cut;
			}, none: t('no_cut'), row: productRow, go: function (r) {
				known[r[0].id] = r[0];
				o.set(r[0].id, '');
				me.show();
			} });
		}
		return me;
	}

	function products(o) {
		var me = chosen({ label: o.label, hint: o.hint, show: function () {
			var ids = o.get();
			learn(ids, function () {
				me.show();
			});
			return ids.map(function (id, i) {
				return h('div', { cls: 'ys-mini-row' }, productRow(known[id]).concat([
					i ? K.button({ icon: 'arrow-up', label: t('up'), cls: 'ys-tool', size: 16, go: function () {
						var x = ids.slice();
						x.splice(i - 1, 0, x.splice(i, 1)[0]);
						o.set(x, '');
						me.show();
					} }) : null,
					K.button({ icon: 'x', label: t('take_out'), cls: 'ys-tool', size: 16, go: function () {
						o.set(ids.filter(function (y) {
							return y !== id;
						}), '');
						me.show();
					} })
				]));
			}).concat([K.button({ icon: 'plus', text: ids.length ? t('change_bouquets') : t('choose_bouquets'), cls: 'yl-btn wide', go: function () {
				K.pick({ what: 'products', title: t('which_bouquets'), hint: t('find_product'), grid: true, many: 12, picked: ids.map(String), row: productRow, go: function (r) {
					r.forEach(function (x) {
						if (x.name) {
							known[x.id] = x;
						}
					});
					o.set(r.map(function (x) {
						return Number(x.id);
					}), '');
					me.show();
				} });
			} })]);
		} });
		return me;
	}

	var cats = null;
	function category(o) {
		var e = h('select', { cls: 'yl-field', 'aria-label': o.label, onchange: function () {
			o.set(Number(e.value), '');
		} });
		function fill() {
			K.empty(e);
			e.appendChild(h('option', { value: 0, text: t('all_cats') }));
			(cats || []).forEach(function (c) {
				e.appendChild(h('option', { value: c.id, text: c.name + ' (' + K.num(c.n) + ')' }));
			});
			e.value = String(o.get());
		}
		fill();
		if (!cats) {
			K.post('find', { what: 'cats' }).then(function (r) {
				cats = r.items;
				fill();
			}, K.wrong);
		}
		return { el: field(o.label, [e], { hint: o.hint }), sync: function () {
			e.value = String(o.get());
		} };
	}

	/** A picture of the shop's library. */
	function picture(o) {
		var urls = {}, me = chosen({ label: o.label, hint: o.hint, show: function () {
			var id = o.get(), a;
			if (id && !urls[id] && window.wp && wp.media) {
				a = wp.media.attachment(id);
				urls[id] = small(a.toJSON());
				if (!urls[id]) {
					a.fetch().then(function () {
						urls[id] = small(a.toJSON());
						if (urls[id]) {
							me.show();
						}
					});
				}
			}
			return [
				h('button', { type: 'button', cls: 'ys-photo' + (id ? ' has' : ''), onclick: ask }, id ? [urls[id] ? h('img', { src: K.safeUrl(urls[id]), alt: '' }) : null, h('span', { text: t('other_picture') })] : [icon('image-up', 26), h('span', { text: t('choose_picture') })]),
				id ? K.button({ icon: 'x', label: t('take_out'), cls: 'ys-tool', go: function () {
					o.set(0, '');
					me.show();
				} }) : null
			];
		} });
		function small(x) {
			return x.sizes ? (x.sizes.medium || x.sizes.thumbnail || x.sizes.full || x).url : x.url || '';
		}
		function ask() {
			K.media({ go: function (x) {
				urls[x.id] = small(x);
				o.set(x.id, '', x);
				me.show();
			} });
		}
		me.ask = ask;
		return me;
	}

	/* ------------------------------------------------------------- coupons */

	function couponRow(x) {
		return [h('span', { cls: 'ys-noimg' }, [icon('ticket', 20)]), h('span', { cls: 'yl-grow' }, [h('b', { dir: 'auto', text: x.code.toUpperCase() }), h('small', { text: [x.off, x.until, x.gone ? t('coupon_gone') : ''].filter(Boolean).join(' · ') })])];
	}

	function coupon(o) {
		var me = chosen({ label: o.label, hint: o.hint, show: function () {
			var code = o.get(), x = code ? K.data.get['c|' + code] : null, l = C.lang;
			return [
				code ? h('button', { type: 'button', cls: 'ys-pickme', onclick: ask }, couponRow({ code: code, off: x && x.ok ? x.off[l] || '' : (x ? t('coupon_none') : ''), until: x && x.ok ? x.until[l] || '' : '', gone: x && x.ok ? x.gone : 0 })) : null,
				h('div', { cls: 'ys-line' }, [
					code ? null : K.button({ icon: 'ticket', text: t('choose_coupon'), cls: 'yl-btn yl-grow', go: ask }),
					K.button({ icon: 'plus', text: t('new_coupon'), cls: 'yl-btn yl-grow', go: function () {
						fresh(function (c) {
							K.forget('c|' + c.code);
							o.set(c.code, '');
							me.show();
						});
					} })
				])
			];
		} });
		function ask() {
			K.pick({ what: 'coupons', title: t('which_coupon'), hint: t('find_coupon'), none: t('no_coupons'), picked: [o.get()], only: function (x) {
				return !x.gone;
			}, row: couponRow, go: function (r) {
				o.set(r[0].code, '');
				me.show();
			} });
		}
		return me;
	}

	/** A new coupon, without leaving the email. */
	function fresh(then) {
		var x = { type: 'percent', n: '10', code: '', until: '', once: true, min: '' }, code, n, unit, m, note = h('p', { cls: 'ys-wrong', role: 'alert', hidden: true }), make;
		function show() {
			n.parentNode.hidden = x.type === 'ship';
			unit.textContent = x.type === 'percent' ? '%' : O.money;
		}
		code = h('input', { type: 'text', cls: 'yl-field', dir: 'ltr', maxlength: 40, placeholder: 'ROSES10', autofocus: true, 'aria-label': t('coupon_code'), autocapitalize: 'characters', spellcheck: 'false', oninput: function () {
			x.code = code.value;
		} });
		n = h('input', { type: 'text', inputmode: 'decimal', cls: 'yl-field', value: x.n, 'aria-label': t('how_much'), oninput: function () {
			x.n = n.value;
		} });
		unit = h('i');
		function done(e) {
			if (e) {
				e.preventDefault();
			}
			K.working(make, K.post('coupon', x)).then(function (c) {
				m.close();
				then(c);
				K.say(t('coupon_made', c.code.toUpperCase()), 'ok');
			}, function (e2) {
				note.hidden = false;
				note.textContent = e2.text;
				(e2.code === 'n' ? n : code).focus();
			});
		}
		make = h('button', { type: 'button', cls: 'yl-btn pri', text: t('make_coupon'), onclick: done });
		m = K.modal({ title: t('new_coupon'), cls: 'is-small', kids: [h('form', { cls: 'ys-form', onsubmit: done }, [
			field(t('coupon_code'), [code], { hint: t('coupon_code_hint') }),
			field(t('coupon_type'), [K.seg({ list: [['percent', t('by_percent')], ['amount', t('by_amount')], ['ship', t('by_ship')]], value: x.type, label: t('coupon_type'), cls: 'ys-seg', go: function (v) {
				x.type = v;
				show();
			} })]),
			field(t('how_much'), [h('div', { cls: 'ys-with' }, [n, unit])]),
			h('div', { cls: 'ys-two' }, [
				field(t('last_day'), [h('input', { type: 'date', cls: 'yl-field', min: O.now.slice(0, 10), 'aria-label': t('last_day'), onchange: function (e) {
					x.until = e.target.value;
				} })]),
				field(t('least_order'), [h('div', { cls: 'ys-with' }, [h('input', { type: 'text', inputmode: 'decimal', cls: 'yl-field', 'aria-label': t('least_order'), oninput: function (e) {
					x.min = e.target.value;
				} }), h('i', { text: O.money })])])
			]),
			K.toggle({ label: t('once_each'), value: true, go: function (v) {
				x.once = v;
			} }),
			note,
			h('input', { type: 'submit', hidden: true })
		])], foot: [h('button', { type: 'button', cls: 'yl-btn ghost', text: t('cancel'), onclick: function () {
			m.close();
		} }), make] });
		show();
	}

	/* --------------------------------------------------- days and moments */

	function pad(n) {
		return (n < 10 ? '0' : '') + n;
	}
	/** The shop's clock now, as a date whose UTC parts are the shop's own. */
	var opened = Date.now();
	S.clock = function () {
		var p = O.now.split(/[-T:]/).map(Number);
		return new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3], p[4]) + Date.now() - opened);
	};
	/** A moment of the shop's clock, some days from now (or from a day). */
	S.moment = function (days, time, from) {
		var p = from ? from.split('-').map(Number) : null, d = p ? new Date(Date.UTC(p[0], p[1] - 1, p[2])) : S.clock();
		d.setUTCDate(d.getUTCDate() + days);
		return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + 'T' + (time || pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()));
	};
	/** Days until the next such day of the week (0 = Sunday), today not counted. */
	S.nextDay = function (dow) {
		return (dow - S.clock().getUTCDay() + 6) % 7 + 1;
	};

	function moment(o) {
		var e = h('input', { type: 'datetime-local', cls: 'yl-field', min: O.now, 'aria-label': o.label, onchange: function () {
			o.set(e.value.slice(0, 16), '');
		} });
		function sync() {
			if (document.activeElement !== e) {
				e.value = o.get();
			}
		}
		sync();
		return { el: field(o.label, [e, h('div', { cls: 'ys-quick' }, [[1, t('in_a_day')], [3, t('in_3_days')], [7, t('in_a_week')]].map(function (x) {
			return h('button', { type: 'button', text: x[1], onclick: function () {
				o.set(S.moment(x[0], '20:00'), '');
				sync();
			} });
		}))], { hint: o.hint }), sync: sync };
	}

	function day(o) {
		var e = h('input', { type: 'date', cls: 'yl-field', min: O.now.slice(0, 10), 'aria-label': o.label, onchange: function () {
			o.set(e.value, '');
		} });
		function sync() {
			if (document.activeElement !== e) {
				e.value = o.get();
			}
		}
		sync();
		return { el: field(o.label, [e, h('div', { cls: 'ys-quick' }, O.days.map(function (x) {
			return h('button', { type: 'button', title: x[2], text: x[1], onclick: function () {
				o.set(x[0], '');
				sync();
			} });
		}))], { hint: o.hint }), sync: sync };
	}

	function review(o) {
		function row(x) {
			return [h('span', { cls: 'yl-grow' }, [h('b', { text: x.by + (x.city ? ' · ' + x.city : '') }), h('small', { cls: 'ys-stars', text: '★★★★★'.slice(0, x.stars) }), h('small', { text: x.text })])];
		}
		var me = chosen({ label: o.label, hint: o.hint, show: function () {
			var id = o.get(), x = id ? K.data.get['r|' + id] : null;
			return [x && x.ok ? h('button', { type: 'button', cls: 'ys-pickme', onclick: ask }, row({ by: x.by, city: x.city, stars: x.stars, text: S.say(x.t, C.lang) || x.t[Object.keys(x.t)[0]] || '' })) : K.button({ icon: 'star', text: t('choose_review'), cls: 'yl-btn wide', go: ask })];
		} });
		function ask() {
			K.pick({ what: 'reviews', title: t('which_review'), none: t('no_reviews'), picked: [o.get()], row: row, go: function (r) {
				o.set(r[0].id, '');
				me.show();
			} });
		}
		return me;
	}

	function html(o) {
		var e = h('textarea', { cls: 'yl-field mono', rows: 9, dir: 'ltr', spellcheck: 'false', 'aria-label': o.label, oninput: K.later(function () {
			o.set(e.value, 'html-' + o.id);
		}, 500) });
		e.value = o.get();
		return { el: field(o.label, [e], { hint: o.hint }), sync: function () {
			if (document.activeElement !== e) {
				e.value = o.get();
			}
		} };
	}

	/* ------------------------------------------- the settings of what is chosen */

	/** Settings that only mean something with others. */
	var WHEN = {
		'products.cat': function (b) { return b.src === 'cat'; },
		'products.ids': function (b) { return b.src === 'pick'; },
		'products.n': function (b) { return b.src !== 'pick'; },
		'button.wide': function (b) { return b.kind !== 'link'; },
		'image.alt': function (b) { return b.img; }, 'image.url': function (b) { return b.img; }, 'image.ratio': function (b) { return b.img; }, 'image.w': function (b) { return b.img; }, 'image.r': function (b) { return b.img; }, 'image.align': function (b) { return b.img && b.w < 100; },
		'coupon.until': function (b) { return b.code; },
		'links.u1': function (b) { return S.say(b.t1) !== ''; }, 'links.u2': function (b) { return S.say(b.t2) !== ''; }, 'links.u3': function (b) { return S.say(b.t3) !== ''; }, 'links.u4': function (b) { return S.say(b.t4) !== ''; },
		'row.bg2': function (r) { return r.bg !== '' && r.bg !== 'none'; },
		'row.img': function (r) { return r.bg !== '' && r.bg !== 'none'; },
		'row.r': function (r) { return !r.full && r.bg !== '' && r.bg !== 'none'; },
		'row.gap': function (r) { return r.cols.length > 1; }, 'row.va': function (r) { return r.cols.length > 1; }, 'row.stack': function (r) { return r.cols.length > 1; },
		'row.flip': function (r) { return r.cols.length > 1 && r.stack; }
	};
	var LATE = { 'scene.zoom': 1, 'petals.h': 1, 'logo.w': 1, 'image.w': 0 };

	function build(kind, f, get, set) {
		var o = { id: kind + '.' + f.k, label: f.label, hint: f.hint, def: f.def, get: function () {
			return get()[f.k];
		}, set: function (v, key, more) {
			set(f.k, v, key, more);
		} };
		switch (f.type) {
			case 'rich':
			case 'line':
				return texts(Object.assign(o, { rich: f.type === 'rich', empty: f.empty }));
			case 'int':
				if (f.k === 'cat') {
					return category(o);
				}
				return slider(Object.assign(o, { min: f.min, max: f.max, unit: f.unit, late: LATE[o.id] }));
			case 'pick':
				return choice(Object.assign(o, { of: f.of }));
			case 'flag':
				return flag(o);
			case 'color':
				return color(Object.assign(o, { none: kind === 'row' }));
			case 'url':
				return address(Object.assign(o, { empty: f.empty }));
			case 'img':
				return picture(o);
			case 'product':
				return product(Object.assign(o, { cut: kind === 'scene' }));
			case 'products':
				return products(o);
			case 'code':
				return coupon(o);
			case 'moment':
				return moment(o);
			case 'day':
				return day(o);
			case 'review':
				return review(o);
			case 'html':
				return html(o);
		}
		return null;
	}

	var set, list = [], plan = '';

	/** Which settings show now: when that changes, the panel is built again. */
	function shape() {
		var f = S.at && S.at !== 'foot' ? S.find(S.at) : null, kind, x;
		if (!f) {
			return (S.at || 'email') + S.design.langs.join();
		}
		x = f.block || f.row;
		kind = f.block ? x.t : 'row';
		return S.at + S.design.langs.join() + (f.block ? '' : f.row.cols.length) + (f.block ? S.blocks[kind].f : S.rowFields).map(function (y) {
			var w = WHEN[kind + '.' + y.k];
			return w && !w(x) ? 0 : 1;
		}).join('');
	}

	function inspect() {
		var f, top = set ? set.querySelector('.ys-set-in') : null, keep = top && plan.slice(0, 8) === shape().slice(0, 8) ? top.scrollTop : 0, box;
		if (S.pen() && !S.pen().canvas) {
			S.drop();
		}
		list = [];
		plan = shape();
		K.empty(set);
		f = S.at && S.at !== 'foot' ? S.find(S.at) : null;
		box = h('div', { cls: 'ys-set-in' }, f ? (f.block ? forBlock(f) : forRow(f)) : (S.at === 'foot' ? forFoot() : forEmail()));
		if (S.locked) {
			box.setAttribute('inert', '');
		}
		set.appendChild(box);
		box.scrollTop = keep;
	}

	function controls(kind, fields, get) {
		return fields.filter(function (f) {
			var w = WHEN[kind + '.' + f.k];
			return f.label && (!w || w(get()));
		}).map(function (f) {
			var c = build(kind, f, get, function (k, v, key, more) {
				S.change(key, function () {
					get()[k] = v;
					if (kind === 'image' && k === 'img' && more && more.alt && S.say(get().alt) === '') {
						get().alt[S.design.langs[0]] = more.alt; // The library already knows what the picture shows.
					}
				});
			});
			if (c) {
				list.push(c);
			}
			return c ? c.el : null;
		});
	}

	function head(name, ic, back) {
		return h('header', { cls: 'ys-set-head' }, [h('span', { cls: 'ys-set-ic' }, [icon(ic, 19)]), h('h2', { text: name }), back || null, h('button', { type: 'button', cls: 'ym-x ys-shut', 'aria-label': t('close'), onclick: function () {
			S.sheet('');
		} }, [icon('x', 20)])]);
	}

	function forBlock(f) {
		var id = f.block.id, def = S.blocks[f.block.t], last = { align: 1, mb: 1 };
		function get() {
			var x = S.find(id);
			return x ? x.block : f.block;
		}
		var phone = flag({ label: t('hide_phone'), hint: t('hide_phone_text'), get: function () {
			return get().hm;
		}, set: function (v) {
			S.change('', function () {
				get().hm = v;
			});
		} });
		var main = controls(f.block.t, def.f.filter(function (x) {
				return !last[x.k];
			}), get), end = controls(f.block.t, def.f.filter(function (x) {
				return last[x.k];
			}), get);
		list.push(phone);
		return [head(def.name, def.icon, h('button', { type: 'button', cls: 'ys-tool', title: t('pick_row'), 'aria-label': t('pick_row'), onclick: function () {
			S.pick(S.find(id).row.id);
		} }, [icon('select-parent', 18)]))].concat([def.hint ? h('p', { cls: 'ys-note', text: def.hint }) : null, group('', main), group(t('place'), end.concat([phone.el]))]);
	}

	function forRow(f) {
		var id = f.row.id, names = ['bg', 'bg2', 'img', 'full', 'r'], room = ['pt', 'pb', 'px', 'gap'], cols;
		function get() {
			var x = S.find(id);
			return x ? x.row : f.row;
		}
		function some(keys) {
			return controls('row', S.rowFields.filter(function (x) {
				return keys.indexOf(x.k) > -1;
			}), get);
		}
		cols = h('div', { cls: 'ys-colpick' }, O.columns.map(function (c) {
			return h('button', { type: 'button', cls: String(c) === String(get().cols) ? 'on' : '', title: S.columnSay(c), 'aria-label': S.columnSay(c), 'aria-pressed': String(c) === String(get().cols) ? 'true' : 'false', onclick: function () {
				S.columns(id, c);
			} }, [S.columnDraw(c)]);
		}));
		list.push({ sync: function () {
			[].forEach.call(cols.children, function (b, i) {
				var on = String(O.columns[i]) === String(get().cols);
				b.classList.toggle('on', on);
				b.setAttribute('aria-pressed', on ? 'true' : 'false');
			});
		} });
		return [head(t('row'), 'sections'), group('', [field(t('columns'), [cols])]), group(t('ground'), some(names)), group(t('spacing'), some(room)), group(t('place'), some(['align', 'va', 'stack', 'flip', 'hm']))];
	}

	/** The end of every email: what the law and good manners ask for. */
	function forFoot() {
		var note = texts({ id: 'foot.note', label: t('foot_note'), hint: t('foot_note_hint'), rich: true, get: function () {
				return S.design.foot.note;
			} }), social = flag({ label: t('foot_social'), hint: K.data.base.social.length ? '' : t('foot_social_none'), get: function () {
				return S.design.foot.social;
			}, set: function (v) {
				S.change('', function (d) {
					d.foot.social = v;
				});
			} });
		list.push(note, social);
		return [head(t('foot'), 'signature'), group('', [note.el, social.el]), group(t('foot_always'), [h('p', { cls: 'ys-note', text: t('foot_always_text') }), h('a', { cls: 'yl-btn wide', href: K.safeUrl(C.urls.settings), target: '_blank', rel: 'noopener' }, [icon('settings', 17), h('span', { text: t('foot_settings') })])])];
	}

	/** Nothing chosen: the email itself. */
	function forEmail() {
		var subject = texts({ id: 'subject', label: t('subject'), hint: t('subject_hint'), empty: t('subject_empty'), get: function () {
				return S.design.subject;
			} }), pre = texts({ id: 'pre', label: t('pre'), hint: t('pre_hint'), empty: t('pre_empty'), get: function () {
				return S.design.pre;
			} }), from, motion, langs;
		from = h('input', { type: 'text', cls: 'yl-field', maxlength: 80, placeholder: O.from.name, 'aria-label': t('from'), oninput: function () {
			S.change('from', function (d) {
				d.from = from.value;
			});
		} });
		from.value = S.design.from;
		motion = flag({ label: t('motion'), hint: t('motion_hint'), get: function () {
			return S.design.motion;
		}, set: function (v) {
			S.change('', function (d) {
				d.motion = v;
			});
		} });
		langs = h('div', { cls: 'ys-langs' }, Object.keys(C.langs).map(function (l) {
			var on = S.design.langs.indexOf(l) > -1;
			return h('button', { type: 'button', cls: on ? 'on' : '', 'aria-pressed': on ? 'true' : 'false', lang: l, onclick: function () {
				S.language(l);
			} }, [icon(on ? 'check' : 'plus', 16), h('span', { text: C.langs[l].name })]);
		}));
		list.push(subject, pre, motion, { sync: function () {
			if (document.activeElement !== from) {
				from.value = S.design.from;
			}
		} });
		return [head(t('the_email'), 'mail'), h('p', { cls: 'ys-note', text: t('email_note') }), group(t('in_inbox'), [subject.el, pre.el, field(t('from'), [from], { hint: t('from_hint', O.from.email) })]), group(t('languages'), [langs, h('p', { cls: 'ys-hint', text: t('languages_hint') })]), group('', [motion.el])];
	}

	/** Adds a language to the email, or takes one out (its words stay kept until the email leaves). */
	S.language = function (l) {
		var on = S.design.langs.indexOf(l) > -1;
		if (on && S.design.langs.length < 2) {
			K.say(t('one_language'));
			return;
		}
		if (on && S.lang === l) {
			S.setLang(S.design.langs.filter(function (x) {
				return x !== l;
			})[0]);
		}
		S.change('', function (d) {
			d.langs = on ? d.langs.filter(function (x) {
				return x !== l;
			}) : d.langs.concat([l]);
		});
		if (!on) {
			S.setLang(l);
		}
		S.tell('lang');
	};

	/* ----------------------------------------------------- what one takes from */

	function tile(type) {
		var b = S.blocks[type], e;
		e = h('button', { type: 'button', cls: 'ys-tile', 'data-t': type }, [mini(MINI[type] || MINI.text), h('span', { text: b.name })]);
		e.addEventListener('pointerdown', function (ev) {
			S.lift(ev, { type: type, label: b.name, icon: b.icon, click: function () {
				e.yeTaken = true;
				add(type, e);
			} });
		});
		e.addEventListener('click', function () {
			if (e.yeTaken) {
				e.yeTaken = false; // The pointer has already added it.
				return;
			}
			add(type, e);
		});
		return e;
	}

	function add(type, e) {
		if (S.locked) {
			K.say(t('locked_say'));
			return;
		}
		S.add(type);
		e.classList.remove('is-taken');
		void e.offsetWidth;
		e.classList.add('is-taken');
		if (S.small()) {
			S.sheet('');
		}
	}

	function panelBlocks() {
		var sets = { words: [], pictures: [], shop: [], space: [] };
		Object.keys(S.blocks).forEach(function (x) {
			sets[S.blocks[x].set].push(x);
		});
		return h('div', { cls: 'ys-in' }, Object.keys(sets).map(function (s) {
			return h('section', {}, [h('h3', { text: t('set_' + s) }), h('div', { cls: 'ys-tiles' }, sets[s].map(tile))]);
		}).concat([h('section', {}, [h('h3', { text: t('columns') }), h('div', { cls: 'ys-colpick' }, O.columns.map(function (c) {
			return h('button', { type: 'button', title: S.columnSay(c), 'aria-label': t('row_of', S.columnSay(c)), onclick: function () {
				var r = S.design.rows, f = S.at ? S.find(S.at) : null, near = f ? f.row : r[r.length - 1];
				S.putRows([S.makeRow(c, near ? { bg: near.bg, full: near.full, px: near.px, align: near.align } : { bg: 'none' })]);
				if (S.small()) {
					S.sheet('');
				}
			} }, [S.columnDraw(c)]);
		})), h('p', { cls: 'ys-hint', text: t('blocks_hint') })])]));
	}

	/** What an empty email offers to begin with. */
	function hello(e) {
		if (!S.design.rows.length) {
			faces();
		}
		K.add(e, [K.bloom(8), h('h2', { text: t('hello') }), h('p', { text: t('hello_text') }), h('div', {}, ['scene', 'heading', 'image', 'products'].map(function (x) {
			var b = h('button', { type: 'button', onclick: function () {
				add(x, b);
			} }, [mini(MINI[x]), h('span', { text: S.blocks[x].name })]);
			return b;
		})), h('button', { type: 'button', cls: 'ys-hello-go', onclick: function () {
			openPanel('sections', true);
		} }, [icon('sections', 19), h('span', { text: t('hello_ready') })])]);
	}

	var sections = null; // Asked for once, the first time the panel opens.

	function panelSections() {
		var box = h('div', { cls: 'ys-in' }), show = K.keep('sections') || 'all', bar;
		function draw() {
			K.empty(box);
			bar = h('div', { cls: 'ys-chips', role: 'group', 'aria-label': t('ready_sections') }, [['all', t('all')]].concat(O.groups).map(function (g) {
				return h('button', { type: 'button', cls: g[0] === show ? 'on' : '', 'aria-pressed': g[0] === show ? 'true' : 'false', text: g[1], onclick: function () {
					show = g[0];
					K.keep('sections', show);
					draw();
				} });
			}));
			box.appendChild(bar);
			sections.forEach(function (x) {
				if (show === 'all' || x.g === show) {
					box.appendChild(card(x));
				}
			});
		}
		function card(x) {
			var e = h('button', { type: 'button', cls: 'ys-ready', 'aria-label': t('add_section', x.name) }), p = new K.Preview({ width: 640, tall: true, low: true });
			function rows() {
				return x.rows.map(S.twin);
			}
			e.appendChild(p.box);
			e.addEventListener('pointerdown', function (ev) {
				S.lift(ev, { rows: rows, label: x.name, icon: 'sections', click: function () {
					e.yeTaken = true;
					S.putRows(rows().map(S.tidyRow));
					if (S.small()) {
						S.sheet('');
					}
				} });
			});
			e.addEventListener('click', function () {
				if (e.yeTaken) {
					e.yeTaken = false;
					return;
				}
				S.putRows(rows().map(S.tidyRow));
			});
			K.near(e, function () {
				function draw2() {
					var few = x.rows.slice(), last = few.length - 1;
					few[last] = Object.assign({}, few[last], { pb: Math.max(few[last].pb, 36) }); // Its last words need air here.
					p.show(Object.assign({}, S.design, { rows: few, bare: true, motion: false }), S.lang);
				}
				draw2();
				again.push(draw2);
			}, side);
			return e;
		}
		var again = [];
		box.repaint = K.later(function () {
			again.forEach(function (fn) {
				fn();
			});
		}, 250);
		if (sections) {
			draw();
		} else {
			box.appendChild(h('div', { cls: 'ys-loading' }, [K.bloom(8)]));
			K.post('sections', {}).then(function (r) {
				sections = r.list;
				sections.forEach(function (x) {
					x.rows.forEach(S.tidyRow);
				});
				Object.keys(r.get || {}).forEach(function (k) {
					if (K.data.get[k] === undefined) {
						K.data.get[k] = r.get[k];
					}
				});
				draw();
			}, K.wrong);
		}
		return box;
	}

	/* ------------------------------------------------------------- the look */

	function panelLook() {
		var box = h('div', { cls: 'ys-in' }), looks = C.kit.looks, fonts = C.kit.fonts, parts = [];
		faces();

		function set(k, v, key) {
			S.change(key, function (d) {
				if (v === null || v === '') {
					delete d.style[k];
				} else {
					d.style[k] = v;
				}
			});
		}
		function now(k) {
			return S.design.style[k] !== undefined ? S.design.style[k] : looks[S.design.look][k];
		}

		var cards = h('div', { cls: 'ys-looks', role: 'radiogroup', 'aria-label': t('look') }, Object.keys(looks).map(function (id) {
			var l = looks[id], f = fonts[l.head];
			return h('button', { type: 'button', role: 'radio', 'data-v': id, vars: { '--bg': l.bg, '--p': l.paper, '--a': l.accent, '--i': l.ink, '--b': l.btn, '--p1': l.petal[1], '--p2': l.petal[2], '--hf': f.css, '--hw': f.head, '--hs': f.stretch ? f.stretch + '%' : '100%' }, onclick: function () {
				if (S.locked) {
					K.say(t('locked_say'));
					return;
				}
				S.wash(function () {
					S.change('', function (d) {
						d.look = id;
						d.style = {};
					});
				});
			} }, [h('span', { cls: 'ys-look', 'aria-hidden': 'true' }, [h('b', { text: 'Aa' }), h('i'), h('i'), h('i')]), h('span', { text: l.name })]);
		}));

		var bouquet = K.button({ icon: 'flower', text: t('from_bouquet'), cls: 'yl-btn wide', go: function () {
			K.pick({ what: 'products', title: t('from_bouquet_title'), hint: t('find_product'), grid: true, row: productRow, only: function (x) {
				return x.img;
			}, go: function (r) {
				palette(r[0].img).then(function (p) {
					S.wash(function () {
						S.change('', function (d) {
							Object.keys(p).forEach(function (k) {
								d.style[k] = p[k];
							});
						});
					});
					K.say(t('from_bouquet_done', r[0].name), 'ok');
				}, function () {
					K.say(t('failed'), 'bad');
				});
			} });
		} });

		var swatches = h('div', { cls: 'ys-swatches' });
		function drawSwatches() {
			K.empty(swatches);
			['bg', 'paper', 'soft', 'tint', 'accent', 'acct', 'btn', 'btnt', 'ink', 'ink2', 'line'].forEach(function (k) {
				var own = S.design.style[k] !== undefined, v = now(k), i;
				i = h('input', { type: 'color', value: v, 'aria-label': t('c_' + k), oninput: function () {
					set(k, i.value.toLowerCase(), 'look-' + k);
					i.parentNode.style.setProperty('--c', i.value);
				}, onchange: drawSwatches });
				swatches.appendChild(h('div', { cls: 'ys-swatch' }, [h('label', { vars: { '--c': v } }, [i, h('span', { text: t('c_' + k) })]), own ? K.button({ icon: 'rotate-ccw', label: t('back_to_look'), cls: 'ys-tool', size: 15, go: function () {
					set(k, null, '');
					drawSwatches();
				} }) : null]));
			});
		}

		function font(k, label) {
			var e = h('div', { cls: 'ys-fonts', role: 'radiogroup', 'aria-label': label }, Object.keys(fonts).filter(function (f) {
				return fonts[f].ar;
			}).map(function (f) {
				var x = fonts[f], a = fonts[x.ar];
				return h('button', { type: 'button', role: 'radio', 'data-v': f, title: x.name + ' + ' + a.name, onclick: function () {
					set(k, f === looks[S.design.look][k] ? null : f, '');
				} }, [h('b', { text: x.name, vars: { 'font-family': x.css, 'font-weight': k === 'head' ? x.head : x.w } }), h('span', { text: 'ورد', lang: 'ar', vars: { 'font-family': a.css, 'font-weight': k === 'head' ? a.head : a.w } })]);
			}));
			parts.push(function () {
				radio(e, now(k));
			});
			return field(label, [e]);
		}

		function radio(e, v) {
			[].forEach.call(e.children, function (b) {
				var on = b.getAttribute('data-v') === String(v);
				b.classList.toggle('on', on);
				b.setAttribute('aria-checked', on ? 'true' : 'false');
			});
		}

		var em = K.seg({ list: [['italic', t('em_italic')], ['light', t('em_light')], ['colour', t('em_colour')]], value: now('em'), label: t('em'), cls: 'ys-seg', go: function (v) {
				set('em', v, '');
			} }),
			r = slider({ id: 'look.r', label: t('look_r'), min: 0, max: 60, unit: 'px', get: function () {
				return now('r');
			}, set: function (v, key) {
				set('r', v, key);
			} }),
			br = slider({ id: 'look.br', label: t('look_br'), min: 0, max: 40, unit: 'px', get: function () {
				return Math.min(40, now('br'));
			}, set: function (v, key) {
				set('br', v >= 40 ? 99 : v, key);
			} });

		box.appendChild(h('section', {}, [cards]));
		box.appendChild(h('section', {}, [h('h3', { text: t('colours') }), bouquet, swatches]));
		box.appendChild(h('section', {}, [h('h3', { text: t('letters') }), font('head', t('font_head')), font('text', t('font_text')), field(t('em'), [em], { hint: t('em_hint') })]));
		box.appendChild(h('section', {}, [h('h3', { text: t('corners') }), r.el, br.el]));
		box.sync = function () {
			radio(cards, S.design.look);
			if (!swatches.contains(document.activeElement) || document.activeElement.type !== 'color') {
				drawSwatches();
			}
			parts.forEach(function (fn) {
				fn();
			});
			em.set(now('em'));
			r.sync();
			br.sync();
		};
		box.sync();
		return box;
	}

	/** The colours of a bouquet, as the colours of an email: always light, always readable. */
	function palette(src) {
		return new Promise(function (done, fail) {
			var i = new Image();
			i.onload = function () {
				var c = document.createElement('canvas'), x, px, bins = [], n, a, max, min, l, s, hue, w, best = 0, next = -1, gap, out;
				c.width = c.height = 64;
				x = c.getContext('2d', { willReadFrequently: true });
				x.drawImage(i, 0, 0, 64, 64);
				try {
					px = x.getImageData(0, 0, 64, 64).data;
				} catch (e) {
					fail(e);
					return;
				}
				for (n = 0; n < 36; n++) {
					bins.push(0);
				}
				for (n = 0; n < px.length; n += 4) {
					a = [px[n] / 255, px[n + 1] / 255, px[n + 2] / 255];
					max = Math.max(a[0], a[1], a[2]);
					min = Math.min(a[0], a[1], a[2]);
					l = (max + min) / 2;
					s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
					if (px[n + 3] < 128 || s < 0.18 || l < 0.12 || l > 0.96) {
						continue; // Greys, shadows and the white behind it are not its colour.
					}
					hue = max === a[0] ? ((a[1] - a[2]) / (max - min) + 6) % 6 : (max === a[1] ? (a[2] - a[0]) / (max - min) + 2 : (a[0] - a[1]) / (max - min) + 4);
					w = s * (0.4 + l) * (hue > 1.4 && hue < 2.9 ? 0.18 : 1); // Leaves are everywhere: the flower decides.
					bins[Math.floor(hue * 6) % 36] += w;
				}
				bins = bins.map(function (v, m) {
					return v + (bins[(m + 35) % 36] + bins[(m + 1) % 36]) * 0.6;
				});
				bins.forEach(function (v, m) {
					best = v > bins[best] ? m : best;
				});
				bins.forEach(function (v, m) {
					gap = Math.min(Math.abs(m - best), 36 - Math.abs(m - best));
					if (gap > 3 && v > bins[best] * 0.18 && (next < 0 || v > bins[next])) {
						next = m;
					}
				});
				if (!bins[best]) {
					best = 34;
				}
				hue = best * 10 + 5;
				w = next < 0 ? hue + 24 : next * 10 + 5;
				out = { bg: hsl(hue, 62, 93), paper: hsl(hue, 60, 99), soft: hsl(hue, 66, 96), tint: hsl(w, 82, 88), ink: hsl(hue, 42, 11), ink2: hsl(hue, 16, 38), line: hsl(hue, 38, 89) };
				out.accent = dark(hue, 74, 50, '#ffffff', 3.1);
				out.acct = dark(hue, 74, 44, out.paper, 4.6);
				out.btn = dark(hue, 74, 46, '#ffffff', 4.6);
				out.btnt = '#ffffff';
				done(out);
			};
			i.onerror = fail;
			i.src = src;
		});
	}
	function hsl(a, s, l) {
		var c = (1 - Math.abs(2 * l / 100 - 1)) * s / 100;
		a = ((a % 360) + 360) % 360;
		return '#' + [0, 8, 4].map(function (n) {
			var k = (n + a / 30) % 12, v = l / 100 - c / 2 * Math.max(-1, Math.min(k - 3, 9 - k, 1));
			return ('0' + Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16)).slice(-2);
		}).join('');
	}
	function luma(x) {
		return [0, 1, 2].reduce(function (sum, i) {
			var v = parseInt(x.substr(1 + 2 * i, 2), 16) / 255;
			return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
		}, 0);
	}
	/** The same colour, as deep as it must be to be read on (or under) another. */
	function dark(a, s, l, on, need) {
		var x = hsl(a, s, l);
		while (l > 12 && (luma(on) + 0.05) / (luma(x) + 0.05) < need) {
			l -= 1;
			x = hsl(a, s, l);
		}
		return x;
	}

	/* ----------------------------------------------------------- the layers */

	function panelLayers() {
		var box = h('div', { cls: 'ys-in ys-layers' });
		function line(x, kind) {
			var row = kind === 'row', b = h('button', { type: 'button', cls: 'ys-layer' + (row ? ' is-row' : '') + (S.at === x.id ? ' on' : '') + (x.hm ? ' is-off' : ''), 'data-id': x.id, onclick: function () {
				S.pick(x.id);
				S.show(x.id);
			} }, [icon(row ? 'sections' : S.blocks[x.t].icon, 17), h('span', { text: row ? t('row_n', K.num(S.design.rows.indexOf(x) + 1)) : S.blocks[x.t].name }), row ? null : h('small', { dir: 'auto', text: S.hint(x) }), x.hm ? icon('no-phone', 15) : null]);
			b.addEventListener('pointerdown', function (e) {
				S.lift(e, { id: x.id, click: function () { /* The click event chooses it. */ } });
			});
			return b;
		}
		box.sync = K.later(function () {
			K.empty(box);
			S.design.rows.forEach(function (r) {
				box.appendChild(h('div', { cls: 'ys-stack' }, [line(r, 'row')].concat(r.cells.map(function (cell, i) {
					return h('div', { cls: 'ys-cell' }, [r.cells.length > 1 ? h('i', { text: t('column_n', K.num(i + 1)) }) : null].concat(cell.length ? cell.map(function (b) {
						return line(b);
					}) : [h('small', { cls: 'ys-none', text: t('empty') })]));
				}))));
			});
			box.appendChild(h('div', { cls: 'ys-stack' }, [h('button', { type: 'button', cls: 'ys-layer is-row' + (S.at === 'foot' ? ' on' : ''), onclick: function () {
				S.pick('foot');
				S.show('foot');
			} }, [icon('signature', 17), h('span', { text: t('foot') })])]));
			if (!S.design.rows.length) {
				box.insertBefore(h('p', { cls: 'ys-note', text: t('no_rows') }), box.firstChild);
			}
		}, 60);
		box.sync();
		return box;
	}

	/* ------------------------------------------------------- where all of it stands */

	var side, rail, panel, root, shown = '', page, made = {};
	var PANELS = { blocks: ['plus', 'tab_blocks', panelBlocks], sections: ['sections', 'tab_sections', panelSections], look: ['palette', 'tab_look', panelLook], layers: ['layers', 'tab_layers', panelLayers] };

	S.small = function () {
		return window.innerWidth < 960;
	};

	/** On a small screen the panels rise from below: 'side', 'set', or '' for none. */
	S.sheet = function (x) {
		root.setAttribute('data-sheet', x);
		if (x !== 'side') {
			mark('');
		}
		setTimeout(S.resize, 30);
	};

	function mark(x) {
		[].forEach.call(rail.querySelectorAll('[data-p]'), function (b) {
			var on = b.getAttribute('data-p') === x;
			b.classList.toggle('on', on);
			b.setAttribute('aria-pressed', on ? 'true' : 'false');
		});
	}

	function openPanel(x, again) {
		var same = shown === x && !again;
		if (S.small() && root.getAttribute('data-sheet') === 'side' && same) {
			S.sheet('');
			return;
		}
		if (!S.small() && same) {
			root.classList.toggle('is-shut');
			mark(root.classList.contains('is-shut') ? '' : x);
			setTimeout(S.resize, 260);
			return;
		}
		root.classList.remove('is-shut');
		shown = x;
		if (!S.small()) {
			K.keep('panel', x);
		}
		if (!made[x]) {
			made[x] = PANELS[x][2]();
		} else if (made[x].sync) {
			made[x].sync();
		}
		K.empty(panel);
		panel.appendChild(h('header', { cls: 'ys-side-head' }, [h('h2', { text: t(PANELS[x][1]) }), h('button', { type: 'button', cls: 'ym-x ys-shut', 'aria-label': t('close'), onclick: function () {
			S.sheet('');
		} }, [icon('x', 20)])]));
		panel.appendChild(made[x]);
		if (S.small()) {
			S.sheet('side');
		}
		mark(x);
	}

	/** Takes the keyboard to a setting of what is chosen: its field, and the language. */
	S.focus = function (what, lang) {
		setTimeout(function () {
			var f = set.querySelector('[data-f="' + what + '"]'), i = f && (f.querySelector('[lang="' + lang + '"]') || f.querySelector('input,textarea,[contenteditable=true],button'));
			if (i) {
				i.focus();
				i.scrollIntoView({ block: 'center', behavior: K.calm ? 'auto' : 'smooth' });
			}
		}, S.small() ? 320 : 40);
	};

	/** What the inbox shows before the email is opened. */
	function inbox() {
		var from = h('b'), subject = h('span', { cls: 'ys-subject' }), pre = h('span', { cls: 'ys-pre' }), face = h('i', { 'aria-hidden': 'true' }), e;
		function draw() {
			var name = S.design.from || O.from.name, s = S.say(S.design.subject), p = S.say(S.design.pre);
			from.textContent = name;
			face.textContent = Array.from(name.trim())[0] || '·';
			subject.textContent = s ? K.finish(s, S.lang) : t('subject_empty');
			subject.classList.toggle('is-none', !s);
			pre.textContent = p ? K.finish(p, S.lang) : '';
			e.setAttribute('dir', S.rtl() ? 'rtl' : 'ltr');
			e.classList.toggle('is-on', S.at === null);
		}
		e = h('button', { type: 'button', cls: 'ys-inbox', title: t('in_inbox'), onclick: function () {
			S.pick(null);
			if (S.small()) {
				S.sheet('set');
			}
			S.focus('subject', S.lang);
		} }, [face, h('span', { cls: 'ys-inbox-in' }, [from, h('span', {}, [subject, pre])]), h('time', { text: t('now') })]);
		S.on('design', draw);
		S.on('lang', draw);
		S.on('pick', draw);
		draw();
		return e;
	}

	/** The whole design step. */
	S.workshop = function () {
		var first;
		page = S.page();
		set = h('aside', { cls: 'ys-set', 'aria-label': t('settings') });
		panel = h('div', { cls: 'ys-panel' });
		rail = h('nav', { cls: 'ys-rail', 'aria-label': t('tools') }, Object.keys(PANELS).map(function (x) {
			return h('button', { type: 'button', 'data-p': x, onclick: function () {
				openPanel(x);
			} }, [icon(PANELS[x][0], 21), h('span', { text: t(PANELS[x][1]) })]);
		}).concat([h('button', { type: 'button', cls: 'ys-only-small', onclick: function () {
			S.sheet(root.getAttribute('data-sheet') === 'set' ? '' : 'set');
		} }, [icon('sliders-horizontal', 21), h('span', { text: t('settings') })])]));
		side = h('aside', { cls: 'ys-side' }, [rail, panel]);
		page.stage.insertBefore(inbox(), page.paper);
		root = h('div', { cls: 'ys-shop', 'data-sheet': '' }, [side, page.stage, set]);
		paint(root);
		hello(page.hello);
		first = K.keep('panel');
		if (S.small()) {
			S.device = 'phone';
		} else {
			openPanel(PANELS[first] ? first : (S.design.rows.length ? 'blocks' : 'sections'));
		}
		if (S.locked) {
			root.classList.add('is-locked');
		}
		inspect();

		S.on('pick', function (quiet) {
			inspect();
			if (made.layers && shown === 'layers') {
				made.layers.sync();
			}
			if (S.small() && !quiet && S.at === null) {
				S.sheet('');
			}
		});
		S.on('design', function (key) {
			paint(root);
			if (plan !== shape()) {
				inspect();
			} else {
				list.forEach(function (c) {
					c.sync();
				});
			}
			if (made.layers && shown === 'layers') {
				made.layers.sync();
			}
			if (made.look && shown === 'look') {
				made.look.sync();
			}
			if (made.sections && made.sections.repaint && shown === 'sections' && (key === '' || key === 'jump' || key === 'lang')) {
				made.sections.repaint();
			}
		});
		S.on('words', function (p) {
			list.forEach(function (c) {
				if (c.words) {
					c.words(p);
				}
			});
			if (made.layers && shown === 'layers') {
				made.layers.sync();
			}
		});
		S.on('panel', function (x) {
			openPanel(x, true);
		});
		S.on('open', function (b) { // Twice on a picture: choose another one.
			var e = set.querySelector('.ys-photo,.ys-pickme');
			if (e && /^(image|scene|coupon|review)$/.test(b.t)) {
				e.click();
			}
		});
		return root;
	};
	S.colors = paint;
}());
