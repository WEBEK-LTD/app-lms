/* Flora Admin › Emails (SMTP form, template editor with live preview) and the delivery photo box of the order screen. Vanilla JS. */
(function () {
  'use strict';
  var C = window.yfMail || {};

  /* ---------- Sending: SMTP fields and provider presets ---------- */
  var smtp = document.querySelector('[data-yfm-smtp]');
  if (smtp) {
    var fields = smtp.querySelector('[data-yfm-smtp-fields]');
    smtp.addEventListener('change', function (e) {
      if (e.target.matches('[data-yfm-mailer]') && fields) fields.hidden = e.target.value !== 'smtp';
      if (e.target.matches('[data-yfm-preset]')) {
        var p = (C.presets || {})[e.target.value];
        if (!p) return;
        var host = smtp.querySelector('[data-yfm-host]'), port = smtp.querySelector('[data-yfm-port]');
        if (host) host.value = p[1];
        if (port) port.value = p[2];
        var enc = smtp.querySelector('[data-yfm-enc][value="' + p[3] + '"]');
        if (enc) enc.checked = true;
      }
    });
  }

  /* ---------- Template editor ---------- */
  var ed = document.querySelector('[data-yfm-editor]');
  if (ed) {
    var frame = document.querySelector('[data-yfm-frame]');
    var stage = document.querySelector('[data-yfm-stage]');
    var langOut = document.querySelector('[data-yfm-prev-lang]');
    var curLang = ed.querySelector('[data-yfm-cur-lang]');
    var lastField = null, timer = null, seq = 0;

    var preview = function () {
      if (!frame || !window.fetch || !window.FormData) return;
      var fd = new FormData(ed), my = ++seq;
      fd.set('action', 'yf_mail_preview');
      fd.set('_wpnonce', C.nonce || '');
      fd.delete('do');
      fetch(C.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
        .then(function (html) { if (my === seq) frame.srcdoc = html; })
        .catch(function () {});
    };
    var later = function () { clearTimeout(timer); timer = setTimeout(preview, 450); };

    ed.addEventListener('focusin', function (e) { if (e.target.matches('[data-yfm-input]')) lastField = e.target; });
    ed.addEventListener('input', function (e) { if (e.target.matches('[data-yfm-input]')) later(); });

    ed.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-yfm-lang]');
      if (tab) {
        var code = tab.getAttribute('data-yfm-lang');
        ed.querySelectorAll('[data-yfm-lang]').forEach(function (b) { var on = b === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
        ed.querySelectorAll('[data-yfm-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-yfm-pane') !== code; });
        if (curLang) curLang.value = code;
        if (langOut) langOut.textContent = tab.textContent;
        lastField = null;
        preview();
        return;
      }
      var tag = e.target.closest('[data-yfm-tag]');
      if (tag) {
        var t = tag.getAttribute('data-yfm-tag');
        var f = lastField;
        if (!f || f.closest('[hidden]')) {
          var pane = ed.querySelector('[data-yfm-pane]:not([hidden])');
          f = pane && pane.querySelector('textarea');
        }
        if (!f) return;
        var s = f.selectionStart != null ? f.selectionStart : f.value.length, en = f.selectionEnd != null ? f.selectionEnd : s;
        f.value = f.value.slice(0, s) + t + f.value.slice(en);
        f.focus();
        try { f.setSelectionRange(s + t.length, s + t.length); } catch (x) {}
        later();
      }
    });

    // Keyboard: arrows move between language tabs.
    var tabs = ed.querySelector('.yfm-tabs');
    if (tabs) tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var all = Array.prototype.slice.call(tabs.querySelectorAll('[data-yfm-lang]'));
      var i = all.indexOf(document.activeElement); if (i < 0) return;
      var rtl = getComputedStyle(tabs).direction === 'rtl';
      var step = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
      var n = all[(i + step + all.length) % all.length];
      n.focus(); n.click(); e.preventDefault();
    });

    document.addEventListener('change', function (e) {
      if (e.target.matches('[data-yfm-size]') && stage) stage.classList.toggle('is-phone', e.target.value === 'phone');
    });
  }

  /* ---------- Order screen: delivery photo ---------- */
  document.addEventListener('click', function (e) {
    var pick = e.target.closest('[data-yfm-photo-pick]'), rm = e.target.closest('[data-yfm-photo-rm]');
    var box = (pick || rm) && (pick || rm).closest('[data-yfm-photo]');
    if (!box) return;
    e.preventDefault();
    var input = box.querySelector('[data-yfm-photo-id]'), view = box.querySelector('[data-yfm-photo-view]'), clear = box.querySelector('[data-yfm-photo-rm]');
    if (rm) { input.value = ''; view.style.display = 'none'; view.removeAttribute('src'); clear.style.display = 'none'; return; }
    if (!window.wp || !wp.media) return;
    var frame = wp.media({ title: pick.getAttribute('data-title') || '', library: { type: 'image' }, multiple: false });
    frame.on('select', function () {
      var a = frame.state().get('selection').first().toJSON();
      var url = a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url;
      input.value = String(parseInt(a.id, 10) || '');
      if (/^https?:/i.test(url)) { view.src = url; view.style.display = 'block'; }
      clear.style.display = 'inline-block';
    });
    frame.open();
  });
})();
