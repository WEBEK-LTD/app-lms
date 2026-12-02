/* Floating contact button. */
( function () {
	'use strict';
	var root = document.querySelector( '[data-yac-fab]' );
	if ( ! root ) {
		return;
	}
	var btn = root.querySelector( '[data-yac-fab-toggle]' );
	var panel = root.querySelector( '.yac-fab__panel' );
	function set( open ) {
		panel.hidden = ! open;
		root.classList.toggle( 'is-open', open );
		btn.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
		if ( open ) {
			var first = panel.querySelector( 'a,button' );
			if ( first ) {
				first.focus( { preventScroll: true } );
			}
		}
	}
	btn.addEventListener( 'click', function () {
		set( panel.hidden );
	} );
	root.querySelector( '[data-yac-fab-close]' ).addEventListener( 'click', function () {
		set( false );
		btn.focus();
	} );
	document.addEventListener( 'keydown', function ( e ) {
		if ( 'Escape' === e.key && ! panel.hidden ) {
			set( false );
			btn.focus();
		}
	} );
	document.addEventListener( 'click', function ( e ) {
		if ( ! panel.hidden && ! root.contains( e.target ) ) {
			set( false );
		}
	} );
	/* Mobile: tapping the dimmed backdrop closes. */
	root.addEventListener( 'click', function ( e ) {
		if ( e.target === root && ! panel.hidden ) {
			set( false );
		}
	} );
} )();
