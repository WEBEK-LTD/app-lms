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
 * Whether night turns dark. Off by default: night is a dimmer blush and
 * cream paper, like every other phase.
 *
 * @return bool
 */
function yf_hb_night_on() {
	return (bool) yf_opt( 'herbier.night', false );
}

/**
 * The palette for an hour of the shop's day.
 *
 * @param int|null $ts Timestamp.
 * @return string dawn|day|dusk|night
 */
function yf_hb_tod( $ts = null ) {
	$mode = (string) yf_opt( 'herbier.tod', 'auto' );
	if ( in_array( $mode, array( 'dawn', 'day', 'dusk', 'night' ), true ) ) {
		return $mode;
	}
	if ( 'off' === $mode ) {
		return 'day';
	}
	$h = (int) wp_date( 'G', null === $ts ? time() : (int) $ts );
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
	wp_enqueue_style( 'yf-herbier-home', yf_asset( 'css/herbier-home.css' ), array( 'yf-herbier' ), YF_VERSION );
	wp_enqueue_style( 'yf-herbier-gh', yf_asset( 'css/herbier-gh.css' ), array( 'yf-herbier-home' ), YF_VERSION );
	// The colours of Design › Herbier, with their computed text tones.
	$css = '';
	foreach ( yf_hb_tokens() as $k => $v ) {
		$css .= $k . ':' . $v . ';';
	}
	wp_add_inline_style( 'yf-herbier', ':root.hb-root,.hb-scope{' . $css . '}' );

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
	// The home sections in motion (they may stand on any page, through the editors).
	wp_enqueue_script(
		'yf-herbier-home',
		yf_asset( 'js/herbier-home.js' ),
		array( 'yf-herbier' ),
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
				'offset'   => (int) $clock['offset'],
				'sun'      => array_intersect_key( yf_hb_sun(), array_flip( array( 'rise', 'set' ) ) ),
				'sunWords' => yf_hb_sun_words(),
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
	foreach ( array( 'yf-herbier', 'yf-herbier-shop', 'yf-herbier-pages', 'yf-herbier-marketing', 'yf-herbier-commerce', 'yf-herbier-home', 'yf-herbier-gh' ) as $h ) {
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
	$off = (int) yf_now()->getOffset();
	// Tiny and inline on purpose: it must run before the first paint.
	$js  = '(function(d){d.className+=" yf-js hb-root' . ( yf_hb_night_on() ? ' hb-dark' : '' ) . '";var m=' . wp_json_encode( $mode ) . ',t="day";';
	$js .= 'if(m==="auto"){var n=new Date(Date.now()+' . ( $off * 1000 ) . '),h=n.getUTCHours();t=h>=5&&h<8?"dawn":h>=8&&h<17?"day":h>=17&&h<20?"dusk":"night";}';
	$js .= 'else if(m!=="off"){t=m;}';
	$js .= 'try{var o=localStorage.getItem("hbTod");if(o&&m!=="off"&&/^(dawn|day|dusk|night)$/.test(o))t=o}catch(e){}';
	// Low-end phones drop the glass blur (navigator.deviceMemory where known).
	$js .= 'd.setAttribute("data-hb-tod",t);if(!window.matchMedia||!matchMedia("(prefers-reduced-motion: reduce)").matches)d.className+=" hb-motion";if(navigator.deviceMemory&&navigator.deviceMemory<=2)d.className+=" hb-low";})(document.documentElement);';
	echo '<script>' . $js . "</script>\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static script with JSON-encoded values.

	$fonts = yf_rtl()
		? array( 'alexandria-arabic-700-normal.woff2', 'alexandria-arabic-400-normal.woff2', 'syne-latin-800-normal.woff2' )
		: array( 'syne-latin-800-normal.woff2', 'manrope-latin-wght-normal.woff2', 'space-mono-latin-400-normal.woff2' );
	foreach ( $fonts as $f ) {
		echo '<link rel="preload" href="' . esc_url( yf_asset( 'fonts/herbier/' . $f ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	}
	$tod    = yf_hb_tod();
	$colors = array(
		'dawn'  => '#dbe4f2',
		'day'   => '#d6e8f3',
		'dusk'  => '#f7d9c6',
		'night' => yf_hb_night_on() ? '#1b2430' : '#d4d8ea',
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
