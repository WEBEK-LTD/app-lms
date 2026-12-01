/* Yalla LMS Exam Builder and Question Bank (Yalla Admin › exam, Yalla Admin › bank).
 * Boot data: window.yallaExamBuilder (templates/admin/exam.php, question-bank.php).
 * Questions save to the bank as soon as they're saved in the editor; the exam's
 * question list saves itself after each change; settings save with "Save exam". */
(function () {
  'use strict';
  var B = window.yallaExamBuilder;
  if (!B || typeof B !== 'object') return;
  var host = document.getElementById(B.mode === 'bank' ? 'yl-bank' : 'yl-exam-builder');
  if (!host) return;

  var i18n = window.wp && wp.i18n;
  var __ = i18n ? i18n.__ : function (s) { return s; };
  var _n = i18n ? i18n._n : function (a, b, n) { return n === 1 ? a : b; };
  var sprintf = i18n ? i18n.sprintf : function (s) { var a = arguments, i = 1; return String(s).replace(/%(\d\$)?[sd]/g, function () { return a[i++]; }); };

  /* ------------------------------------------------------------- helpers */

  // Icon paths come from the plugin's own icon set (includes/icons.php).
  function icon(n, s) { var sz = s || 18; return '<svg class="yl-ic" width="' + sz + '" height="' + sz + '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">' + ((B.icons || {})[n] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || host).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || host).querySelectorAll(sel)); }
  function clone(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
  // Titles, hints and messages are plain text from these inputs (and sanitize_text_field on the server): shown as they are, escaped. Nothing is parsed as HTML.
  function txt(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function fmt(n) { n = Math.round(num(n) * 100) / 100; return String(n); }
  var BAD = { __proto__: 1, constructor: 1, prototype: 1 };
  function setPath(obj, path, v) {
    var ks = String(path).split('.');
    for (var i = 0; i < ks.length; i++) if (Object.prototype.hasOwnProperty.call(BAD, ks[i]) || ks[i] === '__proto__') return;
    var o = obj;
    for (var j = 0; j < ks.length - 1; j++) {
      if (!Object.prototype.hasOwnProperty.call(o, ks[j]) || o[ks[j]] == null || typeof o[ks[j]] !== 'object') o[ks[j]] = {};
      o = o[ks[j]];
    }
    o[ks[ks.length - 1]] = v;
  }
  function getPath(obj, path) { return String(path).split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj); }
  // Only pages of this site, over http(s).
  function sameSite(u) {
    try { var x = new URL(String(u || ''), window.location.href); return x.origin === window.location.origin && /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
  }
  function httpUrl(u) {
    try { var x = new URL(String(u || ''), window.location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
  }
  function lines(v) { return String(v || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  // Settings › Exams › Personality keywords: A, B, C… up to the number set there (0 = off).
  var KW = Math.max(0, Math.min(26, +((B.defaults || {}).keywords) || 0));
  function kwSelect(attrs, cur, label, none) {
    var h = '<select class="yb-in ye-kw" ' + attrs + ' aria-label="' + esc(label) + '"><option value="">' + esc(none) + '</option>';
    for (var k = 0; k < KW; k++) { var L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.charAt(k); h += '<option value="' + L + '"' + (cur === L ? ' selected' : '') + '>' + L + '</option>'; }
    return h + '</select>';
  }

  function api(method, path, body) {
    return fetch(B.rest + path, {
      method: method, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': B.nonce },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) { d = d || {}; d.status = r.status; throw d; } return d; }, function () { throw { message: __('The site sent an unexpected answer. Try again.', 'yalla-lms') }; }); });
  }

  var toastT;
  function toast(msg, bad) {
    var t = document.querySelector('.yb-toast');
    if (!t) { t = document.createElement('div'); t.className = 'yb-toast'; (document.querySelector('.yl-root') || document.body).appendChild(t); }
    t.textContent = msg; t.className = 'yb-toast show' + (bad ? ' bad' : '');
    t.setAttribute('role', bad ? 'alert' : 'status');
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'yb-toast'; }, bad ? 6000 : 2600);
  }

  function media(opts, done) {
    if (!window.wp || !wp.media) { toast(__('The media library could not load.', 'yalla-lms'), true); return; }
    var f = wp.media({ title: opts.title, library: opts.type ? { type: opts.type } : {}, multiple: false, button: { text: __('Use this', 'yalla-lms') } });
    f.on('select', function () { var a = f.state().get('selection').first().toJSON(); done({ id: a.id, url: (a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url) }); });
    f.open();
  }

  function modal(title, body, actions, wide) {
    closeModal();
    var m = document.createElement('div');
    m.className = 'yb-modal ye-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', title);
    m.innerHTML = '<div class="yb-modal-in' + (wide ? ' wide' : '') + '"><header><b>' + esc(title) + '</b><button type="button" class="yb-ib" data-close aria-label="' + esc(__('Close', 'yalla-lms')) + '">' + icon('x', 18) + '</button></header><div class="yb-modal-body">' + body + '</div><footer>' + actions + '</footer></div>';
    (document.querySelector('.yl-root') || document.body).appendChild(m);
    m.addEventListener('mousedown', function (e) { if (e.target === m) closeModal(); });
    m.querySelector('[data-close]').addEventListener('click', closeModal);
    var first = m.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea'); if (first) setTimeout(function () { first.focus(); }, 30);
    return m;
  }
  function closeModal() { var m = document.querySelector('.ye-modal'); if (m) m.remove(); }

  function seg(attr, options, cur, extra) {
    return '<div class="yb-seg ye-seg" role="radiogroup">' + options.map(function (o) {
      var on = String(cur) === String(o[0]);
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" ' + attr + ' data-v="' + esc(o[0]) + '"' + (extra || '') + '>' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }

  var T = {};
  (B.types || []).forEach(function (t) { T[t.k] = t; });
  function typeLabel(k) { return T[k] ? T[k].label : k; }
  var CHOICE = ['single', 'multiple', 'dropdown'];
  function isChoice(t) { return CHOICE.indexOf(t) !== -1; }

  var CATS = B.cats || [];
  function catPath(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === +id) return CATS[i].path; return ''; }
  function catOptions(cur, first, counts) {
    return (first ? '<option value="0">' + esc(first) + '</option>' : '') + CATS.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (+cur === c.id ? ' selected' : '') + '>' + esc(c.path + (counts ? ' (' + treeCount(c.id) + ')' : '')) + '</option>';
    }).join('');
  }
  // Questions in a category and all its sub-categories.
  function treeCount(id, depth) {
    if ((depth || 0) > 12) return 0;
    return CATS.reduce(function (a, c) { return a + (c.id === id ? (c.count || 0) : (c.parent === id ? treeCount(c.id, (depth || 0) + 1) : 0)); }, 0);
  }
  function reloadCats() { return api('GET', 'question-cats').then(function (d) { CATS = d || []; return CATS; }); }

  // Drag to reorder rows inside a list. onMove(from, to).
  function sortable(list, rowSel, onMove) {
    var from = null;
    $$(rowSel, list).forEach(function (row) {
      row.addEventListener('dragstart', function (e) {
        if (e.target.closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); return; }
        from = +row.getAttribute('data-i'); row.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(from)); e.stopPropagation();
      });
      row.addEventListener('dragend', function () { row.classList.remove('dragging'); marks(); from = null; });
      row.addEventListener('dragover', function (e) {
        if (from === null) return; e.preventDefault(); e.stopPropagation(); marks();
        var r = row.getBoundingClientRect(); row.classList.add(e.clientY < r.top + r.height / 2 ? 'drop-before' : 'drop-after');
      });
      row.addEventListener('drop', function (e) {
        if (from === null) return; e.preventDefault(); e.stopPropagation();
        var to = +row.getAttribute('data-i'), r = row.getBoundingClientRect();
        if (e.clientY >= r.top + r.height / 2) to++;
        if (to > from) to--;
        var f = from; from = null; marks();
        if (to !== f) onMove(f, to);
      });
    });
    function marks() { $$('.drop-before,.drop-after', list).forEach(function (x) { x.classList.remove('drop-before', 'drop-after'); }); }
  }
  function move(arr, from, to) { var x = arr.splice(from, 1)[0]; arr.splice(to, 0, x); }

  /* ===================================================== question editor */

  var uid = 0;
  function newAnswerId() { uid++; return 'n' + (Date.now() % 1e7).toString(36) + uid; }

  function blankQuestion(type, cat) {
    type = T[type] ? type : 'single';
    var q = { id: 0, type: type, title: '', content: '', points: 1, category_id: +cat || +(B.defaults && B.defaults.cat) || 0, tags: '', status: 'publish', answers: [], settings: { case_sensitive: !!(B.defaults && B.defaults.case), partial: true }, media: {}, can_edit: true };
    shape(q, null);
    return q;
  }

  // Makes the answers / settings fit the type (after a type change).
  function shape(q, prev) {
    var t = q.type, s = q.settings = q.settings || {};
    var n = Math.max(2, (B.defaults && B.defaults.answers) || 4);
    if (isChoice(t)) {
      if (prev === 'ordering' || prev === 'matching' || !isChoice(prev)) {
        q.answers = (q.answers || []).map(function (a) { return { id: a.id || newAnswerId(), text: a.text != null ? a.text : (a.left || ''), image: a.image || 0, correct: false, points: null }; });
      }
      while (q.answers.length < 2 || (!prev && q.answers.length < n)) q.answers.push({ id: newAnswerId(), text: '', image: 0, correct: false, points: null });
      if (t !== 'multiple') { var seen = false; q.answers.forEach(function (a) { if (a.correct) { if (seen) a.correct = false; seen = true; } }); }
    } else if (t === 'ordering') {
      q.answers = (q.answers || []).map(function (a) { return { id: a.id || newAnswerId(), text: a.text != null ? a.text : (a.left || ''), image: a.image || 0 }; });
      while (q.answers.length < 3) q.answers.push({ id: newAnswerId(), text: '', image: 0 });
    } else if (t === 'matching') {
      q.answers = (q.answers || []).map(function (a) { return { id: a.id || newAnswerId(), left: a.left != null ? a.left : txt(a.text || ''), right: a.right || '', left_image: a.left_image || 0, right_image: a.right_image || 0 }; });
      while (q.answers.length < 3) q.answers.push({ id: newAnswerId(), left: '', right: '', left_image: 0, right_image: 0 });
      s.distractors = s.distractors || [];
    } else {
      q.answers = [];
    }
    if (t === 'true_false' && s.correct !== 'true' && s.correct !== 'false') s.correct = 'true';
    if ((t === 'number' || t === 'date') && prev && prev !== t) s.correct = '';
    if (t === 'rating' || t === 'info') q.points = 0; else if (!q.points && prev && (prev === 'rating' || prev === 'info')) q.points = 1;
    if (t === 'rating') { s.scale = s.scale || 5; s.scale_style = s.scale_style === 'numbers' ? 'numbers' : 'stars'; }
    if (t === 'file_upload') { s.file_types = s.file_types && s.file_types.length ? s.file_types : ['pdf', 'jpg', 'png']; s.max_mb = s.max_mb || 10; }
    if (t === 'fill_blanks' || t === 'fill_dropdown') s.blanks = s.blanks && !Array.isArray(s.blanks) ? s.blanks : {};
    return q;
  }

  function blankKeys(html) {
    var out = [], re = /\{blank_(\d+)\}/g, m, txt = String(html || '');
    while ((m = re.exec(txt))) { var k = 'blank_' + m[1]; if (out.indexOf(k) === -1) out.push(k); }
    return out;
  }

  /**
   * A question editor in `box`. opts: title, onSaved(q, how), onClose(), onCopy(q).
   * Returns the editor state { q, dirty, save(how), destroy() }.
   */
  function Editor(box, q, opts) {
    var E = { q: shape(clone(q), q.type), dirty: false, box: box, opts: opts || {}, busy: false };
    E.ro = B.readOnly || q.can_edit === false;
    E.mediaUrls = clone(q.media || {}) || {};

    function draw() {
      var q = E.q, t = q.type, s = q.settings;
      var scored = T[t] && T[t].scored && t !== 'rating';
      var h = '<div class="ye-ed' + (E.ro ? ' ro' : '') + '">' +
        '<div class="ye-ed-hd"><div class="ye-ed-tt"><b>' + esc(E.opts.title || (q.id ? __('Question', 'yalla-lms') : __('New question', 'yalla-lms'))) + '</b>' + (q.id && q.used_in > 1 ? '<span class="yb-mut sm">' + esc(sprintf(/* translators: %d: number of exams */ __('Used in %d exams', 'yalla-lms'), q.used_in)) + '</span>' : '') + '</div>' +
          '<label class="ye-cat">' + icon('layers', 16) + '<select data-q="category_id" data-t="int" aria-label="' + esc(__('Category', 'yalla-lms')) + '">' + catOptions(q.category_id, __('No category', 'yalla-lms')) + '</select></label>' +
          (E.opts.onClose ? '<button type="button" class="yb-ib" data-e="close" aria-label="' + esc(__('Close the editor', 'yalla-lms')) + '">' + icon('x', 18) + '</button>' : '') +
        '</div>' +
        (E.ro && !B.readOnly ? '<div class="ye-ro">' + icon('lock', 16) + '<span>' + esc(__('This question belongs to another instructor. Make a copy to change it.', 'yalla-lms')) + '</span>' + (E.opts.onCopy ? '<button type="button" class="yb-btn sm" data-e="copy">' + icon('copy', 15) + esc(__('Make a copy', 'yalla-lms')) + '</button>' : '') + '</div>' : '') +
        '<div class="ye-types" role="radiogroup" aria-label="' + esc(__('Question type', 'yalla-lms')) + '">' + (B.types || []).map(function (ty) {
          var on = ty.k === t, lab = ty.k === t && isChoice(t) && s.layout === 'images' ? __('Image choice', 'yalla-lms') : ty.label;
          return '<button type="button" role="radio" aria-checked="' + on + '" class="ye-ty' + (on ? ' on' : '') + '" data-type="' + esc(ty.k) + '">' + icon(ty.icon, 16) + '<span>' + esc(lab) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="ye-fb">' +
          '<div class="ye-f" data-field="content"><div class="ye-rte">' +
            '<div class="ye-rte-bar">' + [['bold', 'bold'], ['italic', 'italic'], ['underline', 'underline'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered'], ['link', 'link'], ['image', 'image']].map(function (b) { return '<button type="button" data-cmd="' + b[0] + '" aria-label="' + esc(b[0]) + '">' + icon(b[1], 16) + '</button>'; }).join('') +
              (t === 'fill_blanks' || t === 'fill_dropdown' ? '<button type="button" class="ye-insb" data-e="blank">' + icon('plus', 15) + esc(__('Blank', 'yalla-lms')) + '</button>' : '') + '</div>' +
            '<div class="ye-rte-area" contenteditable="' + (E.ro ? 'false' : 'true') + '" data-qhtml role="textbox" aria-multiline="true" aria-label="' + esc(__('Question', 'yalla-lms')) + '" data-ph="' + esc(t === 'info' ? __('A note shown between questions, for example “Part 2: reading”.', 'yalla-lms') : (t === 'fill_blanks' || t === 'fill_dropdown' ? __('Write the sentence and press “Blank” where a word is missing.', 'yalla-lms') : __('Write the question…', 'yalla-lms'))) + '"></div>' +
          '</div></div>' +
          imageRow() +
          typeBlock() +
          (scored || t === 'multiple' ? '<div class="ye-g3">' +
            (scored ? '<div class="ye-f" data-field="points"><label class="ye-lbl" for="ye-pts">' + esc(__('Points', 'yalla-lms')) + '</label><input id="ye-pts" class="yb-in" type="number" min="0" step="0.5" data-q="points" data-t="num" value="' + esc(fmt(q.points)) + '"' + (s.no_score ? ' disabled' : '') + '></div>' : '') +
            (partialApplies(t) ? '<div class="ye-f"><span class="ye-lbl">' + esc(__('Scoring', 'yalla-lms')) + '</span><select class="yb-in" data-q="settings.partial" data-t="bool01"><option value="1"' + (s.partial !== false ? ' selected' : '') + '>' + esc(__('Partial credit', 'yalla-lms')) + '</option><option value="0"' + (s.partial === false ? ' selected' : '') + '>' + esc(__('All or nothing', 'yalla-lms')) + '</option></select></div>' : '') +
            (t === 'multiple' ? '<div class="ye-f"><span class="ye-lbl">' + esc(__('Selections', 'yalla-lms')) + '</span><div class="ye-minmax"><input class="yb-in" type="number" min="0" data-q="settings.min_select" data-t="int" value="' + esc(s.min_select || '') + '" placeholder="' + esc(__('min', 'yalla-lms')) + '" aria-label="' + esc(__('Fewest choices', 'yalla-lms')) + '"><input class="yb-in" type="number" min="0" data-q="settings.max_select" data-t="int" value="' + esc(s.max_select || '') + '" placeholder="' + esc(__('max', 'yalla-lms')) + '" aria-label="' + esc(__('Most choices', 'yalla-lms')) + '"></div></div>' : '') +
          '</div>' : '') +
          (t !== 'info' ? '<div class="ye-two">' +
            '<div class="ye-f"><label class="ye-lbl" for="ye-hint">' + esc(__('Hint', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-lms')) + '</span></label><input id="ye-hint" class="yb-in" data-q="settings.hint" value="' + esc(txt(s.hint)) + '" placeholder="' + esc(__('Shown when the student asks for it', 'yalla-lms')) + '"></div>' +
            '<div class="ye-f"><label class="ye-lbl" for="ye-tags">' + esc(__('Tags', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-lms')) + '</span></label><input id="ye-tags" class="yb-in" data-q="tags" value="' + esc(q.tags) + '" placeholder="' + esc(__('e.g. cells, energy', 'yalla-lms')) + '"></div>' +
          '</div>' +
          '<div class="ye-f"><label class="ye-lbl" for="ye-expl">' + esc(__('Explanation', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('shown in the review', 'yalla-lms')) + '</span></label><textarea id="ye-expl" class="yb-in" rows="2" data-q="settings.explanation">' + esc(txt(s.explanation)) + '</textarea></div>' +
          '<details class="ye-more"' + (s.right_msg || s.wrong_msg ? ' open' : '') + '><summary>' + icon('chevron-right', 16) + esc(__('More options', 'yalla-lms')) + '</summary><div class="ye-more-in">' +
            '<div class="ye-f"><label class="ye-lbl" for="ye-title">' + esc(__('Short title for lists', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-lms')) + '</span></label><input id="ye-title" class="yb-in" maxlength="250" data-q="title" value="' + esc(q.title) + '" placeholder="' + esc(__('Made from the question when empty', 'yalla-lms')) + '"></div>' +
            '<div class="ye-two"><div class="ye-f"><label class="ye-lbl" for="ye-rm">' + esc(__('Message when right', 'yalla-lms')) + '</label><input id="ye-rm" class="yb-in" data-q="settings.right_msg" value="' + esc(txt(s.right_msg)) + '"></div>' +
            '<div class="ye-f"><label class="ye-lbl" for="ye-wm">' + esc(__('Message when wrong', 'yalla-lms')) + '</label><input id="ye-wm" class="yb-in" data-q="settings.wrong_msg" value="' + esc(txt(s.wrong_msg)) + '"></div></div>' +
          '</div></details>' : '') +
          '<div class="ye-sw">' +
            (isChoice(t) ? sw('settings.shuffle', s.shuffle, __('Shuffle answers', 'yalla-lms')) : '') +
            (t !== 'info' ? sw('settings.required', s.required, __('Required', 'yalla-lms')) : '') +
            (t !== 'info' ? sw('settings.student_note', s.student_note, __('Student explanation', 'yalla-lms')) : '') +
            (t !== 'info' && t !== 'rating' ? sw('settings.no_score', s.no_score, __('No effect on score', 'yalla-lms')) : '') +
            sw('status', q.status !== 'draft', __('Published', 'yalla-lms'), 'status') +
          '</div>' +
          '<div class="ye-ed-ft"><span class="yb-mut sm" data-emsg></span>' +
            (E.ro ? '' : (E.opts.allowNew !== false ? '<button type="button" class="yb-btn ghost sm" data-e="save-new">' + esc(__('Save & new', 'yalla-lms')) + '</button>' : '') +
            (E.opts.onClose ? '<button type="button" class="yb-btn sm" data-e="save-close">' + esc(__('Save & close', 'yalla-lms')) + '</button>' : '') +
            '<button type="button" class="yb-btn pri sm" data-e="save">' + esc(__('Save question', 'yalla-lms')) + '</button>') +
          '</div>' +
        '</div></div>';
      box.innerHTML = h;
      var area = $('[data-qhtml]', box);
      // The question body is the site's own sanitised HTML (wp_kses_post on save).
      area.innerHTML = E.q.content || '';
      $$('.ye-alist', box).forEach(function (l) {
        sortable(l, '.ye-a', function (from, to) { move(E.q.answers, from, to); mark(); draw(); });
      });
      if (E.ro) $$('input,select,textarea,button:not([data-e=close]):not([data-e=copy])', box).forEach(function (x) { if (!x.closest('.ye-ed-hd') || x.matches('select')) x.disabled = true; });
    }

    function partialApplies(t) { return ['multiple', 'fill_blanks', 'fill_dropdown', 'matching', 'ordering'].indexOf(t) !== -1; }
    function sw(path, on, label, kind) { return '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" data-q="' + esc(path) + '" data-t="' + (kind === 'status' ? 'status' : 'bool') + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; }

    function thumb(id, attr, label) {
      var url = id && E.mediaUrls[id] ? httpUrl(E.mediaUrls[id]) : '';
      return url ? '<span class="ye-thumb"><img src="' + esc(url) + '" alt=""><button type="button" class="yb-ib sm" data-e="img-rm" ' + attr + ' aria-label="' + esc(__('Remove image', 'yalla-lms')) + '">' + icon('x', 14) + '</button></span>'
        : '<button type="button" class="yb-ib" data-e="img" ' + attr + ' aria-label="' + esc(label || __('Add image', 'yalla-lms')) + '">' + icon('image', 17) + '</button>';
    }
    function imageRow() {
      var id = +E.q.settings.image || 0;
      return '<div class="ye-qimg">' + (id ? thumb(id, 'data-img="q"') + '<span class="yb-mut sm">' + esc(__('Question image', 'yalla-lms')) + '</span>' : '<button type="button" class="yb-link" data-e="img" data-img="q">' + icon('image', 15) + esc(__('Add an image to the question', 'yalla-lms')) + '</button>') + '</div>';
    }

    function typeBlock() {
      var q = E.q, t = q.type, s = q.settings;
      if (isChoice(t)) {
        var multi = t === 'multiple';
        return '<div class="ye-f" data-field="answers"><span class="ye-lbl">' + esc(multi ? __('Answers — tick every correct answer · points per answer optional', 'yalla-lms') : __('Answers — tick the correct answer · points per answer optional', 'yalla-lms')) + '</span>' +
          '<div class="ye-alist">' + q.answers.map(function (a, i) {
            return '<div class="ye-a" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span>' +
              '<button type="button" class="ye-ok' + (a.correct ? ' on' : '') + (multi ? '' : ' round') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + !!a.correct + '" data-e="ok" data-i="' + i + '" aria-label="' + esc(__('Correct answer', 'yalla-lms')) + '">' + icon('check', 14) + '</button>' +
              '<input class="yb-in" data-af="text" data-i="' + i + '" value="' + esc(a.text) + '" placeholder="' + esc(sprintf(/* translators: %d: answer number */ __('Answer %d', 'yalla-lms'), i + 1)) + '" aria-label="' + esc(sprintf(/* translators: %d: answer number */ __('Answer %d', 'yalla-lms'), i + 1)) + '">' +
              '<input class="yb-in ye-w" type="number" step="0.5" data-af="points" data-i="' + i + '" value="' + esc(a.points == null ? '' : fmt(a.points)) + '" placeholder="' + esc(__('pts', 'yalla-lms')) + '" aria-label="' + esc(__('Points for this answer', 'yalla-lms')) + '">' +
              (KW ? kwSelect('data-af="keyword" data-i="' + i + '"', a.keyword || '', __('Keyword for this answer', 'yalla-lms'), '—') : '') +
              thumb(+a.image || 0, 'data-img="a" data-i="' + i + '"') +
              '<button type="button" class="yb-ib" data-e="ans-rm" data-i="' + i + '" aria-label="' + esc(__('Remove answer', 'yalla-lms')) + '">' + icon('trash-2', 17) + '</button></div>';
          }).join('') + '</div>' +
          '<div class="ye-arow"><button type="button" class="yb-btn sm" data-e="ans-add">' + icon('plus', 15) + esc(__('Add answer', 'yalla-lms')) + '</button>' +
          (t !== 'dropdown' ? '<span class="ye-showas"><span class="yb-mut sm">' + esc(__('Show as', 'yalla-lms')) + '</span>' + seg('data-qseg="settings.layout"', [['list', __('List', 'yalla-lms')], ['grid', __('Grid', 'yalla-lms')], ['images', __('Images', 'yalla-lms')]], s.layout || 'list') + '</span>' : '') + '</div></div>';
      }
      if (t === 'true_false') {
        return '<div class="ye-f"><span class="ye-lbl">' + esc(__('Correct answer', 'yalla-lms')) + '</span>' + seg('data-qseg="settings.correct"', [['true', __('True', 'yalla-lms')], ['false', __('False', 'yalla-lms')]], s.correct) + '</div>';
      }
      if (t === 'short_text' || t === 'long_text') {
        return '<div class="ye-f" data-field="accepted"><label class="ye-lbl" for="ye-acc">' + esc(__('Accepted answers — one per line', 'yalla-lms')) + '</label>' +
          '<textarea id="ye-acc" class="yb-in" rows="3" data-q="settings.accepted" data-t="lines" placeholder="' + esc(t === 'long_text' ? __('Leave empty to grade it by hand', 'yalla-lms') : __('e.g. cell membrane', 'yalla-lms')) + '">' + esc((s.accepted || []).join('\n')) + '</textarea>' +
          (t === 'long_text' ? '<span class="yb-hint">' + icon('info', 15) + esc(__('With no accepted answers, this question waits for you to grade it.', 'yalla-lms')) + '</span>' : '') + '</div>' +
          '<div class="ye-g3"><div class="ye-f"><label class="ye-lbl" for="ye-ml">' + esc(__('Maximum length', 'yalla-lms')) + '</label><input id="ye-ml" class="yb-in" type="number" min="0" data-q="settings.max_length" data-t="int" value="' + esc(s.max_length || '') + '" placeholder="' + esc(__('No limit', 'yalla-lms')) + '"></div>' +
          '<div class="ye-f"><span class="ye-lbl">' + esc(__('Counted in', 'yalla-lms')) + '</span>' + seg('data-qseg="settings.length_unit"', [['chars', __('Characters', 'yalla-lms')], ['words', __('Words', 'yalla-lms')]], s.length_unit || 'chars') + '</div>' +
          '<div class="ye-f ye-tgf">' + sw('settings.case_sensitive', s.case_sensitive, __('Match capital letters', 'yalla-lms')) + '</div></div>';
      }
      if (t === 'number') {
        return '<div class="ye-g4" data-field="correct">' + numF('settings.correct', __('Correct number', 'yalla-lms'), s.correct, 'any') + numF('settings.tolerance', __('Allowed difference', 'yalla-lms'), s.tolerance || '', 'any', '0') + numF('settings.min', __('Lowest allowed', 'yalla-lms'), s.min, 'any', __('None', 'yalla-lms')) + numF('settings.max', __('Highest allowed', 'yalla-lms'), s.max, 'any', __('None', 'yalla-lms')) + '</div>';
      }
      if (t === 'date') {
        return '<div class="ye-f" data-field="correct"><label class="ye-lbl" for="ye-dt">' + esc(__('Correct date', 'yalla-lms')) + '</label><input id="ye-dt" class="yb-in ye-short" type="date" data-q="settings.correct" value="' + esc(s.correct || '') + '"></div>';
      }
      if (t === 'fill_blanks' || t === 'fill_dropdown') return '<div class="ye-f" data-field="blanks"><div data-blanks>' + blanksBlock() + '</div></div>';
      if (t === 'matching') {
        return '<div class="ye-f" data-field="answers"><span class="ye-lbl">' + esc(__('Pairs — students match each left item to its right item', 'yalla-lms')) + '</span><div class="ye-alist">' + q.answers.map(function (a, i) {
          return '<div class="ye-a ye-pair" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span>' +
            '<input class="yb-in" data-af="left" data-i="' + i + '" value="' + esc(a.left) + '" placeholder="' + esc(__('Left', 'yalla-lms')) + '" aria-label="' + esc(__('Left item', 'yalla-lms')) + '"><span class="ye-arrow">' + icon('arrow-left-right', 16) + '</span>' +
            '<input class="yb-in" data-af="right" data-i="' + i + '" value="' + esc(a.right) + '" placeholder="' + esc(__('Right', 'yalla-lms')) + '" aria-label="' + esc(__('Matching right item', 'yalla-lms')) + '">' +
            '<button type="button" class="yb-ib" data-e="ans-rm" data-i="' + i + '" aria-label="' + esc(__('Remove pair', 'yalla-lms')) + '">' + icon('trash-2', 17) + '</button></div>';
        }).join('') + '</div><div class="ye-arow"><button type="button" class="yb-btn sm" data-e="ans-add">' + icon('plus', 15) + esc(__('Add pair', 'yalla-lms')) + '</button></div></div>' +
          '<div class="ye-f"><label class="ye-lbl" for="ye-dis">' + esc(__('Extra wrong options on the right — one per line', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-lms')) + '</span></label><textarea id="ye-dis" class="yb-in" rows="2" data-q="settings.distractors" data-t="lines">' + esc((s.distractors || []).join('\n')) + '</textarea></div>';
      }
      if (t === 'ordering') {
        return '<div class="ye-f" data-field="answers"><span class="ye-lbl">' + esc(__('Items in the correct order — students see them shuffled', 'yalla-lms')) + '</span><div class="ye-alist">' + q.answers.map(function (a, i) {
          return '<div class="ye-a" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span class="ye-ordn">' + (i + 1) + '</span>' +
            '<input class="yb-in" data-af="text" data-i="' + i + '" value="' + esc(a.text) + '" placeholder="' + esc(sprintf(/* translators: %d: position */ __('Item %d', 'yalla-lms'), i + 1)) + '" aria-label="' + esc(sprintf(/* translators: %d: position */ __('Item %d', 'yalla-lms'), i + 1)) + '">' +
            '<button type="button" class="yb-ib" data-e="ans-up" data-i="' + i + '" aria-label="' + esc(__('Move up', 'yalla-lms')) + '"' + (i ? '' : ' disabled') + '>' + icon('arrow-up', 16) + '</button>' +
            '<button type="button" class="yb-ib" data-e="ans-down" data-i="' + i + '" aria-label="' + esc(__('Move down', 'yalla-lms')) + '"' + (i < q.answers.length - 1 ? '' : ' disabled') + '>' + icon('arrow-down', 16) + '</button>' +
            '<button type="button" class="yb-ib" data-e="ans-rm" data-i="' + i + '" aria-label="' + esc(__('Remove item', 'yalla-lms')) + '">' + icon('trash-2', 17) + '</button></div>';
        }).join('') + '</div><div class="ye-arow"><button type="button" class="yb-btn sm" data-e="ans-add">' + icon('plus', 15) + esc(__('Add item', 'yalla-lms')) + '</button></div></div>';
      }
      if (t === 'file_upload') {
        var types = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'zip', 'mp3', 'mp4', 'xlsx', 'pptx'], cur = s.file_types || [];
        return '<div class="ye-f"><span class="ye-lbl">' + esc(__('Allowed file types', 'yalla-lms')) + '</span><div class="ye-chips">' + types.map(function (x) { return '<label class="ye-chip"><input type="checkbox" data-ftype value="' + x + '"' + (cur.indexOf(x) !== -1 ? ' checked' : '') + '><span>' + x.toUpperCase() + '</span></label>'; }).join('') + '</div></div>' +
          '<div class="ye-g3">' + numF('settings.max_mb', __('Largest file (MB)', 'yalla-lms'), s.max_mb || 10, '1', '', 'min="1" max="100"') + '</div>' +
          '<span class="yb-hint">' + icon('info', 15) + esc(__('Uploaded files are protected and wait for you to grade them.', 'yalla-lms')) + '</span>';
      }
      if (t === 'essay') {
        return '<div class="ye-g3">' + numF('settings.min_words', __('Fewest words', 'yalla-lms'), s.min_words || '', '1', __('No minimum', 'yalla-lms')) + numF('settings.max_length', __('Most words', 'yalla-lms'), s.max_length || '', '1', __('No limit', 'yalla-lms')) + '</div>' +
          '<span class="yb-hint">' + icon('info', 15) + esc(__('Essays wait for you to grade them. The student is emailed when you finish.', 'yalla-lms')) + '</span>';
      }
      if (t === 'rating') {
        return '<div class="ye-two"><div class="ye-f"><span class="ye-lbl">' + esc(__('Scale', 'yalla-lms')) + '</span>' + seg('data-qseg="settings.scale"', [[3, '3'], [5, '5'], [7, '7'], [10, '10']], s.scale || 5) + '</div>' +
          '<div class="ye-f"><span class="ye-lbl">' + esc(__('Style', 'yalla-lms')) + '</span>' + seg('data-qseg="settings.scale_style"', [['stars', __('Stars', 'yalla-lms')], ['numbers', __('Numbers', 'yalla-lms')]], s.scale_style === 'numbers' ? 'numbers' : 'stars') + '</div></div>' +
          '<div class="ye-two"><div class="ye-f"><label class="ye-lbl" for="ye-lo">' + esc(__('Low end label', 'yalla-lms')) + '</label><input id="ye-lo" class="yb-in" data-q="settings.scale_low" value="' + esc(s.scale_low) + '" placeholder="' + esc(__('e.g. Very easy', 'yalla-lms')) + '"></div>' +
          '<div class="ye-f"><label class="ye-lbl" for="ye-hi">' + esc(__('High end label', 'yalla-lms')) + '</label><input id="ye-hi" class="yb-in" data-q="settings.scale_high" value="' + esc(s.scale_high) + '" placeholder="' + esc(__('e.g. Very hard', 'yalla-lms')) + '"></div></div>' +
          '<span class="yb-hint">' + icon('info', 15) + esc(__('Ratings are a survey: they never change the score.', 'yalla-lms')) + '</span>';
      }
      if (t === 'info') return '<span class="yb-hint">' + icon('info', 15) + esc(__('Info banners have no answer and aren’t numbered.', 'yalla-lms')) + '</span>';
      return '';
    }

    function numF(path, label, val, step, ph, attrs) {
      return '<div class="ye-f"><label class="ye-lbl">' + esc(label) + '</label><input class="yb-in" type="number" step="' + esc(step) + '" data-q="' + esc(path) + '" data-t="numempty" value="' + esc(val === '' || val == null ? '' : val) + '" placeholder="' + esc(ph || '') + '" ' + (attrs || '') + '></div>';
    }

    function blanksBlock() {
      var q = E.q, s = q.settings, keys = blankKeys(q.content), dd = q.type === 'fill_dropdown';
      s.blanks = s.blanks || {};
      if (!keys.length) return '<div class="yb-note">' + icon('info', 16) + '<span>' + esc(__('No blanks yet. Put the cursor where a word is missing and press “Blank”. Each blank shows here so you can give its answer.', 'yalla-lms')) + '</span></div>';
      return '<span class="ye-lbl">' + esc(dd ? __('Blanks — the right option and the wrong ones', 'yalla-lms') : __('Blanks — accepted answers, one per line', 'yalla-lms')) + '</span><div class="ye-blanks">' + keys.map(function (k) {
        var b = s.blanks[k] || {}, ans = b.answers || [];
        return '<div class="ye-blank"><code>{' + esc(k) + '}</code>' +
          (dd ? '<input class="yb-in" data-blank="' + esc(k) + '" data-bf="right" value="' + esc(ans[0] || '') + '" placeholder="' + esc(__('Right option', 'yalla-lms')) + '" aria-label="' + esc(__('Right option', 'yalla-lms')) + '">' +
            '<input class="yb-in" data-blank="' + esc(k) + '" data-bf="options" value="' + esc((b.options || []).filter(function (o) { return o !== ans[0]; }).join(', ')) + '" placeholder="' + esc(__('Wrong options, separated by commas', 'yalla-lms')) + '" aria-label="' + esc(__('Wrong options', 'yalla-lms')) + '">'
            : '<textarea class="yb-in" rows="1" data-blank="' + esc(k) + '" data-bf="answers" placeholder="' + esc(__('Accepted answers', 'yalla-lms')) + '" aria-label="' + esc(__('Accepted answers', 'yalla-lms')) + '">' + esc(ans.join('\n')) + '</textarea>' +
              '<input class="yb-in" data-blank="' + esc(k) + '" data-bf="placeholder" value="' + esc(b.placeholder || '') + '" placeholder="' + esc(__('Hint in the box', 'yalla-lms')) + '" aria-label="' + esc(__('Hint in the box', 'yalla-lms')) + '">') +
          '<input class="yb-in ye-w" type="number" min="0" step="0.5" data-blank="' + esc(k) + '" data-bf="points" value="' + esc(b.points == null ? '' : fmt(b.points)) + '" placeholder="' + esc(__('pts', 'yalla-lms')) + '" aria-label="' + esc(__('Points for this blank', 'yalla-lms')) + '"></div>';
      }).join('') + '</div>';
    }

    function mark() { E.dirty = true; var m = $('[data-emsg]', box); if (m) m.textContent = __('Not saved yet', 'yalla-lms'); if (E.opts.onDirty) E.opts.onDirty(); }

    function payload() {
      var q = E.q, s = clone(q.settings) || {};
      var out = { type: q.type, title: q.title || '', content: q.content || '', points: num(q.points), category_id: +q.category_id || 0, tags: q.tags || '', status: q.status === 'draft' ? 'draft' : 'publish', answers: clone(q.answers) || [], settings: s };
      if (q.type === 'fill_blanks' || q.type === 'fill_dropdown') {
        var keep = {}; blankKeys(q.content).forEach(function (k) { if (s.blanks && s.blanks[k]) keep[k] = s.blanks[k]; });
        out.settings.blanks = keep;
      }
      return out;
    }

    function save(how) {
      if (E.busy || E.ro) return Promise.resolve(null);
      E.busy = true;
      $$('.yb-invalid', box).forEach(function (x) { x.classList.remove('yb-invalid'); });
      var msg = $('[data-emsg]', box); if (msg) msg.textContent = __('Saving…', 'yalla-lms');
      $$('.ye-ed-ft .yb-btn', box).forEach(function (b) { b.disabled = true; });
      var req = E.q.id ? api('POST', 'questions/' + E.q.id, payload()) : api('POST', 'questions', payload());
      return req.then(function (d) {
        E.busy = false; E.dirty = false;
        E.q = shape(clone(d), d.type); E.mediaUrls = clone(d.media || {}) || {};
        if (E.opts.onSaved) E.opts.onSaved(d, how || 'stay');
        if (how === 'stay' || !how) { draw(); var m2 = $('[data-emsg]', box); if (m2) m2.textContent = __('Saved', 'yalla-lms'); }
        return d;
      }).catch(function (e) {
        E.busy = false;
        $$('.ye-ed-ft .yb-btn', box).forEach(function (b) { b.disabled = false; });
        if (msg) msg.textContent = '';
        toast((e && e.message) || __('It couldn’t be saved.', 'yalla-lms'), true);
        var f = e && e.data && e.data.field;
        if (f) { var el = $('[data-field="' + CSS.escape(String(f)) + '"]', box); if (el) { el.classList.add('yb-invalid'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); var i = el.querySelector('input,textarea,[contenteditable]'); if (i) i.focus(); } }
        return null;
      });
    }

    function onInput(e) {
      var el = e.target, p = el.getAttribute('data-q');
      if (el.hasAttribute('data-qhtml')) {
        E.q.content = el.innerHTML; mark();
        if (E.q.type === 'fill_blanks' || E.q.type === 'fill_dropdown') { clearTimeout(E.bt); E.bt = setTimeout(function () { var b = $('[data-blanks]', box); if (b && !b.contains(document.activeElement)) b.innerHTML = blanksBlock(); }, 350); }
        return;
      }
      if (p) {
        var t = el.getAttribute('data-t'), v = el.type === 'checkbox' ? el.checked : el.value;
        if (t === 'num') v = num(v);
        else if (t === 'int') v = parseInt(v, 10) || 0;
        else if (t === 'numempty') v = v === '' ? '' : num(v);
        else if (t === 'lines') v = lines(v);
        else if (t === 'bool01') v = v === '1';
        else if (t === 'status') v = el.checked ? 'publish' : 'draft';
        setPath(E.q, p, v); mark();
        if (p === 'settings.no_score') { var pts = $('#ye-pts', box); if (pts) pts.disabled = !!v; }
        return;
      }
      var af = el.getAttribute('data-af');
      if (af) {
        var a = E.q.answers[+el.getAttribute('data-i')]; if (!a) return;
        a[af] = af === 'points' ? (el.value === '' ? null : num(el.value)) : el.value; mark(); return;
      }
      var bk = el.getAttribute('data-blank');
      if (bk && !Object.prototype.hasOwnProperty.call(BAD, bk)) {
        var s = E.q.settings; s.blanks = s.blanks || {};
        var b = s.blanks[bk] = s.blanks[bk] || { answers: [], points: null, placeholder: '' };
        var f = el.getAttribute('data-bf');
        if (f === 'answers') b.answers = lines(el.value);
        else if (f === 'right') { b.answers = el.value.trim() ? [el.value.trim()] : []; b.options = [b.answers[0] || ''].concat((b.options || []).slice(1)); }
        else if (f === 'options') b.options = [(b.answers || [])[0] || ''].concat(el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean));
        else if (f === 'points') b.points = el.value === '' ? null : num(el.value);
        else if (f === 'placeholder') b.placeholder = el.value;
        mark(); return;
      }
      if (el.hasAttribute('data-ftype')) {
        E.q.settings.file_types = $$('[data-ftype]:checked', box).map(function (x) { return x.value; }); mark();
      }
    }

    function onClick(e) {
      var t = e.target;
      var ty = t.closest('[data-type]');
      if (ty && !E.ro) {
        var nt = ty.getAttribute('data-type'), prev = E.q.type;
        if (nt === prev) return;
        E.q.type = nt; shape(E.q, prev); mark(); draw(); return;
      }
      var sg = t.closest('[data-qseg]');
      if (sg && !E.ro) {
        var path = sg.getAttribute('data-qseg'), v = sg.getAttribute('data-v');
        if (path === 'settings.scale') v = parseInt(v, 10);
        setPath(E.q, path, v); mark(); draw(); return;
      }
      var cmd = t.closest('[data-cmd]');
      if (cmd && !E.ro) {
        e.preventDefault();
        var c = cmd.getAttribute('data-cmd'), area = $('[data-qhtml]', box); area.focus();
        if (c === 'link') { var u = window.prompt(__('Link address', 'yalla-lms'), 'https://'); if (u && httpUrl(u)) document.execCommand('createLink', false, httpUrl(u)); }
        else if (c === 'image') { media({ title: __('Insert image', 'yalla-lms'), type: 'image' }, function (img) { area.focus(); if (httpUrl(img.url)) document.execCommand('insertImage', false, httpUrl(img.url)); E.q.content = area.innerHTML; mark(); }); }
        else document.execCommand(c, false, null);
        E.q.content = area.innerHTML; mark(); return;
      }
      var a = t.closest('[data-e]'); if (!a) return;
      var act = a.getAttribute('data-e'), i = +a.getAttribute('data-i');
      switch (act) {
        case 'close': if (E.opts.onClose) E.opts.onClose(); break;
        case 'copy': if (E.opts.onCopy) E.opts.onCopy(E.q); break;
        case 'save': save('stay'); break;
        case 'save-close': save('close'); break;
        case 'save-new': save('new'); break;
        case 'blank':
          var ar = $('[data-qhtml]', box), keys = blankKeys(E.q.content), n = 1;
          while (keys.indexOf('blank_' + n) !== -1) n++;
          ar.focus();
          var sel = window.getSelection();
          if (!sel.rangeCount || !ar.contains(sel.anchorNode)) { var rg = document.createRange(); rg.selectNodeContents(ar); rg.collapse(false); sel.removeAllRanges(); sel.addRange(rg); }
          document.execCommand('insertText', false, '{blank_' + n + '}');
          E.q.content = ar.innerHTML; mark();
          var bb = $('[data-blanks]', box); if (bb) bb.innerHTML = blanksBlock();
          break;
        case 'ok':
          var an = E.q.answers[i]; if (!an) break;
          if (E.q.type === 'multiple') an.correct = !an.correct;
          else E.q.answers.forEach(function (x, j) { x.correct = j === i; });
          mark(); draw(); break;
        case 'ans-add':
          var blank = E.q.type === 'matching' ? { id: newAnswerId(), left: '', right: '', left_image: 0, right_image: 0 } : (E.q.type === 'ordering' ? { id: newAnswerId(), text: '', image: 0 } : { id: newAnswerId(), text: '', image: 0, correct: false, points: null });
          E.q.answers.push(blank); mark(); draw();
          var ins = $$('.ye-a [data-af]', box); var last = $$('.ye-a', box).pop(); if (last) { var fi = last.querySelector('[data-af]'); if (fi) fi.focus(); } else if (ins.length) ins[ins.length - 1].focus();
          break;
        case 'ans-rm': E.q.answers.splice(i, 1); mark(); draw(); break;
        case 'ans-up': if (i > 0) { move(E.q.answers, i, i - 1); mark(); draw(); } break;
        case 'ans-down': if (i < E.q.answers.length - 1) { move(E.q.answers, i, i + 1); mark(); draw(); } break;
        case 'img':
          media({ title: __('Choose an image', 'yalla-lms'), type: 'image' }, function (img) {
            E.mediaUrls[img.id] = img.url;
            if (a.getAttribute('data-img') === 'q') E.q.settings.image = img.id; else if (E.q.answers[i]) E.q.answers[i].image = img.id;
            mark(); draw();
          });
          break;
        case 'img-rm':
          if (a.getAttribute('data-img') === 'q') E.q.settings.image = 0; else if (E.q.answers[i]) E.q.answers[i].image = 0;
          mark(); draw(); break;
      }
    }

    box.addEventListener('input', onInput);
    box.addEventListener('change', function (e) { if (e.target.matches('select[data-q],input[type=checkbox],input[type=date]')) onInput(e); });
    box.addEventListener('click', onClick);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.matches('.ye-a input[data-af=text],.ye-a input[data-af=left],.ye-a input[data-af=right]')) { e.preventDefault(); onClick({ target: $('[data-e=ans-add]', box), preventDefault: function () {} }); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); e.stopPropagation(); save('stay'); }
    });
    draw();
    E.save = save;
    E.redraw = draw;
    E.destroy = function () { box.removeEventListener('input', onInput); box.removeEventListener('click', onClick); box.innerHTML = ''; };
    return E;
  }

  // An editor host whose listeners can be replaced: a fresh element each time.
  function freshBox(container) { container.innerHTML = '<div class="ye-edbox"></div>'; return container.firstChild; }

  /* ============================================================ exam mode */

  if (B.mode === 'exam') examBuilder();
  else bank();

  function examBuilder() {
    var S = { e: B.exam, tab: 'questions', sel: null, E: null, dirty: false, seq: 0, timer: null, newType: null };
    var TABS = [
      ['questions', 'list-checks', __('Questions', 'yalla-lms')], ['general', '', __('General', 'yalla-lms')], ['styles', '', __('Styles', 'yalla-lms')],
      ['settings', '', __('Settings', 'yalla-lms')], ['results', '', __('Results', 'yalla-lms')], ['limits', '', __('Limitations', 'yalla-lms')],
      ['userdata', '', __('User data', 'yalla-lms')], ['email', '', __('Email & certificate', 'yalla-lms')]
    ];
    var FIELD_TAB = { title: 'general', content: 'general', starts_at: 'limits', ends_at: 'limits', intervals: 'results' };
    if (B.tab && TABS.some(function (t) { return t[0] === B.tab; })) S.tab = B.tab;

    function totals() {
      var n = 0, pts = 0;
      S.e.items.forEach(function (it) {
        if (it.kind === 'pool') { n += +it.count || 0; pts += (+it.count || 0) * (it.points == null || it.points === '' ? 1 : num(it.points)); }
        else { if (it.type !== 'info') n++; pts += num(it.points); }
      });
      return { n: n, pts: Math.round(pts * 100) / 100 };
    }

    function render() {
      var e = S.e, tot = totals();
      host.innerHTML =
        '<header class="yb-top ye-top">' +
          '<div class="yb-l"><button type="button" class="yb-ib ye-flip" data-a="back" aria-label="' + esc(B.backLabel) + '">' + icon('arrow-left') + '</button>' +
          '<div class="yb-title"><span class="ye-eyebrow">' + esc(B.courseName ? sprintf(/* translators: %s: course */ __('Exam · %s', 'yalla-lms'), B.courseName) : __('Exam', 'yalla-lms')) + '</span><b data-top-title>' + esc(e.title) + '</b></div>' +
          '<button type="button" class="ye-code" data-a="copy-code" title="' + esc(__('Copy the shortcode', 'yalla-lms')) + '">' + esc(e.shortcode) + '</button></div>' +
          '<div class="yb-r"><span class="yb-mut sm ye-state" data-state>' + esc(stateText()) + '</span>' +
            '<button type="button" class="yb-btn ghost sm" data-a="preview">' + icon('eye', 16) + esc(__('Preview', 'yalla-lms')) + '</button>' +
            '<button type="button" class="yb-btn sm ye-hide-sm" data-a="results">' + icon('bar-chart', 16) + esc(__('Results', 'yalla-lms')) + '</button>' +
            (B.isAdmin ? '<button type="button" class="yb-btn sm ye-hide-sm" data-a="as-default" title="' + esc(__('New exams start with these settings', 'yalla-lms')) + '">' + esc(__('Save as default', 'yalla-lms')) + '</button>' : '') +
            '<button type="button" class="yb-btn pri sm" data-a="save"' + (B.readOnly ? ' disabled' : '') + '>' + esc(__('Save exam', 'yalla-lms')) + '</button>' +
          '</div>' +
        '</header>' +
        '<nav class="ye-tabs" role="tablist" aria-label="' + esc(__('Exam settings', 'yalla-lms')) + '">' + TABS.map(function (t) {
          var on = S.tab === t[0];
          return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-tab="' + t[0] + '">' + (t[1] ? icon(t[1], 16) : '') + esc(t[2]) + (t[0] === 'questions' ? '<span class="ye-tabn" data-qcount>· ' + tot.n + '</span>' : '') + '</button>';
        }).join('') + '</nav>' +
        (B.readOnly ? '<div class="yb-ro">' + icon('lock', 16) + esc(__('Your Yallapp plan has ended, so this exam is read-only until you renew it.', 'yalla-lms')) + '</div>' : '') +
        '<div class="ye-body" data-body></div>';
      drawTab();
      host.setAttribute('aria-busy', 'false');
    }

    function stateText() {
      if (S.dirty) return __('Unsaved changes', 'yalla-lms');
      return (S.e.status === 'draft' ? __('Draft', 'yalla-lms') : __('Published', 'yalla-lms')) + (S.e.modified ? ' · ' + sprintf(/* translators: %s: date */ __('saved %s', 'yalla-lms'), S.e.modified) : '');
    }
    function markDirty() { S.dirty = true; var st = $('[data-state]'); if (st) st.textContent = stateText(); }
    function setState(txt) { var st = $('[data-state]'); if (st) st.textContent = txt; }

    function drawTab() {
      var body = $('[data-body]');
      body.innerHTML = S.tab === 'questions' ? questionsTab() : '<div class="ye-set">' + settingsTab(S.tab) + '</div>';
      if (S.tab === 'questions') afterQuestions();
      if (S.tab === 'general') { var ed = $('[data-ehtml]'); if (ed) ed.innerHTML = S.e.content || ''; }
    }

    function go(tab) {
      if (S.tab === 'questions' && S.E && S.E.dirty && !window.confirm(__('Leave this question without saving it?', 'yalla-lms'))) return;
      if (S.tab === 'questions') S.E = null;
      S.tab = tab;
      $$('.ye-tabs button').forEach(function (b) { var on = b.getAttribute('data-tab') === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      drawTab(); window.scrollTo(0, 0); var m = document.querySelector('.yl-main'); if (m) m.scrollTop = 0;
    }

    /* ---------------- questions tab */

    function questionsTab() {
      var tot = totals();
      var rows = S.e.items.map(function (it, i) {
        var sel = S.sel === i;
        if (it.kind === 'pool') {
          return '<div class="ye-q pool' + (sel ? ' sel' : '') + '" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span class="n">' + icon('shuffle', 15) + '</span>' +
            '<button type="button" class="t" data-a="pick" data-i="' + i + '">' + esc(sprintf(/* translators: %d: count */ _n('%d random question from', '%d random questions from', +it.count, 'yalla-lms'), +it.count)) + ' <b>' + esc(it.name) + '</b>' + (it.size != null ? ' <span class="yb-mut">· ' + esc(sprintf(/* translators: %d: questions in the pool */ __('pool of %d', 'yalla-lms'), +it.size)) + '</span>' : '') + '</button>' +
            (it.size != null && +it.size < +it.count ? '<span class="yl-tag b" title="' + esc(__('The category has fewer questions than this pool draws.', 'yalla-lms')) + '">' + icon('triangle-alert', 13) + esc(__('Too few', 'yalla-lms')) + '</span>' : '') +
            '<span class="yl-tag w">' + esc(__('Pool', 'yalla-lms')) + '</span><span class="pts">' + esc(fmt((+it.count || 0) * (it.points == null || it.points === '' ? 1 : num(it.points)))) + '</span>' +
            '<button type="button" class="yb-ib sm" data-a="rm" data-i="' + i + '" aria-label="' + esc(__('Remove from the exam', 'yalla-lms')) + '">' + icon('x', 15) + '</button></div>';
        }
        var n = 0; for (var j = 0; j <= i; j++) if (S.e.items[j].kind !== 'pool' && S.e.items[j].type !== 'info') n++;
        var tagc = it.manual ? 'w' : (sel ? 'brand' : '');
        return '<div class="ye-q' + (sel ? ' sel' : '') + (it.status === 'draft' ? ' draft' : '') + '" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span class="n">' + (it.type === 'info' ? icon('info', 15) : n) + '</span>' +
          '<button type="button" class="t" dir="auto" data-a="pick" data-i="' + i + '">' + esc(txt(it.title) || __('Untitled question', 'yalla-lms')) + (it.status === 'draft' ? ' <span class="yb-mut sm">· ' + esc(__('Draft — not served', 'yalla-lms')) + '</span>' : '') + '</button>' +
          '<span class="yl-tag ' + tagc + '">' + esc(it.label) + (it.manual ? ' · ' + esc(__('manual', 'yalla-lms')) : '') + '</span><span class="pts">' + esc(fmt(it.points)) + '</span>' +
          '<button type="button" class="yb-ib sm" data-a="rm" data-i="' + i + '" aria-label="' + esc(__('Remove from the exam', 'yalla-lms')) + '">' + icon('x', 15) + '</button></div>';
      }).join('');
      return '<div class="ye-lay">' +
        '<section class="ye-tile ye-list">' +
          '<div class="ye-tool"><button type="button" class="yb-btn pri sm" data-a="new"' + (B.readOnly ? ' disabled' : '') + '>' + icon('plus', 15) + esc(__('New question', 'yalla-lms')) + '</button>' +
          '<button type="button" class="yb-btn sm" data-a="from-bank"' + (B.readOnly ? ' disabled' : '') + '>' + icon('layers', 15) + esc(__('From bank', 'yalla-lms')) + '</button>' +
          '<button type="button" class="yb-btn sm" data-a="pool"' + (B.readOnly ? ' disabled' : '') + '>' + icon('shuffle', 15) + esc(__('Random pool', 'yalla-lms')) + '</button>' +
          '<span class="ye-total"><span data-saved class="yb-mut sm"></span>' + esc(__('Total', 'yalla-lms')) + ' <b data-total>' + esc(sprintf(/* translators: %s: points */ __('%s pts', 'yalla-lms'), fmt(tot.pts))) + '</b></span></div>' +
          (rows ? '<div class="ye-qs" data-qs>' + rows + '</div>' : '<div class="ye-empty">' + icon('list-checks', 26) + '<b>' + esc(__('No questions yet', 'yalla-lms')) + '</b><span>' + esc(__('Write new questions, pick some from the bank, or draw a random set from a category each time a student starts.', 'yalla-lms')) + '</span></div>') +
        '</section>' +
        '<section class="ye-tile ye-edtile" data-edtile>' + (S.sel === null && !S.newType ? pickType() : '') + '</section>' +
      '</div>';
    }

    function pickType() {
      return '<div class="ye-start"><b>' + esc(__('Add a question', 'yalla-lms')) + '</b><span class="yb-mut">' + esc(__('Pick a type to start, or choose a question on the left to edit it.', 'yalla-lms')) + '</span>' +
        '<div class="ye-types">' + (B.types || []).map(function (ty) { return '<button type="button" class="ye-ty" data-a="new-type" data-type="' + esc(ty.k) + '"' + (B.readOnly ? ' disabled' : '') + '>' + icon(ty.icon, 16) + '<span>' + esc(ty.label) + '</span></button>'; }).join('') + '</div></div>';
    }

    function afterQuestions() {
      var list = $('[data-qs]');
      if (list) sortable(list, '.ye-q', function (from, to) {
        var selItem = S.sel !== null ? S.e.items[S.sel] : null;
        move(S.e.items, from, to);
        if (selItem) S.sel = S.e.items.indexOf(selItem);
        drawTab(); saveItems();
      });
      var tile = $('[data-edtile]');
      if (S.sel !== null && S.e.items[S.sel]) {
        var it = S.e.items[S.sel];
        if (it.kind === 'pool') poolEditor(tile, it);
        else if (S.E && S.E.q.id === it.id) attachEditor(tile, S.E.q, true);
        else loadQuestion(tile, it.id);
      } else if (S.newType) {
        attachEditor(tile, S.E && !S.E.q.id ? S.E.q : blankQuestion(S.newType, 0), !!S.E);
      }
    }

    function numberOf(i) { var n = 0; for (var j = 0; j <= i; j++) if (S.e.items[j].kind !== 'pool' && S.e.items[j].type !== 'info') n++; return n; }

    function loadQuestion(tile, id) {
      tile.innerHTML = '<div class="yb-loading">' + esc(__('Loading…', 'yalla-lms')) + '</div>';
      api('GET', 'questions/' + id).then(function (q) {
        if (S.sel === null || !S.e.items[S.sel] || S.e.items[S.sel].id !== id) return;
        attachEditor(tile, q, false);
      }).catch(function (e) { tile.innerHTML = '<div class="ye-start"><b>' + esc((e && e.message) || __('This question couldn’t load.', 'yalla-lms')) + '</b></div>'; });
    }

    function attachEditor(tile, q, keepState) {
      var dirtyBefore = keepState && S.E ? S.E.dirty : false;
      var title = S.sel !== null ? (S.e.items[S.sel].type === 'info' ? __('Info banner', 'yalla-lms') : sprintf(/* translators: %d: question number */ __('Question %d', 'yalla-lms'), numberOf(S.sel))) : __('New question', 'yalla-lms');
      S.E = Editor(freshBox(tile), q, {
        title: title,
        onClose: function () { if (S.E && S.E.dirty && !window.confirm(__('Close without saving this question?', 'yalla-lms'))) return; S.E = null; S.sel = null; S.newType = null; drawTab(); },
        onCopy: function (src) {
          api('POST', 'questions/' + src.id + '/duplicate').then(function (copy) {
            var row = Object.assign({ kind: 'q' }, rowOf(copy));
            if (S.sel !== null) S.e.items[S.sel] = row;
            S.E = null; drawTab(); saveItems(); toast(__('Copied. You’re editing your copy now.', 'yalla-lms'));
          }).catch(function (e) { toast((e && e.message) || __('It couldn’t be copied.', 'yalla-lms'), true); });
        },
        onSaved: function (d, how) {
          var row = Object.assign({ kind: 'q' }, rowOf(d)), added = false;
          if (S.sel !== null && S.e.items[S.sel] && S.e.items[S.sel].kind === 'q' && S.e.items[S.sel].id === d.id) S.e.items[S.sel] = row;
          else { S.e.items.push(row); S.sel = S.e.items.length - 1; added = true; }
          S.newType = null;
          if (added) saveItems(true);
          toast(added ? __('Question added', 'yalla-lms') : __('Question saved', 'yalla-lms'));
          if (how === 'close') { S.E = null; S.sel = null; drawTab(); return; }
          if (how === 'new') { var t = d.type; S.E = null; S.sel = null; S.newType = t; drawTab(); return; }
          redrawList();
        }
      });
      if (dirtyBefore) S.E.dirty = true;
    }

    function rowOf(q) {
      var label = typeLabel(q.type);
      if (isChoice(q.type) && q.settings && q.settings.layout === 'images') label = __('Image choice', 'yalla-lms');
      var scored = T[q.type] && T[q.type].scored && !(q.settings && q.settings.no_score);
      var manual = q.type === 'essay' || q.type === 'file_upload' || (q.type === 'long_text' && !(q.settings && q.settings.accepted && q.settings.accepted.length));
      return { id: q.id, type: q.type, label: label, title: q.title, points: scored ? num(q.points) : 0, manual: manual, category_id: q.category_id, status: q.status, can_edit: q.can_edit !== false };
    }

    // Redraws the list but keeps the open editor.
    function redrawList() {
      var lay = $('.ye-list'); if (!lay) return;
      var tmp = document.createElement('div'); tmp.innerHTML = questionsTab();
      lay.replaceWith(tmp.querySelector('.ye-list'));
      var list = $('[data-qs]');
      if (list) sortable(list, '.ye-q', function (from, to) { var selItem = S.sel !== null ? S.e.items[S.sel] : null; move(S.e.items, from, to); if (selItem) S.sel = S.e.items.indexOf(selItem); redrawList(); saveItems(); });
      var qc = $('[data-qcount]'); if (qc) qc.textContent = '· ' + totals().n;
      if (S.E) { var tt = $('.ye-ed-tt b', $('[data-edtile]')); if (tt && S.sel !== null && S.e.items[S.sel]) tt.textContent = S.e.items[S.sel].type === 'info' ? __('Info banner', 'yalla-lms') : sprintf(/* translators: %d: question number */ __('Question %d', 'yalla-lms'), numberOf(S.sel)); }
    }

    function poolEditor(tile, it) {
      tile.innerHTML = '<div class="ye-pool"><div class="ye-ed-hd"><div class="ye-ed-tt"><b>' + esc(__('Random pool', 'yalla-lms')) + '</b><span class="yb-mut sm">' + esc(__('Each student gets a different random set.', 'yalla-lms')) + '</span></div><button type="button" class="yb-ib" data-p="close" aria-label="' + esc(__('Close', 'yalla-lms')) + '">' + icon('x', 18) + '</button></div>' +
        '<div class="ye-fb">' + poolFields(it) +
        '<div class="ye-ed-ft"><button type="button" class="yb-btn sm" data-p="rm">' + icon('trash-2', 15) + esc(__('Remove pool', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri sm" data-p="apply">' + esc(__('Apply', 'yalla-lms')) + '</button></div></div></div>';
      tile.addEventListener('click', function (e) {
        var b = e.target.closest('[data-p]'); if (!b) return;
        var a = b.getAttribute('data-p');
        if (a === 'close') { S.sel = null; drawTab(); }
        if (a === 'rm') { S.e.items.splice(S.sel, 1); S.sel = null; drawTab(); saveItems(); }
        if (a === 'apply') { var v = readPool(tile); if (!v) return; Object.assign(it, v); drawTab(); saveItems(); toast(__('Pool updated', 'yalla-lms')); }
      });
    }

    function poolFields(it) {
      return '<div class="ye-f" data-field="pool"><label class="ye-lbl" for="ye-pc">' + esc(__('Draw from', 'yalla-lms')) + '</label><select id="ye-pc" class="yb-in" data-pool="cat">' + catOptions(it.pool, __('All questions', 'yalla-lms'), true) + '</select><span class="yb-hint">' + esc(__('Sub-categories are included. Drafts and info banners are left out.', 'yalla-lms')) + '</span></div>' +
        '<div class="ye-two"><div class="ye-f" data-field="count"><label class="ye-lbl" for="ye-pn">' + esc(__('Questions to draw', 'yalla-lms')) + '</label><input id="ye-pn" class="yb-in" type="number" min="1" data-pool="count" value="' + esc(it.count || 5) + '"></div>' +
        '<div class="ye-f"><label class="ye-lbl" for="ye-pp">' + esc(__('Points for each', 'yalla-lms')) + '</label><input id="ye-pp" class="yb-in" type="number" min="0" step="0.5" data-pool="points" value="' + esc(it.points == null ? '' : fmt(it.points)) + '" placeholder="' + esc(__('1 point', 'yalla-lms')) + '"></div></div>';
    }
    function readPool(box) {
      var cat = +$('[data-pool=cat]', box).value || 0, count = parseInt($('[data-pool=count]', box).value, 10) || 0, pts = $('[data-pool=points]', box).value;
      if (count < 1) { var f = $('[data-pool=count]', box); f.classList.add('yb-invalid'); f.focus(); return null; }
      var c = CATS.filter(function (x) { return x.id === cat; })[0];
      return { kind: 'pool', pool: cat, count: count, points: pts === '' ? null : num(pts), name: c ? c.path : __('All questions', 'yalla-lms'), size: c ? treeCount(c.id) : null };
    }

    function newPool() {
      var m = modal(__('Random pool', 'yalla-lms'), '<p class="yb-mut ye-mp">' + esc(__('Each time a student starts, this many questions are drawn at random from the category.', 'yalla-lms')) + '</p>' + poolFields({ pool: 0, count: 5, points: null }),
        '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(__('Add pool', 'yalla-lms')) + '</button>');
      m.querySelector('[data-c]').addEventListener('click', closeModal);
      m.querySelector('[data-ok]').addEventListener('click', function () {
        var v = readPool(m); if (!v) return;
        S.e.items.push(v); closeModal(); S.sel = S.e.items.length - 1; S.E = null; drawTab(); saveItems(true);
        api('GET', 'question-cats').then(function (c) { CATS = c || CATS; });
      });
    }

    function fromBank() {
      var used = S.e.items.filter(function (x) { return x.kind === 'q'; }).map(function (x) { return x.id; });
      var st = { s: '', cat: 0, type: '', rows: [], picked: {} };
      var m = modal(__('Add from the question bank', 'yalla-lms'),
        '<div class="ye-bk-tool"><input class="yb-in" type="search" data-bk="s" placeholder="' + esc(__('Search questions', 'yalla-lms')) + '" aria-label="' + esc(__('Search questions', 'yalla-lms')) + '">' +
        '<select class="yb-in" data-bk="cat" aria-label="' + esc(__('Category', 'yalla-lms')) + '">' + catOptions(0, __('All categories', 'yalla-lms')) + '</select>' +
        '<select class="yb-in" data-bk="type" aria-label="' + esc(__('Type', 'yalla-lms')) + '"><option value="">' + esc(__('All types', 'yalla-lms')) + '</option>' + (B.types || []).map(function (t) { return '<option value="' + esc(t.k) + '">' + esc(t.label) + '</option>'; }).join('') + '</select></div>' +
        '<div class="ye-bk-list" data-bk-list><div class="yb-loading">' + esc(__('Loading…', 'yalla-lms')) + '</div></div>',
        '<span class="yb-mut sm" data-msg></span><button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok disabled>' + esc(__('Add questions', 'yalla-lms')) + '</button>', true);
      var list = m.querySelector('[data-bk-list]'), okb = m.querySelector('[data-ok]'), timer;
      function load() {
        var qs = 'questions?per_page=60&s=' + encodeURIComponent(st.s) + '&category=' + st.cat + '&type=' + encodeURIComponent(st.type) + (used.length ? '&exclude=' + used.join(',') : '');
        api('GET', qs).then(function (d) {
          st.rows = d.items || [];
          list.innerHTML = st.rows.length ? st.rows.map(function (r) { // dom-sink-ok: every value is passed through esc()
            return '<label class="ye-bk-row"><input type="checkbox" data-pick="' + esc(r.id) + '"' + (st.picked[r.id] ? ' checked' : '') + '><span class="t"><b>' + esc(txt(r.title) || __('Untitled question', 'yalla-lms')) + '</b><span>' + esc([r.label, catPath(r.category_id) || __('No category', 'yalla-lms'), sprintf(/* translators: %s: points */ __('%s pts', 'yalla-lms'), fmt(r.points))].join(' · ')) + '</span></span>' + (r.status === 'draft' ? '<span class="yl-tag">' + esc(__('Draft', 'yalla-lms')) + '</span>' : '') + '</label>';
          }).join('') + (d.total > st.rows.length ? '<div class="yb-mut sm ye-bk-more">' + esc(sprintf(/* translators: 1: shown 2: total */ __('Showing %1$d of %2$d. Search to narrow it down.', 'yalla-lms'), st.rows.length, d.total)) + '</div>' : '') : '<div class="ye-empty sm"><b>' + esc(__('Nothing found', 'yalla-lms')) + '</b><span>' + esc(__('Questions already in this exam aren’t listed.', 'yalla-lms')) + '</span></div>';
        }).catch(function (e) { list.innerHTML = '<div class="ye-empty sm"><b>' + esc((e && e.message) || __('The bank couldn’t load.', 'yalla-lms')) + '</b></div>'; });
      }
      function count() { var n = Object.keys(st.picked).length; okb.disabled = !n; okb.textContent = n ? sprintf(/* translators: %d: count */ _n('Add %d question', 'Add %d questions', n, 'yalla-lms'), n) : __('Add questions', 'yalla-lms'); }
      m.addEventListener('input', function (e) {
        var k = e.target.getAttribute('data-bk');
        if (k === 's') { st.s = e.target.value.trim(); clearTimeout(timer); timer = setTimeout(load, 250); }
      });
      m.addEventListener('change', function (e) {
        var k = e.target.getAttribute('data-bk');
        if (k === 'cat') { st.cat = +e.target.value; load(); }
        if (k === 'type') { st.type = e.target.value; load(); }
        var p = e.target.getAttribute('data-pick');
        if (p) { var r = st.rows.filter(function (x) { return x.id === +p; })[0]; if (e.target.checked && r) st.picked[p] = r; else delete st.picked[p]; count(); }
      });
      m.querySelector('[data-c]').addEventListener('click', closeModal);
      okb.addEventListener('click', function () {
        Object.keys(st.picked).forEach(function (k) { S.e.items.push(Object.assign({ kind: 'q' }, st.picked[k])); });
        var n = Object.keys(st.picked).length;
        closeModal(); drawTab(); saveItems(true);
        toast(sprintf(/* translators: %d: count */ _n('%d question added', '%d questions added', n, 'yalla-lms'), n));
      });
      load();
    }

    function itemsPayload() {
      return S.e.items.map(function (it) { return it.kind === 'pool' ? { pool: +it.pool || 0, count: +it.count || 1, points: it.points == null || it.points === '' ? '' : num(it.points) } : { q: it.id }; });
    }

    function saveItems(now) {
      if (B.readOnly) return;
      clearTimeout(S.timer);
      var mk = $('[data-saved]'); if (mk) mk.textContent = __('Saving…', 'yalla-lms');
      S.timer = setTimeout(function () {
        var seq = ++S.seq;
        api('POST', 'exams/' + S.e.id, { items: itemsPayload() }).then(function (d) {
          if (seq !== S.seq) return;
          var selItem = S.sel !== null ? S.e.items[S.sel] : null, selKey = selItem ? (selItem.kind === 'pool' ? 'p' + S.sel : 'q' + selItem.id) : null;
          S.e.items = d.items; S.e.totals = d.totals; S.e.modified = d.modified;
          if (selKey) {
            S.sel = null;
            d.items.forEach(function (x, i) { if ((x.kind === 'pool' && selKey === 'p' + i) || (x.kind === 'q' && selKey === 'q' + x.id)) S.sel = i; });
          }
          if (S.tab === 'questions') { redrawList(); var m2 = $('[data-saved]'); if (m2) m2.textContent = __('All changes saved', 'yalla-lms') + ' · '; }
          if (!S.dirty) setState(stateText());
        }).catch(function (e) { var m3 = $('[data-saved]'); if (m3) m3.textContent = ''; toast((e && e.message) || __('The question list couldn’t be saved.', 'yalla-lms'), true); });
      }, now ? 0 : 500);
    }

    /* ---------------- settings tabs */

    var V = function (k) { return S.e.settings[k]; };
    function card(title, desc, inner) { return '<section class="yb-card ye-card"><h3>' + esc(title) + '</h3>' + (desc ? '<p class="yb-mut">' + esc(desc) + '</p>' : '') + inner + '</section>'; }
    function tg(k, label, desc) { return '<div class="yb-row" data-field="' + esc(k) + '"><div><b>' + esc(label) + '</b>' + (desc ? '<span>' + esc(desc) + '</span>' : '') + '</div><input class="yb-tg" type="checkbox" role="switch" data-s="' + esc(k) + '" data-t="bool"' + (V(k) ? ' checked' : '') + ' aria-label="' + esc(label) + '"></div>'; }
    function nm(k, label, desc, unit, attrs) { return '<div class="yb-row" data-field="' + esc(k) + '"><div><b>' + esc(label) + '</b>' + (desc ? '<span>' + esc(desc) + '</span>' : '') + '</div><div class="ye-unit"><input class="yb-in" type="number" min="0" data-s="' + esc(k) + '" data-t="int" value="' + esc(V(k) || 0) + '" aria-label="' + esc(label) + '" ' + (attrs || '') + '>' + (unit ? '<span>' + esc(unit) + '</span>' : '') + '</div></div>'; }
    function sg(k, label, desc, options) { return '<div class="yb-row ye-rowseg" data-field="' + esc(k) + '"><div><b>' + esc(label) + '</b>' + (desc ? '<span>' + esc(desc) + '</span>' : '') + '</div>' + seg('data-sseg="' + esc(k) + '"', options, V(k)) + '</div>'; }
    function dt(v) { return v ? String(v).replace(' ', 'T').slice(0, 16) : ''; }

    function settingsTab(tab) {
      var s = S.e.settings, e = S.e;
      if (tab === 'general') {
        var feat = e.featured && httpUrl(e.featured.url);
        return card(__('Basics', 'yalla-lms'), '',
            '<div class="yb-f" data-field="title"><label class="yb-lab" for="ye-et">' + esc(__('Exam title', 'yalla-lms')) + '</label><input id="ye-et" class="yb-in yb-in-title ye-title" data-ev="title" maxlength="200" value="' + esc(e.title) + '"></div>' +
            '<div class="yb-f" data-field="content"><label class="yb-lab">' + esc(__('Description', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('shown on the start page', 'yalla-lms')) + '</span></label><div class="ye-rte"><div class="ye-rte-bar">' + [['bold', 'bold'], ['italic', 'italic'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered'], ['link', 'link']].map(function (b) { return '<button type="button" data-gcmd="' + b[0] + '" aria-label="' + esc(b[0]) + '">' + icon(b[1], 16) + '</button>'; }).join('') + '</div><div class="ye-rte-area lg" contenteditable="true" data-ehtml role="textbox" aria-multiline="true" data-ph="' + esc(__('What the exam covers, the rules, what to bring…', 'yalla-lms')) + '"></div></div></div>' +
            '<div class="yb-row"><div><b>' + esc(__('Status', 'yalla-lms')) + '</b><span>' + esc(__('Drafts are hidden from students.', 'yalla-lms')) + '</span></div>' + seg('data-eseg="status"', [['publish', __('Published', 'yalla-lms')], ['draft', __('Draft', 'yalla-lms')]], e.status === 'draft' ? 'draft' : 'publish') + '</div>' +
            tg('start_page', __('Start page', 'yalla-lms'), __('Show the rules, the time and the attempts left before the student starts.', 'yalla-lms'))) +
          card(__('Cover image', 'yalla-lms'), __('Shown on the start page and in course lists.', 'yalla-lms'),
            (feat ? '<div class="ye-cover"><img src="' + esc(feat) + '" alt=""><div><button type="button" class="yb-btn sm" data-a="feat">' + esc(__('Replace', 'yalla-lms')) + '</button><button type="button" class="yb-btn ghost sm" data-a="feat-rm">' + esc(__('Remove', 'yalla-lms')) + '</button></div></div>' : '<button type="button" class="yb-drop" data-a="feat">' + icon('image', 22) + '<b>' + esc(__('Add a cover image', 'yalla-lms')) + '</b></button>')) +
          card(__('Where students find it', 'yalla-lms'), '',
            '<div class="yb-row"><div><b>' + esc(__('Course', 'yalla-lms')) + '</b><span>' + esc(B.courseName ? B.courseName : __('Not in a course yet. Add it from a course’s curriculum.', 'yalla-lms')) + '</span></div>' + (B.courseUrl ? '<button type="button" class="yb-btn sm" data-a="course">' + esc(__('Open curriculum', 'yalla-lms')) + '</button>' : '') + '</div>' +
            '<div class="yb-row"><div><b>' + esc(__('Link', 'yalla-lms')) + '</b><span class="ye-mono">' + esc(String(e.link || '').replace(/^https?:\/\//, '')) + '</span></div><button type="button" class="yb-btn sm" data-a="copy-link">' + icon('copy', 15) + esc(__('Copy', 'yalla-lms')) + '</button></div>' +
            '<div class="yb-row"><div><b>' + esc(__('Shortcode', 'yalla-lms')) + '</b><span>' + esc(__('Put the exam on any page or post.', 'yalla-lms')) + '</span></div><button type="button" class="ye-code" data-a="copy-code">' + esc(e.shortcode) + '</button></div>' +
            (e.course ? nm('drip_days', __('Opens after (days)', 'yalla-lms'), __('Used when the course releases content by days after enrolment.', 'yalla-lms'), __('days', 'yalla-lms')) +
              '<div class="yb-row" data-field="drip_date"><div><b>' + esc(__('Opens on', 'yalla-lms')) + '</b><span>' + esc(__('Used when the course releases content by date.', 'yalla-lms')) + '</span></div><input class="yb-in ye-short" type="datetime-local" data-s="drip_date" value="' + esc(dt(s.drip_date)) + '" aria-label="' + esc(__('Opens on', 'yalla-lms')) + '"></div>' : ''));
      }
      if (tab === 'styles') {
        var acc = s.accent || '', ac = acc || B.brand || '#3ddc97';
        return '<div class="ye-split">' + card(__('Look of the exam page', 'yalla-lms'), __('These apply to this exam only. The rest comes from your site design.', 'yalla-lms'),
            '<div class="yb-row" data-field="accent"><div><b>' + esc(__('Accent colour', 'yalla-lms')) + '</b><span>' + esc(acc ? __('Buttons, the progress bar and selected answers.', 'yalla-lms') : __('Uses your site’s brand colour.', 'yalla-lms')) + '</span></div><div class="ye-color"><input type="color" data-accent value="' + esc(ac) + '" aria-label="' + esc(__('Accent colour', 'yalla-lms')) + '"><input class="yb-in ye-mono" data-accent-t value="' + esc(acc) + '" placeholder="' + esc(B.brand || '') + '" maxlength="7" aria-label="' + esc(__('Accent colour code', 'yalla-lms')) + '">' + (acc ? '<button type="button" class="yb-btn ghost sm" data-a="accent-reset">' + esc(__('Use site colour', 'yalla-lms')) + '</button>' : '') + '</div></div>' +
            sg('theme', __('Theme', 'yalla-lms'), '', [['', __('Site default', 'yalla-lms')], ['light', __('Light', 'yalla-lms')], ['dark', __('Dark', 'yalla-lms')]]) +
            sg('width', __('Page width', 'yalla-lms'), __('How wide the questions run on large screens.', 'yalla-lms'), [['narrow', __('Narrow', 'yalla-lms')], ['normal', __('Normal', 'yalla-lms')], ['wide', __('Wide', 'yalla-lms')]]) +
            tg('show_progress', __('Progress bar', 'yalla-lms'), __('A thin bar under the top bar that fills as questions are answered.', 'yalla-lms'))) +
          '<section class="yb-card ye-card ye-prev" data-preview>' + stylePreview() + '</section></div>';
      }
      if (tab === 'settings') {
        var pp = +s.per_page, ppMode = pp === 1 ? '1' : (pp === 0 ? '0' : 'n');
        return card(__('Timer', 'yalla-lms'), '',
            sg('time_mode', __('Time limit for', 'yalla-lms'), '', [['exam', __('The whole exam', 'yalla-lms')], ['question', __('Each question', 'yalla-lms')]]) +
            (s.time_mode === 'question' ? nm('question_time', __('Seconds per question', 'yalla-lms'), __('The exam’s total time is this times the number of questions.', 'yalla-lms'), __('seconds', 'yalla-lms')) : nm('time_limit', __('Time limit', 'yalla-lms'), __('0 means no time limit.', 'yalla-lms'), __('minutes', 'yalla-lms'))) +
            sg('when_time_ends', __('When time runs out', 'yalla-lms'), '', [['submit', __('Submit the answers', 'yalla-lms')], ['abandon', __('End with no score', 'yalla-lms')]])) +
          card(__('Questions', 'yalla-lms'), '',
            tg('shuffle_questions', __('Shuffle questions', 'yalla-lms'), __('Each student sees the questions in a different order.', 'yalla-lms')) +
            tg('shuffle_answers', __('Shuffle answers', 'yalla-lms'), __('Answer order changes for every attempt (choice questions).', 'yalla-lms')) +
            '<div class="yb-row ye-rowseg" data-field="per_page"><div><b>' + esc(__('Questions per page', 'yalla-lms')) + '</b></div><div class="ye-pp">' + seg('data-pp', [['1', __('One at a time', 'yalla-lms')], ['0', __('All on one page', 'yalla-lms')], ['n', __('Groups of', 'yalla-lms')]], ppMode) + (ppMode === 'n' ? '<input class="yb-in ye-xs" type="number" min="2" max="200" data-s="per_page" data-t="int" value="' + esc(pp) + '" aria-label="' + esc(__('Questions per page', 'yalla-lms')) + '">' : '') + '</div></div>') +
          card(__('Moving around', 'yalla-lms'), '',
            tg('allow_back', __('Allow going back', 'yalla-lms'), __('Students can return to earlier questions.', 'yalla-lms')) +
            tg('nav_map', __('Question map', 'yalla-lms'), __('A grid of question numbers showing answered and marked ones.', 'yalla-lms')) +
            tg('mark_review', __('Mark for review', 'yalla-lms'), __('Students can flag questions to come back to.', 'yalla-lms')) +
            tg('finish_early', __('Finish early', 'yalla-lms'), __('Show “Finish exam” before the last question.', 'yalla-lms')) +
            tg('clear_button', __('Clear answer button', 'yalla-lms'), '') +
            tg('require_all', __('Every question must be answered', 'yalla-lms'), __('The exam can’t be submitted with empty answers.', 'yalla-lms'))) +
          card(__('While answering', 'yalla-lms'), '',
            tg('show_hints', __('Hints', 'yalla-lms'), __('Questions with a hint show a “Show hint” button.', 'yalla-lms')) +
            tg('show_points', __('Show points', 'yalla-lms'), __('Each question shows what it’s worth.', 'yalla-lms')) +
            tg('show_type', __('Show question type', 'yalla-lms'), '') +
            tg('instant_feedback', __('Show right or wrong straight away', 'yalla-lms'), __('Students see the result of each answer before moving on.', 'yalla-lms')) +
            (s.instant_feedback ? nm('feedback_time', __('Correct answer display time', 'yalla-lms'), __('Seconds the result stays before the next question opens, when questions show one at a time. 0 waits for the student.', 'yalla-lms'), __('seconds', 'yalla-lms'), 'max="60"') : '')) +
          card(__('Integrity', 'yalla-lms'), '',
            tg('full_screen', __('Full screen', 'yalla-lms'), __('The exam runs in full screen.', 'yalla-lms')) +
            nm('max_violations', __('Submit after leaving the window', 'yalla-lms'), __('Submit automatically after this many times. 0 turns it off.', 'yalla-lms'), __('times', 'yalla-lms')));
      }
      if (tab === 'results') {
        return card(__('Passing', 'yalla-lms'), '',
            nm('pass_mark', __('Pass mark', 'yalla-lms'), '', '%', 'max="100"') +
            nm('negative', __('Negative marking', 'yalla-lms'), __('A wrong answer loses this share of the question’s points. 0 turns it off.', 'yalla-lms'), '%', 'max="100"') +
            sg('show_score_as', __('Show the score as', 'yalla-lms'), '', [['percent', __('Percent', 'yalla-lms')], ['points', __('Points', 'yalla-lms')], ['both', __('Both', 'yalla-lms')], ['hidden', __('Hidden', 'yalla-lms')]]) +
            tg('retake_button', __('Retake button', 'yalla-lms'), __('Shown on the result page while attempts are left.', 'yalla-lms')) +
            tg('rating', __('Ask for a rating', 'yalla-lms'), __('Students rate the exam from 1 to 5 stars, with an optional comment, on the result page. The average shows in Exam Results.', 'yalla-lms'))) +
          card(__('Answer review', 'yalla-lms'), '',
            '<div class="yb-row" data-field="review"><div><b>' + esc(__('Students can review their answers', 'yalla-lms')) + '</b></div><select class="yb-in ye-sel" data-s="review" aria-label="' + esc(__('Answer review', 'yalla-lms')) + '">' + [['after', __('Right after the exam', 'yalla-lms')], ['passed', __('Only when they pass', 'yalla-lms')], ['closed', __('After the exam closes', 'yalla-lms')], ['never', __('Never', 'yalla-lms')]].map(function (o) { return '<option value="' + o[0] + '"' + (s.review === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>' +
            tg('review_correct', __('Show the correct answers', 'yalla-lms'), '') +
            tg('show_explanations', __('Show explanations', 'yalla-lms'), '')) +
          card(__('Messages', 'yalla-lms'), __('Shown on the result page. A message for a score range replaces these.', 'yalla-lms'),
            '<div class="yb-two"><div class="yb-f"><label class="yb-lab" for="ye-pm">' + esc(__('When they pass', 'yalla-lms')) + '</label><textarea id="ye-pm" class="yb-in" rows="3" data-s="pass_message">' + esc(txt(s.pass_message)) + '</textarea></div>' +
            '<div class="yb-f"><label class="yb-lab" for="ye-fm">' + esc(__('When they don’t pass', 'yalla-lms')) + '</label><textarea id="ye-fm" class="yb-in" rows="3" data-s="fail_message">' + esc(txt(s.fail_message)) + '</textarea></div></div>' +
            '<div class="yb-f" data-field="intervals"><label class="yb-lab">' + esc(KW ? __('Messages by score or keyword', 'yalla-lms') : __('Messages by score', 'yalla-lms')) + '</label><div class="ye-iv" data-iv>' + intervals() + '</div><button type="button" class="yb-btn sm" data-a="iv-add">' + icon('plus', 15) + esc(__('Add a score range', 'yalla-lms')) + '</button></div>');
      }
      if (tab === 'limits') {
        var roles = B.roles || {};
        return card(__('Attempts', 'yalla-lms'), '',
            nm('max_attempts', __('Attempts per student', 'yalla-lms'), __('0 means unlimited.', 'yalla-lms'), '') +
            tg('only_if_failed', __('Retakes only until they pass', 'yalla-lms'), __('No new attempts once the student has passed.', 'yalla-lms')) +
            nm('max_takers', __('Most students', 'yalla-lms'), __('Close the exam once this many different people have taken it. 0 means no limit.', 'yalla-lms'), '')) +
          card(__('Who can take it', 'yalla-lms'), '',
            tg('logged_in_only', __('Signed-in students only', 'yalla-lms'), __('Turn off to let guests take it with their name and email.', 'yalla-lms')) +
            '<div class="yb-f ye-roles" data-field="roles"><label class="yb-lab">' + esc(__('Only these roles', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('none ticked means everyone', 'yalla-lms')) + '</span></label><div class="ye-chips">' + Object.keys(roles).map(function (k) { return '<label class="ye-chip"><input type="checkbox" data-role value="' + esc(k) + '"' + ((s.roles || []).indexOf(k) !== -1 ? ' checked' : '') + '><span>' + esc(roles[k]) + '</span></label>'; }).join('') + '</div></div>' +
            '<div class="yb-row" data-field="password"><div><b>' + esc(__('Password', 'yalla-lms')) + '</b><span>' + esc(__('Students type it before they start. Leave empty for none.', 'yalla-lms')) + '</span></div><input class="yb-in ye-short" data-s="password" value="' + esc(s.password) + '" autocomplete="off" spellcheck="false" aria-label="' + esc(__('Password', 'yalla-lms')) + '"></div>' +
            '<div class="yb-f" data-field="access_codes"><label class="yb-lab">' + esc(__('Access codes', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('like coupons: each opens the exam for a set number of students', 'yalla-lms')) + '</span></label><div class="ye-iv" data-rwl="access_codes">' + rows('access_codes') + '</div><div class="ye-rwbtns"><button type="button" class="yb-btn sm" data-a="rw-add" data-list="access_codes">' + icon('plus', 15) + esc(__('Add a code', 'yalla-lms')) + '</button><button type="button" class="yb-btn sm" data-a="code-gen">' + icon('sparkles', 15) + esc(__('Make 10 codes', 'yalla-lms')) + '</button></div></div>') +
          card(__('Schedule', 'yalla-lms'), __('Times are in the site’s time zone.', 'yalla-lms'),
            '<div class="yb-row" data-field="starts_at"><div><b>' + esc(__('Opens', 'yalla-lms')) + '</b><span>' + esc(__('Empty means open now.', 'yalla-lms')) + '</span></div><input class="yb-in ye-short" type="datetime-local" data-s="starts_at" value="' + esc(dt(s.starts_at)) + '" aria-label="' + esc(__('Opens', 'yalla-lms')) + '"></div>' +
            '<div class="yb-row" data-field="ends_at"><div><b>' + esc(__('Closes', 'yalla-lms')) + '</b><span>' + esc(__('Attempts in progress are submitted when it closes.', 'yalla-lms')) + '</span></div><input class="yb-in ye-short" type="datetime-local" data-s="ends_at" value="' + esc(dt(s.ends_at)) + '" aria-label="' + esc(__('Closes', 'yalla-lms')) + '"></div>');
      }
      if (tab === 'userdata') {
        return card(__('Details asked from guests', 'yalla-lms'), __('Signed-in students are never asked; their account details are used.', 'yalla-lms'),
          (s.logged_in_only ? '<div class="yb-note">' + icon('info', 16) + '<span>' + esc(__('Only signed-in students can take this exam, so this form isn’t shown.', 'yalla-lms')) + ' <button type="button" class="yb-link" data-a="allow-guests">' + esc(__('Allow guests', 'yalla-lms')) + '</button></span></div>' : '') +
          tg('ask_name', __('Name', 'yalla-lms'), __('Required when on.', 'yalla-lms')) +
          tg('ask_email', __('Email', 'yalla-lms'), __('Required when on. The result is sent here.', 'yalla-lms')) +
          tg('ask_phone', __('Phone', 'yalla-lms'), __('Optional for the student.', 'yalla-lms'))) +
          card(__('Your own questions', 'yalla-lms'), __('Extra fields on the start page, for every student, signed in or not. Answers show in the result and in the Excel export.', 'yalla-lms'),
          '<div class="yb-f" data-field="custom_fields"><div class="ye-iv" data-rwl="custom_fields">' + rows('custom_fields') + '</div><button type="button" class="yb-btn sm" data-a="rw-add" data-list="custom_fields">' + icon('plus', 15) + esc(__('Add a field', 'yalla-lms')) + '</button></div>');
      }
      if (tab === 'email') {
        var fg = { '': sprintf(/* translators: %s: site setting */ __('Course setting (%s)', 'yalla-lms'), B.finalGrade || ''), highest: __('Highest attempt', 'yalla-lms'), average: __('Average of attempts', 'yalla-lms'), first: __('First attempt', 'yalla-lms'), last: __('Last attempt', 'yalla-lms') };
        var certOpts = '<option value="">' + esc(sprintf(/* translators: %s: template */ __('Site default (%s)', 'yalla-lms'), B.certDef || '')) + '</option>' + Object.keys(B.certs || {}).map(function (k) { return '<option value="' + esc(k) + '"' + (s.cert_template === k ? ' selected' : '') + '>' + esc(B.certs[k]) + '</option>'; }).join('');
        return card(__('Emails', 'yalla-lms'), '',
            tg('email_student', __('Email the student their result', 'yalla-lms'), __('Sent when the exam is graded, with a link to their answers.', 'yalla-lms')) +
            tg('email_only_passed', __('Only when they pass', 'yalla-lms'), '') +
            tg('email_admin', __('Email the site admin', 'yalla-lms'), __('Each finished attempt, with a link to the result.', 'yalla-lms'))) +
          card(__('Course and certificate', 'yalla-lms'), e.course ? sprintf(/* translators: %s: course */ __('Students get the certificate of “%s” when they complete the course. This exam counts toward it as set below.', 'yalla-lms'), B.courseName) : __('Add this exam to a course to count it toward the course certificate, or give it its own certificate below.', 'yalla-lms'),
            tg('pass_required', __('Must pass to complete it', 'yalla-lms'), __('Course progress counts this exam only once it’s passed.', 'yalla-lms')) +
            tg('cert_on', __('Issue a certificate when passed', 'yalla-lms'), __('The exam’s own certificate, with its title and the score, verifiable like course certificates. Works for exams outside courses too.', 'yalla-lms')) +
            (s.cert_on ? '<div class="yb-row" data-field="cert_template"><div><b>' + esc(__('Certificate template', 'yalla-lms')) + '</b><span>' + esc(__('Make your own in Certificates › Builder.', 'yalla-lms')) + '</span></div><select class="yb-in ye-sel" data-s="cert_template" aria-label="' + esc(__('Certificate template', 'yalla-lms')) + '">' + certOpts + '</select></div>' : '') +
            '<div class="yb-row" data-field="final_grade"><div><b>' + esc(__('Grade on the certificate', 'yalla-lms')) + '</b><span>' + esc(__('Which attempt counts when a student takes it more than once.', 'yalla-lms')) + '</span></div><select class="yb-in ye-sel" data-s="final_grade" aria-label="' + esc(__('Grade on the certificate', 'yalla-lms')) + '">' + Object.keys(fg).map(function (k) { return '<option value="' + esc(k) + '"' + ((s.final_grade || '') === k ? ' selected' : '') + '>' + esc(fg[k]) + '</option>'; }).join('') + '</select></div>');
      }
      return '';
    }

    // Access codes and custom fields: rows edited in place (data-rw = list, data-i = row, data-k = key).
    // The two lists edited in rows; a name read back from the page is only ever one of these.
    function rowList(name) { return name === 'access_codes' ? 'access_codes' : (name === 'custom_fields' ? 'custom_fields' : ''); }
    function rows(name) {
      var list = rowList(name);
      if (!list) return '';
      var r = S.e.settings[list] || [];
      if (!r.length) return '<p class="yb-mut sm ye-ivnone">' + esc(list === 'access_codes' ? __('No access codes. Add some to sell or hand out entry to this exam.', 'yalla-lms') : __('No extra fields yet. For example: “School”, “Student ID” or “City”.', 'yalla-lms')) + '</p>';
      var used = (S.e.code_uses || {});
      return r.map(function (x, i) {
        var at = ' data-rw="' + list + '" data-i="' + i + '"';
        if (list === 'access_codes') {
          var n = (used[x.code] || []).length;
          return '<div class="ye-ivr ye-rw"><input class="yb-in ye-mono" data-k="code"' + at + ' value="' + esc(x.code) + '" maxlength="40" spellcheck="false" aria-label="' + esc(__('Code', 'yalla-lms')) + '" placeholder="' + esc(__('Code', 'yalla-lms')) + '">' +
            '<input class="yb-in ye-xs" type="number" min="0" data-k="uses"' + at + ' value="' + esc(x.uses || 0) + '" aria-label="' + esc(__('Students it opens for (0 = no limit)', 'yalla-lms')) + '" title="' + esc(__('Students it opens for (0 = no limit)', 'yalla-lms')) + '">' +
            '<span class="yb-mut sm">' + esc(sprintf(/* translators: %d: students */ __('used by %d', 'yalla-lms'), n)) + '</span>' +
            '<button type="button" class="yb-ib" data-a="rw-rm" data-list="' + list + '" data-i="' + i + '" aria-label="' + esc(__('Remove', 'yalla-lms')) + '">' + icon('trash-2', 16) + '</button></div>';
        }
        var types = [['text', __('Text', 'yalla-lms')], ['textarea', __('Long text', 'yalla-lms')], ['number', __('Number', 'yalla-lms')], ['date', __('Date', 'yalla-lms')], ['select', __('Choice', 'yalla-lms')]];
        return '<div class="ye-ivr ye-rw ye-cf"><input class="yb-in" data-k="label"' + at + ' value="' + esc(x.label) + '" maxlength="120" placeholder="' + esc(__('Field name', 'yalla-lms')) + '" aria-label="' + esc(__('Field name', 'yalla-lms')) + '">' +
          '<select class="yb-in ye-sel" data-k="type"' + at + ' aria-label="' + esc(__('Field type', 'yalla-lms')) + '">' + types.map(function (o) { return '<option value="' + o[0] + '"' + (x.type === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
          '<label class="ye-chip"><input type="checkbox" data-k="required"' + at + (x.required ? ' checked' : '') + '><span>' + esc(__('Required', 'yalla-lms')) + '</span></label>' +
          '<button type="button" class="yb-ib" data-a="rw-rm" data-list="' + list + '" data-i="' + i + '" aria-label="' + esc(__('Remove', 'yalla-lms')) + '">' + icon('trash-2', 16) + '</button>' +
          (x.type === 'select' ? '<input class="yb-in ye-cf-opts" data-k="options"' + at + ' value="' + esc((x.options || []).join(', ')) + '" placeholder="' + esc(__('Choices, separated by commas', 'yalla-lms')) + '" aria-label="' + esc(__('Choices, separated by commas', 'yalla-lms')) + '">' : '') + '</div>';
      }).join('');
    }
    function redrawRows(name) { var list = rowList(name); var b = list && $('[data-rwl="' + list + '"]'); if (b) b.innerHTML = rows(list); }
    function randomCode() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = '', r = new Uint8Array(8); (window.crypto || window.msCrypto).getRandomValues(r); for (var i = 0; i < 8; i++) c += a[r[i] % a.length]; return c; }

    function intervals() {
      var iv = S.e.settings.intervals || [];
      if (!iv.length) return '<p class="yb-mut sm ye-ivnone">' + esc(__('No ranges yet. For example: 0–49% “Review chapter 2”, 90–100% “Excellent work”.', 'yalla-lms')) + '</p>';
      return iv.map(function (r, i) {
        var byKw = !!(KW && r.keyword);
        return '<div class="ye-ivr' + (byKw ? ' kw' : '') + '">' + (KW ? kwSelect('data-iv="keyword" data-i="' + i + '"', r.keyword || '', __('Keyword', 'yalla-lms'), __('Score', 'yalla-lms')) : '') +
          '<input class="yb-in ye-xs" type="number" min="0" max="100" data-iv="min" data-i="' + i + '" value="' + esc(r.min) + '" aria-label="' + esc(__('From percent', 'yalla-lms')) + '"' + (byKw ? ' hidden' : '') + '><span' + (byKw ? ' hidden' : '') + '>–</span><input class="yb-in ye-xs" type="number" min="0" max="100" data-iv="max" data-i="' + i + '" value="' + esc(r.max) + '" aria-label="' + esc(__('To percent', 'yalla-lms')) + '"' + (byKw ? ' hidden' : '') + '><span' + (byKw ? ' hidden' : '') + '>%</span>' +
          '<input class="yb-in" data-iv="message" data-i="' + i + '" value="' + esc(txt(r.message)) + '" placeholder="' + esc(__('Message for this range', 'yalla-lms')) + '" aria-label="' + esc(__('Message for this range', 'yalla-lms')) + '">' +
          '<button type="button" class="yb-ib" data-a="iv-rm" data-i="' + i + '" aria-label="' + esc(__('Remove range', 'yalla-lms')) + '">' + icon('trash-2', 16) + '</button></div>';
      }).join('');
    }

    function stylePreview() {
      var s = S.e.settings, acc = /^#[0-9a-f]{6}$/i.test(s.accent || '') ? s.accent : (B.brand || '#3ddc97');
      var w = s.width === 'narrow' ? 62 : (s.width === 'wide' ? 100 : 82);
      return '<h3>' + esc(__('Preview', 'yalla-lms')) + '</h3><div class="ye-pv ' + esc(s.theme || 'site') + '" style="--pv:' + esc(acc) + '">' +
        '<div class="ye-pv-top"><span></span><b>' + esc(S.e.title) + '</b></div>' + (s.show_progress ? '<i class="ye-pv-bar"><i></i></i>' : '') +
        '<div class="ye-pv-q" style="width:' + w + '%"><small>' + esc(sprintf(/* translators: 1: number 2: total */ __('Question %1$d of %2$d', 'yalla-lms'), 1, Math.max(1, totals().n))) + '</small><p>' + esc(__('Which part of the cell makes energy?', 'yalla-lms')) + '</p>' +
        '<div class="ye-pv-o on">' + esc(__('Mitochondria', 'yalla-lms')) + '</div><div class="ye-pv-o">' + esc(__('Ribosome', 'yalla-lms')) + '</div><span class="ye-pv-btn">' + esc(__('Next question', 'yalla-lms')) + '</span></div></div>' +
        '<p class="yb-mut sm">' + esc(__('A sketch of the exam page. Open Preview to see the real one.', 'yalla-lms')) + '</p>';
    }

    function refreshPreview() { var p = $('[data-preview]'); if (p) p.innerHTML = stylePreview(); }

    /* ---------------- saving */

    function examPayload() {
      var s = clone(S.e.settings);
      ['starts_at', 'ends_at', 'drip_date'].forEach(function (k) { s[k] = s[k] ? String(s[k]).replace('T', ' ') : ''; });
      return { title: S.e.title, content: S.e.content, status: S.e.status, featured: S.e.featured ? S.e.featured.id : 0, settings: s };
    }

    function save() {
      if (B.readOnly || S.busy) return Promise.resolve(null);
      if (!String(S.e.title || '').trim()) { showError({ message: __('Give the exam a title.', 'yalla-lms'), data: { field: 'title' } }); return Promise.resolve(null); }
      S.busy = true; setState(__('Saving…', 'yalla-lms'));
      $$('.yb-invalid').forEach(function (x) { x.classList.remove('yb-invalid'); });
      var btn = $('[data-a=save]'); if (btn) btn.disabled = true;
      return api('POST', 'exams/' + S.e.id, examPayload()).then(function (d) {
        S.busy = false; S.dirty = false;
        var items = S.e.items; S.e = d; S.e.items = d.items || items;
        if (btn) btn.disabled = false;
        var tt = $('[data-top-title]'); if (tt) tt.textContent = d.title;
        setState(stateText()); toast(__('Exam saved', 'yalla-lms'));
        if (S.tab !== 'questions') drawTab();
        return d;
      }).catch(function (e) { S.busy = false; if (btn) btn.disabled = false; setState(stateText()); showError(e); return null; });
    }

    function showError(e) {
      toast((e && e.message) || __('Something went wrong. Try again.', 'yalla-lms'), true);
      var f = e && e.data && e.data.field;
      if (!f) return;
      var tab = FIELD_TAB[f] || findTab(f);
      if (tab && S.tab !== tab) go(tab);
      var el = $('[data-field="' + CSS.escape(String(f)) + '"]');
      if (el) { el.classList.add('yb-invalid'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); var i = el.querySelector('input,textarea,select,[contenteditable]'); if (i) i.focus(); }
    }
    function findTab(f) {
      var map = { styles: ['accent', 'theme', 'width', 'show_progress'], settings: ['time_limit', 'time_mode', 'question_time', 'when_time_ends', 'shuffle_questions', 'shuffle_answers', 'per_page', 'allow_back', 'nav_map', 'mark_review', 'show_hints', 'show_points', 'show_type', 'instant_feedback', 'finish_early', 'clear_button', 'require_all', 'full_screen', 'max_violations'], results: ['pass_mark', 'negative', 'show_score_as', 'review', 'review_correct', 'show_explanations', 'pass_message', 'fail_message', 'retake_button'], limits: ['max_attempts', 'only_if_failed', 'logged_in_only', 'roles', 'password', 'max_takers', 'access_codes'], userdata: ['ask_name', 'ask_email', 'ask_phone', 'custom_fields'], email: ['email_student', 'email_only_passed', 'email_admin', 'final_grade', 'pass_required', 'cert_on', 'cert_template'] };
      for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k) && map[k].indexOf(f) !== -1) return k;
      return 'general';
    }

    function copy(text) {
      var done = function () { toast(__('Copied', 'yalla-lms')); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { window.prompt(__('Copy this:', 'yalla-lms'), text); });
      else window.prompt(__('Copy this:', 'yalla-lms'), text);
    }

    /* ---------------- events */

    host.addEventListener('input', function (e) {
      var el = e.target;
      if (el.closest('.ye-edbox')) return;
      var k = el.getAttribute('data-s');
      if (k && Object.prototype.hasOwnProperty.call(S.e.settings, k)) {
        var t = el.getAttribute('data-t');
        S.e.settings[k] = t === 'bool' ? el.checked : (t === 'int' ? (el.value === '' ? 0 : Math.max(0, parseInt(el.value, 10) || 0)) : el.value);
        markDirty(); var f = el.closest('.yb-invalid'); if (f) f.classList.remove('yb-invalid');
        if (S.tab === 'styles') refreshPreview();
        return;
      }
      var ev = el.getAttribute('data-ev');
      if (ev === 'title') { S.e.title = el.value; markDirty(); var tt = $('[data-top-title]'); if (tt) tt.textContent = el.value; return; }
      if (el.hasAttribute('data-ehtml')) { S.e.content = el.innerHTML; markDirty(); return; }
      var rw = rowList(el.getAttribute('data-rw'));
      if (rw) {
        var row = (S.e.settings[rw] || [])[+el.getAttribute('data-i')], k2 = el.getAttribute('data-k');
        if (row) {
          if (k2 === 'uses') row.uses = Math.max(0, parseInt(el.value, 10) || 0);
          else if (k2 === 'code') row.code = el.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
          else if (k2 === 'required') row.required = el.checked;
          else if (k2 === 'options') row.options = el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
          else if (k2 === 'type') { row.type = el.value; redrawRows(rw); }
          else if (k2 === 'label') row.label = el.value;
          markDirty();
        }
        return;
      }
      var iv = el.getAttribute('data-iv');
      if (iv) {
        var r = S.e.settings.intervals[+el.getAttribute('data-i')];
        if (r) {
          if (iv === 'keyword') { r.keyword = /^[A-Z]$/.test(el.value) ? el.value : ''; $('[data-iv]').innerHTML = intervals(); }
          else if (iv === 'message') r.message = el.value;
          else if (iv === 'min' || iv === 'max') r[iv] = Math.max(0, Math.min(100, parseInt(el.value, 10) || 0));
          markDirty();
        }
        return;
      }
      if (el.hasAttribute('data-accent') || el.hasAttribute('data-accent-t')) {
        var v = el.value.trim();
        if (el.hasAttribute('data-accent-t') && v && !/^#[0-9a-f]{6}$/i.test(v)) return;
        S.e.settings.accent = v; markDirty();
        var other = el.hasAttribute('data-accent') ? $('[data-accent-t]') : $('[data-accent]'); if (other && v) other.value = v;
        refreshPreview(); return;
      }
      if (el.hasAttribute('data-role')) { S.e.settings.roles = $$('[data-role]:checked').map(function (x) { return x.value; }); markDirty(); }
    });
    host.addEventListener('change', function (e) {
      var el = e.target;
      if (el.closest('.ye-edbox')) return;
      if (el.matches('select[data-s],input[type=datetime-local][data-s]')) { S.e.settings[el.getAttribute('data-s')] = el.value; markDirty(); }
      if (el.matches('[data-rw][data-k=type],[data-rw][data-k=required]')) { var rr = (S.e.settings[rowList(el.getAttribute('data-rw'))] || [])[+el.getAttribute('data-i')]; if (rr) { if (el.getAttribute('data-k') === 'type') { rr.type = el.value; redrawRows(el.getAttribute('data-rw')); } else rr.required = el.checked; markDirty(); } }
      if (el.matches('[data-s=instant_feedback],[data-s=cert_on]')) drawTab();
      if (el.matches('[data-s=logged_in_only],[data-s=time_mode]')) drawTab();
    });

    host.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.ye-edbox')) return;
      var tb = t.closest('[data-tab]'); if (tb) { go(tb.getAttribute('data-tab')); return; }
      var ss = t.closest('[data-sseg]');
      if (ss) { S.e.settings[ss.getAttribute('data-sseg')] = ss.getAttribute('data-v'); markDirty(); drawTab(); return; }
      var es = t.closest('[data-eseg]');
      if (es) { S.e[es.getAttribute('data-eseg')] = es.getAttribute('data-v'); markDirty(); drawTab(); return; }
      var pp = t.closest('[data-pp]');
      if (pp) { var v = pp.getAttribute('data-v'); S.e.settings.per_page = v === 'n' ? Math.max(2, +S.e.settings.per_page > 1 ? +S.e.settings.per_page : 5) : +v; markDirty(); drawTab(); return; }
      var gc = t.closest('[data-gcmd]');
      if (gc) {
        e.preventDefault(); var area = $('[data-ehtml]'); area.focus(); var c = gc.getAttribute('data-gcmd');
        if (c === 'link') { var u = window.prompt(__('Link address', 'yalla-lms'), 'https://'); if (u && httpUrl(u)) document.execCommand('createLink', false, httpUrl(u)); }
        else document.execCommand(c, false, null);
        S.e.content = area.innerHTML; markDirty(); return;
      }
      var a = t.closest('[data-a]'); if (!a) return;
      var act = a.getAttribute('data-a'), i = +a.getAttribute('data-i');
      switch (act) {
        case 'back':
          if ((S.dirty || (S.E && S.E.dirty)) && !window.confirm(__('Leave without saving your changes?', 'yalla-lms'))) break;
          S.dirty = false; if (S.E) S.E.dirty = false; go2(B.back); break;
        case 'preview': (S.dirty ? save() : Promise.resolve(S.e)).then(function (d) { var u = d && httpUrl(d.link); if (u) window.open(u, '_blank', 'noopener'); }); break;
        case 'results': go2(B.results); break;
        case 'course': go2(B.courseUrl); break;
        case 'save': save(); break;
        case 'as-default':
          (S.dirty ? save() : Promise.resolve(S.e)).then(function (d) { if (!d) return; return api('POST', 'exams/' + S.e.id + '/as-default').then(function () { toast(__('New exams will start with these settings.', 'yalla-lms')); }); }).catch(function (er) { toast((er && er.message) || __('That didn’t work.', 'yalla-lms'), true); });
          break;
        case 'copy-code': copy(S.e.shortcode); break;
        case 'copy-link': copy(S.e.link); break;
        case 'new': if (S.E && S.E.dirty && !window.confirm(__('Leave this question without saving it?', 'yalla-lms'))) break; S.E = null; S.sel = null; S.newType = (B.defaults && B.defaults.type) || 'single'; drawTab(); break;
        case 'new-type': S.E = null; S.sel = null; S.newType = a.getAttribute('data-type'); drawTab(); break;
        case 'pick':
          if (S.sel === i) break;
          if (S.E && S.E.dirty && !window.confirm(__('Leave this question without saving it?', 'yalla-lms'))) break;
          S.E = null; S.newType = null; S.sel = i; drawTab(); break;
        case 'rm':
          var it = S.e.items[i]; if (!it) break;
          if (it.kind === 'q' && !window.confirm(sprintf(/* translators: %s: question */ __('Remove “%s” from this exam? It stays in the question bank.', 'yalla-lms'), txt(it.title)))) break;
          if (S.sel === i) { S.sel = null; S.E = null; } else if (S.sel !== null && S.sel > i) S.sel--;
          S.e.items.splice(i, 1); drawTab(); saveItems(true); break;
        case 'from-bank': fromBank(); break;
        case 'pool': newPool(); break;
        case 'feat': media({ title: __('Cover image', 'yalla-lms'), type: 'image' }, function (img) { S.e.featured = { id: img.id, url: img.url }; markDirty(); drawTab(); }); break;
        case 'feat-rm': S.e.featured = null; markDirty(); drawTab(); break;
        case 'accent-reset': S.e.settings.accent = ''; markDirty(); drawTab(); break;
        case 'rw-add':
          var ln = rowList(a.getAttribute('data-list'));
          if (!ln) break;
          S.e.settings[ln] = (S.e.settings[ln] || []).concat([ln === 'access_codes' ? { code: randomCode(), uses: 1 } : { label: '', type: 'text', required: false, options: [] }]);
          markDirty(); redrawRows(ln); break;
        case 'rw-rm': var rl = rowList(a.getAttribute('data-list')); if (rl && S.e.settings[rl]) { S.e.settings[rl].splice(i, 1); markDirty(); redrawRows(rl); } break;
        case 'code-gen':
          for (var gi = 0; gi < 10; gi++) S.e.settings.access_codes = (S.e.settings.access_codes || []).concat([{ code: randomCode(), uses: 1 }]);
          markDirty(); redrawRows('access_codes'); break;
        case 'iv-add': S.e.settings.intervals = (S.e.settings.intervals || []).concat([{ min: 0, max: 100, message: '' }]); markDirty(); $('[data-iv]').innerHTML = intervals(); break;
        case 'iv-rm': S.e.settings.intervals.splice(i, 1); markDirty(); $('[data-iv]').innerHTML = intervals(); break;
        case 'allow-guests': S.e.settings.logged_in_only = false; markDirty(); drawTab(); break;
      }
    });

    function go2(u) { var s = sameSite(u); if (s) window.location.href = s; } // dom-sink-ok: sameSite() returns same-origin http(s) only

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!document.querySelector('.ye-modal')) save(); }
      if (e.key === 'Escape') closeModal();
    });
    window.addEventListener('beforeunload', function (e) { if (S.dirty || (S.E && S.E.dirty)) { e.preventDefault(); e.returnValue = ''; } });

    render();
  }

  /* ============================================================ bank mode */

  function bank() {
    var S = { s: '', cat: 0, type: '', status: '', page: 1, per: +B.perPage || 25, rows: [], total: 0, E: null };
    var timer;

    function render() {
      host.innerHTML =
        '<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px" data-count>&nbsp;</div><h1 class="yl-h1">' + esc(__('Question bank', 'yalla-lms')) + '</h1></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="yl-btn" data-a="cat-new">' + icon('folder-plus', 16) + esc(__('New category', 'yalla-lms')) + '</button>' +
        '<button type="button" class="yl-btn pri" data-a="new"' + (B.readOnly ? ' disabled' : '') + '>' + icon('plus', 16) + esc(__('New question', 'yalla-lms')) + '</button></div></div>' +
        '<div class="ye-bank-lay">' +
          '<aside class="yl-tile ye-cats" data-cats></aside>' +
          '<section class="yl-tile ye-bank-main">' +
            '<div class="ye-tool"><label class="ye-search">' + icon('search', 16) + '<input type="search" data-f="s" placeholder="' + esc(__('Search questions', 'yalla-lms')) + '" aria-label="' + esc(__('Search questions', 'yalla-lms')) + '"></label>' +
            '<select class="yb-in" data-f="type" aria-label="' + esc(__('Type', 'yalla-lms')) + '"><option value="">' + esc(__('All types', 'yalla-lms')) + '</option>' + (B.types || []).map(function (t) { return '<option value="' + esc(t.k) + '">' + esc(t.label) + '</option>'; }).join('') + '</select>' +
            '<select class="yb-in" data-f="status" aria-label="' + esc(__('Status', 'yalla-lms')) + '"><option value="">' + esc(__('Any status', 'yalla-lms')) + '</option><option value="publish">' + esc(__('Published', 'yalla-lms')) + '</option><option value="draft">' + esc(__('Draft', 'yalla-lms')) + '</option></select></div>' +
            '<div data-list><div class="yb-loading">' + esc(__('Loading…', 'yalla-lms')) + '</div></div>' +
          '</section>' +
        '</div>' +
        '<div class="ye-drawer" data-drawer hidden><div class="ye-drawer-in" data-drawer-in role="dialog" aria-modal="true" aria-label="' + esc(__('Question editor', 'yalla-lms')) + '"></div></div>';
      drawCats(); load();
      host.setAttribute('aria-busy', 'false');
    }

    function drawCats() {
      var box = $('[data-cats]');
      var kids = {}; CATS.forEach(function (c) { (kids[c.parent] = kids[c.parent] || []).push(c); });
      var ids = {}; CATS.forEach(function (c) { ids[c.id] = true; });
      function branch(parent, depth) {
        return (kids[parent] || []).map(function (c) {
          return '<div class="ye-cat-row' + (S.cat === c.id ? ' on' : '') + '" style="--d:' + depth + '"><button type="button" class="ye-cat-b" data-cat="' + esc(c.id) + '">' + (depth ? icon('subdirectory', 15) : icon('folder', 16)) + '<span>' + esc(c.name) + '</span><em>' + treeCount(c.id) + '</em></button>' +
            '<span class="ye-cat-act"><button type="button" class="yb-ib sm" data-a="cat-sub" data-id="' + esc(c.id) + '" aria-label="' + esc(sprintf(/* translators: %s: category */ __('Add a category inside %s', 'yalla-lms'), c.name)) + '">' + icon('plus', 14) + '</button>' +
            (B.isAdmin ? '<button type="button" class="yb-ib sm" data-a="cat-edit" data-id="' + esc(c.id) + '" aria-label="' + esc(sprintf(/* translators: %s: category */ __('Edit %s', 'yalla-lms'), c.name)) + '">' + icon('pencil', 14) + '</button><button type="button" class="yb-ib sm" data-a="cat-rm" data-id="' + esc(c.id) + '" aria-label="' + esc(sprintf(/* translators: %s: category */ __('Delete %s', 'yalla-lms'), c.name)) + '">' + icon('trash-2', 14) + '</button>' : '') + '</span></div>' + branch(c.id, depth + 1);
        }).join('');
      }
      // Orphans (parent missing) show at the top level.
      CATS.forEach(function (c) { if (c.parent && !ids[c.parent]) { (kids[0] = kids[0] || []).push(c); } });
      box.innerHTML = '<h6>' + esc(__('Categories', 'yalla-lms')) + '</h6>' +
        '<div class="ye-cat-row' + (S.cat === 0 ? ' on' : '') + '"><button type="button" class="ye-cat-b" data-cat="0">' + icon('layers', 16) + '<span>' + esc(__('All questions', 'yalla-lms')) + '</span><em data-allcount>' + (S.allTotal == null ? '' : esc(S.allTotal)) + '</em></button></div>' +
        '<div class="ye-cat-row' + (S.cat === -1 ? ' on' : '') + '"><button type="button" class="ye-cat-b" data-cat="-1">' + icon('folder', 16) + '<span>' + esc(__('No category', 'yalla-lms')) + '</span></button></div>' +
        branch(0, 0) +
        (CATS.length ? '' : '<p class="yb-mut sm ye-cat-none">' + esc(__('Group questions by topic so exams can draw random sets from them.', 'yalla-lms')) + '</p>');
    }

    function load() {
      var list = $('[data-list]');
      var qs = 'questions?per_page=' + S.per + '&page=' + S.page + '&s=' + encodeURIComponent(S.s) + '&category=' + S.cat + '&type=' + encodeURIComponent(S.type) + '&status=' + encodeURIComponent(S.status);
      api('GET', qs).then(function (d) {
        S.rows = d.items || []; S.total = d.total || 0;
        if (!S.s && !S.type && !S.status && !S.cat) { S.allTotal = S.total; var ac = $('[data-allcount]'); if (ac) ac.textContent = String(S.total); }
        var c = $('[data-count]'); if (c) c.textContent = sprintf(/* translators: %d: count */ _n('%d question', '%d questions', S.total, 'yalla-lms'), S.total);
        list.innerHTML = S.rows.length ? table() : '<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic">' + icon('layers', 26) + '</span><b>' + esc(S.s || S.type || S.status || S.cat ? __('No questions match', 'yalla-lms') : __('The bank is empty', 'yalla-lms')) + '</b>' + esc(S.s || S.type || S.status || S.cat ? __('Try another word, type or category.', 'yalla-lms') : __('Questions you write in exams land here too, ready to reuse.', 'yalla-lms')) + '</div>';
      }).catch(function (e) { list.innerHTML = '<div class="yl-empty"><b>' + esc((e && e.message) || __('The bank couldn’t load.', 'yalla-lms')) + '</b></div>'; });
    }

    function table() {
      var pages = Math.max(1, Math.ceil(S.total / S.per));
      return '<div class="yl-tbl-wrap"><table class="yl-tbl ye-bank-tbl"><thead><tr><th>' + esc(__('Question', 'yalla-lms')) + '</th><th>' + esc(__('Type', 'yalla-lms')) + '</th><th>' + esc(__('Category', 'yalla-lms')) + '</th><th class="num">' + esc(__('Points', 'yalla-lms')) + '</th><th>' + esc(__('Used in', 'yalla-lms')) + '</th><th></th></tr></thead><tbody>' +
        S.rows.map(function (r) {
          return '<tr><td><button type="button" class="ye-bq" data-a="edit" data-id="' + esc(r.id) + '"><b>' + esc(txt(r.title) || __('Untitled question', 'yalla-lms')) + '</b>' + (r.tags ? '<span>' + esc(r.tags) + '</span>' : '') + '</button></td>' +
            '<td><span class="yl-tag' + (r.manual ? ' w' : '') + '">' + icon(T[r.type] ? T[r.type].icon : 'circle-dot', 13) + esc(r.label) + '</span>' + (r.status === 'draft' ? ' <span class="yl-tag">' + esc(__('Draft', 'yalla-lms')) + '</span>' : '') + '</td>' +
            '<td class="yl-mut">' + esc(catPath(r.category_id) || '—') + '</td><td class="num">' + esc(fmt(r.points)) + '</td>' +
            '<td class="yl-mut">' + esc(r.used_in ? sprintf(/* translators: %d: count */ _n('%d exam', '%d exams', r.used_in, 'yalla-lms'), r.used_in) : __('Not used', 'yalla-lms')) + '</td>' +
            '<td class="yl-actions">' + (r.can_edit ? '<button type="button" class="yl-btn ghost" data-a="edit" data-id="' + esc(r.id) + '">' + esc(__('Edit', 'yalla-lms')) + '</button>' : '') +
              (B.readOnly ? '' : '<button type="button" class="yl-btn ghost yl-icon-btn" data-a="dup" data-id="' + esc(r.id) + '" aria-label="' + esc(__('Duplicate', 'yalla-lms')) + '">' + icon('copy', 16) + '</button>' +
              (r.can_edit ? '<button type="button" class="yl-btn ghost yl-icon-btn danger" data-a="del" data-id="' + esc(r.id) + '" aria-label="' + esc(__('Delete', 'yalla-lms')) + '">' + icon('trash-2', 16) + '</button>' : '')) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        (pages > 1 ? '<div class="yl-pager"><button type="button" class="yl-btn" data-a="prev"' + (S.page > 1 ? '' : ' disabled') + '>' + esc(__('Previous', 'yalla-lms')) + '</button><span class="yl-mut">' + esc(sprintf(/* translators: 1: page 2: pages */ __('Page %1$d of %2$d', 'yalla-lms'), S.page, pages)) + '</span><button type="button" class="yl-btn" data-a="next"' + (S.page < pages ? '' : ' disabled') + '>' + esc(__('Next', 'yalla-lms')) + '</button></div>' : '');
    }

    function openEditor(q) {
      var d = $('[data-drawer]'), inner = $('[data-drawer-in]');
      d.hidden = false; document.documentElement.classList.add('ye-noscroll');
      S.E = Editor(freshBox(inner), q, {
        title: q.id ? sprintf(/* translators: %d: question id */ __('Question #%d', 'yalla-lms'), q.id) : __('New question', 'yalla-lms'),
        onClose: closeEditor,
        onCopy: function (src) { api('POST', 'questions/' + src.id + '/duplicate').then(function (c) { load(); openEditor(c); toast(__('Copied. You’re editing your copy now.', 'yalla-lms')); }).catch(function (e) { toast((e && e.message) || __('It couldn’t be copied.', 'yalla-lms'), true); }); },
        onSaved: function (saved, how) {
          toast(__('Question saved', 'yalla-lms'));
          reloadCats().then(drawCats); load();
          if (how === 'close') { S.E = null; hideDrawer(); }
          else if (how === 'new') openEditor(blankQuestion(saved.type, saved.category_id));
          else { var tt = $('.ye-ed-tt b', inner); if (tt) tt.textContent = sprintf(/* translators: %d: question id */ __('Question #%d', 'yalla-lms'), saved.id); }
        }
      });
      setTimeout(function () { var a = $('[data-qhtml]', inner); if (a && !q.id) a.focus(); }, 40);
    }
    function closeEditor() { if (S.E && S.E.dirty && !window.confirm(__('Close without saving this question?', 'yalla-lms'))) return; S.E = null; hideDrawer(); }
    function hideDrawer() { var d = $('[data-drawer]'); d.hidden = true; $('[data-drawer-in]').innerHTML = ''; document.documentElement.classList.remove('ye-noscroll'); }

    function edit(id) {
      var inner = $('[data-drawer-in]'); $('[data-drawer]').hidden = false; inner.innerHTML = '<div class="yb-loading">' + esc(__('Loading…', 'yalla-lms')) + '</div>';
      api('GET', 'questions/' + id).then(openEditor).catch(function (e) { hideDrawer(); toast((e && e.message) || __('This question couldn’t load.', 'yalla-lms'), true); });
    }

    function catDialog(cat, parent) {
      var isNew = !cat;
      cat = cat || { id: 0, name: '', parent: parent || 0, description: '' };
      var opts = '<option value="0">' + esc(__('Top level', 'yalla-lms')) + '</option>' + CATS.filter(function (c) { return c.id !== cat.id; }).map(function (c) { return '<option value="' + esc(c.id) + '"' + (+cat.parent === c.id ? ' selected' : '') + '>' + esc(c.path) + '</option>'; }).join('');
      var m = modal(isNew ? __('New category', 'yalla-lms') : __('Edit category', 'yalla-lms'),
        '<div class="yb-f" data-field="name"><label class="yb-lab" for="ye-cn">' + esc(__('Name', 'yalla-lms')) + '</label><input id="ye-cn" class="yb-in" maxlength="190" value="' + esc(cat.name) + '" placeholder="' + esc(__('e.g. Cells', 'yalla-lms')) + '"></div>' +
        '<div class="yb-f" data-field="parent"><label class="yb-lab" for="ye-cp">' + esc(__('Inside', 'yalla-lms')) + '</label><select id="ye-cp" class="yb-in">' + opts + '</select></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-cd">' + esc(__('Description', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-lms')) + '</span></label><textarea id="ye-cd" class="yb-in" rows="2">' + esc(cat.description) + '</textarea></div>',
        '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(isNew ? __('Add category', 'yalla-lms') : __('Save', 'yalla-lms')) + '</button>');
      m.querySelector('[data-c]').addEventListener('click', closeModal);
      function ok() {
        var name = m.querySelector('#ye-cn').value.trim();
        if (!name) { m.querySelector('#ye-cn').classList.add('yb-invalid'); m.querySelector('#ye-cn').focus(); return; }
        api('POST', 'question-cats', { id: cat.id, name: name, parent: +m.querySelector('#ye-cp').value, description: m.querySelector('#ye-cd').value })
          .then(function () { closeModal(); return reloadCats(); }).then(function () { drawCats(); toast(isNew ? __('Category added', 'yalla-lms') : __('Category saved', 'yalla-lms')); })
          .catch(function (e) { toast((e && e.message) || __('It couldn’t be saved.', 'yalla-lms'), true); var f = e && e.data && e.data.field; var el = f && m.querySelector('[data-field="' + CSS.escape(String(f)) + '"] .yb-in'); if (el) { el.classList.add('yb-invalid'); el.focus(); } });
      }
      m.querySelector('[data-ok]').addEventListener('click', ok);
      m.querySelector('#ye-cn').addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
    }

    host.addEventListener('input', function (e) {
      if (e.target.closest('.ye-edbox')) return;
      if (e.target.getAttribute('data-f') === 's') { S.s = e.target.value.trim(); S.page = 1; clearTimeout(timer); timer = setTimeout(load, 250); }
    });
    host.addEventListener('change', function (e) {
      if (e.target.closest('.ye-edbox')) return;
      var f = e.target.getAttribute('data-f');
      if (f === 'type' || f === 'status') { S[f] = e.target.value; S.page = 1; load(); }
    });
    host.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.ye-edbox')) return;
      if (t.matches('[data-drawer]')) { closeEditor(); return; }
      var cb = t.closest('[data-cat]'); if (cb) { S.cat = +cb.getAttribute('data-cat'); S.page = 1; drawCats(); load(); return; }
      var a = t.closest('[data-a]'); if (!a) return;
      var act = a.getAttribute('data-a'), id = +a.getAttribute('data-id');
      var cat = CATS.filter(function (c) { return c.id === id; })[0];
      switch (act) {
        case 'new': openEditor(blankQuestion((B.defaults && B.defaults.type) || 'single', S.cat > 0 ? S.cat : 0)); break;
        case 'edit': edit(id); break;
        case 'dup': a.disabled = true; api('POST', 'questions/' + id + '/duplicate').then(function () { toast(__('Duplicated', 'yalla-lms')); reloadCats().then(drawCats); load(); }).catch(function (er) { a.disabled = false; toast((er && er.message) || __('It couldn’t be copied.', 'yalla-lms'), true); }); break;
        case 'del':
          var r = S.rows.filter(function (x) { return x.id === id; })[0];
          if (!window.confirm(r && r.used_in ? sprintf(/* translators: %d: count */ _n('Delete this question? It’s used in %d exam and will stop being served there. Past results keep it.', 'Delete this question? It’s used in %d exams and will stop being served there. Past results keep it.', r.used_in, 'yalla-lms'), r.used_in) : __('Delete this question? Past results keep it.', 'yalla-lms'))) break;
          api('DELETE', 'questions/' + id).then(function () { toast(__('Question deleted', 'yalla-lms')); reloadCats().then(drawCats); load(); }).catch(function (er) { toast((er && er.message) || __('It couldn’t be deleted.', 'yalla-lms'), true); });
          break;
        case 'prev': if (S.page > 1) { S.page--; load(); } break;
        case 'next': S.page++; load(); break;
        case 'cat-new': catDialog(null, S.cat > 0 ? S.cat : 0); break;
        case 'cat-sub': catDialog(null, id); break;
        case 'cat-edit': if (cat) catDialog(cat); break;
        case 'cat-rm':
          if (!cat || !window.confirm(sprintf(/* translators: %s: category */ __('Delete “%s”? Its questions and sub-categories move up one level.', 'yalla-lms'), cat.name))) break;
          api('DELETE', 'question-cats/' + id).then(function () { if (S.cat === id) S.cat = 0; return reloadCats(); }).then(function () { drawCats(); load(); toast(__('Category deleted', 'yalla-lms')); }).catch(function (er) { toast((er && er.message) || __('It couldn’t be deleted.', 'yalla-lms'), true); });
          break;
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (document.querySelector('.ye-modal')) closeModal(); else if (S.E) closeEditor(); } });
    window.addEventListener('beforeunload', function (e) { if (S.E && S.E.dirty) { e.preventDefault(); e.returnValue = ''; } });

    render();
    if (B.open) edit(+B.open);
  }
})();
