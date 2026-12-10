/*
 * Flora Admin › Flash sales, Gifts, Offers, Popups.
 * Conditional fields, the product/coupon/page picker, list filters,
 * copy-to-clipboard, the popup preview and the unsaved-changes warning.
 * Vanilla JS, no build. Settings in window.yfMk.
 */
(function () {
  'use strict';

  var C = window.yfMk || {};
  var T = C.i18n || {};
  var doc = document;

  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, a); }, ms);
    };
  }
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }
  var X_ICON = '<svg class="yl-ic" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ------------------------------------------------ conditional fields */

  function valueOf(form, key) {
    var name = 'item[' + key + ']';
    var els = $all('[name="' + name.replace(/"/g, '\\"') + '"]', form);
    if (!els.length) {
      // The popup type also lives in the hidden "kind" field.
      var k = form.querySelector('[name="kind"]');
      return key === 'type' && k ? k.value : null;
    }
    var v = null;
    els.forEach(function (i) {
      if (i.type === 'radio') { if (i.checked) v = i.value; }
      else if (i.type === 'checkbox') { v = i.checked ? '1' : '0'; }
      else if (i.type !== 'hidden' || v === null) { v = i.value; }
    });
    return v;
  }

  function applyShow(form) {
    $all('[data-mk-show]', form).forEach(function (node) {
      var v = valueOf(form, node.getAttribute('data-mk-show'));
      if (v === null) return;
      var allowed = (node.getAttribute('data-mk-in') || '').split('|');
      node.hidden = allowed.indexOf(String(v)) === -1;
    });
  }

  /* ------------------------------------------------------------ picker */

  function pickRow(r, inList, name) {
    var li = el('li', inList ? 'yf-mk-pick__item' : '');
    li.setAttribute('data-id', String(r.id));
    if (r.image) {
      var img = el('img');
      img.src = r.image; img.alt = '';
      li.appendChild(img);
    } else {
      li.appendChild(el('span', 'yf-mk-pick__ph'));
    }
    var t = el('span', 't');
    t.appendChild(el('b', '', r.name || ('#' + r.id)));
    if (r.meta) t.appendChild(el('small', '', r.meta));
    li.appendChild(t);
    if (inList) {
      var h = el('input');
      h.type = 'hidden'; h.name = name; h.value = String(r.id);
      li.appendChild(h);
      var b = el('button', 'yl-btn ghost yl-icon-btn');
      b.type = 'button';
      b.setAttribute('data-mk-pick-rm', '');
      b.setAttribute('aria-label', T.remove || 'Remove');
      b.innerHTML = X_ICON;
      li.appendChild(b);
    }
    return li;
  }

  function initPicker(box) {
    var list = box.querySelector('[data-mk-pick-list]');
    var search = box.querySelector('.yf-mk-pick__search');
    var q = box.querySelector('[data-mk-pick-q]');
    var res = box.querySelector('[data-mk-pick-res]');
    if (!list || !q || !res) return;
    var max = parseInt(box.getAttribute('data-max') || '0', 10) || 0;
    var source = box.getAttribute('data-source') || 'product';
    var name = box.getAttribute('data-name') || '';
    var rows = [], active = -1, seq = 0;

    function chosen() { return $all('.yf-mk-pick__item', list).map(function (li) { return li.getAttribute('data-id'); }); }
    function full() { return max > 0 && chosen().length >= max; }
    function syncFull() { if (search) search.hidden = full(); }

    function close() {
      res.hidden = true;
      res.innerHTML = '';
      q.setAttribute('aria-expanded', 'false');
      q.removeAttribute('aria-activedescendant');
      rows = []; active = -1;
    }
    function message(text) {
      res.innerHTML = '';
      var li = el('li', 'is-msg', text);
      li.setAttribute('role', 'option');
      li.setAttribute('aria-disabled', 'true');
      res.appendChild(li);
      res.hidden = false;
      q.setAttribute('aria-expanded', 'true');
    }
    function mark(i) {
      var opts = $all('[role="option"]:not(.is-msg)', res);
      active = Math.max(-1, Math.min(i, opts.length - 1));
      opts.forEach(function (o, n) { o.setAttribute('aria-selected', n === active ? 'true' : 'false'); });
      if (active >= 0) {
        q.setAttribute('aria-activedescendant', opts[active].id);
        opts[active].scrollIntoView({ block: 'nearest' });
      } else {
        q.removeAttribute('aria-activedescendant');
      }
    }
    function choose(i) {
      var r = rows[i];
      if (!r) return;
      if (chosen().indexOf(String(r.id)) !== -1) { close(); return; }
      if (full()) { message(T.full || ''); return; }
      list.appendChild(pickRow(r, true, name));
      q.value = '';
      close();
      syncFull();
      if (full()) {
        var last = list.querySelector('.yf-mk-pick__item:last-child [data-mk-pick-rm]');
        if (last) last.focus();
      } else {
        q.focus();
      }
      box.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function render(data) {
      var taken = chosen();
      rows = (data || []).filter(function (r) { return taken.indexOf(String(r.id)) === -1; });
      res.innerHTML = '';
      if (!rows.length) { message(T.none || ''); return; }
      rows.forEach(function (r, i) {
        var li = pickRow(r, false, name);
        li.id = res.id + '-o' + i;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        li.addEventListener('mousedown', function (e) { e.preventDefault(); });
        li.addEventListener('click', function () { choose(i); });
        res.appendChild(li);
      });
      res.hidden = false;
      q.setAttribute('aria-expanded', 'true');
      mark(-1);
    }
    var run = debounce(function () {
      var term = q.value.trim();
      var my = ++seq;
      if (!C.search) return;
      message(T.searching || '…');
      var url = C.search + (C.search.indexOf('?') === -1 ? '?' : '&') + 'type=' + encodeURIComponent(source) + '&q=' + encodeURIComponent(term);
      fetch(url, { credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce || '' } })
        .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then(function (data) { if (my === seq && doc.activeElement === q) render(Array.isArray(data) ? data : []); })
        .catch(function () { if (my === seq) message(T.none || ''); });
    }, 220);

    q.addEventListener('input', run);
    q.addEventListener('focus', function () { if (res.hidden) run(); });
    q.addEventListener('blur', function () { setTimeout(close, 120); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (res.hidden) run(); else mark(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(active - 1); }
      else if (e.key === 'Enter') {
        // Never submit the whole form from the search box.
        e.preventDefault();
        if (active >= 0) choose(active);
        else if (rows.length === 1) choose(0);
      } else if (e.key === 'Escape') {
        if (!res.hidden) { e.preventDefault(); e.stopPropagation(); close(); }
      }
    });
    list.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-mk-pick-rm]');
      if (!rm) return;
      var li = rm.closest('.yf-mk-pick__item');
      var next = li && (li.nextElementSibling || li.previousElementSibling);
      if (li) li.remove();
      syncFull();
      var f = next ? next.querySelector('[data-mk-pick-rm]') : null;
      (f || q).focus();
      box.dispatchEvent(new Event('change', { bubbles: true }));
    });
    syncFull();
  }

  /* --------------------------------------------------- list filtering */

  function initFilter(bar) {
    var cards = $all('.yf-mk-card');
    var none = doc.querySelector('[data-mk-nomatch]');
    var find = bar.querySelector('[data-mk-find]');
    function apply() {
      var st = (bar.querySelector('input[name="yf-mk-st"]:checked') || {}).value || '';
      var term = find ? find.value.trim().toLowerCase() : '';
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (!st || c.getAttribute('data-status') === st) && (!term || (c.getAttribute('data-q') || '').indexOf(term) !== -1);
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (none) none.hidden = shown > 0;
    }
    bar.addEventListener('change', apply);
    if (find) find.addEventListener('input', debounce(apply, 120));
    apply();
  }

  /* --------------------------------------------------------------- copy */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var ta = el('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? ok() : fail(); } catch (err) { fail(err); }
      ta.remove();
    });
  }
  function copyFrom(node) {
    var text = node.getAttribute('data-mk-copy') || node.textContent.trim();
    copyText(text).then(function () {
      var title = node.getAttribute('title');
      node.classList.add('is-copied');
      node.setAttribute('title', T.copied || 'Copied');
      if (window.wp && wp.a11y && wp.a11y.speak) wp.a11y.speak(T.copied || 'Copied');
      setTimeout(function () { node.classList.remove('is-copied'); if (title) node.setAttribute('title', title); }, 1400);
    }).catch(function () {});
  }

  /* ------------------------------------------------------------ preview */

  function initPreview(form, tile) {
    var go = tile.querySelector('[data-mk-preview-go]');
    var frame = tile.querySelector('.yf-mk-preview__frame');
    var iframe = frame && frame.querySelector('iframe');
    if (!go || !frame || !iframe) return;
    var refresh = function () {
      frame.classList.add('is-loading');
      if (typeof form.requestSubmit === 'function') form.requestSubmit(go);
      else go.click();
    };
    iframe.addEventListener('load', function () { frame.classList.remove('is-loading'); });
    tile.addEventListener('change', function (e) {
      if (e.target.name === 'yf-mk-dev') frame.setAttribute('data-device', e.target.value === 'mobile' ? 'mobile' : 'desktop');
    });
    var later = debounce(refresh, 900);
    form.addEventListener('input', function (e) { if (!tile.contains(e.target)) later(); });
    form.addEventListener('change', function (e) { if (!tile.contains(e.target)) later(); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); refresh(); }
      });
      io.observe(frame);
    } else {
      refresh();
    }
  }

  /* ---------------------------------------------------------- edit form */

  function initForm(form) {
    applyShow(form);
    form.addEventListener('change', function () { applyShow(form); });

    var dirty = false;
    var mark = function (e) { if (!e.target.closest('[data-mk-preview]')) dirty = true; };
    form.addEventListener('input', mark);
    form.addEventListener('change', mark);
    form.addEventListener('submit', function (e) {
      var by = e.submitter;
      if (by && by.hasAttribute('data-mk-preview-go')) return;
      dirty = false;
    });
    // Duplicate / delete use other forms: leaving through them is deliberate.
    $all('form.yf-mk-act').forEach(function (f) { f.addEventListener('submit', function () { dirty = false; }); });
    window.addEventListener('beforeunload', function (e) {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = T.unsaved || '';
      return T.unsaved || '';
    });

    var tile = form.querySelector('[data-mk-preview]');
    if (tile) initPreview(form, tile);
  }

  /* --------------------------------------------------------------- init */

  function init() {
    $all('[data-mk-form]').forEach(initForm);
    $all('[data-mk-pick]').forEach(initPicker);
    $all('[data-mk-filter]').forEach(initFilter);

    doc.addEventListener('click', function (e) {
      var clr = e.target.closest('[data-mk-clear]');
      if (clr) {
        var inp = doc.getElementById(clr.getAttribute('data-mk-clear'));
        if (inp) {
          inp.value = '';
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          inp.focus();
        }
        return;
      }
      var cp = e.target.closest('[data-mk-copy]');
      if (cp) { copyFrom(cp); return; }
      // Click on the dimmed backdrop closes the "new" chooser.
      var modal = doc.getElementById('yf-mk-new');
      if (modal && e.target === modal) modal.hidden = true;
    });
    doc.addEventListener('keydown', function (e) {
      var cp = e.target.closest && e.target.closest('[data-mk-copy]');
      if (cp && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); copyFrom(cp); return; }
      if (e.key === 'Escape') {
        var modal = doc.getElementById('yf-mk-new');
        if (modal && !modal.hidden) {
          modal.hidden = true;
          var opener = doc.querySelector('[data-yf-open="yf-mk-new"]');
          if (opener) opener.focus();
        }
      }
    });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
