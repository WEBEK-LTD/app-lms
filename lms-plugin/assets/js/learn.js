/* Yalla LMS learning page and course page: enrol, mark complete, tabs,
 * lesson search, resume position and the mobile course-content drawer. */
(function () {
  'use strict';
  function sameSite(url) { var u; try { u = new URL(url, window.location.href); } catch (e) { return ''; } return u.origin === window.location.origin && /^https?:$/.test(u.protocol) ? u.href : ''; }
  var C = window.yallaLearn;
  if (!C) return;
  var T = C.i18n || {};

  function api(path, body) {
    return fetch(C.rest + path, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }

  /* -------------------------------------------- learner's light / dark switch */
  document.querySelectorAll('[data-yl-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var html = document.documentElement, cur = html.getAttribute('data-yl-theme');
      if (cur === 'auto') cur = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      var next = cur === 'light' ? 'dark' : 'light';
      html.setAttribute('data-yl-theme', next);
      try { localStorage.setItem('yl-learn-theme', JSON.stringify({ base: btn.getAttribute('data-base'), theme: next })); } catch (e) {}
    });
  });

  document.querySelectorAll('[data-yl-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = sameSite(btn.getAttribute('data-yl-copy'));
      if (!url || !navigator.clipboard) return;
      navigator.clipboard.writeText(url).then(function () { showToast(btn.getAttribute('data-done') || ''); }).catch(function () {});
    });
  });

  /* ------------------------------------------------------- course page */
  var course = document.querySelector('[data-yl-course]');
  if (course) {
    var cid = +course.getAttribute('data-yl-course');
    var msg = course.querySelector('.yl-cmsg');
    function say(t) { if (msg) { msg.textContent = t; msg.hidden = !t; } }
    var cbase = C.base || C.rest.replace(/learn\/$/, '');
    function cpost(path, body) {
      return fetch(cbase + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify(body || {}) })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
    }
    var rf = course.querySelector('[data-yl-review]');
    if (rf) rf.addEventListener('submit', function (e) {
      e.preventDefault(); var m = rf.querySelector('.yl-rmsg'), r = rf.querySelector('input[name=rating]:checked');
      if (!r) { m.textContent = T.pickStars || 'Choose 1 to 5 stars.'; return; }
      var btn = rf.querySelector('button'); btn.disabled = true;
      cpost('community/review', { course: cid, rating: +r.value, text: rf.text.value }).then(function (d) {
        btn.disabled = false; m.textContent = d.pending ? T.pending : T.thanks; if (!d.pending) setTimeout(function () { window.location.reload(); }, 700);
      }).catch(function (d) { btn.disabled = false; m.textContent = (d && d.message) || T.network; });
    });
    course.addEventListener('click', function (e) {
      var w = e.target.closest('[data-yl-wish]');
      if (w) { cpost('community/wish', { course: cid }).then(function (d) { w.classList.toggle('on', d.on); w.setAttribute('aria-pressed', d.on); say(''); }).catch(function (d) { say((d && d.message) || T.network); }); return; }
      var b = e.target.closest('[data-yl-enrol],[data-yl-retake],[data-yl-complete-course]');
      if (!b) return;
      if (b.hasAttribute('data-yl-enrol') && !document.body.classList.contains('logged-in')) { window.location.href = C.login; return; }
      if (b.getAttribute('data-yl-ask') && !window.confirm(b.getAttribute('data-yl-ask'))) return;
      var path = b.hasAttribute('data-yl-enrol') ? 'enrol' : (b.hasAttribute('data-yl-retake') ? 'retake' : 'complete-course');
      var label = b.textContent; b.disabled = true; b.textContent = T.working; say('');
      api(path, { course: cid }).then(function (d) {
        if (sameSite(d.redirect)) window.location.href = sameSite(d.redirect); else window.location.reload();
      }).catch(function (d) { b.disabled = false; b.textContent = label; say((d && d.message) || T.network); });
    });
  }

  /* ----------------------------------------------------- learning page */
  var L = document.querySelector('[data-yl-learn]');
  if (!L) return;
  document.documentElement.classList.add('yl-html-learn');
  var id = +L.getAttribute('data-id'), type = L.getAttribute('data-type');

  // Tabs.
  L.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-yl-tab]');
    if (tab) {
      var k = tab.getAttribute('data-yl-tab');
      L.querySelectorAll('[data-yl-tab]').forEach(function (t) { var on = t === tab; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
      L.querySelectorAll('[data-yl-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-yl-pane') !== k; });
    }
    if (e.target.closest('[data-yl-toggle-side]')) L.classList.toggle('side-open');
    if (e.target.closest('[data-yl-search-toggle]')) {
      var box = L.querySelector('.yl-lsearch'); box.hidden = !box.hidden;
      if (!box.hidden) box.querySelector('input').focus();
    }
    var locked = e.target.closest('.yl-ltopic li.locked a');
    if (locked) e.preventDefault();
  });

  // Lesson search.
  var search = L.querySelector('[data-yl-search]');
  if (search) {
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      L.querySelectorAll('.yl-ltopic').forEach(function (t) {
        var any = false;
        t.querySelectorAll('li').forEach(function (li) { var hit = !q || li.getAttribute('data-title').indexOf(q) !== -1; li.hidden = !hit; any = any || hit; });
        t.hidden = !any; if (q && any) t.open = true;
      });
    });
  }

  // Mark as complete.
  // All items done: complete the course (certificate, completion emails).
  var fin = L.querySelector('[data-yl-finish]');
  if (fin) {
    fin.addEventListener('click', function () {
      var label = fin.textContent; fin.disabled = true; fin.textContent = T.working;
      api('complete-course', { course: +L.getAttribute('data-course') }).then(function () {
        window.location.href = sameSite(L.getAttribute('data-course-url')) || window.location.href;
      }).catch(function (d) { fin.disabled = false; fin.textContent = label; showToast((d && d.message) || T.network); });
    });
  }
  var done = L.querySelector('[data-yl-complete]');
  if (done) {
    done.addEventListener('click', function () {
      if (done.disabled) return;
      var label = done.querySelector('span'); done.disabled = true; label.textContent = T.working;
      api('complete', { id: id, type: type }).then(function (d) {
        done.classList.add('done'); label.textContent = T.completed;
        L.querySelectorAll('[data-done]').forEach(function (x) { x.textContent = d.done; });
        L.querySelectorAll('[data-bar]').forEach(function (x) { x.style.width = Math.round(d.done * 100 / Math.max(1, d.total)) + '%'; });
        var ring = L.querySelector('[data-ring]'); if (ring) { var p = Math.floor(d.done * 100 / Math.max(1, d.total)); ring.style.setProperty('--p', p); ring.querySelector('[data-pct]').textContent = p + '%'; }
        var li = L.querySelector('.yl-ltopic li.on'); if (li) { li.classList.add('done'); li.querySelector('.st').innerHTML = '<svg width="14" height="14" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="m378-332 363-363q9-9 21.5-9t21.5 9q9 9 9 21.5t-9 21.5L399-267q-9 9-21 9t-21-9L175-449q-9-9-8.5-21.5T176-492q9-9 21.5-9t21.5 9l159 160Z"/></svg>';  // dom-sink-ok: static markup
        // The topic's own count and the "items left" line follow the lesson just finished.
        var tp = li && li.closest('.yl-ltopic');
        if (tp) {
          var all = tp.querySelectorAll('ol > li').length, fin2 = tp.querySelectorAll('ol > li.done').length, cnt = tp.querySelector('summary .c');
          if (cnt) cnt.textContent = fin2 + ' / ' + all;
          var lf = L.querySelector('[data-yl-left]');
          if (lf) { if (fin2 >= all) lf.textContent = lf.getAttribute('data-done-text'); else lf.textContent = lf.textContent.replace(/\d+/, String(all - fin2)); }
        }
      }
        if (d.course_completed) { showToast(T.courseDone); }
        else if (d.total && d.done >= d.total) { var fb = L.querySelector('[data-yl-finish-box]'); if (fb) fb.hidden = false; }
        if (d.auto && sameSite(d.next)) setTimeout(function () { window.location.href = sameSite(d.next); }, 900);
      }).catch(function (d) { done.disabled = false; label.textContent = T.complete; showToast((d && d.message) || T.network); });
    });
  }

  // Remember where the student stopped in the video.
  var video = L.querySelector('[data-yl-video-host] video');
  if (video && type === 'lesson' && document.body.classList.contains('logged-in')) {
    var key = 'yl-pos-' + id, last = 0;
    try { var saved = +localStorage.getItem(key); if (saved > 5) video.addEventListener('loadedmetadata', function f() { video.removeEventListener('loadedmetadata', f); if (saved < video.duration - 10) video.currentTime = saved; }); } catch (e) {}
    function keep(force) {
      var t = Math.floor(video.currentTime);
      try { localStorage.setItem(key, String(t)); } catch (e) {}
      if (force || Math.abs(t - last) >= 20) { last = t; api('position', { id: id, position: t }).catch(function () {}); }
    }
    video.addEventListener('timeupdate', function () { keep(false); });
    video.addEventListener('pause', function () { keep(true); });
    video.addEventListener('ended', function () {
      try { localStorage.removeItem(key); } catch (e) {}
      // Finishing the video counts as finishing the lesson.
      if (done && !done.disabled) done.click();
    });
  }

  /* Assignment submission: uploads, removal, submit, new attempt. */
  var sub = L.querySelector('[data-yl-sub]');
  var base = C.base || C.rest.replace(/learn\/$/, '');
  function post(url, body) {
    return fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': C.nonce }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); });
  }
  if (sub) {
    var aid = +sub.getAttribute('data-id'), max = +sub.getAttribute('data-max'), mb = +sub.getAttribute('data-mb');
    var exts = (sub.getAttribute('data-exts') || '').split(',').filter(Boolean);
    var form = sub.querySelector('[data-yl-sub-form]'), list = sub.querySelector('[data-yl-files]'), drop = sub.querySelector('[data-yl-drop]');
    var smsg = sub.querySelector('.yl-sub-msg');
    function ssay(t) { if (smsg) { smsg.textContent = t || ''; smsg.hidden = !t; } }
    function count() { return list ? list.querySelectorAll('li').length : 0; }
    function upload(file) {
      var ext = (file.name.split('.').pop() || '').toLowerCase();
      if (exts.length && exts.indexOf(ext) === -1) { ssay(file.name + ': ' + (T.badType || 'this file type isn’t allowed.')); return; }
      if (file.size > mb * 1048576) { ssay(file.name + ': ' + (T.tooBig || 'too large.')); return; }
      if (count() >= max) { ssay(T.maxFiles || 'You’ve reached the file limit.'); return; }
      var li = document.createElement('li'); li.className = 'up'; li.innerHTML = '<span></span><i class="yl-up-bar"></i>'; li.querySelector('span').textContent = file.name; list.appendChild(li);
      var fd = new FormData(); fd.append('file', file); fd.append('id', aid);
      fetch(base + 'assign/upload', { method: 'POST', credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce }, body: fd })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); })
        .then(function (d) { li.className = ''; li.setAttribute('data-id', d.id); li.innerHTML = '<span></span><button type="button" data-yl-rm>×</button>'; li.querySelector('[data-yl-rm]').setAttribute('aria-label', T.remove || 'Remove'); li.querySelector('span').textContent = d.name; ssay(''); }) // dom-sink-ok: static markup; the name is set with textContent
        .catch(function (d) { li.remove(); ssay((d && d.message) || T.network); });
    }
    if (drop) {
      var input = drop.querySelector('input[type=file]');
      drop.addEventListener('click', function () { input.click(); });
      drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
      input.addEventListener('change', function () { Array.prototype.forEach.call(input.files, upload); input.value = ''; });
      ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
      ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
      drop.addEventListener('drop', function (e) { Array.prototype.forEach.call(e.dataTransfer.files, upload); });
    }
    sub.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-yl-rm]'); if (rm) rm.closest('li').remove();
      var again = e.target.closest('[data-yl-resubmit]');
      if (again) { again.disabled = true; post(base + 'assign/start', { id: aid, 'new': 1 }).then(function () { window.location.reload(); }).catch(function (d) { again.disabled = false; ssay((d && d.message) || T.network); }); }
    });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (list && list.querySelector('li.up')) { ssay(T.waitUpload || 'Wait for the files to finish uploading.'); return; }
      var btn = form.querySelector('button[type=submit]'), label = btn.textContent; btn.disabled = true; btn.textContent = T.working;
      var ids = list ? Array.prototype.map.call(list.querySelectorAll('li[data-id]'), function (li) { return +li.getAttribute('data-id'); }) : [];
      post(base + 'assign/submit', { id: aid, answer: form.answer.value.replace(/\n/g, '<br>'), files: ids })
        .then(function () { window.location.reload(); })
        .catch(function (d) { btn.disabled = false; btn.textContent = label; ssay((d && d.message) || T.network); });
    });
  }

  /* Q&A on the learning page. */
  var qa = L.querySelector('[data-yl-qa]');
  if (qa) {
    var qcourse = +qa.getAttribute('data-course'), qitem = +qa.getAttribute('data-item'), loaded = false;
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function person(m) { return '<div class="yl-qa-by"><span class="yl-qa-av">' + esc((m.user || '?').charAt(0).toUpperCase()) + '</span><b>' + esc(m.user) + '</b>' + (m.instructor ? '<em>' + esc(T.instructor || 'Instructor') + '</em>' : '') + '<span>' + esc(m.ago) + '</span></div>'; }
    function draw(list) {
      if (!list.length) { qa.innerHTML = '<p class="yl-qa-empty">' + esc(T.noQuestions || 'No questions yet. Ask the first one.') + '</p>'; return; }
      qa.innerHTML = list.map(function (t) {
        return '<article class="yl-qa-t' + (t.status === 'answered' ? ' answered' : '') + '">' + person(t) + '<p>' + esc(t.body).replace(/\n/g, '<br>') + '</p>' +
          (t.replies.length ? '<div class="yl-qa-replies">' + t.replies.map(function (r) { return '<div class="yl-qa-r' + (r.instructor ? ' team' : '') + '">' + person(r) + '<p>' + esc(r.body).replace(/\n/g, '<br>') + '</p></div>'; }).join('') + '</div>' : '') +
          '<form class="yl-qa-reply" data-parent="' + esc(t.id) + '"><input name="body" placeholder="' + esc(T.reply || 'Write a reply') + '" aria-label="' + esc(T.reply || 'Write a reply') + '"><button type="submit">' + esc(T.send || 'Reply') + '</button></form></article>';
      }).join('');
    }
    function load() {
      fetch(base + 'community/qa?course=' + qcourse + '&item=' + qitem, { credentials: 'same-origin', headers: { 'X-WP-Nonce': C.nonce } })
        .then(function (r) { return r.json(); }).then(function (d) { if (Array.isArray(d)) draw(d); }).catch(function () {});
    }
    L.addEventListener('click', function (e) { var t = e.target.closest('[data-yl-tab="qa"]'); if (t && !loaded) { loaded = true; load(); } });
    function send(body, parent, btn) {
      btn.disabled = true;
      post(base + 'community/qa', { course: qcourse, item: qitem, body: body, parent: parent || 0 })
        .then(function (d) { btn.disabled = false; draw(d); })
        .catch(function (d) { btn.disabled = false; showToast((d && d.message) || T.network); });
    }
    var ask = L.querySelector('[data-yl-qa-ask]');
    ask.addEventListener('submit', function (e) { e.preventDefault(); var v = ask.body.value.trim(); if (!v) return; send(v, 0, ask.querySelector('button')); ask.body.value = ''; });
    qa.addEventListener('submit', function (e) {
      var f = e.target.closest('.yl-qa-reply'); if (!f) return; e.preventDefault();
      var v = f.body.value.trim(); if (v) send(v, +f.getAttribute('data-parent'), f.querySelector('button'));
    });
  }

  function showToast(t) {
    var el = document.createElement('div');
    el.className = 'yl-ltoast'; el.setAttribute('role', 'status'); el.textContent = t;
    el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99;padding:12px 18px;border-radius:12px;background:var(--pri);color:var(--pri-ink);font-weight:600;box-shadow:0 18px 40px -12px rgba(0,0,0,.5)';
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3200);
  }
})();
