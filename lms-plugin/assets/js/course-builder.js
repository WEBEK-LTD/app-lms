/* Yalla LMS Course Builder: Basic, Curriculum and Additional steps.
 * State lives in S.c (the course payload from the server). Every change marks
 * the course dirty; curriculum structure saves itself a moment after a change. */
(function () {
  'use strict';
  var host = document.getElementById('yl-builder');
  // The server's data for the builder (templates/admin/course.php, wp_add_inline_script).
  var B = window.yallaLmsBuilder;
  if (!host || !B || typeof B !== 'object') return;
  // Leave the builder only for a page of this site.
  function backUrl() {
    try { var u = new URL(String(B.back || ''), window.location.href); return u.origin === window.location.origin && /^https?:$/.test(u.protocol) ? u.href : window.location.pathname; } catch (e) { return window.location.pathname; }
  }
  var __ = (window.wp && wp.i18n) ? wp.i18n.__ : function (s) { return s; };
  var sprintf = (window.wp && wp.i18n) ? wp.i18n.sprintf : function (s) { var a = arguments, i = 1; return s.replace(/%(\d\$)?[sd]/g, function () { return a[i++]; }); };
  var _n = (window.wp && wp.i18n) ? wp.i18n._n : function (one, many, n) { return n === 1 ? one : many; };

  var S = { c: B.course, step: 'basic', tab: 'general', dirty: false, busy: false, curSeq: 0, curTimer: null };

  /* ------------------------------------------------------------- helpers */

  function icon(n, s) { return '<svg class="yl-ic" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">' + (B.icons[n] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || host).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || host).querySelectorAll(sel)); }
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, S.c); }
  function set(path, v) {
    var ks = path.split('.'), o = S.c;
    for (var i = 0; i < ks.length; i++) {
      // Never write through the prototype chain.
      if (ks[i] === '__proto__' || ks[i] === 'constructor' || ks[i] === 'prototype') return;
    }
    for (var n = 0; n < ks.length - 1; n++) {
      var k = ks[n];
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      if (!Object.prototype.hasOwnProperty.call(o, k) || o[k] == null || typeof o[k] !== 'object') o[k] = {};
      o = o[k];
    }
    var last = ks[ks.length - 1];
    if (last === '__proto__' || last === 'constructor' || last === 'prototype') return;
    o[last] = v;
  }

  function dirty() { S.dirty = true; var d = $('[data-dirty]'); if (d) d.textContent = __('Unsaved changes', 'yalla-lms'); }

  function api(method, path, body) {
    return fetch(B.rest + path, {
      method: method, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': B.nonce },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) { d.status = r.status; throw d; } return d; }); });
  }

  var toastT;
  function toast(msg, bad) {
    var t = $('.yb-toast') || host.appendChild(Object.assign(document.createElement('div'), { className: 'yb-toast' }));
    t.textContent = msg; t.className = 'yb-toast show' + (bad ? ' bad' : '');
    t.setAttribute('role', bad ? 'alert' : 'status');
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'yb-toast'; }, bad ? 6000 : 2600);
  }
  function fail(e) {
    toast((e && e.message) || __('Something went wrong. Try again.', 'yalla-lms'), true);
    var field = e && e.data && e.data.field;
    if (field) {
      var step = /^(benefits|audience|materials|requirements|duration)/.test(field) ? 'additional' : 'basic';
      if (S.step !== step) go(step);
      var f = host.querySelector('[data-field="' + CSS.escape(String(field)) + '"]');
      if (f) { f.classList.add('yb-invalid'); f.scrollIntoView({ block: 'center', behavior: 'smooth' }); var i = f.querySelector('input,textarea,select,[contenteditable]'); if (i) i.focus(); }
    }
  }

  function media(opts, done) {
    if (!window.wp || !wp.media) { toast(__('The media library could not load.', 'yalla-lms'), true); return; }
    var f = wp.media({ title: opts.title, library: opts.type ? { type: opts.type } : {}, multiple: !!opts.multiple, button: { text: opts.button || __('Use this', 'yalla-lms') } });
    f.on('select', function () { done(f.state().get('selection').toJSON()); });
    f.open();
  }

  function seg(path, options, cur) {
    return '<div class="yb-seg" role="radiogroup">' + options.map(function (o) {
      var on = String(cur) === String(o[0]);
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-seg="' + esc(path) + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function toggle(path, on, label) { return '<input class="yb-tg" type="checkbox" role="switch" data-bind="' + esc(path) + '" data-type="bool"' + (on ? ' checked' : '') + ' aria-label="' + esc(label || '') + '">'; }
  function row(label, desc, control, field) { return '<div class="yb-row"' + (field ? ' data-field="' + field + '"' : '') + '><div><b>' + esc(label) + '</b>' + (desc ? '<span>' + esc(desc) + '</span>' : '') + '</div>' + control + '</div>'; }
  function input(path, val, attrs) { return '<input class="yb-in" data-bind="' + esc(path) + '" value="' + esc(val == null ? '' : val) + '" ' + (attrs || '') + '>'; }
  function money(v) { return v === '' || v == null ? '' : v; }
  function dtLocal(v) { return v ? String(v).replace(' ', 'T').slice(0, 16) : ''; }

  /* --------------------------------------------------------------- frame */

  function render() {
    var c = S.c, st = c.status, canPub = c.can.publish;
    var primary = st === 'publish' || st === 'private' ? __('Update', 'yalla-lms') : (st === 'future' ? __('Update schedule', 'yalla-lms') : (canPub ? __('Publish', 'yalla-lms') : __('Submit for review', 'yalla-lms')));
    host.innerHTML =
      '<header class="yb-top">' +
        '<div class="yb-l"><button type="button" class="yb-ib" data-a="back" aria-label="' + esc(__('Back to courses', 'yalla-lms')) + '">' + icon('arrow-left') + '</button>' +
        '<div class="yb-title"><b>' + esc(__('Course Builder', 'yalla-lms')) + '</b><span data-dirty>' + esc(statusText()) + '</span></div></div>' +
        '<nav class="yb-steps" role="tablist">' + [['basic', __('Basic', 'yalla-lms')], ['curriculum', __('Curriculum', 'yalla-lms')], ['additional', __('Additional', 'yalla-lms')]].map(function (s, i) {
          return '<button type="button" role="tab" aria-selected="' + (S.step === s[0]) + '" class="' + (S.step === s[0] ? 'on' : '') + '" data-step="' + s[0] + '"><span class="n">' + (i + 1) + '</span>' + esc(s[1]) + '</button>';
        }).join('') + '</nav>' +
        '<div class="yb-r">' +
          '<button type="button" class="yb-btn ghost" data-a="preview">' + icon('eye', 17) + esc(__('Preview', 'yalla-lms')) + '</button>' +
          (st !== 'publish' && st !== 'private' && st !== 'future' ? '<button type="button" class="yb-btn" data-a="draft"' + (B.readOnly ? ' disabled' : '') + '>' + esc(__('Save draft', 'yalla-lms')) + '</button>' : '') +
          '<div class="yb-split"><button type="button" class="yb-btn pri" data-a="primary"' + (B.readOnly ? ' disabled' : '') + '>' + esc(primary) + '</button>' +
          '<button type="button" class="yb-btn pri yb-caret" data-a="more" aria-label="' + esc(__('More publishing options', 'yalla-lms')) + '" aria-haspopup="true"' + (B.readOnly ? ' disabled' : '') + '>' + icon('chevron-down', 16) + '</button>' +
          '<div class="yb-pop" data-pop="more" hidden>' +
            (st !== 'publish' && st !== 'private' && st !== 'future' ? '<button type="button" class="yb-m-only" data-a="draft">' + icon('pencil', 16) + esc(__('Save draft', 'yalla-lms')) + '</button>' : '') +
            (st !== 'publish' && canPub ? '<button type="button" data-a="schedule">' + icon('calendar', 16) + esc(__('Schedule…', 'yalla-lms')) + '</button>' : '') +
            (st === 'publish' || st === 'future' || st === 'pending' || st === 'private' ? '<button type="button" data-a="draft">' + icon('pencil', 16) + esc(__('Switch to draft', 'yalla-lms')) + '</button>' : '') +
            (c.can.trash ? '<button type="button" class="danger" data-a="trash">' + icon('trash-2', 16) + esc(__('Move to trash', 'yalla-lms')) + '</button>' : '') +
          '</div></div>' +
        '</div>' +
      '</header>' +
      (B.readOnly ? '<div class="yb-ro">' + icon('lock', 16) + esc(__('Your Yallapp plan has ended, so this course is read-only until you renew it.', 'yalla-lms')) + '</div>' : '') +
      '<div class="yb-body" data-body></div>';
    drawStep();
    host.setAttribute('aria-busy', 'false');
  }

  function statusText() {
    var st = S.c.status;
    var map = { publish: __('Published', 'yalla-lms'), draft: __('Draft', 'yalla-lms'), pending: __('Waiting for review', 'yalla-lms'), future: __('Scheduled', 'yalla-lms'), 'private': __('Private', 'yalla-lms') };
    return (map[st] || st) + (S.c.modified ? ' · ' + sprintf(__('saved %s', 'yalla-lms'), S.c.modified) : '');
  }

  function go(step) {
    S.step = step;
    $$('.yb-steps button').forEach(function (b) { var on = b.getAttribute('data-step') === step; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    drawStep();
    var body = $('[data-body]'); if (body) body.scrollTop = 0;
  }

  function drawStep() {
    var body = $('[data-body]');
    body.innerHTML = S.step === 'basic' ? basic() : (S.step === 'curriculum' ? curriculum() : additional());
    if (S.step === 'basic') { var ed = $('[data-editor]'); if (ed) ed.innerHTML = S.c.content || ''; }
    if (S.step === 'curriculum') dnd();
  }

  /* --------------------------------------------------------------- basic */

  function basic() {
    var c = S.c, s = c.settings;
    return '<div class="yb-grid">' +
      '<div class="yb-main">' +
        '<section class="yb-card">' +
          '<div class="yb-f" data-field="title"><div class="yb-lab"><label for="yb-title">' + esc(__('Title', 'yalla-lms')) + '</label><span class="yb-count" data-count>' + (c.title || '').length + ' / 80</span></div>' +
          '<input id="yb-title" class="yb-in yb-in-title" data-bind="title" maxlength="80" value="' + esc(c.title) + '" placeholder="' + esc(__('e.g. Cell Biology for Grade 10', 'yalla-lms')) + '"></div>' +
          '<div class="yb-url" data-field="slug">' + esc(__('Course URL:', 'yalla-lms')) + ' <span>' + esc(c.base.replace(/^https?:\/\//, '')) + '</span><input class="yb-slug" data-bind="slug" value="' + esc(c.slug) + '" aria-label="' + esc(__('Course URL', 'yalla-lms')) + '" spellcheck="false"></div>' +
          '<div class="yb-f" data-field="content"><div class="yb-lab"><label>' + esc(__('Description', 'yalla-lms')) + '</label></div>' + editor('content', s.editor) + '</div>' +
        '</section>' +
        '<section class="yb-card"><h3>' + esc(__('Course Settings', 'yalla-lms')) + '</h3>' +
          '<div class="yb-set"><nav class="yb-set-nav">' + [['general', 'settings', __('General', 'yalla-lms')], ['drip', 'calendar', __('Content Drip', 'yalla-lms')], ['enrol', 'users', __('Enrollment', 'yalla-lms')]].map(function (t) {
            return '<button type="button" class="' + (S.tab === t[0] ? 'on' : '') + '" data-tab="' + t[0] + '">' + icon(t[1], 17) + esc(t[2]) + '</button>';
          }).join('') + '</nav><div class="yb-set-body">' + settingsTab() + '</div></div>' +
        '</section>' +
        '<section class="yb-card" data-field="price"><h3>' + esc(__('Pricing', 'yalla-lms')) + '</h3>' + pricing() + '</section>' +
      '</div>' +
      '<aside class="yb-side">' + sideCards() + '</aside>' +
    '</div>';
  }

  function editor(path, mode) {
    var modes = [['classic', __('Classic', 'yalla-lms')]];
    // Settings › Advanced › Gutenberg Editor: the block editor is offered when it is on (or already in use for this course).
    if (B.gutenberg !== false || mode === 'gutenberg') modes.push(['gutenberg', __('Block editor', 'yalla-lms')]);
    if (B.elementor) modes.push(['elementor', 'Elementor']);
    if (B.yallaEditor || mode === 'yalla') modes.push(['yalla', __('Yalla Editor', 'yalla-lms')]);
    var tools = [['bold', 'bold'], ['italic', 'italic'], ['underline', 'underline'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered'], ['link', 'link'], ['image', 'image']];
    var bar = '<div class="yb-ed-bar"><div class="yb-ed-tools">' + (mode === 'classic' ? tools.map(function (t) { return '<button type="button" data-cmd="' + t[0] + '" aria-label="' + esc(t[0]) + '">' + icon(t[1], 17) + '</button>'; }).join('') : '') + '</div>' +
      '<div class="yb-seg sm">' + modes.map(function (m) { return '<button type="button" class="' + (mode === m[0] ? 'on' : '') + '" data-seg="settings.editor" data-v="' + m[0] + '">' + esc(m[1]) + '</button>'; }).join('') + '</div></div>';
    if (mode === 'classic') return '<div class="yb-ed">' + bar + '<div class="yb-ed-area" contenteditable="true" data-editor data-bind-html="' + path + '" data-ph="' + esc(__('What will students get from this course? Who teaches it, and how?', 'yalla-lms')) + '" role="textbox" aria-multiline="true"></div></div>';
    var link = mode === 'elementor' ? B.editLink.replace('action=edit', 'action=elementor') + S.c.id : (mode === 'yalla' ? B.editLink.replace('action=edit', 'action=yalla_editor') + S.c.id : B.editLink + S.c.id);
    var what = mode === 'elementor' ? __('The description is designed in Elementor', 'yalla-lms') : (mode === 'yalla' ? __('The description is designed in Yalla Editor', 'yalla-lms') : __('The description is written in the block editor', 'yalla-lms'));
    return '<div class="yb-ed">' + bar + '<div class="yb-ed-ext">' + icon('sparkles', 20) + '<div><b>' + esc(what) + '</b><span>' + esc(__('Save first, then open the editor in a new tab.', 'yalla-lms')) + '</span></div><a class="yb-btn" href="' + esc(link) + '" target="_blank" rel="noopener" data-a="save-before-open">' + esc(__('Open editor', 'yalla-lms')) + '</a></div></div>';
  }

  function settingsTab() {
    var s = S.c.settings;
    if (S.tab === 'general') {
      return '<div class="yb-f"><label class="yb-lab">' + esc(__('Difficulty Level', 'yalla-lms')) + '</label>' + seg('settings.level', [['all', __('All Levels', 'yalla-lms')], ['beginner', __('Beginner', 'yalla-lms')], ['intermediate', __('Intermediate', 'yalla-lms')], ['expert', __('Expert', 'yalla-lms')]], s.level) + '</div>' +
        row(__('Public Course', 'yalla-lms'), __('Anyone can open the lessons without enrolling. Public courses are always free.', 'yalla-lms'), toggle('settings.public', s['public'], __('Public Course', 'yalla-lms'))) +
        row(__('Q&A', 'yalla-lms'), __('Students can ask questions on the course.', 'yalla-lms'), toggle('settings.qa', s.qa, 'Q&A'));
    }
    if (S.tab === 'drip') {
      var opts = [['none', __('No drip', 'yalla-lms'), __('Everything is available right after enrolment.', 'yalla-lms')], ['date', __('By date', 'yalla-lms'), __('Each lesson opens on a date you set in the lesson.', 'yalla-lms')], ['days', __('Days after enrolment', 'yalla-lms'), __('Each lesson opens a number of days after the student enrols.', 'yalla-lms')], ['sequential', __('In order', 'yalla-lms'), __('Students finish each item before the next one opens.', 'yalla-lms')], ['prerequisites', __('After chosen items', 'yalla-lms'), __('Each lesson opens after the items you pick in it.', 'yalla-lms')]];
      return (B.course.drip_enabled ? '' : '<div class="yb-note">' + icon('info', 16) + esc(__('Content drip is switched off in Settings › Content Drip, so these choices have no effect yet.', 'yalla-lms')) + '</div>') +
        '<div class="yb-radios">' + opts.map(function (o) { return '<label class="yb-radio' + (s.drip === o[0] ? ' on' : '') + '"><input type="radio" name="yb-drip" data-bind="settings.drip" value="' + o[0] + '"' + (s.drip === o[0] ? ' checked' : '') + '><span><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></span></label>'; }).join('') + '</div>';
    }
    return '<div class="yb-two">' +
      '<div class="yb-f" data-field="max_students"><label class="yb-lab" for="yb-max">' + esc(__('Maximum students', 'yalla-lms')) + '</label>' + input('settings.max_students', s.max_students || '', 'id="yb-max" type="number" min="0" placeholder="' + esc(__('Unlimited', 'yalla-lms')) + '" data-type="int"') + '</div>' +
      '<div class="yb-f"><label class="yb-lab" for="yb-exp">' + esc(__('Access lasts (days)', 'yalla-lms')) + '</label>' + input('settings.expiry_days', s.expiry_days || '', 'id="yb-exp" type="number" min="0" placeholder="' + esc(__('Lifetime', 'yalla-lms')) + '" data-type="int"') + '</div>' +
      '<div class="yb-f"><label class="yb-lab" for="yb-es">' + esc(__('Enrolment opens', 'yalla-lms')) + '</label>' + input('settings.enrol_start', dtLocal(s.enrol_start), 'id="yb-es" type="datetime-local"') + '</div>' +
      '<div class="yb-f" data-field="enrol_end"><label class="yb-lab" for="yb-ee">' + esc(__('Enrolment closes', 'yalla-lms')) + '</label>' + input('settings.enrol_end', dtLocal(s.enrol_end), 'id="yb-ee" type="datetime-local"') + '</div>' +
      '</div>' + row(__('Pause enrolment', 'yalla-lms'), __('Keep the course visible but stop new enrolments for now.', 'yalla-lms'), toggle('settings.enrol_paused', s.enrol_paused, __('Pause enrolment', 'yalla-lms')));
  }

  function pricing() {
    var s = S.c.settings, cur = S.c.store.currency;
    if (s['public']) return '<div class="yb-note">' + icon('info', 16) + esc(__('This course is public, so it’s free. Turn off “Public Course” to sell it.', 'yalla-lms')) + '</div>';
    var h = '<div class="yb-two"><div class="yb-f"><label class="yb-lab">' + esc(__('Pricing Model', 'yalla-lms')) + '</label>' + seg('settings.price_type', [['free', __('Free', 'yalla-lms')], ['paid', __('Paid', 'yalla-lms')]], s.price_type) + '</div>';
    if (s.price_type === 'paid') {
      h += '<div class="yb-f"><label class="yb-lab">' + esc(__('WooCommerce product', 'yalla-lms')) + '</label><div class="yb-hint" style="min-height:48px">' + icon('info', 15) + (+s.wc_product_id ? '<span>' + esc(sprintf(__('Sold through WooCommerce product #%d.', 'yalla-lms'), +s.wc_product_id)) + ' <a href="' + esc(B.editLink + (+s.wc_product_id)) + '" target="_blank" rel="noopener">' + esc(__('Open product', 'yalla-lms')) + '</a></span>' : '<span>' + esc(S.c.store.woocommerce ? __('A WooCommerce product is made for this course when you save it.', 'yalla-lms') : __('Activate WooCommerce to sell this course.', 'yalla-lms')) + '</span>') + '</div></div></div>' +
        '<div class="yb-two"><div class="yb-f" data-field="price"><label class="yb-lab" for="yb-price">' + esc(__('Regular Price', 'yalla-lms')) + '</label><div class="yb-money"><span>' + esc(cur) + '</span>' + input('settings.price', money(s.price), 'id="yb-price" type="number" min="0" step="0.01" inputmode="decimal" style="padding-inline-start:calc(24px + ' + String(cur).length + 'ch)"') + '</div></div>' +
        '<div class="yb-f" data-field="sale_price"><label class="yb-lab" for="yb-sale">' + esc(__('Sale Price', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-lms')) + '</span></label><div class="yb-money"><span>' + esc(cur) + '</span>' + input('settings.sale_price', money(s.sale_price), 'id="yb-sale" type="number" min="0" step="0.01" inputmode="decimal" style="padding-inline-start:calc(24px + ' + String(cur).length + 'ch)"') + '</div></div></div>';
      if (S.c.store.note) h += '<div class="yb-hint">' + icon('info', 15) + esc(S.c.store.note) + '</div>';
    } else {
      h += '<div></div></div><div class="yb-hint">' + icon('info', 15) + esc(__('Students enrol with one click.', 'yalla-lms')) + '</div>';
    }
    return h;
  }

  function sideCards() {
    var c = S.c, s = c.settings;
    var vis = [['public', __('Public', 'yalla-lms')], ['password', __('Password protected', 'yalla-lms')], ['private', __('Private', 'yalla-lms')]];
    var sched = c.status === 'future' || S.schedOpen;
    return '<section class="yb-card"><h4>' + esc(__('Visibility', 'yalla-lms')) + '</h4><div class="yb-vis">' + vis.map(function (v) {
        return '<label class="yb-rad' + (c.visibility === v[0] ? ' on' : '') + '"><input type="radio" name="yb-vis" data-bind="visibility" value="' + v[0] + '"' + (c.visibility === v[0] ? ' checked' : '') + '><i></i>' + esc(v[1]) + '</label>';
      }).join('') + '</div>' +
      (c.visibility === 'password' ? '<div class="yb-f" data-field="password" style="margin-top:10px">' + input('password', c.password, 'type="text" placeholder="' + esc(__('Password', 'yalla-lms')) + '" aria-label="' + esc(__('Password', 'yalla-lms')) + '"') + '</div>' : '') +
      '<div class="yb-mut sm yb-upd">' + esc(sprintf(__('Last updated %s', 'yalla-lms'), c.modified)) + '</div></section>' +

      '<section class="yb-card" data-field="date"><h4>' + esc(__('Schedule', 'yalla-lms')) + '<input class="yb-tg" type="checkbox" role="switch" data-a="sched-toggle"' + (sched ? ' checked' : '') + ' aria-label="' + esc(__('Schedule', 'yalla-lms')) + '"></h4>' +
      (sched ? '<div class="yb-f">' + input('date', dtLocal(c.date), 'type="datetime-local" aria-label="' + esc(__('Publish on', 'yalla-lms')) + '"') + '</div>' +
        row(__('Show “Coming soon”', 'yalla-lms'), __('List the course before it opens.', 'yalla-lms'), toggle('settings.coming_soon', s.coming_soon)) +
        (s.coming_soon ? row(__('Preview the curriculum', 'yalla-lms'), __('Show the lesson list while it’s coming soon.', 'yalla-lms'), toggle('settings.curriculum_preview', s.curriculum_preview)) : '') +
        '<button type="button" class="yb-btn wide" data-a="schedule"' + (B.readOnly || !c.can.publish ? ' disabled' : '') + '>' + icon('calendar', 16) + esc(c.status === 'future' ? __('Update schedule', 'yalla-lms') : __('Schedule', 'yalla-lms')) + '</button>'
        : '<div class="yb-mut">' + esc(__('Publish later, or list it as “Coming soon” with a curriculum preview.', 'yalla-lms')) + '</div>') + '</section>' +

      '<section class="yb-card"><h4>' + esc(__('Featured Image', 'yalla-lms')) + '</h4>' +
      (c.featured ? '<div class="yb-thumb" style="background-image:url(' + esc(c.featured.url) + ')"><div class="yb-thumb-a"><button type="button" class="yb-btn glass sm" data-a="featured">' + esc(__('Replace', 'yalla-lms')) + '</button><button type="button" class="yb-btn glass sm yb-ibtn" data-a="featured-remove" aria-label="' + esc(__('Remove image', 'yalla-lms')) + '">' + icon('trash-2', 16) + '</button></div></div>'
        : '<button type="button" class="yb-drop" data-a="featured">' + icon('image', 22) + '<b>' + esc(__('Add a featured image', 'yalla-lms')) + '</b><span>' + esc(__('JPG, PNG or WebP · 1280 × 720 or larger', 'yalla-lms')) + '</span></button>') + '</section>' +

      '<section class="yb-card"><h4>' + esc(__('Intro Video', 'yalla-lms')) + '</h4>' +
      '<button type="button" class="yb-pick" data-a="intro">' + icon('video', 17) + '<span>' + esc(c.intro_label || __('Add an intro video', 'yalla-lms')) + '</span>' + icon(c.intro_label ? 'pencil' : 'plus', 16) + '</button></section>' +

      '<section class="yb-card"><h4>' + esc(__('Categories & Tags', 'yalla-lms')) + '</h4><div class="yb-chips">' +
        c.categories.map(function (t) { return '<span class="yb-chip brand">' + esc(t.name) + '<button type="button" data-a="rm-term" data-tax="categories" data-id="' + esc(t.id) + '" aria-label="' + esc(__('Remove', 'yalla-lms')) + '">' + icon('x', 13) + '</button></span>'; }).join('') +
        c.tags.map(function (t) { return '<span class="yb-chip">' + esc(t.name) + '<button type="button" data-a="rm-term" data-tax="tags" data-id="' + esc(t.id) + '" aria-label="' + esc(__('Remove', 'yalla-lms')) + '">' + icon('x', 13) + '</button></span>'; }).join('') +
        '<button type="button" class="yb-chip add" data-a="add-term" data-tax="categories">' + icon('plus', 13) + esc(__('Category', 'yalla-lms')) + '</button>' +
        '<button type="button" class="yb-chip add" data-a="add-term" data-tax="tags">' + icon('plus', 13) + esc(__('Tag', 'yalla-lms')) + '</button>' +
      '</div></section>' +

      '<section class="yb-card"><h4>' + esc(__('Author & Instructors', 'yalla-lms')) + '</h4>' +
        (c.author ? person(c.author, __('Author', 'yalla-lms'), c.can.change_owner ? '<button type="button" class="yb-link" data-a="change-author">' + esc(__('Change', 'yalla-lms')) + '</button>' : '') : '') +
        c.instructors.map(function (p) { return person(p, __('Co-instructor', 'yalla-lms'), '<button type="button" class="yb-ib sm" data-a="rm-instructor" data-id="' + esc(p.id) + '" aria-label="' + esc(__('Remove', 'yalla-lms')) + '">' + icon('x', 15) + '</button>'); }).join('') +
        splitBox(c) +
        '<button type="button" class="yb-btn wide" data-a="add-instructor">' + icon('user-plus', 16) + esc(__('Add instructor', 'yalla-lms')) + '</button></section>';
  }

  // Settings › General › Enable Marketplace: how the instructor part of each sale is split (admins edit, others see it).
  function splitBox(c) {
    var m = c.marketplace, team = (c.author ? [c.author] : []).concat(c.instructors);
    if (!m || !m.on || team.length < 2) return '';
    if (!c.settings.shares || Array.isArray(c.settings.shares)) c.settings.shares = {};
    var sh = c.settings.shares;
    return '<div class="yb-f" style="margin-top:12px"><label class="yb-lab">' + esc(__('Earnings split', 'yalla-lms')) + '</label>' +
      '<div class="yb-mut" style="font-size:13px;margin-bottom:6px">' + esc(m.edit ? __('Share of the instructor part of each sale. Empty for all means equal parts.', 'yalla-lms') : __('Set by the site administrator.', 'yalla-lms')) + '</div>' +
      team.map(function (p) {
        var v = Object.prototype.hasOwnProperty.call(sh, String(p.id)) ? sh[p.id] : '';
        return '<label style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(p.name) + '</span>' +
          '<input class="yb-in" style="width:84px" type="number" min="0" max="100" step="any" inputmode="decimal" data-bind="settings.shares.' + esc(String(parseInt(p.id, 10))) + '" value="' + esc(v) + '" placeholder="' + esc(__('Equal', 'yalla-lms')) + '"' + (m.edit ? '' : ' disabled') + ' aria-label="' + esc(p.name) + '"><span>%</span></label>';
      }).join('') + '</div>';
  }

  function initials(n) { var w = String(n || '?').trim().split(/\s+/); return (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function person(p, role, action) { return '<div class="yb-person"><span class="yb-av">' + esc(initials(p.name)) + '</span><div><b>' + esc(p.name) + '</b><span>' + esc(role) + '</span></div>' + (action || '') + '</div>'; }

  /* ---------------------------------------------------------- curriculum */

  var TYPE = {
    lesson: ['play', __('Lesson', 'yalla-lms')],
    exam: ['clipboard-check', __('Exam', 'yalla-lms')],
    assignment: ['notebook-pen', __('Assignment', 'yalla-lms')],
    live: ['video', __('Live class', 'yalla-lms')]
  };

  function curriculum() {
    var tree = S.c.curriculum, st = S.c.stats;
    var h = '<div class="yb-cur">' +
      '<div class="yb-cur-hd"><div><h2>' + esc(__('Curriculum', 'yalla-lms')) + '</h2><span class="yb-mut">' + esc(sprintf(_n('%d topic', '%d topics', tree.length, 'yalla-lms'), tree.length) + ' · ' + sprintf(_n('%d lesson', '%d lessons', st.lessons, 'yalla-lms'), st.lessons) + ' · ' + sprintf(_n('%d assignment', '%d assignments', st.assignments, 'yalla-lms'), st.assignments) + (st.exams ? ' · ' + sprintf(_n('%d exam', '%d exams', st.exams, 'yalla-lms'), st.exams) : '') + (st.live ? ' · ' + sprintf(_n('%d live class', '%d live classes', st.live, 'yalla-lms'), st.live) : '')) + (st.runtime ? ' · ' + esc(runtime(st.runtime)) : '') + '</span></div>' +
      '<span class="yb-saved" data-cur-state></span></div>';
    if (!tree.length) {
      h += '<div class="yb-card yb-empty">' + icon('layers', 26) + '<b>' + esc(__('Start with a topic', 'yalla-lms')) + '</b><span>' + esc(__('Topics group your lessons, exams and assignments, for example “Week 1” or “Introduction”.', 'yalla-lms')) + '</span><button type="button" class="yb-btn pri" data-a="add-topic">' + icon('plus', 16) + esc(__('Add topic', 'yalla-lms')) + '</button></div>';
    }
    tree.forEach(function (t, ti) {
      h += '<section class="yb-topic" draggable="true" data-topic="' + ti + '">' +
        '<header><span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 17) + '</span><div class="yb-topic-t"><span class="yb-mut sm">' + esc(sprintf(__('Topic %d', 'yalla-lms'), ti + 1)) + '</span><b>' + esc(t.title) + '</b>' + (t.summary ? '<span class="yb-mut">' + esc(t.summary) + '</span>' : '') + '</div>' +
        '<span class="yb-mut sm">' + esc(t.items.length === 1 ? __('1 item', 'yalla-lms') : sprintf(__('%d items', 'yalla-lms'), t.items.length)) + '</span>' +
        '<button type="button" class="yb-ib" data-a="edit-topic" data-t="' + ti + '" aria-label="' + esc(__('Edit topic', 'yalla-lms')) + '">' + icon('pencil', 16) + '</button>' +
        '<button type="button" class="yb-ib" data-a="rm-topic" data-t="' + ti + '" aria-label="' + esc(__('Delete topic', 'yalla-lms')) + '">' + icon('trash-2', 16) + '</button></header>' +
        '<ol class="yb-items" data-drop="' + ti + '">' + t.items.map(function (it, ii) { return item(it, ti, ii); }).join('') +
        (t.items.length ? '' : '<li class="yb-items-empty">' + esc(__('Drag items here, or add one below.', 'yalla-lms')) + '</li>') + '</ol>' +
        '<footer>' +
          '<button type="button" class="yb-btn sm" data-a="new-item" data-type="lesson" data-t="' + ti + '">' + icon('plus', 15) + esc(__('Lesson', 'yalla-lms')) + '</button>' +
          '<button type="button" class="yb-btn sm" data-a="new-item" data-type="exam" data-t="' + ti + '">' + icon('plus', 15) + esc(__('Exam', 'yalla-lms')) + '</button>' +
          '<button type="button" class="yb-btn sm" data-a="new-item" data-type="assignment" data-t="' + ti + '">' + icon('plus', 15) + esc(__('Assignment', 'yalla-lms')) + '</button>' +
          '<button type="button" class="yb-btn sm" data-a="new-item" data-type="live" data-t="' + ti + '">' + icon('plus', 15) + esc(__('Live class', 'yalla-lms')) + '</button>' +
        '</footer></section>';
    });
    if (tree.length) h += '<button type="button" class="yb-add-topic" data-a="add-topic">' + icon('plus', 18) + esc(__('Add topic', 'yalla-lms')) + '</button>';
    return h + '</div>';
  }

  function item(it, ti, ii) {
    var tp = TYPE[it.type] || TYPE.lesson, meta = [];
    meta.push(tp[1]);
    if (it.runtime) meta.push(runtime(it.runtime));
    if (it.type === 'exam') {
      meta.push(sprintf(_n('%d question', '%d questions', +it.questions || 0, 'yalla-lms'), +it.questions || 0));
      if (+it.time) meta.push(sprintf(__('%d min', 'yalla-lms'), +it.time));
    }
    if (it.type === 'live') {
      if (it.starts_at) meta.push(liveWhen(it.starts_at));
      if (+it.duration) meta.push(sprintf(__('%d min', 'yalla-lms'), +it.duration));
      if (it.has_recording) meta.push(__('Recording added', 'yalla-lms'));
    }
    if (it.status === 'draft') meta.push(__('Draft', 'yalla-lms'));
    return '<li class="yb-item" draggable="true" data-t="' + ti + '" data-i="' + ii + '">' +
      '<span class="yb-grip" aria-hidden="true">' + icon('grip-vertical', 16) + '</span>' +
      '<span class="yb-it-ic t-' + it.type + '">' + icon(tp[0], 15) + '</span>' +
      '<button type="button" class="yb-it-t" data-a="edit-item" data-t="' + ti + '" data-i="' + ii + '"><b>' + esc(it.title || '—') + '</b><span>' + esc(meta.join(' · ')) + '</span></button>' +
      (it.preview ? '<span class="yb-chip sm brand">' + esc(__('Free preview', 'yalla-lms')) + '</span>' : '') +
      (it.type === 'live' ? '' : '<button type="button" class="yb-ib" data-a="dup-item" data-t="' + ti + '" data-i="' + ii + '" aria-label="' + esc(__('Duplicate', 'yalla-lms')) + '">' + icon('copy', 15) + '</button>') +
      '<button type="button" class="yb-ib" data-a="rm-item" data-t="' + ti + '" data-i="' + ii + '" aria-label="' + esc(__('Delete', 'yalla-lms')) + '">' + icon('trash-2', 15) + '</button></li>';
  }

  function runtime(sec) {
    sec = +sec || 0; var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60);
    return h ? sprintf(__('%1$dh %2$dm', 'yalla-lms'), h, m) : sprintf(__('%d min', 'yalla-lms'), Math.max(1, m));
  }

  /* Curriculum saves itself shortly after any structural change. */
  function saveCurriculum(now) {
    clearTimeout(S.curTimer);
    var mark = $('[data-cur-state]'); if (mark) mark.textContent = __('Saving…', 'yalla-lms');
    S.curTimer = setTimeout(function () {
      var seq = ++S.curSeq;
      var tree = S.c.curriculum.map(function (t) { return { id: t.id || 0, title: t.title, summary: t.summary || '', items: t.items.map(function (i) { return { type: i.type, id: i.id }; }) }; });
      api('POST', 'courses/' + S.c.id, { curriculum: tree }).then(function (d) {
        if (seq !== S.curSeq) return; // a newer change is on its way
        S.c.curriculum = d.curriculum; S.c.stats = d.stats; S.c.modified = d.modified;
        if (S.step === 'curriculum') { drawStep(); var m = $('[data-cur-state]'); if (m) m.textContent = __('All changes saved', 'yalla-lms'); }
      }).catch(fail);
    }, now ? 0 : 600);
  }

  /* Drag and drop for topics and items (items can move between topics). */
  function dnd() {
    var drag = null;
    $$('.yb-topic').forEach(function (el) {
      el.addEventListener('dragstart', function (e) {
        if (e.target.closest('.yb-item')) return;
        drag = { kind: 'topic', from: +el.getAttribute('data-topic') }; el.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'topic');
      });
      el.addEventListener('dragend', function () { el.classList.remove('dragging'); clearMarks(); });
      el.addEventListener('dragover', function (e) {
        if (!drag || drag.kind !== 'topic') return; e.preventDefault();
        clearMarks(); var r = el.getBoundingClientRect(); el.classList.add(e.clientY < r.top + r.height / 2 ? 'drop-before' : 'drop-after');
      });
      el.addEventListener('drop', function (e) {
        if (!drag || drag.kind !== 'topic') return; e.preventDefault();
        var to = +el.getAttribute('data-topic'), r = el.getBoundingClientRect(); if (e.clientY >= r.top + r.height / 2) to++;
        var arr = S.c.curriculum, t = arr.splice(drag.from, 1)[0]; if (to > drag.from) to--; arr.splice(to, 0, t);
        drag = null; drawStep(); saveCurriculum();
      });
    });
    $$('.yb-item').forEach(function (el) {
      el.addEventListener('dragstart', function (e) {
        e.stopPropagation(); drag = { kind: 'item', t: +el.getAttribute('data-t'), i: +el.getAttribute('data-i') }; el.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'item');
      });
      el.addEventListener('dragend', function () { el.classList.remove('dragging'); clearMarks(); });
    });
    $$('.yb-items').forEach(function (list) {
      list.addEventListener('dragover', function (e) {
        if (!drag || drag.kind !== 'item') return; e.preventDefault(); e.stopPropagation();
        clearMarks(); var ref = itemAt(list, e.clientY); if (ref) ref.classList.add('drop-before'); else list.classList.add('drop-end');
      });
      list.addEventListener('drop', function (e) {
        if (!drag || drag.kind !== 'item') return; e.preventDefault(); e.stopPropagation();
        var ti = +list.getAttribute('data-drop'), ref = itemAt(list, e.clientY), to = ref ? +ref.getAttribute('data-i') : S.c.curriculum[ti].items.length;
        var it = S.c.curriculum[drag.t].items.splice(drag.i, 1)[0];
        if (drag.t === ti && to > drag.i) to--;
        S.c.curriculum[ti].items.splice(to, 0, it);
        drag = null; drawStep(); saveCurriculum();
      });
    });
    function itemAt(list, y) { var els = $$('.yb-item:not(.dragging)', list); for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return els[i]; } return null; }
    function clearMarks() { $$('.drop-before,.drop-after,.drop-end').forEach(function (x) { x.classList.remove('drop-before', 'drop-after', 'drop-end'); }); }
  }

  /* ---------------------------------------------------------- additional */

  function additional() {
    var s = S.c.settings, h = Math.floor((s.duration_minutes || 0) / 60), m = (s.duration_minutes || 0) % 60;
    function ta(path, label, hint, ph) { return '<div class="yb-f" data-field="' + path.split('.').pop() + '"><label class="yb-lab">' + esc(label) + '</label><textarea class="yb-in" rows="4" data-bind="' + path + '" placeholder="' + esc(ph) + '">' + esc(get(path)) + '</textarea><span class="yb-hint">' + esc(hint) + '</span></div>'; }
    var certs = '<option value="">' + esc(sprintf(__('Site default (%s)', 'yalla-lms'), B.certDefault)) + '</option>' + Object.keys(B.certs).map(function (k) { return '<option value="' + esc(k) + '"' + (s.certificate === k ? ' selected' : '') + '>' + esc(B.certs[k]) + '</option>'; }).join('') + '<option value="none"' + (s.certificate === 'none' ? ' selected' : '') + '>' + esc(__('No certificate', 'yalla-lms')) + '</option>';
    return '<div class="yb-grid">' +
      '<div class="yb-main">' +
        '<section class="yb-card"><h3>' + esc(__('Overview', 'yalla-lms')) + '</h3><p class="yb-mut">' + esc(__('Shown on the course page to help students decide. One item per line.', 'yalla-lms')) + '</p>' +
          ta('settings.benefits', __('What will students learn?', 'yalla-lms'), __('One outcome per line.', 'yalla-lms'), __('Explain how a cell membrane works', 'yalla-lms')) +
          ta('settings.audience', __('Who is it for?', 'yalla-lms'), __('One group per line.', 'yalla-lms'), __('Grade 10 students preparing for finals', 'yalla-lms')) +
          '<div class="yb-f" data-field="duration"><label class="yb-lab">' + esc(__('Total course duration', 'yalla-lms')) + '</label><div class="yb-dur"><input class="yb-in" type="number" min="0" data-dur="h" value="' + (h || '') + '" placeholder="0" aria-label="' + esc(__('Hours', 'yalla-lms')) + '"><span>' + esc(__('hours', 'yalla-lms')) + '</span><input class="yb-in" type="number" min="0" max="59" data-dur="m" value="' + (m || '') + '" placeholder="0" aria-label="' + esc(__('Minutes', 'yalla-lms')) + '"><span>' + esc(__('minutes', 'yalla-lms')) + '</span></div>' +
          (S.c.stats.runtime ? '<span class="yb-hint">' + esc(sprintf(__('Lesson videos add up to %s.', 'yalla-lms'), runtime(S.c.stats.runtime))) + '</span>' : '') + '</div>' +
          ta('settings.materials', __('Materials included', 'yalla-lms'), __('One item per line.', 'yalla-lms'), __('12 hours of video\nPrintable revision sheets', 'yalla-lms')) +
          ta('settings.requirements', __('Requirements', 'yalla-lms'), __('One item per line.', 'yalla-lms'), __('Basic biology from Grade 9', 'yalla-lms')) +
        '</section>' + seoCard() +
      '</div>' +
      '<aside class="yb-side">' +
        '<section class="yb-card"><h4>' + esc(__('Prerequisites', 'yalla-lms')) + '</h4><p class="yb-mut sm">' + esc(__('Students must complete these courses before they can enrol.', 'yalla-lms')) + '</p><div class="yb-chips" data-prereqs>' + (S.prereqNames || []).map(function (p) { return '<span class="yb-chip">' + esc(p.name) + '<button type="button" data-a="rm-prereq" data-id="' + esc(p.id) + '" aria-label="' + esc(__('Remove', 'yalla-lms')) + '">' + icon('x', 13) + '</button></span>'; }).join('') + '<button type="button" class="yb-chip add" data-a="add-prereq">' + icon('plus', 13) + esc(__('Course', 'yalla-lms')) + '</button></div></section>' +
        '<section class="yb-card"><h4>' + esc(__('Course files', 'yalla-lms')) + '</h4><p class="yb-mut sm">' + esc(__('Downloadable files for enrolled students, such as a syllabus.', 'yalla-lms')) + '</p><div data-files>' + files(S.courseFiles || []) + '</div><button type="button" class="yb-btn wide" data-a="add-course-files">' + icon('paperclip', 16) + esc(__('Add files', 'yalla-lms')) + '</button></section>' +
        '<section class="yb-card"><h4>' + esc(__('Certificate', 'yalla-lms')) + '</h4><select class="yb-in" data-bind="settings.certificate" aria-label="' + esc(__('Certificate', 'yalla-lms')) + '">' + certs + '</select></section>' +
      '</aside></div>';
  }

  /* Search engines (Yalla SEO): title, description, keywords, noindex, and how the course looks in Google. */
  function seoVars(v) {
    var o = S.c.seo || {};
    return String(v || '').replace(/%sep%/g, o.sep || '|').replace(/%sitename%/g, o.site || '').replace(/%title%/g, S.c.title || '').replace(/%[a-z_]+%/g, '').replace(/\s+/g, ' ').trim();
  }
  function seoCard() {
    var o = S.c.seo;
    if (!o) return '';
    var title = seoVars(o.title || o.auto_title || S.c.title), desc = o.desc || o.auto_desc || '';
    function cnt(v, lo, hi) { var n = (v || '').length; return '<span class="yb-hint" data-seo-count="' + lo + ',' + hi + '">' + esc(sprintf(__('%1$d characters (best %2$d–%3$d)', 'yalla-lms'), n, lo, hi)) + '</span>'; }
    return '<section class="yb-card yb-seo"><h3>' + esc(__('Search engines', 'yalla-lms')) + '</h3><p class="yb-mut">' + esc(__('How the course shows in Google and other search engines. Empty fields are filled from the course.', 'yalla-lms')) + '</p>' +
      '<div class="yb-serp" aria-label="' + esc(__('Google preview', 'yalla-lms')) + '"><div class="yb-serp-u">' + esc((S.c.link || '').replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</div><div class="yb-serp-t" data-seo-out="title">' + esc(title) + '</div><div class="yb-serp-d" data-seo-out="desc">' + esc(desc) + '</div></div>' +
      '<div class="yb-f"><label class="yb-lab" for="yb-seo-t">' + esc(__('SEO title', 'yalla-lms')) + '</label><input id="yb-seo-t" class="yb-in" data-bind="seo.title" data-seo-in="title" value="' + esc(o.title || '') + '" placeholder="' + esc(o.auto_title || '') + '">' + cnt(o.title || o.auto_title, 30, 60) + '</div>' +
      '<div class="yb-f"><label class="yb-lab" for="yb-seo-d">' + esc(__('Meta description', 'yalla-lms')) + '</label><textarea id="yb-seo-d" class="yb-in" rows="3" data-bind="seo.desc" data-seo-in="desc" placeholder="' + esc(o.auto_desc || '') + '">' + esc(o.desc || '') + '</textarea>' + cnt(o.desc || o.auto_desc, 120, 160) + '</div>' +
      '<div class="yb-two"><div class="yb-f"><label class="yb-lab" for="yb-seo-k">' + esc(__('Focus keyword', 'yalla-lms')) + '</label><input id="yb-seo-k" class="yb-in" data-bind="seo.focus" value="' + esc(o.focus || '') + '"><span class="yb-hint">' + esc(__('The main phrase this course should rank for.', 'yalla-lms')) + '</span></div>' +
      '<div class="yb-f"><label class="yb-lab" for="yb-seo-k2">' + esc(__('Secondary keywords', 'yalla-lms')) + '</label><input id="yb-seo-k2" class="yb-in" data-bind="seo.keywords" value="' + esc(o.keywords || '') + '"><span class="yb-hint">' + esc(__('Separated by commas.', 'yalla-lms')) + '</span></div></div>' +
      '<div class="yb-f">' + row(__('Hide from search engines', 'yalla-lms'), __('The course page stays open to visitors but asks search engines not to list it.', 'yalla-lms'), toggle('seo.noindex', !!o.noindex, __('Hide from search engines', 'yalla-lms'))) + '</div>' +
      '</section>';
  }

  function files(list) {
    if (!list.length) return '';
    return '<ul class="yb-files">' + list.map(function (f) { return '<li>' + icon('file', 16) + '<span>' + esc(f.name) + (f.size ? ' <small>' + esc(f.size) + '</small>' : '') + '</span><button type="button" class="yb-ib sm" data-a="rm-file" data-id="' + esc(f.id) + '" aria-label="' + esc(__('Remove', 'yalla-lms')) + '">' + icon('x', 14) + '</button></li>'; }).join('') + '</ul>';
  }

  /* ---------------------------------------------------------------- modal */

  function modal(title, body, actions, wide) {
    closeModal();
    var m = document.createElement('div');
    m.className = 'yb-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', title);
    m.innerHTML = '<div class="yb-modal-in' + (wide ? ' wide' : '') + '"><header><b>' + esc(title) + '</b><button type="button" class="yb-ib" data-close aria-label="' + esc(__('Close', 'yalla-lms')) + '">' + icon('x', 18) + '</button></header><div class="yb-modal-body">' + body + '</div><footer>' + actions + '</footer></div>';
    host.appendChild(m);
    m.addEventListener('mousedown', function (e) { if (e.target === m) closeModal(); });
    m.querySelector('[data-close]').addEventListener('click', closeModal);
    var first = m.querySelector('input:not([type=hidden]):not([type=checkbox]),textarea,[contenteditable]'); if (first) setTimeout(function () { first.focus(); }, 30);
    return m;
  }
  function closeModal() { var m = $('.yb-modal'); if (m) m.remove(); }

  function pop(anchor, html) {
    closePop();
    var p = document.createElement('div'); p.className = 'yb-pop yb-pop-float'; p.innerHTML = html; // dom-sink-ok: every caller builds html with esc()
    host.appendChild(p);
    var r = anchor.getBoundingClientRect(), hr = host.getBoundingClientRect();
    p.style.top = (r.bottom - hr.top + host.scrollTop + 6) + 'px';
    p.style.left = Math.max(8, Math.min(r.left - hr.left, hr.width - 300)) + 'px';
    var i = p.querySelector('input'); if (i) i.focus();
    return p;
  }
  function closePop() { $$('.yb-pop-float').forEach(function (p) { p.remove(); }); var mp = $('[data-pop=more]'); if (mp) mp.hidden = true; }

  /* Search popover (terms, people, courses). */
  function searchPop(anchor, opts) {
    var p = pop(anchor, '<input class="yb-in" type="search" placeholder="' + esc(opts.placeholder) + '" aria-label="' + esc(opts.placeholder) + '"><div class="yb-pop-list" role="listbox"></div>');
    var inp = p.querySelector('input'), list = p.querySelector('.yb-pop-list'), t;
    function load() {
      var q = inp.value.trim();
      fetch(B.rest + opts.path + (opts.path.indexOf('?') === -1 ? '?' : '&') + 's=' + encodeURIComponent(q), { credentials: 'same-origin', headers: { 'X-WP-Nonce': B.nonce } })
        .then(function (r) { return r.json(); }).then(function (rows) {
          rows = (rows || []).filter(function (x) { return opts.exclude.indexOf(x.id) === -1; });
          list.innerHTML = rows.map(function (x) { return '<button type="button" role="option" data-id="' + esc(x.id) + '">' + esc(x.name) + (x.email ? '<small>' + esc(x.email) + '</small>' : '') + '</button>'; }).join('') +
            (opts.create && q && !rows.some(function (x) { return x.name.toLowerCase() === q.toLowerCase(); }) ? '<button type="button" data-create>' + icon('plus', 14) + esc(sprintf(__('Create “%s”', 'yalla-lms'), q)) + '</button>' : '') +
            (!rows.length && !(opts.create && q) ? '<div class="yb-mut sm" style="padding:8px">' + esc(__('Nothing found.', 'yalla-lms')) + '</div>' : '');
          list._rows = rows;
        });
    }
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(load, 220); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-create')) { opts.create(inp.value.trim()).then(function (x) { closePop(); opts.pick(x); }).catch(fail); return; }
      var id = +b.getAttribute('data-id'); var x = (list._rows || []).filter(function (r) { return r.id === id; })[0];
      closePop(); if (x) opts.pick(x);
    });
    load();
  }

  /* Video picker used by the intro video and lessons. */
  function videoFields(v, prefix) {
    v = v || {};
    var src = v.source || '';
    var all = [['html5', __('Upload', 'yalla-lms')], ['youtube', 'YouTube'], ['vimeo', 'Vimeo'], ['bunny', 'Bunny Stream'], ['external', __('External file URL', 'yalla-lms')], ['embedded', __('Embed code', 'yalla-lms')], ['shortcode', __('Shortcode', 'yalla-lms')]];
    // Settings › Course › Preferred Video Source (a video saved earlier keeps its own source).
    var allowed = Array.isArray(B.videoSources) ? B.videoSources : null;
    if (allowed) all = all.filter(function (o) { return allowed.indexOf(o[0]) !== -1 || o[0] === src; });
    var h = '<div class="yb-f"><label class="yb-lab" for="' + prefix + '-src">' + esc(__('Video source', 'yalla-lms')) + '</label><select id="' + prefix + '-src" class="yb-in" data-v="source"><option value="">' + esc(__('No video', 'yalla-lms')) + '</option>' + all.map(function (o) { return '<option value="' + o[0] + '"' + (src === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
    h += '<div data-vsrc>' + videoSource(v) + '</div>';
    return h;
  }
  function videoSource(v) {
    var src = v.source || '';
    if (!src) return '';
    var h = '';
    if (src === 'html5') h += '<div class="yb-f"><button type="button" class="yb-pick" data-a="video-file">' + icon('upload', 17) + '<span data-vname>' + esc(v.id ? (v.name || sprintf(__('Video #%d', 'yalla-lms'), v.id)) : __('Choose or upload a video', 'yalla-lms')) + '</span></button><input type="hidden" data-v="id" value="' + esc(v.id || '') + '"><span class="yb-hint">' + esc(__('Uploaded videos are protected: watermark, expiring links and no download.', 'yalla-lms')) + '</span></div>';
    else if (src === 'embedded') h += '<div class="yb-f"><label class="yb-lab">' + esc(__('Embed code', 'yalla-lms')) + '</label><textarea class="yb-in mono" rows="3" data-v="embed" placeholder="&lt;iframe src=&quot;…&quot;&gt;&lt;/iframe&gt;">' + esc(v.embed) + '</textarea></div>';
    else if (src === 'shortcode') h += '<div class="yb-f"><label class="yb-lab">' + esc(__('Shortcode', 'yalla-lms')) + '</label><input class="yb-in mono" data-v="shortcode" value="' + esc(v.shortcode) + '" placeholder="[video src=&quot;…&quot;]"></div>';
    else h += '<div class="yb-f"><label class="yb-lab">' + esc(src === 'bunny' ? __('Bunny video ID', 'yalla-lms') : __('Video link', 'yalla-lms')) + '</label><input class="yb-in mono" data-v="url" value="' + esc(v.url) + '" placeholder="' + esc(src === 'youtube' ? 'https://www.youtube.com/watch?v=…' : src === 'vimeo' ? 'https://vimeo.com/…' : src === 'bunny' ? 'e.g. 1c2f3a4b-…' : 'https://…/lesson.mp4') + '"></div>';
    var r = +v.runtime || 0;
    h += '<div class="yb-f"><label class="yb-lab">' + esc(__('Video length', 'yalla-lms')) + '</label><div class="yb-dur"><input class="yb-in" type="number" min="0" data-rt="h" value="' + (Math.floor(r / 3600) || '') + '" placeholder="0" aria-label="' + esc(__('Hours', 'yalla-lms')) + '"><span>' + esc(__('h', 'yalla-lms')) + '</span><input class="yb-in" type="number" min="0" max="59" data-rt="m" value="' + (Math.floor(r % 3600 / 60) || '') + '" placeholder="0" aria-label="' + esc(__('Minutes', 'yalla-lms')) + '"><span>' + esc(__('m', 'yalla-lms')) + '</span><input class="yb-in" type="number" min="0" max="59" data-rt="s" value="' + (r % 60 || '') + '" placeholder="0" aria-label="' + esc(__('Seconds', 'yalla-lms')) + '"><span>' + esc(__('s', 'yalla-lms')) + '</span></div></div>';
    return h;
  }
  function readVideo(scope, base) {
    var v = { source: (scope.querySelector('[data-v=source]') || {}).value || '' };
    ['id', 'url', 'embed', 'shortcode'].forEach(function (k) { var el = scope.querySelector('[data-v=' + k + ']'); if (el) v[k] = el.value; });
    var h = +(scope.querySelector('[data-rt=h]') || {}).value || 0, m = +(scope.querySelector('[data-rt=m]') || {}).value || 0, s = +(scope.querySelector('[data-rt=s]') || {}).value || 0;
    v.runtime = h * 3600 + m * 60 + s;
    if (base && base.poster) v.poster = base.poster;
    return v;
  }
  function wireVideo(scope, state) {
    scope.addEventListener('change', function (e) {
      if (e.target.matches('[data-v=source]')) { state.source = e.target.value; scope.querySelector('[data-vsrc]').innerHTML = videoSource(state); }
    });
    scope.addEventListener('click', function (e) {
      if (e.target.closest('[data-a=video-file]')) {
        media({ title: __('Choose a video', 'yalla-lms'), type: 'video' }, function (sel) {
          var f = sel[0]; state.id = f.id; state.name = f.title || f.filename;
          scope.querySelector('[data-v=id]').value = f.id; scope.querySelector('[data-vname]').textContent = state.name;
          var secs = f.fileLength ? f.fileLength.split(':').reduce(function (a, x) { return a * 60 + (+x); }, 0) : 0;
          if (secs) { scope.querySelector('[data-rt=h]').value = Math.floor(secs / 3600) || ''; scope.querySelector('[data-rt=m]').value = Math.floor(secs % 3600 / 60) || ''; scope.querySelector('[data-rt=s]').value = secs % 60 || ''; }
        });
      }
    });
  }

  function editIntro() {
    var v = JSON.parse(JSON.stringify(S.c.settings.intro_video || {}));
    var m = modal(__('Intro video', 'yalla-lms'), videoFields(v, 'yb-iv'), '<button type="button" class="yb-btn" data-close2>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(__('Use this video', 'yalla-lms')) + '</button>');
    wireVideo(m, v);
    m.querySelector('[data-close2]').addEventListener('click', closeModal);
    m.querySelector('[data-ok]').addEventListener('click', function () {
      var nv = readVideo(m, v); S.c.settings.intro_video = nv;
      S.c.intro_label = nv.source ? labelFor(nv, v) : '';
      closeModal(); dirty(); drawStep();
    });
  }
  function labelFor(v, st) {
    var names = { html5: __('Uploaded video', 'yalla-lms'), youtube: 'YouTube', vimeo: 'Vimeo', bunny: 'Bunny Stream', external: __('External file', 'yalla-lms'), embedded: __('Embed code', 'yalla-lms'), shortcode: __('Shortcode', 'yalla-lms') };
    var d = v.source === 'html5' ? (st.name || '') : (v.url || '').replace(/^https?:\/\/(www\.)?/, '');
    return names[v.source] + (d ? ' · ' + d : '');
  }

  /* Topic dialog. */
  function topicDialog(ti) {
    var t = ti == null ? { title: '', summary: '' } : S.c.curriculum[ti];
    var m = modal(ti == null ? __('Add topic', 'yalla-lms') : __('Edit topic', 'yalla-lms'),
      '<div class="yb-f"><label class="yb-lab" for="yb-tt">' + esc(__('Topic name', 'yalla-lms')) + '</label><input id="yb-tt" class="yb-in" value="' + esc(t.title) + '" maxlength="120" placeholder="' + esc(__('e.g. Week 1 · Inside the cell', 'yalla-lms')) + '"></div>' +
      '<div class="yb-f"><label class="yb-lab" for="yb-ts">' + esc(__('Summary', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('optional', 'yalla-lms')) + '</span></label><textarea id="yb-ts" class="yb-in" rows="3">' + esc(t.summary) + '</textarea></div>',
      '<button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(ti == null ? __('Add topic', 'yalla-lms') : __('Save', 'yalla-lms')) + '</button>');
    m.querySelector('[data-c]').addEventListener('click', closeModal);
    function ok() {
      var title = m.querySelector('#yb-tt').value.trim();
      if (!title) { m.querySelector('#yb-tt').focus(); m.querySelector('#yb-tt').classList.add('yb-invalid'); return; }
      if (ti == null) S.c.curriculum.push({ id: 0, title: title, summary: m.querySelector('#yb-ts').value.trim(), items: [] });
      else { t.title = title; t.summary = m.querySelector('#yb-ts').value.trim(); }
      closeModal(); drawStep(); saveCurriculum(true);
    }
    m.querySelector('[data-ok]').addEventListener('click', ok);
    m.querySelector('#yb-tt').addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
  }

  /* Exams: open the exam builder for one, made from this course. */
  function examUrl(id) {
    try {
      var u = new URL(String(B.back || ''), window.location.href);
      if (u.origin !== window.location.origin || !/^https?:$/.test(u.protocol)) return '';
      u.searchParams.set('view', 'exam'); u.searchParams.set('id', String(parseInt(id, 10))); u.searchParams.set('from', String(parseInt(S.c.id, 10)));
      return u.href;
    } catch (e) { return ''; }
  }
  function sameSite(url) { var u; try { u = new URL(String(url || ''), window.location.href); } catch (e) { return ''; } return u.origin === window.location.origin && /^https?:$/.test(u.protocol) ? u.href : ''; }
  function openExam(id) {
    var u = examUrl(id);
    if (!u) return;
    if (S.dirty && !window.confirm(__('Leave without saving your changes?', 'yalla-lms'))) return;
    S.dirty = false; window.location.href = u; // dom-sink-ok: u is examUrl(): a URL object's href on this admin page
  }

  /* Exam dialog: a new exam, or one that already exists. */
  function examDialog(ti) {
    var st = { mode: 'new', rows: [] };
    var inCourse = {};
    S.c.curriculum.forEach(function (t) { t.items.forEach(function (it) { if (it.type === 'exam') inCourse[it.id] = true; }); });
    var m = modal(__('Add an exam', 'yalla-lms'),
      '<div class="yb-seg" role="radiogroup"><button type="button" role="radio" aria-checked="true" class="on" data-em="new">' + esc(__('New exam', 'yalla-lms')) + '</button><button type="button" role="radio" aria-checked="false" data-em="pick">' + esc(__('Existing exam', 'yalla-lms')) + '</button></div>' +
      '<div class="yb-exam-pane" data-ep="new"><div class="yb-f" style="margin-top:18px"><label class="yb-lab" for="yb-ex-t">' + esc(__('Exam name', 'yalla-lms')) + '</label><input id="yb-ex-t" class="yb-in" maxlength="200" placeholder="' + esc(__('e.g. Topic 1 check', 'yalla-lms')) + '"></div><span class="yb-hint">' + icon('info', 15) + esc(__('You add the questions and rules in the exam builder.', 'yalla-lms')) + '</span></div>' +
      '<div class="yb-exam-pane" data-ep="pick" hidden><input class="yb-in" type="search" style="margin-top:18px" data-ex-s placeholder="' + esc(__('Search your exams', 'yalla-lms')) + '" aria-label="' + esc(__('Search your exams', 'yalla-lms')) + '"><div class="yb-exam-list" data-ex-list role="listbox"></div></div>',
      '<span class="yb-mut sm" data-msg></span><button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn" data-ok="add">' + esc(__('Add exam', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok="build">' + esc(__('Add and build', 'yalla-lms')) + '</button>');
    var title = m.querySelector('#yb-ex-t'), list = m.querySelector('[data-ex-list]'), timer;
    m.querySelector('[data-c]').addEventListener('click', closeModal);
    function setMode(mode) {
      st.mode = mode;
      $$('[data-em]', m).forEach(function (b) { var on = b.getAttribute('data-em') === mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      $$('[data-ep]', m).forEach(function (p) { p.hidden = p.getAttribute('data-ep') !== mode; });
      $$('[data-ok]', m).forEach(function (b) { b.style.display = mode === 'pick' ? 'none' : ''; });
      if (mode === 'pick') { load(); m.querySelector('[data-ex-s]').focus(); } else title.focus();
    }
    function load() {
      var q = m.querySelector('[data-ex-s]').value.trim();
      api('GET', 'exams?s=' + encodeURIComponent(q)).then(function (rows) {
        st.rows = rows || [];
        list.innerHTML = st.rows.length ? st.rows.map(function (x) {
          var here = inCourse[x.id], other = x.course && x.course !== S.c.id;
          var note = here ? __('Already in this course', 'yalla-lms') : (other ? sprintf(__('In “%s”', 'yalla-lms'), x.course_name) : sprintf(_n('%d question', '%d questions', +x.questions || 0, 'yalla-lms'), +x.questions || 0) + (x.status === 'draft' ? ' · ' + __('Draft', 'yalla-lms') : ''));
          return '<button type="button" role="option" class="yb-exam-row" data-ex="' + esc(x.id) + '"' + (here || other ? ' disabled' : '') + '>' + icon('clipboard-check', 16) + '<span><b>' + esc(x.name) + '</b><small>' + esc(note) + '</small></span></button>';
        }).join('') : '<div class="yb-mut sm" style="padding:14px 4px">' + esc(q ? __('No exams match.', 'yalla-lms') : __('You have no exams yet. Make a new one.', 'yalla-lms')) + '</div>';
      }).catch(fail);
    }
    function add(item, build) {
      S.c.curriculum[ti].items.push(item);
      closeModal(); drawStep();
      if (!build) { saveCurriculum(true); toast(__('Exam added', 'yalla-lms')); return; }
      // Save the curriculum first, then open the exam builder.
      var mark = $('[data-cur-state]'); if (mark) mark.textContent = __('Saving…', 'yalla-lms');
      var tree = S.c.curriculum.map(function (t) { return { id: t.id || 0, title: t.title, summary: t.summary || '', items: t.items.map(function (i) { return { type: i.type, id: i.id }; }) }; });
      api('POST', 'courses/' + S.c.id, { curriculum: tree }).then(function () { openExam(item.id); }).catch(fail);
    }
    $$('[data-em]', m).forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-em')); }); });
    m.querySelector('[data-ex-s]').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(load, 220); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ex]'); if (!b || b.disabled) return;
      b.disabled = true;
      api('GET', 'exams/' + parseInt(b.getAttribute('data-ex'), 10)).then(function (d) { add(d.item, false); }).catch(function (er) { b.disabled = false; fail(er); });
    });
    $$('[data-ok]', m).forEach(function (b) {
      b.addEventListener('click', function () {
        var name = title.value.trim();
        if (!name) { title.classList.add('yb-invalid'); title.focus(); return; }
        $$('[data-ok]', m).forEach(function (x) { x.disabled = true; });
        m.querySelector('[data-msg]').textContent = __('Saving…', 'yalla-lms');
        api('POST', 'exams', { title: name, course: S.c.id }).then(function (d) { add(d.item, b.getAttribute('data-ok') === 'build'); })
          .catch(function (er) { $$('[data-ok]', m).forEach(function (x) { x.disabled = false; }); m.querySelector('[data-msg]').textContent = ''; fail(er); });
      });
    });
    title.addEventListener('keydown', function (e) { if (e.key === 'Enter') m.querySelector('[data-ok=add]').click(); });
  }

  /* Live classes: a start time in the viewer's own time zone (Western digits). */
  function liveWhen(iso) {
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    var l = (document.documentElement.getAttribute('lang') || 'en').split('-u-')[0];
    try { return new Intl.DateTimeFormat(l + '-u-nu-latn', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(d); } catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }
  var liveCfg = null;
  function liveConfig() { return liveCfg ? Promise.resolve(liveCfg) : api('GET', 'live-config').then(function (c) { liveCfg = c; return c; }); }

  /* Live class dialog: a new session or one that exists; edit when ii is given. */
  function liveDialog(ti, ii) {
    var existing = ii != null ? S.c.curriculum[ti].items[ii] : null;
    var m = modal(existing ? __('Edit live class', 'yalla-lms') : __('Add a live class', 'yalla-lms'), '<div class="yb-loading">' + esc(__('Loading…', 'yalla-lms')) + '</div>', '', true);
    Promise.all([liveConfig(), existing ? api('GET', 'live/' + parseInt(existing.id, 10)) : Promise.resolve(null)])
      .then(function (r) { fillLive(m, r[0], r[1], ti, ii); })
      .catch(function (e) { closeModal(); toast((e && e.message) || __('Something went wrong. Try again.', 'yalla-lms'), true); });
  }

  function fillLive(m, cfg, d, ti, ii) {
    var zones = Array.isArray(cfg.timezones) ? cfg.timezones : [];
    var mine = ''; try { mine = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var tz = d ? d.timezone : (zones.indexOf(mine) !== -1 ? mine : cfg.timezone);
    var later = new Date(Date.now() + 86400000); later.setMinutes(0, 0, 0);
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    var v = d || { title: '', date: later.getFullYear() + '-' + pad(later.getMonth() + 1) + '-' + pad(later.getDate()), time: pad(later.getHours()) + ':00', duration: 60, provider: cfg.zoom ? 'zoom' : 'meet', join_url: '', recording_url: '', zoom_auto: !!cfg.zoom, meet_auto: !!cfg.meet, description: '' };
    var st = { mode: 'new', provider: v.provider };
    var prov = [['zoom', __('Zoom', 'yalla-lms')], ['meet', __('Google Meet', 'yalla-lms')], ['custom', __('Other link', 'yalla-lms')]];
    var body = (d ? '' : '<div class="yb-seg" role="radiogroup"><button type="button" role="radio" aria-checked="true" class="on" data-lm="new">' + esc(__('New live class', 'yalla-lms')) + '</button><button type="button" role="radio" aria-checked="false" data-lm="pick">' + esc(__('Existing live class', 'yalla-lms')) + '</button></div>') +
      '<div data-lpane="new"' + (d ? '' : ' style="margin-top:18px"') + '>' +
      '<div class="yb-f" data-field="title"><label class="yb-lab" for="yb-lv-t">' + esc(__('Title', 'yalla-lms')) + '</label><input id="yb-lv-t" class="yb-in" maxlength="200" value="' + esc(v.title) + '" placeholder="' + esc(__('e.g. Week 2 review session', 'yalla-lms')) + '"></div>' +
      '<div class="yb-lv-row">' +
        '<div class="yb-f" data-field="date"><label class="yb-lab" for="yb-lv-d">' + esc(__('Date', 'yalla-lms')) + '</label><input id="yb-lv-d" class="yb-in" type="date" value="' + esc(v.date) + '"></div>' +
        '<div class="yb-f"><label class="yb-lab" for="yb-lv-h">' + esc(__('Start time', 'yalla-lms')) + '</label><input id="yb-lv-h" class="yb-in" type="time" value="' + esc(v.time) + '"></div>' +
        '<div class="yb-f" data-field="duration"><label class="yb-lab" for="yb-lv-m">' + esc(__('Length (minutes)', 'yalla-lms')) + '</label><input id="yb-lv-m" class="yb-in" type="number" min="5" max="1440" step="5" value="' + esc(+v.duration || 60) + '"></div>' +
      '</div>' +
      '<div class="yb-f"><label class="yb-lab" for="yb-lv-z">' + esc(__('Time zone', 'yalla-lms')) + '</label><select id="yb-lv-z" class="yb-in">' + zones.map(function (z) { return '<option value="' + esc(z) + '"' + (z === tz ? ' selected' : '') + '>' + esc(z.replace(/_/g, ' ')) + '</option>'; }).join('') + '</select>' +
        '<span class="yb-hint">' + icon('globe', 15) + esc(sprintf(__('Students see the time in their own time zone. Join opens %d minutes before the start.', 'yalla-lms'), +cfg.window || 0)) + '</span></div>' +
      '<div class="yb-f"><span class="yb-lab">' + esc(__('Where it happens', 'yalla-lms')) + '</span><div class="yb-seg sm" role="radiogroup">' + prov.map(function (p) { return '<button type="button" role="radio" aria-checked="' + (p[0] === v.provider) + '" class="' + (p[0] === v.provider ? 'on' : '') + '" data-lp="' + p[0] + '">' + esc(p[1]) + '</button>'; }).join('') + '</div></div>' +
      '<div class="yb-f" data-lzoom>' + (cfg.zoom
        ? row(__('Create the Zoom meeting for me', 'yalla-lms'), __('Uses Settings › Zoom & Meet › Meeting defaults. Changes to the title or time update it in Zoom.', 'yalla-lms'), '<input class="yb-tg" type="checkbox" role="switch" data-lauto' + (v.zoom_auto ? ' checked' : '') + ' aria-label="' + esc(__('Create the Zoom meeting for me', 'yalla-lms')) + '">')
        : '<span class="yb-hint">' + icon('info', 15) + esc(__('Paste the Zoom link below, or connect Zoom in Settings › Zoom & Meet to create meetings automatically.', 'yalla-lms')) + '</span>') + '</div>' +
      '<div class="yb-f" data-lmeet>' + (cfg.meet
        ? row(__('Create the Meet meeting for me', 'yalla-lms'), __('Adds an event to the connected Google Calendar with a Meet link. Changes to the title or time update it.', 'yalla-lms'), '<input class="yb-tg" type="checkbox" role="switch" data-lmauto' + (v.meet_auto ? ' checked' : '') + ' aria-label="' + esc(__('Create the Meet meeting for me', 'yalla-lms')) + '">')
        : '<span class="yb-hint">' + icon('info', 15) + esc(__('Paste the Meet link below, or connect a Google account in Settings › Zoom & Meet to create Meet links automatically.', 'yalla-lms')) + '</span>') + '</div>' +
      '<div class="yb-f" data-field="join_url" data-ljoin><label class="yb-lab" for="yb-lv-u">' + esc(__('Join link', 'yalla-lms')) + '</label><input id="yb-lv-u" class="yb-in mono" type="url" value="' + esc(v.join_url) + '" placeholder="https://meet.google.com/abc-defg-hij" spellcheck="false"><span class="yb-hint">' + icon('lock', 15) + esc(__('Students only get the link when Join opens.', 'yalla-lms')) + '</span></div>' +
      (d ? '<div class="yb-f" data-field="recording_url"><label class="yb-lab" for="yb-lv-r">' + esc(__('Recording link', 'yalla-lms')) + ' <span class="yb-opt">' + esc(__('after the class', 'yalla-lms')) + '</span></label><input id="yb-lv-r" class="yb-in mono" type="url" value="' + esc(v.recording_url) + '" placeholder="https://" spellcheck="false"></div>' : '') +
      '</div>' +
      (d ? '' : '<div data-lpane="pick" hidden><input class="yb-in" type="search" style="margin-top:18px" data-lv-s placeholder="' + esc(__('Search live classes', 'yalla-lms')) + '" aria-label="' + esc(__('Search live classes', 'yalla-lms')) + '"><div class="yb-exam-list" data-lv-list role="listbox"></div></div>');
    m.querySelector('.yb-modal-body').innerHTML = body;
    m.querySelector('footer').innerHTML = '<span class="yb-mut sm" data-msg role="status"></span><button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok>' + esc(d ? __('Save', 'yalla-lms') : __('Add live class', 'yalla-lms')) + '</button>';
    var msg = m.querySelector('[data-msg]'), ok = m.querySelector('[data-ok]'), timer;
    var inCourse = {};
    S.c.curriculum.forEach(function (t) { t.items.forEach(function (it) { if (it.type === 'live') inCourse[it.id] = true; }); });
    function sync() {
      var auto = m.querySelector('[data-lauto]');
      m.querySelector('[data-lzoom]').hidden = st.provider !== 'zoom';
      var mauto = m.querySelector('[data-lmauto]');
      m.querySelector('[data-lmeet]').hidden = st.provider !== 'meet';
      m.querySelector('[data-ljoin]').hidden = (st.provider === 'zoom' && !!auto && auto.checked) || (st.provider === 'meet' && !!mauto && mauto.checked);
      var u = m.querySelector('#yb-lv-u'); if (u) u.placeholder = st.provider === 'zoom' ? 'https://zoom.us/j/…' : (st.provider === 'meet' ? 'https://meet.google.com/abc-defg-hij' : 'https://');
    }
    function setMode(mode) {
      st.mode = mode;
      $$('[data-lm]', m).forEach(function (b) { var on = b.getAttribute('data-lm') === mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      $$('[data-lpane]', m).forEach(function (p) { p.hidden = p.getAttribute('data-lpane') !== mode; });
      ok.style.display = mode === 'pick' ? 'none' : '';
      if (mode === 'pick') { load(); m.querySelector('[data-lv-s]').focus(); }
    }
    function load() {
      var q = m.querySelector('[data-lv-s]').value.trim(), list = m.querySelector('[data-lv-list]');
      api('GET', 'live?s=' + encodeURIComponent(q)).then(function (rows) {
        rows = Array.isArray(rows) ? rows : [];
        list.innerHTML = rows.length ? rows.map(function (x) {
          var here = inCourse[x.id], other = x.course && x.course !== S.c.id;
          var note = here ? __('Already in this course', 'yalla-lms') : (other ? sprintf(__('In “%s”', 'yalla-lms'), x.course_name) : (x.starts_at ? liveWhen(x.starts_at) : '') + (x.status === 'draft' ? ' · ' + __('Draft', 'yalla-lms') : ''));
          return '<button type="button" role="option" class="yb-exam-row" data-lv="' + esc(x.id) + '"' + (here || other ? ' disabled' : '') + '>' + icon('video', 16) + '<span><b>' + esc(x.name) + '</b><small>' + esc(note) + '</small></span></button>';
        }).join('') : '<div class="yb-mut sm" style="padding:14px 4px">' + esc(q ? __('No live classes match.', 'yalla-lms') : __('No live classes yet. Make a new one.', 'yalla-lms')) + '</div>';
      }).catch(function (e) { msg.textContent = (e && e.message) || ''; });
    }
    function put(item) {
      if (ii != null) S.c.curriculum[ti].items[ii] = item; else S.c.curriculum[ti].items.push(item);
      closeModal(); drawStep(); saveCurriculum(true);
      toast(ii != null ? __('Live class saved', 'yalla-lms') : __('Live class added', 'yalla-lms'));
    }
    function bad(e) {
      ok.disabled = false; msg.textContent = (e && e.message) || __('Something went wrong. Try again.', 'yalla-lms');
      var f = e && e.data && e.data.field, el = f ? m.querySelector('[data-field="' + String(f).replace(/[^a-z_]/g, '') + '"]') : null;
      if (el) { el.classList.add('yb-invalid'); var i = el.querySelector('input,select'); if (i) i.focus(); }
    }
    m.addEventListener('click', function (e) {
      var lp = e.target.closest('[data-lp]');
      if (lp) { st.provider = lp.getAttribute('data-lp'); $$('[data-lp]', m).forEach(function (b) { var on = b === lp; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); sync(); return; }
      var lm = e.target.closest('[data-lm]'); if (lm) { setMode(lm.getAttribute('data-lm')); return; }
      var pick = e.target.closest('[data-lv]');
      if (pick && !pick.disabled) { pick.disabled = true; api('GET', 'live/' + parseInt(pick.getAttribute('data-lv'), 10)).then(function (x) { put(x.item); }).catch(function (er) { pick.disabled = false; bad(er); }); }
    });
    m.addEventListener('change', function (e) { if (e.target.matches('[data-lauto],[data-lmauto]')) sync(); });
    m.addEventListener('input', function (e) {
      var f = e.target.closest('.yb-invalid'); if (f) f.classList.remove('yb-invalid');
      if (e.target.matches('[data-lv-s]')) { clearTimeout(timer); timer = setTimeout(load, 220); }
    });
    m.querySelector('[data-c]').addEventListener('click', closeModal);
    ok.addEventListener('click', function () {
      var title = m.querySelector('#yb-lv-t').value.trim();
      if (!title) { bad({ message: __('Give the live class a title.', 'yalla-lms'), data: { field: 'title' } }); return; }
      var auto = m.querySelector('[data-lauto]'), mauto = m.querySelector('[data-lmauto]'), rec = m.querySelector('#yb-lv-r');
      var payload = {
        title: title, course: S.c.id, date: m.querySelector('#yb-lv-d').value, time: m.querySelector('#yb-lv-h').value,
        timezone: m.querySelector('#yb-lv-z').value, duration: +m.querySelector('#yb-lv-m').value || 60, provider: st.provider,
        join_url: m.querySelector('#yb-lv-u').value.trim(), zoom_auto: st.provider === 'zoom' && !!auto && auto.checked, meet_auto: st.provider === 'meet' && !!mauto && mauto.checked,
        recording_url: rec ? rec.value.trim() : (d ? d.recording_url : ''), description: d ? d.description : '', status: d ? d.status : 'publish'
      };
      ok.disabled = true; msg.textContent = payload.zoom_auto ? __('Creating the Zoom meeting…', 'yalla-lms') : (payload.meet_auto ? __('Creating the Meet meeting…', 'yalla-lms') : __('Saving…', 'yalla-lms'));
      api('POST', d ? 'live/' + parseInt(d.id, 10) : 'live', payload).then(function (x) { put(x.item); }).catch(bad);
    });
    sync();
    var first = m.querySelector('#yb-lv-t'); if (first) setTimeout(function () { first.focus(); }, 30);
  }

  /* Lesson / assignment dialog. */
  function itemDialog(type, ti, ii) {
    var existing = ii != null ? S.c.curriculum[ti].items[ii] : null;
    var m = modal(existing ? (type === 'assignment' ? __('Edit assignment', 'yalla-lms') : __('Edit lesson', 'yalla-lms')) : (type === 'assignment' ? __('New assignment', 'yalla-lms') : __('New lesson', 'yalla-lms')), '<div class="yb-loading">' + esc(__('Loading…', 'yalla-lms')) + '</div>', '', true);
    var load = existing ? api('GET', 'items/' + existing.id) : Promise.resolve({ type: type, title: '', content: '', settings: JSON.parse(JSON.stringify((B.itemDefaults || {})[type] || {})), files: [], featured: null, status: 'publish' });
    load.then(function (d) { fillItem(m, d, ti, ii); }).catch(function (e) { closeModal(); fail(e); });
  }

  function fillItem(m, d, ti, ii) {
    var s = d.settings || {}, isA = d.type === 'assignment', drip = S.c.settings.drip;
    var st = { files: (d.files || []).slice(), featured: d.featured, video: JSON.parse(JSON.stringify(s.video || {})) };
    if (st.video && st.video.source === 'html5' && d.video_label) st.video.name = d.video_label.replace(/^[^·]*·\s*/, '');
    var others = [];
    S.c.curriculum.forEach(function (t) { t.items.forEach(function (it) { if (!(it.type === d.type && it.id === d.id)) others.push(it); }); });
    var after = s.drip_after || [];
    var body =
      '<div class="yb-item-form"><div class="yb-item-main">' +
        '<div class="yb-f" data-field="title"><label class="yb-lab" for="yb-it">' + esc(isA ? __('Assignment name', 'yalla-lms') : __('Lesson name', 'yalla-lms')) + '</label><input id="yb-it" class="yb-in" value="' + esc(d.title) + '" maxlength="160"></div>' +
        '<div class="yb-f"><label class="yb-lab">' + esc(isA ? __('Instructions', 'yalla-lms') : __('Lesson content', 'yalla-lms')) + '</label><div class="yb-ed"><div class="yb-ed-bar"><div class="yb-ed-tools">' + [['bold', 'bold'], ['italic', 'italic'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered'], ['link', 'link'], ['image', 'image']].map(function (t) { return '<button type="button" data-cmd="' + t[0] + '" aria-label="' + t[0] + '">' + icon(t[1], 16) + '</button>'; }).join('') + '</div>' +
          (d.edit_link ? '<a class="yb-link" href="' + esc(d.edit_link) + '" target="_blank" rel="noopener">' + esc(__('Edit in WordPress editor', 'yalla-lms')) + '</a>' : '') + '</div><div class="yb-ed-area sm" contenteditable="true" data-item-content role="textbox" aria-multiline="true"></div></div></div>' +
        (isA ? assignmentFields(s) : '<div class="yb-sub">' + esc(__('Video', 'yalla-lms')) + '</div><div data-video>' + videoFields(st.video, 'yb-lv') + '</div>') +
      '</div><div class="yb-item-side">' +
        (isA ? '' : '<div class="yb-f">' + row(__('Free preview', 'yalla-lms'), __('Anyone can watch this lesson without enrolling.', 'yalla-lms'), '<input class="yb-tg" type="checkbox" role="switch" data-preview' + (s.preview ? ' checked' : '') + ' aria-label="' + esc(__('Free preview', 'yalla-lms')) + '">') + '</div>') +
        '<div class="yb-f"><label class="yb-lab">' + esc(isA ? __('Attachments', 'yalla-lms') : __('Exercise files', 'yalla-lms')) + '</label><div data-ifiles>' + files(st.files) + '</div><button type="button" class="yb-btn wide sm" data-a="item-files">' + icon('paperclip', 15) + esc(__('Add files', 'yalla-lms')) + '</button></div>' +
        (isA ? '' : '<div class="yb-f"><label class="yb-lab">' + esc(__('Featured image', 'yalla-lms')) + '</label><div data-ifeat>' + featuredMini(st.featured) + '</div></div>') +
        (drip === 'date' ? '<div class="yb-f"><label class="yb-lab" for="yb-dd">' + esc(__('Unlocks on', 'yalla-lms')) + '</label><input id="yb-dd" class="yb-in" type="datetime-local" data-drip="date" value="' + esc(dtLocal(s.drip_date)) + '"></div>' : '') +
        (drip === 'days' ? '<div class="yb-f"><label class="yb-lab" for="yb-dy">' + esc(__('Unlocks after (days from enrolment)', 'yalla-lms')) + '</label><input id="yb-dy" class="yb-in" type="number" min="0" data-drip="days" value="' + esc(s.drip_days || '') + '" placeholder="0"></div>' : '') +
        (drip === 'prerequisites' ? '<div class="yb-f"><label class="yb-lab">' + esc(__('Unlocks after finishing', 'yalla-lms')) + '</label><div class="yb-checks">' + (others.length ? others.map(function (o) { var k = o.type + ':' + o.id; return '<label><input type="checkbox" data-after value="' + k + '"' + (after.indexOf(k) !== -1 ? ' checked' : '') + '>' + esc(o.title) + '</label>'; }).join('') : '<span class="yb-mut sm">' + esc(__('Add other items to the curriculum first.', 'yalla-lms')) + '</span>') + '</div></div>' : '') +
        (drip === 'sequential' ? '<div class="yb-note">' + icon('info', 15) + esc(__('This course unlocks items in order.', 'yalla-lms')) + '</div>' : '') +
        '<div class="yb-f">' + row(__('Published', 'yalla-lms'), __('Drafts are hidden from students.', 'yalla-lms'), '<input class="yb-tg" type="checkbox" role="switch" data-published' + (d.status !== 'draft' ? ' checked' : '') + ' aria-label="' + esc(__('Published', 'yalla-lms')) + '">') + '</div>' +
      '</div></div>';
    m.querySelector('.yb-modal-body').innerHTML = body;
    m.querySelector('[data-item-content]').innerHTML = d.content || '';
    m.querySelector('footer').innerHTML = '<span class="yb-mut sm" data-msg></span><button type="button" class="yb-btn" data-c>' + esc(__('Cancel', 'yalla-lms')) + '</button><button type="button" class="yb-btn pri" data-ok' + (B.readOnly ? ' disabled' : '') + '>' + esc(d.id ? __('Save', 'yalla-lms') : (isA ? __('Add assignment', 'yalla-lms') : __('Add lesson', 'yalla-lms'))) + '</button>';
    m.querySelector('[data-c]').addEventListener('click', closeModal);
    if (!isA) wireVideo(m.querySelector('[data-video]'), st.video);
    m.addEventListener('click', function (e) {
      if (e.target.closest('[data-a=item-files]')) {
        media({ title: __('Add files', 'yalla-lms'), multiple: true }, function (sel) {
          sel.forEach(function (f) { if (!st.files.some(function (x) { return x.id === f.id; })) st.files.push({ id: f.id, name: f.title || f.filename, size: f.filesizeHumanReadable || '' }); });
          m.querySelector('[data-ifiles]').innerHTML = files(st.files);
        });
      }
      var rf = e.target.closest('[data-a=rm-file]');
      if (rf && rf.closest('[data-ifiles]')) { var id = +rf.getAttribute('data-id'); st.files = st.files.filter(function (x) { return x.id !== id; }); m.querySelector('[data-ifiles]').innerHTML = files(st.files); }
      if (e.target.closest('[data-a=item-feat]')) {
        media({ title: __('Featured image', 'yalla-lms'), type: 'image' }, function (sel) { st.featured = { id: sel[0].id, url: (sel[0].sizes && sel[0].sizes.medium ? sel[0].sizes.medium.url : sel[0].url) }; m.querySelector('[data-ifeat]').innerHTML = featuredMini(st.featured); });
      }
      if (e.target.closest('[data-a=item-feat-rm]')) { st.featured = null; m.querySelector('[data-ifeat]').innerHTML = featuredMini(null); }
    });
    m.querySelector('[data-ok]').addEventListener('click', function () {
      var btn = this, title = m.querySelector('#yb-it').value.trim();
      if (!title) { m.querySelector('#yb-it').classList.add('yb-invalid'); m.querySelector('#yb-it').focus(); return; }
      var settings = { attachments: st.files.map(function (f) { return f.id; }) };
      if (isA) {
        $$('[data-as]', m).forEach(function (el) { settings[el.getAttribute('data-as')] = el.type === 'checkbox' ? el.checked : el.value; });
      } else {
        settings.video = readVideo(m.querySelector('[data-video]'), s.video);
        settings.preview = m.querySelector('[data-preview]').checked;
      }
      var dd = m.querySelector('[data-drip=date]'), dy = m.querySelector('[data-drip=days]');
      if (dd) settings.drip_date = dd.value;
      if (dy) settings.drip_days = dy.value;
      if (S.c.settings.drip === 'prerequisites') settings.drip_after = $$('[data-after]:checked', m).map(function (x) { return x.value; });
      var payload = { title: title, content: m.querySelector('[data-item-content]').innerHTML, settings: settings, status: m.querySelector('[data-published]').checked ? 'publish' : 'draft' };
      if (!isA) payload.featured = st.featured ? st.featured.id : 0;
      btn.disabled = true; m.querySelector('[data-msg]').textContent = __('Saving…', 'yalla-lms');
      var req = d.id ? api('POST', 'items/' + d.id, payload) : api('POST', 'items', Object.assign(payload, { course: S.c.id, type: d.type }));
      req.then(function (res) {
        var it = res.item;
        if (ii != null) S.c.curriculum[ti].items[ii] = it; else S.c.curriculum[ti].items.push(it);
        closeModal(); drawStep(); saveCurriculum(true);
        toast(d.id ? __('Saved', 'yalla-lms') : (isA ? __('Assignment added', 'yalla-lms') : __('Lesson added', 'yalla-lms')));
      }).catch(function (e) {
        btn.disabled = false; m.querySelector('[data-msg]').textContent = '';
        var f = e && e.data && e.data.field; if (f) { var el = m.querySelector('[data-as=' + f + ']') || m.querySelector('[data-field=' + f + '] input'); if (el) { el.classList.add('yb-invalid'); el.focus(); } }
        toast((e && e.message) || __('It couldn’t be saved.', 'yalla-lms'), true);
      });
    });
  }

  function featuredMini(f) {
    return f ? '<div class="yb-thumb sm" style="background-image:url(' + esc(f.url) + ')"><div class="yb-thumb-a"><button type="button" class="yb-btn glass sm" data-a="item-feat">' + esc(__('Replace', 'yalla-lms')) + '</button><button type="button" class="yb-btn glass sm yb-ibtn" data-a="item-feat-rm" aria-label="' + esc(__('Remove image', 'yalla-lms')) + '">' + icon('trash-2', 15) + '</button></div></div>'
      : '<button type="button" class="yb-drop sm" data-a="item-feat">' + icon('image', 18) + '<b>' + esc(__('Add image', 'yalla-lms')) + '</b></button>';
  }

  function assignmentFields(s) {
    function num(k, label, attrs) { return '<div class="yb-f" data-field="' + k + '"><label class="yb-lab">' + esc(label) + '</label><input class="yb-in" type="number" data-as="' + k + '" value="' + esc(s[k] == null ? '' : s[k]) + '" ' + (attrs || 'min="0"') + '></div>'; }
    return '<div class="yb-sub">' + esc(__('Rules', 'yalla-lms')) + '</div>' +
      '<div class="yb-two">' + num('total_points', __('Total points', 'yalla-lms'), 'min="1"') + num('pass_points', __('Minimum pass points', 'yalla-lms')) + '</div>' +
      '<div class="yb-two"><div class="yb-f"><label class="yb-lab">' + esc(__('Time limit', 'yalla-lms')) + '</label><div class="yb-dur"><input class="yb-in" type="number" min="0" data-as="time_value" value="' + esc(s.time_value || '') + '" placeholder="' + esc(__('None', 'yalla-lms')) + '" aria-label="' + esc(__('Time limit', 'yalla-lms')) + '"><select class="yb-in" data-as="time_unit" aria-label="' + esc(__('Unit', 'yalla-lms')) + '">' + [['hours', __('hours', 'yalla-lms')], ['days', __('days', 'yalla-lms')], ['weeks', __('weeks', 'yalla-lms')]].map(function (o) { return '<option value="' + o[0] + '"' + (s.time_unit === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="yb-f">' + row(__('Deadline starts when opened', 'yalla-lms'), __('Otherwise it counts from enrolment.', 'yalla-lms'), '<input class="yb-tg" type="checkbox" role="switch" data-as="deadline_from_start"' + (s.deadline_from_start ? ' checked' : '') + '>') + '</div></div>' +
      '<div class="yb-two">' + num('upload_limit', __('Files per submission (0 = text only)', 'yalla-lms')) + num('max_file_mb', __('Maximum file size (MB)', 'yalla-lms'), 'min="1"') + '</div>' +
      '<div class="yb-two"><div class="yb-f">' + row(__('Allow resubmission', 'yalla-lms'), '', '<input class="yb-tg" type="checkbox" role="switch" data-as="resubmit"' + (s.resubmit ? ' checked' : '') + '>') + '</div>' + num('resubmit_max', __('Maximum resubmissions', 'yalla-lms'), 'min="1" max="20"') + '</div>';
  }

  /* ---------------------------------------------------------------- save */

  function payload(action) {
    var c = S.c, body = {
      title: c.title, slug: c.slug, excerpt: c.excerpt, visibility: c.visibility, password: c.password,
      featured: c.featured ? c.featured.id : 0,
      categories: c.categories.map(function (t) { return t.id; }), tags: c.tags.map(function (t) { return t.id; }),
      settings: Object.assign({}, c.settings, { instructors: c.instructors.map(function (p) { return p.id; }) })
    };
    if (c.seo) body.seo = { title: c.seo.title || '', desc: c.seo.desc || '', focus: c.seo.focus || '', keywords: c.seo.keywords || '', noindex: !!c.seo.noindex };
    if (c.settings.editor === 'classic') body.content = c.content;
    if (c.author && c.can.change_owner) body.author = c.author.id;
    if (action) body.action = action;
    if (action === 'schedule') body.date = c.date;
    return body;
  }

  function save(action) {
    if (S.busy || B.readOnly) return Promise.resolve();
    if (action === 'trash' && !window.confirm(__('Move this course to the trash? Enrolled students keep their records.', 'yalla-lms'))) return Promise.resolve();
    S.busy = true; closePop();
    $$('.yb-top .yb-btn').forEach(function (b) { b.disabled = true; });
    $$('.yb-invalid').forEach(function (x) { x.classList.remove('yb-invalid'); });
    return api('POST', 'courses/' + S.c.id, payload(action)).then(function (d) {
      S.busy = false;
      if (d.trashed) { S.dirty = false; window.location.href = backUrl(); return; }
      var step = S.step; S.c = d; S.dirty = false; S.step = step; render();
      var msg = { publish: d.status === 'pending' ? __('Sent for review', 'yalla-lms') : __('Published', 'yalla-lms'), draft: __('Saved as draft', 'yalla-lms'), schedule: d.status === 'future' ? __('Scheduled', 'yalla-lms') : __('Sent for review', 'yalla-lms') };
      toast(msg[action] || __('Saved', 'yalla-lms'));
      return d;
    }).catch(function (e) { S.busy = false; render(); fail(e); return null; });
  }

  /* ----------------------------------------------------------- bindings */

  // Search engines card: the live Google preview and the character counts.
  host.addEventListener('input', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-seo-in');
    if (!k) return;
    var card = el.closest('.yb-seo'), v = el.value.trim() || el.getAttribute('placeholder') || '';
    var out = card && card.querySelector('[data-seo-out="' + k + '"]');
    if (out) out.textContent = seoVars(v);
    var c = el.parentNode.querySelector('[data-seo-count]');
    if (c) { var r = c.getAttribute('data-seo-count').split(','); c.textContent = sprintf(__('%1$d characters (best %2$d–%3$d)', 'yalla-lms'), v.length, +r[0], +r[1]); }
  });

  host.addEventListener('input', function (e) {
    var el = e.target, path = el.getAttribute('data-bind');
    if (path) {
      var v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.getAttribute('data-type') === 'int') v = v === '' ? 0 : parseInt(v, 10) || 0;
      set(path, v); dirty();
      if (path === 'title') { var cnt = $('[data-count]'); if (cnt) cnt.textContent = v.length + ' / 80'; if (S.c.status === 'draft' && !S.slugTouched) { S.c.slug = slugify(v); var sl = $('.yb-slug'); if (sl) sl.value = S.c.slug; } }
      if (path === 'slug') S.slugTouched = true;
      el.closest('.yb-invalid') && el.closest('.yb-invalid').classList.remove('yb-invalid');
      el.classList.remove('yb-invalid');
    }
    var html = el.getAttribute && el.getAttribute('data-bind-html');
    if (html) { set(html, el.innerHTML); dirty(); }
    var dur = el.getAttribute('data-dur');
    if (dur) { var hh = +$('[data-dur=h]').value || 0, mm = +$('[data-dur=m]').value || 0; S.c.settings.duration_minutes = hh * 60 + mm; dirty(); }
  });
  host.addEventListener('change', function (e) {
    var el = e.target, path = el.getAttribute('data-bind');
    if (!path) return;
    // Controls whose value changes what else is shown.
    if (/^(settings\.(public|drip|coming_soon|price_type)|visibility)$/.test(path) || el.type === 'radio') {
      if (el.type === 'radio' && path) set(path, el.value);
      drawStep();
    }
  });

  host.addEventListener('click', function (e) {
    var t = e.target;
    var sg = t.closest('[data-seg]');
    if (sg) {
      var p = sg.getAttribute('data-seg'), v = sg.getAttribute('data-v');
      if (p === 'settings.editor' && S.c.settings.editor === 'classic' && v !== 'classic') S.c.content = ($('[data-editor]') || {}).innerHTML || S.c.content;
      set(p, v); dirty(); drawStep(); return;
    }
    var stp = t.closest('[data-step]'); if (stp) { go(stp.getAttribute('data-step')); return; }
    var tab = t.closest('[data-tab]'); if (tab) { S.tab = tab.getAttribute('data-tab'); drawStep(); return; }
    var cmd = t.closest('[data-cmd]');
    if (cmd) {
      e.preventDefault();
      var c = cmd.getAttribute('data-cmd'), area = cmd.closest('.yb-ed').querySelector('[contenteditable]'); area.focus();
      if (c === 'link') { var u = window.prompt(__('Link address', 'yalla-lms'), 'https://'); if (u) document.execCommand('createLink', false, u); }
      else if (c === 'image') { media({ title: __('Insert image', 'yalla-lms'), type: 'image' }, function (sel) { area.focus(); document.execCommand('insertImage', false, sel[0].url); area.dispatchEvent(new Event('input', { bubbles: true })); }); }
      else document.execCommand(c, false, null);
      area.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (!t.closest('.yb-pop') && !t.closest('[data-a=more]') && !t.closest('[data-a=add-term],[data-a=add-instructor],[data-a=change-author],[data-a=add-prereq]')) closePop();
    var a = t.closest('[data-a]'); if (!a) return;
    var act = a.getAttribute('data-a');
    switch (act) {
      case 'back': if (!S.dirty || window.confirm(__('Leave without saving your changes?', 'yalla-lms'))) { S.dirty = false; window.location.href = backUrl(); } break;
      case 'preview':
        (S.dirty && !B.readOnly ? save() : Promise.resolve(true)).then(function (d) { var pv = sameSite(S.c.preview); if (d && pv) window.open(pv, '_blank', 'noopener'); });
        break;
      case 'draft': save('draft'); break;
      case 'primary': save(S.c.status === 'publish' || S.c.status === 'private' || S.c.status === 'future' ? '' : 'publish'); break;
      case 'more': var mp = $('[data-pop=more]'); mp.hidden = !mp.hidden; break;
      case 'schedule':
        if (!S.c.date || new Date(S.c.date.replace(' ', 'T')) <= new Date()) { S.schedOpen = true; if (S.step !== 'basic') go('basic'); else drawStep(); toast(__('Pick a date and time in the future, then press Schedule.', 'yalla-lms'), true); var f = $('[data-field=date] input'); if (f) f.focus(); break; }
        save('schedule'); break;
      case 'trash': save('trash'); break;
      case 'sched-toggle': S.schedOpen = a.checked; if (!a.checked && S.c.status === 'future') save('publish'); else drawStep(); break;
      case 'save-before-open': if (S.dirty) { e.preventDefault(); var href = a.href; save().then(function (d) { if (d) window.open(href, '_blank', 'noopener'); }); } break;
      case 'featured': media({ title: __('Featured image', 'yalla-lms'), type: 'image' }, function (sel) { S.c.featured = { id: sel[0].id, url: (sel[0].sizes && sel[0].sizes.large ? sel[0].sizes.large.url : sel[0].url) }; dirty(); drawStep(); }); break;
      case 'featured-remove': S.c.featured = null; dirty(); drawStep(); break;
      case 'intro': editIntro(); break;
      case 'rm-term': var tax = a.getAttribute('data-tax'), tid = +a.getAttribute('data-id'); S.c[tax] = S.c[tax].filter(function (x) { return x.id !== tid; }); dirty(); drawStep(); break;
      case 'add-term':
        var tx = a.getAttribute('data-tax');
        searchPop(a, {
          placeholder: tx === 'tags' ? __('Find or create a tag', 'yalla-lms') : __('Find or create a category', 'yalla-lms'),
          path: 'terms?tax=' + (tx === 'tags' ? 'tag' : 'category'),
          exclude: S.c[tx].map(function (x) { return x.id; }),
          create: function (name) { return api('POST', 'terms', { tax: tx === 'tags' ? 'tag' : 'category', name: name }); },
          pick: function (x) { S.c[tx].push(x); dirty(); drawStep(); }
        });
        break;
      case 'add-instructor':
      case 'change-author':
        searchPop(a, {
          placeholder: __('Search instructors by name or email', 'yalla-lms'), path: 'people',
          exclude: [S.c.author ? S.c.author.id : 0].concat(S.c.instructors.map(function (x) { return x.id; })),
          pick: function (x) { if (act === 'change-author') S.c.author = x; else S.c.instructors.push(x); dirty(); drawStep(); }
        });
        break;
      case 'rm-instructor': var pid = +a.getAttribute('data-id'); S.c.instructors = S.c.instructors.filter(function (x) { return x.id !== pid; }); dirty(); drawStep(); break;
      case 'add-prereq':
        searchPop(a, {
          placeholder: __('Search courses', 'yalla-lms'), path: 'courses-lookup?exclude=' + S.c.id,
          exclude: S.c.settings.prerequisites.map(Number),
          pick: function (x) { S.c.settings.prerequisites.push(x.id); S.prereqNames = (S.prereqNames || []).concat([x]); dirty(); drawStep(); }
        });
        break;
      case 'rm-prereq': var cid = +a.getAttribute('data-id'); S.c.settings.prerequisites = S.c.settings.prerequisites.filter(function (x) { return +x !== cid; }); S.prereqNames = (S.prereqNames || []).filter(function (x) { return x.id !== cid; }); dirty(); drawStep(); break;
      case 'add-course-files':
        media({ title: __('Course files', 'yalla-lms'), multiple: true }, function (sel) {
          S.courseFiles = S.courseFiles || [];
          sel.forEach(function (f) { if (S.c.settings.attachments.indexOf(f.id) === -1) { S.c.settings.attachments.push(f.id); S.courseFiles.push({ id: f.id, name: f.title || f.filename, size: f.filesizeHumanReadable || '' }); } });
          dirty(); drawStep();
        });
        break;
      case 'rm-file':
        if (a.closest('[data-files]')) { var fid = +a.getAttribute('data-id'); S.c.settings.attachments = S.c.settings.attachments.filter(function (x) { return +x !== fid; }); S.courseFiles = (S.courseFiles || []).filter(function (x) { return x.id !== fid; }); dirty(); drawStep(); }
        break;
      case 'add-topic': topicDialog(null); break;
      case 'edit-topic': topicDialog(+a.getAttribute('data-t')); break;
      case 'rm-topic':
        var ti = +a.getAttribute('data-t'), tp = S.c.curriculum[ti];
        if (window.confirm(tp.items.length ? sprintf(__('Delete “%s”? Its %d items move out of the curriculum (lessons are kept and can be added again).', 'yalla-lms'), tp.title, tp.items.length) : sprintf(__('Delete “%s”?', 'yalla-lms'), tp.title))) { S.c.curriculum.splice(ti, 1); drawStep(); saveCurriculum(true); }
        break;
      case 'new-item':
        if (!S.c.curriculum.length) { topicDialog(null); break; }
        if (a.getAttribute('data-type') === 'exam') { examDialog(+a.getAttribute('data-t')); break; }
        if (a.getAttribute('data-type') === 'live') { liveDialog(+a.getAttribute('data-t'), null); break; }
        itemDialog(a.getAttribute('data-type'), +a.getAttribute('data-t'), null); break;
      case 'edit-item':
        var it = S.c.curriculum[+a.getAttribute('data-t')].items[+a.getAttribute('data-i')];
        if (it.type === 'lesson' || it.type === 'assignment') itemDialog(it.type, +a.getAttribute('data-t'), +a.getAttribute('data-i'));
        if (it.type === 'exam') openExam(it.id);
        if (it.type === 'live') liveDialog(+a.getAttribute('data-t'), +a.getAttribute('data-i'));
        break;
      case 'dup-item':
        var t1 = +a.getAttribute('data-t'), i1 = +a.getAttribute('data-i'), src = S.c.curriculum[t1].items[i1];
        if (src.type === 'exam') {
          api('POST', 'exams/' + src.id + '/duplicate', { course: S.c.id }).then(function (res) { S.c.curriculum[t1].items.splice(i1 + 1, 0, res.item); drawStep(); saveCurriculum(true); toast(__('Exam copied as a draft', 'yalla-lms')); }).catch(fail);
          break;
        }
        if (src.type !== 'lesson' && src.type !== 'assignment') break;
        api('POST', 'items/' + src.id + '/duplicate').then(function (res) { S.c.curriculum[t1].items.splice(i1 + 1, 0, res.item); drawStep(); saveCurriculum(true); toast(__('Duplicated', 'yalla-lms')); }).catch(fail);
        break;
      case 'rm-item':
        var t2 = +a.getAttribute('data-t'), i2 = +a.getAttribute('data-i'), rm = S.c.curriculum[t2].items[i2];
        if (rm.type === 'exam') {
          if (window.confirm(sprintf(__('Remove “%s” from this course? The exam and its results are kept; you’ll find it under Exams.', 'yalla-lms'), rm.title))) { S.c.curriculum[t2].items.splice(i2, 1); drawStep(); saveCurriculum(true); }
          break;
        }
        if (rm.type === 'live') {
          if (window.confirm(sprintf(__('Remove “%s” from this course? The live class itself is kept; you’ll find it under Live Classes.', 'yalla-lms'), rm.title))) { S.c.curriculum[t2].items.splice(i2, 1); drawStep(); saveCurriculum(true); }
          break;
        }
        /* translators: %s: item title */
        if (!window.confirm(sprintf(__('Delete “%s”? It moves to the trash.', 'yalla-lms'), rm.title))) break;
        var del = rm.type === 'lesson' || rm.type === 'assignment' ? api('DELETE', 'items/' + rm.id) : Promise.resolve();
        del.then(function () { S.c.curriculum[t2].items.splice(i2, 1); drawStep(); saveCurriculum(true); }).catch(fail);
        break;
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!$('.yb-modal')) save(S.c.status === 'draft' || S.c.status === 'pending' ? 'draft' : ''); }
    if (e.key === 'Escape') { closePop(); closeModal(); }
  });
  window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
  // Block editor in another tab: coming back picks up the description saved there, so the builder never writes an old copy over it.
  window.addEventListener('focus', function () {
    if (!S.c || !S.c.id || !S.c.settings || S.c.settings.editor !== 'gutenberg') return;
    api('GET', 'courses/' + parseInt(S.c.id, 10)).then(function (d) { if (d && typeof d.content === 'string') S.c.content = d.content; }).catch(function () {});
  });

  function slugify(s) { return String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80); }

  /* Names for prerequisite courses and course files (ids only in settings). */
  function hydrate() {
    var pre = S.c.settings.prerequisites || [];
    if (pre.length) {
      fetch(B.rest + 'courses-lookup?exclude=' + S.c.id, { credentials: 'same-origin', headers: { 'X-WP-Nonce': B.nonce } }).then(function (r) { return r.json(); }).then(function (rows) {
        S.prereqNames = rows.filter(function (x) { return pre.map(Number).indexOf(x.id) !== -1; });
        if (S.step === 'additional') drawStep();
      });
    }
    if ((S.c.settings.attachments || []).length && window.wp && wp.media) {
      var q = wp.media.query({ post__in: S.c.settings.attachments, posts_per_page: 50 });
      q.more().then(function () { S.courseFiles = q.toJSON().map(function (f) { return { id: f.id, name: f.title || f.filename, size: f.filesizeHumanReadable || '' }; }); if (S.step === 'additional') drawStep(); });
    }
  }

  render();
  hydrate();
  var q0 = new URLSearchParams(window.location.search).get('step');
  if (q0 === 'curriculum' || q0 === 'additional') go(q0);
})();
