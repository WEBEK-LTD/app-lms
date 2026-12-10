<?php
/**
 * Majorelle: styles and scripts. The base styles of the theme stay (every
 * module's markup relies on them); Majorelle sets its own tokens over them
 * and adds one stylesheet for what every page has, plus one per page type.
 *
 *   mj-base.css      fonts, tokens, type, buttons, header, footer, menus, product cards
 *   mj-sections.css  page sections (home, landing pages, policies)
 *   mj-shop.css      shop, categories, search results
 *   mj-product.css   the product page
 *   mj-checkout.css  cart, checkout, account, sign-in
 *   mj-journal.css   journal, posts, search, 404
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Asset URL under assets/majorelle/.
 *
 * @param string $path Path.
 * @return string
 */
function yf_mj_asset( $path ) {
	return YF_URI . 'assets/majorelle/' . ltrim( $path, '/' );
}

/**
 * Asset version: the file's time while developing, the theme version otherwise.
 *
 * @param string $path Path under assets/majorelle/.
 * @return string
 */
function yf_mj_ver( $path ) {
	$file = YF_DIR . 'assets/majorelle/' . $path;
	return ( defined( 'WP_DEBUG' ) && WP_DEBUG && is_readable( $file ) ) ? YF_VERSION . '.' . filemtime( $file ) : YF_VERSION;
}

/**
 * Which page-type stylesheets this request needs.
 *
 * @return string[]
 */
function yf_mj_page_styles() {
	$out = array();
	$wc  = yf_wc();
	if ( $wc && is_product() ) {
		$out[] = 'product';
	} elseif ( $wc && ( is_shop() || is_product_taxonomy() || ( is_search() && 'product' === get_query_var( 'post_type' ) ) ) ) {
		$out[] = 'shop';
	} elseif ( $wc && ( is_cart() || is_checkout() || is_account_page() ) ) {
		$out[] = 'checkout';
	} elseif ( is_front_page() || is_page() ) {
		$out[] = 'sections';
	}
	if ( is_home() || is_singular( 'post' ) || is_search() || is_404() || ( is_archive() && ! ( $wc && is_product_taxonomy() ) && ! ( $wc && is_shop() ) ) ) {
		$out[] = 'journal';
		$out[] = 'sections';
	}
	return array_values( array_unique( $out ) );
}

/**
 * Enqueues Majorelle's assets (after the modules' own, so its rules win).
 */
