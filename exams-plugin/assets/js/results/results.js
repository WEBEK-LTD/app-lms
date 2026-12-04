/**
 * Yalla Exams — reporting screens: menus, chart tooltips, quick filters,
 * bulk actions, column choice, saved views, staff notes, repeat emails,
 * review moderation and the test email button in the exam builder.
 * The DOM is built with createElement and textContent only.
 */
(function () {
  'use strict';

  var cfg = window.yallaExamsResults || {};
  var __ = (window.wp && wp.i18n && wp.i18n.__) || function (s) { return s; };
  var sprintf = (window.wp && wp.i18n && wp.i18n.sprintf) || function (s, a) { return String(s).replace(/%[sd]/, a); };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  // Only same-site admin addresses are followed.
  function sameSite(href) {
    try {
      var u = new URL(href, window.location.href);
      return u.origin === window.location.origin ? u.href : '';
    } catch (e) { return ''; }
  }
  function go(href) { if (sameSite(href)) window.location.assign(sameSite(href)); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(window.localStorage.getItem(key) || 'null');
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
    return null;
  }
  function api(path, method, body) {
    return fetch(cfg.rest + path, {
      method: method || 'GET',
      credentials: 'same-origin',
      headers: { 'X-WP-Nonce': cfg.nonce, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error(d && d.message ? d.message : __('Something went wrong. Please try again.', 'yalla-exams'));
        return d;
      });
    });
  }

  /* Toast */
  var toastBox;
  function toast(msg, bad) {
    if (!toastBox) {
      toastBox = el('div', { class: 'yr-tip', role: 'status', 'aria-live': 'polite' });
      toastBox.style.cssText = 'left:50%;bottom:24px;top:auto;transform:translateX(-50%);max-width:420px;font-size:13.5px;padding:10px 14px';
      document.body.appendChild(toastBox);
    }
    toastBox.textContent = msg;
    toastBox.style.background = bad ? 'var(--bad, #c62828)' : '';
    toastBox.classList.add('on');
    clearTimeout(toastBox.t);
    toastBox.t = setTimeout(function () { toastBox.classList.remove('on'); }, 3200);
  }

  /* Menus */
  function closeMenus(except) {
    $$('.yr-menu.open').forEach(function (m) {
      if (m === except) return;
      m.classList.remove('open');
      var b = m.querySelector('[aria-expanded]');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.yr-menu > button');
    if (btn) {
      var m = btn.parentNode;
      var open = !m.classList.contains('open');
      closeMenus(m);
      m.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        var first = m.querySelector('.yr-pop a, .yr-pop button, .yr-pop input');
        if (first) first.focus();
      }
      return;
    }
    if (!e.target.closest('.yr-pop')) closeMenus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var m = $('.yr-menu.open');
    if (m) { closeMenus(); var b = m.querySelector('button'); if (b) b.focus(); }
  });

  /* Quick filters */
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-yr-submit]') && t.form) { t.form.submit(); return; }
    if (t.matches('[data-yr-range]')) {
      var custom = t.value === 'custom';
      $$('[data-yr-custom]', t.form).forEach(function (i) { i.hidden = !custom; if (!custom) i.value = ''; });
      if (custom) { var f = $('[data-yr-custom]', t.form); if (f) f.focus(); } else t.form.submit();
      return;
    }
    if (t.matches('select[data-yr-go]') && t.value) { go(t.value); return; }
    if (t.matches('[data-yr-go-radio]') && t.checked) { go(t.getAttribute('data-yr-go-radio')); }
  });
  // An empty "range" with custom dates must not be sent as range=custom.
  document.addEventListener('submit', function (e) {
    if (!e.target.matches || !e.target.matches('.yr-filters')) return;
    var r = e.target.querySelector('[data-yr-range]');
    if (r && r.value === 'custom') r.disabled = true;
    $$('input[type=search],input[type=date]', e.target).forEach(function (i) { if (i.value === '') i.disabled = true; });
  }, true);

  /* Chart tooltips */
  var tip;
  function showTip(t, x, y) {
    if (!tip) { tip = el('div', { class: 'yr-tip', role: 'tooltip' }); document.body.appendChild(tip); }
    tip.textContent = t;
    tip.classList.add('on');
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(window.innerWidth - w - 8, Math.max(8, x - w / 2));
    var top = y - h - 12;
    if (top < 8) top = y + 16;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  function hideTip() { if (tip) tip.classList.remove('on'); }
  document.addEventListener('pointermove', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (t) showTip(t.getAttribute('data-tip'), e.clientX, e.clientY); else hideTip();
  });
  document.addEventListener('focusin', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (t) { var r = t.getBoundingClientRect(); showTip(t.getAttribute('data-tip'), r.left + r.width / 2, r.top); }
  });
  document.addEventListener('focusout', hideTip);
  window.addEventListener('scroll', hideTip, { passive: true });

  /* Bulk actions */
  $$('[data-yr-bulk]').forEach(function (form) {
    var bar = $('.yr-bulk', form);
    var all = $('[data-yr-all]', form);
    var boxes = $$('input[name="ids[]"]', form);
    var label = $('[data-yr-picked]', form);
    function sync() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      boxes.forEach(function (b) { var tr = b.closest('tr'); if (tr) tr.classList.toggle('sel', b.checked); });
      if (bar) bar.classList.toggle('on', n > 0);
      /* translators: %d: number of picked results */
      if (label) label.textContent = sprintf(__('%d picked', 'yalla-exams'), n);
      if (all) { all.checked = n > 0 && n === boxes.length; all.indeterminate = n > 0 && n < boxes.length; }
    }
    if (all) all.addEventListener('change', function () { boxes.forEach(function (b) { b.checked = all.checked; }); sync(); });
    boxes.forEach(function (b) { b.addEventListener('change', sync); });
    // Shift-click picks a range.
    var last = null;
    boxes.forEach(function (b, i) {
      b.addEventListener('click', function (e) {
        if (e.shiftKey && last !== null) {
          var a = Math.min(last, i), z = Math.max(last, i);
          for (var k = a; k <= z; k++) boxes[k].checked = b.checked;
          sync();
        }
        last = i;
      });
    });
    sync();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yr-confirm]');
    if (b && !window.confirm(b.getAttribute('data-yr-confirm'))) e.preventDefault();
  });

  /* Column choice */
  $$('[data-yr-cols]').forEach(function (box) {
    var key = 'yalla-exams-cols-' + box.getAttribute('data-yr-cols');
    var hidden = store(key) || [];
    $$('[data-yr-col]', box).forEach(function (c) {
      var col = c.getAttribute('data-yr-col');
      c.checked = hidden.indexOf(col) === -1;
      box.classList.toggle('yr-cols-hide-' + col, !c.checked);
      c.addEventListener('change', function () {
        box.classList.toggle('yr-cols-hide-' + col, !c.checked);
        hidden = $$('[data-yr-col]', box).filter(function (x) { return !x.checked; }).map(function (x) { return x.getAttribute('data-yr-col'); });
        store(key, hidden);
      });
    });
  });

  /* Saved views */
  var KEYS = ['view', 'tab', 'exam', 'course', 'cat', 'from', 'to', 's', 'result', 'read', 'who', 'range', 'group', 'mode', 'status', 'sort', 'dir', 'unread', 'stars'];
  function viewUrl(q) {
    var u = new URL(window.location.href);
    var page = u.searchParams.get('page');
    var out = new URL(u.origin + u.pathname);
    out.searchParams.set('page', page);
    Object.keys(q || {}).forEach(function (k) { out.searchParams.set(k, q[k]); });
    return out.toString();
  }
  function renderViews(menu) {
    var screen = menu.getAttribute('data-yr-views');
    var pop = $('.yr-pop', menu);
    while (pop.firstChild) pop.removeChild(pop.firstChild);
    pop.appendChild(el('span', { class: 'h', text: __('Saved views', 'yalla-exams') }));
    var mine = (cfg.views || []).filter(function (v) { return v.screen === screen; });
    if (!mine.length) pop.appendChild(el('span', { class: 'none', text: __('No saved views yet. Set the filters you use often, then save them here.', 'yalla-exams') }));
    mine.forEach(function (v) {
      var del = el('button', { type: 'button', 'aria-label': sprintf(__('Delete view %s', 'yalla-exams'), v.name), title: __('Delete', 'yalla-exams') }, ['×']);
      del.addEventListener('click', function (e) {
        e.preventDefault();
        api('views/' + encodeURIComponent(v.id), 'DELETE').then(function (all) {
          cfg.views = Array.isArray(all) ? all : (cfg.views || []).filter(function (x) { return x.id !== v.id; });
          renderViews(menu);
          toast(__('View deleted.', 'yalla-exams'));
        }).catch(function (err) { toast(err.message, true); });
      });
      pop.appendChild(el('span', { class: 'row' }, [el('a', { role: 'menuitem', href: viewUrl(v.query), text: v.name }), del]));
    });
    pop.appendChild(el('hr'));
    var save = el('button', { type: 'button', role: 'menuitem' }, [__('Save current view…', 'yalla-exams')]);
    if (!cfg.write) save.disabled = true;
    save.addEventListener('click', function () {
      var name = window.prompt(__('Name this view', 'yalla-exams'));
      if (!name || !name.trim()) return;
      var q = {};
      new URL(window.location.href).searchParams.forEach(function (val, k) { if (KEYS.indexOf(k) !== -1 && val !== '') q[k] = val; });
      api('views', 'POST', { name: name.trim(), screen: screen, query: q }).then(function (row) {
        cfg.views = (cfg.views || []).concat([row]);
        renderViews(menu);
        toast(__('View saved.', 'yalla-exams'));
      }).catch(function (err) { toast(err.message, true); });
    });
    pop.appendChild(save);
  }
  $$('[data-yr-views]').forEach(renderViews);

  /* Staff note */
  var note = $('[data-yr-note]');
  if (note) {
    var saved = note.value;
    var status = note.parentNode.querySelector('.yr-saved');
    var saveNote = function () {
      if (note.value === saved || note.disabled) return Promise.resolve();
      if (status) status.textContent = __('Saving…', 'yalla-exams');
      return api('note', 'POST', { id: +note.getAttribute('data-yr-note'), note: note.value }).then(function () {
        saved = note.value;
        if (status) status.textContent = __('Saved.', 'yalla-exams');
      }).catch(function (err) { if (status) status.textContent = err.message; });
    };
    note.addEventListener('blur', saveNote);
    var nb = $('[data-yr-note-save]');
    if (nb) nb.addEventListener('click', function (e) { e.preventDefault(); saveNote(); });
  }

  /* Repeat emails and unread */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yr-resend]');
    if (b) {
      closeMenus();
      b.disabled = true;
      api('resend', 'POST', { id: +b.getAttribute('data-id'), who: b.getAttribute('data-yr-resend') })
        .then(function (d) { toast(d.message || __('Email sent.', 'yalla-exams')); })
        .catch(function (err) { toast(err.message, true); })
        .then(function () { b.disabled = false; });
      return;
    }
    var u = e.target.closest('[data-yr-unread]');
    if (u) {
      api('read', 'POST', { ids: [+u.getAttribute('data-yr-unread')], read: false })
        .then(function () { go(u.getAttribute('data-back')); })
        .catch(function (err) { toast(err.message, true); });
      return;
    }
    var c = e.target.closest('[data-yr-copy]');
    if (c && navigator.clipboard) {
      navigator.clipboard.writeText(c.getAttribute('data-yr-copy')).then(function () { toast(__('Copied.', 'yalla-exams')); });
    }
  });

  /* Review moderation */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yr-review]');
    if (!b) return;
    var act = b.getAttribute('data-yr-review');
    if (act === 'delete' && !window.confirm(__('Delete this review for good?', 'yalla-exams'))) return;
    var row = b.closest('.yr-review');
    b.disabled = true;
    api('reviews/' + encodeURIComponent(b.getAttribute('data-id')), 'POST', { do: act }).then(function () {
      if (act === 'delete') { if (row) row.remove(); toast(__('Review deleted.', 'yalla-exams')); return; }
      if (row) {
        row.classList.toggle('hidden', act === 'hide');
        var tag = $('[data-yr-state]', row);
        if (tag) { tag.hidden = act !== 'hide'; }
        $$('[data-yr-review="hide"],[data-yr-review="show"]', row).forEach(function (x) { x.hidden = x.getAttribute('data-yr-review') === (act === 'hide' ? 'hide' : 'show'); });
      }
      toast(act === 'hide' ? __('Review hidden.', 'yalla-exams') : __('Review shown.', 'yalla-exams'));
    }).catch(function (err) { toast(err.message, true); }).then(function () { b.disabled = false; });
  });

  /* Test email button in the exam builder (Email tab) */
  if (cfg.view === 'exam' && cfg.exam) {
    var addTest = function () {
      var row = document.querySelector('[data-fk="exam_test_email"]');
      if (!row || row.querySelector('.yr-test')) return;
      var input = row.querySelector('input');
      var which = el('select', { class: 'yl-field', 'aria-label': __('Which email', 'yalla-exams') }, [
        el('option', { value: 'student', text: __('Email to the student', 'yalla-exams') }),
        el('option', { value: 'admin', text: __('Email to staff', 'yalla-exams') })
      ]);
      which.style.cssText = 'width:auto;height:36px';
      var btn = el('button', { type: 'button', class: 'yl-btn' }, [__('Send a test email', 'yalla-exams')]);
      var msg = el('span', { class: 'msg', 'aria-live': 'polite' });
      btn.addEventListener('click', function () {
        var to = input ? input.value.trim() : '';
        if (!to) { msg.className = 'msg b'; msg.textContent = __('Enter an email address above first.', 'yalla-exams'); if (input) input.focus(); return; }
        btn.disabled = true;
        msg.className = 'msg';
        msg.textContent = __('Sending…', 'yalla-exams');
        api('test-email', 'POST', { exam: cfg.exam, to: to, which: which.value })
          .then(function (d) { msg.className = 'msg ok'; msg.textContent = d.message || __('Sent.', 'yalla-exams'); })
          .catch(function (err) { msg.className = 'msg b'; msg.textContent = err.message; })
          .then(function () { btn.disabled = false; });
      });
      var box = el('div', { class: 'yr-test' }, [which, btn, msg]);
      (input && input.parentNode ? input.parentNode : row).appendChild(box);
    };
    addTest();
    new MutationObserver(addTest).observe(document.body, { childList: true, subtree: true });
  }
  // Summary email form: show the day fields that fit how often, and the exam list for chosen exams.
  var syncSummary = function () {
    var f = document.querySelector('input[data-yr-freq]:checked');
    var sc = document.querySelector('input[data-yr-scope]:checked');
    document.querySelectorAll('[data-yr-show]').forEach(function (n) {
      n.hidden = !f || n.getAttribute('data-yr-show') !== f.value;
    });
    document.querySelectorAll('[data-yr-show-scope]').forEach(function (n) {
      n.hidden = !sc || n.getAttribute('data-yr-show-scope') !== sc.value;
    });
  };
  if (document.querySelector('input[data-yr-freq]')) {
    document.addEventListener('change', function (e) {
      if (e.target.matches && e.target.matches('input[data-yr-freq],input[data-yr-scope]')) syncSummary();
    });
    syncSummary();
  }
})();
