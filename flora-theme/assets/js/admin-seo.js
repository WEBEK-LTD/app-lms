/* Yalla Flora SEO: the SEO box (live Google preview, length meters, checks,
 * language tabs, social image) and the Flora Admin › SEO screens (redirect
 * dialog). Vanilla ES5, no build step. */
(function () {
  'use strict';

  var C = window.yfSeo || {};
  var T = C.i18n || {};

  function fmt(s) {
    var a = Array.prototype.slice.call(arguments, 1), i = 0;
    return String(s || '').replace(/%(\d+\$)?d/g, function (m, pos) {
      var v = pos ? a[parseInt(pos, 10) - 1] : a[i++];
      return String(v);
    });
  }

  function norm(s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    s = s.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا');
    return s.replace(/[\s\-_]+/g, ' ').trim();
  }

  function has(hay, kw) {
    kw = norm(kw);
    return kw !== '' && norm(hay).indexOf(kw) !== -1;
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function tidy(t, sep) {
    var q = String(sep || '–').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var set = '(?:' + q + '|[–—|·•~])';
    t = String(t || '').replace(/\s+/g, ' ');
    t = t.replace(new RegExp('\\s*' + set + '\\s*([.,;:،])', 'g'), '$1');
    t = t.replace(new RegExp('(' + set + ')(\\s*' + set + ')+', 'g'), '$1');
    t = t.replace(new RegExp('^[\\s.,;:]*' + set + '\\s*|\\s*' + set + '\\s*$', 'g'), '');
    return t.replace(/\s+([.,;:])/g, '$1').trim();
  }

  function render(tpl, tokens, sep) {
    var out = String(tpl || '');
    Object.keys(tokens || {}).forEach(function (k) { out = out.split(k).join(tokens[k] || ''); });
    return tidy(out.replace(/%[a-z_]+%/g, ''), sep);
  }

  function level(len, good, warn) {
    if (len >= good[0] && len <= good[1]) return 'ok';
    if (len >= warn[0] && len <= warn[1]) return 'w';
    return 'b';
  }

  /* ------------------------------------------------------------ SEO box */

  function initBox(box) {
    var raw = box.querySelector('[data-yf-seo-data]');
    if (!raw) return;
    var D;
    try { D = JSON.parse(raw.textContent || '{}'); } catch (e) { return; }
    var sep = C.sep || '–';
    var panes = box.querySelectorAll('[data-yf-seo-pane]');
    var tabs = box.querySelectorAll('[data-yf-seo-tab]');

    function pane(code) { return box.querySelector('[data-yf-seo-pane="' + code + '"]'); }

    function field(p, name) { return p.querySelector('[data-yf-f="' + name + '"]'); }

    function update(code) {
      var p = pane(code), L = D.langs[code];
      if (!p || !L) return;
      var titleIn = field(p, 'title'), descIn = field(p, 'desc'), focusIn = field(p, 'focus'), noIn = field(p, 'noindex');
      var ownTitle = titleIn.value.trim(), ownDesc = descIn.value.trim(), kw = focusIn.value.trim();
      var title = render(ownTitle || L.tpl, L.tokens, sep);
      var desc = ownDesc ? render(ownDesc, L.tokens, sep) : (L.desc_auto || '');

      titleIn.setAttribute('placeholder', render(L.tpl, L.tokens, sep));
      p.querySelector('[data-yf-serp-title]').textContent = title;
      var dEl = p.querySelector('[data-yf-serp-desc]');
      dEl.textContent = desc;
      dEl.classList.toggle('is-auto', !ownDesc);

      meter(p, 'title', title.length, [35, 60], [20, 70], 70, false);
      meter(p, 'desc', desc.length, [120, 158], [70, 170], 170, !ownDesc);

      var checks = [];
      function add(ok, yes, no, soft) { checks.push({ ok: ok, text: ok ? yes : no, soft: !!soft }); }

      if (!kw) {
        checks.push({ ok: false, text: T.kwSet, soft: true, info: true });
      } else {
        add(has(title, kw), T.kwTitle, T.kwTitleNo);
        add(has(desc, kw), T.kwDesc, T.kwDescNo);
        if (L.first) add(has(L.first, kw), T.kwFirst, T.kwFirstNo);
        add(has(String(L.slug || '').replace(/-/g, ' '), kw) || kwWordsIn(L.slug, kw), T.kwSlug, T.kwSlugNo, true);
        if (D.images) add(D.alts.some(function (a) { return has(a, kw); }), T.kwAlt, T.kwAltNo, true);
      }
      var tl = title.length;
      add(tl >= 35 && tl <= 60, T.titleOk, tl < 35 ? T.titleShort : T.titleLong);
      if (!ownDesc) {
        checks.push({ ok: false, text: T.descNone, soft: true });
      } else {
        var dl = desc.length;
        add(dl >= 120 && dl <= 158, T.descOk, dl < 120 ? T.descShort : T.descLong);
      }
      if (L.words >= 0) add(L.words >= D.minWords, fmt(T.words, L.words, D.minWords), fmt(T.wordsLow, L.words, D.minWords));
      if (D.needsImg) add(!!D.featured, T.img, T.imgNo);
      if (D.images) add(D.noAlt === 0, T.altOk, fmt(T.altNo, D.noAlt), true);

      var hidden = noIn && (noIn.value === '1' || (noIn.value === '' && code !== D.main && mainNoindex()));
      var list = p.querySelector('[data-yf-checks]'), html = '', pass = 0, total = 0;
      if (hidden) html += '<li class="is-info">' + esc(T.noindex) + '</li>';
      checks.forEach(function (c) {
        if (!c.info) { total++; if (c.ok) pass++; }
        html += '<li class="' + (c.info ? 'is-info' : (c.ok ? 'is-ok' : (c.soft ? 'is-w' : 'is-b'))) + '">' + esc(c.text) + '</li>';
      });
      list.innerHTML = html;
      var ratio = total ? pass / total : 0;
      var grade = ratio >= 0.8 ? 'ok' : (ratio >= 0.5 ? 'w' : 'b');
      var score = p.querySelector('[data-yf-score]');
      score.textContent = kw ? (grade === 'ok' ? T.good : (grade === 'w' ? T.fair : T.poor)) + ' · ' + pass + '/' + total : pass + '/' + total;
      score.className = 'is-' + grade;
      var dot = box.querySelector('[data-yf-seo-tab="' + code + '"] [data-yf-seo-dot]');
      if (dot) dot.className = 'yf-seo-dot is-' + grade;
    }

    function kwWordsIn(slug, kw) {
      var s = ' ' + norm(String(slug || '').replace(/-/g, ' ')) + ' ';
      var words = norm(kw).split(' ').filter(function (w) { return w.length > 2; });
      return words.length > 1 && words.every(function (w) { return s.indexOf(w) !== -1; });
    }

    function mainNoindex() {
      var mp = pane(D.main), f = mp && field(mp, 'noindex');
      return !!(f && f.value === '1');
    }

    function meter(p, name, len, good, warn, max, auto) {
      var m = p.querySelector('[data-yf-meter="' + name + '"]'), c = p.querySelector('[data-yf-count="' + name + '"]');
      var lv = level(len, good, warn);
      if (m) {
        m.className = 'yf-seo-meter is-' + lv + (auto ? ' is-auto' : '');
        m.firstElementChild.style.inlineSize = Math.min(100, Math.round(len / max * 100)) + '%';
      }
      if (c) c.textContent = (auto ? T.auto + ' · ' : '') + fmt(T.count, len, good[0], good[1]);
    }

    function updateAll() { Object.keys(D.langs).forEach(update); }

    // Tabs, with arrow keys.
    function show(code, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-yf-seo-tab') === code;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panes.forEach(function (p) { p.hidden = p.getAttribute('data-yf-seo-pane') !== code; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.getAttribute('data-yf-seo-tab'), false); });
      t.addEventListener('keydown', function (e) {
        var dir = e.key === 'ArrowRight' ? 1 : (e.key === 'ArrowLeft' ? -1 : 0);
        if (!dir) return;
        if (document.dir === 'rtl' || getComputedStyle(box).direction === 'rtl') dir = -dir;
        var n = tabs[(i + dir + tabs.length) % tabs.length];
        show(n.getAttribute('data-yf-seo-tab'), true);
        e.preventDefault();
      });
    });

    box.addEventListener('input', function (e) {
      var p = e.target.closest('[data-yf-seo-pane]');
      if (p) update(p.getAttribute('data-yf-seo-pane'));
    });
    box.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-yf-f') === 'noindex') updateAll();
    });

    // Tokens: insert at the cursor.
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-yf-token]');
      if (b) {
        var input = document.getElementById(b.getAttribute('data-yf-target'));
        if (!input) return;
        var tok = b.getAttribute('data-yf-token'), s = input.selectionStart, en = input.selectionEnd;
        if (typeof s === 'number') {
          var v = input.value, pre = v.slice(0, s), post = v.slice(en);
          var ins = (pre && !/\s$/.test(pre) ? ' ' : '') + tok + (post && !/^\s/.test(post) ? ' ' : '');
          input.value = pre + ins + post;
          input.selectionStart = input.selectionEnd = (pre + ins).length;
        } else {
          input.value = (input.value ? input.value + ' ' : '') + tok;
        }
        input.focus();
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      var pick = e.target.closest('[data-yf-seo-img-pick]'), rm = e.target.closest('[data-yf-seo-img-rm]');
      var wrap = (pick || rm) && (pick || rm).closest('[data-yf-seo-img]');
      if (!wrap) return;
      var hid = wrap.querySelector('input[type=hidden]'), img = wrap.querySelector('img'), clr = wrap.querySelector('[data-yf-seo-img-rm]');
      if (rm) { hid.value = ''; img.hidden = true; img.removeAttribute('src'); clr.hidden = true; return; }
      if (!window.wp || !wp.media) return;
      var frame = wp.media({ title: T.choose || '', button: { text: T.use || '' }, library: { type: 'image' }, multiple: false });
      frame.on('select', function () {
        var a = frame.state().get('selection').first().toJSON();
        var url = a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url;
        hid.value = String(parseInt(a.id, 10) || '');
        if (/^https?:/i.test(url)) { img.src = url; img.hidden = false; }
        clr.hidden = false;
      });
      frame.open();
    });

    // The main language follows the title and address typed in the editor.
    var M = D.langs[D.main];
    function setMain(title, slug) {
      var changed = false;
      if (typeof title === 'string' && M && M.tokens['%title%'] !== title) { M.tokens['%title%'] = title; changed = true; }
      if (typeof slug === 'string' && slug && M && M.slug !== slug) { M.slug = slug; changed = true; }
      if (changed) update(D.main);
    }
    var classic = document.getElementById('title') || document.querySelector('#edittag #name');
    if (classic) {
      classic.addEventListener('input', function () { setMain(classic.value.trim()); });
    }
    var slugIn = document.querySelector('#edittag #slug');
    if (slugIn) slugIn.addEventListener('input', function () { setMain(undefined, slugIn.value.trim()); });
    if (window.wp && wp.data && wp.data.select && wp.data.subscribe) {
      var ed = wp.data.select('core/editor');
      if (ed && ed.getEditedPostAttribute) {
        var last = '', lastSlug = '', timer = 0;
        wp.data.subscribe(function () {
          var t = ed.getEditedPostAttribute('title'), sl = ed.getEditedPostAttribute('slug');
          if (t === last && sl === lastSlug) return;
          last = t; lastSlug = sl;
          clearTimeout(timer);
          timer = setTimeout(function () { setMain(typeof t === 'string' ? t.trim() : undefined, typeof sl === 'string' ? sl : undefined); }, 250);
        });
      }
    }

    updateAll();
    if (location.hash === '#yf-seo') {
      var mb = document.getElementById('yf-seo');
      if (mb) {
        if (mb.classList.contains('closed')) mb.classList.remove('closed');
        setTimeout(function () { mb.scrollIntoView({ block: 'start' }); }, 300);
      }
    }
  }

  /* ------------------------------------------------- Flora Admin screens */

  function initScreens() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-yf-seo-fill]');
      if (!b) return;
      var m = document.getElementById(b.getAttribute('data-yf-open'));
      var form = m && m.querySelector('[data-yf-seo-form]');
      if (!form) return;
      var d = {};
      try { d = JSON.parse(b.getAttribute('data-yf-seo-fill') || '{}'); } catch (err) { d = {}; }
      form.reset();
      ['id', 'source', 'target', 'back'].forEach(function (k) {
        if (form.elements[k]) form.elements[k].value = d[k] !== undefined ? String(d[k]) : '';
      });
      if (form.elements.code) form.elements.code.value = d.code ? String(d.code) : '301';
      if (form.elements.regex) form.elements.regex.checked = String(d.regex) === '1';
      syncCode(form);
      setTimeout(function () {
        var f = d.source ? form.elements.target : form.elements.source;
        if (f) f.focus();
      }, 30);
    });
    document.addEventListener('change', function (e) {
      var form = e.target.closest && e.target.closest('[data-yf-seo-form]');
      if (form && e.target.name === 'code') syncCode(form);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = document.querySelector('.yf-modal:not([hidden])');
      if (open) { open.hidden = true; e.preventDefault(); }
    });
  }

  function syncCode(form) {
    var gone = form.elements.code && form.elements.code.value === '410';
    if (form.elements.target) {
      form.elements.target.disabled = gone;
      form.elements.target.required = !gone;
      var wrap = form.elements.target.closest('.yl-f');
      if (wrap) wrap.classList.toggle('is-off', gone);
    }
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    document.querySelectorAll('[data-yf-seo-box]').forEach(initBox);
    initScreens();
  });
})();
