/**
 * The "Yalla Exams" block: pick what it shows, set it up in the side panel,
 * and see it drawn by the server (the same renderer as on the site).
 */
(function (wp, data) {
	'use strict';
	if (!wp || !wp.blocks || !data) { return; }
	var el = wp.element.createElement;
	var __ = wp.i18n.__;
	var C = wp.components;
	var BE = wp.blockEditor;
	var SSR = wp.serverSideRender;
	var byKey = {};
	data.widgets.forEach(function (w) { byKey[w.key] = w; });

	function value(settings, f) {
		return Object.prototype.hasOwnProperty.call(settings, f.id) ? String(settings[f.id]) : String(f.default === undefined || f.default === null ? '' : f.default);
	}

	function shown(settings, f, fields) {
		if (!f.show_if) { return true; }
		return Object.keys(f.show_if).every(function (k) {
			var dep = fields.filter(function (x) { return x.id === k; })[0];
			var have = dep ? value(settings, dep) : '';
			return f.show_if[k].indexOf(have) >= 0;
		});
	}

	function field(f, settings, set) {
		var v = value(settings, f);
		var change = function (nv) { var o = Object.assign({}, settings); o[f.id] = nv; set(o); };
		if (f.type === 'select') {
			return el(C.SelectControl, { key: f.id, label: f.label, value: v, options: f.options || [], onChange: change, __nextHasNoMarginBottom: true });
		}
		if (f.type === 'switch') {
			return el(C.ToggleControl, { key: f.id, label: f.label, checked: v === 'yes', onChange: function (on) { change(on ? 'yes' : ''); }, __nextHasNoMarginBottom: true });
		}
		if (f.type === 'number') {
			return el(C.TextControl, { key: f.id, type: 'number', label: f.label, value: v, min: f.min, max: f.max, onChange: change, __nextHasNoMarginBottom: true });
		}
		return el(C.TextControl, { key: f.id, label: f.label, value: v, onChange: change, __nextHasNoMarginBottom: true });
	}

	wp.blocks.registerBlockType('yalla-exams/widget', {
		edit: function (props) {
			var a = props.attributes;
			var w = byKey[a.widget] || data.widgets[0];
			var settings = a.settings || {};
			var set = function (o) { props.setAttributes({ settings: o }); };
			var blockProps = BE.useBlockProps ? BE.useBlockProps() : {};
			var panel = el(BE.InspectorControls, null,
				el(C.PanelBody, { title: __('Shows', 'yalla-exams'), initialOpen: true },
					el(C.SelectControl, {
						label: __('What the block shows', 'yalla-exams'),
						value: w.key,
						options: data.widgets.map(function (x) { return { value: x.key, label: x.title }; }),
						onChange: function (k) { props.setAttributes({ widget: k, settings: {} }); },
						__nextHasNoMarginBottom: true
					})
				),
				el(C.PanelBody, { title: w.title, initialOpen: true },
					w.fields.filter(function (f) { return shown(settings, f, w.fields); }).map(function (f) { return field(f, settings, set); })
				)
			);
			return el('div', blockProps, panel,
				el(SSR, { block: 'yalla-exams/widget', attributes: { widget: w.key, settings: settings } })
			);
		},
		save: function () { return null; }
	});
})(window.wp, window.yallaExamsBlock);
