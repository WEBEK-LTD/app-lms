// Draws the designs of designs.php again with the browser's renderer and
// compares. Run by bin/check-mail-render.sh.
'use strict';
const fs = require('fs');
const mail = require('../../assets/js/mail-render.js');
const x = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let bad = 0, big = 0, flip = 0;
mail.use(x.kit);
x.cases.forEach((c, i) => {
	const get = Array.isArray(c.data.get) ? {} : c.data.get; // PHP writes an empty map as [].
	const mine = mail.render(c.d, c.l, { base: c.data.base, get }).html;
	big = Math.max(big, c.html.length);
	flip += c.d.rows.some(r => r.flip && r.stack && r.cols.length > 1) ? 1 : 0;
	if (mine === c.html) {
		return;
	}
	if (++bad < 4) {
		let k = 0;
		while (k < c.html.length && mine[k] === c.html[k]) {
			k++;
		}
		console.log('design ' + i + ' (' + c.l + ') differs at ' + k + '\n  server:  ' + c.html.slice(Math.max(0, k - 90), k + 110) + '\n  browser: ' + mine.slice(Math.max(0, k - 90), k + 110));
	}
});
console.log(x.cases.length + ' designs (seed ' + x.seed + ', ' + flip + ' with turned columns), ' + bad + ' different; the largest is ' + Math.round(big / 1024) + ' KB');
process.exit(bad ? 1 : 0);
