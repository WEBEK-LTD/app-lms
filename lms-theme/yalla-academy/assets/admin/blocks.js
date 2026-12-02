/**
 * ADA blocks: Key takeaways, FAQ. Rendered on the server; the editor shows simple list editors.
 */
( function ( wp ) {
	'use strict';
	var el = wp.element.createElement;
	var C = wp.components;
	var be = wp.blockEditor;
	var __ = wp.i18n.__;
	var useBlockProps = be.useBlockProps;

	function crest() {
		return el( 'svg', { viewBox: '0 0 24 24', width: 24, height: 24 }, el( 'path', { d: 'M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z', fill: '#0A2A47' } ), el( 'path', { d: 'M15 6h2.5v11H15z', fill: '#D4202B' } ) );
	}

	function ListEditor( props ) {
		var items = props.items;
		function update( i, v ) {
			var next = items.slice();
			next[ i ] = v;
			props.onChange( next );
		}
		function remove( i ) {
			var next = items.slice();
			next.splice( i, 1 );
			props.onChange( next.length ? next : [ props.empty() ] );
		}
		return el( 'div', { className: 'yac-blk__list' },
			items.map( function ( item, i ) {
				return el( 'div', { key: i, className: 'yac-blk__row' },
					props.renderItem( item, function ( v ) { update( i, v ); }, i ),
					el( C.Button, { isDestructive: true, variant: 'tertiary', onClick: function () { remove( i ); }, label: __( 'Remove', 'yalla' ), icon: 'no-alt' } )
				);
			} ),
			el( C.Button, { variant: 'secondary', onClick: function () { props.onChange( items.concat( [ props.empty() ] ) ); } }, props.addLabel )
		);
	}

	wp.blocks.registerBlockType( 'yac/key-takeaways', {
		apiVersion: 2,
		title: __( 'Key takeaways', 'yalla' ),
		description: __( 'A short summary box shown near the top of the article.', 'yalla' ),
		category: 'yac',
		icon: crest,
		keywords: [ 'summary', 'tldr', 'points' ],
		attributes: {
			title: { type: 'string', default: 'Key takeaways' },
			items: { type: 'array', default: [ '' ] },
		},
		edit: function ( p ) {
			return el( 'div', useBlockProps( { className: 'yac-blk yac-blk--takeaways' } ),
				el( 'div', { className: 'yac-blk__head' }, el( 'b', null, 'KEY TAKEAWAYS · ADA' ), el( 'span', null, __( 'Shown as a highlighted box', 'yalla' ) ) ),
				el( C.TextControl, { label: __( 'Box title', 'yalla' ), value: p.attributes.title, onChange: function ( v ) { p.setAttributes( { title: v } ); } } ),
				el( ListEditor, {
					items: p.attributes.items,
					empty: function () { return ''; },
					addLabel: __( '+ Add point', 'yalla' ),
					onChange: function ( v ) { p.setAttributes( { items: v } ); },
					renderItem: function ( item, set, i ) {
						return el( C.TextControl, { value: item, placeholder: __( 'Point', 'yalla' ) + ' ' + ( i + 1 ), onChange: set } );
					},
				} )
			);
		},
		save: function () {
			return null;
		},
	} );

	wp.blocks.registerBlockType( 'yac/faq', {
		apiVersion: 2,
		title: __( 'FAQ', 'yalla' ),
		description: __( 'Questions and answers. Adds FAQ structured data for Google automatically.', 'yalla' ),
		category: 'yac',
		icon: crest,
		keywords: [ 'faq', 'questions', 'schema' ],
		attributes: {
			title: { type: 'string', default: 'Frequently asked questions' },
			items: { type: 'array', default: [ { q: '', a: '' } ] },
		},
		edit: function ( p ) {
			return el( 'div', useBlockProps( { className: 'yac-blk yac-blk--faq' } ),
				el( 'div', { className: 'yac-blk__head' }, el( 'b', null, 'FAQ · ADA' ), el( 'span', null, __( 'Adds FAQ schema automatically', 'yalla' ) ) ),
				el( C.TextControl, { label: __( 'Section heading (leave empty to hide)', 'yalla' ), value: p.attributes.title, onChange: function ( v ) { p.setAttributes( { title: v } ); } } ),
				el( ListEditor, {
					items: p.attributes.items,
					empty: function () { return { q: '', a: '' }; },
					addLabel: __( '+ Add question', 'yalla' ),
					onChange: function ( v ) { p.setAttributes( { items: v } ); },
					renderItem: function ( item, set ) {
						return el( 'div', { className: 'yac-blk__qa' },
							el( C.TextControl, { label: __( 'Question', 'yalla' ), value: item.q, onChange: function ( v ) { set( { q: v, a: item.a } ); } } ),
							el( C.TextareaControl, { label: __( 'Answer', 'yalla' ), value: item.a, rows: 3, onChange: function ( v ) { set( { q: item.q, a: v } ); } } )
						);
					},
				} )
			);
		},
		save: function () {
			return null;
		},
	} );
}( window.wp ) );
