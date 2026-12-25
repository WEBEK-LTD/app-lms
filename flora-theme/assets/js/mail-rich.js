/**
 * Writing in the email editor: a text as a line of characters, each with its
 * marks, read from what the browser shows and written back one way only:
 *
 *   <strong> <em> <u> <s> <a href=""> <span style="color:#rrggbb">
 *   <ul> <ol> <li> <br>
 *
 * which is what yf_cmp_rich() keeps on the server. Marks are never put on by
 * the browser's own commands: in a bold heading, or in Arabic where <em> is a
 * colour and not a slant, those guess wrong.
 */
(function (root, make) {
	'use strict';
	if (typeof module === 'object' && module.exports) {
		module.exports = make();
	} else {
		root.yfRich = make();
	}
}(typeof self !== 'undefined' ? self : this, function () {
	'use strict';

	var NONE = {};
	var TAGS = { STRONG: 'b', B: 'b', EM: 'e', I: 'e', U: 'u', INS: 'u', S: 's', STRIKE: 's', DEL: 's' };
	var BLOCKS = { DIV: 1, P: 1, LI: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, BLOCKQUOTE: 1, TR: 1, SECTION: 1, ARTICLE: 1, PRE: 1 };
	var DROP = { SCRIPT: 1, STYLE: 1, TITLE: 1, META: 1, LINK: 1, HEAD: 1, TEMPLATE: 1, SVG: 1, IMG: 1, IFRAME: 1, OBJECT: 1, NOSCRIPT: 1, SELECT: 1, TEXTAREA: 1 };

	function esc(s) {
		return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	}

	/** An address a text may lead to. */
	function link(v) {
		v = String(v || '').replace(/[\u0000-\u0020]/g, '');
		if (v === '' || v === '#') {
			return '';
		}
		if (/^[^\s@\/:]+@[^\s@\/:]+\.[^\s@\/:]+$/.test(v)) {
			return 'mailto:' + v;
		}
		if (/^[\w-]+(\.[\w-]+)+([\/?#]|$)/.test(v)) {
			v = 'https://' + v;
		}
		return /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(v) ? v : '';
	}

	function hex(v) {
		var m = /^#([0-9a-f]{6})$/i.exec(v), n;
		if (m) {
			return v.toLowerCase();
		}
		m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(v);
		if (m) {
			return ('#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3]).toLowerCase();
		}
		m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,\/]\s*([\d.]+))?\s*\)$/i.exec(v);
		if (m && (m[4] === undefined || parseFloat(m[4]) > 0.5)) {
			n = (1 << 24) + (Math.min(255, +m[1]) << 16) + (Math.min(255, +m[2]) << 8) + Math.min(255, +m[3]);
			return '#' + n.toString(16).slice(1);
		}
		return '';
	}

	/** The marks an element adds. pasted: also what other programs write as styles. */
	function marksOf(e, was, pasted) {
		var out = was, k = TAGS[e.tagName], v, st;
		function put(key, val) {
			out = Object.assign({}, out);
			if (val === null) {
				delete out[key];
			} else {
				out[key] = val;
			}
		}
		if (k && !(pasted && k === 'b' && /font-weight:\s*(normal|400)/i.test(e.getAttribute('style') || ''))) { // Google Docs wraps all it copies in a <b> that is not bold.
			put(k, 1);
		}
		if (e.tagName === 'A') {
			v = link(e.getAttribute('href'));
			if (v !== '') {
				put('a', v);
			}
		}
		st = e.getAttribute('style') || '';
		if (e.tagName === 'SPAN' && !pasted) {
			v = /color\s*:\s*([^;]+)/i.exec(st);
			v = v ? hex(v[1].trim()) : '';
			if (v !== '') {
				put('k', v);
			}
		}
		if (pasted && st !== '') {
			v = /font-weight\s*:\s*(\w+)/i.exec(st);
			if (v && (v[1] === 'bold' || parseInt(v[1], 10) >= 600)) {
				put('b', 1);
			}
			if (/font-style\s*:\s*italic/i.test(st)) {
				put('e', 1);
			}
			if (/text-decoration[^;:]*:\s*[^;]*underline/i.test(st) && e.tagName !== 'A') {
				put('u', 1);
			}
			if (/text-decoration[^;:]*:\s*[^;]*line-through/i.test(st)) {
				put('s', 1);
			}
		}
		return out;
	}

	/**
	 * Reads an element.
	 *
	 * @return {c: characters, m: marks of each, k: kind of each line (p | ul | ol), at: where each piece stands}
	 */
	function read(el, pasted) {
		// fresh: nothing stands on the line yet. bare: only elements have opened on it. shut: the next words need a new one.
		var x = { c: [], m: [], k: ['p'], at: [] }, fresh = true, bare = false, shut = false;

		function line(kind) {
			x.c.push('\n');
			x.m.push(NONE);
			x.k.push(kind);
			fresh = true;
			bare = false;
			shut = false;
		}

		function begin(kind) {
			if (shut || (!fresh && !bare)) {
				line(kind);
			}
			x.k[x.k.length - 1] = kind;
			fresh = false; // This line belongs to that element, even when it stays empty.
			bare = true; // A paragraph inside a point of a list is that same line.
			shut = false;
		}

		function walk(node, marks, kind) {
			var i, n, s, j, list = node.childNodes;
			for (i = 0; i < list.length; i++) {
				n = list[i];
				if (n.nodeType === 3) {
					s = pasted ? n.nodeValue.replace(/[ \t\r\n]+/g, ' ') : n.nodeValue.replace(/[\r\n\t]/g, ' ');
					s = s.replace(/[\u200b\ufeff]/g, '');
					if (pasted && s === ' ' && (fresh || shut)) {
						continue; // The space between two blocks of someone else's page.
					}
					if (s === '') {
						continue;
					}
					if (shut) {
						line(kind);
					}
					x.at.push([n, x.c.length, s.length]);
					for (j = 0; j < s.length; j++) {
						x.c.push(s[j]);
						x.m.push(marks);
					}
					fresh = false;
					bare = false;
				} else if (n.nodeType === 1) {
					if (DROP[n.tagName.toUpperCase()] || n.hasAttribute('data-ye-ph')) {
						continue;
					}
					if (n.tagName === 'BR') {
						if (shut) {
							line(kind);
						}
						x.at.push([n, x.c.length, 0]);
						bare = false;
						if (!lastOf(n, node)) {
							line(kind);
							fresh = pasted ? true : false;
						}
					} else if (n.tagName === 'UL' || n.tagName === 'OL') {
						if (!fresh && !bare) {
							shut = true;
						}
						walk(n, marks, n.tagName.toLowerCase());
						shut = true;
					} else if (BLOCKS[n.tagName]) {
						begin(n.tagName === 'LI' ? (kind === 'p' ? 'ul' : kind) : (kind === 'p' ? 'p' : kind));
						x.at.push([n, x.c.length, -1]);
						walk(n, marks, kind);
						shut = true;
					} else {
						walk(n, marksOf(n, marks, pasted), kind);
					}
				}
			}
		}

		/** A <br> that ends its line shows nothing: it only gives an empty line its height. */
		function lastOf(br, node) {
			var n = br.nextSibling;
			while (n && ((n.nodeType === 3 && n.nodeValue === '') || n.nodeType === 8)) {
				n = n.nextSibling;
			}
			if (n) {
				return n.nodeType === 1 && (n.tagName === 'UL' || n.tagName === 'OL');
			}
			return node === el || BLOCKS[node.tagName] ? true : lastOf(node, node.parentNode);
		}

		walk(el, NONE, 'p');
		return x;
	}

	/** Reads a text written in our own way. */
	function parse(html) {
		var doc = document.implementation.createHTMLDocument('');
		doc.body.innerHTML = String(html || ''); // dom-sink-ok: an inert document, read for its words and marks only.
		return read(doc.body);
	}

	/** Reads what was copied from another page or program. */
	function pasted(html, text) {
		var doc, x;
		if (html) {
			doc = document.implementation.createHTMLDocument('');
			doc.body.innerHTML = String(html); // dom-sink-ok: an inert document, read for its words and marks only.
			x = read(doc.body, true);
			if (x.c.length) {
				return trim(x);
			}
		}
		x = { c: [], m: [], k: ['p'], at: [] };
		String(text || '').replace(/\r\n?/g, '\n').split('').forEach(function (ch) {
			x.c.push(ch === '\t' ? ' ' : ch);
			x.m.push(NONE);
			if (ch === '\n') {
				x.k.push('p');
			}
		});
		return trim(x);
	}

	/** Without empty lines at either end, and never two empty ones in a row. */
	function trim(x) {
		var out = { c: [], m: [], k: [], at: [] }, rows = lines(x), blank = 0;
		rows = rows.filter(function (r) {
			var none = x.c.slice(r.a, r.b).join('').trim() === '';
			blank = none ? blank + 1 : 0;
			return blank < 2;
		});
		while (rows.length && x.c.slice(rows[0].a, rows[0].b).join('').trim() === '') {
			rows.shift();
		}
		while (rows.length && x.c.slice(rows[rows.length - 1].a, rows[rows.length - 1].b).join('').trim() === '') {
			rows.pop();
		}
		rows.forEach(function (r, i) {
			if (i) {
				out.c.push('\n');
				out.m.push(NONE);
			}
			out.k.push(r.k);
			for (var j = r.a; j < r.b; j++) {
				out.c.push(x.c[j]);
				out.m.push(x.m[j]);
			}
		});
		if (!out.k.length) {
			out.k.push('p');
		}
		return out;
	}

	function lines(x) {
		var out = [], a = 0, i, n = 0;
		for (i = 0; i <= x.c.length; i++) {
			if (i === x.c.length || x.c[i] === '\n') {
				out.push({ a: a, b: i, k: x.k[n] || 'p' });
				n++;
				a = i + 1;
			}
		}
		return out;
	}

	function same(p, q) {
		return p === q || (p.b === q.b && p.e === q.e && p.u === q.u && p.s === q.s && p.a === q.a && p.k === q.k);
	}

	/** One line's words with their marks. */
	function run(x, a, b) {
		var out = '', i = a, j, m, s;
		while (i < b) {
			m = x.m[i];
			j = i + 1;
			while (j < b && same(m, x.m[j])) {
				j++;
			}
			s = esc(x.c.slice(i, j).join(''));
			if (m.k) {
				s = '<span style="color:' + m.k + '">' + s + '</span>';
			}
			if (m.s) {
				s = '<s>' + s + '</s>';
			}
			if (m.u) {
				s = '<u>' + s + '</u>';
			}
			if (m.e) {
				s = '<em>' + s + '</em>';
			}
			if (m.b) {
				s = '<strong>' + s + '</strong>';
			}
			if (m.a) {
				s = '<a href="' + esc(m.a).replace(/"/g, '&quot;') + '">' + s + '</a>';
			}
			out += s;
			i = j;
		}
		return out;
	}

	/**
	 * Writes a text. show: for the screen, where an empty line needs something to stand on.
	 */
	function write(x, show) {
		var out = '', rows = lines(x), was = '';
		rows.forEach(function (r, i) {
			var s = run(x, r.a, r.b);
			if (r.k !== 'p') {
				if (was !== r.k) {
					out += (was === 'ul' || was === 'ol' ? '</' + was + '>' : '') + '<' + r.k + '>';
				}
				out += '<li>' + (s === '' && show ? '<br>' : s) + '</li>';
			} else {
				if (was === 'ul' || was === 'ol') {
					out += '</' + was + '>';
				} else if (i) {
					out += '<br>';
				}
				out += s;
				if (s === '' && show && (i === rows.length - 1 || rows[i + 1].k !== 'p') && rows.length > 1) {
					out += '<br>';
				}
			}
			was = r.k;
		});
		if (was === 'ul' || was === 'ol') {
			out += '</' + was + '>';
		}
		return show ? out : out.replace(/(<br>|\s)+$/, '').replace(/^(<br>|\s)+/, '');
	}

	/** Only its words. */
	function words(x) {
		return x.c.join('');
	}

	/* ---------------------------------------------------- where the caret is */

	/** The place of a point of the document in the text. */
	function indexOf(x, el, node, off) {
		var i, p, best = null, child, cmp;
		if (node.nodeType === 3) {
			for (i = 0; i < x.at.length; i++) {
				if (x.at[i][0] === node) {
					// Invisible marks that were left out of the count.
					return x.at[i][1] + Math.min(x.at[i][2], node.nodeValue.slice(0, off).replace(/[\u200b\ufeff]/g, '').length);
				}
			}
		}
		child = node.childNodes ? node.childNodes[off] || null : null;
		for (i = 0; i < x.at.length; i++) {
			p = x.at[i];
			if (child) {
				if (child === p[0] || child.contains(p[0]) || (child.compareDocumentPosition(p[0]) & 4)) {
					return p[1];
				}
			} else if (node !== el) {
				cmp = node.compareDocumentPosition(p[0]);
				if (node === p[0] || (cmp & 16) || (cmp & 2)) { // Inside it, or before it.
					best = p[1] + Math.max(0, p[2]);
				}
			}
		}
		return best === null ? x.c.length : best;
	}

	/** The selection inside an element, as two places of its text. */
	function selection(el, x) {
		var doc = el.ownerDocument, s = doc.getSelection(), r, a, b;
		if (!s || !s.rangeCount) {
			return null;
		}
		r = s.getRangeAt(0);
		if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) {
			return null;
		}
		a = indexOf(x, el, r.startContainer, r.startOffset);
		b = r.collapsed ? a : indexOf(x, el, r.endContainer, r.endOffset);
		return [Math.min(a, b), Math.max(a, b)];
	}

	/** The point of the document at a place of the text. */
	function pointAt(x, el, i) {
		var n, p, j, best = null;
		for (j = 0; j < x.at.length; j++) {
			p = x.at[j];
			if (p[2] > 0 && i >= p[1] && i <= p[1] + p[2]) {
				return [p[0], i - p[1]];
			}
			if (p[2] <= 0 && p[1] === i) {
				n = p[0];
				best = best || (n.tagName === 'BR' ? [n.parentNode, [].indexOf.call(n.parentNode.childNodes, n)] : [n, 0]);
			}
		}
		return best || [el, i <= 0 ? 0 : el.childNodes.length];
	}

	function select(el, x, a, b) {
		var doc = el.ownerDocument, s = doc.getSelection(), r = doc.createRange(), p = pointAt(x, el, a), q = b === a ? p : pointAt(x, el, b);
		r.setStart(p[0], p[1]);
		r.setEnd(q[0], q[1]);
		s.removeAllRanges();
		s.addRange(r);
	}

	/* ------------------------------------------------------------- changing */

	/** Whether all of a part has a mark; its value when it is a link or a colour. */
	function has(x, a, b, key) {
		var i, v = null;
		if (a === b) {
			i = a > 0 && x.c[a - 1] !== '\n' ? a - 1 : a;
			return x.m[i] ? x.m[i][key] || false : false;
		}
		for (i = a; i < b; i++) {
			if (x.c[i] === '\n') {
				continue;
			}
			if (!x.m[i][key] || (v !== null && v !== x.m[i][key])) {
				return false;
			}
			v = x.m[i][key];
		}
		return v || false;
	}

	function mark(x, a, b, key, val) {
		for (var i = a; i < b; i++) {
			if (x.c[i] !== '\n') {
				var m = Object.assign({}, x.m[i]);
				if (val) {
					m[key] = val;
				} else {
					delete m[key];
				}
				x.m[i] = m;
			}
		}
	}

	function clear(x, a, b) {
		for (var i = a; i < b; i++) {
			x.m[i] = NONE;
		}
	}

	/** The word around a place. */
	function wordAt(x, i) {
		var a = i, b = i;
		while (a > 0 && /[^\s.,;:!?،؛؟()«»"“”]/.test(x.c[a - 1])) {
			a--;
		}
		while (b < x.c.length && /[^\s.,;:!?،؛؟()«»"“”]/.test(x.c[b])) {
			b++;
		}
		return [a, b];
	}

	/** The whole of a link around a place. */
	function linkAt(x, i) {
		var a = i, b = i, v = has(x, i, i, 'a');
		if (!v && x.m[i]) {
			v = x.m[i].a;
		}
		if (!v) {
			return null;
		}
		while (a > 0 && x.m[a - 1].a === v) {
			a--;
		}
		while (b < x.c.length && x.m[b].a === v) {
			b++;
		}
		return [a, b, v];
	}

	/** Which line a place is on. */
	function lineOf(x, i) {
		var n = 0, j;
		for (j = 0; j < i; j++) {
			n += x.c[j] === '\n' ? 1 : 0;
		}
		return n;
	}

	/** Puts another text in place of a part. */
	function put(x, a, b, y) {
		var la = lineOf(x, a), lb = lineOf(x, b), kinds = y.k.slice(), lone = la === lb && a === b && (a === 0 || x.c[a - 1] === '\n') && (b === x.c.length || x.c[b] === '\n');
		if (!lone || (kinds.length === 1 && kinds[0] === 'p')) {
			kinds[0] = x.k[la];
		}
		if (kinds.length > 1 && !lone) {
			kinds[kinds.length - 1] = y.k[kinds.length - 1] === 'p' ? x.k[lb] : kinds[kinds.length - 1];
		}
		x.c = x.c.slice(0, a).concat(y.c, x.c.slice(b));
		x.m = x.m.slice(0, a).concat(y.m, x.m.slice(b));
		x.k = x.k.slice(0, la).concat(kinds, x.k.slice(lb + 1));
		return a + y.c.length;
	}

	/** Plain words as a text, with marks. */
	function plain(s, marks) {
		var y = { c: s.split(''), m: [], k: ['p'], at: [] };
		y.c.forEach(function (ch) {
			y.m.push(ch === '\n' ? NONE : marks || NONE);
			if (ch === '\n') {
				y.k.push('p');
			}
		});
		return y;
	}

	/** Enter: a new line, a new point of a list, or the end of the list. */
	function enter(x, a, b) {
		var la = lineOf(x, a), lb = lineOf(x, b), row = lines(x)[la];
		if (a === b && row.k !== 'p' && row.a === row.b) {
			x.k[la] = 'p';
			return a;
		}
		x.c.splice(a, b - a, '\n');
		x.m.splice(a, b - a, NONE);
		x.k.splice(la, lb - la + 1, row.k, row.k);
		return a + 1;
	}

	/** Takes a part away. */
	function cut(x, a, b) {
		var la = lineOf(x, a), lb = lineOf(x, b);
		x.c.splice(a, b - a);
		x.m.splice(a, b - a);
		x.k.splice(la + 1, lb - la);
		return a;
	}

	/** Makes the lines of a part points of a list, or plain lines again. */
	function list(x, a, b, kind) {
		var i, la = lineOf(x, a), lb = lineOf(x, b), all = true;
		for (i = la; i <= lb; i++) {
			all = all && x.k[i] === kind;
		}
		for (i = la; i <= lb; i++) {
			x.k[i] = all ? 'p' : kind;
		}
		return !all;
	}

	return {
		read: read, parse: parse, pasted: pasted, write: write, words: words, lines: lines, link: link,
		selection: selection, select: select, pointAt: pointAt,
		has: has, mark: mark, clear: clear, wordAt: wordAt, linkAt: linkAt, lineOf: lineOf,
		put: put, plain: plain, enter: enter, cut: cut, list: list
	};
}));
