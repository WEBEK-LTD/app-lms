/* Yalla Academy front-end: menu, language switcher, sliders, tabs, article progress/TOC, copy link. No dependencies. */
( function () {
	'use strict';

	var isRTL = document.documentElement.dir === 'rtl';

	/* Mobile menu */
	function initMenu() {
		var btn = document.querySelector( '.yac-menu-toggle' );
		var nav = document.getElementById( 'yac-nav' );
		if ( ! btn || ! nav ) {
			return;
		}
		btn.addEventListener( 'click', function () {
			var open = btn.getAttribute( 'aria-expanded' ) === 'true';
			btn.setAttribute( 'aria-expanded', open ? 'false' : 'true' );
			nav.classList.toggle( 'is-open', ! open );
			document.body.classList.toggle( 'yac-menu-open', ! open );
		} );
		document.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'Escape' && nav.classList.contains( 'is-open' ) ) {
				btn.click();
				btn.focus();
			}
		} );
	}

	/* Sliders: native scroll-snap track + prev/next buttons. */
	function initSliders( root ) {
		( root || document ).querySelectorAll( '[data-yac-slider]' ).forEach( function ( s ) {
			if ( s.dataset.yacReady ) {
				return;
			}
			s.dataset.yacReady = '1';
			var track = s.querySelector( '.yac-track' );
			var prev = s.querySelector( '[data-yac-prev]' );
			var next = s.querySelector( '[data-yac-next]' );
			if ( ! track ) {
				return;
			}
			function step() {
				var item = track.firstElementChild;
				if ( ! item ) {
					return track.clientWidth;
				}
				var gap = parseFloat( getComputedStyle( track ).columnGap || '20' ) || 20;
				return item.getBoundingClientRect().width + gap;
			}
			function update() {
				var max = track.scrollWidth - track.clientWidth - 2;
				var pos = Math.abs( track.scrollLeft );
				if ( prev ) {
					prev.disabled = pos <= 2;
				}
				if ( next ) {
					next.disabled = pos >= max;
				}
			}
			function go( dir ) {
				track.scrollBy( { left: ( isRTL ? -1 : 1 ) * dir * step(), behavior: 'smooth' } );
			}
			if ( prev ) {
				prev.addEventListener( 'click', function () { go( -1 ); } );
			}
			if ( next ) {
				next.addEventListener( 'click', function () { go( 1 ); } );
			}
			track.addEventListener( 'scroll', update, { passive: true } );
			window.addEventListener( 'resize', update );
			update();
		} );
	}

	/* Tabs (program parts). */
	function initTabs( root ) {
		( root || document ).querySelectorAll( '[data-yac-tabs]' ).forEach( function ( t ) {
			if ( t.dataset.yacReady ) {
				return;
			}
			t.dataset.yacReady = '1';
			var btns = t.querySelectorAll( '[role="tab"]' );
			btns.forEach( function ( b, i ) {
				b.addEventListener( 'click', function () { select( i ); } );
				b.addEventListener( 'keydown', function ( e ) {
					if ( e.key === 'ArrowRight' || e.key === 'ArrowLeft' ) {
						/* In right-to-left pages the next tab is on the left. */
						var fwd = ( e.key === 'ArrowRight' ) !== isRTL;
						var n = ( i + ( fwd ? 1 : -1 ) + btns.length ) % btns.length;
						select( n );
						btns[ n ].focus();
					}
				} );
			} );
			function select( i ) {
				btns.forEach( function ( b, j ) {
					var on = i === j;
					b.setAttribute( 'aria-selected', on ? 'true' : 'false' );
					b.tabIndex = on ? 0 : -1;
					var panel = document.getElementById( b.getAttribute( 'aria-controls' ) );
					if ( panel ) {
						panel.hidden = ! on;
					}
				} );
			}
		} );
	}

	/* Article: reading progress + active TOC item. */
	function initArticle() {
		var bar = document.querySelector( '.yac-progress span' );
		var article = document.querySelector( '.yac-prose' );
		var links = document.querySelectorAll( '.yac-toc a' );
		if ( ! article ) {
			return;
		}
		var heads = [];
		links.forEach( function ( a ) {
			var h = document.getElementById( decodeURIComponent( a.getAttribute( 'href' ).slice( 1 ) ) );
			if ( h ) {
				heads.push( { a: a, h: h } );
			}
		} );
		var ticking = false;
		function onScroll() {
			if ( ticking ) {
				return;
			}
			ticking = true;
			requestAnimationFrame( function () {
				ticking = false;
				var r = article.getBoundingClientRect();
				if ( bar ) {
					var total = r.height - window.innerHeight * 0.6;
					var pct = Math.min( 100, Math.max( 0, ( -r.top / Math.max( total, 1 ) ) * 100 ) );
					bar.style.width = pct + '%';
				}
				var current = null;
				heads.forEach( function ( x ) {
					if ( x.h.getBoundingClientRect().top < 140 ) {
						current = x;
					}
				} );
				heads.forEach( function ( x ) {
					x.a.classList.toggle( 'is-active', x === current );
				} );
			} );
		}
		window.addEventListener( 'scroll', onScroll, { passive: true } );
		onScroll();
	}

	/* Language switcher: header pill + floating list (menu button pattern). */
	function initLangSwitcher() {
		document.querySelectorAll( '[data-yac-lsw]' ).forEach( function ( box ) {
			var btn = box.querySelector( '.yac-lsw__btn' );
			var panel = box.querySelector( '.yac-lsw__panel' );
			if ( ! btn || ! panel ) {
				return;
			}
			var items = Array.prototype.slice.call( panel.querySelectorAll( '[role="menuitem"]' ) );
			function isOpen() {
				return btn.getAttribute( 'aria-expanded' ) === 'true';
			}
			function focusItem( i ) {
				if ( items.length ) {
					items[ ( i + items.length ) % items.length ].focus();
				}
			}
			function currentIndex() {
				for ( var i = 0; i < items.length; i++ ) {
					if ( items[ i ].getAttribute( 'aria-current' ) === 'true' ) {
						return i;
					}
				}
				return 0;
			}
			function open( focus ) {
				panel.hidden = false;
				btn.setAttribute( 'aria-expanded', 'true' );
				if ( focus === 'first' ) {
					focusItem( 0 );
				} else if ( focus === 'last' ) {
					focusItem( items.length - 1 );
				} else if ( focus ) {
					focusItem( currentIndex() );
				}
			}
			function close( returnFocus ) {
				if ( ! isOpen() ) {
					return;
				}
				panel.hidden = true;
				btn.setAttribute( 'aria-expanded', 'false' );
				if ( returnFocus ) {
					btn.focus();
				}
			}
			btn.addEventListener( 'click', function ( e ) {
				if ( isOpen() ) {
					close( false );
				} else {
					/* Keyboard clicks (Enter/Space) have detail 0: move focus into the list. */
					open( e.detail === 0 );
				}
			} );
			btn.addEventListener( 'keydown', function ( e ) {
				if ( e.key === 'ArrowDown' ) {
					e.preventDefault();
					open( 'current' );
				} else if ( e.key === 'ArrowUp' ) {
					e.preventDefault();
					open( 'last' );
				}
			} );
			panel.addEventListener( 'keydown', function ( e ) {
				var i = items.indexOf( document.activeElement );
				switch ( e.key ) {
					case 'ArrowDown':
						e.preventDefault();
						focusItem( i + 1 );
						break;
					case 'ArrowUp':
						e.preventDefault();
						focusItem( i - 1 );
						break;
					case 'Home':
						e.preventDefault();
						focusItem( 0 );
						break;
					case 'End':
						e.preventDefault();
						focusItem( items.length - 1 );
						break;
					case 'Escape':
						e.preventDefault();
						close( true );
						break;
					case 'Tab':
						close( false );
						break;
					default:
						/* Type-ahead on the code badge or English name. */
						if ( e.key.length === 1 && /\S/.test( e.key ) ) {
							var k = e.key.toLowerCase();
							for ( var j = 1; j <= items.length; j++ ) {
								var it = items[ ( i + j ) % items.length ];
								if ( ( it.textContent || '' ).trim().toLowerCase().indexOf( k ) === 0 || ( it.getAttribute( 'hreflang' ) || '' ).indexOf( k ) === 0 ) {
									it.focus();
									break;
								}
							}
						}
				}
			} );
			document.addEventListener( 'keydown', function ( e ) {
				if ( e.key === 'Escape' && isOpen() ) {
					close( box.contains( document.activeElement ) );
				}
			} );
			document.addEventListener( 'click', function ( e ) {
				if ( isOpen() && ! box.contains( e.target ) ) {
					close( false );
				}
			} );
			box.addEventListener( 'focusout', function ( e ) {
				if ( isOpen() && e.relatedTarget && ! box.contains( e.relatedTarget ) ) {
					close( false );
				}
			} );
		} );

		/* Mobile: the round language button opens the menu at the language grid. */
		var mbtn = document.querySelector( '[data-yac-lang-open]' );
		var toggle = document.querySelector( '.yac-menu-toggle' );
		var nav = document.getElementById( 'yac-nav' );
		var grid = document.getElementById( 'yac-nav-langs' );
		if ( mbtn && toggle && nav && grid ) {
			mbtn.addEventListener( 'click', function () {
				if ( ! nav.classList.contains( 'is-open' ) ) {
					toggle.click();
				}
				mbtn.setAttribute( 'aria-expanded', 'true' );
				var target = grid.querySelector( '[aria-current="true"]' ) || grid.querySelector( 'a' );
				/* The menu fades in (visibility transition): focus once it can take focus. */
				setTimeout( function () {
					grid.scrollIntoView( { block: 'end' } );
					if ( target ) {
						target.focus( { preventScroll: true } );
					}
				}, 60 );
			} );
			toggle.addEventListener( 'click', function () {
				if ( toggle.getAttribute( 'aria-expanded' ) !== 'true' ) {
					mbtn.setAttribute( 'aria-expanded', 'false' );
				}
			} );
		}
	}

	/* Copy link button. */
	function initCopy() {
		document.addEventListener( 'click', function ( e ) {
			var b = e.target.closest( '[data-yac-copy]' );
			if ( ! b || ! navigator.clipboard ) {
				return;
			}
			navigator.clipboard.writeText( b.getAttribute( 'data-yac-copy' ) ).then( function () {
				b.classList.add( 'is-copied' );
				setTimeout( function () { b.classList.remove( 'is-copied' ); }, 1600 );
			} );
		} );
	}

	/* Keep the header cart count in sync after AJAX add-to-cart (WooCommerce fragments). */
	function initCart() {
		if ( window.jQuery ) {
			window.jQuery( document.body ).on( 'added_to_cart removed_from_cart wc_fragments_refreshed', function () {} );
		}
	}

	function init( root ) {
		initSliders( root );
		initTabs( root );
	}

	document.addEventListener( 'DOMContentLoaded', function () {
		initMenu();
		initLangSwitcher();
		init( document );
		initArticle();
		initCopy();
		initCart();
	} );

	/* Elementor editor: re-init widgets when they render. */
	window.addEventListener( 'elementor/frontend/init', function () {
		if ( window.elementorFrontend && window.elementorFrontend.hooks ) {
			window.elementorFrontend.hooks.addAction( 'frontend/element_ready/global', function ( $scope ) {
				init( $scope[ 0 ] );
			} );
		}
	} );
	window.YAC = { init: init };
}() );
