/* Yalla LMS blocks: Yalla courses (server-rendered grid) and the notification bell. */
(function (wp) {
  'use strict';
  if (!wp || !wp.blocks) return;
  var el = wp.element.createElement, __ = wp.i18n.__;
  var C = wp.components, BE = wp.blockEditor, SSR = wp.serverSideRender;
  wp.blocks.registerBlockType('yalla-lms/courses', {
    apiVersion: 2,
    title: __('Yalla courses', 'yalla-lms'),
    description: __('A grid of your courses.', 'yalla-lms'),
    icon: 'welcome-learn-more',
    category: 'widgets',
    attributes: { count: { type: 'number', default: 6 }, columns: { type: 'number', default: 3 }, category: { type: 'string', default: '' }, order: { type: 'string', default: 'newest' } },
    edit: function (p) {
      var a = p.attributes, set = p.setAttributes;
      return el('div', BE.useBlockProps(),
        el(BE.InspectorControls, null,
          el(C.PanelBody, { title: __('Courses', 'yalla-lms') },
            el(C.RangeControl, { label: __('Number of courses', 'yalla-lms'), min: 1, max: 24, value: a.count, onChange: function (v) { set({ count: v }); } }),
            el(C.RangeControl, { label: __('Columns', 'yalla-lms'), min: 1, max: 4, value: a.columns, onChange: function (v) { set({ columns: v }); } }),
            el(C.TextControl, { label: __('Category (slug)', 'yalla-lms'), value: a.category, onChange: function (v) { set({ category: v }); } }),
            el(C.SelectControl, { label: __('Order', 'yalla-lms'), value: a.order, options: [{ value: 'newest', label: __('Newest', 'yalla-lms') }, { value: 'popular', label: __('Most students', 'yalla-lms') }, { value: 'title', label: __('Title', 'yalla-lms') }], onChange: function (v) { set({ order: v }); } })
          )
        ),
        el(SSR, { block: 'yalla-lms/courses', attributes: a })
      );
    },
    save: function () { return null; }
  });
  wp.blocks.registerBlockType('yalla-lms/notifications', {
    apiVersion: 2,
    title: __('Yalla notification bell', 'yalla-lms'),
    description: __('The signed-in student’s notifications, with an unread count.', 'yalla-lms'),
    icon: 'bell',
    category: 'widgets',
    edit: function () { return el('div', BE.useBlockProps(), el(SSR, { block: 'yalla-lms/notifications' })); },
    save: function () { return null; }
  });
})(window.wp);
