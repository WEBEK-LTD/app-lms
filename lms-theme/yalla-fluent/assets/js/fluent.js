/* The Fluent look: reveals, the changing word, counters, the level path, the
 * placement test, sliders, quotes and the word of the day. No dependencies.
 * Everything reads without it, and nothing moves for visitors who asked their
 * device for less motion. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rtl = root.dir === 'rtl';
  function all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function seen(els, fn, opts) {
    if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, opts || { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Header */
  var hdr = doc.querySelector('[data-fl-header]');
  function stuck() { if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 46); }
  addEventListener('scroll', stuck, { passive: true });
  stuck();

  seen(all('.fl-rv,.fl-stage,[data-fl-in]'), function (el) { el.classList.add('in'); });

  /* The changing word */
  all('[data-fl-rot]').forEach(function (box) {
    var w = box.children, i = 0;
    if (calm || w.length < 2) return;
    setInterval(function () {
      if (doc.hidden) return;
      var a = w[i];
      i = (i + 1) % w.length;
      var b = w[i];
      a.classList.remove('on');
      a.classList.add('out');
      b.classList.add('on');
      setTimeout(function () {
        a.style.transition = 'none';
        a.classList.remove('out');
        void a.offsetWidth;
        a.style.transition = '';
      }, 850);
    }, 2300);
  });

  /* Counters: the number in the text, with what stands around it */
  if (!calm) {
    seen(all('[data-fl-count]'), function (el) {
      var text = el.textContent, m = /[\d.,]+/.exec(text);
      if (!m || /\d\.\d/.test(m[0])) return;
      var to = parseInt(m[0].replace(/\D/g, ''), 10), t0 = performance.now();
      if (!to) return;
      (function step(t) {
        var p = Math.min(1, Math.max(0, (t - t0) / 1500));
        el.textContent = p < 1 ? text.replace(m[0], Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US')) : text;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.6 });
  }

  /* The level path fills as it comes up the screen; the photo drifts a little */
  var path = doc.querySelector('[data-fl-path]');
  var art = doc.querySelector('[data-fl-art] .fl-bubble img');
  var tick = false;
  function move() {
    tick = false;
    if (path) {
      var r = path.getBoundingClientRect();
      path.style.setProperty('--p', calm ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (innerHeight * 0.6))).toFixed(3));
    }
    if (art && !calm && scrollY < 900) art.style.transform = 'translateY(' + (-Math.min(10, scrollY * 0.014)).toFixed(2) + '%)';
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(move); } }, { passive: true });
  move();

  /* Placement test */
  all('[data-fl-quiz]').forEach(function (box) {
    var d;
    try { d = JSON.parse(box.querySelector('script').textContent); } catch (e) { return; }
    var at = function (n) { return box.querySelector('[data-' + n + ']'); };
    var qa = box.querySelector('.fl-quiz-qa'), i, right, by, busy;
    function draw() {
      var c = d.items[i], q = at('q'), o = at('o');
      busy = false;
      at('n').textContent = d.text.of.replace('%1$s', i + 1).replace('%2$s', d.items.length);
      at('lv').textContent = c.level || '';
      at('p').style.width = ((i + 1) * 100 / d.items.length) + '%';
      q.textContent = '';
      c.q.split('___').forEach(function (part, k) {
        if (k) q.appendChild(doc.createElement('u'));
        q.appendChild(doc.createTextNode(part));
      });
      o.textContent = '';
      c.o.forEach(function (text, k) {
        var b = doc.createElement('button'), n = doc.createElement('kbd');
        b.type = 'button';
        n.textContent = k + 1;
        b.appendChild(n);
        b.appendChild(doc.createTextNode(text));
        b.addEventListener('click', function () { pick(k); });
        o.appendChild(b);
      });
    }
    function pick(k) {
      if (busy) return;
      busy = true;
      var c = d.items[i], o = at('o').children, ok = k === c.a, refocus = at('o').contains(doc.activeElement);
      o[k].classList.add(ok ? 'ok' : 'no');
      o[c.a].classList.add('ok');
      all('u', at('q')).forEach(function (u) { u.textContent = c.o[c.a]; });
      if (ok) right++;
      if (c.level) {
        by[c.level] = by[c.level] || [0, 0];
        by[c.level][ok ? 0 : 1]++;
      }
      setTimeout(function () {
        var last = i + 1 >= d.items.length, next = d.items[i + 1];
        // The full test stops at the first level whose questions were all missed.
        if (last || (c.level && next.level !== c.level && !by[c.level][0])) { end(); return; }
        i++;
        draw();
        if (refocus) at('o').children[0].focus({ preventScroll: true });
      }, calm ? 700 : 1000);
    }
    function end() {
      var level;
      if (d.full) {
        // The last level with at least half of its questions right, each one before it passed too.
        var names = Object.keys(by);
        level = d.text.none;
        for (var k = 0; k < names.length; k++) {
          if (by[names[k]][0] * 2 < by[names[k]][0] + by[names[k]][1]) break;
          level = names[k];
        }
      } else {
        level = ['A2', 'B1', 'B1', 'B2'][Math.round(right * 3 / d.items.length)];
      }
      at('level').textContent = level;
      qa.hidden = true;
      at('r').hidden = false;
      at('r').focus({ preventScroll: true });
    }
    function start() {
      i = right = 0;
      by = {};
      qa.hidden = false;
      at('r').hidden = true;
      draw();
    }
    at('again').addEventListener('click', start);
    start();
    doc.addEventListener('keydown', function (e) {
      var n = +e.key;
      if (!(n >= 1 && n <= 9) || e.ctrlKey || e.metaKey || e.altKey || qa.hidden || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
      var r = box.getBoundingClientRect(), b = at('o').children[n - 1];
      if (b && r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.2) pick(n - 1);
    });
  });

  /* Sliders: native scrolling, with arrows, arrow keys and dragging by mouse */
  all('[data-fl-slider]').forEach(function (el) {
    var nav = doc.querySelector('[data-fl-arrows="' + el.id + '"]'), btn = nav ? nav.children : [];
    function step(dir) {
      var c = all(':scope>:not([hidden])', el)[0];
      if (c) el.scrollBy({ left: dir * (rtl ? -1 : 1) * (c.getBoundingClientRect().width + 24), behavior: calm ? 'auto' : 'smooth' });
    }
    function sync() {
      if (!btn.length) return;
      var x = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth;
      btn[0].disabled = x < 4;
      btn[1].disabled = x > max - 4;
    }
    if (btn.length) {
      btn[0].addEventListener('click', function () { step(-1); });
      btn[1].addEventListener('click', function () { step(1); });
    }
    el.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
    el.addEventListener('keydown', function (e) {
      if (e.target !== el || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      step((e.key === 'ArrowRight') !== rtl ? 1 : -1);
    });
    var down = false, moved = false, x0 = 0, s0 = 0;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button) return;
      down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft;
    });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add('is-drag'); }
      if (moved) el.scrollLeft = s0 - dx;
    });
    addEventListener('pointerup', function () { down = false; el.classList.remove('is-drag'); });
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    el.flSync = sync;
  });
  all('[data-fl-filter]').forEach(function (box) {
    var el = doc.getElementById(box.getAttribute('data-fl-filter'));
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !el) return;
      all('button', box).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var cat = b.getAttribute('data-cat');
      all('.fl-ticket', el).forEach(function (t) { t.hidden = !!cat && (' ' + t.getAttribute('data-cats') + ' ').indexOf(' ' + cat + ' ') < 0; });
      el.scrollLeft = 0;
      if (el.flSync) el.flSync();
    });
  });

  /* The week's steps, as they pass the middle of the screen */
  all('[data-fl-steps]').forEach(function (box) {
    var li = all('li', box);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) li.forEach(function (x) { x.classList.toggle('on', x === e.target); }); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    li.forEach(function (x) { io.observe(x); });
  });

  /* Quotes */
  all('[data-fl-quotes]').forEach(function (box) {
    var q = all('.fl-sb', box), pips = all('.fl-pips i', box), at = 0, timer, held = calm;
    function show(n) {
      q.forEach(function (x, k) { x.classList.toggle('off', k === at && n !== at); x.classList.remove('on'); });
      at = (n + q.length) % q.length;
      q[at].classList.remove('off');
      q[at].classList.add('on');
      pips.forEach(function (p, k) { p.classList.toggle('on', k === at); });
      clearTimeout(timer);
      if (!held && q.length > 1) timer = setTimeout(function () { show(at + 1); }, 7000);
    }
    function hold() { held = true; clearTimeout(timer); box.classList.add('is-held'); }
    var p = box.querySelector('[data-prev]'), n = box.querySelector('[data-next]');
    if (p) p.addEventListener('click', function () { hold(); show(at - 1); });
    if (n) n.addEventListener('click', function () { hold(); show(at + 1); });
    box.addEventListener('mouseenter', hold);
    box.addEventListener('focusin', hold);
    if (calm) { box.classList.add('is-held'); if (pips[0]) pips[0].classList.add('on'); }
    seen([box], function () { if (!held) show(at); });
  });

  /* The word of the day, aloud: the school's own recording, or the device's voice */
  all('[data-fl-say]').forEach(function (b) {
    var card = b.closest('.fl-float'), src = b.getAttribute('data-fl-audio'), word = b.getAttribute('data-fl-say');
    if (!src && !window.speechSynthesis) { b.hidden = true; return; }
    b.addEventListener('click', function () {
      card.classList.add('is-saying');
      var stop = function () { card.classList.remove('is-saying'); };
      if (src) {
        var a = new Audio(src);
        a.onended = a.onerror = stop;
        a.play().catch(stop);
        return;
      }
      var u = new SpeechSynthesisUtterance(word);
      u.lang = /[\u0600-\u06FF]/.test(word) ? 'ar' : 'en-GB';
      u.rate = 0.85;
      u.onend = u.onerror = stop;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      setTimeout(stop, 4000);
    });
  });

  /* Buttons lean toward the pointer */
  if (!calm && window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    all('.fl-hero .fl-btn,.fl-end .fl-btn').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.14).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + 'px';
      });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });
  }
})();
