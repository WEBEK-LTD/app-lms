/* Yalla Exams: the live sketch of an exam's look in the Styles tab (window.yePreview).
 *
 *   yePreview.mount(box, getSettings, info)   draws the sketch into box; returns { update(), device(d) }
 *   info: { title, count, brand }
 *
 * Only element.style and textContent are written after the skeleton is drawn. */
(function () {
  'use strict';
  var K = window.yeKit;
  if (!K) return;
  var __ = K.__, esc = K.esc;

  function hex(v, d) { v = String(v || '').trim(); return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ? v : d; }
  function px(v, d) { var n = parseFloat(v); return isNaN(n) || n < 0 ? d : n; }
  function on(v) { return !!v && v !== '0' && v !== 'false'; }
  var WEIGHT = /^(normal|bold|lighter|bolder|[1-9]00)$/;
  var POS = { 'flex-start': 'flex-start', center: 'center', 'flex-end': 'flex-end', 'space-between': 'space-between', 'space-around': 'space-around', 'space-evenly': 'space-evenly' };
  var GRAD = { vertical: 'to bottom', horizontal: 'to right', diagonal_left_to_right: 'to bottom right', diagonal_right_to_left: 'to bottom left' };
  var TRANSFORM = /^(uppercase|lowercase|capitalize|none)$/;
  var DECOR = /^(none|overline|line-through|underline)$/;

  function skeleton() {
    var opts = [__('Mitochondria', 'yalla-exams'), __('Ribosome', 'yalla-exams'), __('Nucleus', 'yalla-exams'), __('Cell wall', 'yalla-exams')];
    return '<div class="ye-pvx-bar"><div class="yb-seg ye-seg sm" role="radiogroup" aria-label="' + esc(__('Preview size', 'yalla-exams')) + '">' +
      '<button type="button" role="radio" aria-checked="true" class="on" data-pvd="desktop">' + K.icon('laptop', 15) + esc(__('Computer', 'yalla-exams')) + '</button>' +
      '<button type="button" role="radio" aria-checked="false" data-pvd="phone">' + K.icon('smartphone', 15) + esc(__('Phone', 'yalla-exams')) + '</button></div>' +
      '<span class="yb-mut sm">' + esc(__('Changes show here as you make them.', 'yalla-exams')) + '</span></div>' +
      '<div class="ye-pvx-stage" data-pv-stage><div class="ye-pvx-page" data-pv-page>' +
        '<div class="ye-pvx-box" data-pv-box>' +
          '<i class="ye-pvx-prog" data-pv-prog><i></i></i>' +
          '<h4 class="ye-pvx-title" data-pv-title></h4>' +
          '<small class="ye-pvx-count" data-pv-count></small>' +
          '<p class="ye-pvx-q" data-pv-q>' + esc(__('Which part of the cell makes most of its energy?', 'yalla-exams')) + '</p>' +
          '<div class="ye-pvx-ans" data-pv-ans>' + opts.map(function (o, i) { return '<div class="ye-pvx-a' + (i === 0 ? ' on' : '') + '" data-pv-a><span class="ye-pvx-dot"></span><span>' + esc(o) + '</span></div>'; }).join('') + '</div>' +
          '<div class="ye-pvx-msg ok" data-pv-right>' + esc(__('Right. Mitochondria turn food into energy.', 'yalla-exams')) + '</div>' +
          '<div class="ye-pvx-note" data-pv-note>' + esc(__('Note: read every answer before you choose.', 'yalla-exams')) + '</div>' +
          '<div class="ye-pvx-btns" data-pv-btns><span class="ye-pvx-btn ghost" data-pv-btn>' + esc(__('Back', 'yalla-exams')) + '</span><span class="ye-pvx-btn" data-pv-btn>' + esc(__('Next question', 'yalla-exams')) + '</span></div>' +
        '</div></div></div>' +
      '<p class="yb-mut sm ye-pvx-foot">' + esc(__('A sketch of the exam page. Open Preview to see the real one.', 'yalla-exams')) + '</p>';
  }

  function mount(box, get, info) {
    box.innerHTML = skeleton();
    var dev = 'desktop';
    var q = function (s) { return box.querySelector(s); }, qa = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pvd]'); if (!b) return;
      dev = b.getAttribute('data-pvd');
      qa('[data-pvd]').forEach(function (x) { var y = x === b; x.classList.toggle('on', y); x.setAttribute('aria-checked', y); });
      update();
    });

    function pick(s, desk, phone, d) { return dev === 'phone' && s[phone] != null && s[phone] !== '' && +s[phone] !== 0 ? s[phone] : (s[desk] != null && s[desk] !== '' ? s[desk] : d); }

    function update() {
      var s = get() || {}, brand = hex(s.accent, hex(info.brand, '#3ddc97'));
      var phone = dev === 'phone';
      var stage = q('[data-pv-stage]'), page = q('[data-pv-page]'), bx = q('[data-pv-box]');
      stage.classList.toggle('phone', phone);
      // Light or dark page behind the exam.
      page.classList.remove('light', 'dark'); if (s.theme === 'light' || s.theme === 'dark') page.classList.add(s.theme);
      page.style.setProperty('--pv', brand);

      // Box.
      var bg = hex(s.background_color, '');
      var st = bx.style;
      st.backgroundColor = bg; st.color = hex(s.exam_text_color, '');
      st.backgroundImage = on(s.background_gradient_on) ? 'linear-gradient(' + (GRAD[s.gradient_direction] || 'to bottom') + ',' + hex(s.exam_background_gradient_color_1, '#000') + ',' + hex(s.exam_background_gradient_color_2, '#fff') + ')' : '';
      st.borderRadius = px(s.border_radius, 8) + 'px';
      st.boxShadow = on(s.box_shadow_on) ? px(s.box_shadow_x_offset, 0) + 'px ' + px(s.box_shadow_y_offset, 0) + 'px ' + px(s.box_shadow_z_offset, 15) + 'px ' + hex(s.exam_box_shadow_color, '#c9c9c9') : 'none';
      st.border = on(s.border_on) ? px(s.border_width, 1) + 'px ' + (/^(solid|dashed|dotted|double|groove|ridge)$/.test(s.border_style) ? s.border_style : 'solid') + ' ' + hex(s.border_color, '#000') : '';
      var w = s.width === 'narrow' ? 72 : (s.width === 'wide' ? 100 : 88);
      if (phone) w = 100;
      st.width = w + '%';
      st.minHeight = Math.min(420, px(s.exam_height, 0) * 0.6) + 'px';
      var tAlign = /^(left|center|right)$/.test(s.question_text_alignment) ? s.question_text_alignment : 'center';
      // "left" and "right" mean start and end so they mirror in right-to-left languages.
      var logical = { left: 'start', right: 'end', center: 'center' };

      // Progress bar.
      var pg = q('[data-pv-prog]'); pg.hidden = !on(s.show_progress);

      // Title.
      var t = q('[data-pv-title]');
      t.textContent = info.title || __('Untitled exam', 'yalla-exams');
      t.style.fontSize = Math.min(34, px(pick(s, 'title_font_size', 'title_phone_font_size', 28), 28)) + 'px';
      t.style.textTransform = TRANSFORM.test(s.title_transformation) ? s.title_transformation : 'none';
      t.style.textShadow = on(s.title_text_shadow_on) ? px(s.title_text_shadow_x_offset, 2) + 'px ' + px(s.title_text_shadow_y_offset, 2) + 'px ' + px(s.title_text_shadow_z_offset, 2) + 'px ' + hex(s.title_text_shadow_color, '#333') : 'none';
      t.style.textAlign = logical[tAlign];
      q('[data-pv-count]').textContent = K.sprintf(/* translators: 1: number 2: total */ __('Question %1$d of %2$d', 'yalla-exams'), 1, Math.max(1, info.count || 1));
      q('[data-pv-count]').style.textAlign = logical[tAlign];

      // Question.
      var qq = q('[data-pv-q]'), qs = px(pick(s, 'exam_question_font_size', 'question_phone_font_size', 0), 0);
      qq.style.fontSize = qs ? Math.min(30, qs) + 'px' : '';
      qq.style.textAlign = logical[tAlign];
      qq.style.fontWeight = phone && WEIGHT.test(s.question_phone_font_weight) ? s.question_phone_font_weight : '';

      // Answers.
      var ans = q('[data-pv-ans]'), view = phone ? (s.answers_view_phone || 'list') : (s.exam_answers_view || 'list');
      var cols = phone ? s.grid_view_count_phone : s.grid_view_count;
      cols = cols === 'adaptive' || !cols ? 2 : Math.max(2, Math.min(4, +cols || 2));
      ans.style.display = 'grid';
      ans.style.gridTemplateColumns = view === 'grid' ? 'repeat(' + cols + ', minmax(0,1fr))' : '1fr';
      ans.style.gap = Math.min(30, px(s.exam_answers_margin, 12)) + 'px';
      var afs = Math.min(24, px(pick(s, 'exam_answers_font_size', 'answers_phone_font_size', 15), 15));
      var aBorder = on(s.exam_answers_border) ? px(s.exam_answers_border_width, 1) + 'px ' + (/^(solid|dashed|dotted|double|groove|ridge)$/.test(s.exam_answers_border_style) ? s.exam_answers_border_style : 'solid') + ' ' + hex(s.exam_answers_border_color, '#dddddd') : '0';
      var aShadow = on(s.exam_answers_box_shadow) ? px(s.answer_box_shadow_x_offset, 0) + 'px ' + px(s.answer_box_shadow_y_offset, 0) + 'px ' + px(s.answer_box_shadow_z_offset, 10) + 'px ' + hex(s.exam_answers_box_shadow_color, '#000') : 'none';
      qa('[data-pv-a]').forEach(function (a) {
        a.style.fontSize = afs + 'px';
        a.style.padding = Math.max(4, Math.min(30, px(s.exam_answers_padding, 5))) + 6 + 'px 12px';
        a.style.border = aBorder;
        a.style.boxShadow = aShadow;
        a.style.borderRadius = Math.min(16, px(s.border_radius, 8)) + 'px';
        a.style.fontWeight = phone && WEIGHT.test(s.answers_phone_font_weight) ? s.answers_phone_font_weight : '';
      });
      var showMark = s.answer_right_wrong_icon && s.answer_right_wrong_icon !== 'none';
      qa('.ye-pvx-a.on').forEach(function (a) { a.classList.toggle('mark', !!showMark); });

      // Right answer message and the note.
      var rm = q('[data-pv-right]');
      rm.hidden = !on(s.instant_feedback);
      rm.style.fontSize = Math.min(24, px(pick(s, 'exam_right_answers_font_size', 'right_answers_phone_font_size', 16), 16)) + 'px';
      rm.style.textTransform = TRANSFORM.test(phone ? s.right_answer_phone_text_transform : s.right_answer_text_transform) ? (phone ? s.right_answer_phone_text_transform : s.right_answer_text_transform) : '';
      rm.style.textDecoration = DECOR.test(phone ? s.right_answers_phone_text_decoration : s.right_answers_text_decoration) ? (phone ? s.right_answers_phone_text_decoration : s.right_answers_text_decoration) : '';
      rm.style.letterSpacing = px(phone ? s.right_answers_phone_letter_spacing : s.right_answers_letter_spacing, 0) + 'px';
      rm.style.fontWeight = WEIGHT.test(s.right_answers_font_weight) ? s.right_answers_font_weight : '';
      var nt = q('[data-pv-note]');
      nt.style.fontSize = Math.min(22, px(pick(s, 'exam_note_text_font_size', 'note_text_phone_font_size', 14), 14)) + 'px';
      var ntt = phone ? s.admin_note_phone_text_transform : s.admin_note_text_transform, ntd = phone ? s.admin_note_phone_text_decoration : s.admin_note_text_decoration;
      nt.style.textTransform = TRANSFORM.test(ntt) ? ntt : '';
      nt.style.textDecoration = DECOR.test(ntd) ? ntd : '';
      nt.style.letterSpacing = px(phone ? s.admin_note_phone_letter_spacing : s.admin_note_letter_spacing, 0) + 'px';
      var nw = phone ? s.note_text_phone_font_weight : s.admin_note_font_weight;
      nt.style.fontWeight = WEIGHT.test(nw) ? nw : '';

      // Buttons.
      var bs = q('[data-pv-btns]');
      bs.style.justifyContent = POS[s.exam_buttons_position] || 'space-between';
      var size = { small: [8, 18, 14], medium: [11, 26, 16], large: [14, 36, 18] }[s.exam_buttons_size] || [14, 36, 18];
      var tb = Math.min(24, px(s.exam_buttons_top_bottom_padding, size[0])), lr = Math.min(48, px(s.exam_buttons_left_right_padding, size[1]));
      qa('[data-pv-btn]').forEach(function (b) {
        b.style.fontSize = Math.min(22, px(pick(s, 'exam_buttons_font_size', 'buttons_phone_font_size', size[2]), size[2])) * (phone ? 0.85 : 0.8) + 'px';
        b.style.padding = Math.round(tb * 0.7) + 'px ' + Math.round(lr * 0.6) + 'px';
        b.style.borderRadius = Math.min(30, px(pick(s, 'exam_buttons_border_radius', 'buttons_phone_border_radius', 8), 8)) + 'px';
        b.style.minWidth = px(s.exam_buttons_width, 0) ? Math.min(220, px(s.exam_buttons_width, 0) * 0.7) + 'px' : '';
        b.style.color = b.classList.contains('ghost') ? '' : hex(s.exam_buttons_text_color, '');
        b.style.fontWeight = phone && WEIGHT.test(s.buttons_phone_font_weight) ? s.buttons_phone_font_weight : '';
      });
    }
    update();
    return { update: update, device: function (d) { dev = d === 'phone' ? 'phone' : 'desktop'; update(); } };
  }

  window.yePreview = { mount: mount };
})();
