/* Yalla Exams: the library screens (question tags, saved fields, exam
 * categories, import and export), the exams list (quick exam, bulk actions)
 * and the question generator dialog (window.yeGenerator), shared with the
 * builder and the question bank. */
(function () {
  'use strict';
  var K = window.yeKit;
  if (!K) return;
  var B = K.B(), __ = K.__, _n = K._n, sprintf = K.sprintf, esc = K.esc, icon = K.icon, api = K.api, toast = K.toast;
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function ro() { return !!B.readOnly; }
  function catOpts(cur, first, list, label) {
    return (first ? '<option value="0">' + esc(first) + '</option>' : '') + (list || []).map(function (c) { return '<option value="' + (+c.id) + '"' + (+cur === +c.id ? ' selected' : '') + '>' + esc(label ? label(c) : c.path || c.name) + '</option>'; }).join('');
  }

  /* ================================================== question generator */

  var GT = [['single', __('One right answer', 'yalla-exams')], ['multiple', __('Several right answers', 'yalla-exams')], ['true_false', __('True or false', 'yalla-exams')], ['short_text', __('Short answer', 'yalla-exams')], ['fill_blanks', __('Fill in the blanks', 'yalla-exams')], ['essay', __('Essay', 'yalla-exams')]];

  function generator(opts) {
    opts = opts || {};
    var G = B.generator || {};
    if (!G.ready) {
      var m0 = K.modal(__('Question generator', 'yalla-exams'), '<div class="yb-note">' + icon('info', 16) + '<span>' + esc(__('The question generator isn’t connected yet. An admin adds the service address, its key and the model name in Settings › Integrations › Question generator.', 'yalla-exams')) + '</span></div>',
        '<button type="button" class="yb-btn" data-c>' + esc(__('Close', 'yalla-exams')) + '</button>' + (G.settings ? '<a class="yb-btn pri" href="' + esc(K.sameSite(G.settings)) + '">' + esc(__('Open settings', 'yalla-exams')) + '</a>' : ''));
      m0.querySelector('[data-c]').addEventListener('click', K.closeModal);
      return;
    }
    var st = { source: 'topic', drafts: [], keep: {} };
    var max = Math.max(1, +G.max || 10);
    var m = K.modal(__('Generate questions', 'yalla-exams'),
      '<div class="ye-gen" data-gen>' +
        '<div class="ye-gen-step" data-step="ask">' +
          '<div class="yb-f"><span class="yb-lab">' + esc(__('Write questions from', 'yalla-exams')) + '</span>' + K.seg('data-gsrc', [['topic', __('A topic', 'yalla-exams')], ['text', __('My own text', 'yalla-exams')]], 'topic') + '</div>' +
          '<div class="yb-f" data-g-topic><label class="yb-lab" for="ye-gt">' + esc(__('Topic', 'yalla-exams')) + '</label><input id="ye-gt" class="yb-in" maxlength="500" placeholder="' + esc(__('e.g. Photosynthesis for grade 8', 'yalla-exams')) + '"></div>' +
          '<div class="yb-f" data-g-text hidden><label class="yb-lab" for="ye-gx">' + esc(__('Text', 'yalla-exams')) + '</label><textarea id="ye-gx" class="yb-in" rows="6" maxlength="24000" placeholder="' + esc(__('Paste a lesson, an article or notes. Questions are written only from it.', 'yalla-exams')) + '"></textarea></div>' +
          '<div class="yb-f"><span class="yb-lab">' + esc(__('Question types', 'yalla-exams')) + '</span><div class="ye-chips">' + GT.map(function (t, i) { return '<label class="ye-chip"><input type="checkbox" data-gtype value="' + t[0] + '"' + (i < 3 ? ' checked' : '') + '><span>' + esc(t[1]) + '</span></label>'; }).join('') + '</div></div>' +
          '<div class="ye-g3"><div class="yb-f"><label class="yb-lab" for="ye-gn">' + esc(__('How many', 'yalla-exams')) + '</label><input id="ye-gn" class="yb-in" type="number" min="1" max="' + max + '" value="' + Math.min(5, max) + '"></div>' +
          '<div class="yb-f"><label class="yb-lab" for="ye-gd">' + esc(__('Difficulty', 'yalla-exams')) + '</label><select id="ye-gd" class="yb-in"><option value="mixed">' + esc(__('Mixed', 'yalla-exams')) + '</option><option value="easy">' + esc(__('Easy', 'yalla-exams')) + '</option><option value="medium">' + esc(__('Medium', 'yalla-exams')) + '</option><option value="hard">' + esc(__('Hard', 'yalla-exams')) + '</option></select></div>' +
          '<div class="yb-f"><label class="yb-lab" for="ye-gl">' + esc(__('Language', 'yalla-exams')) + '</label><input id="ye-gl" class="yb-in" maxlength="40" placeholder="' + esc(__('Same as the topic', 'yalla-exams')) + '"></div></div>' +
          '<div class="yb-f"><span class="yb-lab">' + esc(__('Also write', 'yalla-exams')) + '</span><div class="ye-chips">' + [['explanation', __('Explanations', 'yalla-exams')], ['hint', __('Hints', 'yalla-exams')], ['right_msg', __('Message when right', 'yalla-exams')], ['wrong_msg', __('Message when wrong', 'yalla-exams')]].map(function (x, i) { return '<label class="ye-chip"><input type="checkbox" data-gextra value="' + x[0] + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div></div>' +
        '</div>' +
        '<div class="ye-gen-step" data-step="review" hidden><div class="ye-gen-list" data-glist></div>' +
          '<div class="ye-g3"><div class="yb-f"><label class="yb-lab" for="ye-gc">' + esc(__('Save to category', 'yalla-exams')) + '</label><select id="ye-gc" class="yb-in">' + catOpts(opts.category || 0, __('No category', 'yalla-exams'), B.cats) + '</select></div>' +
          '<div class="yb-f"><label class="yb-lab" for="ye-gtag">' + esc(__('Tags', 'yalla-exams')) + '</label><input id="ye-gtag" class="yb-in" maxlength="200" placeholder="' + esc(__('Separate with commas', 'yalla-exams')) + '"></div>' +
          '<div class="yb-f"><span class="yb-lab">' + esc(__('Save as', 'yalla-exams')) + '</span>' + K.seg('data-gstat', [['publish', __('Published', 'yalla-exams')], ['draft', __('Draft', 'yalla-exams')]], 'publish') + '</div></div>' +
        '</div>' +
        '<div class="ye-gen-busy" data-gbusy hidden><span class="ye-spin" aria-hidden="true"></span><b>' + esc(__('Writing questions…', 'yalla-exams')) + '</b><span class="yb-mut sm">' + esc(__('This can take up to a minute.', 'yalla-exams')) + '</span></div>' +
      '</div>',
      '<span class="yb-mut sm" data-gmsg></span><button type="button" class="yb-btn" data-gback hidden>' + esc(__('Back', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-ggo>' + icon('sparkles', 15) + esc(__('Write questions', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-gsave hidden>' + esc(opts.exam ? __('Add to the exam', 'yalla-exams') : __('Save to the bank', 'yalla-exams')) + '</button>', true);

    var status = 'publish';
    function step(s) { $$('[data-step]', m).forEach(function (x) { x.hidden = x.getAttribute('data-step') !== s; }); $('[data-ggo]', m).hidden = s !== 'ask'; $('[data-gsave]', m).hidden = s !== 'review'; $('[data-gback]', m).hidden = s !== 'review'; }
    function busy(on) { $('[data-gbusy]', m).hidden = !on; $$('.yb-modal-in footer button', m).forEach(function (b) { if (!b.hasAttribute('data-close')) b.disabled = on; }); }
    function draftHtml(q, i) {
      var t = (GT.filter(function (x) { return x[0] === q.type; })[0] || [q.type, q.type])[1];
      var plain = K.txt(new DOMParser().parseFromString(String(q.content || ''), 'text/html').body.textContent); // dom-sink-ok: DOMParser builds an inert document that runs no scripts; only its plain text is kept and then escaped
      var ans = '';
      if (q.answers && q.answers.length) ans = '<ul>' + q.answers.map(function (a) { return '<li class="' + (a.correct ? 'ok' : '') + '">' + (a.correct ? icon('check', 13) : '') + esc(a.text) + '</li>'; }).join('') + '</ul>';
      else if (q.type === 'true_false') ans = '<ul><li class="ok">' + icon('check', 13) + esc(q.settings.correct === 'false' ? __('False', 'yalla-exams') : __('True', 'yalla-exams')) + '</li></ul>';
      else if (q.settings && q.settings.accepted) ans = '<ul><li class="ok">' + icon('check', 13) + esc(q.settings.accepted.join(' / ')) + '</li></ul>';
      else if (q.settings && q.settings.blanks) ans = '<ul>' + Object.keys(q.settings.blanks).map(function (k) { return '<li class="ok">' + esc('{' + k + '} ' + (q.settings.blanks[k].answers || []).join(' / ')) + '</li>'; }).join('') + '</ul>';
      return '<label class="ye-gq' + (st.keep[i] ? ' on' : '') + '"><input type="checkbox" data-gkeep="' + i + '"' + (st.keep[i] ? ' checked' : '') + '><span class="ye-gq-b"><small>' + esc((i + 1) + ' · ' + t) + '</small><b dir="auto">' + esc(plain) + '</b>' + ans + (q.settings && q.settings.explanation ? '<em dir="auto">' + esc(q.settings.explanation) + '</em>' : '') + '</span></label>';
    }
    m.addEventListener('click', function (e) {
      var s = e.target.closest('[data-gsrc]');
      if (s) { st.source = s.getAttribute('data-v'); $$('[data-gsrc]', m).forEach(function (b) { var on = b === s; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); $('[data-g-topic]', m).hidden = st.source !== 'topic'; $('[data-g-text]', m).hidden = st.source !== 'text'; return; }
      var gs = e.target.closest('[data-gstat]');
      if (gs) { status = gs.getAttribute('data-v'); $$('[data-gstat]', m).forEach(function (b) { var on = b === gs; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); return; }
      if (e.target.closest('[data-gback]')) { step('ask'); return; }
      if (e.target.closest('[data-ggo]')) {
        var body = {
          source: st.source, topic: $('#ye-gt', m).value.trim(), text: $('#ye-gx', m).value.trim(),
          count: Math.max(1, Math.min(max, parseInt($('#ye-gn', m).value, 10) || 5)),
          types: $$('[data-gtype]:checked', m).map(function (x) { return x.value; }),
          difficulty: $('#ye-gd', m).value, language: $('#ye-gl', m).value.trim(),
          extras: $$('[data-gextra]:checked', m).map(function (x) { return x.value; })
        };
        if (st.source === 'topic' && !body.topic) { $('#ye-gt', m).classList.add('yb-invalid'); $('#ye-gt', m).focus(); return; }
        if (st.source === 'text' && body.text.length < 40) { $('#ye-gx', m).classList.add('yb-invalid'); $('#ye-gx', m).focus(); toast(__('Paste a longer text to write questions from.', 'yalla-exams'), true); return; }
        if (!body.types.length) { toast(__('Pick at least one question type.', 'yalla-exams'), true); return; }
        busy(true);
        api('POST', 'generate', body).then(function (d) {
          busy(false);
          st.drafts = d.questions || []; st.keep = {}; st.drafts.forEach(function (q, i) { st.keep[i] = true; });
          $('[data-glist]', m).innerHTML = '<p class="yb-mut sm">' + esc(__('Untick the ones you don’t want. You can edit every question after saving.', 'yalla-exams')) + '</p>' + st.drafts.map(draftHtml).join('');
          step('review');
        }).catch(function (er) { busy(false); K.fail(er); });
        return;
      }
      if (e.target.closest('[data-gsave]')) {
        var qs = st.drafts.filter(function (q, i) { return st.keep[i]; });
        if (!qs.length) { toast(__('Tick at least one question.', 'yalla-exams'), true); return; }
        busy(true);
        api('POST', 'generate/save', { questions: qs, category: +$('#ye-gc', m).value, tags: $('#ye-gtag', m).value, status: status, exam: opts.exam || 0 }).then(function (d) {
          busy(false); K.closeModal();
          var n = (d.saved || []).length;
          toast(sprintf(/* translators: %d: count */ _n('%d question saved', '%d questions saved', n, 'yalla-exams'), n) + ((d.errors || []).length ? ' · ' + d.errors[0] : ''), !!(d.errors || []).length && !n);
          if (opts.onDone) opts.onDone(d.exam || null, d);
        }).catch(function (er) { busy(false); K.fail(er); });
      }
    });
    m.addEventListener('change', function (e) { var k = e.target.getAttribute('data-gkeep'); if (k !== null) { st.keep[+k] = e.target.checked; e.target.closest('.ye-gq').classList.toggle('on', e.target.checked); } });
    m.addEventListener('input', function (e) { e.target.classList.remove('yb-invalid'); });
  }
  window.yeGenerator = { open: generator };

  /* =========================================================== screens */

  var host = document.getElementById('ye-lib');
  if (host) {
    var mode = host.getAttribute('data-mode');
    var view = { tags: 'question-tags', fields: 'exam-fields', ecats: 'exam-cats', transfer: 'exams-transfer' }[mode];
    var head = function (title, sub, actions) {
      return K.libNav(view) + K.lockNote() + '<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px" data-count>' + esc(sub || '') + '</div><h1 class="yl-h1">' + esc(title) + '</h1></div><div class="ye-hd-act">' + (actions || '') + '</div></div>';
    };
    if (mode === 'tags') tagsScreen(host, head);
    else if (mode === 'fields') fieldsScreen(host, head);
    else if (mode === 'ecats') ecatsScreen(host, head);
    else if (mode === 'transfer') transferScreen(host, head);
    host.setAttribute('aria-busy', 'false');
  }

  /* ------------------------------------------------------------- tags */

  function tagsScreen(host, head) {
    var rows = [], q = '';
    function draw() {
      var list = rows.filter(function (t) { return !q || t.name.toLowerCase().indexOf(q) !== -1; });
      host.innerHTML = head(__('Question tags', 'yalla-exams'), sprintf(_n('%d tag', '%d tags', rows.length, 'yalla-exams'), rows.length), ro() ? '' : '<button type="button" class="yl-btn pri" data-a="new">' + icon('plus', 16) + esc(__('New tag', 'yalla-exams')) + '</button>') +
        '<div class="yl-tile yl-card"><div class="ye-tool"><label class="ye-search">' + icon('search', 16) + '<input type="search" data-q value="' + esc(q) + '" placeholder="' + esc(__('Search tags', 'yalla-exams')) + '" aria-label="' + esc(__('Search tags', 'yalla-exams')) + '"></label><span class="yb-mut sm">' + esc(__('Tags group questions across categories. Renaming a tag renames it in every question.', 'yalla-exams')) + '</span></div>' +
        (list.length ? '<div class="yl-tbl-wrap"><table class="yl-tbl"><thead><tr><th>' + esc(__('Tag', 'yalla-exams')) + '</th><th>' + esc(__('Description', 'yalla-exams')) + '</th><th class="num">' + esc(__('Questions', 'yalla-exams')) + '</th><th>' + esc(__('Status', 'yalla-exams')) + '</th><th></th></tr></thead><tbody>' +
          list.map(function (t) {
            var bank = (B.library || []).filter(function (x) { return x.view === 'bank'; })[0];
            return '<tr><td><b>' + esc(t.name) + '</b><div class="yl-mut sm ye-mono">' + esc(t.slug) + '</div></td><td class="yl-mut">' + esc(t.description || '—') + '</td><td class="num">' + (+t.count || 0) + '</td><td><span class="yl-tag' + (t.status === 'draft' ? '' : ' ok') + '">' + esc(t.status === 'draft' ? __('Draft', 'yalla-exams') : __('Published', 'yalla-exams')) + '</span></td>' +
              '<td class="yl-actions">' + (B.isAdmin && !ro() ? '<button type="button" class="yl-btn ghost" data-a="edit" data-id="' + (+t.id) + '">' + esc(__('Edit', 'yalla-exams')) + '</button><button type="button" class="yl-btn ghost yl-icon-btn danger" data-a="del" data-id="' + (+t.id) + '" aria-label="' + esc(sprintf(__('Delete %s', 'yalla-exams'), t.name)) + '">' + icon('trash-2', 16) + '</button>' : '') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : '<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic">' + icon('hash', 26) + '</span><b>' + esc(q ? __('No tags match', 'yalla-exams') : __('No tags yet', 'yalla-exams')) + '</b>' + esc(__('Add tags here, or type them on a question.', 'yalla-exams')) + '</div>') + '</div>';
      var s = $('[data-q]', host); if (s && q) { s.focus(); s.setSelectionRange(q.length, q.length); }
    }
    function load() { api('GET', 'tags').then(function (d) { rows = d || []; draw(); }).catch(function (e) { host.innerHTML = head(__('Question tags', 'yalla-exams')) + '<div class="yl-empty">' + esc((e && e.message) || __('The tags couldn’t load.', 'yalla-exams')) + '</div>'; }); }
    function dialog(t) {
      t = t || { id: 0, name: '', description: '', status: 'publish' };
      var m = K.modal(t.id ? __('Edit tag', 'yalla-exams') : __('New tag', 'yalla-exams'),
        '<div class="yb-f"><label class="yb-lab" for="ye-tn">' + esc(__('Name', 'yalla-exams')) + '</label><input id="ye-tn" class="yb-in" maxlength="60" value="' + esc(t.name) + '"></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-td">' + esc(__('Description', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><textarea id="ye-td" class="yb-in" rows="2">' + esc(t.description || '') + '</textarea></div>' +
        (B.isAdmin ? '<div class="yb-f"><span class="yb-lab">' + esc(__('Status', 'yalla-exams')) + '</span>' + K.seg('data-ts', [['publish', __('Published', 'yalla-exams')], ['draft', __('Draft', 'yalla-exams')]], t.status) + '</div>' : ''),
        '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(__('Save', 'yalla-exams')) + '</button>');
      var stv = t.status;
      m.addEventListener('click', function (e) { var b = e.target.closest('[data-ts]'); if (b) { stv = b.getAttribute('data-v'); $$('[data-ts]', m).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); } });
      $('[data-c]', m).addEventListener('click', K.closeModal);
      function ok() {
        var name = $('#ye-tn', m).value.trim(); if (!name) { $('#ye-tn', m).classList.add('yb-invalid'); $('#ye-tn', m).focus(); return; }
        api('POST', t.id ? 'tags/' + t.id : 'tags', { name: name, description: $('#ye-td', m).value, status: stv }).then(function () { K.closeModal(); toast(__('Tag saved', 'yalla-exams')); load(); }).catch(K.fail);
      }
      $('[data-ok]', m).addEventListener('click', ok);
      $('#ye-tn', m).addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
    }
    host.addEventListener('input', function (e) { if (e.target.hasAttribute('data-q')) { q = e.target.value.trim().toLowerCase(); draw(); } });
    host.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a || ro()) return;
      var id = +a.getAttribute('data-id'), t = rows.filter(function (x) { return +x.id === id; })[0];
      if (a.getAttribute('data-a') === 'new') dialog(null);
      if (a.getAttribute('data-a') === 'edit' && t) dialog(t);
      if (a.getAttribute('data-a') === 'del' && t && window.confirm(sprintf(/* translators: 1: tag 2: count */ __('Delete “%1$s”? It’s removed from %2$d questions.', 'yalla-exams'), t.name, +t.count || 0))) api('DELETE', 'tags/' + id).then(function () { toast(__('Tag deleted', 'yalla-exams')); load(); }).catch(K.fail);
    });
    host.innerHTML = head(__('Question tags', 'yalla-exams')) + '<div class="yb-loading">' + esc(__('Loading…', 'yalla-exams')) + '</div>';
    load();
  }

  /* --------------------------------------------------------- saved fields */

  var FT = { text: __('Text', 'yalla-exams'), textarea: __('Long text', 'yalla-exams'), email: __('Email', 'yalla-exams'), tel: __('Phone', 'yalla-exams'), number: __('Number', 'yalla-exams'), date: __('Date', 'yalla-exams'), url: __('Web address', 'yalla-exams'), select: __('Drop-down', 'yalla-exams'), radio: __('One choice', 'yalla-exams'), checkbox: __('Tick boxes', 'yalla-exams'), file: __('File', 'yalla-exams'), country: __('Country', 'yalla-exams'), hidden: __('Hidden', 'yalla-exams') };
  function opts(f) { var o = f.options; if (typeof o === 'string') { try { o = JSON.parse(o); } catch (e) { o = o.split(/\n|;/); } } return (Array.isArray(o) ? o : []).map(String).filter(Boolean); }

  function fieldsScreen(host, head) {
    var rows = [];
    function draw() {
      host.innerHTML = head(__('Custom fields', 'yalla-exams'), sprintf(_n('%d field', '%d fields', rows.length, 'yalla-exams'), rows.length), B.isAdmin && !ro() ? '<button type="button" class="yl-btn pri" data-a="new">' + icon('plus', 16) + esc(__('New field', 'yalla-exams')) + '</button>' : '') +
        '<div class="yl-tile yl-card"><p class="yb-mut ye-lib-intro">' + esc(__('Fields saved here can be added to any exam’s information form (exam › User data). Drag to set the order they’re offered in.', 'yalla-exams')) + '</p>' +
        (rows.length ? '<ol class="ye-flist" data-flist>' + rows.map(function (f, i) {
          return '<li class="ye-frow" draggable="' + (B.isAdmin && !ro()) + '" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span class="ye-frow-t"><b>' + esc(f.name) + '</b><small class="ye-mono">' + esc(f.slug) + '</small></span><span class="yl-tag">' + esc(FT[f.type] || f.type) + '</span>' +
            (opts(f).length ? '<span class="yb-mut sm ye-hide-sm">' + esc(opts(f).slice(0, 4).join(', ') + (opts(f).length > 4 ? '…' : '')) + '</span>' : '<span></span>') +
            '<span class="yl-tag' + (f.status === 'draft' ? '' : ' ok') + '">' + esc(f.status === 'draft' ? __('Off', 'yalla-exams') : __('On', 'yalla-exams')) + '</span>' +
            (B.isAdmin && !ro() ? '<span class="yl-actions"><button type="button" class="yb-ib sm" data-a="up" data-i="' + i + '" aria-label="' + esc(__('Move up', 'yalla-exams')) + '"' + (i ? '' : ' disabled') + '>' + icon('arrow-up', 15) + '</button><button type="button" class="yb-ib sm" data-a="down" data-i="' + i + '" aria-label="' + esc(__('Move down', 'yalla-exams')) + '"' + (i < rows.length - 1 ? '' : ' disabled') + '>' + icon('arrow-down', 15) + '</button><button type="button" class="yl-btn ghost" data-a="edit" data-i="' + i + '">' + esc(__('Edit', 'yalla-exams')) + '</button><button type="button" class="yl-btn ghost yl-icon-btn danger" data-a="del" data-i="' + i + '" aria-label="' + esc(sprintf(__('Delete %s', 'yalla-exams'), f.name)) + '">' + icon('trash-2', 16) + '</button></span>' : '') + '</li>';
        }).join('') + '</ol>' : '<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic">' + icon('text-cursor-input', 26) + '</span><b>' + esc(__('No saved fields yet', 'yalla-exams')) + '</b>' + esc(__('For example “School”, “Student ID” or “City”.', 'yalla-exams')) + '</div>') + '</div>';
      var l = $('[data-flist]', host);
      if (l && B.isAdmin && !ro()) K.sortable(l, '.ye-frow', function (from, to) { K.move(rows, from, to); draw(); order(); });
    }
    function order() { api('POST', 'fields/order', { ids: rows.map(function (f) { return +f.id; }) }).then(function () { toast(__('Order saved', 'yalla-exams')); }).catch(K.fail); }
    function load() { api('GET', 'fields').then(function (d) { rows = d || []; draw(); }).catch(K.fail); }
    function dialog(f) {
      f = f || { id: 0, name: '', type: 'text', options: [], placeholder: '', description: '', status: 'publish', file_types: '', max_mb: 5 };
      var types = (B.fieldTypes || Object.keys(FT));
      var m = K.modal(f.id ? __('Edit field', 'yalla-exams') : __('New field', 'yalla-exams'),
        '<div class="ye-two"><div class="yb-f"><label class="yb-lab" for="ye-fn">' + esc(__('Label', 'yalla-exams')) + '</label><input id="ye-fn" class="yb-in" maxlength="120" value="' + esc(f.name) + '"></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-ft">' + esc(__('Type', 'yalla-exams')) + '</label><select id="ye-ft" class="yb-in">' + types.map(function (t) { return '<option value="' + esc(t) + '"' + (f.type === t ? ' selected' : '') + '>' + esc(FT[t] || t) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="yb-f" data-fo><label class="yb-lab" for="ye-fo">' + esc(__('Choices — one per line', 'yalla-exams')) + '</label><textarea id="ye-fo" class="yb-in" rows="4">' + esc(opts(f).join('\n')) + '</textarea></div>' +
        '<div class="ye-two" data-ff><div class="yb-f"><label class="yb-lab" for="ye-fx">' + esc(__('File types', 'yalla-exams')) + '</label><input id="ye-fx" class="yb-in" value="' + esc(f.file_types || 'pdf,jpg,png') + '" dir="ltr"></div><div class="yb-f"><label class="yb-lab" for="ye-fm">' + esc(__('Largest file (MB)', 'yalla-exams')) + '</label><input id="ye-fm" class="yb-in" type="number" min="1" max="100" value="' + esc(f.max_mb || 5) + '"></div></div>' +
        '<div class="ye-two"><div class="yb-f"><label class="yb-lab" for="ye-fp">' + esc(__('Hint inside the box', 'yalla-exams')) + '</label><input id="ye-fp" class="yb-in" value="' + esc(f.placeholder || '') + '"></div>' +
        '<div class="yb-f"><span class="yb-lab">' + esc(__('Offered to exams', 'yalla-exams')) + '</span>' + K.seg('data-fs', [['publish', __('On', 'yalla-exams')], ['draft', __('Off', 'yalla-exams')]], f.status === 'draft' ? 'draft' : 'publish') + '</div></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-fd">' + esc(__('Help text', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><textarea id="ye-fd" class="yb-in" rows="2">' + esc(f.description || '') + '</textarea></div>',
        '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(__('Save', 'yalla-exams')) + '</button>');
      var st = f.status === 'draft' ? 'draft' : 'publish';
      function sync() { var t = $('#ye-ft', m).value; $('[data-fo]', m).hidden = ['select', 'radio', 'checkbox'].indexOf(t) === -1; $('[data-ff]', m).hidden = t !== 'file'; }
      sync(); $('#ye-ft', m).addEventListener('change', sync);
      m.addEventListener('click', function (e) { var b = e.target.closest('[data-fs]'); if (b) { st = b.getAttribute('data-v'); $$('[data-fs]', m).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); } });
      $('[data-c]', m).addEventListener('click', K.closeModal);
      $('[data-ok]', m).addEventListener('click', function () {
        var name = $('#ye-fn', m).value.trim(); if (!name) { $('#ye-fn', m).classList.add('yb-invalid'); $('#ye-fn', m).focus(); return; }
        api('POST', f.id ? 'fields/' + f.id : 'fields', { name: name, type: $('#ye-ft', m).value, options: $('#ye-fo', m).value, placeholder: $('#ye-fp', m).value, description: $('#ye-fd', m).value, status: st, file_types: $('#ye-fx', m).value, max_mb: +$('#ye-fm', m).value || 5 })
          .then(function () { K.closeModal(); toast(__('Field saved', 'yalla-exams')); load(); }).catch(K.fail);
      });
    }
    host.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a || ro()) return;
      var i = +a.getAttribute('data-i'), f = rows[i], act = a.getAttribute('data-a');
      if (act === 'new') dialog(null);
      if (act === 'edit' && f) dialog(f);
      if ((act === 'up' || act === 'down') && f) { var to = act === 'up' ? i - 1 : i + 1; if (to >= 0 && to < rows.length) { K.move(rows, i, to); draw(); order(); var nb = $('[data-a="' + act + '"][data-i="' + to + '"]', host); if (nb && !nb.disabled) nb.focus(); } }
      if (act === 'del' && f && window.confirm(sprintf(__('Delete the field “%s”? Exams that use it keep their copy.', 'yalla-exams'), f.name))) api('DELETE', 'fields/' + f.id).then(function () { toast(__('Field deleted', 'yalla-exams')); load(); }).catch(K.fail);
    });
    host.innerHTML = head(__('Custom fields', 'yalla-exams')) + '<div class="yb-loading">' + esc(__('Loading…', 'yalla-exams')) + '</div>';
    load();
  }

  /* ------------------------------------------------------ exam categories */

  function ecatsScreen(host, head) {
    var rows = B.examCats || [];
    function path(c, d) { var p = rows.filter(function (x) { return +x.id === +c.parent; })[0]; return p && (d || 0) < 10 ? path(p, (d || 0) + 1) + ' › ' + c.name : c.name; }
    function draw() {
      var kids = {}; rows.forEach(function (c) { (kids[+c.parent] = kids[+c.parent] || []).push(c); });
      var ids = {}; rows.forEach(function (c) { ids[c.id] = 1; });
      rows.forEach(function (c) { if (+c.parent && !ids[c.parent]) (kids[0] = kids[0] || []).push(c); });
      function branch(p, d) {
        return (kids[p] || []).map(function (c) {
          return '<tr><td><span class="ye-tree" style="--d:' + d + '">' + icon(d ? 'subdirectory' : 'folder', 16) + '<b>' + esc(c.name) + '</b></span>' + (c.description ? '<div class="yl-mut sm">' + esc(c.description) + '</div>' : '') + '</td><td class="num">' + (+c.count || 0) + '</td><td><span class="yl-tag' + (c.status === 'draft' ? '' : ' ok') + '">' + esc(c.status === 'draft' ? __('Draft', 'yalla-exams') : __('Published', 'yalla-exams')) + '</span></td>' +
            '<td class="yl-actions">' + (ro() ? '' : '<button type="button" class="yl-btn ghost yl-icon-btn" data-a="sub" data-id="' + (+c.id) + '" aria-label="' + esc(sprintf(__('Add a category inside %s', 'yalla-exams'), c.name)) + '">' + icon('plus', 16) + '</button><button type="button" class="yl-btn ghost" data-a="edit" data-id="' + (+c.id) + '">' + esc(__('Edit', 'yalla-exams')) + '</button><button type="button" class="yl-btn ghost yl-icon-btn danger" data-a="del" data-id="' + (+c.id) + '" aria-label="' + esc(sprintf(__('Delete %s', 'yalla-exams'), c.name)) + '">' + icon('trash-2', 16) + '</button>') + '</td></tr>' + branch(+c.id, d + 1);
        }).join('');
      }
      host.innerHTML = head(__('Exam categories', 'yalla-exams'), sprintf(_n('%d category', '%d categories', rows.length, 'yalla-exams'), rows.length), ro() ? '' : '<button type="button" class="yl-btn pri" data-a="new">' + icon('folder-plus', 16) + esc(__('New category', 'yalla-exams')) + '</button>') +
        '<div class="yl-tile yl-card">' + (rows.length ? '<div class="yl-tbl-wrap"><table class="yl-tbl"><thead><tr><th>' + esc(__('Category', 'yalla-exams')) + '</th><th class="num">' + esc(__('Exams', 'yalla-exams')) + '</th><th>' + esc(__('Status', 'yalla-exams')) + '</th><th></th></tr></thead><tbody>' + branch(0, 0) + '</tbody></table></div>'
          : '<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic">' + icon('folder', 26) + '</span><b>' + esc(__('No exam categories yet', 'yalla-exams')) + '</b>' + esc(__('Group exams for lists, filters and the category shortcodes.', 'yalla-exams')) + '</div>') + '</div>';
    }
    function dialog(c, parent) {
      c = c || { id: 0, name: '', parent: parent || 0, description: '', status: 'publish' };
      var st = c.status === 'draft' ? 'draft' : 'publish';
      var m = K.modal(c.id ? __('Edit category', 'yalla-exams') : __('New category', 'yalla-exams'),
        '<div class="yb-f" data-field="name"><label class="yb-lab" for="ye-cn">' + esc(__('Name', 'yalla-exams')) + '</label><input id="ye-cn" class="yb-in" maxlength="190" value="' + esc(c.name) + '"></div>' +
        '<div class="yb-f" data-field="parent"><label class="yb-lab" for="ye-cp">' + esc(__('Inside', 'yalla-exams')) + '</label><select id="ye-cp" class="yb-in">' + catOpts(c.parent, __('Top level', 'yalla-exams'), rows.filter(function (x) { return +x.id !== +c.id; }), path) + '</select></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-cd">' + esc(__('Description', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><textarea id="ye-cd" class="yb-in" rows="2">' + esc(c.description || '') + '</textarea></div>' +
        '<div class="yb-f"><span class="yb-lab">' + esc(__('Status', 'yalla-exams')) + '</span>' + K.seg('data-cs', [['publish', __('Published', 'yalla-exams')], ['draft', __('Draft', 'yalla-exams')]], st) + '</div>',
        '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(__('Save', 'yalla-exams')) + '</button>');
      m.addEventListener('click', function (e) { var b = e.target.closest('[data-cs]'); if (b) { st = b.getAttribute('data-v'); $$('[data-cs]', m).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); } });
      $('[data-c]', m).addEventListener('click', K.closeModal);
      $('[data-ok]', m).addEventListener('click', function () {
        var name = $('#ye-cn', m).value.trim(); if (!name) { $('#ye-cn', m).classList.add('yb-invalid'); $('#ye-cn', m).focus(); return; }
        api('POST', c.id ? 'exam-cats/' + c.id : 'exam-cats', { name: name, parent: +$('#ye-cp', m).value, description: $('#ye-cd', m).value, status: st })
          .then(function () { K.closeModal(); return api('GET', 'exam-cats'); }).then(function (d) { rows = B.examCats = d || []; draw(); toast(__('Category saved', 'yalla-exams')); })
          .catch(function (er) { K.fail(er); var f = er && er.data && er.data.field, el = f && $('[data-field="' + f + '"] .yb-in', m); if (el) { el.classList.add('yb-invalid'); el.focus(); } });
      });
    }
    host.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a || ro()) return;
      var id = +a.getAttribute('data-id'), c = rows.filter(function (x) { return +x.id === id; })[0], act = a.getAttribute('data-a');
      if (act === 'new') dialog(null, 0);
      if (act === 'sub') dialog(null, id);
      if (act === 'edit' && c) dialog(c);
      if (act === 'del' && c && window.confirm(sprintf(__('Delete “%s”? Its exams stay; they just lose this category.', 'yalla-exams'), c.name))) api('DELETE', 'exam-cats/' + id).then(function () { return api('GET', 'exam-cats'); }).then(function (d) { rows = B.examCats = d || []; draw(); toast(__('Category deleted', 'yalla-exams')); }).catch(K.fail);
    });
    draw();
  }

  /* ---------------------------------------------------- import and export */

  function transferScreen(host, head) {
    var exams = [];
    function fileBox(attr, accept, hint) {
      return '<label class="ye-file" data-drop="' + attr + '"><input type="file" accept="' + esc(accept) + '" data-file="' + attr + '"' + (ro() ? ' disabled' : '') + '>' + icon('upload', 22) + '<b data-fname="' + attr + '">' + esc(__('Choose a file or drop it here', 'yalla-exams')) + '</b><span class="yb-mut sm">' + esc(hint) + '</span></label>';
    }
    function exportLink(params) { var u = new URL(B.exportUrl, window.location.href); Object.keys(params).forEach(function (k) { if (params[k] !== '' && params[k] != null && params[k] !== 0) u.searchParams.set(k, String(params[k])); }); return u.toString(); }
    host.innerHTML = head(__('Import and export', 'yalla-exams'), __('Move questions and exams between sites, or edit questions in a spreadsheet.', 'yalla-exams')) +
      '<div class="ye-xfer">' +
      '<section class="yb-card ye-card"><header class="ye-grp-hd"><h3>' + icon('upload', 17) + esc(__('Import questions', 'yalla-exams')) + '</h3><p class="yb-mut">' + esc(__('From a CSV or Excel sheet (the same columns as the export), or a JSON file from Yalla Exams.', 'yalla-exams')) + '</p></header>' +
        fileBox('q', '.csv,.xlsx,.json,.txt', 'CSV · XLSX · JSON') +
        '<div class="ye-g3"><div class="yb-f"><label class="yb-lab" for="ye-iqc">' + esc(__('Default category', 'yalla-exams')) + '</label><select id="ye-iqc" class="yb-in" aria-describedby="ye-iqch">' + catOpts(0, __('No category', 'yalla-exams'), B.cats) + '</select><span class="yb-mut sm" id="ye-iqch">' + esc(__('For rows without a category', 'yalla-exams')) + '</span></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-iqs">' + esc(__('Status', 'yalla-exams')) + '</label><select id="ye-iqs" class="yb-in"><option value="">' + esc(__('As in the file', 'yalla-exams')) + '</option><option value="publish">' + esc(__('Published', 'yalla-exams')) + '</option><option value="draft">' + esc(__('Draft', 'yalla-exams')) + '</option></select></div>' +
        '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-iqu"><span>' + esc(__('Update questions that already exist (same id)', 'yalla-exams')) + '</span></label></div>' +
        '<div class="ye-rwbtns"><button type="button" class="yb-btn pri" data-a="imp-q"' + (ro() ? ' disabled' : '') + '>' + esc(__('Import questions', 'yalla-exams')) + '</button><button type="button" class="yb-link" data-a="tpl">' + esc(__('Download a CSV template', 'yalla-exams')) + '</button></div><div data-res="q" class="ye-res" aria-live="polite"></div></section>' +
      '<section class="yb-card ye-card"><header class="ye-grp-hd"><h3>' + icon('download', 17) + esc(__('Export questions', 'yalla-exams')) + '</h3><p class="yb-mut">' + esc(__('Every question you can edit, or only some of them.', 'yalla-exams')) + '</p></header>' +
        '<div class="ye-g3"><div class="yb-f"><label class="yb-lab" for="ye-eqc">' + esc(__('Category', 'yalla-exams')) + '</label><select id="ye-eqc" class="yb-in">' + catOpts(0, __('All categories', 'yalla-exams'), B.cats) + '</select></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-eqt">' + esc(__('Type', 'yalla-exams')) + '</label><select id="ye-eqt" class="yb-in"><option value="">' + esc(__('All types', 'yalla-exams')) + '</option>' + (B.types || []).map(function (t) { return '<option value="' + esc(t.k) + '">' + esc(t.label) + '</option>'; }).join('') + '</select></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-eqg">' + esc(__('Tag', 'yalla-exams')) + '</label><select id="ye-eqg" class="yb-in"><option value="">' + esc(__('All tags', 'yalla-exams')) + '</option>' + (B.tags || []).map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="yb-f"><span class="yb-lab">' + esc(__('Format', 'yalla-exams')) + '</span>' + K.seg('data-eqf', [['csv', 'CSV'], ['xlsx', 'Excel'], ['json', 'JSON']], 'xlsx') + '</div>' +
        '<div class="ye-rwbtns"><button type="button" class="yb-btn pri" data-a="exp-q">' + icon('download', 15) + esc(__('Export questions', 'yalla-exams')) + '</button></div></section>' +
      '<section class="yb-card ye-card"><header class="ye-grp-hd"><h3>' + icon('upload', 17) + esc(__('Import exams', 'yalla-exams')) + '</h3><p class="yb-mut">' + esc(__('A JSON file exported from Yalla Exams: exams, their settings, questions, categories and images. Passwords and access codes are never copied.', 'yalla-exams')) + '</p></header>' +
        fileBox('e', '.json,application/json', 'JSON') +
        '<div class="ye-g3"><div class="yb-f"><label class="yb-lab" for="ye-ies">' + esc(__('Imported exams are', 'yalla-exams')) + '</label><select id="ye-ies" class="yb-in"><option value="draft">' + esc(__('Drafts', 'yalla-exams')) + '</option><option value="publish">' + esc(__('Published', 'yalla-exams')) + '</option></select></div>' +
        (B.canUpload ? '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-iem" checked><span>' + esc(__('Bring the images and files along', 'yalla-exams')) + '</span></label>' : '') + '</div>' +
        '<div class="ye-rwbtns"><button type="button" class="yb-btn pri" data-a="imp-e"' + (ro() || !B.canCreate ? ' disabled' : '') + '>' + esc(__('Import exams', 'yalla-exams')) + '</button></div><div data-res="e" class="ye-res" aria-live="polite"></div></section>' +
      '<section class="yb-card ye-card"><header class="ye-grp-hd"><h3>' + icon('download', 17) + esc(__('Export exams', 'yalla-exams')) + '</h3><p class="yb-mut">' + esc(__('Tick the exams to put in one file.', 'yalla-exams')) + '</p></header>' +
        '<div class="ye-exlist" data-exlist><div class="yb-loading">' + esc(__('Loading…', 'yalla-exams')) + '</div></div>' +
        '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-eem" checked><span>' + esc(__('Put the images inside the file (bigger file, works offline)', 'yalla-exams')) + '</span></label>' +
        '<div class="ye-rwbtns"><button type="button" class="yb-btn pri" data-a="exp-e" disabled>' + icon('download', 15) + esc(__('Export exams', 'yalla-exams')) + '</button></div></section>' +
      '</div>';
    var qfmt = 'xlsx';
    api('GET', 'exams?per_page=200').then(function (d) {
      exams = Array.isArray(d) ? d : (d.items || []);
      $('[data-exlist]', host).innerHTML = exams.length ? '<label class="ye-chip ye-all"><input type="checkbox" data-exall><span>' + esc(__('All', 'yalla-exams')) + '</span></label>' + exams.map(function (x) { return '<label class="ye-chip"><input type="checkbox" data-ex value="' + (+x.id) + '"><span>' + esc(x.name || x.title || ('#' + x.id)) + '</span></label>'; }).join('') : '<p class="yb-mut sm">' + esc(__('No exams yet.', 'yalla-exams')) + '</p>';
    }).catch(K.fail);

    function pickFile(attr, f) { var box = $('[data-fname="' + attr + '"]', host); if (box) box.textContent = f ? f.name + ' · ' + Math.max(1, Math.round(f.size / 1024)) + ' KB' : __('Choose a file or drop it here', 'yalla-exams'); }
    var dropped = {};
    host.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-file')) { dropped[t.getAttribute('data-file')] = null; pickFile(t.getAttribute('data-file'), t.files[0]); }
      if (t.hasAttribute('data-exall')) $$('[data-ex]', host).forEach(function (x) { x.checked = t.checked; });
      if (t.hasAttribute('data-ex') || t.hasAttribute('data-exall')) $('[data-a="exp-e"]', host).disabled = !$$('[data-ex]:checked', host).length;
    });
    ['dragover', 'dragleave', 'drop'].forEach(function (ev) {
      host.addEventListener(ev, function (e) {
        var z = e.target.closest && e.target.closest('[data-drop]'); if (!z || ro()) return;
        e.preventDefault(); z.classList.toggle('over', ev === 'dragover');
        if (ev === 'drop' && e.dataTransfer.files[0]) { var at = z.getAttribute('data-drop'); dropped[at] = e.dataTransfer.files[0]; pickFile(at, dropped[at]); }
      });
    });
    function fileOf(attr) { var i = $('[data-file="' + attr + '"]', host); return dropped[attr] || (i && i.files[0]) || null; }
    function result(attr, html) { $('[data-res="' + attr + '"]', host).innerHTML = html; }
    host.addEventListener('click', function (e) {
      var s = e.target.closest('[data-eqf]');
      if (s) { qfmt = s.getAttribute('data-v'); $$('[data-eqf]', host).forEach(function (b) { b.classList.toggle('on', b === s); b.setAttribute('aria-checked', b === s); }); return; }
      var a = e.target.closest('[data-a]'); if (!a) return;
      var act = a.getAttribute('data-a');
      if (act === 'tpl') {
        K.download('questions-template.csv', '\ufeffid,type,title,question,category,tags,points,status,answers,correct,hint,explanation,data\n' +
          ',single,,"' + __('Which planet is the largest?', 'yalla-exams').replace(/"/g, '""') + '",,,1,publish,"Mars\nJupiter\nVenus",2,,,\n' +
          ',true_false,,"' + __('Water boils at 100 degrees Celsius at sea level.', 'yalla-exams').replace(/"/g, '""') + '",,,1,publish,,true,,,\n', 'text/csv');
        return;
      }
      if (act === 'exp-q') K.go(exportLink({ kind: 'questions', format: qfmt, category: +$('#ye-eqc', host).value, type: $('#ye-eqt', host).value, tag: $('#ye-eqg', host).value }));
      if (act === 'exp-e') { var ids = $$('[data-ex]:checked', host).map(function (x) { return x.value; }); if (ids.length) K.go(exportLink({ kind: 'exams', format: 'json', ids: ids.join(','), media: $('#ye-eem', host).checked ? 1 : 0 })); }
      if ((act === 'imp-q' || act === 'imp-e') && !ro()) {
        var attr = act === 'imp-q' ? 'q' : 'e', f = fileOf(attr);
        if (!f) { toast(__('Choose a file first.', 'yalla-exams'), true); return; }
        if (f.size > 50 * 1024 * 1024) { toast(__('That file is too big. Use one under 50 MB.', 'yalla-exams'), true); return; }
        var fd = new FormData(); fd.append('file', f, f.name);
        if (attr === 'q') { fd.append('category', $('#ye-iqc', host).value); fd.append('status', $('#ye-iqs', host).value); fd.append('update', $('#ye-iqu', host).checked ? '1' : ''); }
        else { fd.append('status', $('#ye-ies', host).value); fd.append('media', $('#ye-iem', host) && $('#ye-iem', host).checked ? '1' : ''); }
        a.disabled = true; result(attr, '<div class="yb-loading">' + esc(__('Importing…', 'yalla-exams')) + '</div>');
        api('POST', attr === 'q' ? 'import/questions' : 'import/exams', fd).then(function (d) {
          a.disabled = false;
          var errs = (d.errors || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
          if (attr === 'q') result('q', '<div class="yb-note ok">' + icon('circle-check', 16) + '<span>' + esc(sprintf(/* translators: 1: added 2: updated */ __('%1$d questions added, %2$d updated.', 'yalla-exams'), +d.created || 0, +d.updated || 0)) + ' <a class="yb-link" href="' + esc(K.sameSite(B.bankUrl)) + '">' + esc(__('Open the question bank', 'yalla-exams')) + '</a></span></div>' + (errs ? '<ul class="ye-errs">' + errs + '</ul>' : ''));
          else result('e', '<div class="yb-note ok">' + icon('circle-check', 16) + '<span>' + esc(sprintf(/* translators: 1: exams 2: questions 3: files */ __('%1$d exams, %2$d questions and %3$d files imported.', 'yalla-exams'), (d.exams || []).length, +d.questions || 0, +d.media || 0)) + '</span></div>' +
            ((d.exams || []).length ? '<ul class="ye-made">' + d.exams.map(function (x) { return '<li><a class="yb-link" href="' + esc(K.sameSite(x.url)) + '">' + esc(x.title) + '</a></li>'; }).join('') + '</ul>' : '') + (errs ? '<ul class="ye-errs">' + errs + '</ul>' : ''));
        }).catch(function (er) { a.disabled = false; result(attr, ''); K.fail(er); });
      }
    });
  }

  /* ============================================================ exams list */

  var list = document.querySelector('[data-ye-list]');
  if (list) examsList(list);

  function examsList(root) {
    var picked = {};
    function bar() {
      var ids = Object.keys(picked), b = $('[data-ye-bulk]', root); if (!b) return;
      b.hidden = !ids.length;
      $('[data-ye-bulk-n]', root).textContent = sprintf(_n('%d ticked', '%d ticked', ids.length, 'yalla-exams'), ids.length);
      var all = $('[data-ye-all]', root), boxes = $$('[data-ye-pick]', root); if (all) { var on = boxes.filter(function (x) { return x.checked; }).length; all.checked = on && on === boxes.length; all.indeterminate = on > 0 && on < boxes.length; }
    }
    function openExam(id) { var u = new URL(B.examUrl, window.location.href); u.searchParams.set('id', String(parseInt(id, 10))); K.go(u.toString()); }
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-ye-pick')) { if (t.checked) picked[t.value] = 1; else delete picked[t.value]; t.closest('tr').classList.toggle('on', t.checked); bar(); }
      if (t.hasAttribute('data-ye-all')) { $$('[data-ye-pick]', root).forEach(function (x) { x.checked = t.checked; x.closest('tr').classList.toggle('on', t.checked); if (t.checked) picked[x.value] = 1; else delete picked[x.value]; }); bar(); }
    });
    root.addEventListener('click', function (e) {
      var n = e.target.closest('[data-ye-new]');
      if (n) { n.disabled = true; api('POST', 'exams', B.course ? { course: B.course } : {}).then(function (d) { openExam(d.id); }).catch(function (er) { n.disabled = false; K.fail(er); }); return; }
      if (e.target.closest('[data-ye-quick]')) { quick(); return; }
      if (e.target.closest('[data-ye-gen]')) { generator({ onDone: function () { toast(__('Saved to the question bank. Add them to an exam from “From bank”.', 'yalla-exams')); } }); return; }
      var a = e.target.closest('[data-ye-act]');
      if (a) {
        var act = a.getAttribute('data-ye-act'), id = parseInt(a.getAttribute('data-id'), 10);
        if (a.getAttribute('data-ask') && !window.confirm(a.getAttribute('data-ask'))) return;
        a.disabled = true;
        var req = act === 'duplicate' ? api('POST', 'exams/' + id + '/duplicate') : (act === 'trash' ? api('DELETE', 'exams/' + id) : api('POST', 'exams/bulk', { action: act, ids: [id] }));
        req.then(function (d) { if (act === 'duplicate') openExam(d.id); else window.location.reload(); }).catch(function (er) { a.disabled = false; K.fail(er); });
        return;
      }
      var b = e.target.closest('[data-ye-do]');
      if (b) {
        var ids = Object.keys(picked).map(Number), doit = b.getAttribute('data-ye-do');
        if (!ids.length) return;
        var body = { action: doit, ids: ids };
        if (doit === 'category') body.category = +$('[data-ye-bulk-cat]', root).value;
        if (doit === 'delete' && !window.confirm(sprintf(_n('Delete %d exam for good? Its results are kept, but the exam can’t be brought back.', 'Delete %d exams for good? Their results are kept, but the exams can’t be brought back.', ids.length, 'yalla-exams'), ids.length))) return;
        if (doit === 'trash' && !window.confirm(sprintf(_n('Move %d exam to the trash?', 'Move %d exams to the trash?', ids.length, 'yalla-exams'), ids.length))) return;
        b.disabled = true;
        api('POST', 'exams/bulk', body).then(function () { window.location.reload(); }).catch(function (er) { b.disabled = false; K.fail(er); });
      }
    });

    // The quick exam: a title, a few settings and the questions, in one go.
    function quick() {
      var qs = [], uid = 0;
      function blank(type) { uid++; return { k: uid, type: type || 'single', content: '', answers: [{ text: '', correct: true }, { text: '', correct: false }, { text: '', correct: false }], correct: 'true', accepted: '', points: 1 }; }
      qs.push(blank());
      var m = K.modal(__('Quick exam', 'yalla-exams'),
        '<div class="ye-quick"><div class="ye-steps" aria-hidden="true"><span class="on">1</span><span>2</span><span>3</span></div>' +
        '<div data-qs="1"><div class="yb-f"><label class="yb-lab" for="ye-qt">' + esc(__('Exam title', 'yalla-exams')) + '</label><input id="ye-qt" class="yb-in yb-in-title" maxlength="200" placeholder="' + esc(__('e.g. Chapter 3 quiz', 'yalla-exams')) + '"></div>' +
          '<div class="yb-f"><label class="yb-lab" for="ye-qd">' + esc(__('Description', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><textarea id="ye-qd" class="yb-in" rows="2"></textarea></div>' +
          '<div class="ye-two"><div class="yb-f"><label class="yb-lab" for="ye-qc">' + esc(__('Exam category', 'yalla-exams')) + '</label><select id="ye-qc" class="yb-in">' + catOpts(0, __('None', 'yalla-exams'), B.examCats, function (c) { return c.name; }) + '</select></div>' +
          '<div class="yb-f"><label class="yb-lab" for="ye-qq">' + esc(__('Save new questions in', 'yalla-exams')) + '</label><select id="ye-qq" class="yb-in">' + catOpts(0, __('No category', 'yalla-exams'), B.cats) + '</select></div></div></div>' +
        '<div data-qs="2" hidden><div data-qlist></div><div class="ye-rwbtns">' + ['single', 'multiple', 'true_false', 'short_text'].map(function (t) { var ty = (B.types || []).filter(function (x) { return x.k === t; })[0]; return ty ? '<button type="button" class="yb-btn sm" data-qadd="' + t + '">' + icon(ty.icon, 15) + esc(ty.label) + '</button>' : ''; }).join('') + '</div></div>' +
        '<div data-qs="3" hidden><div class="ye-g3">' +
          '<div class="yb-f"><label class="yb-lab" for="ye-qtl">' + esc(__('Time limit (minutes)', 'yalla-exams')) + '</label><input id="ye-qtl" class="yb-in" type="number" min="0" value="0"></div>' +
          '<div class="yb-f"><label class="yb-lab" for="ye-qpm">' + esc(__('Pass mark (%)', 'yalla-exams')) + '</label><input id="ye-qpm" class="yb-in" type="number" min="0" max="100" value="50"></div>' +
          '<div class="yb-f"><label class="yb-lab" for="ye-qma">' + esc(__('Attempts (0 = unlimited)', 'yalla-exams')) + '</label><input id="ye-qma" class="yb-in" type="number" min="0" value="0"></div></div>' +
          '<div class="ye-sw"><label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-qsh"><span>' + esc(__('Shuffle questions', 'yalla-exams')) + '</span></label>' +
          '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-qsa"><span>' + esc(__('Shuffle answers', 'yalla-exams')) + '</span></label>' +
          '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-qif"><span>' + esc(__('Show right or wrong after each answer', 'yalla-exams')) + '</span></label>' +
          '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-qli" checked><span>' + esc(__('Signed-in students only', 'yalla-exams')) + '</span></label>' +
          '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" id="ye-qdr"><span>' + esc(__('Save as a draft', 'yalla-exams')) + '</span></label></div></div>' +
        '</div>',
        '<span class="yb-mut sm" data-qmsg></span><button type="button" class="yb-btn" data-qback hidden>' + esc(__('Back', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-qnext>' + esc(__('Next', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-qmake hidden>' + esc(__('Create exam', 'yalla-exams')) + '</button>', true);
      var stp = 1;
      function qHtml(q, i) {
        var ty = (B.types || []).filter(function (x) { return x.k === q.type; })[0] || { label: q.type, icon: 'file' }, body = '';
        if (q.type === 'single' || q.type === 'multiple') body = '<div class="ye-qa">' + q.answers.map(function (a, j) { return '<div class="ye-qar"><button type="button" class="ye-ok' + (a.correct ? ' on' : '') + (q.type === 'single' ? ' round' : '') + '" role="' + (q.type === 'single' ? 'radio' : 'checkbox') + '" aria-checked="' + !!a.correct + '" data-qok="' + i + ',' + j + '" aria-label="' + esc(__('Correct answer', 'yalla-exams')) + '">' + icon('check', 14) + '</button><input class="yb-in" data-qan="' + i + ',' + j + '" value="' + esc(a.text) + '" placeholder="' + esc(sprintf(__('Answer %d', 'yalla-exams'), j + 1)) + '" aria-label="' + esc(sprintf(__('Answer %d', 'yalla-exams'), j + 1)) + '">' + (q.answers.length > 2 ? '<button type="button" class="yb-ib sm" data-qarm="' + i + ',' + j + '" aria-label="' + esc(__('Remove answer', 'yalla-exams')) + '">' + icon('x', 14) + '</button>' : '') + '</div>'; }).join('') + '<button type="button" class="yb-link" data-qaadd="' + i + '">' + icon('plus', 14) + esc(__('Add answer', 'yalla-exams')) + '</button></div>';
        if (q.type === 'true_false') body = K.seg('data-qtf="' + i + '"', [['true', __('True', 'yalla-exams')], ['false', __('False', 'yalla-exams')]], q.correct);
        if (q.type === 'short_text') body = '<input class="yb-in" data-qacc="' + i + '" value="' + esc(q.accepted) + '" placeholder="' + esc(__('Accepted answers, separated by commas', 'yalla-exams')) + '" aria-label="' + esc(__('Accepted answers', 'yalla-exams')) + '">';
        return '<div class="ye-qq" data-qi="' + i + '"><div class="ye-qq-hd"><span class="yl-tag">' + icon(ty.icon, 13) + esc(ty.label) + '</span><b>' + (i + 1) + '</b><input class="yb-in ye-xs" type="number" min="0" step="0.5" data-qpts="' + i + '" value="' + esc(q.points) + '" aria-label="' + esc(__('Points', 'yalla-exams')) + '" title="' + esc(__('Points', 'yalla-exams')) + '"><button type="button" class="yb-ib sm" data-qrm="' + i + '" aria-label="' + esc(__('Remove question', 'yalla-exams')) + '"' + (qs.length > 1 ? '' : ' disabled') + '>' + icon('trash-2', 15) + '</button></div>' +
          '<textarea class="yb-in" rows="2" data-qtx="' + i + '" placeholder="' + esc(__('Write the question', 'yalla-exams')) + '" aria-label="' + esc(sprintf(__('Question %d', 'yalla-exams'), i + 1)) + '">' + esc(q.content) + '</textarea>' + body + '</div>';
      }
      function drawQs() { $('[data-qlist]', m).innerHTML = qs.map(qHtml).join(''); }
      function goStep(n) {
        stp = n; $$('[data-qs]', m).forEach(function (x) { x.hidden = +x.getAttribute('data-qs') !== n; });
        $$('.ye-steps span', m).forEach(function (x, i) { x.classList.toggle('on', i < n); });
        $('[data-qback]', m).hidden = n === 1; $('[data-qnext]', m).hidden = n === 3; $('[data-qmake]', m).hidden = n !== 3;
        if (n === 2) drawQs();
      }
      function pair(s) { var p = String(s).split(','); return [+p[0], +p[1]]; }
      m.addEventListener('input', function (e) {
        var t = e.target, v;
        if ((v = t.getAttribute('data-qtx')) !== null) qs[+v].content = t.value;
        if ((v = t.getAttribute('data-qan')) !== null) { var p = pair(v); qs[p[0]].answers[p[1]].text = t.value; }
        if ((v = t.getAttribute('data-qacc')) !== null) qs[+v].accepted = t.value;
        if ((v = t.getAttribute('data-qpts')) !== null) qs[+v].points = Math.max(0, parseFloat(t.value) || 0);
        t.classList.remove('yb-invalid');
      });
      m.addEventListener('click', function (e) {
        var t = e.target, b;
        if ((b = t.closest('[data-qadd]'))) { qs.push(blank(b.getAttribute('data-qadd'))); drawQs(); var last = $$('[data-qtx]', m).pop(); if (last) last.focus(); return; }
        if ((b = t.closest('[data-qrm]'))) { qs.splice(+b.getAttribute('data-qrm'), 1); drawQs(); return; }
        if ((b = t.closest('[data-qok]'))) { var p = pair(b.getAttribute('data-qok')), q = qs[p[0]]; if (q.type === 'single') q.answers.forEach(function (a, j) { a.correct = j === p[1]; }); else q.answers[p[1]].correct = !q.answers[p[1]].correct; drawQs(); return; }
        if ((b = t.closest('[data-qaadd]'))) { qs[+b.getAttribute('data-qaadd')].answers.push({ text: '', correct: false }); drawQs(); return; }
        if ((b = t.closest('[data-qarm]'))) { var p2 = pair(b.getAttribute('data-qarm')); qs[p2[0]].answers.splice(p2[1], 1); drawQs(); return; }
        if ((b = t.closest('[data-qtf]'))) { qs[+b.getAttribute('data-qtf')].correct = b.getAttribute('data-v'); drawQs(); return; }
        if (t.closest('[data-qback]')) { goStep(stp - 1); return; }
        if (t.closest('[data-qnext]')) {
          if (stp === 1 && !$('#ye-qt', m).value.trim()) { $('#ye-qt', m).classList.add('yb-invalid'); $('#ye-qt', m).focus(); return; }
          if (stp === 2) { var bad = qs.map(function (q, i) { return q.content.trim() ? -1 : i; }).filter(function (i) { return i >= 0; })[0]; if (bad !== undefined) { var el = $('[data-qtx="' + bad + '"]', m); el.classList.add('yb-invalid'); el.focus(); return; } }
          goStep(stp + 1); return;
        }
        if (t.closest('[data-qmake]')) {
          var out = qs.map(function (q) {
            var r = { type: q.type, content: '<p>' + esc(q.content.trim()) + '</p>', points: q.points, category_id: +$('#ye-qq', m).value, status: 'publish', answers: [], settings: {} };
            if (q.type === 'single' || q.type === 'multiple') r.answers = q.answers.filter(function (a) { return a.text.trim(); }).map(function (a) { return { text: a.text.trim(), correct: !!a.correct }; });
            if (q.type === 'true_false') r.settings.correct = q.correct;
            if (q.type === 'short_text') r.settings.accepted = q.accepted.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
            return r;
          });
          var btn = $('[data-qmake]', m); btn.disabled = true;
          api('POST', 'quick', {
            title: $('#ye-qt', m).value.trim(), content: $('#ye-qd', m).value.trim() ? '<p>' + esc($('#ye-qd', m).value.trim()) + '</p>' : '', category: +$('#ye-qc', m).value, qcat: +$('#ye-qq', m).value, course: B.course || 0,
            status: $('#ye-qdr', m).checked ? 'draft' : 'publish', questions: out,
            settings: { time_limit: Math.max(0, parseInt($('#ye-qtl', m).value, 10) || 0), pass_mark: Math.max(0, Math.min(100, parseInt($('#ye-qpm', m).value, 10) || 0)), max_attempts: Math.max(0, parseInt($('#ye-qma', m).value, 10) || 0), shuffle_questions: $('#ye-qsh', m).checked, shuffle_answers: $('#ye-qsa', m).checked, instant_feedback: $('#ye-qif', m).checked, logged_in_only: $('#ye-qli', m).checked }
          }).then(function (d) { K.closeModal(); toast(__('Exam created', 'yalla-exams')); openExam(d.id); })
            .catch(function (er) {
              btn.disabled = false; K.fail(er);
              var f = er && er.data && er.data.field;
              if (f === 'title') { goStep(1); $('#ye-qt', m).classList.add('yb-invalid'); }
              else if (f && /^q\d+$/.test(f)) { goStep(2); var el2 = $('[data-qtx="' + f.slice(1) + '"]', m); if (el2) { el2.classList.add('yb-invalid'); el2.focus(); } }
            });
        }
      });
    }
  }
})();