function yf_mj_assets() {
	if ( ! yf_mj_active() ) {
		return;
	}
	wp_enqueue_style( 'yf-mj-base', yf_mj_asset( 'css/mj-base.css' ), array( 'yf-layout' ), yf_mj_ver( 'css/mj-base.css' ) );
	wp_enqueue_style( 'yf-mj-stage', yf_mj_asset( 'css/mj-stage.css' ), array( 'yf-mj-base' ), yf_mj_ver( 'css/mj-stage.css' ) );
	wp_add_inline_style( 'yf-mj-base', yf_mj_design_css() );
	foreach ( yf_mj_page_styles() as $k ) {
		wp_enqueue_style( 'yf-mj-' . $k, yf_mj_asset( 'css/mj-' . $k . '.css' ), array( 'yf-mj-base' ), yf_mj_ver( 'css/mj-' . $k . '.css' ) );
	}
	wp_enqueue_script(
		'yf-mj',
		yf_mj_asset( 'js/majorelle.js' ),
		array( 'yf-theme' ),
		yf_mj_ver( 'js/majorelle.js' ),
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	wp_enqueue_script(
		'yf-mj-stage',
		yf_mj_asset( 'js/mj-stage.js' ),
		array( 'yf-mj' ),
		yf_mj_ver( 'js/mj-stage.js' ),
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
}
add_action( 'wp_enqueue_scripts', 'yf_mj_assets', 40 );

/**
 * Design › Majorelle as tokens: colours, glass strength, and the fonts
 * switched off (the device's own faces).
 *
 * @return string CSS.
 */
function yf_mj_design_css() {
	$css = '';
	$map = array(
		'mj.accent' => '--mj-accent',
		'mj.bg'     => '--mj-bg',
		'mj.blush'  => '--mj-blush',
	);
	foreach ( $map as $key => $var ) {
		$v = sanitize_hex_color( (string) yf_opt( $key, '' ) );
		if ( $v ) {
			$css .= $var . ':' . $v . ';';
		}
	}
	$css .= '--mj-glass-blur:' . max( 0, min( 40, (int) yf_opt( 'mj.glass', 20 ) ) ) . 'px;';
	if ( ! yf_on( 'mj.fonts' ) ) {
		$css .= '--mj-display:system-ui,-apple-system,"Segoe UI",sans-serif;--mj-text:system-ui,-apple-system,"Segoe UI",sans-serif;--mj-mono:ui-monospace,Menlo,monospace;--mj-ar:Tahoma,"Noto Sans Arabic",sans-serif;';
	}
	return ':root{' . $css . '}';
}

/**
 * Body classes for the grain and the motion level.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_mj_design_body( $classes ) {
	if ( yf_mj_active() ) {
		if ( ! yf_on( 'mj.grain' ) ) {
			$classes[] = 'mj-no-grain';
		}
		$classes[] = 'mj-motion-' . sanitize_html_class( (string) yf_opt( 'mj.motion', 'full' ) );
	}
	return $classes;
}
add_filter( 'body_class', 'yf_mj_design_body' );

/**
 * Builders (Yalla Editor, Elementor) draw Majorelle sections in their
 * preview: the section styles come with them.
 */
function yf_mj_section_styles() {
	if ( ! wp_style_is( 'yf-mj-base', 'enqueued' ) && ! wp_style_is( 'yf-mj-base', 'done' ) ) {
		wp_enqueue_style( 'yf-mj-base', yf_mj_asset( 'css/mj-base.css' ), array( 'yf-layout' ), yf_mj_ver( 'css/mj-base.css' ) );
	}
	if ( ! wp_style_is( 'yf-mj-stage', 'enqueued' ) && ! wp_style_is( 'yf-mj-stage', 'done' ) ) {
		wp_enqueue_style( 'yf-mj-stage', yf_mj_asset( 'css/mj-stage.css' ), array( 'yf-mj-base' ), yf_mj_ver( 'css/mj-stage.css' ) );
	}
	if ( ! wp_style_is( 'yf-mj-sections', 'enqueued' ) && ! wp_style_is( 'yf-mj-sections', 'done' ) ) {
		wp_enqueue_style( 'yf-mj-sections', yf_mj_asset( 'css/mj-sections.css' ), array( 'yf-mj-base' ), yf_mj_ver( 'css/mj-sections.css' ) );
	}
	if ( ! wp_script_is( 'yf-mj', 'enqueued' ) && ! wp_script_is( 'yf-mj', 'done' ) && wp_script_is( 'yf-theme', 'registered' ) ) {
		wp_enqueue_script( 'yf-mj', yf_mj_asset( 'js/majorelle.js' ), array( 'yf-theme' ), yf_mj_ver( 'js/majorelle.js' ), true );
	}
	if ( ! wp_script_is( 'yf-mj-stage', 'enqueued' ) && ! wp_script_is( 'yf-mj-stage', 'done' ) && wp_script_is( 'yf-theme', 'registered' ) ) {
		wp_enqueue_script( 'yf-mj-stage', yf_mj_asset( 'js/mj-stage.js' ), array( 'yf-mj' ), yf_mj_ver( 'js/mj-stage.js' ), true );
	}
}

/**
 * Font preloads: the display and text faces of the page's script.
 *
 * @param string[] $files Files.
 * @return string[]
 */
function yf_mj_font_preloads( $files ) {
	if ( ! yf_mj_active() ) {
		return $files;
	}
	if ( yf_rtl() ) {
		return array(
			yf_mj_asset( 'fonts/readex-pro/readex-pro-arabic-wght-normal.woff2' ),
			yf_mj_asset( 'fonts/bricolage-grotesque/bricolage-grotesque-latin-standard-normal.woff2' ),
		);
	}
	return array(
		yf_mj_asset( 'fonts/bricolage-grotesque/bricolage-grotesque-latin-standard-normal.woff2' ),
		yf_mj_asset( 'fonts/inter-tight/inter-tight-latin-wght-normal.woff2' ),
	);
}
add_filter( 'yf_font_preloads', 'yf_mj_font_preloads' );

/**
 * The address bar takes the paper colour.
 */
function yf_mj_theme_color() {
	if ( yf_mj_active() ) {
		echo '<meta name="theme-color" content="#f3eee5">' . "\n";
	}
}
add_action( 'wp_head', 'yf_mj_theme_color', 4 );

/**
 * Words for the script (cursor labels).
 */
function yf_mj_js_strings() {
	if ( yf_mj_active() && wp_script_is( 'yf-mj', 'enqueued' ) ) {
		wp_add_inline_script(
			'yf-mj',
			'window.mjConfig=' . wp_json_encode(
				array(
					'drag'  => __( 'Drag', 'yalla-flora' ),
					'view'  => __( 'View', 'yalla-flora' ),
					/* translators: %s: time left, e.g. "2h 28m". */
					'left'  => __( 'Same-day · %s left', 'yalla-flora' ),
					/* translators: 1: hours, 2: minutes (short units, e.g. "2h 28m"). */
					'hm'    => __( '%1$dh %2$dm', 'yalla-flora' ),
					/* translators: %d: minutes (short unit, e.g. "28m"). */
					'mOnly' => __( '%dm', 'yalla-flora' ),
					'next'  => __( 'Next-day delivery', 'yalla-flora' ),
					'later' => __( 'Order now for a later day', 'yalla-flora' ),
					'turn'  => __( 'Drag to turn', 'yalla-flora' ),
					'add'   => __( 'Add', 'yalla-flora' ),
					'open'  => __( 'Open', 'yalla-flora' ),
					/* translators: %s: product name */
					'save'  => __( 'Save %s to your wishlist', 'yalla-flora' ),
					/* translators: %s: product name */
					'addTo' => __( 'Add %s to your basket', 'yalla-flora' ),
					/* translators: %s: product name */
					'choose' => __( 'Choose a size of %s', 'yalla-flora' ),
					/* translators: 1: products shown, 2: products matching */
					'showing' => __( 'Showing %1$s of %2$s', 'yalla-flora' ),
					/* translators: 1: shown, 2: total, 3: left */
					'moreNote' => __( '%1$d of %2$d · %3$d more · loads by itself as you scroll', 'yalla-flora' ),
					/* translators: %s: gift name */
					'giftOn' => __( '%s is on us with this order.', 'yalla-flora' ),
					/* translators: 1: amount left, 2: gift name */
					'giftLeft' => __( 'Add %1$s more and %2$s is on us.', 'yalla-flora' ),
					'home'  => home_url( '/' ),
					'store' => rest_url( 'wc/store/v1/' ),
				)
			) . ';',
			'before'
		);
	}
}
add_action( 'wp_enqueue_scripts', 'yf_mj_js_strings', 41 );

