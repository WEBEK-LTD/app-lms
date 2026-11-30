/* Yalla LMS protected PDF viewer (ES module).
 * Pages are drawn to canvas only (no text layer, nothing to select or copy),
 * the student's watermark is painted into every page, and pages render
 * lazily as they scroll into view. */
const C = window.yallaProtect || {};
const T = C.i18n || {};
const P = C.pdf || {};

const svg = (d, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">${d}</svg>`;
const I = {
  out: '<path d="M305-556q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h141q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H305Zm73 227q-108.16 0-183.08-75Q120-479 120-585t75-181q75-75 181.5-75t181 75Q632-691 632-584.85 632-542 618-502q-14 40-42 75l242 240q9 8.56 9 21.78T818-143q-9 9-22.22 9-13.22 0-21.78-9L533-384q-30 26-69.96 40.5Q423.08-329 378-329Zm-1-60q81.25 0 138.13-57.5Q572-504 572-585t-56.87-138.5Q458.25-781 377-781q-82.08 0-139.54 57.5Q180-666 180-585t57.46 138.5Q294.92-389 377-389Z"/>',
  in: '<path d="M346-556h-52q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h52v-51q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v51h51q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5h-51v52q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-52Zm32 227q-108.16 0-183.08-75Q120-479 120-585t75-181q75-75 181.5-75t181 75Q632-691 632-584.85 632-542 618-502q-14 40-42 75l242 240q9 8.56 9 21.78T818-143q-9 9-22.22 9-13.22 0-21.78-9L533-384q-30 26-69.96 40.5Q423.08-329 378-329Zm-1-60q81.25 0 138.13-57.5Q572-504 572-585t-56.87-138.5Q458.25-781 377-781q-82.08 0-139.54 57.5Q180-666 180-585t57.46 138.5Q294.92-389 377-389Z"/>',
  fs: '<path d="M180-180h103q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H150q-12.75 0-21.37-8.63Q120-137.25 120-150v-133q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v103Zm600 0v-103q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v133q0 12.75-8.62 21.37Q822.75-120 810-120H677q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h103ZM180-780v103q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-133q0-12.75 8.63-21.38Q137.25-840 150-840h133q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H180Zm600 0H677q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h133q12.75 0 21.38 8.62Q840-822.75 840-810v133q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-103Z"/>',
  dl: '<path d="M469-327q-5-2-10-7L308-485q-9-9.27-8.5-21.64.5-12.36 9.11-21.36 9.39-9 21.89-9t21.5 9l98 99v-341q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v341l99-99q8.8-9 20.9-8.5 12.1.5 21.49 9.5 8.61 9 8.61 21.5t-9 21.5L501-334q-5 5-10.13 7-5.14 2-11 2-5.87 0-10.87-2ZM220-160q-24 0-42-18t-18-42v-113q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v113h520v-113q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v113q0 24-18 42t-42 18H220Z"/>'
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function markText() {
  const M = C.mark;
  if (!M) return '';
  const parts = (M.parts || []).slice();
  if (M.time) {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    parts.push(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`);
  }
  return parts.join('  ·  ');
}

/** Paints the diagonal mark and the footer line into a rendered page. */
function paintMark(ctx, w, h, scale) {
  const M = C.mark;
  if (!M || !(C.marks && C.marks.pdf)) return;
  const text = markText();
  const size = Math.round(M.size * scale);
  ctx.save();
  ctx.font = `600 ${size}px "Schibsted Grotesk","IBM Plex Sans Arabic",system-ui,sans-serif`;
  ctx.fillStyle = M.color === 'light' ? '#ffffff' : '#3a3a40';
  ctx.globalAlpha = Math.min(0.5, M.opacity);
  ctx.textBaseline = 'middle';
  ctx.direction = 'ltr';
  const tw = ctx.measureText(text).width + 60 * scale;
  const gy = size * 6;
  ctx.translate(w / 2, h / 2);
  ctx.rotate((-28 * Math.PI) / 180);
  const R = Math.hypot(w, h) / 2 + tw;
  let row = 0;
  for (let y = -R; y < R; y += gy) {
    const shift = (row++ % 2) * (tw / 2);
    for (let x = -R - tw + shift; x < R; x += tw) ctx.fillText(text, x, y);
  }
  ctx.restore();
  if (P.footer) {
    ctx.save();
    ctx.font = `600 ${Math.round(9 * scale)}px "Schibsted Grotesk","IBM Plex Sans Arabic",system-ui,sans-serif`;
    ctx.fillStyle = '#3a3a40';
    ctx.globalAlpha = 0.75;
    ctx.textAlign = 'center';
    ctx.fillText(P.footer, w / 2, h - 12 * scale);
    ctx.restore();
  }
}

async function viewer(box, lib) {
  const url = box.getAttribute('data-yl-pdf');
  const dl = box.getAttribute('data-yl-download');
  const title = box.getAttribute('data-yl-title') || '';
  // Built inside its own wrapper: the watermark layer on the box must not be touched.
  const wrap = document.createElement('div');
  wrap.className = 'yl-pdf-in';
  wrap.innerHTML = `
    <div class="yl-pdf-bar">
      <span class="t">${esc(title)}</span>
      <span class="pg">${esc(T.page || 'Page')} <input type="text" inputmode="numeric" value="1" aria-label="${esc(T.page || 'Page')}"> ${esc(T.of || 'of')} <b data-n>–</b></span>
      <button type="button" data-z="-1" aria-label="${esc(T.zoomOut)}">${svg(I.out)}</button>
      <button type="button" data-z="0" aria-label="${esc(T.fit)}">100%</button>
      <button type="button" data-z="1" aria-label="${esc(T.zoomIn)}">${svg(I.in)}</button>
      <button type="button" data-fs aria-label="${esc(T.fullscreen)}">${svg(I.fs)}</button>
      ${dl ? `<a href="${esc(dl)}" rel="nofollow" aria-label="${esc(T.download)}">${svg(I.dl)}</a>` : ''}
    </div>
    <div class="yl-pdf-pages"><div class="yl-pdf-load">${esc(T.loading || 'Loading…')}</div></div>`;
  const placeholder = box.querySelector(':scope > .yl-pdf-load');
  if (placeholder) placeholder.replaceWith(wrap); else box.prepend(wrap);
  const pagesEl = box.querySelector('.yl-pdf-pages');
  const input = box.querySelector('.pg input');
  const zoomLabel = box.querySelector('[data-z="0"]');
  box.addEventListener('contextmenu', (e) => e.preventDefault());

  let doc;
  try {
    doc = await lib.getDocument({
      url,
      withCredentials: true,
      cMapUrl: P.cmaps,
      cMapPacked: true,
      standardFontDataUrl: P.fonts,
      isEvalSupported: false,
      enableXfa: false,
    }).promise;
  } catch (e) {
    pagesEl.innerHTML = `<div class="yl-pdf-load">${esc(T.pdfError)}</div>`;
    return;
  }
  box.querySelector('[data-n]').textContent = doc.numPages;
  pagesEl.innerHTML = '';

  let zoom = 1; // relative to fit-width
  const first = await doc.getPage(1);
  const base = first.getViewport({ scale: 1 });
  const slots = [];
  const rendered = new Map();

  function fitScale() { return Math.max(0.2, (pagesEl.clientWidth - 36) / base.width); }

  function layout() {
    const s = fitScale() * zoom;
    zoomLabel.textContent = Math.round(zoom * 100) + '%';
    slots.forEach((slot) => {
      const vp = slot.vp1;
      slot.el.style.width = Math.floor(vp.width * s) + 'px';
      slot.el.style.height = Math.floor(vp.height * s) + 'px';
    });
    rendered.forEach((v, k) => { if (v.scale !== s) { v.task && v.task.cancel(); rendered.delete(k); slots[k - 1].el.innerHTML = ''; } });
    queue();
  }

  for (let n = 1; n <= doc.numPages; n++) {
    const el = document.createElement('div');
    el.className = 'yl-pdf-page';
    el.dataset.n = n;
    pagesEl.appendChild(el);
    slots.push({ el, n, vp1: n === 1 ? base : null });
  }
  // Page sizes can differ; fetch them lazily but start with page 1's size.
  slots.forEach((s) => { if (!s.vp1) s.vp1 = base; });

  async function render(n) {
    const s = fitScale() * zoom;
    if (rendered.has(n)) return;
    const entry = { scale: s, task: null };
    rendered.set(n, entry);
    const page = await doc.getPage(n);
    const vp1 = page.getViewport({ scale: 1 });
    const slot = slots[n - 1];
    if (vp1.width !== slot.vp1.width || vp1.height !== slot.vp1.height) {
      slot.vp1 = vp1;
      slot.el.style.width = Math.floor(vp1.width * s) + 'px';
      slot.el.style.height = Math.floor(vp1.height * s) + 'px';
    }
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const vp = page.getViewport({ scale: s * dpr });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext('2d');
    entry.task = page.render({ canvasContext: ctx, viewport: vp });
    try { await entry.task.promise; } catch (e) { return; }
    if (rendered.get(n) !== entry) return;
    // The server already stamped the file when stamping is on.
    if (!box.hasAttribute('data-yl-stamped')) paintMark(ctx, canvas.width, canvas.height, s * dpr);
    slot.el.innerHTML = '';
    slot.el.appendChild(canvas);
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) render(+e.target.dataset.n); });
  }, { root: pagesEl, rootMargin: '600px 0px' });
  slots.forEach((s) => io.observe(s.el));
  function queue() { slots.forEach((s) => { io.unobserve(s.el); io.observe(s.el); }); }

  // Current page indicator.
  pagesEl.addEventListener('scroll', () => {
    const top = pagesEl.scrollTop + pagesEl.clientHeight / 3;
    let cur = 1;
    for (const s of slots) { if (s.el.offsetTop <= top) cur = s.n; else break; }
    if (document.activeElement !== input) input.value = cur;
  }, { passive: true });
  input.addEventListener('change', () => {
    const n = Math.max(1, Math.min(doc.numPages, parseInt(input.value, 10) || 1));
    slots[n - 1].el.scrollIntoView({ block: 'start' });
  });
  box.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => {
    const d = +b.dataset.z;
    zoom = d === 0 ? 1 : Math.max(0.5, Math.min(3, zoom + d * 0.25));
    layout();
  }));
  box.querySelector('[data-fs]').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else (box.requestFullscreen || box.webkitRequestFullscreen).call(box);
  });
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(layout, 120); }).observe(pagesEl);
  layout();
}

(async () => {
  const boxes = document.querySelectorAll('.yl-pdf[data-yl-pdf]');
  if (!boxes.length) return;
  const lib = await import(P.lib);
  lib.GlobalWorkerOptions.workerSrc = P.worker;
  boxes.forEach((b) => viewer(b, lib));
})();
