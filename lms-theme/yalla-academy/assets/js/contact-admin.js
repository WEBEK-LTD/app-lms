/* Contact button admin: add / remove / reorder links and groups, live text preview. */
( function () {
	'use strict';
	var form = document.getElementById( 'wca-form' );
	if ( ! form ) {
		return;
	}
	var groupsBox = form.querySelector( '[data-groups]' );
	var icons = {};
	try {
		icons = JSON.parse( document.getElementById( 'wca-icons' ).textContent );
	} catch ( e ) {}
	var uid = Date.now();
	function tpl( id, g, l ) {
		var html = document.getElementById( id ).innerHTML.split( '__G__' ).join( g ).split( '__L__' ).join( l || 0 );
		var d = document.createElement( 'div' );
		d.innerHTML = html.trim();
		return d.firstChild;
	}
	/* Inputs inside a group keep their group index in the name; read it from the title input. */
	function gIndex( group ) {
		var m = group.querySelector( '.wca-gtitle' ).name.match( /groups\]\[([^\]]+)\]/ );
		return m ? m[ 1 ] : 'n' + uid++;
	}
	form.addEventListener( 'click', function ( e ) {
		var b = e.target.closest( 'button' );
		if ( ! b ) {
			return;
		}
		var row = b.closest( '[data-row]' );
		var group = b.closest( '[data-group]' );
		if ( b.hasAttribute( 'data-add-row' ) ) {
			e.preventDefault();
			var r = tpl( 'wca-tpl-row', gIndex( group ), 'n' + uid++ );
			group.querySelector( '[data-rows]' ).appendChild( r );
			r.querySelector( 'input' ).focus();
		} else if ( b.hasAttribute( 'data-add-group' ) ) {
			e.preventDefault();
			var g = tpl( 'wca-tpl-group', 'n' + uid++ );
			groupsBox.appendChild( g );
			g.querySelector( '.wca-gtitle' ).focus();
		} else if ( b.hasAttribute( 'data-del' ) ) {
			e.preventDefault();
			row.remove();
		} else if ( b.hasAttribute( 'data-gdel' ) ) {
			e.preventDefault();
			if ( window.confirm( 'Remove this group and its links?' ) ) {
				group.remove();
			}
		} else if ( b.hasAttribute( 'data-up' ) && row.previousElementSibling ) {
			e.preventDefault();
			row.parentNode.insertBefore( row, row.previousElementSibling );
		} else if ( b.hasAttribute( 'data-down' ) && row.nextElementSibling ) {
			e.preventDefault();
			row.parentNode.insertBefore( row.nextElementSibling, row );
		} else if ( b.hasAttribute( 'data-gup' ) && group.previousElementSibling ) {
			e.preventDefault();
			groupsBox.insertBefore( group, group.previousElementSibling );
		} else if ( b.hasAttribute( 'data-gdown' ) && group.nextElementSibling ) {
			e.preventDefault();
			groupsBox.insertBefore( group.nextElementSibling, group );
		} else if ( b.hasAttribute( 'data-wca-reset' ) && ! window.confirm( 'Reset every setting of the contact button to the defaults?' ) ) {
			e.preventDefault();
		}
	} );
	form.addEventListener( 'change', function ( e ) {
		if ( e.target.matches( '.wca-row select' ) ) {
			var ico = e.target.closest( '[data-row]' ).querySelector( '.wca-ico' );
			if ( icons[ e.target.value ] ) {
				ico.innerHTML = icons[ e.target.value ];
			}
		}
	} );
	/* Live text preview. */
	var preview = form.querySelector( '[data-preview]' );
	form.addEventListener( 'input', function ( e ) {
		var k = e.target.getAttribute( 'data-live' );
		if ( ! k || ! preview ) {
			return;
		}
		var el = preview.querySelector( '[data-p="' + k + '"]' );
		if ( el ) {
			el.textContent = e.target.value;
		}
	} );
	/* Preview is static. */
	if ( preview ) {
		preview.addEventListener( 'click', function ( e ) {
			if ( e.target.closest( 'a,button' ) ) {
				e.preventDefault();
			}
		} );
	}
} )();
