/* Yalla Exams: draws settings from the settings registry (window.yeFields).
 *
 *   yeFields.row(key, field, value)           → the markup of one setting (escaped inside)
 *   yeFields.bind(root, ctx)                  → keeps ctx.values in step with the inputs
 *   yeFields.visible(key, field, values)      → is the setting shown (show_if, plus the hints below)
 *   yeFields.search(fields, tabs, words)      → settings that match, for the settings search
 *
 * ctx: { values: {key: value}, fields: {key: field}, onChange(key, value), readOnly } */
(function () {
  'use strict';
  var K = window.yeKit;
  if (!K) return;
  var __ = K.__, esc = K.esc, icon = K.icon, has = K.has;

  /* Value lists for selects the registry leaves open (the inventory's lists). */
  var weights = [['300', __('Light', 'yalla-exams')], ['400', __('Regular', 'yalla-exams')], ['500', __('Medium', 'yalla-exams')], ['600', __('Semi-bold', 'yalla-exams')], ['700', __('Bold', 'yalla-exams')], ['800', __('Extra bold', 'yalla-exams')]];
  var borders = [['solid', __('Solid', 'yalla-exams')], ['dashed', __('Dashed', 'yalla-exams')], ['dotted', __('Dotted', 'yalla-exams')], ['double', __('Double', 'yalla-exams')], ['groove', __('Groove', 'yalla-exams')], ['ridge', __('Ridge', 'yalla-exams')]];
  var numbering = [['none', __('None', 'yalla-exams')], ['1.', '1.'], ['1)', '1)'], ['A.', 'A.'], ['A)', 'A)'], ['a.', 'a.'], ['a)', 'a)']];
  var KNOWN = {
    exam_progress_bar_style: [['default', __('Default', 'yalla-exams')], ['first', __('Style 1', 'yalla-exams')], ['second', __('Style 2', 'yalla-exams')], ['third', __('Style 3', 'yalla-exams')], ['fourth', __('Style 4', 'yalla-exams')]],
    exam_progress_live_bar_style: [['default', __('Default', 'yalla-exams')], ['second', __('Style 2', 'yalla-exams')], ['third', __('Style 3', 'yalla-exams')], ['fourth', __('Style 4', 'yalla-exams')]],
    question_animation: [['none', __('None', 'yalla-exams')], ['fade', __('Fade', 'yalla-exams')], ['shake', __('Shake', 'yalla-exams')], ['lswing', __('Swing from the left', 'yalla-exams')], ['rswing', __('Swing from the right', 'yalla-exams')]],
    gradient_direction: [['vertical', __('Vertical', 'yalla-exams')], ['horizontal', __('Horizontal', 'yalla-exams')], ['diagonal_left_to_right', __('Diagonal, left to right', 'yalla-exams')], ['diagonal_right_to_left', __('Diagonal, right to left', 'yalla-exams')]],
    border_style: borders, exam_answers_border_style: borders,
    exam_buttons_position: [['flex-start', __('Start', 'yalla-exams')], ['center', __('Centre', 'yalla-exams')], ['flex-end', __('End', 'yalla-exams')], ['space-between', __('Spread out', 'yalla-exams')], ['space-around', __('Even space around', 'yalla-exams')], ['space-evenly', __('Even space between', 'yalla-exams')]],
    answer_img_caption_style: [['outside', __('Outside the image', 'yalla-exams')], ['inside', __('On the image', 'yalla-exams')]],
    answer_img_caption_position: [['top', __('Top', 'yalla-exams')], ['bottom', __('Bottom', 'yalla-exams')]],
    loader: [['default', __('Default', 'yalla-exams')], ['circle', __('Circle', 'yalla-exams')], ['dual_ring', __('Dual ring', 'yalla-exams')], ['facebook', __('Bars', 'yalla-exams')], ['hourglass', __('Hourglass', 'yalla-exams')], ['ripple', __('Ripple', 'yalla-exams')], ['text', __('Text', 'yalla-exams')], ['custom_gif', __('Your own animation', 'yalla-exams')]],
    exam_answers_object_fit: [['cover', __('Fill the box', 'yalla-exams')], ['contain', __('Fit inside', 'yalla-exams')], ['fill', __('Stretch', 'yalla-exams')], ['scale-down', __('Shrink only', 'yalla-exams')], ['none', __('Original size', 'yalla-exams')]],
    exam_show_questions_numbering: numbering, exam_show_answers_numbering: numbering,
    question_phone_font_weight: weights, answers_phone_font_weight: weights, buttons_phone_font_weight: weights, admin_note_font_weight: weights, note_text_phone_font_weight: weights,
    question_explanation_font_weight: weights, right_answers_font_weight: weights, wrong_answers_font_weight: weights
  };

  /* Which setting turns another on (shown only then), when the registry says nothing. */
  var PARENTS = {
    box_shadow_on: ['exam_box_shadow_color', 'box_shadow_x_offset', 'box_shadow_y_offset', 'box_shadow_z_offset'],
    background_gradient_on: ['exam_background_gradient_color_1', 'exam_background_gradient_color_2', 'gradient_direction'],
    border_on: ['border_width', 'border_style', 'border_color'],
    title_text_shadow_on: ['title_text_shadow_color', 'title_text_shadow_x_offset', 'title_text_shadow_y_offset', 'title_text_shadow_z_offset'],
    exam_answers_border: ['exam_answers_border_width', 'exam_answers_border_style', 'exam_answers_border_color'],
    exam_answers_box_shadow: ['exam_answers_box_shadow_color', 'answer_box_shadow_x_offset', 'answer_box_shadow_y_offset', 'answer_box_shadow_z_offset'],
    exam_show_answers_caption: ['answer_img_caption_style', 'answer_img_caption_position'],
    timer_red_warning: ['timer_warning_text_color'],
    question_bank_on: ['exam_question_bank_type', 'exam_questions_count', 'exam_questions_bank_cat_count'],
    manual_grading_on: ['manual_grading_send_to_author', 'exam_manual_grading_additional_emails', 'exam_manual_grading_pending_message'],
    exam_show_schedule_timer: ['exam_show_timer_type'],
    question_text_to_speech: ['question_text_to_speech_voice'],
    custom_texts_for_buttons_on: ['custom_texts_start_button', 'custom_texts_next_button', 'custom_texts_prev_button', 'custom_texts_clear_button', 'custom_texts_finish_button', 'custom_texts_see_results_button', 'custom_texts_restart_button', 'custom_texts_send_feedback_button', 'custom_texts_load_more_button', 'custom_texts_exit_button', 'custom_texts_check_button', 'custom_texts_login_button'],
    arrows_on: ['arrow_type'],
    background_music_on: ['background_music'],
    questions_reporting_on: ['questions_reporting_mail_on', 'question_reporting_mail_to_admin_on'],
    allow_exporting_exams: ['users_to_export_search'],
    flashcard_introduction: ['exam_flashcard_introduction'],
    selective_count_on: ['exam_selective_count_type', 'exam_selective_count_general_question_count', 'exam_selective_count_cat_count'],
    save_and_resume_on: ['custom_texts_save_button', 'custom_texts_resume_button'],
    url_parameters_on: ['exam_url_parameters'],
    exam_redirect_after_submit: ['exam_submit_redirect_url', 'exam_submit_redirect_delay', 'message_before_redirect_timer'],
    exit_button_on: ['exam_exit_redirect_url'],
    social_buttons_on: ['exam_social_buttons_heading', 'linkedin_share_button_on', 'facebook_share_button_on', 'twitter_share_button_on', 'vkontakte_share_button_on'],
    social_links_on: ['exam_social_links_heading', 'exam_social_links'],
    top_keywords_on: ['exam_assign_keywords'],
    coupon_on: ['coupons_array'],
    show_interval_messages_for_equal_keywords: ['equal_keywords_text'],
    restriction_pass_users_on: ['users_search', 'exam_restriction_pass_users_message'],
    results_toggle_on: ['default_hide_results_toggle_on'],
    rate_comments_on: ['review_comment_field', 'make_review_required', 'review_placeholder_text'],
    mailchimp_on: ['exam_mailchimp_list', 'exam_double_optin', 'tags_interval_on'],
    paypal_on: ['exam_paypal_amount', 'exam_paypal_currency', 'exam_paypal_message'],
    active_camp_on: ['exam_active_camp_list', 'exam_active_camp_automation'],
    slack_on: ['exam_slack_conversation'],
    google_sheets_on: ['exam_spreadsheet_id', 'exam_google_sheet_custom_fields'],
    mad_mimi_on: ['exam_mad_mimi_list'],
    convertkit_on: ['convertkit_form_id'],
    getresponse_on: ['getresponse_list'],
    monitor_on: ['exam_monitor_list'],
    stripe_on: ['exam_stripe_amount', 'exam_stripe_currency', 'exam_stripe_message'],
    razorpay_on: ['exam_razorpay_amount', 'exam_razorpay_currency', 'exam_razorpay_message'],
    woocommerce_on: ['exam_woocommerce_method', 'exam_woocommerce_title', 'exam_woocommerce_price', 'exam_woocommerce_category', 'exam_woocommerce_product', 'exam_woocommerce_list', 'exam_woocommerce_message', 'exam_woocommerce_processing_message', 'exam_woocommerce_redirect'],
    aweber_on: ['exam_aweber_list_id', 'aweber_account_id'],
    klaviyo_on: ['exam_klaviyo_list'], mailer_lite_on: ['mailer_lite_group_id'], mailpoet_on: ['exam_mailpoet_list'], brevo_on: ['brevo_list_id'],
    gamipress_points_awards_deduct_on: ['gamipress_point_type', 'gamipress_pass_score'],
    points_per_answer_on: ['exam_points_for_each_correct_answer', 'exam_points_for_each_incorrect_answer', 'gamipress_point_type_each_answer'],
    mycred_points_awards_deduct_on: ['mycred_point_type', 'mycred_pass_score'],
    mycred_points_per_answer: ['mycred_points_for_each_correct_answer', 'mycred_points_for_each_incorrect_answer', 'mycred_point_type_each_answer'],
    flashcard_full_screen: [], email_student: ['email_only_passed']
  };
  var HINT = {};
  Object.keys(PARENTS).forEach(function (p) { PARENTS[p].forEach(function (c) { HINT[c] = {}; HINT[c][p] = true; }); });
  HINT.loader_custom_gif = { loader: 'custom_gif' }; HINT.loader_custom_gif_width = { loader: 'custom_gif' }; HINT.loader_text_value = { loader: 'text' };
  HINT.exam_question_count_per_page_custom_order = { exam_question_count_per_page_type: 'custom' };
  HINT.exam_questions_bank_cat_count = { question_bank_on: true, exam_question_bank_type: 'by_category' };
  HINT.exam_selective_count_cat_count = { selective_count_on: true, exam_selective_count_type: 'per_category' };
  HINT.exam_selective_count_general_question_count = { selective_count_on: true, exam_selective_count_type: 'general' };
  HINT.equal_keywords_text = { show_interval_messages_for_equal_keywords: true };

  function when(f, key) {
    var s = f && f.show_if && typeof f.show_if === 'object' && !Array.isArray(f.show_if) ? f.show_if : {};
    var h = HINT[key] || {}, out = {};
    Object.keys(h).forEach(function (k) { out[k] = h[k]; });
    Object.keys(s).forEach(function (k) { out[k] = s[k]; });
    return out;
  }
  function matches(cur, want) {
    if (Array.isArray(want)) return want.map(String).indexOf(String(cur)) !== -1;
    if (typeof want === 'boolean') return !!cur === want && !(cur === '0' || cur === 'false') === want;
    return String(cur == null ? '' : cur) === String(want);
  }
  function visible(key, f, values) {
    var w = when(f, key);
    for (var k in w) if (has(w, k) && has(values, k) && !matches(values[k], w[k])) return false;
    return true;
  }

  /* ------------------------------------------------------------ options */

  function list(o) {
    if (!o) return [];
    if (Array.isArray(o)) return o.map(function (x) { return Array.isArray(x) ? [String(x[0]), String(x[1])] : [String(x), String(x)]; });
    return Object.keys(o).map(function (k) { return [k, String(o[k])]; });
  }
  var voices = [];
  if (window.speechSynthesis) {
    var lv = function () { voices = (window.speechSynthesis.getVoices() || []).map(function (v) { return [v.voiceURI || v.name, v.name + ' (' + v.lang + ')']; }); };
    lv(); if ('onvoiceschanged' in window.speechSynthesis) window.speechSynthesis.onvoiceschanged = lv;
  }
  function options(key, f) {
    var B = K.B(), o = list(f.options);
    if (f.type === 'category') return [['0', __('None', 'yalla-exams')]].concat((B.examCats || []).map(function (c) { return [String(c.id), c.name]; }));
    if (f.type === 'qcat') return [['0', __('Uncategorised', 'yalla-exams')]].concat((B.cats || []).map(function (c) { return [String(c.id), c.path]; }));
    if (o.length) return o;
    if (KNOWN[key]) return KNOWN[key];
    if (key === 'create_author') return [['', __('Keep the current author', 'yalla-exams')]].concat((B.authors || []).map(function (a) { return [String(a.id), a.name]; }));
    if (key === 'schedule_timezone') return [['', __('Site time zone', 'yalla-exams')]].concat((B.zones || []).map(function (z) { return [z, z.replace(/_/g, ' ')]; }));
    if (key === 'question_text_to_speech_voice') return [['', __('The browser’s default voice', 'yalla-exams')]].concat(voices);
    if (key === 'cert_template') return [['', K.sprintf(__('Site default (%s)', 'yalla-exams'), B.certDef || '')]].concat(Object.keys(B.certs || {}).map(function (k) { return [k, B.certs[k]]; }));
    return [];
  }

  /* ------------------------------------------------------------- markup */

  var UNITS = { min: __('min', 'yalla-exams'), s: __('sec', 'yalla-exams'), h: __('hours', 'yalla-exams'), months: __('months', 'yalla-exams'), px: 'px', '%': '%' };
  var WIDE = { textarea: 1, html: 1, code: 1, list: 1, json: 1, table: 1, order: 1, users: 1, note: 1, checks: 1, roles: 1, tags: 1 };
  var RTE_TOOLS = [['bold', 'bold'], ['italic', 'italic'], ['underline', 'underline'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered'], ['createLink', 'link']];

  function isPhone(key) { return /(^|_)phone(_|$)|_mobile/.test(key) && !/^ask_phone$/.test(key); }

  function control(key, f, v) {
    var t = f.type, a = ' data-in aria-label="' + esc(f.label) + '"', id = 'yf-' + esc(key);
    switch (t) {
      case 'toggle':
        return '<input class="yb-tg" type="checkbox" role="switch" id="' + id + '"' + a + (v && v !== '0' && v !== 'false' ? ' checked' : '') + '>';
      case 'number':
        return '<div class="ye-unit"><input class="yb-in ye-num" type="number" id="' + id + '" step="' + esc(f.step != null ? f.step : 'any') + '"' + (f.min != null ? ' min="' + esc(f.min) + '"' : '') + (f.max != null ? ' max="' + esc(f.max) + '"' : '') + ' value="' + esc(v == null ? '' : v) + '"' + a + '>' + (f.unit ? '<span>' + esc(UNITS[f.unit] || f.unit) + '</span>' : '') + '</div>';
      case 'textarea': case 'code':
        return '<textarea class="yb-in' + (t === 'code' ? ' mono' : '') + '" rows="' + (t === 'code' ? 7 : 3) + '" id="' + id + '"' + a + (t === 'code' ? ' dir="ltr" spellcheck="false"' : '') + '>' + esc(v) + '</textarea>';
      case 'html':
        return '<div class="ye-rte"><div class="ye-rte-bar">' + RTE_TOOLS.map(function (b) { return '<button type="button" data-rte="' + b[0] + '" aria-label="' + esc(b[0]) + '" tabindex="-1">' + icon(b[1], 16) + '</button>'; }).join('') + '</div><div class="ye-rte-area" contenteditable="true" role="textbox" aria-multiline="true" id="' + id + '"' + a + ' data-html></div></div>';
      case 'color':
        var c = /^#[0-9a-f]{3,8}$/i.test(v || '') ? v : '';
        return '<div class="ye-color"><input type="color" data-cpick value="' + esc(c.length === 7 ? c : (c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : '#000000')) + '" aria-label="' + esc(f.label) + '"><input class="yb-in mono ye-hex" id="' + id + '" value="' + esc(c) + '" placeholder="' + esc(__('Default', 'yalla-exams')) + '" maxlength="9" dir="ltr" spellcheck="false"' + a + '>' + (c ? '<button type="button" class="yb-ib sm" data-cclear aria-label="' + esc(__('Use the default', 'yalla-exams')) + '">' + icon('rotate-ccw', 15) + '</button>' : '') + '</div>';
      case 'select': case 'category': case 'qcat':
        var o = options(key, f);
        if (!o.length) return '<input class="yb-in" id="' + id + '" value="' + esc(v) + '"' + a + '>';
        if (key === 'question_text_to_speech_voice') {
          // The listed languages, or any language code the owner types (for example ur-PK).
          var known = o.some(function (x) { return x[0] === String(v == null ? '' : v); });
          return '<div class="ye-inline"><select class="yb-in ye-sel" id="' + id + '"' + a + '>' + o.concat([['__other', __('Another language…', 'yalla-exams')]]).map(function (x) { return '<option value="' + esc(x[0]) + '"' + ((known ? String(v == null ? '' : v) : '__other') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>' +
            '<input class="yb-in mono ye-num" data-voicex dir="ltr" maxlength="5" spellcheck="false" placeholder="' + esc(__('e.g. ur-PK', 'yalla-exams')) + '" aria-label="' + esc(__('Language code', 'yalla-exams')) + '" value="' + esc(known ? '' : v) + '"' + (known ? ' hidden' : '') + '></div>';
        }
        if (v != null && v !== '' && !o.some(function (x) { return x[0] === String(v); })) o = o.concat([[String(v), String(v)]]);
        return '<select class="yb-in ye-sel" id="' + id + '"' + a + '>' + o.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(v) === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
      case 'seg':
        var so = options(key, f), len = so.reduce(function (n, x) { return n + x[1].length; }, 0);
        if (so.length > 4 || len > 34) return '<select class="yb-in ye-sel" id="' + id + '"' + a + '>' + so.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(v) === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
        return '<div class="yb-seg ye-seg sm" role="radiogroup" aria-label="' + esc(f.label) + '">' + so.map(function (x) { var on = String(v) === x[0]; return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-segv="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
      case 'checks': case 'roles':
        var co = t === 'roles' ? Object.keys(K.B().roles || {}).map(function (k) { return [k, K.B().roles[k]]; }) : options(key, f), cur = (Array.isArray(v) ? v : []).map(String);
        return '<div class="ye-chips" role="group" aria-label="' + esc(f.label) + '">' + co.map(function (x) { return '<label class="ye-chip"><input type="checkbox" data-chk value="' + esc(x[0]) + '"' + (cur.indexOf(x[0]) !== -1 ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div>';
      case 'order':
        var all = options(key, f).map(function (x) { return x[0]; }), names = {}, saved = (Array.isArray(v) ? v : []).map(String).filter(function (x) { return all.indexOf(x) !== -1; });
        options(key, f).forEach(function (x) { names[x[0]] = x[1]; });
        all.forEach(function (x) { if (saved.indexOf(x) === -1) saved.push(x); });
        return '<ol class="ye-order" data-order>' + saved.map(function (x, i) { return '<li class="ye-ord" draggable="true" data-i="' + i + '" data-v="' + esc(x) + '"><span class="ye-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span><span>' + esc(names[x]) + '</span><button type="button" class="yb-ib sm" data-omv="-1" aria-label="' + esc(__('Move up', 'yalla-exams')) + '">' + icon('arrow-up', 15) + '</button><button type="button" class="yb-ib sm" data-omv="1" aria-label="' + esc(__('Move down', 'yalla-exams')) + '">' + icon('arrow-down', 15) + '</button></li>'; }).join('') + '</ol>';
      case 'users':
        return '<div class="ye-users" data-users><div class="ye-chips" data-uchips>' + (Array.isArray(v) && v.length ? '<span class="yb-mut sm">' + esc(__('Loading…', 'yalla-exams')) + '</span>' : '') + '</div><div class="ye-usearch"><span>' + icon('search', 16) + '</span><input class="yb-in" type="search" data-usearch placeholder="' + esc(__('Find people by name or email', 'yalla-exams')) + '" aria-label="' + esc(__('Find people', 'yalla-exams')) + '" autocomplete="off"><div class="ye-ures" data-ures hidden></div></div></div>';
      case 'tags':
        return '<input class="yb-in" id="' + id + '" value="' + esc(Array.isArray(v) ? v.join(', ') : v) + '" placeholder="' + esc(__('Separate with commas', 'yalla-exams')) + '"' + a + ' data-csv>';
      case 'list':
        if (f.fields && typeof f.fields === 'object' && Object.keys(f.fields).length) return listRows(key, f, Array.isArray(v) ? v : []);
        return '<textarea class="yb-in mono" rows="4" id="' + id + '" data-lines placeholder="' + esc(__('One per line', 'yalla-exams')) + '"' + a + ' dir="auto">' + esc((Array.isArray(v) ? v : []).map(function (x) { return typeof x === 'object' ? JSON.stringify(x) : String(x); }).join('\n')) + '</textarea>';
      case 'json':
        return '<textarea class="yb-in mono" rows="5" id="' + id + '" data-json dir="ltr" spellcheck="false"' + a + '>' + esc(v && (Array.isArray(v) ? v.length : Object.keys(v).length) ? JSON.stringify(v, null, 2) : '') + '</textarea><span class="yb-mut sm">' + esc(__('Written as JSON.', 'yalla-exams')) + '</span>';
      case 'table':
        var cols = f.cols || [''], rows = Array.isArray(v) ? v : [];
        if (f.fixed && Array.isArray(f.rows)) rows = f.rows.map(function (r) { var k = Array.isArray(r) ? r[0] : r, have = (Array.isArray(v) ? v : []).filter(function (x) { return Array.isArray(x) && x[0] === k; })[0]; return have || [k]; });
        return '<div class="ye-tblw"><table class="ye-tbl" data-table><thead><tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r, ri) { return '<tr>' + cols.map(function (c, ci) { return f.fixed && ci === 0 ? '<td><b>' + esc(r[0]) + '</b></td>' : '<td><input class="yb-in" data-cell="' + ri + ',' + ci + '" value="' + esc(r[ci] == null ? '' : r[ci]) + '" aria-label="' + esc(c) + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      case 'image': case 'media': case 'audio':
        return '<div class="ye-media" data-media></div>';
      case 'note':
        return '';
      case 'date':
        return '<input class="yb-in ye-short" type="date" id="' + id + '" value="' + esc(String(v || '').slice(0, 10)) + '"' + a + '>';
      case 'datetime':
        return '<input class="yb-in ye-short" type="datetime-local" id="' + id + '" value="' + esc(v ? String(v).replace(' ', 'T').slice(0, 16) : '') + '"' + a + '>';
      case 'url': case 'email': case 'emails': case 'password': case 'secret':
        return '<input class="yb-in" type="' + (t === 'url' ? 'url' : (t === 'email' ? 'email' : 'text')) + '" id="' + id + '" value="' + esc(v) + '" dir="ltr" spellcheck="false" autocomplete="off"' + (t === 'emails' ? ' placeholder="' + esc(__('Separate with commas', 'yalla-exams')) + '"' : (t === 'url' ? ' placeholder="https://"' : '')) + a + '>';
      default:
        return '<input class="yb-in" id="' + id + '" value="' + esc(v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : v)) + '"' + a + '>';
    }
  }

  // A list with named columns: one row per entry.
  function listRows(key, f, rows) {
    var cols = Object.keys(f.fields);
    return '<div class="ye-lrows" data-lrows>' + (rows.length ? rows.map(function (r, i) {
      return '<div class="ye-lrow" data-i="' + i + '">' + cols.map(function (c) {
        var ct = f.fields[c], val = r && typeof r === 'object' ? r[c] : '';
        if (ct === 'toggle') return '<label class="ye-chip"><input type="checkbox" data-lc="' + esc(c) + '"' + (val ? ' checked' : '') + '><span>' + esc(colName(c)) + '</span></label>';
        return '<input class="yb-in' + (ct === 'number' ? ' ye-xs' : '') + '" ' + (ct === 'number' ? 'type="number" ' : '') + 'data-lc="' + esc(c) + '" value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(colName(c)) + '" aria-label="' + esc(colName(c)) + '">';
      }).join('') + '<button type="button" class="yb-ib sm" data-lrm="' + i + '" aria-label="' + esc(__('Remove', 'yalla-exams')) + '">' + icon('trash-2', 15) + '</button></div>';
    }).join('') : '<p class="yb-mut sm ye-ivnone">' + esc(__('Nothing added yet.', 'yalla-exams')) + '</p>') + '</div><button type="button" class="yb-btn sm" data-ladd>' + icon('plus', 15) + esc(__('Add', 'yalla-exams')) + '</button>';
  }
  function colName(c) { var m = { min: __('From', 'yalla-exams'), max: __('To', 'yalla-exams'), message: __('Message', 'yalla-exams'), keyword: __('Keyword', 'yalla-exams'), code: __('Code', 'yalla-exams'), uses: __('Uses', 'yalla-exams'), label: __('Label', 'yalla-exams'), type: __('Type', 'yalla-exams'), required: __('Required', 'yalla-exams'), options: __('Options', 'yalla-exams'), id: __('Key', 'yalla-exams') }; return m[c] || c.replace(/_/g, ' '); }

  /** One setting. */
  function row(key, f, v, extra) {
    if (f.type === 'note') return '<div class="ye-fr wide ye-note" data-field="' + esc(key) + '" data-fk="' + esc(key) + '">' + '<div class="yb-note">' + icon('info', 16) + '<span>' + esc(f.help || f.label) + '</span></div></div>';
    if ((f.type === 'checks' || f.type === 'order') && !options(key, f).length) return '';
    var wide = WIDE[f.type] || (f.type === 'list' && f.fields) ? ' wide' : '';
    return '<div class="ye-fr' + wide + '" data-field="' + esc(key) + '" data-fk="' + esc(key) + '" data-type="' + esc(f.type) + '">' +
      '<div class="ye-fl"><label for="yf-' + esc(key) + '"><b>' + esc(f.label) + '</b>' + (isPhone(key) ? '<i class="ye-dev" title="' + esc(__('Phones', 'yalla-exams')) + '">' + icon('smartphone', 13) + '</i>' : '') + '</label>' + (f.help ? '<span>' + esc(f.help) + '</span>' : '') + (extra || '') + '</div>' +
      '<div class="ye-fc">' + control(key, f, v) + '</div></div>';
  }

  /* ------------------------------------------------------------- reading */

  function hex(v) { v = String(v || '').trim(); return v === '' || /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ? v : null; }

  function read(fr, f) {
    var t = f.type, el = fr.querySelector('[data-in]');
    switch (t) {
      case 'toggle': return !!(el && el.checked);
      case 'number': if (!el || el.value === '') return ''; var n = Number(el.value); return isNaN(n) ? '' : n;
      case 'html': return el ? el.innerHTML : '';
      case 'color': return el ? hex(el.value) : '';
      case 'checks': case 'roles': return Array.prototype.map.call(fr.querySelectorAll('[data-chk]:checked'), function (x) { return x.value; });
      case 'order': return Array.prototype.map.call(fr.querySelectorAll('[data-order] li'), function (x) { return x.getAttribute('data-v'); });
      case 'tags': return el ? el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
      case 'list':
        if (f.fields && Object.keys(f.fields).length) return Array.prototype.map.call(fr.querySelectorAll('.ye-lrow'), function (r) { var o = {}; Object.keys(f.fields).forEach(function (c) { var i = r.querySelector('[data-lc="' + c + '"]'); if (i) o[c] = i.type === 'checkbox' ? i.checked : (f.fields[c] === 'number' ? (i.value === '' ? 0 : Number(i.value)) : i.value); }); return o; });
        var ta = fr.querySelector('[data-lines]'); return ta ? ta.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : [];
      case 'json':
        var j = fr.querySelector('[data-json]'); if (!j || !j.value.trim()) return [];
        try { return JSON.parse(j.value); } catch (e) { return null; }
      case 'table': var out = []; Array.prototype.forEach.call(fr.querySelectorAll('[data-table] tbody tr'), function (tr, ri) { var r = []; Array.prototype.forEach.call(tr.children, function (td, ci) { var i = td.querySelector('input'); r[ci] = i ? i.value : td.textContent; }); out[ri] = r; }); return out;
      case 'datetime': return el ? el.value.replace('T', ' ') : '';
      default:
        if (el && el.value === '__other') { var vx = fr.querySelector('[data-voicex]'); var code = vx ? vx.value.trim() : ''; if (code && !/^[a-z]{2}(-[a-z]{2})?$/i.test(code)) return null; return code; }
        return el ? el.value : '';
    }
  }

  /* --------------------------------------------------------------- media */

  function mediaBox(fr, f, v, ro) {
    var box = fr.querySelector('[data-media]'); if (!box) return;
    var id = +v || 0, B = K.B(), url = (B.mediaUrls || {})[id] || '';
    var aud = f.type === 'audio';
    var what = id > 0 ? (url ? '' : '#' + id) : (aud && id === 0 ? __('Default sound', 'yalla-exams') : __('None', 'yalla-exams'));
    box.innerHTML = (id > 0 && url && f.type === 'image' ? '<img src="' + esc(K.httpUrl(url)) + '" alt="">' : '<span class="ye-media-n">' + icon(f.type === 'image' ? 'image' : (aud || f.type === 'media' ? 'file' : 'file'), 18) + '<span>' + esc(id > 0 && url ? decodeURIComponent(String(url).split('/').pop()) : what) + '</span></span>') +
      (ro ? '' : '<button type="button" class="yb-btn sm" data-mpick>' + esc(id > 0 ? __('Replace', 'yalla-exams') : __('Choose', 'yalla-exams')) + '</button>' + (id > 0 || (aud && id === 0) ? '<button type="button" class="yb-btn ghost sm" data-mset="' + (aud ? '-1' : '0') + '">' + esc(__('Remove', 'yalla-exams')) + '</button>' : '') + (aud && id !== 0 ? '<button type="button" class="yb-btn ghost sm" data-mset="0">' + esc(__('Default sound', 'yalla-exams')) + '</button>' : ''));
  }

  /* --------------------------------------------------------------- users */

  var userNames = {};
  function userChips(fr, ids, ro) {
    var box = fr.querySelector('[data-uchips]'); if (!box) return;
    var need = ids.filter(function (id) { return !userNames[id]; });
    var draw = function () {
      box.innerHTML = ids.length ? ids.map(function (id) { return '<span class="yb-chip">' + esc(userNames[id] || ('#' + id)) + (ro ? '' : '<button type="button" data-urm="' + (+id) + '" aria-label="' + esc(__('Remove', 'yalla-exams')) + '">' + icon('x', 14) + '</button>') + '</span>'; }).join('') : '<span class="yb-mut sm">' + esc(__('No one chosen yet.', 'yalla-exams')) + '</span>';
    };
    if (need.length) K.api('GET', 'users?include=' + need.map(Number).join(',')).then(function (d) { (d || []).forEach(function (u) { userNames[u.id] = u.name; }); draw(); }).catch(draw);
    else draw();
  }

  /* ---------------------------------------------------------------- bind */

  function bind(root, ctx) {
    var F = ctx.fields, V = ctx.values;
    // The key comes from the schema, not from the page: only known settings, and nothing typed into the page reaches the markup.
    function fieldOf(el) { var fr = el.closest('[data-fk]'); if (!fr || !root.contains(fr)) return null; var keys = Object.keys(F), i = keys.indexOf(fr.getAttribute('data-fk')); if (i === -1) return null; var k = keys[i]; return { fr: fr, k: k, f: F[k] }; }
    function set(k, v, fr) { V[k] = v; if (fr) fr.classList.remove('yb-invalid'); if (ctx.onChange) ctx.onChange(k, v); refresh(root, ctx); }
    function commit(x) {
      var v = read(x.fr, x.f);
      if (v === null) { x.fr.classList.add('yb-invalid'); return; }
      set(x.k, v, x.fr);
    }
    root.addEventListener('input', function (e) {
      var x = fieldOf(e.target); if (!x || ctx.custom && ctx.custom[x.k]) return;
      if (e.target.matches('[data-usearch]')) { searchUsers(x, e.target); return; }
      if (e.target.matches('[data-cpick]')) { var h = x.fr.querySelector('.ye-hex'); h.value = e.target.value; commit(x); return; }
      if (x.f.type === 'json') { var j = read(x.fr, x.f); x.fr.classList.toggle('yb-invalid', j === null); if (j !== null) set(x.k, j, x.fr); return; }
      if (x.f.type === 'color') { var hv = read(x.fr, x.f); if (hv === null) return; var p = x.fr.querySelector('[data-cpick]'); if (hv && hv.length === 7) p.value = hv; set(x.k, hv, x.fr); return; }
      commit(x);
    });
    root.addEventListener('change', function (e) {
      var x = fieldOf(e.target); if (!x || ctx.custom && ctx.custom[x.k]) return;
      if (e.target.matches('select') && x.k === 'question_text_to_speech_voice') { var vx = x.fr.querySelector('[data-voicex]'); if (vx) { vx.hidden = e.target.value !== '__other'; if (!vx.hidden) vx.focus(); } }
      if (e.target.matches('select,input[type=checkbox],input[type=date],input[type=datetime-local],input[type=color]')) commit(x);
    });
    root.addEventListener('click', function (e) {
      var x = fieldOf(e.target); if (!x || ctx.readOnly || ctx.custom && ctx.custom[x.k]) return;
      var t = e.target, b;
      if ((b = t.closest('[data-segv]'))) { Array.prototype.forEach.call(x.fr.querySelectorAll('[data-segv]'), function (s) { var on = s === b; s.classList.toggle('on', on); s.setAttribute('aria-checked', on); }); set(x.k, b.getAttribute('data-segv'), x.fr); return; }
      if ((b = t.closest('[data-rte]'))) { e.preventDefault(); var area = x.fr.querySelector('[data-html]'); area.focus(); var c = b.getAttribute('data-rte'); if (c === 'createLink') { var u = window.prompt(__('Link address', 'yalla-exams'), 'https://'); if (u && K.httpUrl(u)) document.execCommand('createLink', false, K.httpUrl(u)); } else document.execCommand(c, false, null); commit(x); return; }
      if (t.closest('[data-cclear]')) { x.fr.querySelector('.ye-hex').value = ''; set(x.k, '', x.fr); x.fr.querySelector('.ye-fc').innerHTML = control(x.k, x.f, ''); return; }
      if ((b = t.closest('[data-omv]'))) { var li = b.closest('li'), d = +b.getAttribute('data-omv'); if (d < 0 && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling); else if (d > 0 && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li); commit(x); return; }
      if (t.closest('[data-ladd]')) { var rows = (Array.isArray(V[x.k]) ? V[x.k] : []).concat([{}]); set(x.k, rows, x.fr); x.fr.querySelector('.ye-fc').innerHTML = control(x.k, x.f, rows); return; }
      if ((b = t.closest('[data-lrm]'))) { var lr = (V[x.k] || []).slice(); lr.splice(+b.getAttribute('data-lrm'), 1); set(x.k, lr, x.fr); x.fr.querySelector('.ye-fc').innerHTML = control(x.k, x.f, lr); return; }
      if (t.closest('[data-mpick]')) { K.media({ title: x.f.label, type: x.f.type === 'image' ? 'image' : (x.f.type === 'audio' ? 'audio' : '') }, function (m) { var B = K.B(); B.mediaUrls = B.mediaUrls || {}; B.mediaUrls[m.id] = x.f.type === 'image' ? m.url : m.full; set(x.k, m.id, x.fr); mediaBox(x.fr, x.f, m.id); }); return; }
      if ((b = t.closest('[data-mset]'))) { var mv = +b.getAttribute('data-mset'); set(x.k, mv, x.fr); mediaBox(x.fr, x.f, mv); return; }
      if ((b = t.closest('[data-urm]'))) { var ids = (V[x.k] || []).filter(function (i) { return +i !== +b.getAttribute('data-urm'); }); set(x.k, ids, x.fr); userChips(x.fr, ids); return; }
      if ((b = t.closest('[data-uadd]'))) { var id = +b.getAttribute('data-uadd'), cur = (V[x.k] || []).map(Number); userNames[id] = b.getAttribute('data-name'); if (cur.indexOf(id) === -1) cur.push(id); set(x.k, cur, x.fr); userChips(x.fr, cur); var r = x.fr.querySelector('[data-ures]'); r.hidden = true; x.fr.querySelector('[data-usearch]').value = ''; return; }
    });
    var ut;
    function searchUsers(x, inp) {
      clearTimeout(ut);
      var res = x.fr.querySelector('[data-ures]'), s = inp.value.trim();
      if (s.length < 2) { res.hidden = true; return; }
      ut = setTimeout(function () {
        K.api('GET', 'users?s=' + encodeURIComponent(s)).then(function (d) {
          res.hidden = false;
          res.innerHTML = (d || []).length ? d.map(function (u) { return '<button type="button" data-uadd="' + (+u.id) + '" data-name="' + esc(u.name) + '"><b>' + esc(u.name) + '</b>' + (u.email ? '<small>' + esc(u.email) + '</small>' : '') + '</button>'; }).join('') : '<p class="yb-mut sm">' + esc(__('No one matches.', 'yalla-exams')) + '</p>';
        }).catch(function (er) { res.hidden = false; res.innerHTML = '<p class="yb-mut sm">' + esc((er && er.message) || __('People couldn’t be searched.', 'yalla-exams')) + '</p>'; });
      }, 250);
    }
    hydrate(root, ctx);
  }

  // Fills what markup alone can't: rich text, media boxes, user names, sortable lists, read-only state.
  function hydrate(root, ctx) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-fk]'), function (fr) {
      var k = fr.getAttribute('data-fk'), f = ctx.fields[k]; if (!f || fr.hasAttribute('data-hy')) return;
      fr.setAttribute('data-hy', '1');
      if (ctx.custom && ctx.custom[k]) return;
      if (f.type === 'html') { var a = fr.querySelector('[data-html]'); if (a) a.innerHTML = String(ctx.values[k] || ''); } // dom-sink-ok: the exam's own saved text, cleaned by wp_kses_post on the server
      if (f.type === 'image' || f.type === 'media' || f.type === 'audio') mediaBox(fr, f, ctx.values[k], ctx.readOnly);
      if (f.type === 'users') userChips(fr, (ctx.values[k] || []).map(Number), ctx.readOnly);
      if (f.type === 'order') { var ol = fr.querySelector('[data-order]'); if (ol) K.sortable(ol, 'li', function (from, to) { var lis = Array.prototype.slice.call(ol.children), el = lis[from]; ol.removeChild(el); ol.insertBefore(el, ol.children[to] || null); Array.prototype.forEach.call(ol.children, function (li, i) { li.setAttribute('data-i', i); }); ctx.values[k] = read(fr, f); if (ctx.onChange) ctx.onChange(k, ctx.values[k]); }); }
      if (ctx.readOnly) Array.prototype.forEach.call(fr.querySelectorAll('input,select,textarea,button'), function (x) { x.disabled = true; });
      if (ctx.readOnly) Array.prototype.forEach.call(fr.querySelectorAll('[contenteditable]'), function (x) { x.setAttribute('contenteditable', 'false'); });
    });
    refresh(root, ctx);
  }

  function refresh(root, ctx) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-fk]'), function (fr) {
      var k = fr.getAttribute('data-fk'), f = ctx.fields[k];
      if (f) fr.hidden = !visible(k, f, ctx.values);
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-grp]'), function (g) {
      g.hidden = !g.querySelector('[data-fk]:not([hidden]),[data-always]');
    });
  }

  /* -------------------------------------------------------------- search */

  function norm(s) { return String(s || '').toLowerCase().replace(/[_\-]+/g, ' '); }
  function search(fields, tabs, words) {
    var q = norm(words).trim(); if (q.length < 2) return [];
    var parts = q.split(/\s+/), out = [];
    Object.keys(fields).forEach(function (k) {
      var f = fields[k], hay = norm([f.label, f.help, f.group, k, (tabs[f.tab] || [])[0]].map(function (x) { return x || ''; }).join(' '));
      if (parts.every(function (p) { return hay.indexOf(p) !== -1; })) out.push({ key: k, f: f, score: norm(f.label).indexOf(parts[0]) === 0 ? 0 : (norm(f.label).indexOf(parts[0]) !== -1 ? 1 : 2) });
    });
    return out.sort(function (a, b) { return a.score - b.score; }).slice(0, 40);
  }

  window.yeFields = { row: row, control: control, bind: bind, hydrate: hydrate, refresh: refresh, visible: visible, options: options, read: read, search: search, isPhone: isPhone, KNOWN: KNOWN };
})();
