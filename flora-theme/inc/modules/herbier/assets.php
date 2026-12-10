<?php
/**
 * Herbier's assets: its fonts (assets/fonts/herbier/, OFL), herbier.css on
 * top of the shared tokens and base components, herbier.js, the early head
 * (JS flag, time of day, font preloads) and Atelier's own stylesheets set
 * aside.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether the dark night palette is offered. Off by default: after dark
 * the clock keeps the dusk paper.
 *
 * @return bool
 */
function yf_hb_night_on() {
	return (bool) yf_opt( 'herbier.night', false );
}

/**
 * Whether ink sections and the footer are drawn dark. Off by default: they
 * take a deep cream and the page never turns black.
 *
 * @return bool
 */
function yf_hb_ink_on() {
	return (bool) yf_opt( 'herbier.ink', false );
}

/**
 * The palette for an hour of the shop's day.
 *
 * @param int|null $ts Timestamp.
 * @return string dawn|day|dusk|night
 */
function yf_hb_tod( $ts = null ) {
	$mode = (string) yf_opt( 'herbier.tod', 'auto' );
	if ( 'night' === $mode && ! yf_hb_night_on() ) {
		$mode = 'dusk';
	}
	if ( in_array( $mode, array( 'dawn', 'day', 'dusk', 'night' ), true ) ) {
		return $mode;
	}
	if ( 'off' === $mode ) {
		return 'day';
	}
	$h = (int) wp_date( 'G', null === $ts ? time() : (int) $ts );
	if ( ( $h >= 20 || $h < 5 ) && ! yf_hb_night_on() ) {
		return 'dusk';
	}
	if ( $h >= 5 && $h < 8 ) {
		return 'dawn';
	}
	if ( $h >= 8 && $h < 17 ) {
		return 'day';
	}
	if ( $h >= 17 && $h < 20 ) {
		return 'dusk';
	}
	return 'night';
}

/**
 * Enqueues Herbier's styles and script, and sets Atelier's aside.
 */
