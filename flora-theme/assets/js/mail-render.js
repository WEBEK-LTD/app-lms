/**
 * Turns an email design into the email itself, exactly as the server does when
 * it sends: this is inc/modules/campaigns/render.php line by line, so the
 * editor and the galleries show the very email people receive. A change there
 * is a change here: bin/check-mail-render.sh compares the two.
 *
 *   yfMail.use({ looks: …, fonts: …, langs: … });
 *   yfMail.render(design, lang, { base: …, get: … }, { edit: false })
 *     → { html: '…', want: ['p|402', …] }
 *
 * Text and addresses are escaped here; rich text comes cleaned from the
 * server or from the editor's own cleaner.
 */
(function (root, make) {
	'use strict';
	if (typeof module === 'object' && module.exports) {
		module.exports = make();
	} else {
		root.yfMail = make();
	}
}(typeof self !== 'undefined' ? self : this, function () {
	'use strict';

	var KIT = { looks: {}, fonts: {} };
	var NAMES = ['bg', 'paper', 'soft', 'tint', 'ink', 'ink2', 'line', 'accent', 'acct', 'btn', 'btnt'];
	var TABLE = '<table role="presentation" cellpadding="0" cellspacing="0" border="0"';

	/* ------------------------------------------------------------- helpers */

	function idiv(a, b) {
		return Math.trunc(a / b);
	}

	function repeat(s, n) {
		return new Array(Math.max(0, n) + 1).join(s);
	}

	function esc(s) {
		return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
	}

	function count(s) {
		return Array.from(String(s)).length;
	}

	/** The way some words run ("rtl", "ltr"), or '' when it is the page's own. */
	function way(t, rtl) {
		var n;
		t = String(t).replace(/<[^>]*>|\{[^{}]*\}|&[a-z0-9#]+;/gi, '');
		n = (t.match(/[\u0590-\u08FF\uFB1D-\uFEFC]/g) || []).length - (t.match(/[A-Za-z\u00C0-\u024F]/g) || []).length;
		return !n || (n > 0) === !!rtl ? '' : (n > 0 ? 'rtl' : 'ltr');
	}

	function rgb(hex) {
		return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)];
	}

	function dark(hex) {
		var c = rgb(hex);
		return c[0] * 299 + c[1] * 587 + c[2] * 114 < 140000;
	}

	function light(hex) {
		var c = rgb(hex), of = [2126, 7152, 722], n = 0, i;
		for (i = 0; i < 3; i++) {
			n += of[i] * Math.round(Math.pow(c[i] / 255, 2.2) * 10000);
		}
		return idiv(n, 10000);
	}

	function reads(a, b, need) {
		var x = light(a) + 500, y = light(b) + 500;
		return Math.max(x, y) * 10 >= Math.min(x, y) * (need || 45);
	}

	function mix(a, b, p) {
		var x = rgb(a), y = rgb(b), o = '#', i, v;
		for (i = 0; i < 3; i++) {
			v = idiv(x[i] * p + y[i] * (100 - p) + 50, 100).toString(16);
			o += v.length < 2 ? '0' + v : v;
		}
		return o;
	}

	function color(v, s, other) {
		v = String(v === undefined || v === null ? '' : v);
		if (NAMES.indexOf(v) > -1 && s[v] !== undefined) {
			return s[v];
		}
		return /^#[0-9a-f]{6}$/.test(v) ? v : (other || '');
	}

	/** The colours that read on a ground. */
	function onGround(bg, s) {
		if (dark(bg)) {
			var soft = mix('#ffffff', bg, 82);
			return { bg: bg, ink: '#ffffff', ink2: reads(soft, bg) ? soft : '#ffffff', acct: '#ffffff', big: '#ffffff', line: mix('#ffffff', bg, 30), btn: '#ffffff', btnt: dark(s.ink) ? s.ink : '#141414' };
		}
		var same = bg === s.btn;
		return {
			bg: bg,
			ink: s.ink,
			ink2: bg === s.accent ? s.ink : (bg === s.tint ? mix(s.ink, bg, 80) : s.ink2),
			acct: reads(s.acct, bg) ? s.acct : s.ink,
			big: reads(s.acct, bg, 30) ? s.acct : s.ink,
			line: bg === s.paper || bg === s.bg ? s.line : mix(s.ink, bg, 16),
			btn: same || bg === s.accent ? s.ink : s.btn,
			btnt: same || bg === s.accent ? '#ffffff' : s.btnt
		};
	}

	/** Everything a design's look decides, in a language. */
	function style(d, rtl) {
		var F = KIT.fonts, s = {}, k, look = KIT.looks[d.look] || KIT.looks[Object.keys(KIT.looks)[0]], h, t;
		for (k in look) {
			if (k !== 'name') {
				s[k] = look[k];
			}
		}
		for (k in (d.style || {})) {
			if (d.style[k] !== '' && d.style[k] !== null && d.style[k] !== undefined) {
				s[k] = d.style[k];
			}
		}
		h = F[s.head] || F.plain;
		t = F[s.text] || F.plain;
		s.faces = h.files.concat(t.files);
		if (rtl) {
			s.faces = F[h.ar].files.concat(F[t.ar].files, s.faces);
			var both = function (latin) {
				var ar = Object.assign({}, F[latin.ar]), at = ar.css.indexOf(',');
				ar.css = latin.files.length ? ar.css.slice(0, at) + ',' + latin.css.split(',')[0] + ar.css.slice(at) : ar.css;
				return ar;
			};
			h = both(h);
			t = both(t);
		}
		var em = s.em;
		if (em === 'italic' && (rtl || !h.it)) {
			em = 'colour';
		}
		if ((em === 'light' && !h.thin) || (em === 'colour' && s.acct === s.ink)) {
			em = h.thin ? 'light' : 'colour';
		}
		s.rtl = !!rtl;
		s.he = em;
		s.hh = h.thin || 0;
		s.hk = h.k;
		s.hb = h.b;
		s.hf = h.css;
		s.hm = h.mso;
		s.hw = h.head;
		s.ht = rtl ? 0 : h.track;
		s.hl = h.lh;
		s.hs = h.stretch || 0;
		s.tf = t.css;
		s.tm = t.mso;
		s.tw = t.w;
		s.tb = t.b;
		return s;
	}

	/** The files of the faces, each once, with their family. */
	function faces(s) {
		var of = {}, out = {}, k;
		for (k in KIT.fonts) {
			KIT.fonts[k].files.forEach(function (x) {
				of[x[0]] = KIT.fonts[k];
			});
		}
		s.faces.forEach(function (x) {
			out[x[0]] = [of[x[0]].name].concat(x, of[x[0]].only || '');
		});
		return Object.keys(out).map(function (x) {
			return out[x];
		});
	}

	/** The style rule of a face. */
	function faceCss(x, url) {
		return "@font-face{font-family:'" + x[0] + "';font-style:" + x[3] + ';font-weight:' + x[2] + ';' + (x[4] !== '' ? 'font-stretch:' + x[4] + ';' : '') + 'font-display:swap;src:url(' + url + ") format('woff2')" + (x[5] !== '' ? ';unicode-range:' + x[5] : '') + '}';
	}

	/** The width of each column of a row. */
	function widths(r) {
		var n = r.cols.length, inner = 640 - 2 * r.px - (n - 1) * r.gap, left = inner;
		return r.cols.map(function (c, i) {
			var w = i === n - 1 ? left : idiv(inner * c, 100);
			left -= w;
			return w;
		});
	}

	/* ------------------------------------------------------------ the email */

	function Draw(design, lang, data, o) {
		this.want = {};
		this.d = design;
		this.l = lang;
		this.base = data.base;
		this.t = data.base.l[lang];
		this.got = data.get;
		this.s = style(design, data.base.dir[lang] === 'rtl');
		this.first = true;
		this.auto = 0;
		this.sizes = {};
		this.tall_ = {};
		this.nums = {};
		this.leafs = {};
		this.grow = '';
		this.edit = o && o.edit ? o.edit : null; // The editor's words for what is empty, or null.
	}

	Draw.prototype = {

		html: function () {
			var s = this.s, dir = s.rtl ? 'rtl' : 'ltr', rows = '', me = this, pre;
			this.rows().forEach(function (r) {
				rows += me.row(r);
			});
			rows += this.d.bare ? '' : this.foot(); // bare: a few rows alone, for the ready sections of the studio.
			pre = this.tr(this.d.pre);
			return '<!doctype html>' + '\n' + '<html lang="' + this.l + '" dir="' + dir + '" xmlns:o="urn:schemas-microsoft-com:office:office">' + '\n<head>\n'
				+ '<meta charset="utf-8">' + '\n' + '<meta name="viewport" content="width=device-width,initial-scale=1">' + '\n'
				+ '<meta name="x-apple-disable-message-reformatting">' + '\n' + '<meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">' + '\n'
				+ '<meta name="color-scheme" content="light">' + '\n' + '<meta name="supported-color-schemes" content="light">' + '\n'
				+ '<title>' + esc(this.tr(this.d.subject)) + '</title>\n'
				+ '<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>table{border-collapse:collapse}td,a,div,p,li,.t{font-family:' + s.tm + ' !important}.h,.h em{font-family:' + s.hm + ' !important}</style><![endif]-->' + '\n'
				+ this.css()
				+ '</head>\n' + '<body class="yfm" style="margin:0;padding:0;width:100%;background:' + s.bg + '">' + '\n'
				+ (pre !== '' ? '<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;color:' + s.bg + ';mso-hide:all">' + esc(pre) + repeat(' &#8199;&#65279;&#847;', 60) + '</div>\n' : '')
				+ TABLE + ' width="100%" dir="' + dir + '" bgcolor="' + s.bg + '" style="width:100%;background:' + s.bg + '"><tr><td align="center">' + '\n'
				+ rows + '</td></tr></table>\n</body>\n</html>\n';
		},

		css: function () {
			var out = '', me = this, f, n;
			if (this.base.fonts) {
				f = '';
				faces(this.s).forEach(function (x) {
					f += faceCss(x, me.base.root + '/?yf-font=' + x[1]) + '\n';
				});
				out += f !== '' ? '<style>\n' + f + '</style>\n' : '';
			}
			out += '<style>\nbody{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table{border-collapse:separate;mso-table-lspace:0;mso-table-rspace:0}img{border:0;-ms-interpolation-mode:bicubic}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}\n'
				+ '@media only screen and (max-width:620px){\n'
				+ '.x{padding-left:24px!important;padding-right:24px!important}.c{display:block!important;width:100%!important;box-sizing:border-box}.g{display:block!important;width:100%!important;height:24px!important}.hm{display:none!important}.z{font-size:14px!important;line-height:20px!important}.m{max-width:100%!important}.h,.t{word-break:break-word}\n';
			Object.keys(this.sizes).map(Number).sort(function (a, b) { return a - b; }).forEach(function (x) {
				var p = me.small(x);
				if (p !== x) {
					out += '.f' + x + '{font-size:' + p + 'px!important;line-height:' + me.lead(p) + 'px!important}\n';
				}
			});
			Object.keys(this.nums).map(Number).sort(function (a, b) { return a - b; }).forEach(function (x) {
				var p = idiv(x * 72, 100);
				out += '.n' + x + '{font-size:' + p + 'px!important;line-height:' + me.lead(p) + 'px!important}\n';
			});
			Object.keys(this.tall_).map(Number).sort(function (a, b) { return a - b; }).forEach(function (x) {
				var p = 40 + idiv((x - 40) * 4, 10);
				out += '.u' + x + '{padding-top:' + p + 'px!important}.d' + x + '{padding-bottom:' + p + 'px!important}\n';
			});
			out += '}\n</style>\n';
			if (this.d.motion) {
				out += '<style>\n@keyframes yfu{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}@keyframes yfz{from{transform:scale(1.07)}to{transform:none}}@keyframes yff{0%{transform:translate(0,0) rotate(0);opacity:0}7%{opacity:1}90%{opacity:1}100%{transform:translate(-70px,620px) rotate(320deg);opacity:0}}\n'
					+ '@media screen and (-webkit-min-device-pixel-ratio:0) and (prefers-reduced-motion:no-preference){.h{animation:yfu 1s cubic-bezier(.16,.8,.24,1) both}.sc{position:relative!important;overflow:hidden!important}.sc img{animation:yfz 2.4s cubic-bezier(.16,.8,.24,1) both}.fx{display:block!important;position:absolute!important;top:0;left:0;right:0;bottom:0;max-height:none!important;overflow:hidden;pointer-events:none}.fx i{position:absolute;top:-44px;width:34px;height:34px;background-size:contain;background-repeat:no-repeat;animation:yff 9s linear infinite both}';
				n = 0;
				Object.keys(this.leafs).forEach(function (key) {
					var p = me.pic(key);
					if (p) {
						out += '.fx .l' + n + '{background-image:url(' + p[0] + ')}';
					}
					++n;
				});
				out += '.fx i:nth-child(1){left:7%;animation-delay:-1s}.fx i:nth-child(2){left:24%;width:22px;height:22px;animation-duration:12s;animation-delay:-7s}.fx i:nth-child(3){left:43%;width:26px;height:26px;animation-duration:10.5s;animation-delay:-4s}.fx i:nth-child(4){left:62%;width:20px;height:20px;animation-duration:13s;animation-delay:-9.5s}.fx i:nth-child(5){left:79%;animation-delay:-5.5s}.fx i:nth-child(6){left:95%;width:24px;height:24px;animation-duration:11s;animation-delay:-2.5s}}' + '\n</style>\n';
			}
			return out;
		},

		/* ---------------------------------------------------- small things */

		need: function (key) {
			if (this.got[key] !== undefined && this.got[key] !== null) {
				return this.got[key];
			}
			this.want[key] = 1;
			return null;
		},

		pic: function (key) {
			var p = this.need(key);
			return p && p[0] !== '' ? p : null;
		},

		tr: function (map) {
			var i, l;
			if (map && map[this.l] !== undefined && map[this.l] !== '') {
				return map[this.l];
			}
			for (i = 0; map && i < this.d.langs.length; i++) {
				l = this.d.langs[i];
				if (map[l] !== undefined && map[l] !== '') {
					return map[l];
				}
			}
			return '';
		},

		side: function (a) {
			if (a === 'center') {
				return 'center';
			}
			return (a === 'end') === this.s.rtl ? 'left' : 'right';
		},

		px: function (n) {
			var k = this.s.hk;
			return idiv(n * k * 4 + Math.max(0, 84 - n) * (100 - k) + 200, 400);
		},

		small: function (px) {
			return px <= 28 ? px : 28 + idiv((px - 28) * 42 + 50, 100);
		},

		lead: function (px) {
			return idiv(px * (this.s.hl + (px < 24 ? 18 : (px < 40 ? 8 : 0))) + 50, 100);
		},

		hcss: function (px, hex) {
			var s = this.s;
			this.sizes[px] = 1;
			return 'font-family:' + s.hf + ';font-size:' + px + 'px;line-height:' + this.lead(px) + 'px;font-weight:' + s.hw + ';'
				+ (s.ht ? 'letter-spacing:-0.0' + -s.ht + 'em;' : '') + (s.hs ? 'font-stretch:' + s.hs + '%;' : '') + 'color:' + hex + ';';
		},

		tcss: function (px, hex, strong) {
			var s = this.s;
			return 'font-family:' + s.tf + ';font-size:' + px + 'px;line-height:' + idiv(px * (s.rtl ? 180 : 158) + 50, 100) + 'px;font-weight:' + (strong ? s.tb : s.tw) + ';color:' + hex + ';';
		},

		way: function (t) {
			t = way(t, this.s.rtl);
			return t && ' dir="' + t + '"';
		},

		words: function (html, on, head) {
			var s = this.s, acct = head ? on.big : on.acct, em, side, list;
			em = 'font-style:normal;color:' + (acct === on.ink ? mix(on.ink, on.bg, 58) : acct);
			if (head && s.he === 'light') {
				em = 'font-style:normal;font-weight:' + s.hh;
			} else if ((head && s.he === 'italic') || (!head && !s.rtl)) {
				em = 'font-style:italic';
			}
			side = s.rtl ? 'right' : 'left';
			list = 'margin:0;padding:0 0 0 0;padding-' + side + ':22px;text-align:' + side;
			return [
				['<a href="', '<a target="_blank" style="color:' + on.acct + ';text-decoration:underline" href="'],
				['<strong>', '<strong style="font-weight:' + (head ? s.hb : s.tb) + '">'],
				['<em>', '<em style="' + em + '">'],
				['<ul>', '<ul style="' + list + '">'],
				['<ol>', '<ol style="' + list + '">'],
				['<li>', '<li style="margin:0 0 6px">']
			].reduce(function (t, x) {
				return t.split(x[0]).join(x[1]);
			}, html);
		},

		img: function (p, alt, r, url) {
			var i = '<img' + this.grow + ' src="' + esc(p[0]) + '" width="' + p[1] + '" alt="' + esc(alt) + '" style="display:block;width:100%;max-width:' + p[1] + 'px;height:auto;border:0;' + (r ? 'border-radius:' + r + ';' : '') + this.tcss(14, this.s.ink2) + '">';
			return url ? '<a href="' + esc(url) + '" target="_blank" style="display:block;text-decoration:none">' + i + '</a>' : i;
		},

		button: function (text, url, on, kind, size, o) {
			var s = this.s, t, hex, px, ink, y, x, bg, line, fill, look;
			kind = kind || 'solid';
			size = size || 'm';
			o = o || {};
			url = esc(url !== '' ? url : this.t.shop);
			t = esc(text) + (o.arrow ? '&nbsp;&nbsp;' + (s.rtl ? '&larr;' : '&rarr;') : '');
			hex = o.color || '';
			px = size === 's' ? 14 : (size === 'l' ? 19 : 16);
			if (kind === 'link') {
				ink = hex !== '' ? hex : on.ink;
				return '<a class="t" href="' + url + '" target="_blank" style="display:inline-block;' + this.tcss(px, ink, true) + 'text-decoration:none;border-bottom:2px solid ' + (hex !== '' ? hex : on.acct) + '">' + t + '</a>';
			}
			y = size === 's' ? 10 : (size === 'l' ? 21 : 16);
			x = size === 's' ? 20 : (size === 'l' ? 42 : 30);
			bg = hex !== '' ? hex : on.btn;
			ink = hex !== '' ? (dark(hex) ? '#ffffff' : (dark(s.ink) ? s.ink : '#141414')) : on.btnt;
			line = 'border-radius:' + s.br + 'px;';
			fill = ' bgcolor="' + bg + '"';
			look = 'background:' + bg + ';';
			if (kind === 'outline') {
				ink = hex !== '' ? hex : on.ink;
				fill = '';
				look = 'border:2px solid ' + ink + ';';
				y -= 2;
			}
			return TABLE + (o.wide ? ' width="100%"' : '') + '><tr><td align="center"' + fill + ' style="' + line + look + 'mso-padding-alt:' + y + 'px ' + x + 'px"><a class="t" href="' + url + '" target="_blank" style="display:block;padding:' + y + 'px ' + x + 'px;' + this.tcss(px, ink, true) + 'line-height:' + (px + 6) + 'px;text-decoration:none;' + line + '">' + t + '</a></td></tr></table>';
		},

		pile: function (list) {
			var out = '', n = list.length;
			list.forEach(function (x, i) {
				var gap = i === n - 1 ? 0 : x[1];
				out += '<tr><td' + (x[3] !== '' ? ' class="' + x[3] + '"' : '') + ' align="' + x[2] + '"' + (x[4] || '') + (gap ? ' style="padding-bottom:' + gap + 'px"' : '') + '>' + x[0] + '</td></tr>\n';
			});
			return out !== '' ? TABLE + ' width="100%" style="width:100%">' + out + '</table>' : '';
		},

		beside: function (cells, ws, gap, va, stack, flip, mark) {
			var out = '', all = gap * (ws.length - 1), dir = this.s.rtl ? 'rtl' : 'ltr', list = cells.map(function (c, i) { return i; });
			ws.forEach(function (n) {
				all += n;
			});
			function part(n) {
				n = idiv(n * 10000 + idiv(all, 2), all);
				return idiv(n, 100) + '.' + (n % 100 < 10 ? '0' : '') + (n % 100) + '%';
			}
			va = va || 'top';
			if (flip) {
				list.reverse();
			}
			list.forEach(function (i, k) {
				if (k && gap) {
					out += '<td' + (stack ? ' class="g"' : '') + ' width="' + gap + '" style="width:' + part(gap) + ';font-size:0;line-height:0">&nbsp;</td>' + '\n';
				}
				out += '<td' + (stack ? ' class="c"' : '') + (flip ? ' dir="' + dir + '"' : '') + (mark ? mark(i) : '') + ' width="' + ws[i] + '" valign="' + va + '" style="width:' + part(ws[i]) + ';vertical-align:' + va + '">' + cells[i] + '</td>\n';
			});
			return TABLE + ' width="100%" dir="' + (flip ? (this.s.rtl ? 'ltr' : 'rtl') : dir) + '" style="width:100%;table-layout:fixed"><tr>' + '\n' + out + '</tr></table>';
		},

		/* -------------------------------------------------------- the rows */

		/** When the first or last row of a sheet has nothing to show, the row now at that end takes its corners. */
		rows: function () {
			var me = this, list = this.d.rows.slice(), probe, show;
			if (this.edit) {
				return list;
			}
			probe = new Draw(this.d, this.l, { base: this.base, get: this.got }, null);
			show = list.map(function (r) {
				return probe.row(r) !== '';
			});
			this.d.rows.forEach(function (r, i) {
				var step = r.r === 'top' ? 1 : -1, k = i + step, x, y = {};
				if (show[i] || (r.r !== 'top' && r.r !== 'bottom')) {
					return;
				}
				while (list[k] && !show[k]) {
					k += step;
				}
				x = list[k];
				if (x && !x.full && color(x.bg, me.s) !== '') {
					Object.keys(x).forEach(function (key) {
						y[key] = x[key];
					});
					y.r = x.r === '' || x.r === r.r ? r.r : 'all';
					list[k] = y;
				}
			});
			return list;
		},

		row: function (r) {
			var s = this.s, me = this, bg = color(r.bg, s), g = bg !== '' ? bg : s.bg, bg2 = bg !== '' ? color(r.bg2, s) : '', c, on, ws, cells = [], full = false, cls, paint = '', photo, fill, round = '', n, inner, w, ed = this.edit;
			c = { g: g, to: bg2 !== '' ? bg2 : g, flush: r.px === 0 && r.cols.length === 1, open: r.full || bg === '' ? 1 : 0 };
			on = onGround(bg2 !== '' ? mix(g, bg2, 50) : g, s);
			if (bg2 !== '') {
				['accent', 'tint', 'soft', 'paper'].some(function (k) {
					if (g === s[k] || bg2 === s[k]) {
						on = onGround(s[k], s);
						return true;
					}
					return false;
				});
			}
			ws = widths(r);
			this.grow = r.stack && ws.length > 1 ? ' class="m"' : '';
			r.cells.forEach(function (blocks, i) {
				cells[i] = me.cell(blocks, ws[i], r, on, c);
				full = full || cells[i] !== '';
			});
			this.grow = '';
			if (!full && !ed) {
				return '';
			}
			cls = r.px > 24 ? 'x' : '';
			[['pt', 'u'], ['pb', 'd']].forEach(function (x) {
				if (r[x[0]] > 40) {
					me.tall_[r[x[0]]] = 1;
					cls += (cls !== '' ? ' ' : '') + x[1] + r[x[0]];
				}
			});
			if (bg !== '') {
				paint = 'background-color:' + bg + ';' + (bg2 !== '' ? 'background-image:linear-gradient(' + bg + ',' + bg2 + ');' : '');
			}
			photo = r.img ? this.pic('photo|' + r.img + '|640x0') : null;
			if (photo) {
				paint += 'background-image:url(' + esc(photo[0]) + ');background-size:cover;background-position:center;';
			}
			fill = bg !== '' ? ' bgcolor="' + bg + '"' : '';
			if (r.r !== '') {
				n = s.r;
				round = 'border-radius:' + (r.r === 'all' ? n + 'px' : (r.r === 'top' ? n + 'px ' + n + 'px 0 0' : '0 0 ' + n + 'px ' + n + 'px')) + ';';
			}
			if (cells.length === 1) {
				inner = ed ? '<div data-ye-cell="0">' + cells[0] + '</div>' : cells[0];
			} else {
				inner = this.beside(cells, ws, r.gap, r.va, r.stack, r.stack && r.flip, ed ? function (i) { return ' data-ye-cell="' + i + '"'; } : null);
			}
			w = r.full;
			return TABLE + ' width="100%"' + (r.hm ? ' class="hm"' : '') + (ed ? ' data-ye-row="' + esc(r.id) + '"' : '') + (w ? fill : '') + ' style="width:100%;' + (w ? paint : '') + '"><tr><td align="center">'
				+ '<!--[if mso]><table role="presentation" width="640" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td' + fill + '><![endif]-->' + '\n'
				+ TABLE + ' width="100%"' + (w ? '' : fill) + ' style="width:100%;max-width:640px;margin:0 auto;' + (w ? '' : paint + round) + '"><tr><td' + (cls !== '' ? ' class="' + cls + '"' : '') + ' style="padding:' + r.pt + 'px ' + r.px + 'px ' + r.pb + 'px">' + '\n'
				+ inner + '\n</td></tr></table>\n<!--[if mso]></td></tr></table><![endif]--></td></tr></table>\n';
		},

		cell: function (blocks, w, r, on, c) {
			var me = this, list = [], n = blocks.length, ed = this.edit;
			blocks.forEach(function (b, i) {
				var html;
				c.first = i === 0;
				c.last = i === n - 1;
				c.row = r;
				c.a = me.side(b.align ? b.align : r.align);
				html = me['b_' + b.t](b, w, on, c);
				if (html === '' && ed) {
					html = me.ghost(b, w, on);
				}
				if (html !== '') {
					list.push([html, b.mb || 0, c.a, b.hm ? 'hm' : '', ed ? ' data-ye-b="' + esc(b.id) + '"' : '']);
				}
			});
			if (!list.length && ed) {
				return '<div data-ye-empty="1" style="' + this.tcss(14, on.ink2) + 'border:1.5px dashed ' + mix(on.ink2, on.bg, 45) + ';border-radius:14px;padding:22px 10px;text-align:center">' + esc(ed.drop) + '</div>';
			}
			return this.pile(list);
		},

		/** In the editor: what stands in the place of a block that has nothing to show yet. */
		ghost: function (b, w, on) {
			var ed = this.edit, wait = ed.wait && ed.wait(b), say = wait ? ed.loading : ((ed.empty && ed.empty[b.t]) || ed.nothing);
			return '<div data-ye-ghost="' + (wait ? 'wait' : 'none') + '" style="' + this.tcss(14, on.ink2) + 'background:' + mix(on.ink, on.bg, 5) + ';border-radius:14px;padding:' + (wait ? '70px' : '24px') + ' 16px;text-align:center">' + esc(say) + '</div>';
		},

		foot: function () {
			var s = this.s, on = onGround(s.bg, s), ink = on.ink2, list = [], note, link;
			if (this.d.foot.social && this.base.social.length) {
				list.push([this.marks(22, ink), 26, 'center', '']);
			}
			note = this.tr(this.d.foot.note);
			if (note !== '') {
				list.push(['<div class="t" style="' + this.tcss(14, ink) + '">' + this.words(note, on) + '</div>', 18, 'center', '']);
			}
			if (this.t.why !== '') {
				list.push(['<div class="t" style="' + this.tcss(13, ink) + '">' + esc(this.t.why) + '</div>', 12, 'center', '']);
			}
			list.push(['<div class="t" style="' + this.tcss(13, ink) + '"><strong style="font-weight:' + s.tb + ';color:' + on.ink + '">' + esc(this.t.site) + '</strong>' + (this.t.addr !== '' ? '<br>' + esc(this.t.addr).split('\n').join('<br>') : '') + '</div>', 16, 'center', '']);
			link = function (url, text) {
				return '<a href="' + url + '" target="_blank" style="color:' + on.ink + ';text-decoration:underline">' + esc(text) + '</a>';
			};
			list.push(['<div class="t" style="' + this.tcss(13, ink) + '">' + link('%%YFV%%', this.t.view) + '<span>&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>' + link('%%YFU%%', this.t.unsub) + '</div>', 0, 'center', '']);
			return TABLE + ' width="100%"' + (this.edit ? ' data-ye-foot="1"' : '') + ' style="width:100%"><tr><td align="center">' + TABLE + ' width="100%" style="width:100%;max-width:560px;margin:0 auto"><tr><td class="x" style="padding:44px 30px 52px">' + '\n' + this.pile(list) + '</td></tr></table></td></tr></table>\n';
		},

		/* ------------------------------------------------------ the blocks */

		/** In the editor, a text can be typed where it stands. */
		live: function (key) {
			return this.edit ? ' data-ye-text="' + key + '"' : '';
		},

		b_logo: function (b, w, on) {
			var p = this.base.logo ? this.pic('logo|' + this.base.logo + '|' + Math.min(b.w, w)) : null, px;
			if (p) {
				return '<a href="' + esc(this.t.home) + '" target="_blank" style="text-decoration:none"><img src="' + esc(p[0]) + '" width="' + p[1] + '" alt="' + esc(this.t.site) + '" style="display:inline-block;width:' + p[1] + 'px;max-width:100%;height:auto;border:0;' + this.tcss(20, on.ink, true) + '"></a>';
			}
			px = this.px(Math.max(20, idiv(b.w * 24, 100)));
			return '<a class="h" href="' + esc(this.t.home) + '" target="_blank" style="' + this.hcss(px, on.ink) + 'text-decoration:none">' + esc(this.t.site) + '</a>';
		},

		b_heading: function (b, w, on) {
			var t = this.tr(b.text), px, tag;
			if (t === '' && this.edit) {
				t = '<span data-ye-ph="1">' + esc(this.edit.heading) + '</span>';
			}
			if (t === '') {
				return '';
			}
			px = this.px(b.size);
			tag = this.first ? 'h1' : 'h2';
			this.first = false;
			return '<' + tag + ' class="h f' + px + '"' + this.live('text') + this.way(this.tr(b.text)) + ' style="margin:0;padding:0 0 ' + (this.s.rtl ? '.18' : '.08') + 'em;' + this.hcss(px, color(b.color, this.s, on.ink)) + (b.up ? 'text-transform:uppercase;' : '') + '">' + this.words(t, on, true) + '</' + tag + '>';
		},

		b_text: function (b, w, on) {
			var t = this.tr(b.text);
			if (t === '' && this.edit) {
				t = '<span data-ye-ph="1">' + esc(this.edit.text) + '</span>';
			}
			return t !== '' ? '<div class="t"' + this.live('text') + this.way(this.tr(b.text)) + ' style="' + this.tcss(b.size, color(b.color, this.s, on.ink2)) + '">' + this.words(t, on) + '</div>' : '';
		},

		b_button: function (b, w, on) {
			var t = this.tr(b.text);
			if (t === '' && this.edit) {
				t = this.edit.button;
			}
			return t !== '' ? this.button(t, b.url, on, b.kind, b.size, { color: color(b.color, this.s), arrow: b.arrow, wide: b.wide }) : '';
		},

		tall: function (w, r) {
			var p;
			if (r === '') {
				return 0;
			}
			p = r.split(':').map(Number);
			return idiv(w * p[1] * 2 + p[0], p[0] * 2);
		},

		corners: function (c, own) {
			var n = this.s.r, r = c.row, top, end;
			if (own) {
				return n + 'px';
			}
			if (!c.flush || r.full || !n) {
				return '';
			}
			top = c.first && r.pt === 0 && (r.r === 'top' || r.r === 'all') ? n + 'px' : '0';
			end = c.last && r.pb === 0 && (r.r === 'bottom' || r.r === 'all') ? n + 'px' : '0';
			return top === '0' && end === '0' ? '' : top + ' ' + top + ' ' + end + ' ' + end;
		},

		b_scene: function (b, w, on, c) {
			var s = this.s, id = b.flower, all, c1, c2, pet, mid, dw, p, it, r, img, fall, me = this;
			if (!id) {
				all = this.need('l|flowers|0|8');
				if (!all || !all.length) {
					return '';
				}
				id = all[this.auto % all.length];
				++this.auto;
			}
			c1 = color(b.c1, s, s.tint);
			c2 = color(b.c2, s);
			pet = c2 !== '' ? [mix(c2, '#ffffff', 12), mix(c2, '#ffffff', 52), c2] : s.petal;
			mid = c.g === c.to ? c.g : mix(c.g, c.to, 50);
			dw = this.grow !== '' ? Math.max(w, 330) : w;
			p = this.pic('scene|' + id + '|' + b.shape + '|' + dw + 'x' + this.tall(dw, b.ratio) + '|' + b.zoom + '|' + b.side + '|' + (c.first ? c.g : mid) + '|' + (c.last ? c.to : mid) + '|' + c1 + '|' + pet.join(',') + '|' + (s.rtl ? 1 : 0) + '|' + c.open);
			it = this.need('p|' + id);
			if (!p) {
				return '';
			}
			p = [p[0], w];
			it = it && it.ok ? it : null;
			r = this.corners(c, b.r);
			img = this.img(p, it ? it.n[this.l] : '', r, b.url !== '' ? b.url : (it ? it.u[this.l] : ''));
			if (!this.d.motion) {
				return img;
			}
			fall = '';
			[3, 7, 1, 10, 5, 8].forEach(function (pose, i) {
				var key = 'leaf|' + pose + '|' + pet[(i + 1) % 3];
				if (me.leafs[key] === undefined) {
					me.leafs[key] = Object.keys(me.leafs).length;
				}
				fall += '<i class="l' + me.leafs[key] + '"></i>';
			});
			return '<div class="sc"' + (r !== '' ? ' style="border-radius:' + r + '"' : '') + '>' + img + '<div class="fx" aria-hidden="true" style="display:none;max-height:0;overflow:hidden;mso-hide:all">' + fall + '</div></div>';
		},

		b_image: function (b, w, on, c) {
			var pw, dw, more, p, r;
			if (!b.img) {
				return '';
			}
			pw = idiv(w * b.w + 50, 100);
			more = this.grow !== '' && b.w === 100;
			dw = more ? Math.max(pw, 330) : pw;
			p = this.pic('photo|' + b.img + '|' + dw + 'x' + this.tall(dw, b.ratio));
			if (!p) {
				return '';
			}
			p = [p[0], more ? Math.min(pw, p[1]) : p[1]];
			r = b.r === 'round' ? '999px' : (b.r === 'look' && !c.flush ? this.s.r + 'px' : this.corners(c, false));
			return this.img(p, this.tr(b.alt), r, b.url);
		},

		b_petals: function (b, w, on, c) {
			var p = this.pic('petals|' + w + 'x' + b.h + '|' + b.n + '|' + c.g + '|' + this.s.petal.join(','));
			return p ? this.img(p, '') : '';
		},

		b_products: function (b, w, on, c) {
			var s = this.s, me = this, l = this.l, all = [], ids, btn, list = [], tile, cost, name, px, pw, per, gap, tw, i, k, cells, x, card;
			ids = b.src === 'pick' ? b.ids : this.need('l|' + b.src + '|' + (b.src === 'cat' ? b.cat : 0) + '|' + b.n);
			(ids || []).forEach(function (id) {
				var p = me.need('p|' + id);
				if (p && p.ok) {
					all.push([id, p]);
				}
			});
			if (!all.length) {
				return '';
			}
			btn = this.tr(b.button);
			tile = function (n, w1, h1, r) {
				var id = all[n][0], p = all[n][1], light, deep, pic;
				light = [s.soft, mix(s.petal[1], '#ffffff', 34), mix(s.petal[2], '#ffffff', 16)][n % 3];
				deep = [s.tint, mix(s.petal[1], '#ffffff', 82), mix(s.petal[2], '#ffffff', 44)][n % 3];
				pic = me.pic(b.pic === 'stage' ? 'stage|' + id + '|' + w1 + 'x' + h1 + '|' + light + '|' + deep : 'photo|' + p.att + '|' + w1 + 'x' + h1);
				return pic ? me.img(pic, p.n[l], r + 'px', p.u[l]) : '';
			};
			cost = function (p, size, cls) {
				var was;
				if (!b.price || p.now[l] === '') {
					return '';
				}
				was = p.was[l];
				return '<div class="t' + (cls || '') + '" style="' + me.tcss(size, was !== '' ? on.acct : on.ink2, was !== '') + '">' + esc(p.now[l]) + (was !== '' ? ' <s style="font-weight:' + s.tw + ';color:' + on.ink2 + '">' + esc(was) + '</s>' : '') + '</div>';
			};
			name = function (p, css, cls) {
				return '<a class="' + cls + '" href="' + esc(p.u[l]) + '" target="_blank" style="' + css + 'text-decoration:none">' + esc(p.n[l]) + '</a>';
			};
			if (b.look === 'one') {
				all.forEach(function (y, n) {
					var one;
					px = me.px(46);
					one = [[tile(n, w, me.tall(w, '4:3'), s.r), 24, c.a, ''], [name(y[1], me.hcss(px, on.ink), 'h f' + px), 10, c.a, '']];
					[cost(y[1], 18), btn !== '' ? me.button(btn, y[1].u[l], on) : ''].forEach(function (h) {
						if (h !== '') {
							one.push([h, 22, c.a, '']);
						}
					});
					list.push([me.pile(one), 48, c.a, '']);
				});
				return this.pile(list);
			}
			if (b.look === 'rows') {
				pw = idiv(w * 46, 100);
				px = this.px(34);
				all.forEach(function (y, n) {
					var side = me.side('start'), text = [[name(y[1], me.hcss(px, on.ink), 'h f' + px), 8, side, '']], pic, rest;
					[cost(y[1], 16), btn !== '' ? me.button(btn, y[1].u[l], on, 'link', 's', { arrow: true }) : ''].forEach(function (h) {
						if (h !== '') {
							text.push([h, 14, side, '']);
						}
					});
					pic = tile(n, pw, me.tall(pw, '1:1'), idiv(s.r * 8, 10));
					text = me.pile(text);
					rest = w - pw - 28;
					list.push([n % 2 ? me.beside([text, pic], [rest, pw], 28, 'middle') : me.beside([pic, text], [pw, rest], 28, 'middle'), 24, c.a, '']);
				});
				return this.pile(list);
			}
			per = b.look === 'trio' ? 3 : 2;
			gap = per === 3 ? 16 : 20;
			tw = idiv(w - gap * (per - 1), per);
			for (i = 0; i < all.length; i += per) {
				cells = [];
				for (k = i; k < i + per; k++) {
					if (!all[k]) {
						cells.push('&nbsp;');
						continue;
					}
					x = all[k][1];
					card = [[tile(k, tw, this.tall(tw, '4:5'), idiv(s.r * 8, 10)), 14, c.a, ''], [name(x, this.tcss(per === 3 ? 15 : 17, on.ink, true), 't z'), 2, c.a, '']];
					[cost(x, per === 3 ? 14 : 16, ' z'), btn !== '' ? this.button(btn, x.u[l], on, 'link', 's') : ''].forEach(function (h) {
						if (h !== '') {
							card.push([h, 10, c.a, '']);
						}
					});
					cells.push(this.pile(card));
				}
				list.push([this.beside(cells, cells.map(function () { return tw; }), gap), 30, c.a, '']);
			}
			return this.pile(list);
		},

		b_coupon: function (b, w, on, c) {
			var x = b.code !== '' ? this.need('c|' + b.code) : null, s = this.s, l = this.l, bg, inn, text, lab, btn, top = [], end, px, bite, tear, fine;
			if (!x || !x.ok) {
				return '';
			}
			bg = color(b.bg, s, s.soft);
			inn = onGround(bg, s);
			text = this.tr(b.text);
			lab = this.tr(b.label);
			btn = this.tr(b.button);
			if (lab !== '') {
				top.push(['<div class="t" style="' + this.tcss(16, inn.ink, true) + '">' + esc(lab) + '</div>', 6, 'center', '']);
			}
			if (x.off[l] !== '') {
				px = this.px(count(x.off[l]) > 9 ? 64 : 120);
				top.push(['<div class="h f' + px + '" dir="auto" style="' + this.hcss(px, inn.big) + '">' + esc(x.off[l]) + '</div>', 12, 'center', '']);
			}
			if (text !== '') {
				top.push(['<div class="t"' + this.live('text') + ' style="' + this.tcss(16, inn.ink2) + '">' + this.words(text, inn) + '</div>', 0, 'center', '']);
			}
			bite = function (side) {
				return '<td width="16" style="width:16px"><div style="width:16px;height:32px;font-size:0;line-height:0;background:' + c.g + ';border-radius:' + (side === 'left' ? '0 16px 16px 0' : '16px 0 0 16px') + '">&nbsp;</div></td>';
			};
			tear = TABLE + ' width="100%" dir="ltr" style="width:100%"><tr>' + bite('left') + '<td style="padding:0 12px"><div style="border-top:3px dotted ' + inn.line + ';font-size:0;line-height:0;height:0">&nbsp;</div></td>' + bite('right') + '</tr></table>';
			end = [[TABLE + '><tr><td align="center" bgcolor="' + s.paper + '" style="border-radius:' + Math.min(20, s.r) + 'px;background:' + s.paper + ';padding:14px 26px"><div class="t" dir="ltr" style="' + this.tcss(22, s.ink, true) + 'letter-spacing:.16em">' + esc(x.code) + '</div></td></tr></table>', 18, 'center', '']];
			if (btn !== '') {
				end.push([this.button(btn, this.base.root + '/?yf_coupon=' + encodeURIComponent(x.code).replace(/[!'()*]/g, function (ch) { return '%' + ch.charCodeAt(0).toString(16).toUpperCase(); }), inn), 14, 'center', '']);
			}
			fine = (x.min[l] + ' ' + (b.until ? x.until[l] : '')).trim();
			if (fine !== '') {
				end.push(['<div class="t" style="' + this.tcss(13, inn.ink2) + '">' + esc(fine) + '</div>', 0, 'center', '']);
			}
			return TABLE + ' width="100%" bgcolor="' + bg + '" style="width:100%;background:' + bg + ';border-radius:' + s.r + 'px">' + (top.length ? '<tr><td style="padding:34px 32px 26px">' + this.pile(top) + '</td></tr><tr><td>' + tear + '</td></tr>' : '') + '<tr><td style="padding:26px 32px 34px">' + this.pile(end) + '</td></tr></table>';
		},

		b_count: function (b, w, on, c) {
			var s = this.s, me = this, cw, p, at, t, cells, q, list = [];
			if (b.until === '') {
				return '';
			}
			cw = Math.min(w, 552);
			p = this.pic('clock|' + b.until + '|' + s.head + '|' + color(b.color, s, on.ink) + '|' + on.acct + '|' + c.g + '|' + (s.rtl ? 1 : 0) + '|' + cw);
			at = this.need('m|' + b.until);
			if (!p || !at || !at.ok) {
				return '';
			}
			t = this.tr(b.text);
			cells = this.t.units.map(function (u) {
				return '<div class="t" align="center" aria-hidden="true" style="' + me.tcss(13, on.ink2) + '">' + esc(u) + '</div>';
			});
			q = idiv(cw, 4);
			if (t !== '') {
				list.push(['<div class="t" style="' + this.tcss(17, on.ink, true) + '">' + esc(t) + '</div>', 14, 'center', '']);
			}
			list.push([this.img(p, at.f[this.l]), 2, 'center', '']);
			list.push([TABLE + ' width="100%" style="width:100%;max-width:' + cw + 'px;margin:0 auto"><tr><td>' + this.beside(cells, [q, q, q, q], 0) + '</td></tr></table>', 0, 'center', '']);
			return this.pile(list);
		},

		b_date: function (b, w, on, c) {
			var x = b.day !== '' ? this.need('d|' + b.day) : null, s = this.s, l = this.l, hex, t, tint, px, tile, text, big, list;
			if (!x || !x.ok) {
				return '';
			}
			hex = color(b.color, s, on.acct);
			t = this.tr(b.text);
			if (b.look === 'side') {
				tint = onGround(s.tint, s);
				px = this.px(76);
				tile = TABLE + ' width="100%" bgcolor="' + s.tint + '" style="width:100%;background:' + s.tint + ';border-radius:' + idiv(s.r * 8, 10) + 'px"><tr><td align="center" style="padding:20px 8px 18px"><div class="h f' + px + '" style="' + this.hcss(px, tint.ink) + '">' + x.d + '</div><div class="t" style="' + this.tcss(15, tint.ink, true) + '">' + esc(x.m[l]) + '</div></td></tr></table>';
				text = '<div class="t" style="' + this.tcss(14, on.ink2) + '">' + esc(x.w[l]) + '</div>' + (t !== '' ? '<div class="t"' + this.live('text') + ' style="' + this.tcss(18, on.ink) + '">' + this.words(t, on) + '</div>' : '');
				return this.beside([tile, this.pile([[text, 0, this.side('start'), '']])], [140, w - 164], 24, 'middle');
			}
			big = this.px(190);
			this.nums[big] = 1;
			px = this.px(44);
			list = [
				['<div class="t" style="' + this.tcss(16, on.ink2) + '">' + esc(x.w[l]) + '</div>', 0, c.a, ''],
				['<div class="h n' + big + '" style="' + this.hcss(big, hex) + '">' + x.d + '</div>', 2, c.a, ''],
				['<div class="h f' + px + '" style="' + this.hcss(px, on.ink) + '">' + esc(x.m[l]) + '</div>', 16, c.a, '']
			];
			if (t !== '') {
				list.push(['<div class="t"' + this.live('text') + ' style="' + this.tcss(17, on.ink2) + '">' + this.words(t, on) + '</div>', 0, c.a, '']);
			}
			return this.pile(list);
		},

		b_card: function (b, w, on, c) {
			var t = this.tr(b.text), s = this.s, bg, inn, sign, face, side, list;
			if (t === '' && this.edit) {
				t = '<span data-ye-ph="1">' + esc(this.edit.text) + '</span>';
			}
			if (t === '') {
				return '';
			}
			bg = color(b.bg, s, '#ffffff');
			inn = onGround(bg, s);
			sign = this.tr(b.sign);
			face = s.rtl ? this.tcss(b.size, inn.ink) : "font-family:'Instrument Serif',Georgia,'Times New Roman',serif;font-style:italic;font-weight:400;font-size:" + b.size + 'px;line-height:' + idiv(b.size * 142 + 50, 100) + 'px;color:' + inn.ink + ';';
			if (!s.rtl) {
				s.faces.push(['iserif-i', '400', 'italic', '']);
			}
			side = this.side('start');
			list = [['<div' + this.live('text') + this.way(this.tr(b.text)) + ' style="' + face + '">' + this.words(t, inn).split('<em style="font-style:italic">').join('<em style="font-style:normal">') + '</div>', 26, side, '']];
			if (sign !== '') {
				list.push(['<div class="t" style="' + this.tcss(15, inn.ink2, true) + '">' + esc(sign) + '</div>', 0, side, '']);
			}
			return TABLE + ' width="100%" bgcolor="' + bg + '" style="width:100%;background:' + bg + ';border-radius:' + Math.min(14, s.r) + 'px;border:1px solid ' + inn.line + ';box-shadow:0 26px 50px -30px ' + mix(s.ink, c.g, 60) + '"><tr><td class="x" style="padding:38px 40px 34px">' + this.pile(list) + '</td></tr></table>';
		},

		b_review: function (b, w, on, c) {
			var x = this.need('r|' + b.rv), l, t, px, who;
			if (!x || !x.ok) {
				return '';
			}
			l = x.t[this.l] !== undefined ? this.l : Object.keys(x.t)[0];
			t = x.t[l];
			px = this.px(b.size + 8);
			who = '<strong style="font-weight:' + this.s.tb + ';color:' + on.ink + '">' + esc(x.by[l]) + '</strong>' + (x.city[l] !== '' ? ' &middot; ' + esc(x.city[l]) : '');
			return this.pile([
				['<div class="t" style="' + this.tcss(20, on.acct) + 'letter-spacing:.14em">' + repeat('&#9733;', x.stars[l]) + '</div>', 12, c.a, ''],
				['<div class="h f' + px + '"' + this.way(t) + ' style="' + this.hcss(px, on.ink) + 'line-height:' + idiv(px * (this.s.rtl ? 150 : 122) + 50, 100) + 'px">' + esc(t) + '</div>', 18, c.a, ''],
				['<div class="t" style="' + this.tcss(15, on.ink2) + '">' + who + '</div>', 0, c.a, '']
			]);
		},

		b_app: function (b, w, on, c) {
			var links = this.base.app.links, s = this.s, me = this, out = '', bg, ink, list = [], qr;
			if (!links.length) {
				return '';
			}
			bg = dark(c.g) ? '#ffffff' : s.ink;
			ink = dark(bg) ? '#ffffff' : '#141414';
			links.forEach(function (x) {
				var logo = me.pic('icon|store-' + x[0] + '|' + (x[0] === 'android' ? 'own' : ink)),
					pad = logo ? 0 : 24,
					at = s.rtl ? '16px 18px 16px 12px' : '16px 12px 16px 18px',
					to = s.rtl ? '12px ' + pad + 'px 13px 24px' : '12px 24px 13px ' + pad + 'px',
					href = ' href="' + esc(x[2]) + '" target="_blank"';
				out += '<div style="display:inline-block;margin:0 5px 10px;vertical-align:top">' + TABLE + ' bgcolor="' + bg + '" style="background:' + bg + ';border-radius:' + Math.min(20, s.br) + 'px"><tr>' +
					(logo ? '<td style="mso-padding-alt:' + at + '"><a' + href + ' aria-hidden="true" tabindex="-1" style="display:block;padding:' + at + '"><img src="' + esc(logo[0]) + '" width="26" height="26" alt="" style="display:block;border:0"></a></td>' : '') +
					'<td align="' + me.side('start') + '" style="mso-padding-alt:' + to + '"><a class="t"' + href + ' style="display:block;padding:' + to + ';text-decoration:none;text-align:' + me.side('start') + ';' + me.tcss(12, ink) + 'line-height:16px">' + esc(me.t.app[x[0]]) + '<br><span style="font-size:19px;line-height:24px;font-weight:' + s.tb + '">' + esc(x[1]) + '</span></a></td></tr></table></div>\n';
			});
			list.push(['<div class="t">' + out + '</div>', 18, c.a, '']);
			qr = b.qr ? this.pic('qr|132|' + s.ink + '|#ffffff') : null;
			if (qr) {
				list.push([TABLE + '><tr><td align="center" bgcolor="#ffffff" style="background:#ffffff;border-radius:' + Math.min(24, s.r) + 'px;padding:14px">' + this.img(qr, this.t.scan, '', this.base.app.url[this.l]) + '</td></tr></table>', 12, c.a, 'hm']);
				list.push(['<div class="t" style="' + this.tcss(13, on.ink2) + '">' + esc(this.t.scan) + '</div>', 0, c.a, 'hm']);
			}
			return this.pile(list);
		},

		b_links: function (b, w, on) {
			var out = '', i, t;
			for (i = 1; i < 5; i++) {
				t = this.tr(b['t' + i]);
				if (t !== '') {
					out += '<a class="t" href="' + esc(b['u' + i] !== '' ? b['u' + i] : this.t.shop) + '" target="_blank" style="display:inline-block;padding:4px 12px;' + this.tcss(b.size, on.ink, true) + 'text-decoration:none">' + esc(t) + '</a>\n';
				}
			}
			return out !== '' ? '<div class="t">' + out + '</div>' : '';
		},

		marks: function (size, hex) {
			var out = '', me = this;
			this.base.social.forEach(function (x) {
				var p = me.pic('icon|' + x[0] + '|' + hex);
				if (p) {
					out += '<a href="' + esc(x[2]) + '" target="_blank" style="display:inline-block;padding:0 ' + idiv(size, 2) + 'px;text-decoration:none"><img src="' + esc(p[0]) + '" width="' + size + '" height="' + size + '" alt="' + esc(x[1]) + '" style="display:inline-block;border:0;vertical-align:middle"></a>' + '\n';
				}
			});
			return out !== '' ? '<div class="t">' + out + '</div>' : '';
		},

		b_social: function (b, w, on) {
			return this.marks(b.size, color(b.color, this.s, on.ink));
		},

		b_line: function (b, w, on) {
			var hex = color(b.color, this.s, b.kind === 'hair' ? on.line : on.ink), dot, gap, h, lw;
			if (b.kind === 'dots') {
				dot = '<td width="8" style="width:8px"><div style="width:8px;height:8px;border-radius:8px;background:' + hex + ';font-size:0;line-height:0">&nbsp;</div></td>';
				gap = '<td width="12" style="width:12px;font-size:0;line-height:0">&nbsp;</td>';
				return TABLE + '><tr>' + dot + gap + dot + gap + dot + '</tr></table>';
			}
			h = b.kind === 'hair' ? 1 : 3;
			lw = b.kind === 'short' ? 56 : w;
			return TABLE + ' width="' + (b.kind === 'short' ? '56' : '100%') + '" style="width:' + (b.kind === 'short' ? '56px' : '100%') + ';max-width:' + lw + 'px"><tr><td height="' + h + '" bgcolor="' + hex + '" style="height:' + h + 'px;background:' + hex + ';font-size:0;line-height:' + h + 'px">&nbsp;</td></tr></table>';
		},

		b_space: function (b) {
			return '<div style="height:' + b.h + 'px;line-height:' + b.h + 'px;font-size:0">&nbsp;</div>';
		},

		b_html: function (b) {
			return b.html;
		}
	};

	/** A person's own words, as the server fills them in. */
	function personal(text, p) {
		var v = { first_name: p.first_name || '', last_name: p.last_name || '', name: ((p.first_name || '') + ' ' + (p.last_name || '')).trim(), email: p.email || '', hello: p.hello || '' };
		return String(text).replace(/( ?)\{(first_name|last_name|name|email|hello)(?:\|([^{}]*))?\}/g, function (m, sp, key, other) {
			var x = v[key];
			if (x === '') {
				return other ? sp + other : '';
			}
			return sp + esc(x);
		});
	}

	return {
		use: function (kit) {
			KIT = kit;
		},
		render: function (design, lang, data, o) {
			var x = new Draw(design, lang, data, o), html = x.html();
			return { html: html, want: Object.keys(x.want) };
		},
		/** One row alone: the editor redraws only what changed. */
		row: function (design, lang, data, o, id) {
			var x = new Draw(design, lang, data, o), out = '';
			design.rows.forEach(function (r) {
				var html = x.row(r);
				if (r.id === id) {
					out = html;
				}
			});
			return { html: out, want: Object.keys(x.want) };
		},
		personal: personal,
		style: style,
		color: color,
		mix: mix,
		dark: dark,
		on: onGround,
		widths: widths,
		way: way,
		face: faceCss,
		esc: esc
	};
}));
