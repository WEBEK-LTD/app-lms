/**
 * The email studio: what is being made, how it is saved, and the page itself,
 * where every word is written in place and every block is dragged by hand.
 *
 * The page is the email as it is sent (mail-render.js), in a frame where no
 * script can run. After each change it is drawn whole, and only what differs
 * is put in the page, so nothing flickers and the caret stays where it was.
 *
 * The panels around it are in mail-panels.js, the people, the sending and the
 * previews in mail-steps.js. All three share window.yfStudio.
 */
(function () {
	'use strict';
	var K = window.yfKit, R = window.yfRich, Y = window.yfMail;
	if (!K || !R || !Y || !K.C.studio) {
		return;
	}
	var C = K.C, O = C.studio, h = K.h, t = K.t, icon = K.icon;

	/* ------------------------------------------------- what is being made */

	var S = window.yfStudio = {
		kind: O.kind, id: O.id, name: O.name, blocks: O.blocks, rowFields: O.row,
		audience: O.audience, plan: O.plan, locked: !!O.locked,
		design: null, lang: '', device: 'computer', at: null, step: 'design'
	};
	var ears = {};

	S.on = function (what, fn) {
		(ears[what] = ears[what] || []).push(fn);
	};
	S.tell = function (what, a, b) {
		(ears[what] || []).forEach(function (fn) {
			fn(a, b);
		});
	};

	function map(x) {
		return x && typeof x === 'object' && !Array.isArray(x) ? x : {};
	}

	/** PHP writes an empty list and an empty map alike; here maps must be maps, or what is put in them is lost. */
	function tidyBlock(b) {
		S.blocks[b.t].f.forEach(function (f) {
			if (f.type === 'rich' || f.type === 'line') {
				b[f.k] = map(b[f.k]);
			}
		});
		return b;
	}
	function tidyRow(r) {
		r.cells.forEach(function (cell) {
			cell.forEach(tidyBlock);
		});
		return r;
	}
	S.tidy = function (d) {
		d.style = map(d.style);
		d.subject = map(d.subject);
		d.pre = map(d.pre);
		d.foot = map(d.foot);
		d.foot.note = map(d.foot.note);
		d.rows.forEach(tidyRow);
		return d;
	};
	S.tidyRow = tidyRow;

	S.design = S.tidy(O.design);
	S.lang = S.design.langs.indexOf(C.lang) > -1 ? C.lang : S.design.langs[0];

	/** Where a row or a block stands. */
	S.find = function (id) {
		var rows = S.design.rows, i, j, k, r;
		for (i = 0; i < rows.length; i++) {
			r = rows[i];
			if (r.id === id) {
				return { row: r, ri: i };
			}
			for (j = 0; j < r.cells.length; j++) {
				for (k = 0; k < r.cells[j].length; k++) {
					if (r.cells[j][k].id === id) {
						return { row: r, ri: i, ci: j, bi: k, cell: r.cells[j], block: r.cells[j][k] };
					}
				}
			}
		}
		return null;
	};

	S.uid = function () {
		var out = 'b', i;
		for (i = 0; i < 7; i++) {
			out += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)];
		}
		return out;
	};

	/** The same row or block again, with ids of its own. */
	S.twin = function (x) {
		x = K.clone(x);
		x.id = S.uid();
		(x.cells || []).forEach(function (cell) {
			cell.forEach(function (b) {
				b.id = S.uid();
			});
		});
		return x;
	};

	/** A new block with everything it needs. */
	S.make = function (type) {
		var b = { id: S.uid(), t: type, hm: false }, start = O.start[type] || {};
		S.blocks[type].f.forEach(function (f) {
			b[f.k] = K.clone(start[f.k] !== undefined ? start[f.k] : f.def);
		});
		return tidyBlock(b);
	};
	S.makeRow = function (cols, over) {
		var r = { id: S.uid(), cols: cols.slice(), cells: cols.map(function () {
			return [];
		}) };
		S.rowFields.forEach(function (f) {
			r[f.k] = over && over[f.k] !== undefined ? over[f.k] : f.def;
		});
		return r;
	};

	/** What a language shows for a text: its own, or that of the first language that has one. */
	S.say = function (x, lang) {
		var i, l;
		if (x && x[lang || S.lang]) {
			return x[lang || S.lang];
		}
		for (i = 0; x && i < S.design.langs.length; i++) {
			l = S.design.langs[i];
			if (x[l]) {
				return x[l];
			}
		}
		return '';
	};

	/** The first words of a block, for lists. */
	S.hint = function (b) {
		var s = '';
		S.blocks[b.t].f.some(function (f) {
			if ((f.type === 'rich' || f.type === 'line') && f.k !== 'alt') {
				s = R.words(R.parse(S.say(b[f.k]))).replace(/\s+/g, ' ').trim();
			}
			return s !== '';
		});
		return s !== '' ? s : (b.t === 'coupon' ? b.code.toUpperCase() : '');
	};

	/* ------------------------------------------------------ back and forth */

	var past = [], next = [], lastKey = '', lastAt = 0;

	function shot() {
		return { d: JSON.stringify(S.design), at: S.at, lang: S.lang, caret: pen && pen.canvas ? { id: pen.id, key: pen.key, was: pen.was } : null };
	}

	/** Remembers how it was. The same thing changed again within a moment is one step. */
	S.remember = function (key) {
		var now = Date.now();
		if (key && key === lastKey && now - lastAt < 900) {
			lastAt = now;
			return;
		}
		past.push(shot());
		if (past.length > 120) {
			past.shift();
		}
		next = [];
		lastKey = key || '';
		lastAt = now;
		S.tell('history');
	};

	function jump(from, to) {
		var x = from.pop();
		if (!x || S.locked) {
			return;
		}
		to.push(shot());
		lastKey = '';
		S.design = S.tidy(JSON.parse(x.d));
		if (S.design.langs.indexOf(x.lang) > -1) {
			S.lang = x.lang;
		} else if (S.design.langs.indexOf(S.lang) < 0) {
			S.lang = S.design.langs[0];
		}
		S.at = x.at && (/^(foot|inbox)$/.test(x.at) || S.find(x.at)) ? x.at : null;
		if (pen && (!x.caret || !pen.canvas || x.caret.id !== pen.id)) {
			drop();
		} else if (pen) {
			pen.was = x.caret.was;
			pen.shown = null;
			pen.put = true;
		}
		dirty('design');
		S.tell('history');
		S.tell('lang');
		S.tell('design', 'jump');
		S.tell('pick');
	}
	S.undo = function () {
		jump(past, next);
	};
	S.redo = function () {
		jump(next, past);
	};
	S.can = function () {
		return { undo: past.length > 0, redo: next.length > 0 };
	};

	/** Changes the design. key: the same key soon after is the same step; null: no step of its own. */
	S.change = function (key, fn) {
		if (S.locked) {
			K.say(t('locked_say'));
			return false;
		}
		if (key !== null) {
			S.remember(key);
		}
		fn(S.design);
		dirty('design');
		S.tell('design', key);
		return true;
	};

	/* -------------------------------------------------------------- saving */

	var due = {}, busy = null, stamp = O.stamp, tries = 0, mine = 'mine-' + S.kind + '-' + S.id, asking = false;
	S.saved = 'saved'; // saved | due | busy | failed

	function mood(x) {
		if (S.saved !== x) {
			S.saved = x;
			S.tell('saved');
		}
	}

	var soon = K.later(function () {
		S.save().catch(function () { /* The bar says so. */ });
	}, 1200);

	function dirty(part) {
		due[part] = true;
		if (!busy && S.saved !== 'failed') {
			mood('due');
		}
		soon();
	}
	S.dirty = dirty;

	/** Sends what changed. Resolves once nothing is left to send. */
	S.save = function (force) {
		var body, sent = due, was;
		if (busy) {
			return busy.then(function () {
				return S.save(force);
			});
		}
		soon.stop();
		if (S.locked || (!Object.keys(sent).length && !force)) {
			return Promise.resolve();
		}
		due = {};
		body = { id: S.id, kind: S.kind, seen: stamp, force: force ? 1 : 0 };
		if (sent.design || force) {
			body.design = S.design;
			was = JSON.stringify(S.design);
		}
		['name', 'audience', 'plan'].forEach(function (x) {
			if (sent[x]) {
				body[x] = S[x];
			}
		});
		mood('busy');
		busy = K.post('save', body).then(function (r) {
			busy = null;
			stamp = r.stamp;
			tries = 0;
			K.keep(mine, null);
			fixes(r.fix || [], was);
			mood(Object.keys(due).length ? 'due' : 'saved');
			if (Object.keys(due).length) {
				return S.save();
			}
		}, function (e) {
			busy = null;
			Object.keys(sent).forEach(function (x) {
				due[x] = true;
			});
			mood('failed');
			K.keep(mine, { at: Date.now(), stamp: stamp, name: S.name, design: S.design });
			if (e.code === 'conflict') {
				clash(e);
			} else if (e.code === 'locked' || e.code === 'gone') {
				K.wrong(e);
				due = {};
			} else {
				tries++;
				if (tries === 1) {
					K.wrong(e);
				}
				setTimeout(function () {
					if (Object.keys(due).length) {
						S.save().catch(function () { /* It says so. */ });
					}
				}, Math.min(30000, 4000 * tries));
			}
			throw e;
		});
		return busy;
	};

	/** The server keeps some values its own way (addresses, own HTML): shown as they are kept, unless changed since. */
	function fixes(list, was) {
		var old, any = false;
		if (!list.length || !was) {
			return;
		}
		old = JSON.parse(was);
		list.forEach(function (x) {
			var now = S.find(x[0]), then = null;
			old.rows.forEach(function (r) {
				r.cells.forEach(function (cell) {
					cell.forEach(function (b) {
						then = b.id === x[0] ? b : then;
					});
				});
			});
			if (now && now.block && then && now.block[x[1]] === then[x[1]]) {
				now.block[x[1]] = x[2];
				any = true;
			}
		});
		if (any) {
			S.tell('design', 'fix');
		}
	}

	/** Changed somewhere else meanwhile: the shop says which one stays. */
	function clash(e) {
		if (asking) {
			return;
		}
		asking = true;
		K.ask({ title: t('clash_title'), text: t('clash_text'), yes: t('clash_mine'), no: t('clash_theirs') }).then(function (keep) {
			asking = false;
			if (keep) {
				stamp = e.stamp;
				S.save(true).catch(function () { /* It says so. */ });
			} else {
				due = {};
				K.keep(mine, null);
				window.location.reload();
			}
		});
	}

	/** It has gone (deleted) or has left: nothing is kept or sent any more. */
	S.forget = function () {
		soon.stop();
		due = {};
		K.keep(mine, null);
		mood('saved');
	};

	window.addEventListener('beforeunload', function (e) {
		if (Object.keys(due).length || busy) {
			K.keep(mine, { at: Date.now(), stamp: stamp, name: S.name, design: S.design });
			e.preventDefault();
			e.returnValue = '';
		}
	});

	/** Work that never reached the server, from an earlier visit. */
	function lost() {
		var x = K.keep(mine);
		if (!x || !x.design || S.locked) {
			return;
		}
		if (x.stamp !== stamp || JSON.stringify(x.design) === JSON.stringify(S.design)) {
			K.keep(mine, null);
			return;
		}
		K.ask({ title: t('lost_title'), text: t('lost_text'), yes: t('lost_yes'), no: t('lost_no') }).then(function (yes) {
			K.keep(mine, null);
			if (yes) {
				S.change('', function () {
					S.design = S.tidy(x.design);
				});
				S.tell('lang');
			}
		});
	}

	/* -------------------------------------------------------------- picking */

	/** Chooses a row, a block, the end of the email ('foot') or nothing (null). */
	S.pick = function (id, quiet) {
		if (S.at === id) {
			return;
		}
		S.at = id;
		if (pen && pen.canvas && pen.id !== id) {
			drop();
		}
		S.tell('pick', quiet);
	};

	S.setLang = function (l) {
		if (S.lang !== l) {
			drop();
			S.lang = l;
			S.tell('lang');
			S.tell('design', 'lang');
		}
	};
	S.setDevice = function (d) {
		if (S.device !== d) {
			S.device = d;
			S.tell('device');
			resize();
		}
	};

	/* ------------------------------------------------- moving, adding, removing */

	S.newest = ''; // The block or row that has just arrived: it opens like a flower.

	/** An empty single row left behind by a move goes too. */
	function sweep(d, row) {
		if (row.cells.length === 1 && !row.cells[0].length) {
			d.rows.splice(d.rows.indexOf(row), 1);
		}
	}

	/** Puts a block somewhere: { row, cell, i } or { at } for a new row of its own. */
	S.put = function (block, to, from) {
		return S.change('', function (d) {
			var src = from ? S.find(from) : null, row = to.row ? S.find(to.row).row : null, list, i, near, r;
			if (src) {
				block = src.block;
				src.cell.splice(src.bi, 1);
			}
			if (row) {
				list = row.cells[to.cell];
				i = to.i;
				if (src && src.row === row && src.ci === to.cell && src.bi < i) {
					i--;
				}
				if (list.length >= 30) {
					list = null;
				} else {
					list.splice(Math.min(i, list.length), 0, block);
				}
			}
			if (!row || !list) {
				i = to.at === undefined ? d.rows.length : to.at;
				near = d.rows[Math.min(i, d.rows.length - 1)] || null;
				r = S.makeRow([100], near ? { bg: near.bg, bg2: near.bg2 ? '' : near.bg2, full: near.full, px: near.px, align: near.align } : { bg: 'none' });
				if (/^(scene|petals)$/.test(block.t)) {
					r.px = 0;
					r.pt = 0;
					r.pb = 0;
				}
				r.cells[0].push(block);
				d.rows.splice(i, 0, r);
			}
			if (src && src.row !== row) {
				sweep(d, src.row);
			}
			S.newest = from ? '' : block.id;
			S.at = block.id;
			flip = true;
		}) && (S.tell('pick'), S.show(block.id), true);
	};

	/** Adds a new block after what is chosen, or at the end. */
	S.add = function (type) {
		var f = S.at ? S.find(S.at) : null, b = S.make(type), d = S.design, r;
		if (f && f.block) {
			S.put(b, { row: f.row.id, cell: f.ci, i: f.bi + 1 });
		} else if (f) {
			S.put(b, { row: f.row.id, cell: 0, i: f.row.cells[0].length });
		} else {
			r = d.rows[d.rows.length - 1];
			S.put(b, r && !/^(scene|petals)$/.test(type) && r.px > 0 && r.cells.length === 1 && r.cells[0].length && r.r !== 'top' ? { row: r.id, cell: 0, i: r.cells[0].length } : { at: d.rows.length });
		}
		return b;
	};

	/** Puts rows somewhere. */
	S.putRows = function (rows, at) {
		if (S.design.rows.length + rows.length > 60) {
			K.say(t('full_say'), 'bad');
			return;
		}
		if (S.change('', function (d) {
			at = at === undefined ? after() : at;
			d.rows.splice.apply(d.rows, [at, 0].concat(rows));
			S.newest = rows.map(function (r) {
				return r.id;
			}).join(' ');
			S.at = rows[0].id;
			flip = true;
		})) {
			S.tell('pick');
			S.show(rows[0].id);
		}
	};

	/** Where a new row goes: after the one that is chosen, or at the end. */
	function after() {
		var f = S.at ? S.find(S.at) : null;
		return f ? f.ri + 1 : S.design.rows.length;
	}

	S.moveRow = function (id, to) {
		var f = S.find(id);
		if (f && to !== f.ri && to !== f.ri + 1) {
			S.change('', function (d) {
				d.rows.splice(f.ri, 1);
				d.rows.splice(to > f.ri ? to - 1 : to, 0, f.row);
				flip = true;
			});
			S.show(id);
		}
	};

	/** One place up or down; a block goes on into the next column or row. */
	S.nudge = function (id, by) {
		var f = S.find(id), row, ci, i;
		if (!f) {
			return;
		}
		if (!f.block) {
			if (f.ri + by >= 0 && f.ri + by < S.design.rows.length) {
				S.moveRow(id, by < 0 ? f.ri - 1 : f.ri + 2);
			}
			return;
		}
		if (f.bi + by >= 0 && f.bi + by < f.cell.length) {
			S.put(null, { row: f.row.id, cell: f.ci, i: by < 0 ? f.bi - 1 : f.bi + 2 }, id);
			return;
		}
		row = f.row;
		ci = f.ci + by;
		if (ci < 0 || ci >= row.cells.length) {
			row = S.design.rows[f.ri + by];
			ci = row && by < 0 ? row.cells.length - 1 : 0;
		}
		if (row) {
			i = by < 0 ? row.cells[ci].length : 0;
			S.put(null, { row: row.id, cell: ci, i: i }, id);
		}
	};

	S.copy = function (id) {
		var f = S.find(id), x;
		if (!f) {
			return;
		}
		if (f.block) {
			x = S.twin(f.block);
			S.put(x, { row: f.row.id, cell: f.ci, i: f.bi + 1 });
		} else {
			S.putRows([S.twin(f.row)], f.ri + 1);
		}
	};

	S.remove = function (id) {
		var f = S.find(id), to;
		if (!f) {
			return;
		}
		S.change('', function (d) {
			if (f.block) {
				f.cell.splice(f.bi, 1);
				to = f.cell[f.bi] || f.cell[f.bi - 1];
				S.at = to ? to.id : f.row.id;
				if (f.row.cells.length === 1 && !f.cell.length) {
					sweep(d, f.row);
					S.at = null;
				}
			} else {
				d.rows.splice(f.ri, 1);
				S.at = null;
			}
			flip = true;
		});
		S.tell('pick');
	};

	/** Another set of columns: blocks of columns that go away join the last one. */
	S.columns = function (id, cols) {
		S.change('', function () {
			var r = S.find(id).row, cells = r.cells.slice(0, cols.length);
			r.cells.slice(cols.length).forEach(function (cell) {
				cells[cells.length - 1] = cells[cells.length - 1].concat(cell);
			});
			while (cells.length < cols.length) {
				cells.push([]);
			}
			r.cells = cells;
			r.cols = cols.slice();
		});
	};

	/** What was copied waits in the browser, so that it can go into another email too. */
	S.clip = function (id) {
		var f = S.find(id);
		if (f) {
			K.keep('clip', f.block ? { block: f.block } : { row: f.row });
			K.say(t('copied_say'), 'ok');
		}
	};
	S.paste = function () {
		var x = K.keep('clip'), f = S.at ? S.find(S.at) : null, b;
		if (x && x.block && S.blocks[x.block.t]) {
			b = tidyBlock(S.twin(x.block));
			S.put(b, f && f.block ? { row: f.row.id, cell: f.ci, i: f.bi + 1 } : (f ? { row: f.row.id, cell: 0, i: f.row.cells[0].length } : { at: S.design.rows.length }));
		} else if (x && x.row) {
			S.putRows([tidyRow(S.twin(x.row))]);
		}
	};

	/* ------------------------------------------------------------- the page */

	var stage, paper, frame, over, doc = null, k = 1, high = 600, wanting = true, again = false, flip = false;
	var LIVE = ['data-yx', 'contenteditable', 'spellcheck', 'data-ye-hint', 'role', 'aria-label', 'aria-multiline'];

	/** Blocks that show nothing until what they need has arrived. */
	var NEEDS = {
		scene: function () { return true; },
		petals: function () { return true; },
		image: function (b) { return b.img; },
		products: function (b) { return b.src !== 'pick' || b.ids.length; },
		coupon: function (b) { return b.code; },
		count: function (b) { return b.until; },
		date: function (b) { return b.day; },
		review: function (b) { return b.rv; }
	};
	var EDIT = {
		drop: t('ed_drop'), heading: t('ed_heading'), text: t('ed_text'), button: t('ed_button'), nothing: t('ed_nothing'), loading: t('ed_loading'),
		empty: { image: t('ed_image'), products: t('ed_products'), coupon: t('ed_coupon'), count: t('ed_count'), date: t('ed_date'), review: t('ed_review'), app: t('ed_app'), social: t('ed_social'), links: t('ed_links'), html: t('ed_html'), scene: t('ed_scene') },
		wait: function (b) {
			return wanting && NEEDS[b.t] && NEEDS[b.t](b);
		}
	};

	/** What the frame needs on top of the email itself. */
	var OWN = 'html{overflow:hidden}body{cursor:default;-webkit-user-select:none;user-select:none}'
		+ 'a,img{cursor:default;-webkit-user-drag:none}'
		+ '[data-ye-text]{outline:0;cursor:text;-webkit-user-select:text;user-select:text;min-height:1em;caret-color:currentColor;overflow-wrap:anywhere}'
		+ '[data-ye-text] a{cursor:text}'
		+ '[data-ye-text][data-ye-hint]:empty::before{content:attr(data-ye-hint);opacity:.38;pointer-events:none}'
		+ '[data-ye-ph]{opacity:.38}'
		+ '.ye-tag{border-radius:.35em;background:rgba(127,127,127,.17);box-shadow:0 0 0 .16em rgba(127,127,127,.17);-webkit-box-decoration-break:clone;box-decoration-break:clone}'
		+ '[data-yx-lift]{opacity:.22}'
		+ '[data-yx-wait]>*{animation:yewait 1.1s ease-in-out infinite alternate}'
		+ '[data-yx-new]{animation:yenew .7s cubic-bezier(.3,1.4,.5,1) both}'
		+ '[data-ye-ghost=wait]{animation:yewait 1.1s ease-in-out infinite alternate}'
		+ '@keyframes yewait{from{opacity:.45}to{opacity:.8}}'
		+ '@keyframes yenew{from{opacity:0;transform:scale(.94) translateY(18px)}to{opacity:1;transform:none}}'
		+ '@media (prefers-reduced-motion:reduce){[data-yx-new],[data-yx-wait]>*,[data-ye-ghost=wait]{animation:none}}';

	/** The email as the page shows it: complete, with the text being written as it stands on the screen. */
	function drawing() {
		var d = Object.assign({}, S.design, { motion: false }), b = pen && pen.canvas ? penBlock() : null, was, r;
		if (b) {
			was = b[pen.key];
			b[pen.key] = Object.assign({}, was);
			b[pen.key][S.lang] = pen.shown !== null && pen.shown !== undefined ? pen.shown || '\u200b' : was[S.lang] || (pen.lent ? S.say(was) : '\u200b');
		}
		r = Y.render(d, S.lang, K.data, { edit: EDIT });
		if (b) {
			b[pen.key] = was;
		}
		return r;
	}

	function draw() {
		var r;
		if (!frame || (doc && pen && pen.comp)) {
			again = true; // Not in the middle of a word that is being composed.
			return;
		}
		again = false;
		r = drawing();
		if (wanting !== r.want.length > 0) {
			wanting = r.want.length > 0;
			r = drawing();
		}
		K.need(r.want);
		if (!doc) {
			first(r.html);
			return;
		}
		patch(r.html);
	}
	S.draw = draw;

	var queued = false;
	function drawSoon() {
		if (!queued) {
			queued = true;
			requestAnimationFrame(function () {
				queued = false;
				draw();
			});
		}
	}

	/** The first time: the frame gets the whole email. */
	function first(html) {
		if (frame.srcdoc) {
			return;
		}
		frame.addEventListener('load', function () {
			if (doc || !frame.contentDocument || !frame.contentDocument.querySelector('body.yfm')) {
				return;
			}
			doc = frame.contentDocument;
			[].slice.call(doc.head.querySelectorAll('style')).forEach(function (x) {
				if (x.id !== 'ye-own') {
					x.remove();
				}
			});
			dressAll();
			wire(doc);
			draw();
			paper.classList.add('is-on');
			if (doc.fonts && doc.fonts.ready) {
				doc.fonts.ready.then(follow);
			}
			S.tell('ready');
		});
		frame.srcdoc = html.replace('<head>\n', '<head>\n<meta http-equiv="Content-Security-Policy" content="script-src \'none\'; object-src \'none\'; frame-src \'none\'; form-action \'none\'">\n<style id="ye-own">' + OWN + '</style>\n'); // dom-sink-ok: the shop's own email, in a frame whose policy lets no script run.
	}

	function read(html) {
		return new DOMParser().parseFromString(html, 'text/html'); // dom-sink-ok: an inert document; what is taken from it goes into the frame, whose policy lets no script run.
	}

	function sheet(id, css) {
		var e = doc.getElementById(id);
		if (!e) {
			e = doc.createElement('style');
			e.id = id;
			doc.head.insertBefore(e, doc.getElementById('ye-own'));
		}
		if (e.textContent !== css) {
			e.textContent = css;
		}
	}

	/** Puts a new drawing in the page, touching only what differs. */
	function patch(html) {
		var wish = read(html), css = '', faces = '', tops = flip && !K.calm ? tally() : null;
		[].forEach.call(wish.head.querySelectorAll('style'), function (x) {
			if (x.textContent.indexOf('@font-face') > -1) {
				faces += x.textContent;
			} else {
				css += x.textContent;
			}
		});
		sheet('ye-faces', faces);
		sheet('ye-css', css);
		['lang', 'dir'].forEach(function (a) {
			doc.documentElement.setAttribute(a, wish.documentElement.getAttribute(a));
		});
		[].forEach.call(wish.querySelectorAll('[data-ye-text]'), mark);
		morph(doc.body, wish.body);
		dressAll();
		if (tops) {
			glide(tops);
		}
		flip = false;
		arrive();
		if (pen && pen.canvas) {
			hold();
		}
		follow();
	}

	/** Which piece of the email a node is, so that it is found again after the order has changed. */
	function keyOf(n) {
		var b;
		if (n.nodeType !== 1) {
			return '';
		}
		if (n.tagName === 'TABLE') {
			return n.getAttribute('data-ye-row') || (n.hasAttribute('data-ye-foot') ? 'foot' : '');
		}
		if (n.tagName === 'TR') {
			b = n.firstElementChild;
			return b && b.getAttribute('data-ye-b') || '';
		}
		return '';
	}

	function morph(a, b) {
		var i, n, x;
		for (i = a.attributes.length - 1; i >= 0; i--) {
			n = a.attributes[i].name;
			if (!b.hasAttribute(n) && LIVE.indexOf(n) < 0 && n.indexOf('data-yx') !== 0) {
				a.removeAttribute(n);
			}
		}
		for (i = 0; i < b.attributes.length; i++) {
			x = b.attributes[i];
			if (a.getAttribute(x.name) !== x.value) {
				a.setAttribute(x.name, x.value);
			}
		}
		if (a.hasAttribute('data-ye-text')) {
			words(a, b);
		} else {
			kids(a, b);
		}
	}

	/** A text: left alone when nothing in it differs, put again whole when something does. */
	function words(a, b) {
		var want = b.innerHTML, live = pen && pen.canvas && pen.el === a;
		if (a.yeWas === want && !a.yeTyped) {
			return;
		}
		if (live && !pen.put && a.yeTyped && R.write(R.read(a), true) === R.write(R.read(b), true)) {
			return; // What has just been typed is already there.
		}
		if (live && !pen.put) {
			pen.was = R.selection(a, R.read(a)) || pen.was;
			pen.put = true;
		}
		while (a.firstChild) {
			a.removeChild(a.firstChild);
		}
		if (b.textContent !== '\u200b') {
			[].slice.call(b.childNodes).forEach(function (n) {
				a.appendChild(doc.importNode(n, true));
			});
		}
		a.yeWas = want;
		a.yeTyped = false;
	}

	function kids(a, b) {
		var by = {}, loose = [], pairs, at;
		[].slice.call(a.childNodes).forEach(function (n) {
			var key = keyOf(n);
			if (key && !by[key]) {
				by[key] = n;
			} else {
				loose.push(n);
			}
		});
		pairs = [].slice.call(b.childNodes).map(function (w) {
			var key = keyOf(w), n = null, i;
			if (key) {
				n = by[key] || null;
				delete by[key];
			} else {
				for (i = 0; i < loose.length && !n; i++) {
					if (loose[i].nodeType === w.nodeType && loose[i].nodeName === w.nodeName) {
						n = loose.splice(i, 1)[0];
					}
				}
			}
			return [n, w];
		});
		loose.forEach(function (n) {
			n.remove();
		});
		Object.keys(by).forEach(function (x) {
			by[x].remove();
		});
		at = a.firstChild;
		pairs.forEach(function (p) {
			var n = p[0], w = p[1], cell;
			if (!n) {
				a.insertBefore(doc.importNode(w, true), at);
				return;
			}
			if (n === at) {
				at = at.nextSibling;
			} else {
				a.insertBefore(n, at);
			}
			if (w.nodeType !== 1) {
				if (n.nodeValue !== w.nodeValue) {
					n.nodeValue = w.nodeValue;
				}
				return;
			}
			if (w.tagName === 'TR' && keyOf(w) && w.querySelector('[data-ye-ghost=wait]') && !n.querySelector('[data-ye-ghost]')) {
				n.firstElementChild.setAttribute('data-yx-wait', ''); // Its new picture is being drawn: the one before stays until then.
				return;
			}
			cell = n.firstElementChild;
			if (cell && cell.hasAttribute('data-yx-wait')) {
				cell.removeAttribute('data-yx-wait');
			}
			morph(n, w);
		});
	}

	/** The places of the merge tags in a text: {first_name}. */
	function mark(e) {
		var walk = e.ownerDocument.createTreeWalker(e, 4), list = [], n;
		while ((n = walk.nextNode())) {
			if (n.nodeValue.indexOf('{') > -1) {
				list.push(n);
			}
		}
		list.forEach(function (x) {
			var bits = x.nodeValue.split(/(\{(?:first_name|last_name|name|email|hello)(?:\|[^{}]*)?\})/), box;
			if (bits.length < 2) {
				return;
			}
			box = e.ownerDocument.createDocumentFragment();
			bits.forEach(function (s, i) {
				var tag;
				if (i % 2) {
					tag = e.ownerDocument.createElement('span');
					tag.className = 'ye-tag';
					tag.textContent = s;
					box.appendChild(tag);
				} else if (s !== '') {
					box.appendChild(e.ownerDocument.createTextNode(s));
				}
			});
			x.parentNode.replaceChild(box, x);
		});
	}

	/** Texts can be written in; their hints show while they are empty. */
	function dressAll() {
		[].forEach.call(doc.querySelectorAll('[data-ye-text]'), function (e) {
			var id = e.closest('[data-ye-b]').getAttribute('data-ye-b'), f = S.find(id);
			e.setAttribute('contenteditable', S.locked ? 'false' : 'true');
			e.setAttribute('role', 'textbox');
			e.setAttribute('aria-multiline', 'true');
			if (f && f.block) {
				e.setAttribute('aria-label', S.blocks[f.block.t].name);
				e.setAttribute('data-ye-hint', f.block.t === 'heading' ? EDIT.heading : EDIT.text);
			}
		});
	}

	/** Where every row and block stands before a change of order. */
	function tally() {
		var out = [];
		[].forEach.call(doc.querySelectorAll('[data-ye-row],[data-ye-foot],[data-ye-b]'), function (e) {
			var r = e.getBoundingClientRect();
			out.push([e, r.left, r.top]);
		});
		return out;
	}

	/** Each piece glides from where it stood to where it stands now. */
	function glide(tops) {
		var moved = [];
		tops.forEach(function (x) {
			var e = x[0], r, up, dx, dy;
			if (!e.isConnected || !e.animate) {
				return;
			}
			r = e.getBoundingClientRect();
			dx = x[1] - r.left;
			dy = x[2] - r.top;
			up = moved.filter(function (m) {
				return m[0] !== e && m[0].contains(e);
			})[0];
			if (up) {
				dx -= up[1];
				dy -= up[2];
			}
			if (Math.abs(dx) + Math.abs(dy) > 1) {
				moved.push([e, dx, dy]);
			}
		});
		moved.forEach(function (m) {
			m[0].animate([{ transform: 'translate(' + m[1] + 'px,' + m[2] + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' });
		});
	}

	/** What is new opens in its place. */
	function arrive() {
		if (S.newest === '') {
			return;
		}
		S.newest.split(' ').forEach(function (id) {
			var e = node(id);
			if (e) {
				e.setAttribute('data-yx-new', '');
				setTimeout(function () {
					e.removeAttribute('data-yx-new');
				}, 800);
			}
		});
		S.newest = '';
	}

	/* ------------------------------------------------------- size and places */

	/** The element of a row, a block or the end of the email. */
	function node(id) {
		return !doc || !id ? null : (id === 'foot' ? doc.querySelector('[data-ye-foot]') : doc.querySelector('[data-ye-b="' + id + '"],[data-ye-row="' + id + '"]'));
	}

	/** Its box on the page, in the overlay's own measure. */
	function box(e, whole) {
		var r, gap;
		if (!e) {
			return null;
		}
		if (!whole && (e.hasAttribute('data-ye-row') || e.hasAttribute('data-ye-foot'))) {
			e = e.querySelector('table') || e;
		}
		r = e.getBoundingClientRect();
		gap = e.hasAttribute('data-ye-b') && !whole ? parseFloat(doc.defaultView.getComputedStyle(e).paddingBottom) || 0 : 0;
		return { x: r.left * k, y: r.top * k, w: r.width * k, h: (r.height - gap) * k, gap: gap };
	}

	function measure() {
		var e = doc && doc.querySelector('body > table'), was = high;
		if (!e) {
			return;
		}
		empty();
		high = Math.max(Math.ceil(e.getBoundingClientRect().bottom), Math.floor((stage.clientHeight - paper.offsetTop) / k) - 2, 300);
		if (high !== was) {
			frame.style.height = high + 'px';
			paper.style.setProperty('--h', high * k + 'px');
		}
	}

	/** An email with nothing in it yet: the invitation lies over the top of the page, and the page makes room for it. */
	function empty() {
		var on = !S.design.rows.length && !S.locked && !!hello.firstChild;
		if (hello.hidden === on) {
			hello.hidden = !on;
		}
		sheet('ye-room', on ? 'body{padding-top:' + Math.ceil(hello.offsetHeight / k) + 'px!important}' : '');
	}

	function resize() {
		var w = S.device === 'phone' ? 390 : 760, room;
		if (!stage || !stage.clientWidth) {
			return;
		}
		room = stage.clientWidth - (S.device === 'phone' ? 40 : (stage.clientWidth > 560 ? 48 : 0));
		k = Math.min(1, room / w);
		frame.style.width = w + 'px';
		frame.style.transform = k < 1 ? 'scale(' + k + ')' : '';
		paper.style.setProperty('--w', Math.round(w * k) + 'px');
		paper.classList.toggle('is-phone', S.device === 'phone');
		high = 0;
		follow();
	}
	S.resize = resize;

	/** Keeps the frame and what lies over it in step for as long as something moves. */
	var until = 0, going = false;
	function follow(ms) {
		until = Math.max(until, performance.now() + (typeof ms === 'number' ? ms : 520));
		if (!going) {
			going = true;
			step();
		}
	}
	function step() {
		measure();
		place();
		if (performance.now() < until) {
			requestAnimationFrame(step);
		} else {
			going = false;
		}
	}
	S.follow = follow;

	/** Brings something into view. */
	S.show = function (id) {
		setTimeout(function () {
			var b = box(node(id)), top;
			if (!b) {
				return;
			}
			top = paper.offsetTop + b.y;
			if (top < stage.scrollTop + 70 || top + Math.min(b.h, stage.clientHeight * 0.6) > stage.scrollTop + stage.clientHeight - 30) {
				stage.scrollTo({ top: Math.max(0, top - Math.min(140, stage.clientHeight * 0.22)), behavior: K.calm ? 'auto' : 'smooth' });
			}
		}, 60);
	};

	/* ---------------------------------------------------- what lies over it */

	var hov, sel, ring, bar, line, plus, hello, grips = [], overId = null, dragging = null;

	function put(e, b, pad) {
		pad = pad || 0;
		if (!b || !b.w) {
			e.hidden = true;
			return;
		}
		e.hidden = false;
		e.style.transform = 'translate(' + (b.x - pad) + 'px,' + (b.y - pad) + 'px)';
		e.style.width = b.w + 2 * pad + 'px';
		e.style.height = Math.max(b.h, 4) + 2 * pad + 'px';
	}

	function place() {
		var f = S.at && S.at !== 'foot' ? S.find(S.at) : null, b = S.at ? box(node(S.at)) : null, o = overId && overId !== S.at && !dragging ? box(node(overId)) : null, w, x, y, top;
		if (!over) {
			return;
		}
		put(hov, o, overId && doc.querySelector('[data-ye-b="' + overId + '"]') ? 3 : 0);
		put(sel, dragging ? null : b, f && f.block ? 4 : 0);
		put(ring, f && f.block && !dragging ? box(node(f.row.id)) : null, 0);
		if (b && !dragging && bar.firstChild) {
			bar.hidden = false;
			fold();
			w = bar.offsetWidth;
			x = Math.max(6, Math.min(b.x + b.w / 2 - w / 2, paper.clientWidth - w - 6));
			top = stage.scrollTop - paper.offsetTop + 8;
			y = b.y - bar.offsetHeight - 12;
			if (y < top) {
				y = Math.min(top, b.y + b.h - bar.offsetHeight - 6);
			}
			if (y < 0 && b.y < 60) {
				y = Math.min(b.y + b.h + 10, stage.scrollTop - paper.offsetTop + stage.clientHeight - bar.offsetHeight - 10);
			}
			bar.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
		} else {
			bar.hidden = true;
		}
		grips.forEach(function (g) {
			g.place(b);
		});
	}
	S.place = place;

	function name(id) {
		var f = id === 'foot' ? null : S.find(id);
		return id === 'foot' ? t('foot') : (f && f.block ? S.blocks[f.block.t].name : t('row'));
	}

	/** Chosen something else: the bar and the handles are its own. */
	function chosen() {
		var f = S.at && S.at !== 'foot' ? S.find(S.at) : null;
		grips.forEach(function (g) {
			g.el.remove();
		});
		grips = [];
		K.empty(bar);
		sel.classList.toggle('is-row', !!f && !f.block);
		sel.classList.toggle('is-foot', S.at === 'foot');
		if (f && !S.locked) {
			tools(f);
			handles(f);
		}
		place();
	}

	function tool(o) {
		var b = K.button({ icon: o.icon, label: o.label, cls: 'ys-tool' + (o.cls || ''), size: 18, go: function () {
			o.go(b);
		} });
		b.addEventListener('pointerdown', function (e) {
			e.preventDefault(); // The text keeps its caret.
		});
		b.addEventListener('mousedown', function (e) {
			e.preventDefault();
		});
		if (o.mark) {
			b.setAttribute('data-mark', o.mark);
			b.setAttribute('aria-pressed', 'false');
		}
		return b;
	}
	S.tool = tool;

	var FORMATS = [
		['b', 'bold', 'fmt_b'], ['e', 'flower', 'fmt_e'], ['u', 'underline', 'fmt_u'], ['s', 'strike', 'fmt_s'], ['a', 'link', 'fmt_a'], ['k', 'text-color', 'fmt_k'],
		['ul', 'list', 'fmt_ul'], ['ol', 'list-ordered', 'fmt_ol'], ['tag', 'user', 'fmt_tag']
	];

	/** The buttons that write marks; for the page and for the boxes of the panel. */
	S.formats = function (few) {
		return FORMATS.filter(function (x) {
			return !few || few.indexOf(x[0]) > -1;
		}).map(function (x) {
			return tool({ icon: x[1], label: t(x[2]), mark: x[0], go: function (b) {
				ask(x[0], b);
			} });
		});
	};

	function tools(f) {
		var grip = h('button', { type: 'button', cls: 'ys-grip', 'aria-label': t('drag_x', name(S.at)), title: t('drag') }, [icon('grip-vertical', 18), h('b', { text: name(S.at) })]), text = f.block && node(S.at) && node(S.at).querySelector('[data-ye-text]');
		grip.addEventListener('pointerdown', function (e) {
			lift(e, { id: S.at });
		});
		grip.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
				e.preventDefault();
				S.nudge(S.at, e.key === 'ArrowUp' ? -1 : 1);
			}
		});
		K.add(bar, [h('span', { cls: 'ys-bar-a' }, [
			grip,
			f.block ? tool({ icon: 'select-parent', label: t('pick_row'), go: function () {
				S.pick(f.row.id);
			} }) : null,
			tool({ icon: 'arrow-up', label: t('up'), go: function () {
				S.nudge(S.at, -1);
			} }),
			tool({ icon: 'arrow-down', label: t('down'), go: function () {
				S.nudge(S.at, 1);
			} }),
			tool({ icon: 'copy', label: t('duplicate'), go: function () {
				S.copy(S.at);
			} }),
			tool({ icon: 'trash-2', label: t('delete'), cls: ' is-bad', go: function () {
				S.remove(S.at);
			} })
		]), text ? h('span', { cls: 'ys-bar-z' }, S.formats(f.block.t === 'text' ? null : ['b', 'e', 'u', 's', 'a', 'k', 'tag'])) : null]);
		bar.yeFor = '';
		marks();
	}

	/** The bar in one line where there is room for it, else its two halves one above the other. */
	function fold() {
		var now = S.at + '/' + paper.clientWidth;
		if (bar.yeFor !== now) {
			bar.yeFor = now;
			bar.classList.remove('is-two');
			bar.classList.toggle('is-two', bar.scrollWidth > paper.clientWidth - 14);
		}
	}

	/** Which marks the chosen words carry. */
	function marks() {
		var x, s, on = {};
		if (pen && pen.el) {
			x = R.read(pen.el);
			s = (pen.el.ownerDocument.hasFocus() && R.selection(pen.el, x)) || pen.was || [0, 0];
			['b', 'e', 'u', 's', 'a', 'k'].forEach(function (m) {
				on[m] = !!R.has(x, s[0], s[1], m);
			});
			on.ul = x.k[R.lineOf(x, s[0])] === 'ul';
			on.ol = x.k[R.lineOf(x, s[0])] === 'ol';
		}
		[].forEach.call(document.querySelectorAll('.ys-tool[data-mark]'), function (b) {
			var is = !!on[b.getAttribute('data-mark')];
			b.classList.toggle('on', is);
			b.setAttribute('aria-pressed', is ? 'true' : 'false');
		});
	}

	/* ------------------------------------------------------- pulled by hand */

	/** A handle over the page: pulling it changes a number. */
	function grip(o) {
		var tag = h('span'), e = h('div', { cls: 'ys-pull is-' + o.cls, role: 'slider', tabindex: '0', 'aria-label': o.label, 'aria-valuemin': o.min, 'aria-valuemax': o.max }, [tag]), me;
		function say() {
			var v = o.get();
			e.setAttribute('aria-valuenow', v);
			tag.textContent = o.show ? o.show(v) : K.num(v) + ' px';
		}
		function set(v, key) {
			v = Math.max(o.min, Math.min(o.max, Math.round(v)));
			if (v !== o.get()) {
				S.change(key, function () {
					o.set(v);
				});
				say();
			}
		}
		e.addEventListener('pointerdown', function (ev) {
			var x = ev.clientX, y = ev.clientY, was = o.get();
			ev.preventDefault();
			ev.stopPropagation();
			if (S.locked) {
				return;
			}
			S.remember('');
			e.classList.add('is-on');
			e.setPointerCapture(ev.pointerId);
			paper.classList.add('is-held');
			function move(m) {
				set(was + (o.turn ? (m.clientX - x) * o.turn : (m.clientY - y) * (o.sign || 1)) / k * (o.per || 1), null);
				follow(80);
			}
			function up() {
				e.removeEventListener('pointermove', move);
				e.removeEventListener('pointerup', up);
				e.removeEventListener('pointercancel', up);
				e.classList.remove('is-on');
				paper.classList.remove('is-held');
				S.tell('design', 'held');
			}
			e.addEventListener('pointermove', move);
			e.addEventListener('pointerup', up);
			e.addEventListener('pointercancel', up);
		});
		e.addEventListener('keydown', function (ev) {
			var by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
			if (by) {
				ev.preventDefault();
				ev.stopPropagation();
				set(o.get() + by * (ev.shiftKey ? 10 : 1) * (o.leap || 1), 'pull-' + o.cls + S.at);
			}
		});
		say();
		over.appendChild(e);
		me = { el: e, place: function (b) {
			var r = b && !dragging ? o.at(b) : null;
			say();
			put(e, r);
		} };
		grips.push(me);
		return me;
	}

	function handles(f) {
		var id = S.at, b = f.block, r = f.row;
		function now() {
			var x = S.find(id);
			return x ? x.block || x.row : {};
		}
		function pull(key, min, max, o) {
			grip(Object.assign({ min: min, max: max, get: function () {
				return now()[key];
			}, set: function (v) {
				now()[key] = v;
			} }, o));
		}
		if (!b) {
			pull('pt', 0, 160, { cls: 'top', label: t('f_pt'), at: function (q) {
				return { x: q.x, y: q.y, w: q.w, h: Math.max(6, r.pt * k) };
			} });
			pull('pb', 0, 160, { cls: 'end', label: t('f_pb'), at: function (q) {
				var n = Math.max(6, now().pb * k);
				return { x: q.x, y: q.y + q.h - n, w: q.w, h: n };
			} });
			if (r.cols.length === 2 && S.device !== 'phone') {
				divider(id);
			}
			return;
		}
		if (b.t === 'space') {
			pull('h', 4, 200, { cls: 'end', label: t('f_h'), at: function (q) {
				return { x: q.x, y: q.y, w: q.w, h: q.h };
			} });
		} else if (b.mb !== undefined) {
			pull('mb', 0, 120, { cls: 'gap', label: t('f_mb'), at: function (q) {
				return { x: q.x, y: q.y + q.h, w: q.w, h: Math.max(8, q.gap * k) };
			} });
		}
		if (b.t === 'image' && b.img) {
			pull('w', 15, 100, { cls: 'side', label: t('f_w'), turn: 1, per: 0.32, show: function (v) {
				return K.num(v) + '%';
			}, at: function () {
				var i = node(id) && node(id).querySelector('img'), q = i && box(i);
				return q ? { x: q.x + q.w - 5, y: q.y + q.h / 2 - 22, w: 10, h: 44 } : null;
			} });
		}
	}

	/** Between two columns: it clicks into each division there is. */
	function divider(id) {
		var ways = O.columns.filter(function (c) {
			return c.length === 2;
		}).map(function (c) {
			return c[0];
		}).sort(function (a, b) {
			return a - b;
		}), at = 0;
		grip({ cls: 'mid', label: t('f_split'), min: 0, max: 100, turn: S.rtl() ? -1 : 1, per: 0.17, leap: 10,
			show: function () {
				var c = S.find(id) ? S.find(id).row.cols : [50, 50];
				return c.map(function (n) {
					return K.num(n);
				}).join(' / ');
			},
			get: function () {
				return paper.classList.contains('is-held') ? at : S.find(id).row.cols[0];
			},
			set: function (v) {
				var best = ways.reduce(function (a, b) {
					return Math.abs(b - v) < Math.abs(a - v) ? b : a;
				});
				at = v;
				S.find(id).row.cols = [best, 100 - best];
			},
			at: function () {
				var c = node(id) && node(id).querySelectorAll('[data-ye-cell]'), a, b, l, r;
				if (!c || c.length < 2) {
					return null;
				}
				a = box(c[0]);
				b = box(c[1]);
				l = a.x < b.x ? a : b;
				r = l === a ? b : a;
				at = paper.classList.contains('is-held') ? at : S.find(id).row.cols[0];
				return { x: (l.x + l.w + r.x) / 2 - 6, y: l.y, w: 12, h: Math.max(l.h, r.h) };
			} });
	}

	/** Whether the email being shown reads from right to left. */
	S.rtl = function () {
		return K.data.base.dir[S.lang] === 'rtl';
	};

	/* ------------------------------------------------------- carried by hand */

	/** Where every row, column and block stands, for something carried over them. */
	function spots() {
		return S.design.rows.map(function (r, ri) {
			var e = node(r.id), q = box(e);
			if (!q || !q.w) {
				return null;
			}
			return { id: r.id, ri: ri, q: q, cells: [].map.call(e.querySelectorAll('[data-ye-cell]'), function (c) {
				return { i: Number(c.getAttribute('data-ye-cell')), q: box(c), list: [].map.call(c.querySelectorAll('[data-ye-b]'), function (x) {
					return { id: x.getAttribute('data-ye-b'), q: box(x), all: box(x, true) };
				}) };
			}) };
		}).filter(Boolean);
	}

	/** The place under a point: for rows between two rows, for blocks in a column or between two rows. */
	function aim(x, y, rows, whole) {
		var i, r, edge, cell, n, list, q, prev;
		if (!rows.length) {
			return { at: 0, line: { x: 0, y: hello.offsetHeight / 2 || Math.min(80, high * k / 3), w: paper.clientWidth, h: 0 } };
		}
		for (i = 0; i < rows.length - 1 && y > rows[i].q.y + rows[i].q.h; i++) { /* the row at that height */ }
		r = rows[i];
		edge = whole ? r.q.h / 2 : Math.min(12, r.q.h / 5);
		if (y < r.q.y + edge || (whole && y < r.q.y + r.q.h / 2)) {
			return { at: r.ri, line: { x: r.q.x, y: r.q.y, w: r.q.w, h: 0 } };
		}
		if (whole || y > r.q.y + r.q.h - edge) {
			return { at: r.ri + 1, line: { x: r.q.x, y: r.q.y + r.q.h, w: r.q.w, h: 0 } };
		}
		cell = r.cells.reduce(function (a, c) {
			function far(z) {
				var dx = Math.max(z.q.x - x, 0, x - z.q.x - z.q.w), dy = Math.max(z.q.y - y, 0, y - z.q.y - z.q.h);
				return dx + dy;
			}
			return !a || far(c) < far(a) ? c : a;
		}, null);
		if (!cell) {
			return { at: r.ri + 1, line: { x: r.q.x, y: r.q.y + r.q.h, w: r.q.w, h: 0 } };
		}
		list = cell.list;
		for (n = 0; n < list.length && y > list[n].q.y + list[n].q.h / 2; n++) { /* after those above the point */ }
		q = list[n];
		prev = list[n - 1];
		return { row: r.id, cell: cell.i, i: n, line: { x: cell.q.x, w: cell.q.w, h: 0, y: q && prev ? (prev.q.y + prev.q.h + q.q.y) / 2 : (q ? q.q.y - 4 : (prev ? prev.q.y + prev.q.h + 4 : cell.q.y + cell.q.h / 2)) } };
	}

	/**
	 * Picks something up: a new block, ready rows, or a block or row of the page.
	 *
	 * e: the pointer that went down; o: id | type | rows, label, icon, click (it was only a click), inside (the event is the frame's own).
	 */
	function lift(e, o) {
		var sx, sy, x, y, on = false, card, shield, rows, to = null, raf = 0, lean = 0, f = o.id ? S.find(o.id) : null, whole = !!o.rows || (f && !f.block), touch = e.pointerType === 'touch', src = e.currentTarget;
		if (S.locked || (e.button && e.button !== 0)) {
			return;
		}
		function spot(ev, inside) {
			var r;
			if (inside) {
				r = frame.getBoundingClientRect();
				return [r.left + ev.clientX * k, r.top + ev.clientY * k];
			}
			return [ev.clientX, ev.clientY];
		}
		sx = spot(e, o.inside)[0];
		sy = spot(e, o.inside)[1];
		x = sx;
		y = sy;
		function start() {
			on = true;
			drop();
			K.closeMenu();
			shield = h('div', { cls: 'ys-shield' });
			card = h('div', { cls: 'ys-carry' }, [icon(o.icon || (f && f.block ? S.blocks[f.block.t].icon : 'sections'), 20), h('b', { text: o.label || name(o.id) })]);
			K.root.appendChild(shield);
			K.root.appendChild(card);
			dragging = o;
			rows = spots();
			if (o.id && node(o.id)) {
				node(o.id).setAttribute('data-yx-lift', '');
			}
			paper.classList.add('is-aim');
			S.tell('lift', true);
			place();
			tick();
		}
		function tick() {
			var r = stage.getBoundingClientRect(), q = paper.getBoundingClientRect(), inside = x > r.left - 30 && x < r.right + 30 && y > r.top - 60 && y < r.bottom + 60, by = 0;
			if (!on) {
				return;
			}
			if (inside) {
				by = y < r.top + 70 ? -(r.top + 70 - y) / 6 : (y > r.bottom - 70 ? (y - r.bottom + 70) / 6 : 0);
				if (by) {
					stage.scrollTop += Math.max(-18, Math.min(18, by));
				}
				to = aim(x - q.left, y - q.top, rows, whole);
				put(line, to.line);
				line.classList.toggle('is-wide', to.at !== undefined);
			} else {
				to = null;
				line.hidden = true;
			}
			lean *= 0.86;
			card.style.transform = 'translate(' + (x + 14) + 'px,' + (y + 12) + 'px) rotate(' + Math.max(-14, Math.min(14, lean)).toFixed(1) + 'deg)';
			card.classList.toggle('is-out', !inside);
			raf = requestAnimationFrame(tick);
		}
		function move(ev, inside) {
			var p = spot(ev, inside);
			lean += (p[0] - x) * 0.5;
			x = p[0];
			y = p[1];
			if (!on && Math.abs(x - sx) + Math.abs(y - sy) > 6) {
				if (touch && !o.id) {
					end(); // On a touch screen a slide over the panel scrolls it; a tap adds.
					return;
				}
				start();
			}
			if (on) {
				ev.preventDefault();
			}
		}
		function out(ev) {
			move(ev, false);
		}
		function inn(ev) {
			move(ev, true);
		}
		function end(ev, away) {
			document.removeEventListener('pointermove', out);
			document.removeEventListener('pointerup', up);
			document.removeEventListener('pointercancel', off);
			document.removeEventListener('keydown', esc, true);
			if (doc) {
				doc.removeEventListener('pointermove', inn);
				doc.removeEventListener('pointerup', up);
				doc.removeEventListener('pointercancel', off);
			}
			if (!on) {
				if (ev && !away && o.click) {
					o.click();
				}
				return;
			}
			on = false;
			cancelAnimationFrame(raf);
			shield.remove();
			card.classList.add('is-off');
			setTimeout(function () {
				card.remove();
			}, 200);
			dragging = null;
			line.hidden = true;
			paper.classList.remove('is-aim');
			[].forEach.call(doc.querySelectorAll('[data-yx-lift]'), function (n) {
				n.removeAttribute('data-yx-lift');
			});
			S.tell('lift', false);
			if (to && !away) {
				land(to);
			}
			place();
		}
		function land(p) {
			if (o.type) {
				S.put(S.make(o.type), p);
			} else if (o.rows) {
				S.putRows(o.rows().map(tidyRow), p.at);
			} else if (f && f.block) {
				S.put(null, p, o.id);
			} else {
				S.moveRow(o.id, p.at);
			}
		}
		function up(ev) {
			end(ev);
		}
		function off(ev) {
			end(ev, true);
		}
		function esc(ev) {
			if (ev.key === 'Escape' && on) {
				ev.preventDefault();
				ev.stopPropagation();
				end(ev, true);
			}
		}
		if (src && src.releasePointerCapture && touch) {
			try {
				src.releasePointerCapture(e.pointerId);
			} catch (x1) { /* It held none. */ }
		}
		if (!touch) {
			e.preventDefault();
		}
		document.addEventListener('pointermove', out);
		document.addEventListener('pointerup', up);
		document.addEventListener('pointercancel', off);
		document.addEventListener('keydown', esc, true);
		if (doc) {
			doc.addEventListener('pointermove', inn);
			doc.addEventListener('pointerup', up);
			doc.addEventListener('pointercancel', off);
		}
	}
	S.lift = lift;

	/* ------------------------------------------------------------- writing */

	/*
	 * The pen: the text being written, on the page or in a box of the panel.
	 *   el, id, key, lang   Where it stands.
	 *   canvas              On the page (the email draws it), not in the panel.
	 *   shown               Its text as the screen needs it, null for as it is kept.
	 *   was                 The words chosen last, for when the caret is elsewhere.
	 *   lent                It shows another language's words, as this one has none yet.
	 */
	var pen = null;
	S.pen = function () {
		return pen;
	};

	function penBlock() {
		var f = pen && pen.id ? S.find(pen.id) : null;
		return f && f.block ? f.block : null;
	}

	/** Takes the pen to a text. */
	S.write = function (p) {
		if (pen && pen.el === p.el) {
			return;
		}
		drop();
		pen = p;
		pen.shown = null;
		S.tell('pen');
	};

	/** Puts the pen down. */
	function drop() {
		var was = pen;
		if (!pen) {
			return;
		}
		pen = null;
		if (was.canvas && was.el.isConnected) {
			if (was.el === was.el.ownerDocument.activeElement) {
				was.el.blur();
			}
			was.el.yeTyped = true; // Drawn again: merge tags get their marks, an empty text its hint.
			drawSoon();
		}
		S.tell('pen');
	}
	S.drop = drop;

	/** After a drawing, the pen goes on where it was. */
	function hold() {
		var e = pen.el, x;
		if (!e.isConnected) {
			e = node(pen.id) && node(pen.id).querySelector('[data-ye-text="' + pen.key + '"]');
			if (!e) {
				pen = null;
				S.tell('pen');
				return;
			}
			pen.el = e;
			pen.put = true;
		}
		if (pen.put) {
			pen.put = false;
			if (doc.activeElement !== e && !aside()) {
				e.focus({ preventScroll: true });
			}
			x = R.read(e);
			if (pen.was) {
				pen.was = [Math.min(pen.was[0], x.c.length), Math.min(pen.was[1], x.c.length)];
				R.select(e, x, pen.was[0], pen.was[1]);
			}
		}
	}

	/** Whether a small window of the editor has the keyboard now (an address, a colour, a menu). */
	function aside() {
		return !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('.ys-float,.ym-menu'));
	}
	S.aside = aside;

	/** Keeps the words of the pen. */
	function keep(x, step) {
		var html = R.write(x), b;
		if (S.locked) {
			return;
		}
		S.remember(step);
		if (pen.canvas) {
			b = penBlock();
			if (!b) {
				return;
			}
			if (html === '') {
				delete b[pen.key][S.lang];
			} else {
				b[pen.key][S.lang] = html;
			}
			pen.lent = false;
		} else {
			pen.set(html);
		}
		dirty('design');
		S.tell('words', pen);
	}

	/** Something was typed. */
	function typed() {
		var x = R.read(pen.el);
		if (!x.c.length && pen.el.firstChild) {
			K.empty(pen.el);
			pen.el.focus({ preventScroll: true });
		}
		pen.el.yeTyped = true;
		pen.shown = R.write(x, true);
		if (pen.canvas) { // Latin words in an Arabic email run their own way while they are written too.
			pen.el.dir = Y.way(pen.shown, S.rtl());
		}
		keep(x, 'typing' + (pen.id || pen.key) + pen.lang);
		pen.was = R.selection(pen.el, x);
		marks();
		follow(60);
	}

	/** Changes the text with the engine: fn( text, from, to ) gives the new place of the caret. */
	function act(fn, step) {
		var x, s, to;
		if (!pen || S.locked) {
			return;
		}
		x = R.read(pen.el);
		s = (pen.el.ownerDocument.hasFocus() && pen.el.ownerDocument.activeElement === pen.el && R.selection(pen.el, x)) || pen.was || [x.c.length, x.c.length];
		s = [Math.min(s[0], x.c.length), Math.min(s[1], x.c.length)];
		to = fn(x, s[0], s[1]);
		if (!to) {
			return;
		}
		pen.was = to;
		keep(x, step || '');
		if (pen.canvas) {
			pen.shown = R.write(x, true);
			pen.put = true;
			draw();
		} else {
			fill(pen.el, R.write(x, true));
			R.select(pen.el, R.read(pen.el), to[0], to[1]);
		}
		marks();
	}

	/** Puts a text, written by the engine, in an element of the panel. */
	function fill(e, html) {
		var d = read('<body>' + html + '</body>');
		mark(d.body);
		K.empty(e);
		[].slice.call(d.body.childNodes).forEach(function (n) {
			e.appendChild(document.importNode(n, true));
		});
	}
	S.fill = fill;

	/** A button of the bar. Without a caret it works on the whole text. */
	function ask(cmd, at) {
		var e = node(S.at) && node(S.at).querySelector('[data-ye-text]'), x, s;
		if (!pen && e) {
			begin(e);
			x = R.read(e);
			pen.was = [0, x.c.length];
		}
		if (!pen) {
			return;
		}
		if (cmd === 'a') {
			askLink(at);
		} else if (cmd === 'k') {
			askColor(at);
		} else if (cmd === 'tag') {
			askTag(at);
		} else if (cmd === 'ul' || cmd === 'ol') {
			act(function (y, a, b) {
				R.list(y, a, b, cmd);
				return [a, b];
			});
		} else {
			act(function (y, a, b) {
				s = part(y, a, b);
				R.mark(y, s[0], s[1], cmd, R.has(y, s[0], s[1], cmd) ? null : 1);
				return [a, b];
			});
		}
	}
	S.ask = ask;

	/** The words a mark goes on: those chosen, or the one the caret is in. */
	function part(x, a, b) {
		return a === b ? R.wordAt(x, a) : [a, b];
	}

	function askLink(at) {
		var x = R.read(pen.el), s = pen.was || R.selection(pen.el, x) || [0, 0], l = R.linkAt(x, s[0]) || (s[1] > s[0] ? R.linkAt(x, s[0] + 1) : null), input, box;
		if (l && s[0] === s[1]) {
			pen.was = s = [l[0], l[1]];
		}
		function done(v) {
			var url = R.link(v);
			if (v !== '' && url === '') {
				input.classList.add('is-wrong');
				input.focus();
				return;
			}
			box.close();
			act(function (y, a, b) {
				var p = part(y, a, b), n;
				if (p[0] === p[1] && url !== '') {
					n = R.put(y, a, b, R.plain(url.replace(/^(https?:\/\/|mailto:|tel:)/, ''), { a: url }));
					return [n, n];
				}
				R.mark(y, p[0], p[1], 'a', url || null);
				return [a, b];
			});
		}
		input = h('input', { type: 'text', cls: 'yl-field', dir: 'ltr', value: l ? l[2] : '', placeholder: 'https://', 'aria-label': t('address'), onkeydown: function (e) {
			if (e.key === 'Enter') {
				e.preventDefault();
				done(input.value.trim());
			}
		} });
		box = S.float(at, [
			h('div', { cls: 'ys-line' }, [input, K.button({ icon: 'check', label: t('use'), cls: 'yl-btn pri ys-sq', go: function () {
				done(input.value.trim());
			} })]),
			h('div', { cls: 'ys-line' }, [
				K.button({ icon: 'shopping-bag', text: t('from_shop'), cls: 'yl-btn', go: function () {
					box.hold = true;
					K.pick({ what: 'links', title: t('where_to'), hint: t('find_link'), row: S.linkRow, go: function (r) {
						box.hold = false;
						done(r[0].url);
					} });
				} }),
				l ? K.button({ icon: 'link-off', text: t('unlink'), cls: 'yl-btn ghost', go: function () {
					done('');
				} }) : null
			])
		], { label: t('fmt_a') });
		setTimeout(function () {
			input.focus();
			input.select();
		}, 30);
	}

	function askColor(at) {
		var st = Y.style(S.design, S.rtl()), box, seen = {}, now = R.has(R.read(pen.el), pen.was ? pen.was[0] : 0, pen.was ? pen.was[1] : 0, 'k') || '';
		function done(v) {
			box.close();
			act(function (y, a, b) {
				var p = part(y, a, b);
				R.mark(y, p[0], p[1], 'k', v || null);
				return [a, b];
			});
		}
		box = S.float(at, [h('div', { cls: 'ys-dots' }, [h('button', { type: 'button', cls: 'ys-dot is-none' + (now ? '' : ' on'), title: t('no_color'), 'aria-label': t('no_color'), onclick: function () {
			done('');
		} })].concat(['acct', 'accent', 'btn', 'ink', 'ink2', 'tint'].filter(function (x) {
			var v = st[x], was = seen[v];
			seen[v] = 1;
			return !was;
		}).map(function (x) {
			return h('button', { type: 'button', cls: 'ys-dot' + (now === st[x] ? ' on' : ''), vars: { '--c': st[x] }, title: t('c_' + x), 'aria-label': t('c_' + x), onclick: function () {
				done(st[x]);
			} });
		})).concat([S.colorInput(now || st.acct, done)]))], { label: t('fmt_k') });
	}

	/** A colour of one's own. */
	S.colorInput = function (now, go) {
		var i = h('input', { type: 'color', value: now, 'aria-label': t('own_color'), onchange: function () {
			go(i.value.toLowerCase());
		} });
		return h('label', { cls: 'ys-dot is-own', title: t('own_color') }, [i]);
	};

	function askTag(at) {
		K.menu(at, [['hello', 'tag_hello'], ['first_name', 'tag_first'], ['last_name', 'tag_last'], ['email', 'tag_email']].map(function (x) {
			return { text: t(x[1]), key: '{' + x[0] + '}', go: function () {
				S.insert('{' + x[0] + '}', true);
			} };
		}));
	}

	/** Puts words where the pen is. word: with a space on each side that has a word of its own. */
	S.insert = function (s, word) {
		act(function (y, a, b) {
			var n;
			if (word) {
				s = (a > 0 && /[^\s('’«“"\/-]/.test(y.c[a - 1]) ? ' ' : '') + s + (b < y.c.length && /[^\s,.;:!?…)»”"،؛؟-]/.test(y.c[b]) ? ' ' : '');
			}
			n = R.put(y, a, b, R.plain(s, y.m[a - 1] && y.c[a - 1] !== '\n' ? y.m[a - 1] : {}));
			return [n, n];
		});
	};

	/** A text of the page is about to be written in. */
	function begin(e) {
		var b = e.closest('[data-ye-b]'), id = b.getAttribute('data-ye-b'), key = e.getAttribute('data-ye-text'), f = S.find(id), lent;
		if (!f || !f.block || S.locked || (pen && pen.el === e)) {
			return;
		}
		if (e.querySelector('[data-ye-ph]')) {
			K.empty(e);
		}
		lent = !f.block[key][S.lang] && S.say(f.block[key]) !== '';
		if (S.at !== id) {
			S.pick(id, true);
		}
		S.write({ canvas: true, el: e, id: id, key: key, lang: S.lang, lent: lent, was: null });
	}

	/* ----------------------------------------------- the keyboard in a text */

	/** What a text listens to: e.target is the text, or the page around it. */
	function script(target) {
		function mine(e) {
			var n = e.target.nodeType === 3 ? e.target.parentNode : e.target;
			return pen && pen.el && pen.el.contains(n) ? pen : null;
		}
		target.addEventListener('beforeinput', function (e) {
			var kind = e.inputType, m = { formatBold: 'b', formatItalic: 'e', formatUnderline: 'u', formatStrikeThrough: 's', insertUnorderedList: 'ul', insertOrderedList: 'ol' }[kind];
			if (!mine(e)) {
				return;
			}
			if (kind === 'insertParagraph' || kind === 'insertLineBreak') {
				e.preventDefault();
				act(function (x, a, b) {
					var n = pen.lines === false ? a : R.enter(x, a, b);
					return [n, n];
				});
			} else if (kind === 'historyUndo' || kind === 'historyRedo') {
				e.preventDefault();
				S[kind === 'historyUndo' ? 'undo' : 'redo']();
			} else if (m) {
				e.preventDefault();
				ask(m);
			} else if (kind === 'insertFromDrop' || kind === 'insertFromPaste' || kind === 'insertLink' || /^format/.test(kind)) {
				e.preventDefault();
			}
		});
		target.addEventListener('input', function (e) {
			if (mine(e) && !pen.comp) {
				typed();
			}
		});
		target.addEventListener('compositionstart', function (e) {
			if (mine(e)) {
				pen.comp = true;
			}
		});
		target.addEventListener('compositionend', function (e) {
			if (mine(e)) {
				pen.comp = false;
				typed();
				if (again) {
					draw();
				}
			}
		});
		target.addEventListener('paste', function (e) {
			var x;
			if (!mine(e)) {
				return;
			}
			e.preventDefault();
			x = R.pasted(e.clipboardData.getData('text/html'), e.clipboardData.getData('text/plain'));
			if (x.c.length) {
				act(function (y, a, b) {
					var n = R.put(y, a, b, x);
					return [n, n];
				});
			}
		});
		target.addEventListener('drop', function (e) {
			e.preventDefault();
		});
		target.addEventListener('keydown', function (e) {
			if (!mine(e)) {
				return;
			}
			if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.code === 'KeyK') {
				e.preventDefault();
				ask('a', bar.querySelector('[data-mark=a]') || pen.el);
			}
		});
	}
	S.script = script;

	/* ----------------------------------------------- the hand on the page */

	function wire(d) {
		function at(e) {
			var n = e.target.nodeType === 1 ? e.target : e.target.parentElement, b = n && n.closest('[data-ye-b]'), r = n && n.closest('[data-ye-row],[data-ye-foot]');
			return b ? b.getAttribute('data-ye-b') : (r ? r.getAttribute('data-ye-row') || 'foot' : null);
		}
		script(d);
		d.addEventListener('pointerover', function (e) {
			var id = at(e);
			if (id !== overId) {
				overId = id;
				hov.setAttribute('data-name', id ? name(id) : '');
				hov.classList.toggle('is-row', !!id && !d.querySelector('[data-ye-b="' + id + '"]'));
				place();
			}
			near(e);
		});
		d.addEventListener('pointermove', near);
		d.documentElement.addEventListener('pointerleave', function () {
			overId = null;
			place();
		});
		d.addEventListener('pointerdown', function (e) {
			var id = at(e), n = e.target.nodeType === 1 ? e.target : e.target.parentElement, text = n && n.closest('[data-ye-text]'), was = S.at;
			K.closeMenu();
			S.unfloat();
			if (text && text.querySelector('[data-ye-ph]')) {
				K.empty(text); // The hint steps aside before the caret is placed.
				text.yeTyped = true;
			}
			if (text && !S.locked) {
				if (e.pointerType === 'touch' && was !== id) {
					S.pick(id); // A first tap chooses, a second one writes: no keyboard over what one only wants to look at.
					e.preventDefault();
					touched = Date.now();
				}
				return;
			}
			if (e.pointerType !== 'touch') {
				e.preventDefault();
			}
			if (pen) {
				drop();
			}
			if (e.pointerType === 'touch') {
				return;
			}
			S.pick(id);
			if (id && id !== 'foot') {
				lift(e, { id: id, inside: true });
			}
		});
		var touched = 0;
		d.addEventListener('mousedown', function (e) {
			if (Date.now() - touched < 700) {
				e.preventDefault();
			}
		});
		d.addEventListener('click', function (e) {
			var n = e.target.nodeType === 1 ? e.target : e.target.parentElement;
			if (n && n.closest('a')) {
				e.preventDefault(); // Links of the page lead nowhere here.
			}
			if (e.pointerType === 'touch' && !(n && n.closest('[data-ye-text]'))) {
				S.pick(at(e));
			}
		});
		d.addEventListener('auxclick', function (e) {
			e.preventDefault();
		});
		d.addEventListener('dragstart', function (e) {
			e.preventDefault();
		});
		d.addEventListener('dblclick', function (e) {
			var id = at(e), f = id && id !== 'foot' ? S.find(id) : null;
			if (f && f.block && !(e.target.closest && e.target.closest('[data-ye-text]'))) {
				S.tell('open', f.block);
			}
		});
		d.addEventListener('focusin', function (e) {
			var n = e.target.closest ? e.target.closest('[data-ye-text]') : null;
			if (n) {
				begin(n);
				if (pen && pen.lent) {
					setTimeout(function () {
						if (pen && pen.lent && pen.el === n) {
							R.select(n, R.read(n), 0, R.read(n).c.length); // Another language's words: typing replaces them.
						}
					}, 0);
				}
			}
		});
		d.addEventListener('focusout', function () {
			setTimeout(function () {
				if (pen && pen.canvas && document.hasFocus() && !(d.hasFocus() && d.activeElement === pen.el) && !aside() && !K.busyWindow()) {
					drop();
				}
			}, 0);
		});
		d.addEventListener('selectionchange', function () {
			var s;
			if (pen && pen.canvas && !pen.comp && d.hasFocus()) {
				s = R.selection(pen.el, R.read(pen.el));
				if (s) {
					pen.was = s;
					marks();
				}
			}
		});
		d.addEventListener('keydown', keys);
	}

	/** Between two rows a plus appears, to add one there. */
	function near(e) {
		var y = e.clientY * k, x = e.clientX * k, best = null;
		if (dragging || S.locked || !S.design.rows.length || (e.pointerType && e.pointerType === 'touch')) {
			return;
		}
		S.design.rows.forEach(function (r, i) {
			var q = box(node(r.id));
			if (!q || !q.w) {
				return;
			}
			if (Math.abs(y - q.y) < 9 && x > q.x - 40 && x < q.x + q.w + 40) {
				best = { i: i, y: q.y };
			}
			if (Math.abs(y - q.y - q.h) < 9 && x > q.x - 40 && x < q.x + q.w + 40) {
				best = { i: i + 1, y: q.y + q.h };
			}
		});
		if (best) {
			plus.hidden = false;
			plus.at = best.i;
			plus.style.transform = 'translate(' + (paper.clientWidth / 2 - 15) + 'px,' + (best.y - 15) + 'px)';
		} else if (!plus.hidden && !plus.matches(':hover') && plus.getAttribute('aria-expanded') !== 'true') {
			plus.hidden = true;
		}
	}

	/** The rows one can add, as small drawings of their columns. */
	S.columnDraw = function (cols) {
		return h('i', { cls: 'ys-cols', 'aria-hidden': 'true' }, cols.map(function (c) {
			return h('i', { vars: { '--c': c } });
		}));
	};
	S.columnSay = function (cols) {
		return cols.map(function (c) {
			return K.num(c);
		}).join(' / ');
	};

	function addRow(b, at) {
		K.menu(b, [h('div', { cls: 'ys-colpick' }, O.columns.map(function (c) {
			return h('button', { type: 'button', title: S.columnSay(c), 'aria-label': t('row_of', S.columnSay(c)), onclick: function () {
				var near = S.design.rows[Math.min(at, S.design.rows.length - 1)];
				K.closeMenu();
				S.putRows([S.makeRow(c, near ? { bg: near.bg, full: near.full, px: near.px, align: near.align } : { bg: 'none' })], at);
			} }, [S.columnDraw(c)]);
		}))].map(function (n) {
			return { node: n };
		}).concat([{ line: 1 }, { text: t('ready_section'), icon: 'sections', go: function () {
			S.tell('panel', 'sections');
			S.pick(S.design.rows[at - 1] ? S.design.rows[at - 1].id : null);
		} }]), { start: true });
	}

	/* ------------------------------------------------- small windows by a button */

	var floating = null;

	/** A small window beside a button, for an address or a colour. */
	S.float = function (at, kids, o) {
		var e, r, w, me = {};
		S.unfloat();
		e = h('div', { cls: 'ym-menu ys-float' + (o && o.cls ? ' ' + o.cls : ''), role: 'dialog', 'aria-label': o && o.label || '' }, kids);
		K.root.appendChild(e);
		r = at && at.getBoundingClientRect ? at.getBoundingClientRect() : { left: innerWidth / 2, right: innerWidth / 2, bottom: innerHeight / 2, top: innerHeight / 2 };
		if (at && at.ownerDocument !== document) {
			w = frame.getBoundingClientRect();
			r = { left: w.left + r.left * k, right: w.left + r.right * k, top: w.top + r.top * k, bottom: w.top + r.bottom * k };
		}
		w = e.getBoundingClientRect();
		e.style.left = Math.max(8, Math.min((r.left + r.right) / 2 - w.width / 2, innerWidth - w.width - 8)) + 'px';
		e.style.top = (r.bottom + w.height + 14 > innerHeight ? Math.max(8, r.top - w.height - 8) : r.bottom + 8) + 'px';
		me.el = e;
		me.hold = false;
		me.close = function () {
			if (floating === me) {
				floating = null;
			}
			e.remove();
			if (o && o.onclose) {
				o.onclose();
			}
		};
		e.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape') {
				ev.preventDefault();
				ev.stopPropagation();
				me.close();
				if (pen) {
					pen.el.focus({ preventScroll: true });
				}
			}
		});
		floating = me;
		return me;
	};
	S.unfloat = function () {
		if (floating && !floating.hold) {
			floating.close();
		}
	};
	document.addEventListener('pointerdown', function (e) {
		if (floating && !floating.hold && !floating.el.contains(e.target)) {
			floating.close();
		}
	}, true);

	S.linkRow = function (x) {
		return [x.img ? h('img', { src: K.safeUrl(x.img), alt: '' }) : icon('link', 18), h('span', { cls: 'yl-grow' }, [h('b', { text: x.name }), h('small', { dir: 'ltr', text: x.url.replace(/^https?:\/\//, '') })])];
	};

	/* -------------------------------------------------------- the keyboard */

	/** The blocks in the order they are read. */
	function order() {
		var out = [];
		S.design.rows.forEach(function (r) {
			r.cells.forEach(function (cell) {
				cell.forEach(function (b) {
					out.push(b.id);
				});
			});
			if (!r.cells.some(function (cell) {
				return cell.length;
			})) {
				out.push(r.id);
			}
		});
		return out;
	}

	function keys(e) {
		var mod = e.ctrlKey || e.metaKey, writing = pen && e.target && pen.el && pen.el.contains(e.target), field = !writing && e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable=true]'), list, i, s;
		if (S.step !== 'design' || K.busyWindow() || e.defaultPrevented) {
			return;
		}
		if (mod && e.code === 'KeyS') {
			e.preventDefault();
			S.save().then(function () {
				K.say(t('saved'), 'ok');
			}, function () { /* The bar says so. */ });
			return;
		}
		if (mod && e.code === 'KeyZ') {
			if (field && field.type !== 'range') {
				return; // A field of the panel has its own.
			}
			e.preventDefault();
			S[e.shiftKey ? 'redo' : 'undo']();
			return;
		}
		if (mod && e.code === 'KeyY' && !field) {
			e.preventDefault();
			S.redo();
			return;
		}
		if (e.key === 'Escape') {
			if (writing) {
				e.preventDefault();
				drop();
				if (doc) {
					doc.body.focus();
				}
			} else if (S.at && !field) {
				e.preventDefault();
				s = S.find(S.at);
				S.pick(s && s.block ? s.row.id : null);
			}
			return;
		}
		if (writing || field) {
			if (e.altKey && writing && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
				e.preventDefault();
				S.nudge(S.at, e.key === 'ArrowUp' ? -1 : 1);
			}
			return;
		}
		if (e.key === '?') {
			e.preventDefault();
			S.tell('keys');
			return;
		}
		if (mod && e.code === 'KeyV') {
			e.preventDefault();
			S.paste();
			return;
		}
		if (!S.at || S.at === 'foot') {
			return;
		}
		if (e.key === 'Delete' || e.key === 'Backspace') {
			e.preventDefault();
			S.remove(S.at);
		} else if (mod && e.code === 'KeyD') {
			e.preventDefault();
			S.copy(S.at);
		} else if (mod && (e.code === 'KeyC' || e.code === 'KeyX')) {
			if (String(window.getSelection()) !== '') {
				return;
			}
			e.preventDefault();
			S.clip(S.at);
			if (e.code === 'KeyX') {
				S.remove(S.at);
			}
		} else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
			e.preventDefault();
			i = e.key === 'ArrowUp' ? -1 : 1;
			if (e.altKey) {
				S.nudge(S.at, i);
				return;
			}
			list = order();
			s = list.indexOf(S.at);
			if (s < 0) { // A row is chosen: its first block, or the last one before it.
				s = S.find(S.at);
				s = list.indexOf((s.row.cells[0][0] || {}).id) - (i > 0 ? 1 : 0);
			}
			s = list[Math.max(0, Math.min(list.length - 1, s + i))];
			S.pick(s);
			S.show(s);
		} else if (e.key === 'Enter') {
			s = node(S.at) && node(S.at).querySelector('[data-ye-text]');
			if (s) {
				e.preventDefault();
				s.focus({ preventScroll: true });
			}
		}
	}
	S.order = order;
	document.addEventListener('keydown', keys);

	/* -------------------------------------------------------------- the page */

	/** The page with all that lies over it; the panels put it between them. */
	S.page = function () {
		hov = h('div', { cls: 'ys-hov', hidden: true });
		sel = h('div', { cls: 'ys-sel', hidden: true });
		ring = h('div', { cls: 'ys-ring', hidden: true });
		bar = h('div', { cls: 'ys-bar', role: 'toolbar', 'aria-label': t('tools'), hidden: true, dir: K.rtl ? 'rtl' : 'ltr' });
		line = h('div', { cls: 'ys-drop', hidden: true }, [K.bloom(6)]);
		plus = h('button', { type: 'button', cls: 'ys-plus', hidden: true, 'aria-label': t('add_here'), title: t('add_here'), onclick: function () {
			addRow(plus, plus.at);
		} }, [icon('plus', 18)]);
		hello = h('div', { cls: 'ys-hello', hidden: true, dir: K.rtl ? 'rtl' : 'ltr' });
		over = h('div', { cls: 'ys-over', dir: 'ltr' }, [hello, ring, hov, sel, line, plus, bar]);
		frame = h('iframe', { cls: 'ys-frame', title: t('the_email'), scrolling: 'no' });
		paper = h('div', { cls: 'ys-paper', dir: 'ltr' }, [frame, h('div', { cls: 'ys-wait', 'aria-hidden': 'true' }, [K.bloom(8)]), over]);
		stage = h('div', { cls: 'ys-stage' }, [paper]);
		stage.addEventListener('scroll', place, { passive: true });
		stage.addEventListener('pointerdown', function (e) {
			if (e.target === stage || e.target === paper) {
				S.pick(null);
			}
		});
		return { stage: stage, paper: paper, hello: hello };
	};

	S.start = function () {
		resize();
		draw();
		if (window.ResizeObserver) {
			new ResizeObserver(resize).observe(stage);
		} else {
			window.addEventListener('resize', resize);
		}
		K.hear(function () {
			drawSoon();
		});
		S.on('design', function (key) {
			if (key === null || key === 'jump') {
				draw();
			} else {
				drawSoon();
			}
		});
		S.on('pick', function () {
			chosen();
			follow(200);
		});
		S.on('ready', chosen);
		S.on('design', function (key) {
			// The bar and the handles belong to a kind of thing: rebuilt when that changes.
			if (key !== null && key !== 'held') {
				setTimeout(function () {
					if (!dragging && !paper.classList.contains('is-held')) {
						chosen();
					}
				}, 40);
			}
		});
		S.on('pen', marks);
		lost();
	};

	/** The whole look changes: the email crosses over to it at once. */
	S.wash = function (fn) {
		if (doc && doc.startViewTransition && !K.calm && !document.hidden) {
			doc.startViewTransition(function () {
				fn();
				draw();
			});
		} else {
			fn();
		}
		follow(700);
	};
}());
