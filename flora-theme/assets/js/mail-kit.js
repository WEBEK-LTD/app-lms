/**
 * The tools the campaign screens and the studio share: asking the server,
 * live previews of emails, windows, menus, messages, pickers.
 *
 * window.yfCmp holds what the server gave: ajax, nonce, words, icons, langs,
 * kit (looks and fonts), base (the shop's own data in emails).
 */
(function () {
	'use strict';
	var C = window.yfCmp;
	if (!C || !window.yfMail) {
		return;
	}
	window.yfMail.use(C.kit);

	var NS = 'http://www.w3.org/2000/svg';
	var root = document.querySelector('.yl-root') || document.body;
	var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* --------------------------------------------------------------- words */

	/** A text of the screen, with its %s filled in. */
	function t(key) {
		var a = [].slice.call(arguments, 1), i = 0, s = C.words[key];
		if (s === undefined) {
			return key;
		}
		return s.replace(/%(?:(\d+)\$)?s/g, function (m, n) {
			return String(n ? a[n - 1] : a[i++]);
		});
	}

	/** One or several: the server gives each language's own forms. */
	function tn(key, n) {
		var forms = C.plurals[key], i = 0, x = Math.abs(n), l = C.locale.slice(0, 2);
		if (l === 'ar' && forms.length > 2) {
			i = x === 0 ? 0 : (x === 1 ? 1 : (x === 2 ? 2 : (x % 100 >= 3 && x % 100 <= 10 ? 3 : (x % 100 >= 11 ? 4 : 5))));
		} else if (l === 'fr') {
			i = x > 1 ? 1 : 0;
		} else {
			i = x === 1 ? 0 : 1;
		}
		return forms[Math.min(i, forms.length - 1)].replace(/%s/g, num(n));
	}

	function num(n, digits) {
		try {
			return new Intl.NumberFormat(C.locale + '-u-nu-latn', { maximumFractionDigits: digits || 0 }).format(n);
		} catch (e) {
			return String(n);
		}
	}

	/** 52 → "52%", and "52 %" for who reads French. */
	function hundredth(n, digits) {
		try {
			return new Intl.NumberFormat(C.locale + '-u-nu-latn', { style: 'percent', maximumFractionDigits: digits || 0 }).format(n / 100);
		} catch (e) {
			return num(n, digits) + '%';
		}
	}

	function percent(part, all, digits) {
		return all ? hundredth(100 * part / all, digits === undefined ? (100 * part / all < 10 ? 1 : 0) : digits) : '–';
	}

	/* -------------------------------------------------------- the document */

	/** "E-mail" is one word: in French it must not break at its hyphen. */
	function whole(x) {
		return C.locale.slice(0, 2) === 'fr' ? String(x).replace(/\b(e)-(mail)/gi, '$1\u2011$2') : x;
	}

	function h(tag, attrs, kids) {
		var e = document.createElement(tag);
		Object.keys(attrs || {}).forEach(function (k) {
			var v = attrs[k];
			if (v === null || v === undefined || v === false) {
				return;
			}
			if (k === 'text') {
				e.textContent = whole(v);
			} else if (k === 'own') { // A name somebody gave: it runs its own way, whatever the page's.
				e.textContent = v;
				e.dir = 'auto';
				e.classList.add('ym-own');
			} else if (k === 'cls') {
				e.className = (e.className ? e.className + ' ' : '') + v;
			} else if (k === 'vars') {
				Object.keys(v).forEach(function (x) {
					e.style.setProperty(x, v[x]);
				});
			} else if (k.indexOf('on') === 0 && typeof v === 'function') {
				e.addEventListener(k.slice(2), v);
			} else {
				e.setAttribute(k, v === true ? '' : v);
			}
		});
		add(e, kids);
		return e;
	}

	function add(e, kids) {
		[].concat(kids === undefined ? [] : kids).forEach(function (k) {
			if (k !== null && k !== undefined && k !== false) {
				e.appendChild(typeof k === 'object' ? k : document.createTextNode(String(k)));
			}
		});
		return e;
	}

	function empty(e) {
		while (e.firstChild) {
			e.removeChild(e.firstChild);
		}
		return e;
	}

	function icon(name, size) {
		var s = document.createElementNS(NS, 'svg');
		s.setAttribute('viewBox', '0 -960 960 960');
		s.setAttribute('width', size || 18);
		s.setAttribute('height', size || 18);
		s.setAttribute('fill', 'currentColor');
		s.setAttribute('aria-hidden', 'true');
		s.setAttribute('focusable', 'false');
		s.setAttribute('class', 'yl-ic');
		(C.icons[name] || []).forEach(function (d) {
			var p = document.createElementNS(NS, 'path');
			p.setAttribute('d', d);
			s.appendChild(p);
		});
		return s;
	}

	/** A button with a picture and, when there is room, a word. */
	function button(o) {
		return h('button', { type: 'button', cls: o.cls === undefined ? 'yl-btn' : o.cls, 'aria-label': o.text ? null : o.label, title: o.text ? null : o.label, disabled: o.off || null, onclick: o.go }, [o.icon ? icon(o.icon, o.size || 17) : null, o.text ? h('span', { text: o.text }) : null]);
	}

	function clone(x) {
		return x === undefined ? undefined : JSON.parse(JSON.stringify(x));
	}

	function later(fn, ms) {
		var id;
		function run() {
			var a = arguments, me = this;
			clearTimeout(id);
			id = setTimeout(function () {
				fn.apply(me, a);
			}, ms);
		}
		run.stop = function () {
			clearTimeout(id);
		};
		return run;
	}

	function keep(key, value) {
		try {
			if (value === undefined) {
				return JSON.parse(localStorage.getItem('yf-cmp-' + key));
			}
			if (value === null) {
				localStorage.removeItem('yf-cmp-' + key);
			} else {
				localStorage.setItem('yf-cmp-' + key, JSON.stringify(value));
			}
		} catch (e) { /* A private window keeps nothing. */ }
		return null;
	}

	/** Only addresses the shop's own server gave, or a page of the web. */
	function safeUrl(u) {
		return /^(https?:\/\/|\/(?!\/)|mailto:|tel:)/i.test(String(u || '')) ? String(u) : '';
	}

	function go(url) {
		if (safeUrl(url)) {
			window.location.assign(url);
		}
	}

	/* --------------------------------------------------------- the server */

	var doors = 0;

	/** Asks the server; a session that ran out gets a fresh key once. */
	function post(what, input, file) {
		var f = new FormData();
		f.append('action', 'yf_cmp');
		f.append('nonce', C.nonce);
		f.append('do', what);
		f.append('in', JSON.stringify(input || {}));
		if (file) {
			f.append('file', file, file.name);
		}
		return fetch(C.ajax, { method: 'POST', credentials: 'same-origin', body: f }).then(function (r) {
			return r.json().catch(function () {
				return null;
			}).then(function (d) {
				if (d && d.success) {
					doors = 0;
					return d.data;
				}
				if (r.status === 403 && doors < 1) {
					doors++;
					return renew().then(function () {
						return post(what, input, file);
					});
				}
				throw d && d.data && d.data.text ? d.data : { code: 'server', text: t('failed') };
			});
		}, function () {
			throw { code: 'offline', text: t('offline') };
		});
	}

	function renew() {
		var f = new FormData();
		f.append('action', 'yf_cmp_nonce');
		return fetch(C.ajax, { method: 'POST', credentials: 'same-origin', body: f }).then(function (r) {
			return r.json();
		}).then(function (d) {
			if (d && d.success) {
				C.nonce = d.data.nonce;
			}
		}).catch(function () { /* The next answer says so. */ });
	}

	/* ------------------------------------ what emails show, by their keys */

	var data = { base: C.base, get: C.get && !Array.isArray(C.get) ? C.get : {} };
	var asked = {}, line = [], busy = 0, ears = [], tries = {};

	function need(keys) {
		keys.forEach(function (k) {
			if (data.get[k] === undefined && !asked[k]) {
				asked[k] = 1;
				line.push(k);
			}
		});
		pumpSoon();
	}

	function drawn(k) {
		return /^(scene|stage|photo|logo|icon|qr|leaf|petals|clock)\|/.test(k);
	}

	function pump() {
		while (busy < 3 && line.length) {
			// Words come together; pictures a few at a time, so that the first ones show soon.
			var small = line.filter(function (k) {
					return !drawn(k);
				}), some = small.length ? small.slice(0, 60) : line.slice(0, 3);
			line = line.filter(function (k) {
				return some.indexOf(k) < 0;
			});
			fetchThese(some);
		}
	}
	var pumpSoon = later(pump, 15);

	function fetchThese(keys) {
		busy++;
		post('get', { keys: keys }).then(function (r) {
			var got = r.got || {};
			Object.keys(got).forEach(function (k) {
				data.get[k] = got[k];
			});
			(r.wait || []).forEach(function (k) {
				line.unshift(k);
			});
			tell(Object.keys(got));
		}, function () {
			keys.forEach(function (k) {
				tries[k] = (tries[k] || 0) + 1;
				if (tries[k] < 4) {
					setTimeout(function () {
						line.push(k);
						pump();
					}, 1500 * tries[k]);
				} else {
					data.get[k] = drawn(k) ? ['', 0, 0] : { ok: 0 };
					tell([k]);
				}
			});
		}).then(function () {
			busy--;
			pump();
		});
	}

	function tell(keys) {
		ears.slice().forEach(function (fn) {
			fn(keys);
		});
	}

	/** Calls a function each time something arrives; gives back how to stop. */
	function hear(fn) {
		ears.push(fn);
		return function () {
			ears = ears.filter(function (x) {
				return x !== fn;
			});
		};
	}

	/** Forgets what it knew about a key: the shop has just changed it. */
	function forget(k) {
		delete data.get[k];
		delete asked[k];
		delete tries[k];
	}

	/* ------------------------------------------------------ live previews */

	/** Whose name stands in the previews. */
	function me(lang) {
		var p = C.me[lang] || {};
		return { first_name: p.first || '', last_name: p.last || '', email: C.me.email || '', hello: p.hello || '' };
	}

	/** What the merge tags become; the ways out lead nowhere in a preview. */
	function finish(html, lang) {
		return window.yfMail.personal(html, me(lang)).split('%%YFU%%').join('#').split('%%YFV%%').join('#');
	}

	/**
	 * An email as it is, made smaller to fit where it stands.
	 *
	 * o: width (of the screen it pretends to be), motion (keep it), tall (show it whole, at its own height),
	 * low (a few rows, as low as they are).
	 */
	function Preview(o) {
		var me = this;
		this.o = o || {};
		this.w = this.o.width || 720;
		this.box = h('div', { cls: 'ym-pre' + (this.o.tall ? ' is-tall' : '') + (this.o.cls ? ' ' + this.o.cls : '') }, [h('i', { cls: 'ym-wait', 'aria-hidden': 'true' })]);
		this.frame = null;
		this.want = [];
		this.stop = null;
		this.high = 0;
		if (window.ResizeObserver) {
			new ResizeObserver(function () {
				me.fit();
			}).observe(this.box);
		}
	}

	Preview.prototype = {
		/** Shows a design in a language (when all it needs has arrived). */
		show: function (design, lang) {
			var me = this;
			this.d = design;
			this.l = lang;
			if (!this.stop) {
				this.stop = hear(function (keys) {
					if (me.want.some(function (k) {
						return keys.indexOf(k) > -1;
					})) {
						me.soon();
					}
				});
				this.soon = later(function () {
					me.draw();
				}, 30);
				this.late = later(function () {
					me.draw(true);
				}, 9000);
			}
			this.late();
			this.draw();
			return this;
		},

		/** Shows an email that is finished already. */
		put: function (html) {
			this.d = null;
			this.place(html);
			return this;
		},

		draw: function (anyway) {
			var d = this.d, r;
			if (!d) {
				return;
			}
			if (!this.o.motion && d.motion) {
				d = Object.assign({}, d, { motion: false });
			}
			r = window.yfMail.render(d, this.l, data, {});
			this.want = r.want;
			need(r.want);
			if (r.want.length && !anyway) {
				return; // Not in pieces: it appears when it is complete.
			}
			this.late.stop();
			this.place(finish(r.html, this.l));
		},

		place: function (html) {
			var me = this, f, old = this.frame;
			if (html === this.last && old) {
				return;
			}
			this.last = html;
			f = h('iframe', { cls: 'ym-frame', sandbox: 'allow-same-origin', tabindex: '-1', title: t('preview'), scrolling: 'no', 'aria-hidden': this.o.read ? null : 'true' });
			f.addEventListener('load', function () {
				var doc = f.contentDocument;
				if (!doc || me.frame !== f) {
					return;
				}
				me.measure();
				me.box.classList.add('is-on');
				if (doc.body && !me.o.tall) {
					me.box.style.backgroundColor = f.contentWindow.getComputedStyle(doc.body).backgroundColor; // A short email fills its card.
				}
				if (old) {
					setTimeout(function () {
						old.remove();
					}, 240);
				}
				[].forEach.call(doc.images, function (i) {
					if (!i.complete) {
						i.addEventListener('load', function () {
							me.measure();
						});
					}
				});
				if (doc.fonts && doc.fonts.ready) {
					doc.fonts.ready.then(function () {
						me.measure();
					});
				}
				if (me.o.ready) {
					me.o.ready(doc);
				}
			});
			this.frame = f;
			f.srcdoc = html; // dom-sink-ok: the shop's own email in a frame where no script can run.
			this.box.appendChild(f);
			this.fit();
		},

		measure: function () {
			var doc = this.frame && this.frame.contentDocument;
			if (!doc || !doc.body) {
				return;
			}
			this.frame.style.height = 'auto';
			this.high = this.o.low && doc.querySelector('body > table') ? Math.ceil(doc.querySelector('body > table').getBoundingClientRect().bottom) : Math.max(doc.body.scrollHeight, 200);
			this.fit();
		},

		fit: function () {
			var w = this.box.clientWidth, k;
			if (!w || !this.frame) {
				return;
			}
			k = Math.min(1, w / this.w);
			this.k = k;
			this.frame.style.width = (k < 1 ? this.w : w) + 'px';
			this.frame.style.height = (this.high || 900) + 'px';
			this.frame.style.setProperty('--k', k);
			this.box.style.setProperty('--far', -Math.max(0, (this.high || 0) * k - this.box.clientHeight) + 'px');
			this.box.style.setProperty('--long', Math.max(1.2, Math.min(9, ((this.high || 0) * k - this.box.clientHeight) / 160)) + 's');
			if (this.o.tall) {
				this.box.style.height = (this.high || 600) * k + 'px';
			}
		},

		size: function (w) {
			this.w = w;
			this.measure();
			var me = this;
			setTimeout(function () {
				me.measure();
			}, 60);
		},

		end: function () {
			if (this.stop) {
				this.stop();
				this.late.stop();
				this.stop = null;
			}
			this.box.remove();
		}
	};

	/** Calls a function once an element comes near the screen, or near what shows of a box that scrolls. */
	function near(e, fn, inside) {
		if (!window.IntersectionObserver) {
			fn();
			return;
		}
		setTimeout(function () {
			// Its place in the page decides which box scrolls it.
			var io = new IntersectionObserver(function (list) {
				if (list.some(function (x) {
					return x.isIntersecting;
				})) {
					io.disconnect();
					fn();
				}
			}, { root: inside && inside.contains(e) ? e.closest('.ys-in') : e.closest('.yl-main'), rootMargin: '260px' });
			io.observe(e);
		}, 0);
	}

	/* ---------------------------------------------------- windows, menus */

	var open = [];

	/**
	 * A window over the page.
	 *
	 * o: title, kids, cls, wide, foot (buttons), onclose, label.
	 */
	function modal(o) {
		var was = document.activeElement, body, box, veil, me = {}, down;
		body = h('div', { cls: 'ym-win-body' }, o.kids);
		box = h('div', { cls: 'ym-win' + (o.cls ? ' ' + o.cls : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title || o.label || '' }, [
			o.title === undefined && !o.head ? null : h('header', { cls: 'ym-win-head' }, [o.head || h('h2', { text: o.title }), h('button', { type: 'button', cls: 'ym-x', 'aria-label': t('close'), onclick: function () {
				me.close();
			} }, [icon('x', 20)])]),
			body,
			o.foot ? h('footer', { cls: 'ym-win-foot' }, o.foot) : null
		]);
		veil = h('div', { cls: 'ym-veil' }, [box]);
		veil.addEventListener('pointerdown', function (e) {
			down = e.target === veil;
		});
		veil.addEventListener('click', function (e) {
			if (e.target === veil && down && !o.hold) {
				me.close();
			}
		});
		veil.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && !e.defaultPrevented) {
				e.stopPropagation();
				e.preventDefault();
				if (!o.hold) {
					me.close();
				}
			} else if (e.key === 'Tab') {
				trap(e, box);
			}
		});
		me.box = box;
		me.body = body;
		me.veil = veil;
		me.close = function (quiet) {
			if (!veil.parentNode || veil.classList.contains('is-off')) {
				return;
			}
			open = open.filter(function (x) {
				return x !== me;
			});
			veil.classList.add('is-off');
			setTimeout(function () {
				veil.remove();
			}, calm ? 0 : 220);
			if (o.onclose && quiet !== true) {
				o.onclose();
			}
			if (was && was.focus && document.contains(was)) {
				was.focus({ preventScroll: true });
			}
		};
		root.appendChild(veil);
		open.push(me);
		setTimeout(function () {
			var first = box.querySelector('[autofocus]') || box.querySelector('.ym-win-body input:not([type=hidden]),.ym-win-body textarea,.ym-win-body select') || box.querySelector('.ym-win-foot .pri,.ym-win-foot .brand') || box.querySelector('button');
			if (first && !box.contains(document.activeElement)) {
				first.focus({ preventScroll: true });
			}
		}, 40);
		return me;
	}

	function trap(e, box) {
		var all = [].filter.call(box.querySelectorAll('a[href],button,input,select,textarea,[tabindex="0"]'), function (x) {
			return !x.disabled && x.offsetParent !== null;
		}), first = all[0], last = all[all.length - 1];
		if (!first) {
			return;
		}
		if (e.shiftKey && document.activeElement === first) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && document.activeElement === last) {
			e.preventDefault();
			first.focus();
		}
	}

	/** Asks before something that cannot be undone. o: title, text, yes, danger. */
	function ask(o) {
		return new Promise(function (done) {
			var sure = false, m = modal({
				title: o.title,
				cls: 'is-small',
				kids: [o.text ? h('p', { cls: 'ym-say', text: o.text }) : null].concat(o.kids || []),
				foot: [
					h('button', { type: 'button', cls: 'yl-btn ghost', text: o.no || t('cancel'), onclick: function () {
						m.close();
					} }),
					h('button', { type: 'button', cls: 'yl-btn ' + (o.danger ? 'ym-danger' : 'pri'), text: o.yes, onclick: function () {
						sure = true;
						m.close();
					} })
				],
				onclose: function () {
					done(sure);
				}
			});
		});
	}

	/** Asks for a name. */
	function askName(o) {
		return new Promise(function (done) {
			var got = null, input = h('input', { type: 'text', cls: 'yl-field ym-own', dir: 'auto', value: o.value || '', maxlength: 180, 'aria-label': o.title, placeholder: o.hint || '' }), m;
			function ok(e) {
				if (e) {
					e.preventDefault();
				}
				if (input.value.trim() !== '') {
					got = input.value.trim();
					m.close();
				} else {
					input.focus();
				}
			}
			m = modal({
				title: o.title,
				cls: 'is-small',
				kids: [o.text ? h('p', { cls: 'ym-say', text: o.text }) : null, h('form', { onsubmit: ok }, [input])],
				foot: [h('button', { type: 'button', cls: 'yl-btn ghost', text: t('cancel'), onclick: function () {
					m.close();
				} }), h('button', { type: 'button', cls: 'yl-btn pri', text: o.yes || t('save'), onclick: ok })],
				onclose: function () {
					done(got);
				}
			});
			setTimeout(function () {
				input.focus();
				input.select();
			}, 50);
		});
	}

	var openMenu = null;

	/** A small menu under a button. items: text, icon, go, danger, off, on, line. */
	function menu(at, items, o) {
		var box, first, r, w;
		closeMenu();
		box = h('div', { cls: 'ym-menu' + (o && o.cls ? ' ' + o.cls : ''), role: 'menu' }, items.filter(Boolean).map(function (x) {
			if (x.line) {
				return h('hr');
			}
			if (x.node) {
				return x.node;
			}
			return h('button', { type: 'button', role: 'menuitem', cls: (x.danger ? 'is-bad' : '') + (x.on ? ' is-on' : ''), disabled: x.off || null, onclick: function () {
				closeMenu();
				x.go();
			} }, [x.icon ? icon(x.icon, 17) : null, h('span', { text: x.text }), x.key ? h('kbd', { text: x.key }) : null, x.on ? icon('check', 16) : null]);
		}));
		root.appendChild(box);
		r = at.getBoundingClientRect();
		w = box.getBoundingClientRect();
		var rtl = root.getAttribute('dir') === 'rtl', left = rtl ? r.left : r.right - w.width, top = r.bottom + 6;
		if (o && o.start) {
			left = rtl ? r.right - w.width : r.left;
		}
		if (top + w.height > window.innerHeight - 8) {
			top = Math.max(8, r.top - w.height - 6);
		}
		box.style.left = Math.max(8, Math.min(left, window.innerWidth - w.width - 8)) + 'px';
		box.style.top = top + 'px';
		at.setAttribute('aria-expanded', 'true');
		openMenu = { box: box, at: at, x: r.left, y: r.top };
		first = box.querySelector('button:not([disabled])');
		if (first) {
			first.focus({ preventScroll: true });
		}
		box.addEventListener('keydown', function (e) {
			var all = [].slice.call(box.querySelectorAll('button:not([disabled])')), i = all.indexOf(document.activeElement);
			if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
				e.preventDefault();
				all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus();
			} else if (e.key === 'Escape' || e.key === 'Tab') {
				e.preventDefault();
				e.stopPropagation();
				closeMenu();
				at.focus();
			}
		});
		return box;
	}

	function closeMenu() {
		if (openMenu) {
			openMenu.box.remove();
			openMenu.at.setAttribute('aria-expanded', 'false');
			openMenu = null;
		}
	}

	document.addEventListener('pointerdown', function (e) {
		if (openMenu && !openMenu.box.contains(e.target) && !openMenu.at.contains(e.target)) {
			closeMenu();
		}
	}, true);
	window.addEventListener('resize', closeMenu);
	document.addEventListener('scroll', function (e) {
		var r;
		if (openMenu && !openMenu.box.contains(e.target)) {
			r = openMenu.at.getBoundingClientRect();
			if (Math.abs(r.left - openMenu.x) + Math.abs(r.top - openMenu.y) > 6) { // Not for a scroll that moved something else.
				closeMenu();
			}
		}
	}, true);

	/* ------------------------------------------------------------ messages */

	var tray = null;

	/** A short message at the bottom. kind: ok | bad | '' ; act: { text, go }. */
	function say(text, kind, act) {
		var one;
		if (!tray) {
			tray = h('div', { cls: 'ym-tray', role: 'status', 'aria-live': 'polite' });
			root.appendChild(tray);
		}
		one = h('div', { cls: 'ym-toast' + (kind ? ' is-' + kind : '') }, [icon(kind === 'bad' ? 'triangle-alert' : (kind === 'ok' ? 'circle-check' : 'info'), 18), h('span', { text: text }), act ? h('button', { type: 'button', text: act.text, onclick: function () {
			one.remove();
			act.go();
		} }) : null]);
		tray.appendChild(one);
		while (tray.children.length > 3) {
			tray.firstChild.remove();
		}
		setTimeout(function () {
			one.classList.add('is-off');
			setTimeout(function () {
				one.remove();
			}, 300);
		}, kind === 'bad' || act ? 8000 : 3600);
	}

	function wrong(e) {
		say(e && e.text ? e.text : t('failed'), 'bad', e && e.go ? { text: t('open'), go: function () {
			go(e.go);
		} } : null);
	}

	/** A button that works: it waits, and cannot be pressed twice. */
	function working(b, promise) {
		b.classList.add('is-busy');
		b.disabled = true;
		function done() {
			b.classList.remove('is-busy');
			b.disabled = false;
		}
		promise.then(done, done);
		return promise;
	}

	/* ------------------------------------------------------------- choosing */

	/** Choices side by side. o: list ([value, label, icon]), value, go, label. */
	function seg(o) {
		var box = h('div', { cls: 'ym-seg' + (o.cls ? ' ' + o.cls : ''), role: 'radiogroup', 'aria-label': o.label || '' }), now = o.value;
		function draw() {
			empty(box);
			o.list.forEach(function (x) {
				box.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': x[0] === now ? 'true' : 'false', cls: x[0] === now ? 'on' : '', title: x[2] ? x[1] : null, 'aria-label': x[2] && !o.words ? x[1] : null, onclick: function () {
					if (now !== x[0]) {
						now = x[0];
						draw();
						o.go(now);
					}
				} }, [x[2] ? icon(x[2], 17) : null, x[2] && !o.words ? null : h('span', { text: x[1] })]));
			});
		}
		box.set = function (v) {
			now = v;
			draw();
		};
		box.addEventListener('keydown', function (e) {
			var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i, x;
			if (!step) {
				return;
			}
			e.preventDefault();
			if (root.getAttribute('dir') === 'rtl' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
				step = -step;
			}
			i = o.list.findIndex(function (y) {
				return y[0] === now;
			});
			x = o.list[(i + step + o.list.length) % o.list.length];
			now = x[0];
			draw();
			o.go(now);
			box.querySelector('.on').focus();
		});
		draw();
		return box;
	}

	function toggle(o) {
		var id = 'ym-' + Math.random().toString(36).slice(2, 9), i = h('input', { type: 'checkbox', cls: 'yl-tg', id: id, role: 'switch', onchange: function () {
			o.go(i.checked);
		} });
		i.checked = !!o.value;
		return h('div', { cls: 'ym-tg' }, [h('label', { 'for': id }, [h('b', { text: o.label }), o.desc ? h('span', { text: o.desc }) : null]), i]);
	}

	/**
	 * A window to choose from a list of the shop's things.
	 *
	 * o: what (products | cats | links | coupons | reviews), title, many (max), picked (ids), row (fn: item → element), go (items), top (elements), only (fn).
	 */
	function pick(o) {
		var picked = (o.picked || []).slice(), list = h('div', { cls: 'ym-pick-list' + (o.grid ? ' is-grid' : ''), role: 'listbox', 'aria-multiselectable': o.many > 1 ? 'true' : null }), q, m, seq = 0, foot, ok, known = {};
		function mark() {
			[].forEach.call(list.querySelectorAll('[data-id]'), function (e) {
				var i = picked.indexOf(e.getAttribute('data-id'));
				e.classList.toggle('is-on', i > -1);
				e.setAttribute('aria-selected', i > -1 ? 'true' : 'false');
				e.setAttribute('data-n', i > -1 && o.many > 1 ? i + 1 : '');
			});
			if (ok) {
				ok.disabled = !picked.length;
				ok.firstChild.textContent = picked.length > 1 ? t('use_n', num(picked.length)) : t('use');
			}
		}
		function fill(items) {
			empty(list);
			if (!items.length) {
				list.appendChild(h('div', { cls: 'ym-none' }, [icon('search', 26), h('p', { text: o.none || t('none') })]));
				return;
			}
			var last = '';
			items.forEach(function (x) {
				var id = String(x.id !== undefined ? x.id : (x.code !== undefined ? x.code : x.url));
				known[id] = x;
				if (x.group && x.group !== last) {
					last = x.group;
					list.appendChild(h('h3', { text: x.group }));
				}
				list.appendChild(h('button', { type: 'button', role: 'option', 'data-id': id, cls: 'ym-opt', onclick: function () {
					if (o.many > 1) {
						var i = picked.indexOf(id);
						if (i > -1) {
							picked.splice(i, 1);
						} else if (picked.length < o.many) {
							picked.push(id);
						} else {
							say(t('max_n', num(o.many)));
						}
						mark();
					} else {
						m.close();
						o.go([x]);
					}
				} }, o.row(x)));
			});
			mark();
		}
		function load() {
			var mine = ++seq;
			list.classList.add('is-busy');
			post('find', { what: o.what, q: q.value.trim() }).then(function (r) {
				if (mine === seq) {
					list.classList.remove('is-busy');
					fill(o.only ? r.items.filter(o.only) : r.items);
				}
			}, function (e) {
				list.classList.remove('is-busy');
				wrong(e);
			});
		}
		q = h('input', { type: 'search', cls: 'yl-field', placeholder: o.hint || t('search'), 'aria-label': o.hint || t('search'), oninput: later(load, 260) });
		if (o.many > 1) {
			ok = h('button', { type: 'button', cls: 'yl-btn pri', onclick: function () {
				m.close();
				o.go(picked.map(function (id) {
					return known[id] || { id: id };
				}));
			} }, [h('span', { text: t('use') })]);
			foot = [h('span', { cls: 'yl-grow yl-mut', text: t('order_hint') }), ok];
		}
		m = modal({ title: o.title, cls: 'is-pick' + (o.grid ? ' is-wide' : ''), kids: [o.top || null, h('div', { cls: 'ym-search' }, [icon('search', 17), q]), list], foot: foot });
		if (o.many > 1 && picked.length) {
			// Those already chosen keep their names even when the search does not show them.
			post('find', { what: o.what, ids: picked.map(Number) }).then(function (r) {
				r.items.forEach(function (x) {
					known[String(x.id)] = known[String(x.id)] || x;
				});
			}, function () { /* The names come with the list. */ });
		}
		load();
		return m;
	}

	/** WordPress's own library of pictures. */
	function media(o) {
		var f;
		if (!window.wp || !wp.media) {
			say(t('failed'), 'bad');
			return;
		}
		f = wp.media({ title: o.title || t('choose_picture'), library: { type: 'image' }, multiple: false, button: { text: t('use') } });
		f.on('select', function () {
			var a = f.state().get('selection').first();
			if (a) {
				o.go(a.toJSON());
			}
		});
		f.on('open', function () {
			f.content.mode('browse'); // The pictures of the shop first; another can be added from there.
		});
		f.open();
	}

	/** Counts a number up to where it stands, from 0 or from another number. */
	function countUp(e, to, write, from) {
		var t0 = null, ms = 900, mine = (e.yeCount || 0) + 1;
		e.yeCount = mine;
		from = from || 0;
		write = write || num;
		if (calm || to === from || (!to && !from) || document.hidden) {
			e.textContent = write(to);
			return;
		}
		function step(at) {
			t0 = t0 === null ? at : t0;
			var k = Math.min(1, (at - t0) / ms), ease = 1 - Math.pow(1 - k, 4);
			if (e.yeCount !== mine) {
				return; // It counts to another number by now.
			}
			e.textContent = write(from + (to - from) * ease);
			if (k < 1) {
				requestAnimationFrame(step);
			}
		}
		requestAnimationFrame(step);
	}

	/* ------------------------------------------------- flowers and petals */

	function svg(tag, attrs, kids) {
		var e = document.createElementNS(NS, tag);
		Object.keys(attrs || {}).forEach(function (k) {
			if (k === 'vars') {
				Object.keys(attrs.vars).forEach(function (x) {
					e.style.setProperty(x, attrs.vars[x]);
				});
			} else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') {
				e.addEventListener(k.slice(2), attrs[k]);
			} else if (attrs[k] !== null && attrs[k] !== undefined) {
				e.setAttribute(k, attrs[k]);
			}
		});
		(kids || []).forEach(function (x) {
			if (x) {
				e.appendChild(x);
			}
		});
		return e;
	}

	/** A flower whose petals open one after the other. */
	function bloom(n, cls) {
		var i, kids = [];
		n = n || 8;
		for (i = 0; i < n; i++) {
			kids.push(svg('path', { 'class': 'p', d: 'M0 2C-17-13-15-40 0-47C15-40 17-13 0 2Z', vars: { '--a': i * 360 / n + 'deg', '--i': i } }));
		}
		for (i = 0; i < n; i++) {
			kids.push(svg('path', { 'class': 'q', d: 'M0 1C-10-9-9-25 0-30C9-25 10-9 0 1Z', vars: { '--a': (i + 0.5) * 360 / n + 'deg', '--i': i + n } }));
		}
		kids.push(svg('circle', { 'class': 'c', r: 8 }));
		return svg('svg', { viewBox: '-50 -50 100 100', 'class': 'ym-bloom' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, kids);
	}

	/** Petals thrown up from an element: something good has happened. */
	function burst(e, n) {
		var r, box, i, far;
		if (calm || !e || !e.getBoundingClientRect) {
			return;
		}
		r = e.getBoundingClientRect();
		box = h('div', { cls: 'ym-burst', 'aria-hidden': 'true' });
		for (i = 0; i < (n || 28); i++) {
			far = 90 + Math.random() * 230;
			box.appendChild(h('i', { cls: 'k' + (i % 4), vars: {
				'--x': Math.round(Math.cos(i * 2.4) * far) + 'px',
				'--y': Math.round(-60 - Math.random() * 230) + 'px',
				'--z': Math.round(140 + Math.random() * 260) + 'px',
				'--r': Math.round(Math.random() * 720 - 360) + 'deg',
				'--s': (0.6 + Math.random() * 0.9).toFixed(2),
				'--d': Math.round(Math.random() * 160) + 'ms'
			} }, [h('b')]));
		}
		box.style.left = r.left + r.width / 2 + 'px';
		box.style.top = r.top + r.height / 2 + 'px';
		root.appendChild(box);
		setTimeout(function () {
			box.remove();
		}, 3200);
	}

	window.yfKit = {
		C: C, t: t, tn: tn, num: num, percent: percent, hundredth: hundredth, h: h, add: add, empty: empty, icon: icon, button: button, clone: clone, later: later, keep: keep, go: go, safeUrl: safeUrl,
		post: post, data: data, need: need, hear: hear, forget: forget, Preview: Preview, finish: finish, me: me, near: near,
		modal: modal, ask: ask, askName: askName, menu: menu, closeMenu: closeMenu, svg: svg, bloom: bloom, burst: burst, say: say, wrong: wrong, working: working, seg: seg, toggle: toggle, pick: pick, media: media, countUp: countUp,
		root: root, calm: calm, rtl: root.getAttribute('dir') === 'rtl',
		busyWindow: function () {
			return open.length > 0;
		}
	};
}());