function yf_hb_assets() {
	if ( ! yf_hb_active() ) {
		return;
	}
	wp_dequeue_style( 'yf-layout' );
	wp_dequeue_style( 'yf-sections' );

	wp_enqueue_style( 'yf-herbier', yf_asset( 'css/herbier.css' ), array( 'yf-base' ), YF_VERSION );
	wp_enqueue_style( 'yf-herbier-shop', yf_asset( 'css/herbier-shop.css' ), array( 'yf-herbier' ), YF_VERSION );
	wp_enqueue_style( 'yf-herbier-pages', yf_asset( 'css/herbier-pages.css' ), array( 'yf-herbier' ), YF_VERSION );
	wp_enqueue_style( 'yf-herbier-marketing', yf_asset( 'css/herbier-marketing.css' ), array( 'yf-herbier' ), YF_VERSION );
	// The sign-in dialog and the mini basket appear on every page: the commerce sheet is always there.
	wp_enqueue_style( 'yf-herbier-commerce', yf_asset( 'css/herbier-commerce.css' ), array( 'yf-herbier' ), YF_VERSION );
	// The palettes carry their own reds, tuned for 4.5:1 text contrast; a chosen accent replaces the day red only.
	$accent = sanitize_hex_color( (string) yf_opt( 'herbier.accent', '#c2381a' ) );
	if ( $accent && ! in_array( strtolower( $accent ), array( '#c2381a', '#d8401f' ), true ) ) {
		wp_add_inline_style( 'yf-herbier', ':root.hb-root{--hb-signal:' . $accent . '}' );
	}

	wp_enqueue_script(
		'yf-herbier',
		yf_asset( 'js/herbier.js' ),
		array( 'yf-theme' ),
		YF_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	$clock = yf_hb_clock();
	wp_add_inline_script(
		'yf-herbier',
		'window.hbConfig=' . wp_json_encode(
			array(
				'tod'      => (string) yf_opt( 'herbier.tod', 'auto' ),
				'night'    => yf_hb_night_on(),
				'offset'   => (int) $clock['offset'],
				'motion'   => yf_on( 'herbier.motion' ),
				'rtl'      => yf_rtl(),
				'lang'     => yf_lang(),
				'cartUrl'  => yf_wc() ? wc_get_cart_url() : '',
				'ajax'     => yf_wc() ? WC_AJAX::get_endpoint( '%%endpoint%%' ) : '',
				'i18n'     => yf_hb_js_strings(),
			)
		) . ';',
		'before'
	);
}
add_action( 'wp_enqueue_scripts', 'yf_hb_assets', 40 );

/**
 * Late styles: Herbier's sheets after every module's own, so they win on
 * equal specificity.
 */
function yf_hb_late_styles() {
	if ( ! yf_hb_active() ) {
		return;
	}
	foreach ( array( 'yf-herbier', 'yf-herbier-shop', 'yf-herbier-pages', 'yf-herbier-marketing', 'yf-herbier-commerce' ) as $h ) {
		if ( wp_style_is( $h, 'enqueued' ) ) {
			wp_dequeue_style( $h );
			wp_enqueue_style( $h );
		}
	}
}
add_action( 'wp_enqueue_scripts', 'yf_hb_late_styles', 999 );

/**
 * The early head: Atelier's preloads replaced by Herbier's.
 */
function yf_hb_head_swap() {
	if ( ! yf_hb_active() ) {
		return;
	}
	remove_action( 'wp_head', 'yf_layout_head', 2 );
	remove_action( 'wp_head', 'yf_layout_meta_theme_color', 3 );
	remove_action( 'wp_footer', 'yf_shop_sticky_bar', 5 );
	// Herbier's living clock replaces the promise strip under the header.
	remove_action( 'yf_after_header', 'yf_layout_promise_strip' );
	add_action( 'wp_head', 'yf_hb_head', 2 );
}
add_action( 'wp', 'yf_hb_head_swap', 30 );

/**
 * Prints the JS flag, the time of day (before the first paint, so the
 * palette never flashes), the font preloads and the LCP image preloads.
 */
function yf_hb_head() {
	$mode  = (string) yf_opt( 'herbier.tod', 'auto' );
	$night = yf_hb_night_on();
	if ( 'night' === $mode && ! $night ) {
		$mode = 'dusk';
	}
	$off = (int) yf_now()->getOffset();
	// Tiny and inline on purpose: it must run before the first paint.
	$js  = '(function(d){d.className+=" yf-js hb-root' . ( yf_hb_ink_on() ? '' : ' hb-soft' ) . '";var m=' . wp_json_encode( $mode ) . ',t="day",N=' . ( $night ? '1' : '0' ) . ';';
	$js .= 'if(m==="auto"){var n=new Date(Date.now()+' . ( $off * 1000 ) . '),h=n.getUTCHours();t=h>=5&&h<8?"dawn":h>=8&&h<17?"day":h>=17&&h<20?"dusk":N?"night":"dusk";}';
	$js .= 'else if(m!=="off"){t=m;}';
	$js .= 'try{var o=localStorage.getItem("hbTod");if(o&&m!=="off"&&/^(dawn|day|dusk|night)$/.test(o)&&(N||o!=="night"))t=o}catch(e){}';
	$js .= 'd.setAttribute("data-hb-tod",t);if(!window.matchMedia||!matchMedia("(prefers-reduced-motion: reduce)").matches)d.className+=" hb-motion";})(document.documentElement);';
	echo '<script>' . $js . "</script>\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static script with JSON-encoded values.

	$fonts = yf_rtl()
		? array( 'readex-pro-arabic-wght-normal.woff2', 'geist-mono-latin-wght-normal.woff2' )
		: array( 'newsreader-latin-opsz-normal.woff2', 'readex-pro-latin-wght-normal.woff2', 'geist-mono-latin-wght-normal.woff2' );
	foreach ( $fonts as $f ) {
		echo '<link rel="preload" href="' . esc_url( yf_asset( 'fonts/herbier/' . $f ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	}
	$tod    = yf_hb_tod();
	$colors = array(
		'dawn'  => '#efe9e4',
		'day'   => '#f2f1ec',
		'dusk'  => '#e6ded4',
		'night' => '#0f0f0e',
	);
	echo '<meta name="theme-color" content="' . esc_attr( $colors[ $tod ] ) . '">' . "\n";
	echo '<meta name="view-transition" content="same-origin">' . "\n";

	/** This filter is documented in inc/modules/layout/assets.php */
	$images = (array) apply_filters( 'yf_preload_images', array() );
	foreach ( array_slice( $images, 0, 1 ) as $img ) {
		$id = is_numeric( $img ) ? (int) $img : ( is_array( $img ) && ! empty( $img['id'] ) ? (int) $img['id'] : 0 );
		if ( ! $id ) {
			continue;
		}
		$size   = is_array( $img ) && ! empty( $img['size'] ) ? (string) $img['size'] : 'large';
		$href   = (string) wp_get_attachment_image_url( $id, $size );
		$srcset = (string) wp_get_attachment_image_srcset( $id, $size );
		if ( $href ) {
			echo '<link rel="preload" as="image" fetchpriority="high" href="' . esc_url( $href ) . '"' . ( $srcset ? ' imagesrcset="' . esc_attr( $srcset ) . '" imagesizes="' . esc_attr( is_array( $img ) && ! empty( $img['sizes'] ) ? $img['sizes'] : '50vw' ) . '"' : '' ) . ">\n";
		}
	}
}
