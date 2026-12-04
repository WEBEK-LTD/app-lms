/* Yalla Editor in the WordPress block editor: a panel in the page settings
   to open the page in Yalla Editor, or (for a page built there) to show the
   page's own content again. */
(function (wp) {
  'use strict';
  var G = window.yallaEditorGb;
  if (!G || !wp || !wp.plugins || !wp.element) return;
  var el = wp.element.createElement, useState = wp.element.useState;
  var __ = function (s) { return wp.i18n.__(s, 'yalla'); };
  var Panel = (wp.editor && wp.editor.PluginDocumentSettingPanel) || (wp.editPost && wp.editPost.PluginDocumentSettingPanel);
  var C = wp.components;
  if (!Panel || !C) return;

  function YallaEditorPanel() {
    var st = useState(!!G.built), built = st[0], setBuilt = st[1];
    var busy = useState(false), isBusy = busy[0], setBusy = busy[1];
    var data = wp.data;

    function open() {
      var editor = data.select('core/editor');
      var dispatch = data.dispatch('core/editor');
      // A new page is saved first, so it has somewhere to open.
      if (editor.isEditedPostNew() || editor.isEditedPostDirty()) {
        setBusy(true);
        if (!editor.getEditedPostAttribute('title')) dispatch.editPost({ title: __('Untitled page', 'yalla') });
        Promise.resolve(dispatch.savePost()).then(function () { window.location.href = G.url; }, function () { setBusy(false); });
        return;
      }
      window.location.href = G.url;
    }
    function back() {
      if (!window.confirm(__('Show the page’s own content instead of its Yalla Editor layout? The layout is kept.', 'yalla'))) return;
      setBusy(true);
      wp.apiFetch({ path: '/yalla-editor/v1/mode', method: 'POST', data: { post: G.post, on: false } })
        .then(function () { setBuilt(false); setBusy(false); })
        .catch(function () { setBusy(false); });
    }

    var kids = [];
    if (!G.licensed) {
      kids.push(el('p', { key: 'l' }, G.locked));
    } else {
      if (built) kids.push(el('p', { key: 'n' }, __('This page shows its Yalla Editor layout. What you write here is not shown.', 'yalla')));
      kids.push(el(C.Button, { key: 'o', variant: 'primary', isBusy: isBusy, disabled: isBusy, onClick: open, style: { width: '100%', justifyContent: 'center' } }, __('Edit with Yalla Editor', 'yalla')));
      if (built) kids.push(el(C.Button, { key: 'b', variant: 'link', isDestructive: true, disabled: isBusy, onClick: back, style: { marginTop: '10px' } }, __('Show the page’s own content instead', 'yalla')));
    }
    return el(Panel, { name: 'yalla-editor', title: __('Yalla Editor', 'yalla'), className: 'yalla-editor-panel' }, kids);
  }

  wp.plugins.registerPlugin('yalla-editor', { render: YallaEditorPanel, icon: null });
})(window.wp);
