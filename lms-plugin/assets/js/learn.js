/* Yalla LMS learning page and course page: enrol, mark complete, tabs,
 * lesson search, resume position and the mobile course-content drawer. */
(function () {
  'use strict';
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

  /* ------------------------------------------------------- course page */
  var course = document.querySelector('[data-yl-course]');
  if (course) {
    var cid = +course.getAttribute('data-yl-course');
    var msg = course.querySelector('.yl-cmsg');
    function say(t) { if (msg) { msg.textContent = t; msg.hidden = !t; } }
    course.addEventListener('click', function (e) {
      var b = e.target.closest('[data-yl-enrol],[data-yl-retake],[data-yl-complete-course]');
      if (!b) return;
      if (b.hasAttribute('data-yl-enrol') && !document.body.classList.contains('logged-in')) { window.location.href = C.login; return; }
      var path = b.hasAttribute('data-yl-enrol') ? 'enrol' : (b.hasAttribute('data-yl-retake') ? 'retake' : 'complete-course');
      var label = b.textContent; b.disabled = true; b.textContent = T.working; say('');
      api(path, { course: cid }).then(function (d) {
        if (d.redirect) window.location.href = d.redirect; else window.location.reload();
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
        var li = L.querySelector('.yl-ltopic li.on'); if (li) { li.classList.add('done'); li.querySelector('.st').innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'; }
        if (d.course_completed) { showToast(T.courseDone); }
        if (d.auto && d.next) setTimeout(function () { window.location.href = d.next; }, 900);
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

  function showToast(t) {
    var el = document.createElement('div');
    el.className = 'yl-ltoast'; el.setAttribute('role', 'status'); el.textContent = t;
    el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99;padding:12px 18px;border-radius:12px;background:var(--pri);color:var(--pri-ink);font-weight:600;box-shadow:0 18px 40px -12px rgba(0,0,0,.5)';
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3200);
  }
})();
