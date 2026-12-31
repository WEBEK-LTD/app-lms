<?php
/**
 * Styles, scripts, fonts and the colour-mode bootstrap.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Google Fonts stylesheet URL for the chosen fonts (display=swap).
 *
 * @return string
 */
function yalla_theme_fonts_url() {
	// Fluent carries its fonts with it, unless another one was chosen.
	if ( ! get_theme_mod( 'yalla_google_fonts', true ) || ( 'fluent' === yalla_theme_style() && ! get_theme_mod( 'yalla_font_latin', '' ) && ! get_theme_mod( 'yalla_font_arabic', '' ) ) ) {
		return '';
	}
	$fonts = yalla_theme_fonts();
	// Families that stop at 700 are asked for the weights they have (Google rejects the rest).
	$to_700   = array( 'IBM Plex Sans Arabic', 'Readex Pro' );
	$families = array();
	foreach ( array_unique( array( $fonts['latin'], $fonts['arabic'] ) ) as $f ) {
		$families[] = 'family=' . str_replace( ' ', '+', $f ) . ':wght@' . ( in_array( $f, $to_700, true ) ? '400;500;600;700' : '400;500;600;700;800' );
	}
	return 'https://fonts.googleapis.com/css2?' . implode( '&', $families ) . '&display=swap';
}

/**
 * Front-end assets.
 */
function yalla_theme_assets() {
	if ( yalla_theme_is_plugin_screen() ) {
		return;
	}
	$fonts = yalla_theme_fonts_url();
	if ( $fonts ) {
		wp_enqueue_style( 'yalla-theme-fonts', $fonts, array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Google Fonts URLs carry no version.
	}
	wp_enqueue_style( 'yalla-theme', YALLA_THEME_URI . 'assets/css/theme.css', array(), YALLA_THEME_VERSION );
	wp_add_inline_style( 'yalla-theme', yalla_theme_tokens_css() );
	wp_enqueue_style( 'yalla-theme-features', YALLA_THEME_URI . 'assets/css/features.css', array( 'yalla-theme' ), YALLA_THEME_VERSION );

	if ( class_exists( 'WooCommerce' ) && yalla_theme_woo_templates() ) {
		wp_enqueue_style( 'yalla-theme-shop', YALLA_THEME_URI . 'assets/css/shop.css', array( 'yalla-theme' ), YALLA_THEME_VERSION );
	}

	wp_enqueue_script( 'yalla-theme', YALLA_THEME_URI . 'assets/js/theme.js', array(), YALLA_THEME_VERSION, true );
	$data = array(
		'i18n' => array(
			'menu'     => __( 'Menu', 'yalla' ),
			'close'    => __( 'Close', 'yalla' ),
			'dark'     => __( 'Switch to dark mode', 'yalla' ),
			'light'    => __( 'Switch to light mode', 'yalla' ),
			'copied'   => __( 'Link copied', 'yalla' ),
			'saved'    => __( 'Saved to your wishlist', 'yalla' ),
			'removed'  => __( 'Removed from your wishlist', 'yalla' ),
			'network'  => __( 'We couldn’t reach the site. Try again.', 'yalla' ),
			'signInTo' => __( 'Sign in to save courses.', 'yalla' ),
		),
	);
	if ( yalla_theme_lms() && is_user_logged_in() ) {
		$data['wish']  = esc_url_raw( rest_url( 'yalla-lms/v1/community/wish' ) );
		$data['nonce'] = wp_create_nonce( 'wp_rest' );
	}
	wp_localize_script( 'yalla-theme', 'yallaTheme', $data );

	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}

	// Skip the core block library's front-end CSS on screens built only from theme markup.
	if ( is_front_page() && ! is_home() && 'page' === get_option( 'show_on_front' ) && ! has_blocks( get_queried_object_id() ) ) {
		wp_dequeue_style( 'wp-block-library-theme' );
	}
}
add_action( 'wp_enqueue_scripts', 'yalla_theme_assets', 20 );

/**
 * Google Fonts: connect early.
 *
 * @param array  $urls          URLs.
 * @param string $relation_type Relation.
 * @return array
 */
function yalla_theme_resource_hints( $urls, $relation_type ) {
	if ( 'preconnect' === $relation_type && wp_style_is( 'yalla-theme-fonts', 'queue' ) ) {
		$urls[] = array(
			'href' => 'https://fonts.gstatic.com',
			'crossorigin',
		);
	}
	return $urls;
}
add_filter( 'wp_resource_hints', 'yalla_theme_resource_hints', 10, 2 );

/**
 * Style and colour-mode attributes on <html>.
 *
 * @param string $output Attributes.
 * @return string
 */
function yalla_theme_html_attributes( $output ) {
	if ( is_admin() || yalla_theme_is_plugin_screen() || doing_action( 'login_head' ) ) {
		return $output;
	}
	$mode = yalla_theme_mode();
	return $output . ' data-yl-style="' . esc_attr( yalla_theme_base_style() ) . '"' . ( 'fluent' === yalla_theme_style() ? ' data-yl-look="fluent"' : '' ) . ' data-yl-theme="' . esc_attr( $mode ) . '" data-yl-mode="' . esc_attr( 'auto' === $mode ? 'light' : $mode ) . '"';
}
add_filter( 'language_attributes', 'yalla_theme_html_attributes' );

/**
 * Resolves "auto" and the visitor's saved choice before the first paint.
 */
function yalla_theme_mode_script() {
	if ( yalla_theme_is_plugin_screen() ) {
		return;
	}
	$allow = yalla_theme_mode_switch() ? 'true' : 'false';
	$js    = '(function(d){var h=d.documentElement,m=h.getAttribute("data-yl-theme"),s=null;if(' . $allow . '){try{s=localStorage.getItem("yl-mode");}catch(e){}}'
		. 'if(s==="light"||s==="dark"){m=s;}if(m==="auto"){m=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}h.setAttribute("data-yl-mode",m);h.classList.add("yl-js");})(document);';
	if ( function_exists( 'wp_print_inline_script_tag' ) ) {
		wp_print_inline_script_tag( $js );
	} else {
		echo '<script>' . $js . '</script>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static script.
	}
}
add_action( 'wp_head', 'yalla_theme_mode_script', 1 );

/**
 * Course page: the plugin's script (enrol, wishlist, reviews) without its
 * fallback styles, which the theme replaces.
 */
function yalla_theme_course_assets() {
	if ( ! yalla_theme_lms() || ! is_singular( 'yl_course' ) || yalla_theme_is_plugin_screen() ) {
		return;
	}
	if ( method_exists( '\YallaLMS\Courses\Learning', 'assets' ) ) {
		\YallaLMS\Courses\Learning::assets();
	}
	wp_dequeue_style( 'yalla-learn' );
	wp_dequeue_style( 'yalla-fonts' );
	// The theme prints its own colours and fonts (Customizer first, then the
	// Yalla LMS design settings); the plugin's defaults would override them here.
	remove_action( 'wp_head', array( 'YallaLMS\Core\Design', 'head' ), 99 );
}
add_action( 'wp_enqueue_scripts', 'yalla_theme_course_assets', 30 );

/**
 * Block editor: theme fonts and tokens inside the editor canvas.
 */
function yalla_theme_editor_assets() {
	$fonts = yalla_theme_fonts_url();
	if ( $fonts ) {
		wp_enqueue_style( 'yalla-theme-editor-fonts', $fonts, array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
	}
}
add_action( 'enqueue_block_editor_assets', 'yalla_theme_editor_assets' );
