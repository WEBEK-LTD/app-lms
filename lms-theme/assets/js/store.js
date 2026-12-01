/* Yalla theme store: the mini cart (dropdown or drawer from the header cart
 * icon), AJAX add to cart on product pages, and "Better together" offers.
 * Cart contents refresh through WooCommerce's cart fragments (applied with
 * jQuery, as WooCommerce does). Messages are only set with textContent. */
(function () {
  'use strict';
  var C = window.yallaStore || {};
  var T = C.i18n || {};
  var doc = document;
  var $ = window.jQuery;
  var lastFocus = null;

  function panel() { return doc.getElementById('yl-minicart'); }
  function toggles() { return Array.prototype.slice.call(doc.querySelectorAll('[data-yl-minicart-toggle]')); }
  function isOpen() { var p = panel(); return !!p && !p.hidden; }

  function setOpen(open) {
    var p = panel();
    if (!p || C.mode === 'page') return false;
    p.hidden = !open;
    toggles().forEach(function (t) { t.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (p.classList.contains('is-drawer')) doc.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      lastFocus = doc.activeElement;
      var f = p.querySelector('.yl-mc-in') || p;
      f.focus();
    } else if (lastFocus && lastFocus.focus) {
      lastFocus.focus();
    }
    return true;
  }

  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-yl-minicart-toggle]');
    if (t) {
      if (panel() && C.mode !== 'page') { e.preventDefault(); setOpen(!isOpen()); }
      return;
    }
    if (e.target.closest('[data-yl-minicart-close]')) { e.preventDefault(); setOpen(false); return; }
    var p = panel();
    if (!p || p.hidden) return;
    if (p.classList.contains('is-drawer') ? e.target === p : !e.target.closest('.yl-cartwrap')) setOpen(false);
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) setOpen(false);
    if (e.key === 'Tab' && isOpen() && panel().classList.contains('is-drawer')) {
      var f = Array.prototype.slice.call(panel().querySelectorAll('a[href],button:not([disabled])'));
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Applies WooCommerce cart fragments the way its own cart-fragments script does. */
  function applyFragments(data) {
    if (!data || !data.fragments || !$) return;
    $.each(data.fragments, function (sel, html) { $(sel).replaceWith(html); });
    $(doc.body).trigger('wc_fragments_refreshed');
  }

  function announce(msg) {
    if (!msg) return;
    var t = doc.querySelector('.yl-toast');
    if (!t) {
      t = doc.createElement('div');
      t.className = 'yl-toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      doc.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  function opened() {
    if (C.onCart || C.mode === 'page') return;
    setOpen(true);
  }

  /* WooCommerce's AJAX add to cart (shop cards) and remove from the mini cart. */
  if ($) {
    $(doc.body).on('added_to_cart', function () { opened(); });
    $(doc.body).on('removed_from_cart wc_fragments_loaded wc_fragments_refreshed', function () {
      var b = doc.querySelector('[data-yl-minicart]');
      if (b) b.classList.remove('is-busy');
    });
  }
  doc.addEventListener('click', function (e) {
    var rm = e.target.closest('.yl-mc-rm');
    if (rm && $) { var b = rm.closest('[data-yl-minicart]'); if (b) b.classList.add('is-busy'); }
  }, true);

  function post(endpoint, body) {
    return fetch(String(C.ajax || '').replace('%%endpoint%%', endpoint), { method: 'POST', credentials: 'same-origin', body: body })
      .then(function (r) { return r.json(); });
  }

  /* Product pages: simple products go to the cart without leaving the page. */
  doc.addEventListener('submit', function (e) {
    var form = e.target;
    if (C.mode === 'page' || !form.matches || !form.matches('form.cart') || form.classList.contains('variations_form') || form.classList.contains('grouped_form')) return;
    var btn = form.querySelector('button[name="add-to-cart"]');
    if (!btn || !btn.value || !C.ajax) return;
    e.preventDefault();
    var fd = new FormData(form);
    fd.delete('add-to-cart');
    fd.append('product_id', btn.value);
    if (!fd.get('quantity')) fd.append('quantity', '1');
    btn.disabled = true;
    btn.classList.add('loading');
    post('add_to_cart', fd).then(function (d) {
      btn.disabled = false;
      btn.classList.remove('loading');
      if (!d || d.error) { form.submit(); return; }
      applyFragments(d);
      if ($) $(doc.body).trigger('added_to_cart', [d.fragments, d.cart_hash, false]);
      else opened();
      announce(T.added);
    }).catch(function () { btn.disabled = false; btn.classList.remove('loading'); form.submit(); });
  });

  /* "Better together": add every item at once. */
  doc.addEventListener('submit', function (e) {
    var form = e.target.closest && e.target.closest('[data-yl-offer-form]');
    if (!form || !C.ajax) return;
    e.preventDefault();
    var box = form.closest('[data-yl-offer]');
    var msg = box && box.querySelector('.yl-offer-msg');
    var btn = form.querySelector('button');
    btn.disabled = true;
    post('yl_bundle_add', new FormData(form)).then(function (d) {
      btn.disabled = false;
      if (!d || d.error) {
        if (msg) { msg.hidden = false; msg.classList.add('is-bad'); msg.textContent = (d && d.message) || T.network || ''; }
        return;
      }
      if (msg) { msg.hidden = false; msg.classList.remove('is-bad'); msg.textContent = d.message || ''; }
      applyFragments(d);
      if ($) $(doc.body).trigger('added_to_cart', [d.fragments, d.cart_hash, false]);
      else opened();
      if (C.mode === 'page' && C.cartUrl) window.location.href = C.cartUrl;
    }).catch(function () {
      btn.disabled = false;
      if (msg) { msg.hidden = false; msg.classList.add('is-bad'); msg.textContent = T.network || ''; }
    });
  });
})();
