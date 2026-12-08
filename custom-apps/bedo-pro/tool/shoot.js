// Bedo Pro's store screenshots: real screens of the demo web build, captured
// as a 6.9" iPhone (430 x 932 points at 3x = 1290 x 2796), in English and
// Arabic. tool/store_art.py store then puts each under its caption band.
//
//   flutter build web --release --dart-define=BEDO_DEMO=true
//   (cd build/web && python3 -m http.server 8765) &
//   node tool/shoot.js build/shots            # needs Playwright and Chromium
//   python3 tool/store_art.py store build/shots store/art
const { chromium } = require('playwright');
const fs = require('fs');

const OUT = process.argv[2] || 'build/shots';
const BASE = process.argv[3] || 'http://127.0.0.1:8765/';
// [file name, route, scroll offset in points]
const SCREENS = [
  ['home', '/home', 0],
  ['courses', '/courses', 0],
  ['course', '/course/101', 0],
  ['exams', '/exams', 0],
  ['learning', '/learning', 0],
  ['account', '/account', 0],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const lang of ['en', 'ar']) {
    const context = await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, colorScheme: 'light' });
    const page = await context.newPage();
    for (const [name, at, scroll] of SCREENS) {
      await page.goto(BASE + '?' + new URLSearchParams({ lang, theme: 'light', at }).toString());
      // The app is up once the launch screen has given way to the page (the splash stays ~2 s).
      await page.waitForSelector('flutter-view', { state: 'attached', timeout: 60000 });
      await page.waitForTimeout(9000);
      if (scroll) {
        await page.mouse.move(215, 600);
        for (let d = 0; d < scroll * 4.2; d += 120) await page.mouse.wheel(0, 120);
        await page.waitForTimeout(1400);
      }
      await page.screenshot({ path: `${OUT}/${lang}-${name}.png` });
    }
    await context.close();
  }
  await browser.close();
})();
