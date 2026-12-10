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
}
add_action( 'wp_enqueue_scripts', 'yf_mj_assets', 40 );

/**
 * Builders (Yalla Editor, Elementor) draw Majorelle sections in their
 * preview: the section styles come with them.
 */
function yf_mj_section_styles() {
	if ( ! wp_style_is( 'yf-mj-base', 'enqueued' ) && ! wp_style_is( 'yf-mj-base', 'done' ) ) {
		wp_enqueue_style( 'yf-mj-base', yf_mj_asset( 'css/mj-base.css' ), array( 'yf-layout' ), yf_mj_ver( 'css/mj-base.css' ) );
	}
	if ( ! wp_style_is( 'yf-mj-sections', 'enqueued' ) && ! wp_style_is( 'yf-mj-sections', 'done' ) ) {
		wp_enqueue_style( 'yf-mj-sections', yf_mj_asset( 'css/mj-sections.css' ), array( 'yf-mj-base' ), yf_mj_ver( 'css/mj-sections.css' ) );
	}
	if ( ! wp_script_is( 'yf-mj', 'enqueued' ) && ! wp_script_is( 'yf-mj', 'done' ) && wp_script_is( 'yf-theme', 'registered' ) ) {
		wp_enqueue_script( 'yf-mj', yf_mj_asset( 'js/majorelle.js' ), array( 'yf-theme' ), yf_mj_ver( 'js/majorelle.js' ), true );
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
			yf_mj_asset( 'fonts/aref-ruqaa/aref-ruqaa-arabic-400-normal.woff2' ),
			'ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-400-normal.woff2',
		);
	}
	return array(
		yf_mj_asset( 'fonts/bodoni-moda/bodoni-moda-latin-opsz-normal.woff2' ),
		yf_mj_asset( 'fonts/instrument-sans/instrument-sans-latin-wght-normal.woff2' ),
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
					'drag' => __( 'Drag', 'yalla-flora' ),
					'view' => __( 'View', 'yalla-flora' ),
				)
			) . ';',
			'before'
		);
	}
}
add_action( 'wp_enqueue_scripts', 'yf_mj_js_strings', 41 );

/**
 * The opening: once a session, a zellige star draws itself and the name of
 * the shop appears, then the page unfolds (under 1.2 s, a click skips it,
 * nothing at all for visitors who ask for less motion).
 */
function yf_mj_opening() {
	if ( ! yf_mj_active() || is_admin() || is_customize_preview() || ! is_front_page() ) {
		return;
	}
	$name = function_exists( 'yf_layout_shop_name' ) ? yf_layout_shop_name() : get_bloginfo( 'name' );
	?>
	<div class="mj-open" id="mj-open" aria-hidden="true"><div class="mj-open__in"><?php echo yf_mj_ornament( 'khatam', 'mj-open__star' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?><p class="mj-open__name"><?php echo yf_layout_wordmark( $name ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></p></div></div>
	<script>(function(){var o=document.getElementById('mj-open');try{if(sessionStorage.getItem('mjOpen')||matchMedia('(prefers-reduced-motion: reduce)').matches){o.parentNode.removeChild(o);return;}sessionStorage.setItem('mjOpen','1');}catch(e){o.parentNode.removeChild(o);}})();</script>
	<?php
}
add_action( 'wp_body_open', 'yf_mj_opening', 1 );
