/* Block editor, translation mode: every call about this post carries ?yl_tr=<locale>, so it opens and
   saves the translation; automatic saves are skipped (they would write the original's draft copy). */
(function () {
  'use strict';
  var C = window.yallaTranslate || {};
  if (!window.wp || !wp.apiFetch || !C.post || !C.locale) return;
  var own = new RegExp('^/wp/v2/[a-z0-9_-]+/' + C.post + '(?:[/?]|$)');
  wp.apiFetch.use(function (options, next) {
    var path = options.path || '';
    if (/\/autosaves(?:[/?]|$)/.test(path) && path.indexOf('/' + C.post + '/') !== -1) {
      return Promise.resolve({});
    }
    if (own.test(path) && path.indexOf('yl_tr=') === -1) {
      options = Object.assign({}, options, { path: path + (path.indexOf('?') === -1 ? '?' : '&') + 'yl_tr=' + encodeURIComponent(C.locale) });
    }
    return next(options);
  });
  wp.domReady(function () {
    if (!wp.data || !wp.data.dispatch('core/notices')) return;
    wp.data.dispatch('core/notices').createNotice('info', C.notice || '', {
      isDismissible: false,
      id: 'yalla-translate',
      actions: C.back ? [{ label: C.backTx || 'Back', url: C.back }] : []
    });
  });
})();
