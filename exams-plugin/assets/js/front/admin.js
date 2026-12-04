/**
 * Yalla Exams admin screens of the public surfaces (exam popups, exam chains,
 * exam requests): fields shown only for some choices, confirmations, and the
 * chain's exam list. Text only goes in with textContent.
 */
( function () {
	'use strict';

	/* --------------------------------------------- fields shown if … */

	function value( form, key ) {
		var els = form.querySelectorAll( '[name="s[' + key + ']"], [name="s[' + key + '][]"]' );
		var v = null;
		Array.prototype.forEach.call( els, function ( e ) {
			if ( 'radio' === e.type ) {
				if ( e.checked ) {
					v = e.value;
				}
			} else if ( 'checkbox' === e.type ) {
				if ( 'switch' === e.getAttribute( 'role' ) ) {
					v = e.checked;
				}
			} else if ( 'hidden' !== e.type && null === v ) {
				v = e.value;
			}
		} );
		return v;
	}

	function showIf( form ) {
		Array.prototype.forEach.call( form.querySelectorAll( '[data-ye-show-if]' ), function ( row ) {
			var want = {};
			try {
				want = JSON.parse( row.getAttribute( 'data-ye-show-if' ) ) || {};
			} catch ( e ) {
				want = {};
			}
			var ok = true;
			Object.keys( want ).forEach( function ( k ) {
				var v = value( form, k );
				var w = want[ k ];
				if ( null === v ) {
					return;
				}
				if ( Array.isArray( w ) ) {
					if ( -1 === w.map( String ).indexOf( String( v ) ) ) {
						ok = false;
					}
				} else if ( 'boolean' === typeof w ) {
					if ( !! v !== w ) {
						ok = false;
					}
				} else if ( String( v ) !== String( w ) ) {
					ok = false;
				}
			} );
			row.hidden = ! ok;
		} );
	}

	Array.prototype.forEach.call( document.querySelectorAll( '[data-yxa-showif]' ), function ( f ) {
		f.addEventListener( 'change', function () {
			showIf( f );
		} );
		showIf( f );
	} );

	/* --------------------------------------------------- confirmations */

	document.addEventListener( 'click', function ( e ) {
		var b = e.target.closest ? e.target.closest( '[data-yxa-ask]' ) : null;
		if ( b && ! window.confirm( String( b.getAttribute( 'data-yxa-ask' ) || '' ) ) ) {
			e.preventDefault();
		}
	} );

	/* ------------------------------------------------- the chain's exams */

	Array.prototype.forEach.call( document.querySelectorAll( '[data-yxa-chain]' ), function ( list ) {
		var form = list.closest( 'form' );
		var tpl = form ? form.querySelector( 'template[data-yxa-chain-tpl]' ) : null;
		var pick = form ? form.querySelector( '[data-yxa-pick]' ) : null;
		var add = form ? form.querySelector( '[data-yxa-add]' ) : null;
		var empty = null;

		function draw() {
			var items = list.querySelectorAll( '.yxa-chain-i' );
			Array.prototype.forEach.call( items, function ( li, i ) {
				var n = li.querySelector( '.yxa-chain-n' );
				if ( n ) {
					n.textContent = String( i + 1 );
				}
				var up = li.querySelector( '[data-yxa-mv="-1"]' );
				var down = li.querySelector( '[data-yxa-mv="1"]' );
				if ( up ) {
					up.disabled = 0 === i;
				}
				if ( down ) {
					down.disabled = items.length - 1 === i;
				}
			} );
			if ( ! items.length ) {
				if ( ! empty ) {
					empty = document.createElement( 'li' );
					empty.className = 'yxa-chain-empty';
					empty.textContent = String( list.getAttribute( 'data-empty' ) || '' );
				}
				list.appendChild( empty );
			} else if ( empty && empty.parentNode ) {
				empty.parentNode.removeChild( empty );
			}
		}

		list.addEventListener( 'click', function ( e ) {
			var b = e.target.closest( 'button' );
			if ( ! b ) {
				return;
			}
			var li = b.closest( '.yxa-chain-i' );
			if ( b.hasAttribute( 'data-yxa-rm' ) ) {
				var focus = li.nextElementSibling || li.previousElementSibling;
				li.parentNode.removeChild( li );
				draw();
				if ( focus && focus.querySelector( '[data-yxa-rm]' ) ) {
					focus.querySelector( '[data-yxa-rm]' ).focus();
				} else if ( pick ) {
					pick.focus();
				}
			} else if ( b.hasAttribute( 'data-yxa-mv' ) ) {
				var up = '-1' === b.getAttribute( 'data-yxa-mv' );
				var other = up ? li.previousElementSibling : li.nextElementSibling;
				if ( other && other.classList.contains( 'yxa-chain-i' ) ) {
					list.insertBefore( up ? li : other, up ? other : li );
					draw();
					if ( ! b.disabled ) {
						b.focus();
					} else {
						var twin = li.querySelector( '[data-yxa-mv="' + ( up ? '1' : '-1' ) + '"]' );
						if ( twin ) {
							twin.focus();
						}
					}
				}
			}
		} );

		if ( tpl && pick && add ) {
			add.hidden = false;
			add.addEventListener( 'click', function () {
				var id = parseInt( pick.value, 10 ) || 0;
				if ( ! id ) {
					pick.focus();
					return;
				}
				var frag = tpl.content.cloneNode( true );
				var li = frag.querySelector( '.yxa-chain-i' );
				li.querySelector( 'input' ).value = String( id );
				li.querySelector( '.yxa-chain-t' ).textContent = pick.options[ pick.selectedIndex ].textContent;
				list.appendChild( li );
				pick.value = '';
				draw();
				pick.focus();
			} );
		}
		draw();
	} );
}() );
