/* Yalla Exams: exam builder and question bank.
 * Boot data: window.yallaExamBuilder (templates/admin/exam.php, question-bank.php).
 * Questions save to the bank as soon as they're saved in the editor; the exam's
 * question list saves itself after each change; settings save with "Save exam". */
(function () {
  'use strict';
  var B = window.yallaExamBuilder;
  if (!B || typeof B !== 'object') return;
  var host = document.getElementById(B.mode === 'bank' ? 'yl-bank' : 'yl-exam-builder');
  if (!host) return;

  var K = window.yeKit;
  if (!K || !window.yeFields) return;
  var __ = K.__, _n = K._n, sprintf = K.sprintf;

  /* ------------------------------------------------------------- helpers */

  var icon = K.icon, esc = K.esc, clone = K.clone, txt = K.txt, num = K.num, has = K.has, sameSite = K.sameSite, httpUrl = K.httpUrl;
  var api = K.api, toast = K.toast, media = K.media, modal = K.modal, closeModal = K.closeModal, seg = K.seg, sortable = K.sortable, move = K.move;
  function $(sel, el) { return (el || host).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || host).querySelectorAll(sel)); }
  // Titles, hints and messages are plain text from these inputs (and sanitize_text_field on the server): shown as they are, escaped.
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
  function lines(v) { return String(v || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  // Settings › Exams › Personality keywords: A, B, C… up to the number set there (0 = off).
  var KW = Math.max(0, Math.min(26, +((B.defaults || {}).keywords) || 0));
  function kwSelect(attrs, cur, label, none) {
    var h = '<select class="yb-in ye-kw" ' + attrs + ' aria-label="' + esc(label) + '"><option value="">' + esc(none) + '</option>';
    for (var k = 0; k < KW; k++) { var L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.charAt(k); h += '<option value="' + L + '"' + (cur === L ? ' selected' : '') + '>' + L + '</option>'; }
    return h + '</select>';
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
    if (t === 'rating') { s.scale = s.scale || 5; if (s.scale_style === 'emoji') s.scale_style = 'faces'; if (['stars', 'numbers', 'faces', 'hearts'].indexOf(s.scale_style) === -1) s.scale_style = 'stars'; }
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
        '<div class="ye-ed-hd"><div class="ye-ed-tt"><b>' + esc(E.opts.title || (q.id ? __('Question', 'yalla-exams') : __('New question', 'yalla-exams'))) + '</b>' + (q.id && q.used_in > 1 ? '<span class="yb-mut sm">' + esc(sprintf(/* translators: %d: number of exams */ __('Used in %d exams', 'yalla-exams'), q.used_in)) + '</span>' : '') + '</div>' +
          '<label class="ye-cat">' + icon('layers', 16) + '<select data-q="category_id" data-t="int" aria-label="' + esc(__('Category', 'yalla-exams')) + '">' + catOptions(q.category_id, __('No category', 'yalla-exams')) + '</select></label>' +
          (E.opts.onClose ? '<button type="button" class="yb-ib" data-e="close" aria-label="' + esc(__('Close the editor', 'yalla-exams')) + '">' + icon('x', 18) + '</button>' : '') +
        '</div>' +
        (E.ro && !B.readOnly ? '<div class="ye-ro">' + icon('lock', 16) + '<span>' + esc(__('This question belongs to another instructor. Make a copy to change it.', 'yalla-exams')) + '</span>' + (E.opts.onCopy ? '<button type="button" class="yb-btn sm" data-e="copy">' + icon('copy', 15) + esc(__('Make a copy', 'yalla-exams')) + '</button>' : '') + '</div>' : '') +
        '<div class="ye-types" role="radiogroup" aria-label="' + esc(__('Question type', 'yalla-exams')) + '">' + (B.types || []).map(function (ty) {
          var on = ty.k === t, lab = ty.k === t && isChoice(t) && s.layout === 'images' ? __('Image choice', 'yalla-exams') : ty.label;
          return '<button type="button" role="radio" aria-checked="' + on + '" class="ye-ty' + (on ? ' on' : '') + '" data-type="' + esc(ty.k) + '">' + icon(ty.icon, 16) + '<span>' + esc(lab) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="ye-fb">' +
          '<div class="ye-f" data-field="content"><div class="ye-rte">' +
            '<div class="ye-rte-bar">' + [['bold', 'bold'], ['italic', 'italic'], ['underline', 'underline'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered'], ['link', 'link'], ['image', 'image']].map(function (b) { return '<button type="button" data-cmd="' + b[0] + '" aria-label="' + esc(b[0]) + '">' + icon(b[1], 16) + '</button>'; }).join('') +
              (t === 'fill_blanks' || t === 'fill_dropdown' ? '<button type="button" class="ye-insb" data-e="blank">' + icon('plus', 15) + esc(__('Blank', 'yalla-exams')) + '</button>' : '') + '</div>' +
            '<div class="ye-rte-area" contenteditable="' + (E.ro ? 'false' : 'true') + '" data-qhtml role="textbox" aria-multiline="true" aria-label="' + esc(__('Question', 'yalla-exams')) + '" data-ph="' + esc(t === 'info' ? __('A note shown between questions, for example “Part 2: reading”.', 'yalla-exams') : (t === 'fill_blanks' || t === 'fill_dropdown' ? __('Write the sentence and press “Blank” where a word is missing.', 'yalla-exams') : __('Write the question…', 'yalla-exams'))) + '"></div>' +
          '</div></div>' +
          imageRow() +
          typeBlock() +
          (scored || t === 'multiple' ? '<div class="ye-g3">' +
            (scored ? '<div class="ye-f" data-field="points"><label class="ye-lbl" for="ye-pts">' + esc(__('Points', 'yalla-exams')) + '</label><input id="ye-pts" class="yb-in" type="number" min="0" step="0.5" data-q="points" data-t="num" value="' + esc(fmt(q.points)) + '"' + (s.no_score ? ' disabled' : '') + '></div>' : '') +
            (partialApplies(t) ? '<div class="ye-f"><span class="ye-lbl">' + esc(__('Scoring', 'yalla-exams')) + '</span><select class="yb-in" data-q="settings.partial" data-t="bool01"><option value="1"' + (s.partial !== false ? ' selected' : '') + '>' + esc(__('Partial credit', 'yalla-exams')) + '</option><option value="0"' + (s.partial === false ? ' selected' : '') + '>' + esc(__('All or nothing', 'yalla-exams')) + '</option></select></div>' : '') +
            (t === 'multiple' ? '<div class="ye-f"><span class="ye-lbl">' + esc(__('Selections', 'yalla-exams')) + '</span><div class="ye-minmax"><input class="yb-in" type="number" min="0" data-q="settings.min_select" data-t="int" value="' + esc(s.min_select || '') + '" placeholder="' + esc(__('min', 'yalla-exams')) + '" aria-label="' + esc(__('Fewest choices', 'yalla-exams')) + '"><input class="yb-in" type="number" min="0" data-q="settings.max_select" data-t="int" value="' + esc(s.max_select || '') + '" placeholder="' + esc(__('max', 'yalla-exams')) + '" aria-label="' + esc(__('Most choices', 'yalla-exams')) + '"></div></div>' : '') +
          '</div>' : '') +
          (t !== 'info' ? '<div class="ye-two">' +
            '<div class="ye-f"><label class="ye-lbl" for="ye-hint">' + esc(__('Hint', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><input id="ye-hint" class="yb-in" data-q="settings.hint" value="' + esc(txt(s.hint)) + '" placeholder="' + esc(__('Shown when the student asks for it', 'yalla-exams')) + '"></div>' +
            '<div class="ye-f" data-field="tags"><label class="ye-lbl" for="ye-tags">' + esc(__('Tags', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label>' + tagBox() + '</div>' +
          '</div>' +
          '<div class="ye-f"><label class="ye-lbl" for="ye-expl">' + esc(__('Explanation', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('shown in the review', 'yalla-exams')) + '</span></label><textarea id="ye-expl" class="yb-in" rows="2" data-q="settings.explanation">' + esc(txt(s.explanation)) + '</textarea></div>' +
          '<details class="ye-more"' + (s.right_msg || s.wrong_msg || s.note || s.error_msg || s.placeholder || s.hide_text || s.counter || +s.bg_image ? ' open' : '') + '><summary>' + icon('chevron-right', 16) + esc(__('More options', 'yalla-exams')) + '</summary><div class="ye-more-in">' +
            '<div class="ye-f"><label class="ye-lbl" for="ye-title">' + esc(__('Short title for lists', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><input id="ye-title" class="yb-in" maxlength="250" data-q="title" value="' + esc(q.title) + '" placeholder="' + esc(__('Made from the question when empty', 'yalla-exams')) + '"></div>' +
            '<div class="ye-two"><div class="ye-f"><label class="ye-lbl" for="ye-rm">' + esc(__('Message when right', 'yalla-exams')) + '</label><input id="ye-rm" class="yb-in" data-q="settings.right_msg" value="' + esc(txt(s.right_msg)) + '"></div>' +
            '<div class="ye-f"><label class="ye-lbl" for="ye-wm">' + esc(__('Message when wrong', 'yalla-exams')) + '</label><input id="ye-wm" class="yb-in" data-q="settings.wrong_msg" value="' + esc(txt(s.wrong_msg)) + '"></div></div>' +
            extrasBlock() +
          '</div></details>' : '') +
          '<div class="ye-sw">' +
            (isChoice(t) ? sw('settings.shuffle', s.shuffle, __('Shuffle answers', 'yalla-exams')) : '') +
            (t !== 'info' ? sw('settings.required', s.required, __('Required', 'yalla-exams')) : '') +
            (t !== 'info' ? sw('settings.student_note', s.student_note, __('Student explanation', 'yalla-exams')) : '') +
            (t !== 'info' && t !== 'rating' ? sw('settings.no_score', s.no_score, __('No effect on score', 'yalla-exams')) : '') +
            sw('status', q.status !== 'draft', __('Published', 'yalla-exams'), 'status') +
          '</div>' +
          '<div class="ye-ed-ft"><span class="yb-mut sm" data-emsg></span>' +
            (E.ro ? '' : (E.opts.allowNew !== false ? '<button type="button" class="yb-btn ghost sm" data-e="save-new">' + esc(__('Save & new', 'yalla-exams')) + '</button>' : '') +
            (E.opts.onClose ? '<button type="button" class="yb-btn sm" data-e="save-close">' + esc(__('Save & close', 'yalla-exams')) + '</button>' : '') +
            '<button type="button" class="yb-btn pri sm" data-e="save">' + esc(__('Save question', 'yalla-exams')) + '</button>') +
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

    // Per-question extras (Admin\Question_Extras): placeholder, messages, note, background, display switches.
    function extrasBlock() {
      var q = E.q, s = q.settings, t = q.type;
      var typed = ['short_text', 'long_text', 'essay', 'number', 'date', 'fill_blanks'].indexOf(t) !== -1, counts = ['short_text', 'long_text', 'essay'].indexOf(t) !== -1;
      var bg = +s.bg_image || 0;
      return '<div class="ye-two">' +
          (typed ? '<div class="ye-f"><label class="ye-lbl" for="ye-ph">' + esc(__('Hint inside the answer box', 'yalla-exams')) + '</label><input id="ye-ph" class="yb-in" maxlength="250" data-q="settings.placeholder" value="' + esc(s.placeholder || '') + '" placeholder="' + esc(__('e.g. Write your answer here', 'yalla-exams')) + '"></div>' : '') +
          '<div class="ye-f"><label class="ye-lbl" for="ye-em">' + esc(__('Message when left empty', 'yalla-exams')) + '</label><input id="ye-em" class="yb-in" maxlength="250" data-q="settings.error_msg" value="' + esc(s.error_msg || '') + '" placeholder="' + esc(__('Shown when a required question is skipped', 'yalla-exams')) + '"></div></div>' +
        '<div class="ye-f"><label class="ye-lbl" for="ye-note">' + esc(__('Note under the question', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('students see it while answering', 'yalla-exams')) + '</span></label><textarea id="ye-note" class="yb-in" rows="2" data-q="settings.note">' + esc(s.note || '') + '</textarea></div>' +
        '<div class="ye-f ye-qimg"><span class="ye-lbl">' + esc(__('Background image', 'yalla-exams')) + '</span>' + (bg ? thumb(bg, 'data-img="bg"') : '<button type="button" class="yb-link" data-e="img" data-img="bg">' + icon('image', 15) + esc(__('Add a background image', 'yalla-exams')) + '</button>') + '</div>' +
        '<div class="ye-sw">' + sw('settings.hide_text', s.hide_text, __('Hide the question text', 'yalla-exams')) +
          (counts ? sw('settings.counter', s.counter, __('Show a word or letter count', 'yalla-exams')) : '') +
          (B.html && (isChoice(t) || t === 'matching' || t === 'ordering') ? sw('settings.use_html', s.use_html, __('Answers may use HTML', 'yalla-exams')) : '') + '</div>';
    }

    // Tags: chips, a box to type more, and the site's tags as suggestions.
    function tagList() { return String(E.q.tags || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
    function tagBox() {
      var tags = tagList();
      return '<div class="ye-tagbox" data-tagbox>' + tags.map(function (t, i) { return '<span class="yb-chip">' + esc(t) + (E.ro ? '' : '<button type="button" data-e="tag-rm" data-i="' + i + '" aria-label="' + esc(sprintf(/* translators: %s: tag */ __('Remove tag %s', 'yalla-exams'), t)) + '">' + icon('x', 13) + '</button>') + '</span>'; }).join('') +
        '<input id="ye-tags" class="ye-tagin" data-tagin list="ye-qtags" autocomplete="off" maxlength="60" placeholder="' + esc(tags.length ? __('Add a tag', 'yalla-exams') : __('e.g. cells, energy', 'yalla-exams')) + '"></div>' +
        '<datalist id="ye-qtags">' + (B.tags || []).filter(function (t) { return tags.indexOf(t) === -1; }).map(function (t) { return '<option value="' + esc(t) + '"></option>'; }).join('') + '</datalist>';
    }
    function addTags(text) {
      var add = String(text || '').split(',').map(function (x) { return x.trim().slice(0, 60); }).filter(Boolean);
      if (!add.length) return false;
      var cur = tagList();
      add.forEach(function (t) { if (cur.map(function (x) { return x.toLowerCase(); }).indexOf(t.toLowerCase()) === -1 && cur.length < 20) cur.push(t); });
      E.q.tags = cur.join(', '); mark(); redrawTags(); return true;
    }
    function redrawTags() {
      var f = $('[data-field="tags"]', box); if (!f) return;
      var lab = f.querySelector('label');
      f.innerHTML = ''; f.appendChild(lab);
      var tmp = document.createElement('div'); tmp.innerHTML = tagBox();
      while (tmp.firstChild) f.appendChild(tmp.firstChild);
      var inp = $('[data-tagin]', box); if (inp) inp.focus();
    }

    function partialApplies(t) { return ['multiple', 'fill_blanks', 'fill_dropdown', 'matching', 'ordering'].indexOf(t) !== -1; }
    function sw(path, on, label, kind) { return '<label class="ye-swi"><input class="yb-tg" type="checkbox" role="switch" data-q="' + esc(path) + '" data-t="' + (kind === 'status' ? 'status' : 'bool') + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; }

    function thumb(id, attr, label) {
      var url = id && E.mediaUrls[id] ? httpUrl(E.mediaUrls[id]) : '';
      return url ? '<span class="ye-thumb"><img src="' + esc(url) + '" alt=""><button type="button" class="yb-ib sm" data-e="img-rm" ' + attr + ' aria-label="' + esc(__('Remove image', 'yalla-exams')) + '">' + icon('x', 14) + '</button></span>'
        : '<button type="button" class="yb-ib" data-e="img" ' + attr + ' aria-label="' + esc(label || __('Add image', 'yalla-exams')) + '">' + icon('image', 17) + '</button>';
    }
    function imageRow() {
      var id = +E.q.settings.image || 0;
      return '<div class="ye-qimg">' + (id ? thumb(id, 'data-img="q"') + '<span class="yb-mut sm">' + esc(__('Question image', 'yalla-exams')) + '</span>' : '<button type="button" class="yb-link" data-e="img" data-img="q">' + icon('image', 15) + esc(__('Add an image to the question', 'yalla-exams')) + '</button>') + '</div>';
    }

    function typeBlock() {
      var q = E.q, t = q.type, s = q.settings;
      if (isChoice(t)) {
        var multi = t === 'multiple';
        return '<div class="ye-f" data-field="answers"><span class="ye-lbl">' + esc(multi ? __('Answers — tick every correct answer · points per answer optional', 'yalla-exams') : __('Answers — tick the correct answer · points per answer optional', 'yalla-exams')) + '</span>' +
          '<div class="ye-alist">' + q.answers.map(function (a, i) {
            return '<div class="ye-a" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span>' +
              '<button type="button" class="ye-ok' + (a.correct ? ' on' : '') + (multi ? '' : ' round') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + !!a.correct + '" data-e="ok" data-i="' + i + '" aria-label="' + esc(__('Correct answer', 'yalla-exams')) + '">' + icon('check', 14) + '</button>' +
              '<input class="yb-in" data-af="text" data-i="' + i + '" value="' + esc(a.text) + '" placeholder="' + esc(sprintf(/* translators: %d: answer number */ __('Answer %d', 'yalla-exams'), i + 1)) + '" aria-label="' + esc(sprintf(/* translators: %d: answer number */ __('Answer %d', 'yalla-exams'), i + 1)) + '">' +
              '<input class="yb-in ye-w" type="number" step="0.5" data-af="points" data-i="' + i + '" value="' + esc(a.points == null ? '' : fmt(a.points)) + '" placeholder="' + esc(__('pts', 'yalla-exams')) + '" aria-label="' + esc(__('Points for this answer', 'yalla-exams')) + '">' +
              (KW ? kwSelect('data-af="keyword" data-i="' + i + '"', a.keyword || '', __('Keyword for this answer', 'yalla-exams'), '—') : '') +
              thumb(+a.image || 0, 'data-img="a" data-i="' + i + '"') +
              '<button type="button" class="yb-ib" data-e="ans-rm" data-i="' + i + '" aria-label="' + esc(__('Remove answer', 'yalla-exams')) + '">' + icon('trash-2', 17) + '</button></div>';
          }).join('') + '</div>' +
          '<div class="ye-arow"><button type="button" class="yb-btn sm" data-e="ans-add">' + icon('plus', 15) + esc(__('Add answer', 'yalla-exams')) + '</button>' +
          (t !== 'dropdown' ? '<span class="ye-showas"><span class="yb-mut sm">' + esc(__('Show as', 'yalla-exams')) + '</span>' + seg('data-qseg="settings.layout"', [['list', __('List', 'yalla-exams')], ['grid', __('Grid', 'yalla-exams')], ['images', __('Images', 'yalla-exams')]], s.layout || 'list') + '</span>' : '') + '</div></div>';
      }
      if (t === 'true_false') {
        return '<div class="ye-f"><span class="ye-lbl">' + esc(__('Correct answer', 'yalla-exams')) + '</span>' + seg('data-qseg="settings.correct"', [['true', __('True', 'yalla-exams')], ['false', __('False', 'yalla-exams')]], s.correct) + '</div>';
      }
      if (t === 'short_text' || t === 'long_text') {
        return '<div class="ye-f" data-field="accepted"><label class="ye-lbl" for="ye-acc">' + esc(__('Accepted answers — one per line', 'yalla-exams')) + '</label>' +
          '<textarea id="ye-acc" class="yb-in" rows="3" data-q="settings.accepted" data-t="lines" placeholder="' + esc(t === 'long_text' ? __('Leave empty to grade it by hand', 'yalla-exams') : __('e.g. cell membrane', 'yalla-exams')) + '">' + esc((s.accepted || []).join('\n')) + '</textarea>' +
          (t === 'long_text' ? '<span class="yb-hint">' + icon('info', 15) + esc(__('With no accepted answers, this question waits for you to grade it.', 'yalla-exams')) + '</span>' : '') + '</div>' +
          '<div class="ye-g3"><div class="ye-f"><label class="ye-lbl" for="ye-ml">' + esc(__('Maximum length', 'yalla-exams')) + '</label><input id="ye-ml" class="yb-in" type="number" min="0" data-q="settings.max_length" data-t="int" value="' + esc(s.max_length || '') + '" placeholder="' + esc(__('No limit', 'yalla-exams')) + '"></div>' +
          '<div class="ye-f"><span class="ye-lbl">' + esc(__('Counted in', 'yalla-exams')) + '</span>' + seg('data-qseg="settings.length_unit"', [['chars', __('Characters', 'yalla-exams')], ['words', __('Words', 'yalla-exams')]], s.length_unit || 'chars') + '</div>' +
          '<div class="ye-f ye-tgf">' + sw('settings.case_sensitive', s.case_sensitive, __('Match capital letters', 'yalla-exams')) + '</div></div>';
      }
      if (t === 'number') {
        return '<div class="ye-g4" data-field="correct">' + numF('settings.correct', __('Correct number', 'yalla-exams'), s.correct, 'any') + numF('settings.tolerance', __('Allowed difference', 'yalla-exams'), s.tolerance || '', 'any', '0') + numF('settings.min', __('Lowest allowed', 'yalla-exams'), s.min, 'any', __('None', 'yalla-exams')) + numF('settings.max', __('Highest allowed', 'yalla-exams'), s.max, 'any', __('None', 'yalla-exams')) + '</div>';
      }
      if (t === 'date') {
        return '<div class="ye-f" data-field="correct"><label class="ye-lbl" for="ye-dt">' + esc(__('Correct date', 'yalla-exams')) + '</label><input id="ye-dt" class="yb-in ye-short" type="date" data-q="settings.correct" value="' + esc(s.correct || '') + '"></div>';
      }
      if (t === 'fill_blanks' || t === 'fill_dropdown') return '<div class="ye-f" data-field="blanks"><div data-blanks>' + blanksBlock() + '</div></div>';
      if (t === 'matching') {
        return '<div class="ye-f" data-field="answers"><span class="ye-lbl">' + esc(__('Pairs — students match each left item to its right item', 'yalla-exams')) + '</span><div class="ye-alist">' + q.answers.map(function (a, i) {
          return '<div class="ye-a ye-pair" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span>' +
            '<input class="yb-in" data-af="left" data-i="' + i + '" value="' + esc(a.left) + '" placeholder="' + esc(__('Left', 'yalla-exams')) + '" aria-label="' + esc(__('Left item', 'yalla-exams')) + '"><span class="ye-arrow">' + icon('arrow-left-right', 16) + '</span>' +
            '<input class="yb-in" data-af="right" data-i="' + i + '" value="' + esc(a.right) + '" placeholder="' + esc(__('Right', 'yalla-exams')) + '" aria-label="' + esc(__('Matching right item', 'yalla-exams')) + '">' +
            '<button type="button" class="yb-ib" data-e="ans-rm" data-i="' + i + '" aria-label="' + esc(__('Remove pair', 'yalla-exams')) + '">' + icon('trash-2', 17) + '</button></div>';
        }).join('') + '</div><div class="ye-arow"><button type="button" class="yb-btn sm" data-e="ans-add">' + icon('plus', 15) + esc(__('Add pair', 'yalla-exams')) + '</button></div></div>' +
          '<div class="ye-f"><label class="ye-lbl" for="ye-dis">' + esc(__('Extra wrong options on the right — one per line', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><textarea id="ye-dis" class="yb-in" rows="2" data-q="settings.distractors" data-t="lines">' + esc((s.distractors || []).join('\n')) + '</textarea></div>';
      }
      if (t === 'ordering') {
        return '<div class="ye-f" data-field="answers"><span class="ye-lbl">' + esc(__('Items in the correct order — students see them shuffled', 'yalla-exams')) + '</span><div class="ye-alist">' + q.answers.map(function (a, i) {
          return '<div class="ye-a" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span class="ye-ordn">' + (i + 1) + '</span>' +
            '<input class="yb-in" data-af="text" data-i="' + i + '" value="' + esc(a.text) + '" placeholder="' + esc(sprintf(/* translators: %d: position */ __('Item %d', 'yalla-exams'), i + 1)) + '" aria-label="' + esc(sprintf(/* translators: %d: position */ __('Item %d', 'yalla-exams'), i + 1)) + '">' +
            '<button type="button" class="yb-ib" data-e="ans-up" data-i="' + i + '" aria-label="' + esc(__('Move up', 'yalla-exams')) + '"' + (i ? '' : ' disabled') + '>' + icon('arrow-up', 16) + '</button>' +
            '<button type="button" class="yb-ib" data-e="ans-down" data-i="' + i + '" aria-label="' + esc(__('Move down', 'yalla-exams')) + '"' + (i < q.answers.length - 1 ? '' : ' disabled') + '>' + icon('arrow-down', 16) + '</button>' +
            '<button type="button" class="yb-ib" data-e="ans-rm" data-i="' + i + '" aria-label="' + esc(__('Remove item', 'yalla-exams')) + '">' + icon('trash-2', 17) + '</button></div>';
        }).join('') + '</div><div class="ye-arow"><button type="button" class="yb-btn sm" data-e="ans-add">' + icon('plus', 15) + esc(__('Add item', 'yalla-exams')) + '</button></div></div>';
      }
      if (t === 'file_upload') {
        var types = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'zip', 'mp3', 'mp4', 'xlsx', 'pptx'], cur = s.file_types || [];
        return '<div class="ye-f"><span class="ye-lbl">' + esc(__('Allowed file types', 'yalla-exams')) + '</span><div class="ye-chips">' + types.map(function (x) { return '<label class="ye-chip"><input type="checkbox" data-ftype value="' + x + '"' + (cur.indexOf(x) !== -1 ? ' checked' : '') + '><span>' + x.toUpperCase() + '</span></label>'; }).join('') + '</div></div>' +
          '<div class="ye-g3">' + numF('settings.max_mb', __('Largest file (MB)', 'yalla-exams'), s.max_mb || 10, '1', '', 'min="1" max="100"') + '</div>' +
          '<span class="yb-hint">' + icon('info', 15) + esc(__('Uploaded files are protected and wait for you to grade them.', 'yalla-exams')) + '</span>';
      }
      if (t === 'essay') {
        return '<div class="ye-g3">' + numF('settings.min_words', __('Fewest words', 'yalla-exams'), s.min_words || '', '1', __('No minimum', 'yalla-exams')) + numF('settings.max_length', __('Most words', 'yalla-exams'), s.max_length || '', '1', __('No limit', 'yalla-exams')) + '</div>' +
          '<span class="yb-hint">' + icon('info', 15) + esc(__('Essays wait for you to grade them. The student is emailed when you finish.', 'yalla-exams')) + '</span>';
      }
      if (t === 'rating') {
        return '<div class="ye-two"><div class="ye-f"><span class="ye-lbl">' + esc(__('Scale', 'yalla-exams')) + '</span>' + seg('data-qseg="settings.scale"', [[3, '3'], [5, '5'], [7, '7'], [10, '10']], s.scale || 5) + '</div>' +
          '<div class="ye-f"><span class="ye-lbl">' + esc(__('Style', 'yalla-exams')) + '</span>' + seg('data-qseg="settings.scale_style"', [['stars', __('Stars', 'yalla-exams')], ['numbers', __('Numbers', 'yalla-exams')], ['faces', __('Faces', 'yalla-exams')], ['hearts', __('Hearts', 'yalla-exams')]], s.scale_style === 'emoji' ? 'faces' : (s.scale_style || 'stars')) + '</div></div>' +
          '<div class="ye-two"><div class="ye-f"><label class="ye-lbl" for="ye-lo">' + esc(__('Low end label', 'yalla-exams')) + '</label><input id="ye-lo" class="yb-in" data-q="settings.scale_low" value="' + esc(s.scale_low) + '" placeholder="' + esc(__('e.g. Very easy', 'yalla-exams')) + '"></div>' +
          '<div class="ye-f"><label class="ye-lbl" for="ye-hi">' + esc(__('High end label', 'yalla-exams')) + '</label><input id="ye-hi" class="yb-in" data-q="settings.scale_high" value="' + esc(s.scale_high) + '" placeholder="' + esc(__('e.g. Very hard', 'yalla-exams')) + '"></div></div>' +
          '<span class="yb-hint">' + icon('info', 15) + esc(__('Ratings are a survey: they never change the score.', 'yalla-exams')) + '</span>';
      }
      if (t === 'info') return '<span class="yb-hint">' + icon('info', 15) + esc(__('Info banners have no answer and aren’t numbered.', 'yalla-exams')) + '</span>';
      return '';
    }

    function numF(path, label, val, step, ph, attrs) {
      return '<div class="ye-f"><label class="ye-lbl">' + esc(label) + '</label><input class="yb-in" type="number" step="' + esc(step) + '" data-q="' + esc(path) + '" data-t="numempty" value="' + esc(val === '' || val == null ? '' : val) + '" placeholder="' + esc(ph || '') + '" ' + (attrs || '') + '></div>';
    }

    function blanksBlock() {
      var q = E.q, s = q.settings, keys = blankKeys(q.content), dd = q.type === 'fill_dropdown';
      s.blanks = s.blanks || {};
      if (!keys.length) return '<div class="yb-note">' + icon('info', 16) + '<span>' + esc(__('No blanks yet. Put the cursor where a word is missing and press “Blank”. Each blank shows here so you can give its answer.', 'yalla-exams')) + '</span></div>';
      return '<span class="ye-lbl">' + esc(dd ? __('Blanks — the right option and the wrong ones', 'yalla-exams') : __('Blanks — accepted answers, one per line', 'yalla-exams')) + '</span><div class="ye-blanks">' + keys.map(function (k) {
        var b = s.blanks[k] || {}, ans = b.answers || [];
        return '<div class="ye-blank"><code>{' + esc(k) + '}</code>' +
          (dd ? '<input class="yb-in" data-blank="' + esc(k) + '" data-bf="right" value="' + esc(ans[0] || '') + '" placeholder="' + esc(__('Right option', 'yalla-exams')) + '" aria-label="' + esc(__('Right option', 'yalla-exams')) + '">' +
            '<input class="yb-in" data-blank="' + esc(k) + '" data-bf="options" value="' + esc((b.options || []).filter(function (o) { return o !== ans[0]; }).join(', ')) + '" placeholder="' + esc(__('Wrong options, separated by commas', 'yalla-exams')) + '" aria-label="' + esc(__('Wrong options', 'yalla-exams')) + '">'
            : '<textarea class="yb-in" rows="1" data-blank="' + esc(k) + '" data-bf="answers" placeholder="' + esc(__('Accepted answers', 'yalla-exams')) + '" aria-label="' + esc(__('Accepted answers', 'yalla-exams')) + '">' + esc(ans.join('\n')) + '</textarea>' +
              '<input class="yb-in" data-blank="' + esc(k) + '" data-bf="placeholder" value="' + esc(b.placeholder || '') + '" placeholder="' + esc(__('Hint in the box', 'yalla-exams')) + '" aria-label="' + esc(__('Hint in the box', 'yalla-exams')) + '">') +
          '<input class="yb-in ye-w" type="number" min="0" step="0.5" data-blank="' + esc(k) + '" data-bf="points" value="' + esc(b.points == null ? '' : fmt(b.points)) + '" placeholder="' + esc(__('pts', 'yalla-exams')) + '" aria-label="' + esc(__('Points for this blank', 'yalla-exams')) + '"></div>';
      }).join('') + '</div>';
    }

    function mark() { E.dirty = true; var m = $('[data-emsg]', box); if (m) m.textContent = __('Not saved yet', 'yalla-exams'); if (E.opts.onDirty) E.opts.onDirty(); }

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
      var msg = $('[data-emsg]', box); if (msg) msg.textContent = __('Saving…', 'yalla-exams');
      $$('.ye-ed-ft .yb-btn', box).forEach(function (b) { b.disabled = true; });
      var req = E.q.id ? api('POST', 'questions/' + E.q.id, payload()) : api('POST', 'questions', payload());
      return req.then(function (d) {
        E.busy = false; E.dirty = false;
        E.q = shape(clone(d), d.type); E.mediaUrls = clone(d.media || {}) || {};
        if (E.opts.onSaved) E.opts.onSaved(d, how || 'stay');
        if (how === 'stay' || !how) { draw(); var m2 = $('[data-emsg]', box); if (m2) m2.textContent = __('Saved', 'yalla-exams'); }
        return d;
      }).catch(function (e) {
        E.busy = false;
        $$('.ye-ed-ft .yb-btn', box).forEach(function (b) { b.disabled = false; });
        if (msg) msg.textContent = '';
        toast((e && e.message) || __('It couldn’t be saved.', 'yalla-exams'), true);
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
        if (c === 'link') { var u = window.prompt(__('Link address', 'yalla-exams'), 'https://'); if (u && httpUrl(u)) document.execCommand('createLink', false, httpUrl(u)); }
        else if (c === 'image') { media({ title: __('Insert image', 'yalla-exams'), type: 'image' }, function (img) { area.focus(); if (httpUrl(img.url)) document.execCommand('insertImage', false, httpUrl(img.url)); E.q.content = area.innerHTML; mark(); }); }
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
        case 'tag-rm': var tl = tagList(); tl.splice(i, 1); E.q.tags = tl.join(', '); mark(); redrawTags(); break;
        case 'ans-up': if (i > 0) { move(E.q.answers, i, i - 1); mark(); draw(); } break;
        case 'ans-down': if (i < E.q.answers.length - 1) { move(E.q.answers, i, i + 1); mark(); draw(); } break;
        case 'img':
          media({ title: __('Choose an image', 'yalla-exams'), type: 'image' }, function (img) {
            E.mediaUrls[img.id] = img.url;
            if (a.getAttribute('data-img') === 'q') E.q.settings.image = img.id; else if (a.getAttribute('data-img') === 'bg') E.q.settings.bg_image = img.id; else if (E.q.answers[i]) E.q.answers[i].image = img.id;
            mark(); draw();
          });
          break;
        case 'img-rm':
          if (a.getAttribute('data-img') === 'q') E.q.settings.image = 0; else if (a.getAttribute('data-img') === 'bg') E.q.settings.bg_image = 0; else if (E.q.answers[i]) E.q.answers[i].image = 0;
          mark(); draw(); break;
      }
    }

    box.addEventListener('input', onInput);
    // A suggestion picked from the list, or text left in the box, becomes a tag.
    box.addEventListener('change', function (e) { if (e.target.hasAttribute('data-tagin') && e.target.value.trim()) { addTags(e.target.value); e.target.value = ''; } });
    box.addEventListener('change', function (e) { if (e.target.matches('select[data-q],input[type=checkbox],input[type=date]')) onInput(e); });
    box.addEventListener('click', onClick);
    box.addEventListener('keydown', function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute('data-tagin')) {
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); if (addTags(e.target.value)) e.target.value = ''; return; }
        if (e.key === 'Backspace' && !e.target.value) { var tl = tagList(); if (tl.length) { tl.pop(); E.q.tags = tl.join(', '); mark(); redrawTags(); } return; }
      }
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
    var S = { e: B.exam, tab: 'questions', sel: null, E: null, dirty: false, seq: 0, timer: null, newType: null, saved: null };
    var REG = B.registry || { tabs: {}, fields: {} }, F = REG.fields || {};
    var TABS = [['questions', 'list-checks', __('Questions', 'yalla-exams')]].concat(Object.keys(REG.tabs || {}).map(function (k) { var t = REG.tabs[k]; return [k, t[1] || '', t[0]]; }));
    var OLD_TAB = { limits: 'limitations', userdata: 'user_data' };
    var want = OLD_TAB[B.tab] || B.tab;
    if (want && TABS.some(function (t) { return t[0] === want; })) S.tab = want;
    // Where a field that isn't in the registry lives.
    var FIELD_TAB = { title: 'general', content: 'general', categories: 'general', author: 'general', featured: 'general' };
    fill(); S.saved = snapshot(); S.base = clone(S.e.settings || {});

    function snapshot() { return JSON.stringify({ t: S.e.title, c: S.e.content, s: S.e.status, f: S.e.featured ? S.e.featured.id : 0, cat: S.e.categories || [], a: S.e.author, set: S.e.settings }); }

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
          '<div class="yb-title"><span class="ye-eyebrow">' + esc(B.courseName ? sprintf(/* translators: %s: course */ __('Exam · %s', 'yalla-exams'), B.courseName) : __('Exam', 'yalla-exams')) + '</span><b data-top-title>' + esc(e.title) + '</b></div>' +
          '<button type="button" class="ye-code ye-hide-sm" dir="ltr" data-a="copy-code" title="' + esc(__('Copy the shortcode', 'yalla-exams')) + '">' + esc(e.shortcode) + '</button></div>' +
          '<div class="yb-r"><span class="yb-mut sm ye-state" data-state>' + esc(stateText()) + '</span>' +
            '<button type="button" class="yb-btn ghost sm" data-a="preview">' + icon('eye', 16) + '<span class="ye-hide-xs">' + esc(__('Preview', 'yalla-exams')) + '</span></button>' +
            '<button type="button" class="yb-btn sm ye-hide-sm" data-a="results">' + icon('bar-chart', 16) + esc(__('Results', 'yalla-exams')) + '</button>' +
            (B.isAdmin ? '<button type="button" class="yb-btn sm ye-hide-sm" data-a="as-default" title="' + esc(__('New exams start with these settings', 'yalla-exams')) + '">' + esc(__('Save as default', 'yalla-exams')) + '</button>' : '') +
            '<button type="button" class="yb-btn pri sm" data-a="save"' + (B.readOnly ? ' disabled' : '') + '>' + esc(__('Save exam', 'yalla-exams')) + '</button>' +
          '</div>' +
        '</header>' +
        K.lockNote() +
        '<div class="ye-tabbar"><nav class="ye-tabs" role="tablist" aria-label="' + esc(__('Exam settings', 'yalla-exams')) + '">' + TABS.map(function (t) {
          var on = S.tab === t[0];
          return '<button type="button" role="tab" id="ye-tab-' + esc(t[0]) + '" aria-selected="' + on + '" tabindex="' + (on ? '0' : '-1') + '" class="' + (on ? 'on' : '') + '" data-tab="' + esc(t[0]) + '">' + (t[1] ? icon(t[1], 16) : '') + '<span>' + esc(t[2]) + '</span>' + (t[0] === 'questions' ? '<span class="ye-tabn" data-qcount>' + tot.n + '</span>' : '') + '</button>';
        }).join('') + '</nav>' +
        '<div class="ye-find" role="search"><span class="ye-find-ic">' + icon('search', 16) + '</span><input type="search" class="yb-in" data-find placeholder="' + esc(__('Search settings', 'yalla-exams')) + '" aria-label="' + esc(__('Search every setting of this exam', 'yalla-exams')) + '" autocomplete="off" aria-controls="ye-find-res" aria-expanded="false"><kbd class="ye-kbd" aria-hidden="true">/</kbd><div class="ye-find-res" id="ye-find-res" role="listbox" data-find-res hidden></div></div></div>' +
        '<div class="ye-body" data-body role="tabpanel"></div>' +
        '<div class="ye-savebar" data-savebar hidden role="region" aria-label="' + esc(__('Unsaved changes', 'yalla-exams')) + '"><div class="ye-savebar-in"><span class="ye-dot" aria-hidden="true"></span><b>' + esc(__('You have unsaved changes', 'yalla-exams')) + '</b><span class="yb-mut sm ye-hide-sm">' + esc(__('Ctrl+S saves', 'yalla-exams')) + '</span><span class="ye-grow"></span><button type="button" class="yb-btn ghost sm" data-a="discard">' + esc(__('Discard', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri sm" data-a="save">' + esc(__('Save exam', 'yalla-exams')) + '</button></div></div>';
      drawTab();
      host.setAttribute('aria-busy', 'false');
    }

    function stateText() {
      if (S.dirty) return __('Unsaved changes', 'yalla-exams');
      return (S.e.status === 'draft' ? __('Draft', 'yalla-exams') : __('Published', 'yalla-exams')) + (S.e.modified ? ' · ' + sprintf(/* translators: %s: date */ __('saved %s', 'yalla-exams'), S.e.modified) : '');
    }
    function markDirty() {
      S.dirty = snapshot() !== S.saved;
      var st = $('[data-state]'); if (st) st.textContent = stateText();
      var bar = $('[data-savebar]'); if (bar && !B.readOnly) { bar.hidden = !S.dirty; host.classList.toggle('ye-has-bar', S.dirty); }
    }
    function setState(txt) { var st = $('[data-state]'); if (st) st.textContent = txt; }

    function drawTab() {
      var body = $('[data-body]');
      body.setAttribute('aria-labelledby', 'ye-tab-' + S.tab);
      if (S.tab === 'questions') { body.innerHTML = questionsTab(); afterQuestions(); return; }
      body.innerHTML = settingsTab(S.tab);
      afterSettings(body);
    }

    function go(tab, then) {
      if (tab === S.tab) { if (then) then(); return; }
      if (S.tab === 'questions' && S.E && S.E.dirty && !window.confirm(__('Leave this question without saving it?', 'yalla-exams'))) return;
      if (S.tab === 'questions') S.E = null;
      S.tab = tab;
      $$('.ye-tabs button').forEach(function (b) { var on = b.getAttribute('data-tab') === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.setAttribute('tabindex', on ? '0' : '-1'); });
      drawTab();
      if (then) then(); else { window.scrollTo(0, 0); var m = document.querySelector('.yl-main'); if (m) m.scrollTop = 0; }
      try { var u = new URL(window.location.href); u.searchParams.set('tab', tab); window.history.replaceState(null, '', u.toString()); } catch (er) { /* the address stays */ }
    }

    /* ---------------- questions tab */

    function questionsTab() {
      var tot = totals();
      var rows = S.e.items.map(function (it, i) {
        var sel = S.sel === i;
        if (it.kind === 'pool') {
          return '<div class="ye-q pool' + (sel ? ' sel' : '') + '" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span class="n">' + icon('shuffle', 15) + '</span>' +
            '<button type="button" class="t" data-a="pick" data-i="' + i + '">' + esc(sprintf(/* translators: %d: count */ _n('%d random question from', '%d random questions from', +it.count, 'yalla-exams'), +it.count)) + ' <b>' + esc(it.name) + '</b>' + (it.size != null ? ' <span class="yb-mut">· ' + esc(sprintf(/* translators: %d: questions in the pool */ __('pool of %d', 'yalla-exams'), +it.size)) + '</span>' : '') + '</button>' +
            (it.size != null && +it.size < +it.count ? '<span class="yl-tag b" title="' + esc(__('The category has fewer questions than this pool draws.', 'yalla-exams')) + '">' + icon('triangle-alert', 13) + esc(__('Too few', 'yalla-exams')) + '</span>' : '') +
            '<span class="yl-tag w">' + esc(__('Pool', 'yalla-exams')) + '</span><span class="pts">' + esc(fmt((+it.count || 0) * (it.points == null || it.points === '' ? 1 : num(it.points)))) + '</span>' +
            '<button type="button" class="yb-ib sm" data-a="rm" data-i="' + i + '" aria-label="' + esc(__('Remove from the exam', 'yalla-exams')) + '">' + icon('x', 15) + '</button></div>';
        }
        var n = 0; for (var j = 0; j <= i; j++) if (S.e.items[j].kind !== 'pool' && S.e.items[j].type !== 'info') n++;
        var tagc = it.manual ? 'w' : (sel ? 'brand' : '');
        return '<div class="ye-q' + (sel ? ' sel' : '') + (it.status === 'draft' ? ' draft' : '') + '" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span class="n">' + (it.type === 'info' ? icon('info', 15) : n) + '</span>' +
          '<button type="button" class="t" dir="auto" data-a="pick" data-i="' + i + '">' + esc(txt(it.title) || __('Untitled question', 'yalla-exams')) + (it.status === 'draft' ? ' <span class="yb-mut sm">· ' + esc(__('Draft — not served', 'yalla-exams')) + '</span>' : '') + '</button>' +
          '<span class="yl-tag ' + tagc + '">' + esc(it.label) + (it.manual ? ' · ' + esc(__('manual', 'yalla-exams')) : '') + '</span><span class="pts">' + esc(fmt(it.points)) + '</span>' +
          '<button type="button" class="yb-ib sm" data-a="rm" data-i="' + i + '" aria-label="' + esc(__('Remove from the exam', 'yalla-exams')) + '">' + icon('x', 15) + '</button></div>';
      }).join('');
      return '<div class="ye-lay">' +
        '<section class="ye-tile ye-list">' +
          '<div class="ye-tool"><button type="button" class="yb-btn pri sm" data-a="new"' + (B.readOnly ? ' disabled' : '') + '>' + icon('plus', 15) + esc(__('New question', 'yalla-exams')) + '</button>' +
          '<button type="button" class="yb-btn sm" data-a="from-bank"' + (B.readOnly ? ' disabled' : '') + '>' + icon('layers', 15) + esc(__('From bank', 'yalla-exams')) + '</button>' +
          '<button type="button" class="yb-btn sm" data-a="pool"' + (B.readOnly ? ' disabled' : '') + '>' + icon('shuffle', 15) + esc(__('Random pool', 'yalla-exams')) + '</button>' +
          (window.yeGenerator && S.e.settings.generator_enabled && ((B.generator || {}).ready || (B.generator || {}).settings) ? '<button type="button" class="yb-btn sm" data-a="generate"' + (B.readOnly ? ' disabled' : '') + '>' + icon('sparkles', 15) + esc(__('Generate', 'yalla-exams')) + '</button>' : '') +
          '<span class="ye-total"><span data-saved class="yb-mut sm"></span>' + esc(__('Total', 'yalla-exams')) + ' <b data-total>' + esc(sprintf(/* translators: %s: points */ __('%s pts', 'yalla-exams'), fmt(tot.pts))) + '</b></span></div>' +
          (rows ? '<div class="ye-qs" data-qs>' + rows + '</div>' : '<div class="ye-empty">' + icon('list-checks', 26) + '<b>' + esc(__('No questions yet', 'yalla-exams')) + '</b><span>' + esc(__('Write new questions, pick some from the bank, or draw a random set from a category each time a student starts.', 'yalla-exams')) + '</span></div>') +
        '</section>' +
        '<section class="ye-tile ye-edtile" data-edtile>' + (S.sel === null && !S.newType ? pickType() : '') + '</section>' +
      '</div>';
    }

    function pickType() {
      return '<div class="ye-start"><b>' + esc(__('Add a question', 'yalla-exams')) + '</b><span class="yb-mut">' + esc(__('Pick a type to start, or choose a question on the left to edit it.', 'yalla-exams')) + '</span>' +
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
      tile.innerHTML = '<div class="yb-loading">' + esc(__('Loading…', 'yalla-exams')) + '</div>';
      api('GET', 'questions/' + id).then(function (q) {
        if (S.sel === null || !S.e.items[S.sel] || S.e.items[S.sel].id !== id) return;
        attachEditor(tile, q, false);
      }).catch(function (e) { tile.innerHTML = '<div class="ye-start"><b>' + esc((e && e.message) || __('This question couldn’t load.', 'yalla-exams')) + '</b></div>'; });
    }

    function attachEditor(tile, q, keepState) {
      var dirtyBefore = keepState && S.E ? S.E.dirty : false;
      var title = S.sel !== null ? (S.e.items[S.sel].type === 'info' ? __('Info banner', 'yalla-exams') : sprintf(/* translators: %d: question number */ __('Question %d', 'yalla-exams'), numberOf(S.sel))) : __('New question', 'yalla-exams');
      S.E = Editor(freshBox(tile), q, {
        title: title,
        onClose: function () { if (S.E && S.E.dirty && !window.confirm(__('Close without saving this question?', 'yalla-exams'))) return; S.E = null; S.sel = null; S.newType = null; drawTab(); },
        onCopy: function (src) {
          api('POST', 'questions/' + src.id + '/duplicate').then(function (copy) {
            var row = Object.assign({ kind: 'q' }, rowOf(copy));
            if (S.sel !== null) S.e.items[S.sel] = row;
            S.E = null; drawTab(); saveItems(); toast(__('Copied. You’re editing your copy now.', 'yalla-exams'));
          }).catch(function (e) { toast((e && e.message) || __('It couldn’t be copied.', 'yalla-exams'), true); });
        },
        onSaved: function (d, how) {
          var row = Object.assign({ kind: 'q' }, rowOf(d)), added = false;
          if (S.sel !== null && S.e.items[S.sel] && S.e.items[S.sel].kind === 'q' && S.e.items[S.sel].id === d.id) S.e.items[S.sel] = row;
          else { S.e.items.push(row); S.sel = S.e.items.length - 1; added = true; }
          S.newType = null;
          if (added) saveItems(true);
          toast(added ? __('Question added', 'yalla-exams') : __('Question saved', 'yalla-exams'));
          if (how === 'close') { S.E = null; S.sel = null; drawTab(); return; }
          if (how === 'new') { var t = d.type; S.E = null; S.sel = null; S.newType = t; drawTab(); return; }
          redrawList();
        }
      });
      if (dirtyBefore) S.E.dirty = true;
    }

    function rowOf(q) {
      var label = typeLabel(q.type);
      if (isChoice(q.type) && q.settings && q.settings.layout === 'images') label = __('Image choice', 'yalla-exams');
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
      if (S.E) { var tt = $('.ye-ed-tt b', $('[data-edtile]')); if (tt && S.sel !== null && S.e.items[S.sel]) tt.textContent = S.e.items[S.sel].type === 'info' ? __('Info banner', 'yalla-exams') : sprintf(/* translators: %d: question number */ __('Question %d', 'yalla-exams'), numberOf(S.sel)); }
    }

    function poolEditor(tile, it) {
      tile.innerHTML = '<div class="ye-pool"><div class="ye-ed-hd"><div class="ye-ed-tt"><b>' + esc(__('Random pool', 'yalla-exams')) + '</b><span class="yb-mut sm">' + esc(__('Each student gets a different random set.', 'yalla-exams')) + '</span></div><button type="button" class="yb-ib" data-p="close" aria-label="' + esc(__('Close', 'yalla-exams')) + '">' + icon('x', 18) + '</button></div>' +
        '<div class="ye-fb">' + poolFields(it) +
        '<div class="ye-ed-ft"><button type="button" class="yb-btn sm" data-p="rm">' + icon('trash-2', 15) + esc(__('Remove pool', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri sm" data-p="apply">' + esc(__('Apply', 'yalla-exams')) + '</button></div></div></div>';
      tile.addEventListener('click', function (e) {
        var b = e.target.closest('[data-p]'); if (!b) return;
        var a = b.getAttribute('data-p');
        if (a === 'close') { S.sel = null; drawTab(); }
        if (a === 'rm') { S.e.items.splice(S.sel, 1); S.sel = null; drawTab(); saveItems(); }
        if (a === 'apply') { var v = readPool(tile); if (!v) return; Object.assign(it, v); drawTab(); saveItems(); toast(__('Pool updated', 'yalla-exams')); }
      });
    }

    function poolFields(it) {
      return '<div class="ye-f" data-field="pool"><label class="ye-lbl" for="ye-pc">' + esc(__('Draw from', 'yalla-exams')) + '</label><select id="ye-pc" class="yb-in" data-pool="cat">' + catOptions(it.pool, __('All questions', 'yalla-exams'), true) + '</select><span class="yb-hint">' + esc(__('Sub-categories are included. Drafts and info banners are left out.', 'yalla-exams')) + '</span></div>' +
        '<div class="ye-two"><div class="ye-f" data-field="count"><label class="ye-lbl" for="ye-pn">' + esc(__('Questions to draw', 'yalla-exams')) + '</label><input id="ye-pn" class="yb-in" type="number" min="1" data-pool="count" value="' + esc(it.count || 5) + '"></div>' +
        '<div class="ye-f"><label class="ye-lbl" for="ye-pp">' + esc(__('Points for each', 'yalla-exams')) + '</label><input id="ye-pp" class="yb-in" type="number" min="0" step="0.5" data-pool="points" value="' + esc(it.points == null ? '' : fmt(it.points)) + '" placeholder="' + esc(__('1 point', 'yalla-exams')) + '"></div></div>';
    }
    function readPool(box) {
      var cat = +$('[data-pool=cat]', box).value || 0, count = parseInt($('[data-pool=count]', box).value, 10) || 0, pts = $('[data-pool=points]', box).value;
      if (count < 1) { var f = $('[data-pool=count]', box); f.classList.add('yb-invalid'); f.focus(); return null; }
      var c = CATS.filter(function (x) { return x.id === cat; })[0];
      return { kind: 'pool', pool: cat, count: count, points: pts === '' ? null : num(pts), name: c ? c.path : __('All questions', 'yalla-exams'), size: c ? treeCount(c.id) : null };
    }

    function newPool() {
      var m = modal(__('Random pool', 'yalla-exams'), '<p class="yb-mut ye-mp">' + esc(__('Each time a student starts, this many questions are drawn at random from the category.', 'yalla-exams')) + '</p>' + poolFields({ pool: 0, count: 5, points: null }),
        '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(__('Add pool', 'yalla-exams')) + '</button>');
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
      var m = modal(__('Add from the question bank', 'yalla-exams'),
        '<div class="ye-bk-tool"><input class="yb-in" type="search" data-bk="s" placeholder="' + esc(__('Search questions', 'yalla-exams')) + '" aria-label="' + esc(__('Search questions', 'yalla-exams')) + '">' +
        '<select class="yb-in" data-bk="cat" aria-label="' + esc(__('Category', 'yalla-exams')) + '">' + catOptions(0, __('All categories', 'yalla-exams')) + '</select>' +
        '<select class="yb-in" data-bk="type" aria-label="' + esc(__('Type', 'yalla-exams')) + '"><option value="">' + esc(__('All types', 'yalla-exams')) + '</option>' + (B.types || []).map(function (t) { return '<option value="' + esc(t.k) + '">' + esc(t.label) + '</option>'; }).join('') + '</select></div>' +
        '<div class="ye-bk-list" data-bk-list><div class="yb-loading">' + esc(__('Loading…', 'yalla-exams')) + '</div></div>',
        '<span class="yb-mut sm" data-msg></span><button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-ok disabled>' + esc(__('Add questions', 'yalla-exams')) + '</button>', true);
      var list = m.querySelector('[data-bk-list]'), okb = m.querySelector('[data-ok]'), timer;
      function load() {
        var qs = 'questions?per_page=60&s=' + encodeURIComponent(st.s) + '&category=' + st.cat + '&type=' + encodeURIComponent(st.type) + (used.length ? '&exclude=' + used.join(',') : '');
        api('GET', qs).then(function (d) {
          st.rows = d.items || [];
          list.innerHTML = st.rows.length ? st.rows.map(function (r) { // dom-sink-ok: every value is passed through esc()
            return '<label class="ye-bk-row"><input type="checkbox" data-pick="' + esc(r.id) + '"' + (st.picked[r.id] ? ' checked' : '') + '><span class="t"><b>' + esc(txt(r.title) || __('Untitled question', 'yalla-exams')) + '</b><span>' + esc([r.label, catPath(r.category_id) || __('No category', 'yalla-exams'), sprintf(/* translators: %s: points */ __('%s pts', 'yalla-exams'), fmt(r.points))].join(' · ')) + '</span></span>' + (r.status === 'draft' ? '<span class="yl-tag">' + esc(__('Draft', 'yalla-exams')) + '</span>' : '') + '</label>';
          }).join('') + (d.total > st.rows.length ? '<div class="yb-mut sm ye-bk-more">' + esc(sprintf(/* translators: 1: shown 2: total */ __('Showing %1$d of %2$d. Search to narrow it down.', 'yalla-exams'), st.rows.length, d.total)) + '</div>' : '') : '<div class="ye-empty sm"><b>' + esc(__('Nothing found', 'yalla-exams')) + '</b><span>' + esc(__('Questions already in this exam aren’t listed.', 'yalla-exams')) + '</span></div>';
        }).catch(function (e) { list.innerHTML = '<div class="ye-empty sm"><b>' + esc((e && e.message) || __('The bank couldn’t load.', 'yalla-exams')) + '</b></div>'; });
      }
      function count() { var n = Object.keys(st.picked).length; okb.disabled = !n; okb.textContent = n ? sprintf(/* translators: %d: count */ _n('Add %d question', 'Add %d questions', n, 'yalla-exams'), n) : __('Add questions', 'yalla-exams'); }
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
        toast(sprintf(/* translators: %d: count */ _n('%d question added', '%d questions added', n, 'yalla-exams'), n));
      });
      load();
    }

    function itemsPayload() {
      return S.e.items.map(function (it) { return it.kind === 'pool' ? { pool: +it.pool || 0, count: +it.count || 1, points: it.points == null || it.points === '' ? '' : num(it.points) } : { q: it.id }; });
    }

    function saveItems(now) {
      if (B.readOnly) return;
      clearTimeout(S.timer);
      var mk = $('[data-saved]'); if (mk) mk.textContent = __('Saving…', 'yalla-exams');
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
          if (S.tab === 'questions') { redrawList(); var m2 = $('[data-saved]'); if (m2) m2.textContent = __('All changes saved', 'yalla-exams') + ' · '; }
          if (!S.dirty) setState(stateText());
        }).catch(function (e) { var m3 = $('[data-saved]'); if (m3) m3.textContent = ''; toast((e && e.message) || __('The question list couldn’t be saved.', 'yalla-exams'), true); });
      }, now ? 0 : 500);
    }

    /* ---------------- settings tabs (drawn from the settings registry) */

    var FX = window.yeFields;
    // Shown elsewhere (status, categories, author) or replaced by an in-page import.
    var HIDE = { exam_published: 1, category_id: 1, exam_category: 1, create_author: 1, coupon_csv_import_file: 1, password_csv_txt_import_file: 1, password_import_type: 1, password_count_exam: 1 };
    var GROUP_NAME = {
      'settings|Main': __('More options', 'yalla-exams'), 'results|Main': __('Score and result page', 'yalla-exams'), 'results|Advanced': __('More on the result page', 'yalla-exams'),
      'email|Email and certificate': __('Result email and certificate', 'yalla-exams'), 'integrations|Integrations': __('Mailing lists and services', 'yalla-exams'), 'limitations|Limits': __('More limits', 'yalla-exams')
    };
    // Settings with an editor of their own (the rest use the generic one in fields.js).
    var CUSTOM = { intervals: 1, access_codes: 1, custom_fields: 1, conditions: 1, coupons_array: 1, generated_passwords: 1, exam_assign_keywords: 1, exam_questions_bank_cat_count: 1, exam_selective_count_cat_count: 1, exam_social_links: 1 };
    var ctx = { values: S.e.settings, fields: F, custom: CUSTOM, readOnly: B.readOnly, onChange: function () { markDirty(); if (S.tab === 'styles' && S.pv) S.pv.update(); } };
    var KWN = KW || 26, LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, KWN).split('');
    var SOCIAL = [['linkedin', 'LinkedIn'], ['facebook', 'Facebook'], ['twitter', 'X'], ['vkontakte', 'VK'], ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['telegram', 'Telegram'], ['behance', 'Behance']];
    function panels() { return (Array.isArray(window.yallaExamsBuilderPanels) ? window.yallaExamsBuilderPanels : []).filter(function (p) { return p && p.id && typeof p.render === 'function'; }); }

    // Every registry setting has a value to show (its default until saved).
    function fill() { Object.keys(F).forEach(function (k) { if (!has(S.e.settings, k)) S.e.settings[k] = clone(F[k].default); }); }

    function groups(tab) {
      var out = [], idx = {};
      Object.keys(F).forEach(function (k) {
        var f = F[k];
        if (f.tab !== tab || HIDE[k]) return;
        if (!S.e.course && /^drip_/.test(k)) return;
        var g = f.group || '';
        if (!has(idx, g)) { idx[g] = out.length; out.push({ id: 'g' + out.length, name: GROUP_NAME[tab + '|' + g] || g || __('Options', 'yalla-exams'), keys: [] }); }
        out[idx[g]].keys.push(k);
      });
      return out;
    }

    function cardHtml(c) {
      return '<section class="yb-card ye-card ye-grp" id="ye-g-' + esc(c.id) + '"' + (c.reg ? ' data-grp' : '') + (c.panel ? ' data-panel="' + esc(c.panel) + '"' : '') + '>' +
        '<header class="ye-grp-hd"><h3>' + (c.icon ? icon(c.icon, 17) : '') + esc(c.title) + '</h3>' + (c.desc ? '<p class="yb-mut">' + esc(c.desc) + '</p>' : '') + '</header>' +
        '<div class="ye-rows"' + (c.panel ? ' data-panel-body' : '') + '>' + (c.html || '') + '</div></section>';
    }

    function fieldRow(k) {
      var f = F[k];
      if (!f) return '';
      if (CUSTOM[k]) {
        return '<div class="ye-fr wide" data-field="' + esc(k) + '" data-fk="' + esc(k) + '" data-type="custom"><div class="ye-fl"><label><b>' + esc(f.label) + '</b></label>' + (f.help ? '<span>' + esc(f.help) + '</span>' : '') + '</div><div class="ye-fc" data-cw="' + esc(k) + '">' + customHtml(k) + '</div></div>';
      }
      return FX.row(k, f, S.e.settings[k]);
    }

    function settingsTab(tab) {
      var cards = [];
      if (tab === 'general') cards = generalCards();
      groups(tab).forEach(function (g) { cards.push({ id: tab + '-' + g.id, title: g.name, reg: true, html: g.keys.map(fieldRow).join('') }); });
      panels().forEach(function (p) { if ((p.tab || 'integrations') === tab) cards.push({ id: 'p-' + String(p.id).replace(/[^a-z0-9_-]/gi, ''), title: p.title || p.id, icon: p.icon, panel: String(p.id), html: '' }); });
      S.cards = cards;
      var nav = cards.length > 2 ? '<nav class="ye-gnav" aria-label="' + esc(__('Sections', 'yalla-exams')) + '">' + cards.map(function (c, i) { return '<a href="#ye-g-' + esc(c.id) + '" data-goto="' + esc(c.id) + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(c.title) + '</a>'; }).join('') + '</nav>' : '';
      var main = cards.length ? cards.map(cardHtml).join('') : '<div class="ye-empty">' + icon('plug', 26) + '<b>' + esc(__('Nothing to set here yet', 'yalla-exams')) + '</b><span>' + esc(__('Connected services add their options to this tab.', 'yalla-exams')) + '</span></div>';
      if (tab === 'styles') {
        return '<div class="ye-sx has-pv">' + nav + '<div class="ye-gmain">' + main + '</div>' +
          '<aside class="ye-pvx" aria-label="' + esc(__('Preview', 'yalla-exams')) + '"><details open class="ye-pvx-d"><summary><b>' + esc(__('Live preview', 'yalla-exams')) + '</b>' + icon('chevron-down', 16) + '</summary><div class="yb-card ye-card ye-pvx-card" data-preview></div></details></aside></div>';
      }
      return '<div class="ye-sx">' + nav + '<div class="ye-gmain">' + main + '</div></div>';
    }

    function afterSettings(body) {
      ctx.values = S.e.settings;
      if (!body.hasAttribute('data-fx')) { body.setAttribute('data-fx', '1'); FX.bind(body, ctx); } else FX.hydrate(body, ctx);
      if (S.tab === 'general') { var ed = $('[data-ehtml]'); if (ed) ed.innerHTML = S.e.content || ''; } // dom-sink-ok: the exam's own description, cleaned by wp_kses_post when saved
      if (S.tab === 'styles' && window.yePreview) { var pv = $('[data-preview]'); S.pv = pv ? window.yePreview.mount(pv, function () { return S.e.settings; }, { title: S.e.title, count: totals().n, brand: B.brand }) : null; } else S.pv = null;
      var cf = $('[data-rwl="custom_fields"]'); if (cf) cfSortable(cf);
      $$('[data-panel]').forEach(function (card) {
        var p = panels().filter(function (x) { return String(x.id) === card.getAttribute('data-panel'); })[0], el = card.querySelector('[data-panel-body]');
        if (!p || !el) return;
        try { p.render(el, panelApi()); } catch (er) { el.textContent = __('This panel couldn’t load.', 'yalla-exams'); }
      });
      FX.refresh(body, ctx);
      spy();
    }

    // What a panel (another package's) gets to work with.
    function panelApi() {
      return {
        examId: S.e.id, settings: S.e.settings, rest: B.restRoot, nonce: B.nonce, readOnly: !!B.readOnly,
        get: function (k) { return S.e.settings[k]; },
        set: function (k, v) { if (BAD[k]) return; S.e.settings[k] = v; markDirty(); },
        markDirty: markDirty,
        // Draws registry settings into el, wired like the rest of the tab.
        fields: function (el, keys) {
          el.innerHTML = (keys || []).filter(function (k) { return F[k] && !CUSTOM[k]; }).map(function (k) { return FX.row(k, F[k], S.e.settings[k]); }).join(''); // dom-sink-ok: FX.row escapes every label, help text and value
          var sub = { values: S.e.settings, fields: F, readOnly: B.readOnly, onChange: function () { markDirty(); } };
          FX.bind(el, sub);
        }
      };
    }

    // The section list follows the scroll.
    function spy() {
      var nav = $('.ye-gnav'); if (!nav || !window.IntersectionObserver) return;
      if (S.io) S.io.disconnect();
      S.io = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (!x.isIntersecting) return;
          var id = x.target.id.replace(/^ye-g-/, '');
          $$('a', nav).forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-goto') === id); });
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      $$('.ye-grp').forEach(function (c) { S.io.observe(c); });
    }

    /* ---------------- General tab */

    function generalCards() {
      var e = S.e, feat = e.featured && httpUrl(e.featured.url);
      var cats = B.examCats || [], mine = (e.categories || []).map(Number);
      var sc = function (extra) { return '[yalla_exam id="' + e.id + '"' + extra + ']'; };
      var ways = [
        [__('The exam', 'yalla-exams'), __('Put the exam on any page or post.', 'yalla-exams'), sc('')],
        [__('Training run', 'yalla-exams'), __('Practice mode: no attempt limits, nothing counts toward the grade.', 'yalla-exams'), sc(' training="true"')],
        [__('Students pick categories', 'yalla-exams'), __('The student chooses which question categories to answer (set up in Settings › Pick categories).', 'yalla-exams'), sc(' category_selective="true"')],
        [__('Link card', 'yalla-exams'), __('A card that links to the exam page.', 'yalla-exams'), sc(' display="card"')]
      ];
      var out = [
        { id: 'basics', title: __('Basics', 'yalla-exams'), html:
          '<div class="ye-fr wide" data-field="title"><div class="ye-fl"><label for="ye-et"><b>' + esc(__('Exam title', 'yalla-exams')) + '</b></label></div><div class="ye-fc"><input id="ye-et" class="yb-in yb-in-title ye-title" data-ev="title" maxlength="200" value="' + esc(e.title) + '"></div></div>' +
          '<div class="ye-fr wide" data-field="content"><div class="ye-fl"><label><b>' + esc(__('Description', 'yalla-exams')) + '</b></label><span>' + esc(__('Shown on the start page.', 'yalla-exams')) + '</span></div><div class="ye-fc"><div class="ye-rte"><div class="ye-rte-bar">' + [['bold', 'bold'], ['italic', 'italic'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered'], ['link', 'link']].map(function (b) { return '<button type="button" data-gcmd="' + b[0] + '" aria-label="' + esc(b[0]) + '" tabindex="-1">' + icon(b[1], 16) + '</button>'; }).join('') + '</div><div class="ye-rte-area lg" contenteditable="' + (B.readOnly ? 'false' : 'true') + '" data-ehtml role="textbox" aria-multiline="true" aria-label="' + esc(__('Description', 'yalla-exams')) + '" data-ph="' + esc(__('What the exam covers, the rules, what to bring…', 'yalla-exams')) + '"></div></div></div></div>' +
          '<div class="ye-fr" data-field="status"><div class="ye-fl"><label><b>' + esc(__('Status', 'yalla-exams')) + '</b></label><span>' + esc(__('Drafts are hidden from students.', 'yalla-exams')) + '</span></div><div class="ye-fc">' + seg('data-eseg="status"', [['publish', __('Published', 'yalla-exams')], ['draft', __('Draft', 'yalla-exams')]], e.status === 'draft' ? 'draft' : 'publish') + '</div></div>' },
        { id: 'cover', title: __('Cover image', 'yalla-exams'), html: '<div class="ye-fr wide" data-field="featured"><div class="ye-fl"><span>' + esc(__('Shown on the start page and in exam lists.', 'yalla-exams')) + '</span></div><div class="ye-fc">' +
          (feat ? '<div class="ye-cover"><img src="' + esc(feat) + '" alt=""><div><button type="button" class="yb-btn sm" data-a="feat">' + esc(__('Replace', 'yalla-exams')) + '</button><button type="button" class="yb-btn ghost sm" data-a="feat-rm">' + esc(__('Remove', 'yalla-exams')) + '</button></div></div>' : '<button type="button" class="yb-drop" data-a="feat">' + icon('image', 22) + '<b>' + esc(__('Add a cover image', 'yalla-exams')) + '</b></button>') + '</div></div>' },
        { id: 'cats', title: __('Exam categories', 'yalla-exams'), html: '<div class="ye-fr wide" data-field="categories"><div class="ye-fl"><span>' + esc(__('Group exams in lists, filters and the exam category shortcodes.', 'yalla-exams')) + '</span></div><div class="ye-fc"><div class="ye-chips" role="group" aria-label="' + esc(__('Exam categories', 'yalla-exams')) + '">' +
          (cats.length ? cats.map(function (c) { return '<label class="ye-chip"><input type="checkbox" data-ecat value="' + (+c.id) + '"' + (mine.indexOf(+c.id) !== -1 ? ' checked' : '') + '><span>' + esc(c.name) + '</span></label>'; }).join('') : '<span class="yb-mut sm">' + esc(__('No exam categories yet.', 'yalla-exams')) + '</span>') + '</div>' +
          (B.isAdmin && !B.readOnly ? '<div class="ye-inline"><input class="yb-in" data-ecat-new placeholder="' + esc(__('New category', 'yalla-exams')) + '" aria-label="' + esc(__('New category', 'yalla-exams')) + '" maxlength="100"><button type="button" class="yb-btn sm" data-a="ecat-add">' + icon('plus', 15) + esc(__('Add', 'yalla-exams')) + '</button>' + libLink('exam-cats', __('Manage categories', 'yalla-exams')) + '</div>' : '') + '</div></div>' }
      ];
      if (B.isAdmin && (B.authors || []).length) {
        out.push({ id: 'author', title: __('Author', 'yalla-exams'), html: '<div class="ye-fr" data-field="author"><div class="ye-fl"><label for="ye-au"><b>' + esc(__('Exam author', 'yalla-exams')) + '</b></label><span>' + esc(__('The author can edit the exam and is emailed about manual grading.', 'yalla-exams')) + '</span></div><div class="ye-fc"><select id="ye-au" class="yb-in ye-sel" data-ev="author">' +
          (B.authors.some(function (a) { return +a.id === +e.author; }) ? '' : '<option value="' + (+e.author) + '" selected>' + esc(e.author_name || ('#' + e.author)) + '</option>') +
          B.authors.map(function (a) { return '<option value="' + (+a.id) + '"' + (+a.id === +e.author ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('') + '</select></div></div>' });
      }
      out.push({ id: 'where', title: __('Where students find it', 'yalla-exams'), html:
        '<div class="ye-fr"><div class="ye-fl"><b>' + esc(__('Course', 'yalla-exams')) + '</b><span>' + esc(B.courseName ? B.courseName : __('Not in a course yet. Add it from a course’s curriculum.', 'yalla-exams')) + '</span></div><div class="ye-fc">' + (B.courseUrl ? '<button type="button" class="yb-btn sm" data-a="course">' + esc(__('Open curriculum', 'yalla-exams')) + '</button>' : '') + '</div></div>' +
        '<div class="ye-fr"><div class="ye-fl"><b>' + esc(__('Link', 'yalla-exams')) + '</b><span class="ye-mono" dir="ltr">' + esc(String(e.link || '').replace(/^https?:\/\//, '')) + '</span></div><div class="ye-fc"><button type="button" class="yb-btn sm" data-a="copy-link">' + icon('copy', 15) + esc(__('Copy', 'yalla-exams')) + '</button></div></div>' +
        ways.map(function (w) { return '<div class="ye-fr"><div class="ye-fl"><b>' + esc(w[0]) + '</b><span>' + esc(w[1]) + '</span></div><div class="ye-fc"><button type="button" class="ye-code" dir="ltr" data-a="copy-text" data-text="' + esc(w[2]) + '" title="' + esc(__('Copy the shortcode', 'yalla-exams')) + '">' + esc(w[2]) + '</button></div></div>'; }).join('') });
      return out;
    }
    function libLink(view, label) {
      var l = (B.library || []).filter(function (x) { return x.view === view; })[0];
      return l ? '<a class="yb-link" href="' + esc(sameSite(l.url)) + '">' + esc(label) + '</a>' : '';
    }

    /* ---------------- editors of their own */

    function customHtml(k) {
      switch (k) {
        case 'intervals': return '<div class="ye-iv" data-iv>' + intervals() + '</div><button type="button" class="yb-btn sm" data-a="iv-add">' + icon('plus', 15) + esc(__('Add a range', 'yalla-exams')) + '</button>';
        case 'access_codes': return '<div class="ye-iv" data-rwl="access_codes">' + rows('access_codes') + '</div><div class="ye-rwbtns"><button type="button" class="yb-btn sm" data-a="rw-add" data-list="access_codes">' + icon('plus', 15) + esc(__('Add a code', 'yalla-exams')) + '</button><button type="button" class="yb-btn sm" data-a="code-gen">' + icon('sparkles', 15) + esc(__('Make 10 codes', 'yalla-exams')) + '</button></div>';
        case 'custom_fields': return cfPalette() + '<div class="ye-iv ye-cfl" data-rwl="custom_fields">' + rows('custom_fields') + '</div><div class="ye-rwbtns"><button type="button" class="yb-btn sm" data-a="rw-add" data-list="custom_fields">' + icon('plus', 15) + esc(__('New field', 'yalla-exams')) + '</button>' + libLink('exam-fields', __('Manage saved fields', 'yalla-exams')) + '</div>';
        case 'conditions': return '<div data-conds>' + conds() + '</div><button type="button" class="yb-btn sm" data-a="cond-add">' + icon('plus', 15) + esc(__('Add a condition', 'yalla-exams')) + '</button>';
        case 'coupons_array': case 'generated_passwords': return codeList(k);
        case 'exam_assign_keywords': return '<div class="ye-iv" data-kwl>' + kwRows() + '</div><button type="button" class="yb-btn sm" data-a="kw-add">' + icon('plus', 15) + esc(__('Add a keyword message', 'yalla-exams')) + '</button>';
        case 'exam_questions_bank_cat_count': case 'exam_selective_count_cat_count': return '<div class="ye-iv" data-ccl="' + esc(k) + '">' + ccRows(k) + '</div><button type="button" class="yb-btn sm" data-a="cc-add" data-k="' + esc(k) + '">' + icon('plus', 15) + esc(__('Add a category', 'yalla-exams')) + '</button>';
        case 'exam_social_links': return socialRows();
      }
      return '';
    }

    // Access codes and custom fields: rows edited in place (data-rw = list, data-i = row, data-k = key).
    function rowList(name) { return name === 'access_codes' ? 'access_codes' : (name === 'custom_fields' ? 'custom_fields' : ''); }
    function rows(name) {
      var list = rowList(name);
      if (!list) return '';
      var r = S.e.settings[list] || [];
      if (!r.length) return '<p class="yb-mut sm ye-ivnone">' + esc(list === 'access_codes' ? __('No access codes. Add some to sell or hand out entry to this exam.', 'yalla-exams') : __('No fields yet. Drag a saved field here, or make a new one, for example “School” or “Student ID”.', 'yalla-exams')) + '</p>';
      var used = (S.e.code_uses || {});
      return r.map(function (x, i) {
        var at = ' data-rw="' + list + '" data-i="' + i + '"';
        if (list === 'access_codes') {
          var n = (used[x.code] || []).length;
          return '<div class="ye-ivr ye-rw"><input class="yb-in ye-mono" data-k="code"' + at + ' value="' + esc(x.code) + '" maxlength="40" spellcheck="false" aria-label="' + esc(__('Code', 'yalla-exams')) + '" placeholder="' + esc(__('Code', 'yalla-exams')) + '">' +
            '<input class="yb-in ye-xs" type="number" min="0" data-k="uses"' + at + ' value="' + esc(x.uses || 0) + '" aria-label="' + esc(__('Students it opens for (0 = no limit)', 'yalla-exams')) + '" title="' + esc(__('Students it opens for (0 = no limit)', 'yalla-exams')) + '">' +
            '<span class="yb-mut sm">' + esc(sprintf(/* translators: %d: students */ __('used by %d', 'yalla-exams'), n)) + '</span>' +
            '<button type="button" class="yb-ib" data-a="rw-rm" data-list="' + list + '" data-i="' + i + '" aria-label="' + esc(__('Remove', 'yalla-exams')) + '">' + icon('trash-2', 16) + '</button></div>';
        }
        var types = [['text', __('Text', 'yalla-exams')], ['textarea', __('Long text', 'yalla-exams')], ['number', __('Number', 'yalla-exams')], ['date', __('Date', 'yalla-exams')], ['select', __('Choice', 'yalla-exams')]];
        return '<div class="ye-ivr ye-rw ye-cf" draggable="true" data-i="' + i + '"><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><input class="yb-in" data-k="label"' + at + ' value="' + esc(x.label) + '" maxlength="120" placeholder="' + esc(__('Field name', 'yalla-exams')) + '" aria-label="' + esc(__('Field name', 'yalla-exams')) + '">' +
          '<select class="yb-in ye-sel" data-k="type"' + at + ' aria-label="' + esc(__('Field type', 'yalla-exams')) + '">' + types.map(function (o) { return '<option value="' + o[0] + '"' + (x.type === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
          '<label class="ye-chip"><input type="checkbox" data-k="required"' + at + (x.required ? ' checked' : '') + '><span>' + esc(__('Required', 'yalla-exams')) + '</span></label>' +
          '<button type="button" class="yb-ib sm" data-a="rw-up" data-list="' + list + '" data-i="' + i + '" aria-label="' + esc(__('Move up', 'yalla-exams')) + '"' + (i ? '' : ' disabled') + '>' + icon('arrow-up', 15) + '</button>' +
          '<button type="button" class="yb-ib sm" data-a="rw-down" data-list="' + list + '" data-i="' + i + '" aria-label="' + esc(__('Move down', 'yalla-exams')) + '"' + (i < r.length - 1 ? '' : ' disabled') + '>' + icon('arrow-down', 15) + '</button>' +
          '<button type="button" class="yb-ib" data-a="rw-rm" data-list="' + list + '" data-i="' + i + '" aria-label="' + esc(__('Remove', 'yalla-exams')) + '">' + icon('trash-2', 16) + '</button>' +
          (x.type === 'select' ? '<input class="yb-in ye-cf-opts" data-k="options"' + at + ' value="' + esc((x.options || []).join(', ')) + '" placeholder="' + esc(__('Choices, separated by commas', 'yalla-exams')) + '" aria-label="' + esc(__('Choices, separated by commas', 'yalla-exams')) + '">' : '') + '</div>';
      }).join('');
    }
    function redrawRows(name) { var list = rowList(name); var b = list && $('[data-rwl="' + list + '"]'); if (b) { b.innerHTML = rows(list); if (list === 'custom_fields') cfSortable(b); } }

    // Saved fields (Library › Custom fields) to drag or click into the form.
    var CF_TYPE = { textarea: 'textarea', number: 'number', date: 'date', select: 'select', radio: 'select', checkbox: 'select', country: 'text' };
    function cfPalette() {
      var all = B.fields || [], have = (S.e.settings.custom_fields || []).map(function (x) { return x.id; });
      if (!all.length) return '';
      return '<div class="ye-pal" aria-label="' + esc(__('Saved fields', 'yalla-exams')) + '"><span class="yb-mut sm">' + esc(__('Saved fields — drag into the form or click to add', 'yalla-exams')) + '</span><div class="ye-chips">' + all.map(function (f) {
        var id = 'f' + (+f.id), on = have.indexOf(id) !== -1;
        return '<button type="button" class="ye-chip ye-palc' + (on ? ' on' : '') + '" draggable="' + (on ? 'false' : 'true') + '" data-a="cf-pick" data-fid="' + (+f.id) + '"' + (on ? ' disabled' : '') + '>' + icon(on ? 'check' : 'plus', 14) + '<span>' + esc(f.label || f.name || ('#' + f.id)) + '</span></button>';
      }).join('') + '</div></div>';
    }
    function cfFrom(fid) {
      var f = (B.fields || []).filter(function (x) { return +x.id === +fid; })[0];
      if (!f) return null;
      var opts = f.options;
      if (typeof opts === 'string') { try { opts = JSON.parse(opts); } catch (er) { opts = opts.split(/\n|;/); } }
      opts = (Array.isArray(opts) ? opts : []).map(function (x) { return String(x).trim(); }).filter(Boolean);
      return { id: 'f' + (+f.id), label: f.name || f.label || '', type: CF_TYPE[f.type] || 'text', required: false, options: opts };
    }
    function cfAdd(fid, at) {
      var row = cfFrom(fid); if (!row) return;
      var list = S.e.settings.custom_fields = S.e.settings.custom_fields || [];
      if (list.some(function (x) { return x.id === row.id; })) return;
      list.splice(at == null ? list.length : at, 0, row); markDirty(); redrawCustomFields();
    }
    function redrawCustomFields() { var c = $('[data-cw="custom_fields"]'); if (c) { c.innerHTML = customHtml('custom_fields'); cfSortable($('[data-rwl="custom_fields"]')); } }
    function cfSortable(list) {
      if (!list || B.readOnly) return;
      K.sortable(list, '.ye-cf', function (from, to) { move(S.e.settings.custom_fields, from, to); markDirty(); redrawRows('custom_fields'); });
      if (list.hasAttribute('data-dz')) return;
      list.setAttribute('data-dz', '1');
      list.addEventListener('dragover', function (e) { if (S.dragField) { e.preventDefault(); list.classList.add('drop'); } });
      list.addEventListener('dragleave', function () { list.classList.remove('drop'); });
      list.addEventListener('drop', function (e) {
        if (!S.dragField) return; e.preventDefault(); list.classList.remove('drop');
        var at = null, rowsEl = $$('.ye-cf', list);
        rowsEl.forEach(function (r, i) { var b = r.getBoundingClientRect(); if (at === null && e.clientY < b.top + b.height / 2) at = i; });
        var f = S.dragField; S.dragField = null; cfAdd(f, at);
      });
    }

    function intervals() {
      var iv = S.e.settings.intervals || [], urls = B.mediaUrls || {};
      if (!iv.length) return '<p class="yb-mut sm ye-ivnone">' + esc(__('No ranges yet. For example: 0–49% “Review chapter 2”, 90–100% “Excellent work”.', 'yalla-exams')) + '</p>';
      return iv.map(function (r, i) {
        var byKw = !!(KW && r.keyword), open = S.ivOpen === i;
        return '<div class="ye-ivb' + (open ? ' open' : '') + '"><div class="ye-ivr' + (byKw ? ' kw' : '') + '">' + (KW ? kwSelect('data-iv="keyword" data-i="' + i + '"', r.keyword || '', __('Keyword', 'yalla-exams'), __('Score', 'yalla-exams')) : '') +
          '<input class="yb-in ye-xs" type="number" min="0" step="any" data-iv="min" data-i="' + i + '" value="' + esc(r.min) + '" aria-label="' + esc(__('From', 'yalla-exams')) + '"' + (byKw ? ' hidden' : '') + '><span' + (byKw ? ' hidden' : '') + '>–</span><input class="yb-in ye-xs" type="number" min="0" step="any" data-iv="max" data-i="' + i + '" value="' + esc(r.max) + '" aria-label="' + esc(__('To', 'yalla-exams')) + '"' + (byKw ? ' hidden' : '') + '>' +
          '<input class="yb-in" data-iv="message" data-i="' + i + '" value="' + esc(txt(r.message)) + '" placeholder="' + esc(__('Message for this range', 'yalla-exams')) + '" aria-label="' + esc(__('Message for this range', 'yalla-exams')) + '">' +
          '<button type="button" class="yb-ib" data-a="iv-more" data-i="' + i + '" aria-expanded="' + open + '" aria-label="' + esc(__('More for this range', 'yalla-exams')) + '">' + icon('sliders-horizontal', 16) + '</button>' +
          '<button type="button" class="yb-ib" data-a="iv-rm" data-i="' + i + '" aria-label="' + esc(__('Remove range', 'yalla-exams')) + '">' + icon('trash-2', 16) + '</button></div>' +
          (open ? '<div class="ye-ivx">' +
            '<div class="ye-ivm"><span class="yb-mut sm">' + esc(__('Image on the result page', 'yalla-exams')) + '</span>' + mediaPick('iv', i, 'image', +r.image || 0, urls, true) + '</div>' +
            '<div class="ye-ivm"><span class="yb-mut sm">' + esc(__('File attached to the result email', 'yalla-exams')) + '</span>' + mediaPick('iv', i, 'file', +r.file || 0, urls, false) + '</div>' +
            '<div class="ye-ivm"><span class="yb-mut sm">' + esc(__('Then go to', 'yalla-exams')) + '</span><input class="yb-in" type="url" dir="ltr" data-iv="redirect" data-i="' + i + '" value="' + esc(r.redirect || '') + '" placeholder="https://" aria-label="' + esc(__('Then go to', 'yalla-exams')) + '"></div>' +
            '<div class="ye-ivm"><span class="yb-mut sm">' + esc(__('After (seconds)', 'yalla-exams')) + '</span><input class="yb-in ye-xs" type="number" min="0" max="600" data-iv="delay" data-i="' + i + '" value="' + esc(r.delay || 0) + '" aria-label="' + esc(__('After (seconds)', 'yalla-exams')) + '"></div>' +
          '</div>' : '') + '</div>';
      }).join('');
    }
    function mediaPick(list, i, key, id, urls, img) {
      var url = id && urls[id] ? httpUrl(urls[id]) : '';
      return '<span class="ye-mp">' + (id ? (img && url ? '<img src="' + esc(url) + '" alt="">' : '<span class="yb-chip">' + icon('file', 14) + esc(url ? decodeURIComponent(url.split('/').pop()) : '#' + id) + '</span>') : '') +
        '<button type="button" class="yb-btn sm" data-a="mp-pick" data-list="' + list + '" data-i="' + i + '" data-key="' + key + '" data-img="' + (img ? 1 : 0) + '">' + esc(id ? __('Replace', 'yalla-exams') : __('Choose', 'yalla-exams')) + '</button>' +
        (id ? '<button type="button" class="yb-btn ghost sm" data-a="mp-rm" data-list="' + list + '" data-i="' + i + '" data-key="' + key + '">' + esc(__('Remove', 'yalla-exams')) + '</button>' : '') + '</span>';
    }

    // One code or coupon per line, made here or read from a CSV/TXT file.
    function codeList(k) {
      var v = (S.e.settings[k] || []).map(function (x) { return typeof x === 'object' && x ? (x.code || x.coupon || '') : String(x); });
      return '<textarea class="yb-in ye-mono ye-codes" rows="6" data-codes="' + esc(k) + '" dir="ltr" spellcheck="false" aria-label="' + esc(F[k].label) + '" placeholder="' + esc(__('One per line', 'yalla-exams')) + '">' + esc(v.join('\n')) + '</textarea>' +
        '<div class="ye-rwbtns"><span class="yb-mut sm" data-codes-n="' + esc(k) + '">' + esc(sprintf(/* translators: %d: count */ _n('%d in the list', '%d in the list', v.length, 'yalla-exams'), v.length)) + '</span><span class="ye-grow"></span>' +
        '<label class="ye-inline sm"><span class="yb-mut sm">' + esc(__('Make', 'yalla-exams')) + '</span><input class="yb-in ye-xs" type="number" min="1" max="1000" value="10" data-codes-make="' + esc(k) + '" aria-label="' + esc(__('How many to make', 'yalla-exams')) + '"></label>' +
        '<button type="button" class="yb-btn sm" data-a="codes-gen" data-k="' + esc(k) + '">' + icon('sparkles', 15) + esc(__('Make', 'yalla-exams')) + '</button>' +
        '<button type="button" class="yb-btn sm" data-a="codes-import" data-k="' + esc(k) + '">' + icon('upload', 15) + esc(__('Import CSV or TXT', 'yalla-exams')) + '</button>' +
        (v.length ? '<button type="button" class="yb-btn ghost sm" data-a="codes-export" data-k="' + esc(k) + '">' + icon('download', 15) + esc(__('Download', 'yalla-exams')) + '</button>' : '') + '</div>';
    }

    function kwRows() {
      var r = S.e.settings.exam_assign_keywords || [];
      if (!Array.isArray(r)) r = Object.keys(r).map(function (k) { return { keyword: k, message: r[k] }; });
      S.e.settings.exam_assign_keywords = r;
      if (!r.length) return '<p class="yb-mut sm ye-ivnone">' + esc(__('No messages yet. Give each personality keyword its own message.', 'yalla-exams')) + '</p>';
      return r.map(function (x, i) {
        return '<div class="ye-ivr"><select class="yb-in ye-kw" data-kw="keyword" data-i="' + i + '" aria-label="' + esc(__('Keyword', 'yalla-exams')) + '">' + LETTERS.map(function (L) { return '<option value="' + L + '"' + (x.keyword === L ? ' selected' : '') + '>' + L + '</option>'; }).join('') + '</select>' +
          '<input class="yb-in" data-kw="message" data-i="' + i + '" value="' + esc(txt(x.message)) + '" placeholder="' + esc(__('Message for this keyword', 'yalla-exams')) + '" aria-label="' + esc(__('Message for this keyword', 'yalla-exams')) + '">' +
          '<button type="button" class="yb-ib" data-a="kw-rm" data-i="' + i + '" aria-label="' + esc(__('Remove', 'yalla-exams')) + '">' + icon('trash-2', 16) + '</button></div>';
      }).join('');
    }

    // Questions per category: [ { category, count } ].
    function ccList(k) {
      var v = S.e.settings[k];
      if (v && !Array.isArray(v) && typeof v === 'object') v = Object.keys(v).map(function (c) { return { category: +c, count: +v[c] }; });
      S.e.settings[k] = (Array.isArray(v) ? v : []).map(function (x) { return { category: +(x.category || x.cat || x.id) || 0, count: +(x.count || x.n) || 0 }; });
      return S.e.settings[k];
    }
    function ccRows(k) {
      var r = ccList(k);
      if (!r.length) return '<p class="yb-mut sm ye-ivnone">' + esc(__('No categories yet. Add the categories to draw from and how many questions each gives.', 'yalla-exams')) + '</p>';
      return r.map(function (x, i) {
        return '<div class="ye-ivr"><select class="yb-in ye-sel" data-cc="category" data-k="' + esc(k) + '" data-i="' + i + '" aria-label="' + esc(__('Question category', 'yalla-exams')) + '">' + catOptions(x.category, __('Choose a category', 'yalla-exams'), true) + '</select>' +
          '<input class="yb-in ye-xs" type="number" min="1" data-cc="count" data-k="' + esc(k) + '" data-i="' + i + '" value="' + esc(x.count || '') + '" aria-label="' + esc(__('Questions', 'yalla-exams')) + '" placeholder="' + esc(__('Questions', 'yalla-exams')) + '">' +
          '<button type="button" class="yb-ib" data-a="cc-rm" data-k="' + esc(k) + '" data-i="' + i + '" aria-label="' + esc(__('Remove', 'yalla-exams')) + '">' + icon('trash-2', 16) + '</button></div>';
      }).join('');
    }

    function socialRows() {
      var v = S.e.settings.exam_social_links;
      if (!v || Array.isArray(v) || typeof v !== 'object') { var o = {}; (Array.isArray(v) ? v : []).forEach(function (x) { if (x && x.network) o[x.network] = x.url || ''; }); v = S.e.settings.exam_social_links = o; }
      return '<div class="ye-social">' + SOCIAL.map(function (s) {
        return '<label class="ye-soc"><span>' + esc(s[1]) + '</span><input class="yb-in" type="url" dir="ltr" data-soc="' + s[0] + '" value="' + esc(v[s[0]] || '') + '" placeholder="https://" aria-label="' + esc(s[1]) + '"></label>';
      }).join('') + '</div>';
    }

    /* ---------------- conditional results (the player's format, see Grading\Outcome) */

    var OPS = [['==', __('is', 'yalla-exams')], ['!=', __('is not', 'yalla-exams')], ['>', __('is more than', 'yalla-exams')], ['>=', __('is at least', 'yalla-exams')], ['<', __('is less than', 'yalla-exams')], ['<=', __('is at most', 'yalla-exams')], ['contains', __('contains', 'yalla-exams')], ['not_contains', __('doesn’t contain', 'yalla-exams')], ['input', __('was answered', 'yalla-exams')]];
    var CMP = [['>=', '≥'], ['>', '>'], ['==', '='], ['!=', '≠'], ['<', '<'], ['<=', '≤']];
    function rq(id) { return (S.e.rule_questions || []).filter(function (q) { return +q.id === +id; })[0]; }
    function conds() {
      var list = S.e.settings.conditions = Array.isArray(S.e.settings.conditions) ? S.e.settings.conditions : [];
      var qs = S.e.rule_questions || [];
      if (!list.length) return '<p class="yb-mut sm ye-ivnone">' + esc(qs.length ? __('No conditions yet. A condition shows its own message, email text or next page when the answers match its rules.', 'yalla-exams') : __('Add questions to the exam first: conditions are built from its questions and answers.', 'yalla-exams')) + '</p>';
      return list.map(function (c, ci) {
        var rules = c.rules || [];
        return '<details class="ye-cond"' + (S.condOpen === ci ? ' open' : '') + ' data-ci="' + ci + '"><summary><span class="ye-cond-n">' + (ci + 1) + '</span><b>' + esc(c.title || sprintf(/* translators: %d: number */ __('Condition %d', 'yalla-exams'), ci + 1)) + '</b><span class="yb-mut sm">' + esc(sprintf(/* translators: %d: rules */ _n('%d rule', '%d rules', rules.length, 'yalla-exams'), rules.length)) + '</span>' + icon('chevron-down', 16) + '</summary><div class="ye-cond-in">' +
          '<div class="ye-cond-top"><input class="yb-in" data-c="title" data-ci="' + ci + '" value="' + esc(c.title || '') + '" placeholder="' + esc(__('Name, for you only', 'yalla-exams')) + '" aria-label="' + esc(__('Condition name', 'yalla-exams')) + '" maxlength="120">' +
            '<span class="yb-mut sm">' + esc(__('Match', 'yalla-exams')) + '</span>' + seg('data-cseg="join" data-ci="' + ci + '"', [['and', __('All rules', 'yalla-exams')], ['or', __('Any rule', 'yalla-exams')]], c.join === 'or' ? 'or' : 'and') +
            '<button type="button" class="yb-ib" data-a="cond-copy" data-ci="' + ci + '" aria-label="' + esc(__('Duplicate', 'yalla-exams')) + '">' + icon('copy', 16) + '</button><button type="button" class="yb-ib" data-a="cond-rm" data-ci="' + ci + '" aria-label="' + esc(__('Remove condition', 'yalla-exams')) + '">' + icon('trash-2', 16) + '</button></div>' +
          '<div class="ye-rules">' + rules.map(function (r, ri) { return ruleRow(ci, ri, r); }).join('') + '</div>' +
          '<button type="button" class="yb-btn ghost sm" data-a="rule-add" data-ci="' + ci + '">' + icon('plus', 15) + esc(__('Add a rule', 'yalla-exams')) + '</button>' +
          '<div class="ye-cond-x"><span class="ye-lbl">' + esc(__('And the result', 'yalla-exams')) + '</span><select class="yb-in ye-sel" data-c="by" data-ci="' + ci + '" aria-label="' + esc(__('And the result', 'yalla-exams')) + '">' +
            [['', __('— nothing more —', 'yalla-exams')], ['score', __('score (%)', 'yalla-exams')], ['points', __('points', 'yalla-exams')], ['keyword', __('top keyword', 'yalla-exams')], ['category', __('score in a question category (%)', 'yalla-exams')]].map(function (o) { return '<option value="' + o[0] + '"' + ((c.by || '') === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
            (c.by === 'keyword' ? '<select class="yb-in ye-kw" data-c="key" data-ci="' + ci + '" aria-label="' + esc(__('Keyword', 'yalla-exams')) + '">' + LETTERS.map(function (L) { return '<option value="' + L + '"' + (c.key === L ? ' selected' : '') + '>' + L + '</option>'; }).join('') + '</select>' : '') +
            (c.by === 'category' ? '<select class="yb-in ye-sel" data-c="key" data-ci="' + ci + '" aria-label="' + esc(__('Question category', 'yalla-exams')) + '">' + catOptions(+c.key || 0, __('Choose a category', 'yalla-exams')) + '</select>' : '') +
            (c.by && c.by !== 'keyword' ? '<select class="yb-in ye-xs" data-c="cmp" data-ci="' + ci + '" aria-label="' + esc(__('Comparison', 'yalla-exams')) + '">' + CMP.map(function (o) { return '<option value="' + esc(o[0]) + '"' + ((c.cmp || '>=') === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select><input class="yb-in ye-xs" type="number" step="any" data-c="number" data-ci="' + ci + '" value="' + esc(c.number || 0) + '" aria-label="' + esc(__('Value', 'yalla-exams')) + '">' : '') +
          '</div>' +
          '<div class="ye-two"><div class="ye-f"><label class="ye-lbl">' + esc(__('Message on the result page', 'yalla-exams')) + '</label><textarea class="yb-in" rows="3" data-c="message" data-ci="' + ci + '">' + esc(c.message || '') + '</textarea><span class="yb-hint">' + esc(__('Show it with {condition_result_message}.', 'yalla-exams')) + '</span></div>' +
          '<div class="ye-f"><label class="ye-lbl">' + esc(__('Added to the result email', 'yalla-exams')) + '</label><textarea class="yb-in" rows="3" data-c="email" data-ci="' + ci + '">' + esc(c.email || '') + '</textarea></div></div>' +
          '<div class="ye-two"><div class="ye-f"><label class="ye-lbl">' + esc(__('Then go to', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><input class="yb-in" type="url" dir="ltr" data-c="redirect" data-ci="' + ci + '" value="' + esc(c.redirect || '') + '" placeholder="https://"></div>' +
          '<div class="ye-f"><label class="ye-lbl">' + esc(__('After (seconds)', 'yalla-exams')) + '</label><input class="yb-in ye-xs" type="number" min="0" max="600" data-c="delay" data-ci="' + ci + '" value="' + esc(c.delay || 0) + '"></div></div>' +
        '</div></details>';
      }).join('');
    }
    function ruleRow(ci, ri, r) {
      var q = rq(r.question), qs = S.e.rule_questions || [], op = r.op || '==';
      var choice = q && q.answers && q.answers.length && (op === '==' || op === '!=');
      return '<div class="ye-rule"><select class="yb-in ye-sel" data-r="question" data-ci="' + ci + '" data-ri="' + ri + '" aria-label="' + esc(__('Question', 'yalla-exams')) + '"><option value="0">' + esc(__('Choose a question', 'yalla-exams')) + '</option>' + qs.map(function (x, n) { return '<option value="' + (+x.id) + '"' + (+x.id === +r.question ? ' selected' : '') + '>' + esc((n + 1) + '. ' + (txt(x.title) || __('Untitled question', 'yalla-exams')).slice(0, 80)) + '</option>'; }).join('') + '</select>' +
        '<select class="yb-in ye-sel ye-op" data-r="op" data-ci="' + ci + '" data-ri="' + ri + '" aria-label="' + esc(__('Rule', 'yalla-exams')) + '">' + OPS.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (op === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
        (op === 'input' ? '<span></span>' : (choice ? '<select class="yb-in ye-sel" data-r="value" data-ci="' + ci + '" data-ri="' + ri + '" aria-label="' + esc(__('Answer', 'yalla-exams')) + '"><option value="">' + esc(__('Choose an answer', 'yalla-exams')) + '</option>' + q.answers.map(function (a) { return '<option value="' + esc(a.id) + '"' + (String(r.value) === String(a.id) ? ' selected' : '') + '>' + esc(txt(a.text).slice(0, 80)) + '</option>'; }).join('') + '</select>' :
          '<input class="yb-in" data-r="value" data-ci="' + ci + '" data-ri="' + ri + '" value="' + esc(r.value || '') + '" placeholder="' + esc(__('Value', 'yalla-exams')) + '" aria-label="' + esc(__('Value', 'yalla-exams')) + '">')) +
        '<button type="button" class="yb-ib" data-a="rule-rm" data-ci="' + ci + '" data-ri="' + ri + '" aria-label="' + esc(__('Remove rule', 'yalla-exams')) + '">' + icon('x', 16) + '</button></div>';
    }
    function redrawConds() { var b = $('[data-conds]'); if (b) b.innerHTML = conds(); markDirty(); }
    function condId() { return 'c' + Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 1e3).toString(36); }

    /* ---------------- settings search */

    var EXTRA_FIND = { title: [__('Exam title', 'yalla-exams'), 'general'], content: [__('Description', 'yalla-exams'), 'general'], featured: [__('Cover image', 'yalla-exams'), 'general'], categories: [__('Exam categories', 'yalla-exams'), 'general'], author: [__('Exam author', 'yalla-exams'), 'general'] };
    function findFields() {
      var out = {};
      Object.keys(EXTRA_FIND).forEach(function (k) { out[k] = { label: EXTRA_FIND[k][0], help: '', group: __('General', 'yalla-exams'), tab: EXTRA_FIND[k][1] }; });
      Object.keys(F).forEach(function (k) { if (!HIDE[k] && (S.e.course || !/^drip_/.test(k))) out[k] = F[k]; });
      return out;
    }
    function doFind(q) {
      var res = $('[data-find-res]'), inp = $('[data-find]');
      var hits = FX.search(findFields(), REG.tabs || {}, q);
      S.findHits = hits; S.findAt = 0;
      if (q.trim().length < 2) { res.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
      res.hidden = false; inp.setAttribute('aria-expanded', 'true');
      res.innerHTML = hits.length ? hits.map(function (h, i) { // dom-sink-ok: every value is passed through esc()
        var tab = (REG.tabs[h.f.tab] || [])[0] || '';
        return '<button type="button" role="option" id="ye-fh-' + i + '" aria-selected="' + (i === 0) + '" class="' + (i === 0 ? 'on' : '') + '" data-hit="' + esc(h.key) + '"><b>' + esc(h.f.label) + '</b><small>' + esc(tab + (h.f.group ? ' › ' + (GROUP_NAME[h.f.tab + '|' + h.f.group] || h.f.group) : '')) + '</small></button>';
      }).join('') : '<p class="yb-mut sm">' + esc(__('No setting matches.', 'yalla-exams')) + '</p>';
    }
    function jump(k) {
      var f = findFields()[k]; if (!f) return;
      var res = $('[data-find-res]'); res.hidden = true; $('[data-find]').setAttribute('aria-expanded', 'false');
      go(f.tab || 'general', function () {
        var el = $('[data-field="' + CSS.escape(k) + '"]');
        if (!el) return;
        if (el.hidden) { toast(__('This setting shows once the setting above it is turned on.', 'yalla-exams')); el = el.closest('.ye-grp') || el; }
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        el.classList.remove('ye-flash'); void el.offsetWidth; el.classList.add('ye-flash');
        var i = el.querySelector('input:not([type=hidden]),select,textarea,[contenteditable=true],button'); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 350);
      });
    }

    /* ---------------- saving */

    function examPayload() {
      // Only the settings changed here are sent, so a save never puts back
      // keys another screen (payments and integrations) changed meanwhile.
      var all = S.e.settings || {}, base = S.base || {}, s = {};
      Object.keys(all).forEach(function (k) { if (JSON.stringify(all[k]) !== JSON.stringify(base[k])) s[k] = clone(all[k]); });
      return { title: S.e.title, content: S.e.content, status: S.e.status, featured: S.e.featured ? S.e.featured.id : 0, categories: (S.e.categories || []).map(Number), author: +S.e.author || 0, settings: s };
    }

    function save() {
      if (B.readOnly || S.busy) return Promise.resolve(null);
      if (!String(S.e.title || '').trim()) { showError({ message: __('Give the exam a title.', 'yalla-exams'), data: { field: 'title' } }); return Promise.resolve(null); }
      if ($('.ye-body .yb-invalid[data-fk]')) { var bad = $('.ye-body .yb-invalid[data-fk]'); showError({ message: __('Fix the setting marked in red first.', 'yalla-exams'), data: { field: bad.getAttribute('data-fk') } }); return Promise.resolve(null); }
      S.busy = true; setState(__('Saving…', 'yalla-exams'));
      $$('.yb-invalid').forEach(function (x) { x.classList.remove('yb-invalid'); });
      var btns = $$('[data-a=save]'); btns.forEach(function (b) { b.disabled = true; });
      return api('POST', 'exams/' + S.e.id, examPayload()).then(function (d) {
        S.busy = false;
        var items = S.e.items; S.e = d; S.e.items = d.items || items;
        fill(); S.saved = snapshot(); S.base = clone(S.e.settings || {}); markDirty();
        btns.forEach(function (b) { b.disabled = false; });
        var tt = $('[data-top-title]'); if (tt) tt.textContent = d.title;
        setState(stateText()); toast(__('Exam saved', 'yalla-exams'));
        if (S.tab !== 'questions') { var y = window.scrollY; drawTab(); window.scrollTo(0, y); }
        return d;
      }).catch(function (e) { S.busy = false; btns.forEach(function (b) { b.disabled = false; }); setState(stateText()); showError(e); return null; });
    }

    function discard() {
      if (!S.dirty || !window.confirm(__('Undo every change since the last save?', 'yalla-exams'))) return;
      var o = JSON.parse(S.saved);
      S.e.title = o.t; S.e.content = o.c; S.e.status = o.s; S.e.categories = o.cat; S.e.author = o.a; S.e.settings = o.set;
      if ((S.e.featured ? S.e.featured.id : 0) !== o.f) S.e.featured = S.base_featured || null;
      markDirty();
      var tt = $('[data-top-title]'); if (tt) tt.textContent = S.e.title;
      if (S.tab !== 'questions') drawTab();
      toast(__('Changes undone', 'yalla-exams'));
    }

    function showError(e) {
      toast((e && e.message) || __('Something went wrong. Try again.', 'yalla-exams'), true);
      var f = e && e.data && e.data.field;
      if (!f) return;
      var tab = F[f] ? F[f].tab : (FIELD_TAB[f] || 'general');
      go(tab, function () {
        var el = $('[data-field="' + CSS.escape(String(f)) + '"]');
        if (el) { el.hidden = false; el.classList.add('yb-invalid'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); var i = el.querySelector('input,textarea,select,[contenteditable]'); if (i) i.focus({ preventScroll: true }); }
      });
    }

    /* ---------------- events */

    function list(k) { return Array.isArray(S.e.settings[k]) ? S.e.settings[k] : (S.e.settings[k] = []); }

    host.addEventListener('input', function (e) {
      var el = e.target;
      if (el.closest('.ye-edbox')) return;
      if (el.hasAttribute('data-find')) { doFind(el.value); return; }
      var ev = el.getAttribute('data-ev');
      if (ev === 'title') { S.e.title = el.value; markDirty(); var tt = $('[data-top-title]'); if (tt) tt.textContent = el.value; return; }
      if (el.hasAttribute('data-ehtml')) { S.e.content = el.innerHTML; markDirty(); return; }
      var rw = rowList(el.getAttribute('data-rw'));
      if (rw) {
        var row = (S.e.settings[rw] || [])[+el.getAttribute('data-i')], k2 = el.getAttribute('data-k');
        if (row) {
          if (k2 === 'uses') row.uses = Math.max(0, parseInt(el.value, 10) || 0);
          else if (k2 === 'code') row.code = el.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
          else if (k2 === 'options') row.options = el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
          else if (k2 === 'label') row.label = el.value;
          else return;
          markDirty();
        }
        return;
      }
      var iv = el.getAttribute('data-iv');
      if (iv) {
        var r = (S.e.settings.intervals || [])[+el.getAttribute('data-i')];
        if (r) {
          if (iv === 'keyword') return;
          if (iv === 'message' || iv === 'redirect') r[iv] = el.value;
          else if (iv === 'min' || iv === 'max') r[iv] = Math.max(0, num(el.value));
          else if (iv === 'delay') r.delay = Math.max(0, Math.min(600, parseInt(el.value, 10) || 0));
          markDirty();
        }
        return;
      }
      var cd = el.getAttribute('data-codes');
      if (cd && (cd === 'coupons_array' || cd === 'generated_passwords')) {
        S.e.settings[cd] = el.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
        var cn = $('[data-codes-n="' + cd + '"]'); if (cn) cn.textContent = sprintf(_n('%d in the list', '%d in the list', S.e.settings[cd].length, 'yalla-exams'), S.e.settings[cd].length);
        markDirty(); return;
      }
      var kw = el.getAttribute('data-kw');
      if (kw === 'message') { var kr = list('exam_assign_keywords')[+el.getAttribute('data-i')]; if (kr) { kr.message = el.value; markDirty(); } return; }
      var cc = el.getAttribute('data-cc');
      if (cc === 'count') { var ck = el.getAttribute('data-k'), cr = (S.e.settings[ck] || [])[+el.getAttribute('data-i')]; if (cr && CUSTOM[ck]) { cr.count = Math.max(0, parseInt(el.value, 10) || 0); markDirty(); } return; }
      var so = el.getAttribute('data-soc');
      if (so) { var sv = S.e.settings.exam_social_links; if (sv && typeof sv === 'object' && SOCIAL.some(function (x) { return x[0] === so; })) { sv[so] = el.value.trim(); markDirty(); } return; }
      var c = el.getAttribute('data-c');
      if (c) {
        var cond = list('conditions')[+el.getAttribute('data-ci')]; if (!cond) return;
        if (c === 'title' || c === 'message' || c === 'email' || c === 'redirect') { cond[c] = el.value; if (c === 'title') { var sb = el.closest('details').querySelector('summary b'); if (sb) sb.textContent = el.value || sprintf(__('Condition %d', 'yalla-exams'), +el.getAttribute('data-ci') + 1); } }
        else if (c === 'number') cond.number = num(el.value);
        else if (c === 'delay') cond.delay = Math.max(0, Math.min(600, parseInt(el.value, 10) || 0));
        else return;
        markDirty(); return;
      }
      var rv = el.getAttribute('data-r');
      if (rv === 'value' && el.tagName === 'INPUT') { var rr = ((list('conditions')[+el.getAttribute('data-ci')] || {}).rules || [])[+el.getAttribute('data-ri')]; if (rr) { rr.value = el.value; markDirty(); } }
    });

    host.addEventListener('change', function (e) {
      var el = e.target;
      if (el.closest('.ye-edbox')) return;
      if (el.hasAttribute('data-ecat')) { S.e.categories = $$('[data-ecat]:checked').map(function (x) { return +x.value; }); markDirty(); return; }
      if (el.getAttribute('data-ev') === 'author') { S.e.author = +el.value; markDirty(); return; }
      if (el.matches('[data-rw][data-k=type],[data-rw][data-k=required]')) { var rr = (S.e.settings[rowList(el.getAttribute('data-rw'))] || [])[+el.getAttribute('data-i')]; if (rr) { if (el.getAttribute('data-k') === 'type') { rr.type = el.value; if (rr.type === 'select' && !rr.options) rr.options = []; redrawRows(el.getAttribute('data-rw')); } else rr.required = el.checked; markDirty(); } return; }
      if (el.getAttribute('data-iv') === 'keyword') { var r = (S.e.settings.intervals || [])[+el.getAttribute('data-i')]; if (r) { r.keyword = /^[A-Z]$/.test(el.value) ? el.value : ''; markDirty(); $('[data-iv]').innerHTML = intervals(); } return; }
      if (el.getAttribute('data-kw') === 'keyword') { var kr = list('exam_assign_keywords')[+el.getAttribute('data-i')]; if (kr) { kr.keyword = el.value; markDirty(); } return; }
      if (el.getAttribute('data-cc') === 'category') { var ck = el.getAttribute('data-k'), cr = (S.e.settings[ck] || [])[+el.getAttribute('data-i')]; if (cr && CUSTOM[ck]) { cr.category = +el.value; markDirty(); } return; }
      var c = el.getAttribute('data-c');
      if (c === 'by' || c === 'key' || c === 'cmp') {
        var ci = +el.getAttribute('data-ci'), cond = list('conditions')[ci]; if (!cond) return;
        cond[c] = el.value; if (c === 'by') { cond.key = el.value === 'keyword' ? 'A' : ''; S.condOpen = ci; redrawConds(); } else markDirty();
        return;
      }
      var rv = el.getAttribute('data-r');
      if (rv) {
        var ci2 = +el.getAttribute('data-ci'), rule = ((list('conditions')[ci2] || {}).rules || [])[+el.getAttribute('data-ri')]; if (!rule) return;
        if (rv === 'question') { rule.question = +el.value; rule.value = ''; }
        else rule[rv] = el.value;
        if (rv !== 'value') { S.condOpen = ci2; redrawConds(); } else markDirty();
      }
    });

    host.addEventListener('keydown', function (e) {
      var el = e.target;
      // Settings search: arrows move through the matches, Enter opens one, Escape closes.
      if (el.hasAttribute && el.hasAttribute('data-find')) {
        var hits = S.findHits || [], res = $('[data-find-res]');
        if (e.key === 'Escape') { el.value = ''; res.hidden = true; el.setAttribute('aria-expanded', 'false'); el.blur(); return; }
        if (!hits.length || res.hidden) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); S.findAt = (S.findAt + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
          $$('[data-hit]', res).forEach(function (b, i) { var on = i === S.findAt; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) { b.scrollIntoView({ block: 'nearest' }); el.setAttribute('aria-activedescendant', b.id); } });
        }
        if (e.key === 'Enter') { e.preventDefault(); jump(hits[S.findAt].key); }
        return;
      }
      // Tabs: arrow keys move between them.
      if (el.closest && el.closest('.ye-tabs') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End')) {
        var ids = TABS.map(function (t) { return t[0]; }), at = ids.indexOf(S.tab), fwd = (e.key === 'ArrowRight') !== !!B.rtl;
        var next = e.key === 'Home' ? 0 : (e.key === 'End' ? ids.length - 1 : (at + (fwd ? 1 : -1) + ids.length) % ids.length);
        e.preventDefault(); go(ids[next]); var tb = $('[data-tab="' + ids[next] + '"]'); if (tb) tb.focus();
      }
    });

    host.addEventListener('dragstart', function (e) {
      var p = e.target.closest && e.target.closest('[data-a="cf-pick"]');
      if (p) { S.dragField = +p.getAttribute('data-fid'); e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', 'field'); }
    });
    host.addEventListener('dragend', function () { S.dragField = null; });

    host.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.ye-edbox')) return;
      var tb = t.closest('[data-tab]'); if (tb) { go(tb.getAttribute('data-tab')); return; }
      var hit = t.closest('[data-hit]'); if (hit) { jump(hit.getAttribute('data-hit')); return; }
      if (!t.closest('.ye-find')) { var fr = $('[data-find-res]'); if (fr && !fr.hidden) fr.hidden = true; }
      var gt = t.closest('[data-goto]');
      if (gt) { e.preventDefault(); var card = $('#ye-g-' + CSS.escape(gt.getAttribute('data-goto'))); if (card) { card.scrollIntoView({ block: 'start', behavior: 'smooth' }); var h = card.querySelector('h3'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } } return; }
      var es = t.closest('[data-eseg]');
      if (es && !B.readOnly) { S.e[es.getAttribute('data-eseg') === 'status' ? 'status' : '_'] = es.getAttribute('data-v'); $$('[data-eseg]').forEach(function (b) { var on = b === es; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); markDirty(); return; }
      var cs = t.closest('[data-cseg]');
      if (cs && !B.readOnly) { var cnd = list('conditions')[+cs.getAttribute('data-ci')]; if (cnd) { cnd.join = cs.getAttribute('data-v') === 'or' ? 'or' : 'and'; $$('[data-cseg]', cs.parentNode).forEach(function (b) { var on = b === cs; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); markDirty(); } return; }
      var gc = t.closest('[data-gcmd]');
      if (gc && !B.readOnly) {
        e.preventDefault(); var area = $('[data-ehtml]'); area.focus(); var c = gc.getAttribute('data-gcmd');
        if (c === 'link') { var u = window.prompt(__('Link address', 'yalla-exams'), 'https://'); if (u && httpUrl(u)) document.execCommand('createLink', false, httpUrl(u)); }
        else document.execCommand(c, false, null);
        S.e.content = area.innerHTML; markDirty(); return;
      }
      var a = t.closest('[data-a]'); if (!a) return;
      var act = a.getAttribute('data-a'), i = +a.getAttribute('data-i');
      if (B.readOnly && ['back', 'preview', 'results', 'course', 'copy-code', 'copy-link', 'copy-text', 'pick', 'iv-more'].indexOf(act) === -1) return;
      switch (act) {
        case 'back':
          if ((S.dirty || (S.E && S.E.dirty)) && !window.confirm(__('Leave without saving your changes?', 'yalla-exams'))) break;
          S.dirty = false; if (S.E) S.E.dirty = false; K.go(B.back); break;
        case 'preview': (S.dirty ? save() : Promise.resolve(S.e)).then(function (d) { var u = d && httpUrl(d.link); if (u) window.open(u, '_blank', 'noopener'); }); break; // dom-sink-ok: httpUrl() allows only http(s) links
        case 'results': K.go(B.results); break;
        case 'course': K.go(B.courseUrl); break;
        case 'save': save(); break;
        case 'discard': discard(); break;
        case 'as-default':
          (S.dirty ? save() : Promise.resolve(S.e)).then(function (d) { if (!d) return; return api('POST', 'exams/' + S.e.id + '/as-default').then(function () { toast(__('New exams will start with these settings.', 'yalla-exams')); }); }).catch(function (er) { K.fail(er); });
          break;
        case 'copy-code': K.copy(S.e.shortcode); break;
        case 'copy-link': K.copy(S.e.link); break;
        case 'copy-text': K.copy(a.getAttribute('data-text')); break;
        case 'new': if (S.E && S.E.dirty && !window.confirm(__('Leave this question without saving it?', 'yalla-exams'))) break; S.E = null; S.sel = null; S.newType = (B.defaults && B.defaults.type) || 'single'; drawTab(); break;
        case 'new-type': S.E = null; S.sel = null; S.newType = a.getAttribute('data-type'); drawTab(); break;
        case 'pick':
          if (S.sel === i) break;
          if (S.E && S.E.dirty && !window.confirm(__('Leave this question without saving it?', 'yalla-exams'))) break;
          S.E = null; S.newType = null; S.sel = i; drawTab(); break;
        case 'rm':
          var it = S.e.items[i]; if (!it) break;
          if (it.kind === 'q' && !window.confirm(sprintf(/* translators: %s: question */ __('Remove “%s” from this exam? It stays in the question bank.', 'yalla-exams'), txt(it.title)))) break;
          if (S.sel === i) { S.sel = null; S.E = null; } else if (S.sel !== null && S.sel > i) S.sel--;
          S.e.items.splice(i, 1); drawTab(); saveItems(true); break;
        case 'from-bank': fromBank(); break;
        case 'pool': newPool(); break;
        case 'generate':
          if (!window.yeGenerator) break;
          window.yeGenerator.open({ exam: S.e.id, onDone: function (d) { if (d && d.items) { S.e.items = d.items; S.e.totals = d.totals; S.e.rule_questions = d.rule_questions || S.e.rule_questions; } if (S.tab === 'questions') drawTab(); var qc = $('[data-qcount]'); if (qc) qc.textContent = totals().n; } });
          break;
        case 'feat': K.media({ title: __('Cover image', 'yalla-exams'), type: 'image' }, function (img) { if (!S.base_featured) S.base_featured = S.e.featured; S.e.featured = { id: img.id, url: img.url }; markDirty(); drawTab(); }); break;
        case 'feat-rm': if (!S.base_featured) S.base_featured = S.e.featured; S.e.featured = null; markDirty(); drawTab(); break;
        case 'ecat-add':
          var inp = $('[data-ecat-new]'), name = inp ? inp.value.trim() : '';
          if (!name) { if (inp) inp.focus(); break; }
          a.disabled = true;
          api('POST', 'exam-cats', { name: name }).then(function (cat) {
            B.examCats = (B.examCats || []).concat([cat]); S.e.categories = (S.e.categories || []).concat([+cat.id]); markDirty(); drawTab(); toast(__('Category added', 'yalla-exams'));
          }).catch(function (er) { a.disabled = false; K.fail(er); });
          break;
        case 'rw-add':
          var ln = rowList(a.getAttribute('data-list'));
          if (!ln) break;
          S.e.settings[ln] = (S.e.settings[ln] || []).concat([ln === 'access_codes' ? { code: K.randomCode(), uses: 1 } : { id: '', label: '', type: 'text', required: false, options: [] }]);
          markDirty(); redrawRows(ln);
          var lastIn = $$('[data-rwl="' + ln + '"] input[data-k]').filter(function (x) { return x.getAttribute('data-k') === (ln === 'access_codes' ? 'code' : 'label'); }).pop(); if (lastIn) lastIn.focus();
          break;
        case 'rw-rm': var rl = rowList(a.getAttribute('data-list')); if (rl && S.e.settings[rl]) { S.e.settings[rl].splice(i, 1); markDirty(); if (rl === 'custom_fields') redrawCustomFields(); else redrawRows(rl); } break;
        case 'rw-up': case 'rw-down':
          var ml = rowList(a.getAttribute('data-list')), arr = ml && S.e.settings[ml], to = act === 'rw-up' ? i - 1 : i + 1;
          if (arr && to >= 0 && to < arr.length) { move(arr, i, to); markDirty(); redrawRows(ml); var fb = $('[data-rwl="' + ml + '"] [data-a="' + act + '"][data-i="' + to + '"]'); if (fb && !fb.disabled) fb.focus(); }
          break;
        case 'cf-pick': cfAdd(+a.getAttribute('data-fid')); break;
        case 'code-gen':
          for (var gi = 0; gi < 10; gi++) S.e.settings.access_codes = (S.e.settings.access_codes || []).concat([{ code: K.randomCode(), uses: 1 }]);
          markDirty(); redrawRows('access_codes'); break;
        case 'iv-add': S.e.settings.intervals = (S.e.settings.intervals || []).concat([{ min: 0, max: 100, message: '', keyword: '', image: 0, file: 0, redirect: '', delay: 0 }]); markDirty(); $('[data-iv]').innerHTML = intervals(); break;
        case 'iv-rm': S.e.settings.intervals.splice(i, 1); S.ivOpen = null; markDirty(); $('[data-iv]').innerHTML = intervals(); break;
        case 'iv-more': S.ivOpen = S.ivOpen === i ? null : i; $('[data-iv]').innerHTML = intervals(); break;
        case 'mp-pick': case 'mp-rm':
          var mlist = a.getAttribute('data-list'), mkey = a.getAttribute('data-key');
          var target = mlist === 'iv' ? (S.e.settings.intervals || [])[i] : null;
          if (!target || (mkey !== 'image' && mkey !== 'file')) break;
          if (act === 'mp-rm') { target[mkey] = 0; markDirty(); $('[data-iv]').innerHTML = intervals(); break; }
          K.media({ title: mkey === 'image' ? __('Choose an image', 'yalla-exams') : __('Choose a file', 'yalla-exams'), type: mkey === 'image' ? 'image' : '' }, function (m) { B.mediaUrls = B.mediaUrls || {}; B.mediaUrls[m.id] = m.url; target[mkey] = m.id; markDirty(); $('[data-iv]').innerHTML = intervals(); });
          break;
        case 'codes-gen':
          var ck = a.getAttribute('data-k'); if (ck !== 'coupons_array' && ck !== 'generated_passwords') break;
          var n = Math.max(1, Math.min(1000, parseInt(($('[data-codes-make="' + ck + '"]') || {}).value, 10) || 10)), have = list(ck).slice();
          for (var g = 0; g < n; g++) have.push(K.randomCode(ck === 'generated_passwords' ? 8 : 10));
          S.e.settings[ck] = have; markDirty(); $('[data-cw="' + ck + '"]').innerHTML = codeList(ck); toast(sprintf(_n('%d made', '%d made', n, 'yalla-exams'), n)); // dom-sink-ok: codeList() escapes every code
          break;
        case 'codes-import':
          var ik = a.getAttribute('data-k'); if (ik !== 'coupons_array' && ik !== 'generated_passwords') break;
          var fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.csv,.txt,text/csv,text/plain';
          fi.addEventListener('change', function () {
            var file = fi.files && fi.files[0]; if (!file) return;
            if (file.size > 2 * 1024 * 1024) { toast(__('That file is too big. Use one under 2 MB.', 'yalla-exams'), true); return; }
            var rd = new FileReader();
            rd.onload = function () {
              var got = K.csv(String(rd.result || '')).map(function (r) { return String(r[0] || '').trim(); }).filter(function (x) { return x && !/^(code|coupon|password)s?$/i.test(x); });
              var all = list(ik).concat(got).filter(function (x, j, self) { return self.indexOf(x) === j; });
              S.e.settings[ik] = all; markDirty(); $('[data-cw="' + ik + '"]').innerHTML = codeList(ik); // dom-sink-ok: codeList() escapes every code
              toast(sprintf(_n('%d added from the file', '%d added from the file', got.length, 'yalla-exams'), got.length));
            };
            rd.readAsText(file);
          });
          fi.click();
          break;
        case 'codes-export': var ek = a.getAttribute('data-k'); if (ek === 'coupons_array' || ek === 'generated_passwords') K.download((ek === 'coupons_array' ? 'coupons' : 'passwords') + '-' + S.e.id + '.csv', list(ek).join('\n') + '\n', 'text/csv'); break;
        case 'kw-add': list('exam_assign_keywords').push({ keyword: LETTERS[list('exam_assign_keywords').length % LETTERS.length], message: '' }); markDirty(); $('[data-kwl]').innerHTML = kwRows(); break;
        case 'kw-rm': list('exam_assign_keywords').splice(i, 1); markDirty(); $('[data-kwl]').innerHTML = kwRows(); break;
        case 'cc-add': case 'cc-rm':
          var cck = a.getAttribute('data-k'); if (!CUSTOM[cck]) break;
          if (act === 'cc-add') ccList(cck).push({ category: 0, count: 5 }); else ccList(cck).splice(i, 1);
          markDirty(); $('[data-ccl="' + cck + '"]').innerHTML = ccRows(cck); break; // dom-sink-ok: ccRows() escapes every value
        case 'cond-add':
          var qs0 = (S.e.rule_questions || [])[0];
          list('conditions').push({ id: condId(), title: '', join: 'and', rules: [{ question: qs0 ? qs0.id : 0, op: '==', value: '' }], by: '', key: '', cmp: '>=', number: 0, message: '', email: '', redirect: '', delay: 0 });
          S.condOpen = list('conditions').length - 1; redrawConds(); break;
        case 'cond-rm': if (window.confirm(__('Remove this condition?', 'yalla-exams'))) { list('conditions').splice(+a.getAttribute('data-ci'), 1); S.condOpen = null; redrawConds(); } break;
        case 'cond-copy': var src = list('conditions')[+a.getAttribute('data-ci')]; if (src) { var cp = clone(src); cp.id = condId(); cp.title = (cp.title ? cp.title + ' ' : '') + __('(copy)', 'yalla-exams'); list('conditions').push(cp); S.condOpen = list('conditions').length - 1; redrawConds(); } break;
        case 'rule-add': var ca = list('conditions')[+a.getAttribute('data-ci')]; if (ca) { (ca.rules = ca.rules || []).push({ question: 0, op: '==', value: '' }); S.condOpen = +a.getAttribute('data-ci'); redrawConds(); } break;
        case 'rule-rm': var cr = list('conditions')[+a.getAttribute('data-ci')]; if (cr) { cr.rules.splice(+a.getAttribute('data-ri'), 1); S.condOpen = +a.getAttribute('data-ci'); redrawConds(); } break;
      }
    });
    // Remember which condition is open across redraws.
    host.addEventListener('toggle', function (e) { var d = e.target; if (d.classList && d.classList.contains('ye-cond')) { if (d.open) S.condOpen = +d.getAttribute('data-ci'); else if (S.condOpen === +d.getAttribute('data-ci')) S.condOpen = null; } }, true);

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!document.querySelector('.ye-modal') && !(S.E && document.activeElement && S.E.box.contains(document.activeElement))) save(); }
      if (e.key === 'Escape' && document.querySelector('.ye-modal')) K.closeModal();
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') || (document.activeElement && document.activeElement.isContentEditable);
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { var f = $('[data-find]'); if (f) { e.preventDefault(); f.focus(); f.select(); } }
    });
    window.addEventListener('beforeunload', function (e) { if (S.dirty || (S.E && S.E.dirty)) { e.preventDefault(); e.returnValue = ''; } });

    render();
  }

  /* ============================================================ bank mode */

  function bank() {
    var S = { s: '', cat: 0, type: '', status: '', tag: '', page: 1, per: +B.perPage || 25, rows: [], total: 0, E: null, picked: {} };
    var timer, GEN = B.generator || {};

    function render() {
      var tr = (B.library || []).filter(function (x) { return x.view === 'exams-transfer'; })[0];
      host.innerHTML =
        K.libNav('bank') + K.lockNote() +
        '<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px" data-count>&nbsp;</div><h1 class="yl-h1">' + esc(__('Question bank', 'yalla-exams')) + '</h1></div>' +
        '<div class="ye-hd-act">' +
          (window.yeGenerator && (GEN.ready || GEN.settings) ? '<button type="button" class="yl-btn" data-a="generate"' + (B.readOnly ? ' disabled' : '') + '>' + icon('sparkles', 16) + esc(__('Generate questions', 'yalla-exams')) + '</button>' : '') +
          '<details class="ye-menu"><summary class="yl-btn">' + icon('download', 16) + esc(__('Export', 'yalla-exams')) + icon('chevron-down', 14) + '</summary><div class="ye-menu-in" role="menu">' +
            [['csv', 'CSV'], ['xlsx', 'Excel (.xlsx)'], ['json', 'JSON']].map(function (f) { return '<button type="button" role="menuitem" data-a="export" data-fmt="' + f[0] + '">' + esc(sprintf(/* translators: %s: file format */ __('Export as %s', 'yalla-exams'), f[1])) + '</button>'; }).join('') +
            '<span class="yb-mut sm">' + esc(__('Exports the questions this list shows, or the ticked ones.', 'yalla-exams')) + '</span></div></details>' +
          (tr && !B.readOnly ? '<a class="yl-btn" href="' + esc(sameSite(tr.url)) + '">' + icon('upload', 16) + esc(__('Import', 'yalla-exams')) + '</a>' : '') +
          '<button type="button" class="yl-btn" data-a="cat-new"' + (B.readOnly ? ' disabled' : '') + '>' + icon('folder-plus', 16) + esc(__('New category', 'yalla-exams')) + '</button>' +
          '<button type="button" class="yl-btn pri" data-a="new"' + (B.readOnly ? ' disabled' : '') + '>' + icon('plus', 16) + esc(__('New question', 'yalla-exams')) + '</button></div></div>' +
        '<div class="ye-bank-lay">' +
          '<aside class="yl-tile ye-cats" data-cats></aside>' +
          '<section class="yl-tile ye-bank-main">' +
            '<div class="ye-tool"><label class="ye-search">' + icon('search', 16) + '<input type="search" data-f="s" placeholder="' + esc(__('Search questions', 'yalla-exams')) + '" aria-label="' + esc(__('Search questions', 'yalla-exams')) + '"></label>' +
            '<select class="yb-in" data-f="type" aria-label="' + esc(__('Type', 'yalla-exams')) + '"><option value="">' + esc(__('All types', 'yalla-exams')) + '</option>' + (B.types || []).map(function (t) { return '<option value="' + esc(t.k) + '">' + esc(t.label) + '</option>'; }).join('') + '</select>' +
            ((B.tags || []).length ? '<select class="yb-in" data-f="tag" aria-label="' + esc(__('Tag', 'yalla-exams')) + '"><option value="">' + esc(__('All tags', 'yalla-exams')) + '</option>' + B.tags.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') + '</select>' : '') +
            '<select class="yb-in" data-f="status" aria-label="' + esc(__('Status', 'yalla-exams')) + '"><option value="">' + esc(__('Any status', 'yalla-exams')) + '</option><option value="publish">' + esc(__('Published', 'yalla-exams')) + '</option><option value="draft">' + esc(__('Draft', 'yalla-exams')) + '</option></select></div>' +
            '<div class="ye-bulk" data-bulk hidden role="region" aria-label="' + esc(__('Ticked questions', 'yalla-exams')) + '"><b data-bulk-n></b>' +
              '<button type="button" class="yb-btn sm" data-a="bulk" data-do="publish">' + esc(__('Publish', 'yalla-exams')) + '</button>' +
              '<button type="button" class="yb-btn sm" data-a="bulk" data-do="draft">' + esc(__('Make draft', 'yalla-exams')) + '</button>' +
              '<span class="ye-inline"><select class="yb-in" data-bulk-cat aria-label="' + esc(__('Move to category', 'yalla-exams')) + '">' + catOptions(0, __('No category', 'yalla-exams')) + '</select><button type="button" class="yb-btn sm" data-a="bulk" data-do="category">' + esc(__('Move', 'yalla-exams')) + '</button></span>' +
              '<span class="ye-inline"><input class="yb-in" data-bulk-tag list="ye-taglist" placeholder="' + esc(__('Tag', 'yalla-exams')) + '" aria-label="' + esc(__('Tag to add', 'yalla-exams')) + '" maxlength="60"><button type="button" class="yb-btn sm" data-a="bulk" data-do="tag">' + esc(__('Add tag', 'yalla-exams')) + '</button></span>' +
              '<span class="ye-grow"></span><button type="button" class="yb-btn sm danger" data-a="bulk" data-do="delete">' + icon('trash-2', 15) + esc(__('Delete', 'yalla-exams')) + '</button><button type="button" class="yb-btn ghost sm" data-a="unpick">' + esc(__('Clear', 'yalla-exams')) + '</button></div>' +
            '<datalist id="ye-taglist">' + (B.tags || []).map(function (t) { return '<option value="' + esc(t) + '"></option>'; }).join('') + '</datalist>' +
            '<div data-list><div class="yb-loading">' + esc(__('Loading…', 'yalla-exams')) + '</div></div>' +
          '</section>' +
        '</div>' +
        '<div class="ye-drawer" data-drawer hidden><div class="ye-drawer-in" data-drawer-in role="dialog" aria-modal="true" aria-label="' + esc(__('Question editor', 'yalla-exams')) + '"></div></div>';
      drawCats(); load();
      host.setAttribute('aria-busy', 'false');
    }

    function picked() { return Object.keys(S.picked).map(Number); }
    function drawBulk() {
      var n = picked().length, bar = $('[data-bulk]'); if (!bar) return;
      bar.hidden = !n || B.readOnly;
      var b = $('[data-bulk-n]'); if (b) b.textContent = sprintf(/* translators: %d: count */ _n('%d ticked', '%d ticked', n, 'yalla-exams'), n);
      var all = $('[data-pick-all]'); if (all) { var on = S.rows.filter(function (r) { return S.picked[r.id]; }).length; all.checked = on && on === S.rows.length; all.indeterminate = on > 0 && on < S.rows.length; }
    }
    function bulk(action, btn) {
      var ids = picked(); if (!ids.length) return;
      var body = { action: action, ids: ids };
      if (action === 'category') body.category = +$('[data-bulk-cat]').value;
      if (action === 'tag') { body.tag = $('[data-bulk-tag]').value.trim(); if (!body.tag) { $('[data-bulk-tag]').focus(); return; } }
      if (action === 'delete' && !window.confirm(sprintf(/* translators: %d: count */ _n('Delete %d question? Exams that use it stop serving it. Past results keep it.', 'Delete %d questions? Exams that use them stop serving them. Past results keep them.', ids.length, 'yalla-exams'), ids.length))) return;
      btn.disabled = true;
      api('POST', 'questions/bulk', body).then(function (d) {
        btn.disabled = false; S.picked = {};
        toast(d.skipped ? sprintf(/* translators: 1: done 2: skipped */ __('%1$d done, %2$d skipped (not yours to change).', 'yalla-exams'), d.done, d.skipped) : sprintf(/* translators: %d: count */ _n('%d question updated', '%d questions updated', d.done, 'yalla-exams'), d.done));
        if (action === 'tag' && B.tags && B.tags.indexOf(body.tag) === -1) B.tags.push(body.tag);
        reloadCats().then(drawCats); load();
      }).catch(function (er) { btn.disabled = false; K.fail(er); });
    }
    function exportNow(fmt) {
      var ids = picked(), u = new URL(B.exportUrl, window.location.href);
      u.searchParams.set('kind', 'questions'); u.searchParams.set('format', fmt);
      if (ids.length) u.searchParams.set('ids', ids.join(','));
      else {
        if (S.cat) u.searchParams.set('category', String(S.cat));
        if (S.type) u.searchParams.set('type', S.type);
        if (S.tag) u.searchParams.set('tag', S.tag);
        if (S.status) u.searchParams.set('status', S.status);
      }
      K.go(u.toString());
    }

    function drawCats() {
      var box = $('[data-cats]');
      var kids = {}; CATS.forEach(function (c) { (kids[c.parent] = kids[c.parent] || []).push(c); });
      var ids = {}; CATS.forEach(function (c) { ids[c.id] = true; });
      function branch(parent, depth) {
        return (kids[parent] || []).map(function (c) {
          return '<div class="ye-cat-row' + (S.cat === c.id ? ' on' : '') + '" style="--d:' + depth + '"><button type="button" class="ye-cat-b" data-cat="' + esc(c.id) + '">' + (depth ? icon('subdirectory', 15) : icon('folder', 16)) + '<span>' + esc(c.name) + '</span><em>' + treeCount(c.id) + '</em></button>' +
            '<span class="ye-cat-act"><button type="button" class="yb-ib sm" data-a="cat-sub" data-id="' + esc(c.id) + '" aria-label="' + esc(sprintf(/* translators: %s: category */ __('Add a category inside %s', 'yalla-exams'), c.name)) + '">' + icon('plus', 14) + '</button>' +
            (B.isAdmin ? '<button type="button" class="yb-ib sm" data-a="cat-edit" data-id="' + esc(c.id) + '" aria-label="' + esc(sprintf(/* translators: %s: category */ __('Edit %s', 'yalla-exams'), c.name)) + '">' + icon('pencil', 14) + '</button><button type="button" class="yb-ib sm" data-a="cat-rm" data-id="' + esc(c.id) + '" aria-label="' + esc(sprintf(/* translators: %s: category */ __('Delete %s', 'yalla-exams'), c.name)) + '">' + icon('trash-2', 14) + '</button>' : '') + '</span></div>' + branch(c.id, depth + 1);
        }).join('');
      }
      // Orphans (parent missing) show at the top level.
      CATS.forEach(function (c) { if (c.parent && !ids[c.parent]) { (kids[0] = kids[0] || []).push(c); } });
      box.innerHTML = '<h6>' + esc(__('Categories', 'yalla-exams')) + '</h6>' +
        '<div class="ye-cat-row' + (S.cat === 0 ? ' on' : '') + '"><button type="button" class="ye-cat-b" data-cat="0">' + icon('layers', 16) + '<span>' + esc(__('All questions', 'yalla-exams')) + '</span><em data-allcount>' + (S.allTotal == null ? '' : esc(S.allTotal)) + '</em></button></div>' +
        '<div class="ye-cat-row' + (S.cat === -1 ? ' on' : '') + '"><button type="button" class="ye-cat-b" data-cat="-1">' + icon('folder', 16) + '<span>' + esc(__('No category', 'yalla-exams')) + '</span></button></div>' +
        branch(0, 0) +
        (CATS.length ? '' : '<p class="yb-mut sm ye-cat-none">' + esc(__('Group questions by topic so exams can draw random sets from them.', 'yalla-exams')) + '</p>');
    }

    function load() {
      var list = $('[data-list]');
      var qs = 'questions?per_page=' + S.per + '&page=' + S.page + '&s=' + encodeURIComponent(S.s) + '&category=' + S.cat + '&type=' + encodeURIComponent(S.type) + '&status=' + encodeURIComponent(S.status) + '&tag=' + encodeURIComponent(S.tag);
      api('GET', qs).then(function (d) {
        S.rows = d.items || []; S.total = d.total || 0;
        if (!S.s && !S.type && !S.status && !S.cat && !S.tag) { S.allTotal = S.total; var ac = $('[data-allcount]'); if (ac) ac.textContent = String(S.total); }
        var c = $('[data-count]'); if (c) c.textContent = sprintf(/* translators: %d: count */ _n('%d question', '%d questions', S.total, 'yalla-exams'), S.total);
        list.innerHTML = S.rows.length ? table() : '<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic">' + icon('layers', 26) + '</span><b>' + esc(S.s || S.type || S.status || S.cat || S.tag ? __('No questions match', 'yalla-exams') : __('The bank is empty', 'yalla-exams')) + '</b>' + esc(S.s || S.type || S.status || S.cat || S.tag ? __('Try another word, type or category.', 'yalla-exams') : __('Questions you write in exams land here too, ready to reuse.', 'yalla-exams')) + '</div>';
        drawBulk();
      }).catch(function (e) { list.innerHTML = '<div class="yl-empty"><b>' + esc((e && e.message) || __('The bank couldn’t load.', 'yalla-exams')) + '</b></div>'; });
    }

    function table() {
      var pages = Math.max(1, Math.ceil(S.total / S.per));
      return '<div class="yl-tbl-wrap"><table class="yl-tbl ye-bank-tbl"><thead><tr>' + (B.readOnly ? '' : '<th class="ye-ck"><input type="checkbox" data-pick-all aria-label="' + esc(__('Tick every question on this page', 'yalla-exams')) + '"></th>') + '<th>' + esc(__('Question', 'yalla-exams')) + '</th><th>' + esc(__('Type', 'yalla-exams')) + '</th><th>' + esc(__('Category', 'yalla-exams')) + '</th><th class="num">' + esc(__('Points', 'yalla-exams')) + '</th><th>' + esc(__('Used in', 'yalla-exams')) + '</th><th></th></tr></thead><tbody>' +
        S.rows.map(function (r) {
          return '<tr' + (S.picked[r.id] ? ' class="on"' : '') + '>' + (B.readOnly ? '' : '<td class="ye-ck"><input type="checkbox" data-pick-q="' + (+r.id) + '"' + (S.picked[r.id] ? ' checked' : '') + ' aria-label="' + esc(sprintf(/* translators: %s: question */ __('Tick “%s”', 'yalla-exams'), txt(r.title).slice(0, 60))) + '"></td>') + '<td><button type="button" class="ye-bq" data-a="edit" data-id="' + esc(r.id) + '"><b>' + esc(txt(r.title) || __('Untitled question', 'yalla-exams')) + '</b>' + (r.tags ? '<span>' + esc(r.tags) + '</span>' : '') + '</button></td>' +
            '<td><span class="yl-tag' + (r.manual ? ' w' : '') + '">' + icon(T[r.type] ? T[r.type].icon : 'circle-dot', 13) + esc(r.label) + '</span>' + (r.status === 'draft' ? ' <span class="yl-tag">' + esc(__('Draft', 'yalla-exams')) + '</span>' : '') + '</td>' +
            '<td class="yl-mut">' + esc(catPath(r.category_id) || '—') + '</td><td class="num">' + esc(fmt(r.points)) + '</td>' +
            '<td class="yl-mut">' + esc(r.used_in ? sprintf(/* translators: %d: count */ _n('%d exam', '%d exams', r.used_in, 'yalla-exams'), r.used_in) : __('Not used', 'yalla-exams')) + '</td>' +
            '<td class="yl-actions">' + (r.can_edit ? '<button type="button" class="yl-btn ghost" data-a="edit" data-id="' + esc(r.id) + '">' + esc(__('Edit', 'yalla-exams')) + '</button>' : '') +
              (B.readOnly ? '' : '<button type="button" class="yl-btn ghost yl-icon-btn" data-a="dup" data-id="' + esc(r.id) + '" aria-label="' + esc(__('Duplicate', 'yalla-exams')) + '">' + icon('copy', 16) + '</button>' +
              (r.can_edit ? '<button type="button" class="yl-btn ghost yl-icon-btn danger" data-a="del" data-id="' + esc(r.id) + '" aria-label="' + esc(__('Delete', 'yalla-exams')) + '">' + icon('trash-2', 16) + '</button>' : '')) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        (pages > 1 ? '<div class="yl-pager"><button type="button" class="yl-btn" data-a="prev"' + (S.page > 1 ? '' : ' disabled') + '>' + esc(__('Previous', 'yalla-exams')) + '</button><span class="yl-mut">' + esc(sprintf(/* translators: 1: page 2: pages */ __('Page %1$d of %2$d', 'yalla-exams'), S.page, pages)) + '</span><button type="button" class="yl-btn" data-a="next"' + (S.page < pages ? '' : ' disabled') + '>' + esc(__('Next', 'yalla-exams')) + '</button></div>' : '');
    }

    function openEditor(q) {
      var d = $('[data-drawer]'), inner = $('[data-drawer-in]');
      d.hidden = false; document.documentElement.classList.add('ye-noscroll');
      S.E = Editor(freshBox(inner), q, {
        title: q.id ? sprintf(/* translators: %d: question id */ __('Question #%d', 'yalla-exams'), q.id) : __('New question', 'yalla-exams'),
        onClose: closeEditor,
        onCopy: function (src) { api('POST', 'questions/' + src.id + '/duplicate').then(function (c) { load(); openEditor(c); toast(__('Copied. You’re editing your copy now.', 'yalla-exams')); }).catch(function (e) { toast((e && e.message) || __('It couldn’t be copied.', 'yalla-exams'), true); }); },
        onSaved: function (saved, how) {
          toast(__('Question saved', 'yalla-exams'));
          reloadCats().then(drawCats); load();
          if (how === 'close') { S.E = null; hideDrawer(); }
          else if (how === 'new') openEditor(blankQuestion(saved.type, saved.category_id));
          else { var tt = $('.ye-ed-tt b', inner); if (tt) tt.textContent = sprintf(/* translators: %d: question id */ __('Question #%d', 'yalla-exams'), saved.id); }
        }
      });
      setTimeout(function () { var a = $('[data-qhtml]', inner); if (a && !q.id) a.focus(); }, 40);
    }
    function closeEditor() { if (S.E && S.E.dirty && !window.confirm(__('Close without saving this question?', 'yalla-exams'))) return; S.E = null; hideDrawer(); }
    function hideDrawer() { var d = $('[data-drawer]'); d.hidden = true; $('[data-drawer-in]').innerHTML = ''; document.documentElement.classList.remove('ye-noscroll'); }

    function edit(id) {
      var inner = $('[data-drawer-in]'); $('[data-drawer]').hidden = false; inner.innerHTML = '<div class="yb-loading">' + esc(__('Loading…', 'yalla-exams')) + '</div>';
      api('GET', 'questions/' + id).then(openEditor).catch(function (e) { hideDrawer(); toast((e && e.message) || __('This question couldn’t load.', 'yalla-exams'), true); });
    }

    function catDialog(cat, parent) {
      var isNew = !cat;
      cat = cat || { id: 0, name: '', parent: parent || 0, description: '' };
      var opts = '<option value="0">' + esc(__('Top level', 'yalla-exams')) + '</option>' + CATS.filter(function (c) { return c.id !== cat.id; }).map(function (c) { return '<option value="' + esc(c.id) + '"' + (+cat.parent === c.id ? ' selected' : '') + '>' + esc(c.path) + '</option>'; }).join('');
      var m = modal(isNew ? __('New category', 'yalla-exams') : __('Edit category', 'yalla-exams'),
        '<div class="yb-f" data-field="name"><label class="yb-lab" for="ye-cn">' + esc(__('Name', 'yalla-exams')) + '</label><input id="ye-cn" class="yb-in" maxlength="190" value="' + esc(cat.name) + '" placeholder="' + esc(__('e.g. Cells', 'yalla-exams')) + '"></div>' +
        '<div class="yb-f" data-field="parent"><label class="yb-lab" for="ye-cp">' + esc(__('Inside', 'yalla-exams')) + '</label><select id="ye-cp" class="yb-in">' + opts + '</select></div>' +
        '<div class="yb-f"><label class="yb-lab" for="ye-cd">' + esc(__('Description', 'yalla-exams')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-exams')) + '</span></label><textarea id="ye-cd" class="yb-in" rows="2">' + esc(cat.description) + '</textarea></div>',
        '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-exams')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(isNew ? __('Add category', 'yalla-exams') : __('Save', 'yalla-exams')) + '</button>');
      m.querySelector('[data-c]').addEventListener('click', closeModal);
      function ok() {
        var name = m.querySelector('#ye-cn').value.trim();
        if (!name) { m.querySelector('#ye-cn').classList.add('yb-invalid'); m.querySelector('#ye-cn').focus(); return; }
        api('POST', 'question-cats', { id: cat.id, name: name, parent: +m.querySelector('#ye-cp').value, description: m.querySelector('#ye-cd').value })
          .then(function () { closeModal(); return reloadCats(); }).then(function () { drawCats(); toast(isNew ? __('Category added', 'yalla-exams') : __('Category saved', 'yalla-exams')); })
          .catch(function (e) { toast((e && e.message) || __('It couldn’t be saved.', 'yalla-exams'), true); var f = e && e.data && e.data.field; var el = f && m.querySelector('[data-field="' + CSS.escape(String(f)) + '"] .yb-in'); if (el) { el.classList.add('yb-invalid'); el.focus(); } });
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
      if (f === 'type' || f === 'status' || f === 'tag') { S[f] = e.target.value; S.page = 1; load(); }
      if (e.target.hasAttribute('data-pick-q')) { var pid = +e.target.getAttribute('data-pick-q'); if (e.target.checked) S.picked[pid] = 1; else delete S.picked[pid]; e.target.closest('tr').classList.toggle('on', e.target.checked); drawBulk(); }
      if (e.target.hasAttribute('data-pick-all')) { var on = e.target.checked; S.rows.forEach(function (r) { if (on) S.picked[r.id] = 1; else delete S.picked[r.id]; }); $$('[data-pick-q]').forEach(function (x) { x.checked = on; x.closest('tr').classList.toggle('on', on); }); drawBulk(); }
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
        case 'dup': a.disabled = true; api('POST', 'questions/' + id + '/duplicate').then(function () { toast(__('Duplicated', 'yalla-exams')); reloadCats().then(drawCats); load(); }).catch(function (er) { a.disabled = false; toast((er && er.message) || __('It couldn’t be copied.', 'yalla-exams'), true); }); break;
        case 'del':
          var r = S.rows.filter(function (x) { return x.id === id; })[0];
          if (!window.confirm(r && r.used_in ? sprintf(/* translators: %d: count */ _n('Delete this question? It’s used in %d exam and will stop being served there. Past results keep it.', 'Delete this question? It’s used in %d exams and will stop being served there. Past results keep it.', r.used_in, 'yalla-exams'), r.used_in) : __('Delete this question? Past results keep it.', 'yalla-exams'))) break;
          api('DELETE', 'questions/' + id).then(function () { toast(__('Question deleted', 'yalla-exams')); reloadCats().then(drawCats); load(); }).catch(function (er) { toast((er && er.message) || __('It couldn’t be deleted.', 'yalla-exams'), true); });
          break;
        case 'generate': window.yeGenerator.open({ category: S.cat > 0 ? S.cat : 0, onDone: function () { reloadCats().then(drawCats); load(); } }); break;
        case 'export': var mn = a.closest('details'); if (mn) mn.open = false; exportNow(a.getAttribute('data-fmt')); break;
        case 'bulk': bulk(a.getAttribute('data-do'), a); break;
        case 'unpick': S.picked = {}; $$('[data-pick-q]').forEach(function (x) { x.checked = false; x.closest('tr').classList.remove('on'); }); drawBulk(); break;
        case 'prev': if (S.page > 1) { S.page--; load(); } break;
        case 'next': S.page++; load(); break;
        case 'cat-new': catDialog(null, S.cat > 0 ? S.cat : 0); break;
        case 'cat-sub': catDialog(null, id); break;
        case 'cat-edit': if (cat) catDialog(cat); break;
        case 'cat-rm':
          if (!cat || !window.confirm(sprintf(/* translators: %s: category */ __('Delete “%s”? Its questions and sub-categories move up one level.', 'yalla-exams'), cat.name))) break;
          api('DELETE', 'question-cats/' + id).then(function () { if (S.cat === id) S.cat = 0; return reloadCats(); }).then(function () { drawCats(); load(); toast(__('Category deleted', 'yalla-exams')); }).catch(function (er) { toast((er && er.message) || __('It couldn’t be deleted.', 'yalla-exams'), true); });
          break;
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (document.querySelector('.ye-modal')) closeModal(); else if (S.E) closeEditor(); } });
    window.addEventListener('beforeunload', function (e) { if (S.E && S.E.dirty) { e.preventDefault(); e.returnValue = ''; } });

    render();
    if (B.open) edit(+B.open);
  }
})();
