<?php
/**
 * Front-end assets: tokens.css → base.css (+ design CSS) → layout.css,
 * theme.js deferred, font and LCP image preloads, the editor styles.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers and enqueues the base assets. Other modules depend on the
 * "yf-base" style and may depend on the "yf-theme" script (window.YF).
 */
function yf_layout_assets() {
	wp_register_style( 'yf-tokens', yf_asset( 'css/tokens.css' ), array(), YF_VERSION );
	wp_register_style( 'yf-base', yf_asset( 'css/base.css' ), array( 'yf-tokens' ), YF_VERSION );
	wp_register_style( 'yf-layout', yf_asset( 'css/layout.css' ), array( 'yf-base' ), YF_VERSION );
	wp_enqueue_style( 'yf-layout' );
	wp_add_inline_style( 'yf-base', yf_design_css() );

	wp_register_script(
		'yf-theme',
		yf_asset( 'js/theme.js' ),
		array(),
		YF_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	wp_enqueue_script( 'yf-theme' );
	wp_add_inline_script( 'yf-theme', 'window.yfConfig=' . wp_json_encode( yf_layout_js_config() ) . ';', 'before' );

	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}
add_action( 'wp_enqueue_scripts', 'yf_layout_assets', 5 );

/**
 * Settings and strings for theme.js.
 *
 * @return array
 */
function yf_layout_js_config() {
	$config = array(
		'ajax'     => admin_url( 'admin-ajax.php' ),
		'home'     => home_url( '/' ),
		'lang'     => yf_lang(),
		'rtl'      => yf_rtl(),
		'store'    => yf_wc() ? esc_url_raw( rest_url( 'wc/store/v1/products' ) ) : '',
		'nlNonce'  => wp_create_nonce( 'yf_layout_nl' ),
		'interval' => max( 3, (int) yf_opt( 'header.topbar_interval', 6 ) ),
		'i18n'     => array(
			'noResults' => __( 'Nothing found for this search. Try a flower or an occasion.', 'yalla-flora' ),
			'viewAll'   => __( 'See every result', 'yalla-flora' ),
			'products'  => __( 'Bouquets', 'yalla-flora' ),
			'error'     => __( 'Something went wrong. Please try again.', 'yalla-flora' ),
			'sending'   => __( 'One moment…', 'yalla-flora' ),
			'open'      => __( 'Open', 'yalla-flora' ),
			'close'     => __( 'Close', 'yalla-flora' ),
			'days'      => _x( 'd', 'countdown days', 'yalla-flora' ),
			'hours'     => _x( 'h', 'countdown hours', 'yalla-flora' ),
			'minutes'   => _x( 'm', 'countdown minutes', 'yalla-flora' ),
			'seconds'   => _x( 's', 'countdown seconds', 'yalla-flora' ),
		),
	);
	/**
	 * Filters window.yfConfig.
	 *
	 * @param array $config Config.
	 */
	return (array) apply_filters( 'yf_js_config', $config );
}

/**
 * Early head: the "JS is on" flag, the dismissed top bar, font preloads and
 * the LCP image preloads.
 */
function yf_layout_head() {
	$hash = yf_layout_topbar_hash();
	// Tiny and inline on purpose: it must run before the first paint.
	echo "<script>(function(d){d.className+=' yf-js';try{if(localStorage.getItem('yfTopbar')===" . wp_json_encode( $hash ) . ")d.className+=' yf-topbar-off'}catch(e){}})(document.documentElement);</script>\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static script, JSON-encoded value.

	foreach ( yf_layout_font_preloads() as $file ) {
		$href = preg_match( '#^https?://#', (string) $file ) ? (string) $file : yf_asset( 'fonts/' . $file );
		echo '<link rel="preload" href="' . esc_url( $href ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	}

	$images = array();
	// The arched image of a page's title band is the largest paint.
	if ( is_singular( array( 'page', 'post' ) ) && ! is_front_page() && has_post_thumbnail() && ! yf_layout_has_builder( get_queried_object_id() ) ) {
		$images[] = array(
			'id'   => (int) get_post_thumbnail_id( get_queried_object_id() ),
			'size' => is_page() ? 'yf-arch' : 'yf-wide',
		);
	}
	/**
	 * Images to preload as the largest paint (a hero photo).
	 *
	 * Each entry: an attachment id, or [ 'id' => int, 'size' => string ],
	 * or [ 'href' => url, 'srcset' => string, 'sizes' => string ].
	 *
	 * @param array $images Images.
	 */
	$images = (array) apply_filters( 'yf_preload_images', $images );
	$done   = array();
	foreach ( array_slice( $images, 0, 2 ) as $img ) {
		if ( is_numeric( $img ) ) {
			$img = array( 'id' => (int) $img );
		}
		if ( ! is_array( $img ) ) {
			continue;
		}
		$href   = isset( $img['href'] ) ? (string) $img['href'] : '';
		$srcset = isset( $img['srcset'] ) ? (string) $img['srcset'] : '';
		$sizes  = isset( $img['sizes'] ) ? (string) $img['sizes'] : '100vw';
		if ( ! empty( $img['id'] ) ) {
			$size   = isset( $img['size'] ) ? (string) $img['size'] : 'yf-wide';
			$href   = (string) wp_get_attachment_image_url( (int) $img['id'], $size );
			$srcset = (string) wp_get_attachment_image_srcset( (int) $img['id'], $size );
			$sizes  = isset( $img['sizes'] ) ? (string) $img['sizes'] : ( 'yf-arch' === $size ? '(min-width: 900px) 40vw, 90vw' : '100vw' );
		}
		if ( '' === $href || isset( $done[ $href ] ) ) {
			continue;
		}
		$done[ $href ] = true;
		echo '<link rel="preload" as="image" fetchpriority="high" href="' . esc_url( $href ) . '"' . ( '' !== $srcset ? ' imagesrcset="' . esc_attr( $srcset ) . '" imagesizes="' . esc_attr( $sizes ) . '"' : '' ) . ">\n";
	}
}
add_action( 'wp_head', 'yf_layout_head', 2 );

/**
 * Browser colour of the address bar.
 */
function yf_layout_meta_theme_color() {
	$paper = sanitize_hex_color( (string) yf_opt( 'design.paper', '#faf6f0' ) );
	echo '<meta name="theme-color" content="' . esc_attr( $paper ? $paper : '#faf6f0' ) . '">' . "\n";
}
add_action( 'wp_head', 'yf_layout_meta_theme_color', 3 );

/**
 * The block editor looks like the site: tokens, fonts, base styles.
 */
function yf_layout_editor_styles() {
	add_editor_style( array( 'assets/css/tokens.css', 'assets/css/base.css' ) );
}
add_action( 'after_setup_theme', 'yf_layout_editor_styles', 20 );

