/**
 * Exam page of a paid exam: a "Buy the exam" button in the locked box, when
 * the start screen didn't print one itself ([data-yx-pay]).
 */
(function () {
  'use strict';
  var cfg = window.yallaExamsPay;
  if (!cfg || !cfg.url) return;
  function add() {
    if (document.querySelector('[data-yx-pay]')) return;
    var box = document.querySelector('.yx-block');
    if (!box) return;
    var a = document.createElement('a');
    a.className = 'yl-lbtn pri';
    a.setAttribute('data-yx-pay', '');
    a.href = cfg.url;
    a.textContent = cfg.label;
    box.appendChild(a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
