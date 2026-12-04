/**
 * Yalla Exams: behaviour of the public surfaces. Every surface works without
 * it (lists show every row, tabs show every panel, flashcards show both
 * sides); this script adds pages, search, tabs, tooltips, the answers window,
 * the flashcard deck, the request form's questions and the exam popups.
 *
 * Surfaces added later (the Yalla Editor preview, blocks) are picked up by a
 * MutationObserver. Text only ever goes in with textContent; addresses go
 * through safeUrl().
 */
( function () {
	'use strict';

	var CFG = window.yallaExamsFront || {};
	var I18N = window.wp && window.wp.i18n ? window.wp.i18n : null;
	var D = 'yalla-exams';
	var SVGNS = 'http://www.w3.org/2000/svg';
	var bound = typeof WeakSet === 'function' ? new WeakSet() : null;
	var RTL = 'rtl' === document.documentElement.getAttribute( 'dir' ) || !! CFG.rtl;

	function __( s ) {
		return I18N ? I18N.__( s, D ) : s;
	}
	function _n( one, many, n ) {
		return I18N ? I18N._n( one, many, n, D ) : ( 1 === n ? one : many );
	}
	function sprintf( f ) {
		var args = Array.prototype.slice.call( arguments, 1 );
		if ( I18N ) {
			return I18N.sprintf.apply( null, [ f ].concat( args ) );
		}
		var i = 0;
		return String( f ).replace( /%(\d+\$)?[sd]/g, function ( m, pos ) {
			return String( pos ? args[ parseInt( pos, 10 ) - 1 ] : args[ i++ ] );
		} );
	}

	/** Once per element. */
	function once( el ) {
		if ( bound ) {
			if ( bound.has( el ) ) {
				return false;
			}
			bound.add( el );
			return true;
		}
		if ( el.yxBound ) {
			return false;
		}
		el.yxBound = true;
		return true;
	}

	/** An element with a class and text (text only). */
	function make( tag, cls, text ) {
		var el = document.createElement( tag );
		if ( cls ) {
			el.className = cls;
		}
		if ( null !== text && undefined !== text && '' !== text ) {
			el.textContent = String( text );
		}
		return el;
	}

	/** An icon from the localized path data. */
	function icon( name, size ) {
		var paths = CFG.icons && CFG.icons[ name ] ? CFG.icons[ name ] : [];
		var svg = document.createElementNS( SVGNS, 'svg' );
		var s = String( size || 18 );
		svg.setAttribute( 'class', 'yl-ic' );
		svg.setAttribute( 'width', s );
		svg.setAttribute( 'height', s );
		svg.setAttribute( 'viewBox', '0 -960 960 960' );
		svg.setAttribute( 'fill', 'currentColor' );
		svg.setAttribute( 'aria-hidden', 'true' );
		svg.setAttribute( 'focusable', 'false' );
		paths.forEach( function ( d ) {
			var p = document.createElementNS( SVGNS, 'path' );
			p.setAttribute( 'd', String( d ) );
			svg.appendChild( p );
		} );
		return svg;
	}

	/** An address on this site (http or https), or ''. */
	function safeUrl( u ) {
		try {
			var x = new URL( String( u ), window.location.href );
			if ( ( 'http:' === x.protocol || 'https:' === x.protocol ) && x.origin === window.location.origin ) {
				return x.href;
			}
		} catch ( e ) {}
		return '';
	}

	function store( kind ) {
		try {
			var s = window[ kind ];
			var k = '__yx';
			s.setItem( k, '1' );
			s.removeItem( k );
			return s;
		} catch ( e ) {
			return null;
		}
	}

	function cookie( name ) {
		var parts = document.cookie ? document.cookie.split( '; ' ) : [];
		for ( var i = 0; i < parts.length; i++ ) {
			var eq = parts[ i ].indexOf( '=' );
			if ( parts[ i ].slice( 0, eq ) === name ) {
				return decodeURIComponent( parts[ i ].slice( eq + 1 ) );
			}
		}
		return '';
	}

	/** A REST call under yalla-exams/v1/front/. */
	function api( path, opts ) {
		opts = opts || {};
		var headers = { Accept: 'application/json' };
		if ( CFG.nonce ) {
			headers[ 'X-WP-Nonce' ] = CFG.nonce;
		}
		if ( opts.body ) {
			headers[ 'Content-Type' ] = 'application/json';
		}
		var url = safeUrl( String( CFG.rest || '' ) + path );
		if ( ! url ) {
			return Promise.reject( new Error( 'url' ) );
		}
		return window.fetch( url, {
			method: opts.method || 'GET',
			credentials: 'same-origin',
			headers: headers,
			body: opts.body ? JSON.stringify( opts.body ) : undefined,
		} ).then( function ( r ) {
			return r.json().then( function ( data ) {
				if ( ! r.ok ) {
					var err = new Error( data && data.message ? String( data.message ) : __( 'That didn’t work. Try again.' ) );
					throw err;
				}
				return data;
			} );
		} );
	}

	function shuffle( list ) {
		for ( var i = list.length - 1; i > 0; i-- ) {
			var j = Math.floor( Math.random() * ( i + 1 ) );
			var t = list[ i ];
			list[ i ] = list[ j ];
			list[ j ] = t;
		}
		return list;
	}

	/* ------------------------------------------------ lists: search, pages */

	/** The element after a list (or its table wrapper) that matches sel. */
	function after( list, sel ) {
		var el = list.parentElement && list.parentElement.classList.contains( 'yxf-tbl-wrap' ) ? list.parentElement : list;
		var n = el.nextElementSibling;
		while ( n ) {
			if ( n.matches( sel ) ) {
				return n;
			}
			if ( n.matches( '[data-yx-list], .yxf-tbl-wrap' ) ) {
				return null;
			}
			n = n.nextElementSibling;
		}
		return null;
	}

	function initList( list ) {
		var root = list.closest( '[data-yx]' ) || list.parentElement;
		var items = Array.prototype.slice.call( list.querySelectorAll( '[data-yx-item]' ) );
		var per = parseInt( list.getAttribute( 'data-per' ) || '0', 10 ) || 0;
		var pager = after( list, '[data-yx-pager]' );
		var none = root.querySelector( '[data-yx-none]' );
		var search = root.querySelector( '[data-yx-search]' );
		var chips = Array.prototype.slice.call( root.querySelectorAll( '[data-yx-cat]' ) );
		var state = { q: '', cat: '', page: 1 };

		function matches( it ) {
			if ( state.q && -1 === String( it.getAttribute( 'data-title' ) || it.textContent.toLowerCase() ).indexOf( state.q ) ) {
				return false;
			}
			if ( state.cat ) {
				var cats = String( it.getAttribute( 'data-cats' ) || '' ).split( ' ' );
				if ( -1 === cats.indexOf( state.cat ) ) {
					return false;
				}
			}
			return true;
		}

		function pageButton( label, page, opts ) {
			var b = make( 'button', '', opts.icon ? '' : label );
			b.type = 'button';
			if ( opts.icon ) {
				b.appendChild( icon( opts.icon, 16 ) );
				b.setAttribute( 'aria-label', label );
			}
			if ( opts.current ) {
				b.setAttribute( 'aria-current', 'page' );
			}
			b.disabled = !! opts.disabled;
			b.addEventListener( 'click', function () {
				state.page = page;
				draw();
				var top = root.getBoundingClientRect().top;
				if ( top < 0 ) {
					root.scrollIntoView( { block: 'start', behavior: 'smooth' } );
				}
			} );
			return b;
		}

		function drawPager( pages ) {
			if ( ! pager ) {
				return;
			}
			while ( pager.firstChild ) {
				pager.removeChild( pager.firstChild );
			}
			pager.hidden = pages < 2;
			if ( pages < 2 ) {
				return;
			}
			pager.appendChild( pageButton( __( 'Previous page' ), state.page - 1, { icon: RTL ? 'arrow-right' : 'arrow-left', disabled: 1 === state.page } ) );
			var shown = [];
			for ( var p = 1; p <= pages; p++ ) {
				if ( 1 === p || pages === p || Math.abs( p - state.page ) <= 1 ) {
					shown.push( p );
				}
			}
			var last = 0;
			shown.forEach( function ( p ) {
				if ( p - last > 1 ) {
					var gap = make( 'span', '', '…' );
					gap.setAttribute( 'aria-hidden', 'true' );
					gap.style.alignSelf = 'center';
					pager.appendChild( gap );
				}
				var b = pageButton( String( p ), p, { current: p === state.page } );
				b.setAttribute( 'aria-label', sprintf( __( 'Page %d' ), p ) );
				pager.appendChild( b );
				last = p;
			} );
			pager.appendChild( pageButton( __( 'Next page' ), state.page + 1, { icon: RTL ? 'arrow-left' : 'arrow-right', disabled: pages === state.page } ) );
		}

		function draw() {
			var hits = items.filter( matches );
			var pages = per > 0 ? Math.max( 1, Math.ceil( hits.length / per ) ) : 1;
			if ( state.page > pages ) {
				state.page = pages;
			}
			var from = per > 0 ? ( state.page - 1 ) * per : 0;
			var to = per > 0 ? from + per : hits.length;
			items.forEach( function ( it ) {
				it.hidden = true;
			} );
			hits.slice( from, to ).forEach( function ( it ) {
				it.hidden = false;
			} );
			if ( none ) {
				none.hidden = hits.length > 0;
			}
			drawPager( pages );
		}

		if ( search ) {
			var timer = 0;
			search.addEventListener( 'input', function () {
				window.clearTimeout( timer );
				timer = window.setTimeout( function () {
					state.q = String( search.value || '' ).trim().toLowerCase();
					state.page = 1;
					draw();
				}, 120 );
			} );
		}
		chips.forEach( function ( c ) {
			c.addEventListener( 'click', function () {
				state.cat = String( c.getAttribute( 'data-yx-cat' ) || '' );
				state.page = 1;
				chips.forEach( function ( o ) {
					var on = o === c;
					o.classList.toggle( 'is-on', on );
					o.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
				} );
				draw();
			} );
		} );
		draw();
	}

	/* ------------------------------------------------------------- tabs */

	function initTabs( bar ) {
		var tabs = Array.prototype.slice.call( bar.querySelectorAll( '[role="tab"]' ) );
		var panels = tabs.map( function ( t ) {
			return document.getElementById( String( t.getAttribute( 'aria-controls' ) || '' ) );
		} );
		if ( ! tabs.length ) {
			return;
		}
		bar.hidden = false;
		function select( i, focus ) {
			tabs.forEach( function ( t, j ) {
				var on = i === j;
				t.setAttribute( 'aria-selected', on ? 'true' : 'false' );
				t.tabIndex = on ? 0 : -1;
				if ( panels[ j ] ) {
					panels[ j ].hidden = ! on;
				}
			} );
			if ( focus ) {
				tabs[ i ].focus();
			}
		}
		tabs.forEach( function ( t, i ) {
			t.addEventListener( 'click', function () {
				select( i, false );
			} );
			t.addEventListener( 'keydown', function ( e ) {
				var k = e.key;
				var fwd = RTL ? 'ArrowLeft' : 'ArrowRight';
				var back = RTL ? 'ArrowRight' : 'ArrowLeft';
				var to = -1;
				if ( k === fwd ) {
					to = ( i + 1 ) % tabs.length;
				} else if ( k === back ) {
					to = ( i - 1 + tabs.length ) % tabs.length;
				} else if ( 'Home' === k ) {
					to = 0;
				} else if ( 'End' === k ) {
					to = tabs.length - 1;
				}
				if ( to > -1 ) {
					e.preventDefault();
					select( to, true );
				}
			} );
		} );
		select( 0, false );
	}

	/* ---------------------------------------------------------- tooltips */

	var tip = null;
	function showTip( el ) {
		var text = String( el.getAttribute( 'data-tip' ) || '' );
		if ( ! text ) {
			return;
		}
		if ( el.hasAttribute( 'title' ) ) {
			el.removeAttribute( 'title' );
		}
		if ( ! tip ) {
			tip = make( 'div', 'yxf-tip' );
			tip.setAttribute( 'role', 'tooltip' );
			document.body.appendChild( tip );
		}
		tip.textContent = text;
		tip.hidden = false;
		var r = el.getBoundingClientRect();
		var w = tip.offsetWidth;
		var h = tip.offsetHeight;
		var x = Math.min( Math.max( 8, r.left + r.width / 2 - w / 2 ), window.innerWidth - w - 8 );
		var y = r.top - h - 8;
		if ( y < 8 ) {
			y = r.bottom + 8;
		}
		tip.style.left = Math.round( x ) + 'px';
		tip.style.top = Math.round( y ) + 'px';
	}
	function hideTip() {
		if ( tip ) {
			tip.hidden = true;
		}
	}
	document.addEventListener( 'pointerover', function ( e ) {
		var el = e.target && e.target.closest ? e.target.closest( '.yxf [data-tip]' ) : null;
		if ( el ) {
			showTip( el );
		} else {
			hideTip();
		}
	} );
	document.addEventListener( 'scroll', hideTip, { passive: true, capture: true } );

	function noPicture( img ) {
		var dot = make( 'span', img.className );
		dot.setAttribute( 'aria-hidden', 'true' );
		if ( img.parentNode ) {
			img.parentNode.replaceChild( dot, img );
		}
	}

	// A picture that can't load (an avatar service out of reach): a plain circle.
	document.addEventListener( 'error', function ( e ) {
		var img = e.target;
		if ( img && 'IMG' === img.tagName && img.classList.contains( 'yxf-av' ) ) {
			noPicture( img );
		}
	}, true );

	/* ------------------------------------------------- the answers window */

	var STATES = {
		right: [ __( 'Correct' ), 'is-ok' ],
		wrong: [ __( 'Wrong' ), 'is-bad' ],
		partial: [ __( 'Partly correct' ), 'is-warn' ],
		skipped: [ __( 'Not answered' ), '' ],
		pending: [ __( 'Being graded' ), 'is-warn' ],
		survey: [ __( 'Not scored' ), '' ],
	};

	function dialogShell( title, from ) {
		var dlg = make( 'dialog', 'yxf yxf-dlg' + ( from && from.closest( '.yxf-ac' ) ? ' yxf-ac' : '' ) );
		var hd = make( 'div', 'yxf-dlg-hd' );
		var head = make( 'div' );
		var h = make( 'h2', 'yxf-h', title );
		h.id = 'yxf-dlg-' + String( Date.now() );
		dlg.setAttribute( 'aria-labelledby', h.id );
		head.appendChild( h );
		var close = make( 'button', 'yxf-ibtn' );
		close.type = 'button';
		close.setAttribute( 'aria-label', __( 'Close' ) );
		close.appendChild( icon( 'x', 20 ) );
		close.addEventListener( 'click', function () {
			dlg.close();
		} );
		hd.appendChild( head );
		hd.appendChild( close );
		var body = make( 'div', 'yxf-dlg-b' );
		var ft = make( 'div', 'yxf-dlg-ft' );
		dlg.appendChild( hd );
		dlg.appendChild( body );
		dlg.appendChild( ft );
		dlg.addEventListener( 'click', function ( e ) {
			if ( e.target === dlg ) {
				dlg.close();
			}
		} );
		dlg.addEventListener( 'close', function () {
			if ( dlg.parentNode ) {
				dlg.parentNode.removeChild( dlg );
			}
			if ( from && from.focus ) {
				from.focus();
			}
		} );
		return { dlg: dlg, head: head, body: body, ft: ft };
	}

	function line( label, value ) {
		var p = make( 'p', 'yxf-rv-l' );
		p.appendChild( make( 'b', '', label ) );
		p.appendChild( document.createTextNode( String( value ) ) );
		return p;
	}

	function printNode( node ) {
		var box = make( 'div', 'yxf yxf-print' );
		box.appendChild( node.cloneNode( true ) );
		document.body.appendChild( box );
		document.body.classList.add( 'yxf-printing' );
		var done = function () {
			document.body.classList.remove( 'yxf-printing' );
			if ( box.parentNode ) {
				box.parentNode.removeChild( box );
			}
			window.removeEventListener( 'afterprint', done );
		};
		window.addEventListener( 'afterprint', done );
		window.print();
		window.setTimeout( done, 1000 );
	}

	function openReview( btn ) {
		var token = String( btn.getAttribute( 'data-yx-review' ) || '' );
		var ctx = String( btn.getAttribute( 'data-ctx' ) || 'my' );
		if ( ! token || btn.getAttribute( 'aria-busy' ) ) {
			return;
		}
		btn.setAttribute( 'aria-busy', 'true' );
		btn.disabled = true;
		api( 'review?token=' + encodeURIComponent( token ) + '&ctx=' + encodeURIComponent( ctx ) )
			.then( function ( d ) {
				var s = dialogShell( String( d.exam || '' ), btn );
				var top = make( 'div', 'yxf-row' );
				top.appendChild( make( 'span', 'yxf-sub', String( d.date || '' ) ) );
				top.appendChild( make( 'span', 'yxf-pill ' + ( 'ok' === d.tone ? 'is-ok' : ( 'bad' === d.tone ? 'is-bad' : ( 'warn' === d.tone ? 'is-warn' : '' ) ) ), String( d.status || '' ) ) );
				top.appendChild( make( 'b', 'yxf-score', String( d.score || '' ) ) );
				s.head.appendChild( top );
				if ( d.note ) {
					var note = make( 'p', 'yxf-note' );
					note.appendChild( icon( 'info', 17 ) );
					note.appendChild( make( 'span', '', String( d.note ) ) );
					s.body.appendChild( note );
				}
				( Array.isArray( d.rows ) ? d.rows : [] ).forEach( function ( r ) {
					var st = STATES[ r.state ] || [ '', '' ];
					var item = make( 'section', 'yxf-rv is-' + String( r.state ).replace( /[^a-z]/g, '' ) );
					var t = make( 'div', 'yxf-rv-top' );
					t.appendChild( make( 'span', '', sprintf( __( 'Question %d' ), parseInt( r.num, 10 ) || 0 ) ) );
					var pill = make( 'span', 'yxf-pill ' + st[ 1 ], st[ 0 ] );
					if ( 'survey' !== r.state ) {
						pill.appendChild( document.createTextNode( ' · ' + String( r.score ) + ' / ' + String( r.max ) ) );
					}
					t.appendChild( pill );
					item.appendChild( t );
					item.appendChild( make( 'p', 'yxf-rv-t', String( r.title || '' ) ) );
					item.appendChild( line( __( 'Your answer:' ), r.answer ? r.answer : '—' ) );
					if ( r.correct && 'right' !== r.state && 'survey' !== r.state ) {
						item.appendChild( line( __( 'Correct answer:' ), r.correct ) );
					}
					if ( r.feedback ) {
						item.appendChild( line( __( 'Feedback:' ), r.feedback ) );
					}
					if ( r.explanation ) {
						item.appendChild( make( 'p', 'yxf-rv-x', String( r.explanation ) ) );
					}
					s.body.appendChild( item );
				} );
				var pdf = '1' === btn.getAttribute( 'data-pdf' ) && d.printed;
				if ( pdf ) {
					var pr = make( 'button', 'yxf-btn' );
					pr.type = 'button';
					pr.appendChild( icon( 'download', 17 ) );
					pr.appendChild( make( 'span', '', __( 'Print or save as PDF' ) ) );
					pr.addEventListener( 'click', function () {
						var copy = make( 'div', 'yxf-dlg' );
						copy.appendChild( s.head.cloneNode( true ) );
						copy.appendChild( s.body.cloneNode( true ) );
						s.dlg.close();
						printNode( copy );
					} );
					s.ft.appendChild( pr );
				}
				var ok = make( 'button', 'yxf-btn yxf-btn-pri', __( 'Close' ) );
				ok.type = 'button';
				ok.addEventListener( 'click', function () {
					s.dlg.close();
				} );
				s.ft.appendChild( ok );
				document.body.appendChild( s.dlg );
				s.dlg.showModal();
			} )
			.catch( function ( err ) {
				var s = dialogShell( __( 'Answers' ), btn );
				var note = make( 'p', 'yxf-note is-bad' );
				note.appendChild( icon( 'triangle-alert', 17 ) );
				note.appendChild( make( 'span', '', err && err.message ? err.message : __( 'That didn’t work. Try again.' ) ) );
				s.body.appendChild( note );
				document.body.appendChild( s.dlg );
				s.dlg.showModal();
			} )
			.then( function () {
				btn.removeAttribute( 'aria-busy' );
				btn.disabled = false;
			} );
	}

	document.addEventListener( 'click', function ( e ) {
		var b = e.target && e.target.closest ? e.target.closest( '[data-yx-review]' ) : null;
		if ( b ) {
			e.preventDefault();
			openReview( b );
		}
	} );

	/* -------------------------------------------------------- flashcards */

	function initDeck( root ) {
		var cards = Array.prototype.slice.call( root.querySelectorAll( '.yxf-fc-card' ) );
		if ( ! cards.length ) {
			return;
		}
		var q = function ( sel ) {
			return root.querySelector( sel );
		};
		var adv = root.classList.contains( 'is-adv' );
		var signed = root.hasAttribute( 'data-signed' ) && !! CFG.nonce;
		var mix = root.hasAttribute( 'data-shuffle' );
		var key = 'yxf-fc-' + String( root.getAttribute( 'data-key' ) || 'deck' ).replace( /[^\w-]/g, '' );
		var ls = store( 'localStorage' );
		var play = q( '[data-yx-fc-play]' );
		var intro = q( '[data-yx-fc-intro]' );
		var done = q( '[data-yx-fc-done]' );
		var pos = q( '[data-yx-fc-pos]' );
		var meter = q( '[data-yx-fc-meter] span' );
		var flipBtn = q( '[data-yx-fc-flip]' );
		var order = [];
		var at = 0;

		// Guests: progress kept in this browser.
		var saved = {};
		if ( adv && ! signed && ls ) {
			try {
				saved = JSON.parse( ls.getItem( key ) || '{}' ) || {};
			} catch ( e ) {
				saved = {};
			}
			cards.forEach( function ( c ) {
				var id = String( c.getAttribute( 'data-id' ) );
				if ( Object.prototype.hasOwnProperty.call( saved, id ) ) {
					c.setAttribute( 'data-known', saved[ id ] ? '1' : '0' );
				}
			} );
		}

		root.classList.add( 'is-on' );
		[ '[data-yx-fc-bar]', '[data-yx-fc-meter]', '[data-yx-fc-nav]', '[data-yx-fc-keys]' ].forEach( function ( s ) {
			var el = q( s );
			if ( el ) {
				el.hidden = false;
			}
		} );
		cards.forEach( function ( c ) {
			var inner = c.querySelector( '.yxf-fc-inner' );
			inner.tabIndex = 0;
			inner.setAttribute( 'role', 'button' );
			inner.setAttribute( 'aria-label', __( 'Card: press to flip' ) );
			inner.addEventListener( 'click', function ( e ) {
				if ( e.target.closest( 'a' ) ) {
					return;
				}
				flip();
			} );
		} );

		function card() {
			return cards[ order[ at ] ];
		}

		function tally() {
			if ( ! adv ) {
				return;
			}
			var k = 0;
			var l = 0;
			cards.forEach( function ( c ) {
				var v = c.getAttribute( 'data-known' );
				if ( '1' === v ) {
					k++;
				} else if ( '0' === v ) {
					l++;
				}
			} );
			var kn = q( '[data-yx-fc-known]' );
			var le = q( '[data-yx-fc-learn]' );
			if ( kn ) {
				kn.textContent = String( k );
			}
			if ( le ) {
				le.textContent = String( l );
			}
			return k;
		}

		function show() {
			cards.forEach( function ( c ) {
				c.classList.remove( 'is-now', 'is-flipped' );
			} );
			var c = card();
			c.classList.add( 'is-now' );
			setFaces( c, false );
			if ( flipBtn ) {
				flipBtn.setAttribute( 'aria-pressed', 'false' );
			}
			if ( pos ) {
				pos.textContent = sprintf( __( 'Card %1$d of %2$d' ), at + 1, order.length );
			}
			if ( meter ) {
				meter.style.width = Math.round( ( at / order.length ) * 100 ) + '%';
			}
			tally();
		}

		function setFaces( c, flipped ) {
			var f = c.querySelector( '.yxf-fc-front' );
			var b = c.querySelector( '.yxf-fc-back' );
			f.setAttribute( 'aria-hidden', flipped ? 'true' : 'false' );
			b.setAttribute( 'aria-hidden', flipped ? 'false' : 'true' );
		}

		function flip() {
			var c = card();
			var on = ! c.classList.contains( 'is-flipped' );
			c.classList.toggle( 'is-flipped', on );
			setFaces( c, on );
			if ( flipBtn ) {
				flipBtn.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
			}
		}

		function start( list ) {
			order = list.length ? list : cards.map( function ( c, i ) {
				return i;
			} );
			if ( mix ) {
				shuffle( order );
			}
			at = 0;
			if ( play ) {
				play.hidden = false;
			}
			if ( done ) {
				done.hidden = true;
			}
			show();
		}

		function finish() {
			if ( meter ) {
				meter.style.width = '100%';
			}
			play.hidden = true;
			done.hidden = false;
			var sum = done.querySelector( '[data-yx-fc-sum]' );
			var known = tally();
			if ( sum ) {
				sum.textContent = adv ?
					sprintf( _n( 'You know %1$d of %2$d card.', 'You know %1$d of %2$d cards.', cards.length ), known, cards.length ) :
					sprintf( _n( 'You went through %d card.', 'You went through %d cards.', order.length ), order.length );
			}
			var learn = done.querySelector( '[data-yx-fc-again="learn"]' );
			if ( learn ) {
				learn.hidden = known >= cards.length;
			}
			done.focus();
		}

		function move( step ) {
			var to = at + step;
			if ( to < 0 ) {
				return;
			}
			if ( to >= order.length ) {
				finish();
				return;
			}
			at = to;
			show();
		}

		function save( c, known ) {
			var id = parseInt( c.getAttribute( 'data-id' ), 10 ) || 0;
			if ( ! id ) {
				return;
			}
			if ( signed ) {
				api( 'flashcards', { method: 'POST', body: { id: id, known: !! known } } ).catch( function () {} );
			} else if ( ls ) {
				saved[ String( id ) ] = known ? 1 : 0;
				try {
					ls.setItem( key, JSON.stringify( saved ) );
				} catch ( e ) {}
			}
		}

		root.addEventListener( 'click', function ( e ) {
			var b = e.target.closest( 'button' );
			if ( ! b || ! root.contains( b ) ) {
				return;
			}
			if ( b.hasAttribute( 'data-yx-fc-prev' ) ) {
				move( -1 );
			} else if ( b.hasAttribute( 'data-yx-fc-next' ) ) {
				move( 1 );
			} else if ( b.hasAttribute( 'data-yx-fc-flip' ) ) {
				flip();
			} else if ( b.hasAttribute( 'data-yx-fc-mark' ) ) {
				var k = '1' === b.getAttribute( 'data-yx-fc-mark' );
				card().setAttribute( 'data-known', k ? '1' : '0' );
				save( card(), k );
				move( 1 );
			} else if ( b.hasAttribute( 'data-yx-fc-shuffle' ) ) {
				shuffle( order );
				at = 0;
				show();
			} else if ( b.hasAttribute( 'data-yx-fc-full' ) ) {
				if ( document.fullscreenElement ) {
					document.exitFullscreen();
				} else if ( root.requestFullscreen ) {
					root.requestFullscreen().catch( function () {} );
				}
			} else if ( b.hasAttribute( 'data-yx-fc-again' ) ) {
				var list = [];
				if ( 'learn' === b.getAttribute( 'data-yx-fc-again' ) ) {
					cards.forEach( function ( c, i ) {
						if ( '1' !== c.getAttribute( 'data-known' ) ) {
							list.push( i );
						}
					} );
				}
				start( list );
				card().querySelector( '.yxf-fc-inner' ).focus();
			} else if ( b.hasAttribute( 'data-yx-fc-reset' ) ) {
				var ids = cards.map( function ( c ) {
					return parseInt( c.getAttribute( 'data-id' ), 10 ) || 0;
				} );
				cards.forEach( function ( c ) {
					c.removeAttribute( 'data-known' );
				} );
				if ( signed ) {
					api( 'flashcards?ids=' + encodeURIComponent( ids.join( ',' ) ), { method: 'DELETE' } ).catch( function () {} );
				} else if ( ls ) {
					saved = {};
					try {
						ls.removeItem( key );
					} catch ( e ) {}
				}
				start( [] );
			} else if ( b.hasAttribute( 'data-yx-fc-start' ) ) {
				intro.hidden = true;
				start( [] );
				card().querySelector( '.yxf-fc-inner' ).focus();
			}
		} );

		root.addEventListener( 'keydown', function ( e ) {
			if ( play.hidden || e.altKey || e.ctrlKey || e.metaKey ) {
				return;
			}
			var tag = e.target && e.target.tagName ? e.target.tagName : '';
			var onCard = e.target.classList && e.target.classList.contains( 'yxf-fc-inner' );
			if ( ( ' ' === e.key || 'Enter' === e.key ) && ( onCard || ( 'BUTTON' !== tag && 'A' !== tag ) ) ) {
				e.preventDefault();
				flip();
			} else if ( 'ArrowRight' === e.key || 'ArrowLeft' === e.key ) {
				e.preventDefault();
				var fwd = RTL ? 'ArrowLeft' : 'ArrowRight';
				move( e.key === fwd ? 1 : -1 );
			}
		} );

		// Swipe on touch screens.
		var sx = null;
		var sy = 0;
		root.addEventListener( 'pointerdown', function ( e ) {
			if ( 'touch' === e.pointerType && e.target.closest( '.yxf-fc-deck' ) ) {
				sx = e.clientX;
				sy = e.clientY;
			}
		} );
		root.addEventListener( 'pointerup', function ( e ) {
			if ( null === sx ) {
				return;
			}
			var dx = e.clientX - sx;
			var dy = e.clientY - sy;
			sx = null;
			if ( Math.abs( dx ) > 60 && Math.abs( dx ) > Math.abs( dy ) * 1.5 ) {
				var forward = RTL ? dx > 0 : dx < 0;
				move( forward ? 1 : -1 );
			}
		} );

		document.addEventListener( 'fullscreenchange', function () {
			var b = q( '[data-yx-fc-full]' );
			if ( ! b ) {
				return;
			}
			var on = document.fullscreenElement === root;
			b.setAttribute( 'aria-label', on ? __( 'Leave full screen' ) : __( 'Full screen' ) );
			while ( b.firstChild ) {
				b.removeChild( b.firstChild );
			}
			b.appendChild( icon( on ? 'minimize' : 'maximize', 18 ) );
		} );

		var startBtn = q( '[data-yx-fc-start]' );
		if ( intro && startBtn ) {
			startBtn.hidden = false;
			play.hidden = true;
			order = cards.map( function ( c, i ) {
				return i;
			} );
		} else {
			start( [] );
		}
	}

	/* ------------------------------------------------- build your exam */

	function initGen( form ) {
		var all = form.querySelector( '[data-yx-check-all]' );
		var boxes = Array.prototype.slice.call( form.querySelectorAll( 'input[name="cats[]"]' ) );
		if ( all && boxes.length > 1 ) {
			all.hidden = false;
			var label = function () {
				var every = boxes.every( function ( b ) {
					return b.checked;
				} );
				all.textContent = every ? __( 'Clear all' ) : __( 'Select all' );
				return every;
			};
			all.addEventListener( 'click', function () {
				var every = label();
				boxes.forEach( function ( b ) {
					b.checked = ! every;
				} );
				label();
				boxes[ 0 ].setCustomValidity( '' );
			} );
			boxes.forEach( function ( b ) {
				b.addEventListener( 'change', function () {
					label();
					boxes[ 0 ].setCustomValidity( '' );
				} );
			} );
		}
		form.addEventListener( 'submit', function ( e ) {
			if ( boxes.length && ! boxes.some( function ( b ) {
				return b.checked;
			} ) ) {
				e.preventDefault();
				boxes[ 0 ].setCustomValidity( __( 'Pick at least one topic.' ) );
				boxes[ 0 ].reportValidity();
				return;
			}
			var go = form.querySelector( 'button[type="submit"], .yxf-gen-go .yxf-btn-pri' );
			if ( go ) {
				go.setAttribute( 'aria-busy', 'true' );
			}
		} );
	}

	/* ------------------------------------------------ the request form */

	function initRequest( form ) {
		var list = form.querySelector( '[data-yx-rqs]' );
		var tpl = form.querySelector( 'template[data-yx-rq-tpl]' );
		var add = form.querySelector( '[data-yx-rq-add]' );
		var max = parseInt( form.getAttribute( 'data-max' ) || '50', 10 ) || 50;
		var next = list ? list.children.length : 0;
		if ( ! list || ! tpl || ! add ) {
			return;
		}

		function parts( block ) {
			var sel = block.querySelector( '[data-yx-rq-type]' );
			var type = sel ? String( sel.value ) : 'single';
			Array.prototype.forEach.call( block.querySelectorAll( '.yxf-rq-part' ), function ( p ) {
				var on = -1 !== String( p.getAttribute( 'data-for' ) || '' ).split( ' ' ).indexOf( type );
				p.hidden = ! on;
				p.disabled = ! on;
			} );
		}

		function renumber() {
			var blocks = Array.prototype.slice.call( list.querySelectorAll( '[data-yx-rq]' ) );
			blocks.forEach( function ( b, i ) {
				var n = b.querySelector( '[data-yx-rq-num]' );
				if ( n ) {
					n.textContent = String( i + 1 );
				}
				var del = b.querySelector( '[data-yx-rq-del]' );
				if ( del ) {
					del.hidden = blocks.length < 2;
				}
			} );
			add.hidden = blocks.length >= max;
		}

		function wire( block ) {
			var sel = block.querySelector( '[data-yx-rq-type]' );
			if ( sel ) {
				sel.addEventListener( 'change', function () {
					parts( block );
				} );
			}
			var del = block.querySelector( '[data-yx-rq-del]' );
			if ( del ) {
				del.addEventListener( 'click', function () {
					block.parentNode.removeChild( block );
					renumber();
					var last = list.querySelector( '[data-yx-rq]:last-child textarea' );
					if ( last ) {
						last.focus();
					}
				} );
			}
			parts( block );
		}

		Array.prototype.forEach.call( list.querySelectorAll( '[data-yx-rq]' ), wire );
		add.addEventListener( 'click', function () {
			var frag = tpl.content.cloneNode( true );
			var block = frag.querySelector( '[data-yx-rq]' );
			if ( ! block ) {
				return;
			}
			var idx = String( next++ );
			Array.prototype.forEach.call( block.querySelectorAll( '[name], [id], [for]' ), function ( el ) {
				[ 'name', 'id', 'for' ].forEach( function ( a ) {
					var v = el.getAttribute( a );
					if ( v && -1 !== v.indexOf( '__i__' ) ) {
						el.setAttribute( a, v.split( '__i__' ).join( idx ) );
					}
				} );
			} );
			list.appendChild( block );
			wire( block );
			renumber();
			var t = block.querySelector( 'textarea' );
			if ( t ) {
				t.focus();
			}
		} );
		renumber();
	}

	/* ------------------------------------------------------------ popups */

	var DAY = 86400000;

	function popKey( dlg ) {
		return 'yxf-pop-' + String( dlg.getAttribute( 'data-yx-pop' ) || '' ).replace( /[^\w-]/g, '' );
	}

	/** May this popup open by itself now (repeat rule, finished exam)? */
	function popAllowed( dlg ) {
		var exam = parseInt( dlg.getAttribute( 'data-exam' ), 10 ) || 0;
		if ( '1' === dlg.getAttribute( 'data-done' ) && cookie( 'yx_done_' + exam ) ) {
			return false;
		}
		var rep = String( dlg.getAttribute( 'data-repeat' ) || 'always' );
		var k = popKey( dlg );
		if ( 'session' === rep ) {
			var ss = store( 'sessionStorage' );
			return ! ( ss && ss.getItem( k ) );
		}
		var ls = store( 'localStorage' );
		if ( ! ls ) {
			return true;
		}
		var last = parseInt( ls.getItem( k ) || '0', 10 ) || 0;
		if ( 'once' === rep ) {
			return ! last;
		}
		if ( 'day' === rep ) {
			return Date.now() - last > DAY;
		}
		return true;
	}

	function popSeen( dlg ) {
		var rep = String( dlg.getAttribute( 'data-repeat' ) || 'always' );
		var k = popKey( dlg );
		var s = store( 'session' === rep ? 'sessionStorage' : 'localStorage' );
		if ( s && 'always' !== rep ) {
			try {
				s.setItem( k, String( Date.now() ) );
			} catch ( e ) {}
		}
	}

	function popOpen( dlg, auto ) {
		if ( dlg.open || ( auto && ! popAllowed( dlg ) ) ) {
			return;
		}
		var frame = dlg.querySelector( 'iframe' );
		if ( frame && ! frame.getAttribute( 'src' ) ) {
			var url = safeUrl( dlg.getAttribute( 'data-src' ) );
			if ( ! url ) {
				return;
			}
			frame.src = safeUrl( url );
		}
		if ( dlg.parentNode !== document.body ) {
			document.body.appendChild( dlg );
		}
		dlg.showModal();
		popSeen( dlg );
		dlg.yxAutoDone = true;
	}

	function initPopup( dlg ) {
		var trig = String( dlg.getAttribute( 'data-trigger' ) || 'button' );
		var close = dlg.querySelector( '[data-yx-pop-close]' );
		if ( close ) {
			close.addEventListener( 'click', function () {
				dlg.close();
			} );
		}
		dlg.addEventListener( 'click', function ( e ) {
			if ( e.target === dlg ) {
				dlg.close();
			}
		} );
		if ( 'button' === trig ) {
			return;
		}
		var fire = function () {
			if ( ! dlg.yxAutoDone ) {
				popOpen( dlg, true );
			}
		};
		if ( 'load' === trig ) {
			window.setTimeout( fire, Math.max( 0, parseInt( dlg.getAttribute( 'data-delay' ), 10 ) || 0 ) * 1000 );
		} else if ( 'click' === trig ) {
			var sel = String( dlg.getAttribute( 'data-sel' ) || '' ).trim();
			if ( sel ) {
				document.addEventListener( 'click', function ( e ) {
					var hit = null;
					try {
						hit = e.target.closest( sel );
					} catch ( err ) {
						hit = null;
					}
					if ( hit && ! hit.closest( 'dialog' ) ) {
						e.preventDefault();
						popOpen( dlg, false );
					}
				} );
			}
		} else if ( 'exit' === trig ) {
			document.addEventListener( 'mouseout', function ( e ) {
				if ( ! e.relatedTarget && e.clientY <= 0 ) {
					fire();
				}
			} );
		} else if ( 'scroll' === trig ) {
			var at = Math.min( 100, Math.max( 0, parseInt( dlg.getAttribute( 'data-scroll' ), 10 ) || 50 ) );
			var onScroll = function () {
				var h = document.documentElement.scrollHeight - window.innerHeight;
				var pct = h > 0 ? ( window.scrollY / h ) * 100 : 100;
				if ( pct >= at ) {
					window.removeEventListener( 'scroll', onScroll );
					fire();
				}
			};
			window.addEventListener( 'scroll', onScroll, { passive: true } );
		} else if ( 'idle' === trig ) {
			var wait = Math.max( 3, parseInt( dlg.getAttribute( 'data-idle' ), 10 ) || 30 ) * 1000;
			var t = 0;
			var reset = function () {
				window.clearTimeout( t );
				if ( ! dlg.yxAutoDone ) {
					t = window.setTimeout( fire, wait );
				}
			};
			[ 'pointermove', 'keydown', 'scroll', 'touchstart' ].forEach( function ( ev ) {
				window.addEventListener( ev, reset, { passive: true } );
			} );
			reset();
		}
	}

	document.addEventListener( 'click', function ( e ) {
		var b = e.target && e.target.closest ? e.target.closest( '[data-yalla-exam-popup]' ) : null;
		if ( ! b ) {
			return;
		}
		var k = String( b.getAttribute( 'data-yalla-exam-popup' ) || '' );
		var dlgs = document.querySelectorAll( 'dialog[data-yx-pop]' );
		for ( var i = 0; i < dlgs.length; i++ ) {
			if ( dlgs[ i ].getAttribute( 'data-yx-pop' ) === k ) {
				e.preventDefault();
				popOpen( dlgs[ i ], false );
				return;
			}
		}
	} );

	// The exam inside a popup says when it started: count the popup as seen.
	window.addEventListener( 'message', function ( e ) {
		if ( e.origin !== window.location.origin || ! e.data || 'exam' !== e.data.yl ) {
			return;
		}
		var frames = document.querySelectorAll( 'dialog[data-yx-pop] iframe' );
		for ( var i = 0; i < frames.length; i++ ) {
			if ( frames[ i ].contentWindow === e.source && e.data.started ) {
				popSeen( frames[ i ].closest( 'dialog' ) );
			}
		}
	} );

	/* -------------------------------------------------------------- init */

	var PARTS = [
		[ '[data-yx-list]', initList ],
		[ '[data-yx-tabs]', initTabs ],
		[ '[data-yx-fc]', initDeck ],
		[ '[data-yx-gen]', initGen ],
		[ '[data-yx-req]', initRequest ],
		[ 'dialog[data-yx-pop]', initPopup ],
	];

	function init( scope ) {
		scope = scope && scope.querySelectorAll ? scope : document;
		// Pictures that failed before this script ran.
		Array.prototype.forEach.call( scope.querySelectorAll( 'img.yxf-av[src]' ), function ( img ) {
			if ( img.complete && 0 === img.naturalWidth ) {
				noPicture( img );
			}
		} );
		PARTS.forEach( function ( p ) {
			var els = Array.prototype.slice.call( scope.querySelectorAll( p[ 0 ] ) );
			if ( scope.matches && scope.matches( p[ 0 ] ) ) {
				els.unshift( scope );
			}
			els.forEach( function ( el ) {
				if ( once( el ) ) {
					try {
						p[ 1 ]( el );
					} catch ( err ) {
						if ( window.console ) {
							window.console.error( err );
						}
					}
				}
			} );
		} );
	}

	window.yallaExamsFrontInit = init;

	function boot() {
		init( document );
		if ( 'function' === typeof MutationObserver ) {
			var pending = false;
			new MutationObserver( function ( list ) {
				var hit = list.some( function ( m ) {
					return m.addedNodes && m.addedNodes.length;
				} );
				if ( hit && ! pending ) {
					pending = true;
					window.requestAnimationFrame( function () {
						pending = false;
						init( document );
					} );
				}
			} ).observe( document.body, { childList: true, subtree: true } );
		}
	}

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
}() );
