/* Contact button admin: add / remove / reorder links and groups, live text preview. */
( function () {
	'use strict';
	var form = document.getElementById( 'wca-form' );
	if ( ! form ) {
		return;
	}
	var groupsBox = form.querySelector( '[data-groups]' );
	var uid = Date.now();
	/* A group or link index: digits, or n and digits for a new one; anything else becomes a new index. */
	function idx( v ) {
		v = String( v == null ? '' : v );
		return /^n?[0-9]{1,20}$/.test( v ) ? v : 'n' + uid++;
	}
	/* A copy of a <template>, with __G__ / __L__ filled in its attributes (the inputs' names); no HTML is parsed. */
	function tpl( id, g, l ) {
		var t = document.getElementById( id );
		var node = t && t.content && t.content.firstElementChild ? t.content.firstElementChild.cloneNode( true ) : null;
		if ( ! node ) {
			return document.createElement( 'div' );
		}
		var gi = idx( g ), li = idx( l || 0 );
		[ node ].concat( Array.prototype.slice.call( node.querySelectorAll( '*' ) ) ).forEach( function ( el ) {
			Array.prototype.slice.call( el.attributes ).forEach( function ( a ) {
				if ( a.value.indexOf( '__G__' ) !== -1 || a.value.indexOf( '__L__' ) !== -1 ) {
					el.setAttribute( a.name, a.value.split( '__G__' ).join( gi ).split( '__L__' ).join( li ) );
				}
			} );
		} );
		return node;
	}
	/* The icon for a choice: a copy of the server's own SVG in <template id="wca-icons">. */
	function iconFor( key ) {
		var box = document.getElementById( 'wca-icons' );
		var all = box && box.content ? box.content.querySelectorAll( '[data-icon]' ) : [];
		for ( var i = 0; i < all.length; i++ ) {
			if ( all[ i ].getAttribute( 'data-icon' ) === key ) {
				return all[ i ];
			}
		}
		return null;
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
			if ( window.confirm( form.getAttribute( 'data-confirm-group' ) || 'Remove this group and its links?' ) ) {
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
		} else if ( b.hasAttribute( 'data-wca-reset' ) && ! window.confirm( b.getAttribute( 'data-wca-reset' ) || 'Reset every setting of the contact button to the defaults?' ) ) {
			e.preventDefault();
		}
	} );
	form.addEventListener( 'change', function ( e ) {
		if ( e.target.matches( '.wca-row select' ) ) {
			var ico = e.target.closest( '[data-row]' ).querySelector( '.wca-ico' );
			var src = iconFor( e.target.value );
			if ( ico && src ) {
				ico.replaceChildren.apply( ico, Array.prototype.map.call( src.childNodes, function ( n ) { return n.cloneNode( true ); } ) );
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
