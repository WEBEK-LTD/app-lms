/**
 * Appearance › Yalla Templates: filters, the preview dialog and the import
 * dialog (options, then a progress screen that runs the steps one by one).
 * Text from the server is set with textContent only.
 */
( function () {
	'use strict';

	var cfg = window.yallaTemplates;
	if ( ! cfg || ! document.querySelector( '.ylt' ) ) {
		return;
	}
	var own = function ( obj, key ) {
		return Object.prototype.hasOwnProperty.call( obj, key );
	};
	var tpl = function ( slug ) {
		return own( cfg.templates, slug ) ? cfg.templates[ slug ] : null;
	};
	var txt = function ( el, value ) {
		if ( el ) {
			el.textContent = value || '';
		}
	};
	var current = '';

	/* Filters */
	var chips = document.querySelectorAll( '.ylt-chip' );
	chips.forEach( function ( chip ) {
		chip.addEventListener( 'click', function () {
			var f = chip.getAttribute( 'data-filter' );
			chips.forEach( function ( c ) {
				var on = c === chip;
				c.classList.toggle( 'is-on', on );
				c.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
			} );
			document.querySelectorAll( '.ylt-card' ).forEach( function ( card ) {
				var show = 'all' === f || card.getAttribute( 'data-style' ) === f || card.getAttribute( 'data-mode' ) === f;
				card.hidden = ! show;
			} );
		} );
	} );

	/* Dialogs */
	var pv = document.getElementById( 'ylt-preview' );
	var im = document.getElementById( 'ylt-import' );
	var open = function ( dlg ) {
		if ( dlg.open ) {
			return;
		}
		if ( typeof dlg.showModal === 'function' ) {
			dlg.showModal();
		} else {
			dlg.setAttribute( 'open', '' );
		}
		document.documentElement.classList.add( 'ylt-locked' );
	};
	var close = function ( dlg ) {
		if ( typeof dlg.close === 'function' ) {
			dlg.close();
		} else {
			dlg.removeAttribute( 'open' );
		}
	};
	[ pv, im ].forEach( function ( dlg ) {
		dlg.addEventListener( 'close', function () {
			if ( ! pv.open && ! im.open ) {
				document.documentElement.classList.remove( 'ylt-locked' );
			}
			if ( dlg === pv ) {
				pv.querySelector( 'iframe' ).src = 'about:blank';
			}
			if ( dlg === im && im.getAttribute( 'data-reload' ) ) {
				window.location.reload();
			}
		} );
		dlg.addEventListener( 'click', function ( e ) {
			if ( e.target === dlg && ! dlg.classList.contains( 'is-busy' ) ) {
				close( dlg );
			}
		} );
		dlg.addEventListener( 'cancel', function ( e ) {
			if ( dlg.classList.contains( 'is-busy' ) ) {
				e.preventDefault();
			}
		} );
		dlg.querySelectorAll( '[data-close]' ).forEach( function ( b ) {
			b.addEventListener( 'click', function () {
				close( dlg );
			} );
		} );
	} );

	/* Preview */
	var view = 'desktop';
	var lang = document.documentElement.getAttribute( 'dir' ) === 'rtl' ? 'ar' : 'en';
	var press = function ( group, attr, value ) {
		pv.querySelectorAll( '[' + attr + ']' ).forEach( function ( b ) {
			b.setAttribute( 'aria-pressed', b.getAttribute( attr ) === value ? 'true' : 'false' );
		} );
	};
	var showPreview = function () {
		var t = tpl( current );
		if ( ! t ) {
			return;
		}
		var img = pv.querySelector( '.ylt-frame img' );
		var frame = pv.querySelector( 'iframe' );
		var empty = pv.querySelector( '.ylt-empty' );
		var note = pv.querySelector( '.ylt-live-note' );
		var stage = pv.querySelector( '.ylt-stage' );
		press( null, 'data-view', view );
		press( null, 'data-lang', lang );
		stage.className = 'ylt-stage is-' + view;
		empty.hidden = true;
		if ( 'live' === view ) {
			img.hidden = true;
			img.removeAttribute( 'src' );
			frame.hidden = false;
			note.hidden = false;
			txt( note, cfg.i18n.liveNote );
			// Only this site's own preview address goes into the frame.
			var live = null;
			try { live = new URL( String( t.live[ 'ar' === lang ? 'ar' : 'en' ] || '' ), window.location.href ); } catch ( e ) { live = null; }
			if ( live && live.origin === window.location.origin && /^https?:$/.test( live.protocol ) && frame.getAttribute( 'data-src' ) !== live.href ) {
				frame.setAttribute( 'data-src', live.href );
				frame.src = live.href; // dom-sink-ok: parsed URL, same origin only
			}
			return;
		}
		note.hidden = true;
		frame.hidden = true;
		var src = t.shots[ view + '-' + lang ] || '';
		if ( ! src ) {
			img.hidden = true;
			empty.hidden = false;
			txt( empty, cfg.i18n.noShot );
			return;
		}
		img.hidden = false;
		img.alt = t.name;
		if ( img.getAttribute( 'src' ) !== src ) {
			img.src = src;
			stage.scrollTop = 0;
		}
	};
	pv.querySelectorAll( '[data-view]' ).forEach( function ( b ) {
		b.addEventListener( 'click', function () {
			view = b.getAttribute( 'data-view' );
			showPreview();
		} );
	} );
	pv.querySelectorAll( '[data-lang]' ).forEach( function ( b ) {
		b.addEventListener( 'click', function () {
			lang = 'ar' === b.getAttribute( 'data-lang' ) ? 'ar' : 'en';
			showPreview();
		} );
	} );

	/* Import: options */
	var form = im.querySelector( '.ylt-form' );
	var progress = im.querySelector( '.ylt-progress' );
	var replace = im.querySelector( '.ylt-replace' );
	var syncOptions = function () {
		var t = tpl( current );
		var full = form.querySelector( 'input[name="mode"][value="full"]' );
		var design = form.querySelector( 'input[name="mode"][value="design"]' );
		if ( t && ! t.content && full ) {
			full.checked = false;
			full.disabled = true;
			design.checked = true;
		}
		var isFull = full && full.checked;
		var photos = form.querySelector( '.ylt-photos-note' );
		if ( photos ) {
			txt( photos, t && t.photos ? t.photos : '' );
			photos.hidden = ! ( isFull && t && t.photos );
		}
		var el = form.querySelector( '.ylt-el' );
		if ( el ) {
			el.hidden = ! isFull;
		}
		replace.hidden = ! ( isFull && cfg.onSite );
		var confirm = form.querySelector( 'input[name="confirm"]' );
		if ( confirm ) {
			confirm.required = isFull && !! cfg.onSite;
		}
	};
	form.addEventListener( 'change', syncOptions );

	var openImport = function () {
		var t = tpl( current );
		if ( ! t ) {
			return;
		}
		if ( pv.open ) {
			close( pv );
		}
		txt( form.querySelector( '#ylt-im-title' ), t.name );
		form.hidden = false;
		progress.hidden = true;
		var sel = form.querySelector( 'select[name="lang"]' );
		if ( sel && pv.getAttribute( 'data-lang-picked' ) ) {
			sel.value = lang;
		}
		syncOptions();
		open( im );
	};

	document.querySelectorAll( '[data-open]' ).forEach( function ( b ) {
		b.addEventListener( 'click', function () {
			var card = b.closest( '.ylt-card' );
			if ( card ) {
				current = card.getAttribute( 'data-slug' );
			}
			if ( 'preview' === b.getAttribute( 'data-open' ) ) {
				var t = tpl( current );
				txt( pv.querySelector( '#ylt-pv-title' ), t ? t.name : '' );
				txt( pv.querySelector( '.ylt-dh-niche' ), t ? t.niche : '' );
				view = 'desktop';
				showPreview();
				open( pv );
			} else {
				openImport();
			}
		} );
	} );
	pv.querySelectorAll( '[data-lang]' ).forEach( function ( b ) {
		b.addEventListener( 'click', function () {
			pv.setAttribute( 'data-lang-picked', '1' );
		} );
	} );

	/* Import: progress */
	var post = function ( data ) {
		var body = new window.FormData();
		Object.keys( data ).forEach( function ( k ) {
			body.append( k, data[ k ] );
		} );
		return window.fetch( cfg.ajax, { method: 'POST', credentials: 'same-origin', body: body } ).then( function ( r ) {
			return r.json().catch( function () {
				return { success: false, data: { message: cfg.i18n.network } };
			} );
		} );
	};

	form.addEventListener( 'submit', function ( e ) {
		e.preventDefault();
		if ( typeof form.reportValidity === 'function' && ! form.reportValidity() ) {
			return;
		}
		var t = tpl( current );
		var mode = form.querySelector( 'input[name="mode"]:checked' ).value;
		var opts = {
			action: 'yalla_tpl_step',
			_ajax_nonce: cfg.nonce,
			template: current,
			mode: mode,
			lang: form.querySelector( 'select[name="lang"]' ).value,
			elementor: form.querySelector( 'input[name="elementor"]' ) && form.querySelector( 'input[name="elementor"]' ).checked ? '1' : '',
			confirm: form.querySelector( 'input[name="confirm"]' ) && form.querySelector( 'input[name="confirm"]' ).checked ? '1' : ''
		};
		var steps = 'full' === mode ? ( cfg.onSite ? [ 'remove', 'design', 'content', 'finish' ] : [ 'design', 'content', 'finish' ] ) : [ 'design', 'finish' ];
		var list = progress.querySelector( '.ylt-steps' );
		var bar = progress.querySelector( '.ylt-bar' );
		list.textContent = '';
		var rows = steps.map( function ( s ) {
			var li = document.createElement( 'li' );
			li.className = 'is-wait';
			var dot = document.createElement( 'span' );
			dot.className = 'ylt-dot';
			dot.setAttribute( 'aria-hidden', 'true' );
			var label = document.createElement( 'span' );
			label.textContent = cfg.i18n[ s ];
			li.appendChild( dot );
			li.appendChild( label );
			list.appendChild( li );
			li.ylLabel = label;
			li.ylStep = s;
			return li;
		} );
		txt( progress.querySelector( '.ylt-pr-title' ), t ? t.name : '' );
		txt( progress.querySelector( '.ylt-pr-sub' ), cfg.i18n.working );
		progress.querySelector( '.ylt-result' ).hidden = true;
		form.hidden = true;
		progress.hidden = false;
		im.classList.add( 'is-busy' );
		var setBar = function ( n ) {
			var pct = Math.round( ( n / steps.length ) * 100 );
			bar.querySelector( 'span' ).style.width = pct + '%';
			bar.setAttribute( 'aria-valuenow', String( pct ) );
		};
		setBar( 0 );
		var finish = function ( ok, message, summary, photos ) {
			im.classList.remove( 'is-busy' );
			im.setAttribute( 'data-reload', '1' );
			var res = progress.querySelector( '.ylt-result' );
			res.hidden = false;
			res.classList.toggle( 'is-error', ! ok );
			txt( progress.querySelector( '.ylt-pr-sub' ), '' );
			txt( res.querySelector( '.ylt-result-text' ), message );
			txt( res.querySelector( '.ylt-result-sum' ), summary || '' );
			var ph = res.querySelector( '.ylt-result-photos' );
			if ( ph ) {
				txt( ph, 'failed' === photos ? cfg.i18n.noPhotos : '' );
				ph.hidden = 'failed' !== photos;
			}
		};
		var run = function ( i ) {
			if ( i >= steps.length ) {
				return;
			}
			rows[ i ].className = 'is-run';
			post( Object.assign( {}, opts, { step: steps[ i ] } ) ).then( function ( r ) {
				if ( ! r || ! r.success ) {
					rows[ i ].className = 'is-fail';
					var m = r && r.data && r.data.message ? r.data.message : cfg.i18n.network;
					finish( false, cfg.i18n.failed + ' ' + m );
					return;
				}
				rows[ i ].className = 'is-done';
				// A finished step reads as done ("Colours … applied"), not as still running.
				txt( rows[ i ].ylLabel, cfg.i18n[ rows[ i ].ylStep + 'Ok' ] || cfg.i18n[ rows[ i ].ylStep ] );
				setBar( i + 1 );
				if ( 'finish' === steps[ i ] ) {
					finish( true, 'full' === mode ? cfg.i18n.done : cfg.i18n.doneDesign, r.data && r.data.summary ? r.data.summary : '', r.data ? r.data.photos : '' );
					return;
				}
				run( i + 1 );
			} ).catch( function () {
				rows[ i ].className = 'is-fail';
				finish( false, cfg.i18n.failed + ' ' + cfg.i18n.network );
			} );
		};
		run( 0 );
	} );
}() );
