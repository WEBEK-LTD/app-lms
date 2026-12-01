/* Block editor: "Yalla LMS sign-in" — the sign-in card, rendered on the site by PHP. */
(function (wp) {
  'use strict';
  if (!wp || !wp.blocks || !wp.element) return;
  var el = wp.element.createElement;
  var L = window.yallaLoginBlock || {};
  var be = wp.blockEditor || wp.editor;
  var C = wp.components;
  wp.blocks.registerBlockType('yalla-lms/login', {
    apiVersion: 2,
    title: L.title,
    description: L.desc,
    category: 'widgets',
    icon: 'lock',
    attributes: { tab: { type: 'string', default: '' }, as: { type: 'string', default: '' } },
    supports: { html: false },
    edit: function (props) {
      var a = props.attributes;
      var blockProps = be.useBlockProps ? be.useBlockProps({ style: { padding: '24px', border: '1px dashed currentColor', borderRadius: '12px', textAlign: 'center' } }) : {};
      return el('div', blockProps,
        el(be.InspectorControls, null,
          el(C.PanelBody, { title: L.title },
            el(C.SelectControl, {
              label: L.open, value: a.tab,
              options: [{ label: L.signIn, value: '' }, { label: L.register, value: 'register' }],
              onChange: function (v) { props.setAttributes({ tab: v }); }
            }),
            el(C.ToggleControl, {
              label: L.instructor, checked: a.as === 'instructor',
              onChange: function (v) { props.setAttributes({ as: v ? 'instructor' : '', tab: v ? 'register' : a.tab }); }
            })
          )
        ),
        el('strong', null, L.title),
        el('p', { style: { margin: '6px 0 0', opacity: 0.7 } }, (a.tab === 'register' ? L.register : L.signIn) + (a.as === 'instructor' ? ' · ' + L.instructor : '')),
        el('p', { style: { margin: '6px 0 0', opacity: 0.7, fontSize: '13px' } }, L.preview)
      );
    },
    save: function () { return null; }
  });
})(window.wp);
