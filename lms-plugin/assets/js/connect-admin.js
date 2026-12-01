/* Yalla Admin › Settings: Integrations and Zoom & Meet helpers. Lists load from the
 * service (Mailchimp audiences, ActiveCampaign lists); JSON key files are read in
 * the browser into the box (nothing is shown back). Text is set with textContent. */
(function () {
  'use strict';
  var C = window.yallaConnect;
  if (!C) return;
  var T = C.i18n || {};
  function load(sel) {
    var wrap = sel.closest('label'), msg = wrap && wrap.querySelector('[data-yl-remote-msg]');
    var keep = sel.getAttribute('data-value') || '';
    if (msg) msg.textContent = T.loading;
    return fetch(C.rest + 'integrations/lists?service=' + encodeURIComponent(sel.getAttribute('data-yl-remote')), { credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce } })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); })
      .then(function (rows) {
        sel.textContent = '';
        var none = document.createElement('option'); none.value = ''; none.textContent = T.choose; sel.appendChild(none);
        (Array.isArray(rows) ? rows : []).forEach(function (row) {
          var o = document.createElement('option'); o.value = String(row.id); o.textContent = String(row.name) + ' (' + String(row.id) + ')';
          if (String(row.id) === keep) o.selected = true;
          sel.appendChild(o);
        });
        if (msg) msg.textContent = rows.length ? '' : T.empty;
      })
      .catch(function (e) { if (msg) msg.textContent = (e && e.message) || T.failed; });
  }
  document.querySelectorAll('[data-yl-remote]').forEach(function (sel) {
    var btn = sel.parentNode.querySelector('[data-yl-remote-load]');
    if (btn) btn.addEventListener('click', function () { load(sel); });
    if (C.ready && C.ready[sel.getAttribute('data-yl-remote')]) load(sel);
  });
  document.querySelectorAll('[data-yl-json]').forEach(function (box) {
    var file = box.querySelector('[data-yl-json-file]'), area = box.querySelector('textarea'), msg = box.querySelector('[data-yl-json-msg]');
    var check = function () {
      if (!area.value.trim()) { msg.textContent = ''; return; }
      try { JSON.parse(area.value); msg.textContent = T.jsonOk; } catch (e) { msg.textContent = T.jsonBad; }
    };
    area.addEventListener('input', check);
    if (file) file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      if (f.size > 65536) { msg.textContent = T.jsonBad; return; }
      var rd = new FileReader();
      rd.onload = function () { area.value = String(rd.result || ''); check(); };
      rd.readAsText(f);
    });
  });
})();
