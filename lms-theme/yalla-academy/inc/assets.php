<?php
/**
 * Front-end and editor assets.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Asset version: the theme version.
 *
 * @param string $rel Relative path.
 * @return string
 */
function yalla_ac_asset_ver( $rel ) {
	unset( $rel );
	return YALLA_AC_VERSION;
}

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style( 'yac-main', YALLA_AC_URI . '/assets/css/main.css', array(), yalla_ac_asset_ver( 'assets/css/main.css' ) );

		if ( class_exists( 'WooCommerce' ) ) {
			wp_enqueue_style( 'yac-woo', YALLA_AC_URI . '/assets/css/woocommerce.css', array( 'yac-main' ), yalla_ac_asset_ver( 'assets/css/woocommerce.css' ) );
		}
		if ( function_exists( 'yalla_theme_lms' ) && yalla_theme_lms() ) {
			wp_enqueue_style( 'yac-lms', YALLA_AC_URI . '/assets/css/lms.css', array( 'yac-main' ), yalla_ac_asset_ver( 'assets/css/lms.css' ) );
		}
		// The brand colours chosen in Customizer › Yalla theme › Style and colours, when set.
		$brand = sanitize_hex_color( (string) get_theme_mod( 'yalla_brand', '' ) );
		$panel = sanitize_hex_color( (string) get_theme_mod( 'yalla_panel', '' ) );
		$vars  = '';
		if ( $brand && '#d4202b' !== strtolower( $brand ) ) {
			$vars .= '--yac-red:' . $brand . ';--yac-red-d:color-mix(in srgb,' . $brand . ' 86%,#000);';
		}
		if ( $panel && '#0a2a47' !== strtolower( $panel ) ) {
			$vars .= '--yac-navy:' . $panel . ';--yac-ink:' . $panel . ';--yac-navy-2:color-mix(in srgb,' . $panel . ' 90%,#fff);--yac-deep:color-mix(in srgb,' . $panel . ' 70%,#000);';
		}
		if ( $vars ) {
			wp_add_inline_style( 'yac-main', ':root{' . $vars . '}' );
		}

		/* Right-to-left fixes (Arabic, Urdu). The main sheets use logical properties, so this file is small. */
		if ( is_rtl() ) {
			wp_enqueue_style( 'yac-rtl', YALLA_AC_URI . '/assets/css/rtl.css', array( 'yac-main' ), yalla_ac_asset_ver( 'assets/css/rtl.css' ) );
		}

		wp_enqueue_script(
			'yac-main',
			YALLA_AC_URI . '/assets/js/main.js',
			array(),
			yalla_ac_asset_ver( 'assets/js/main.js' ),
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);

		if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
			wp_enqueue_script( 'comment-reply' );
		}
	}
);

/* Preload the font files used above the fold (they differ per language). */
add_action(
	'wp_head',
	function () {
		$f = yalla_ac_lang_fonts( yalla_ac_lang() );
		foreach ( $f['preload'] as $file ) {
			printf(
				'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
				esc_url( YALLA_AC_URI . '/assets/fonts/' . $file . '-normal.woff2' )
			);
		}
	},
	1
);

/*
 * Font-face + font stack, printed inline so fonts resolve relative to the theme.
 * Only the current language's script fonts are declared (see yalla_ac_lang_fonts()).
 */
add_action(
	'wp_head',
	function () {
		echo '<style id="yac-fonts">' . yalla_ac_lang_font_css( yalla_ac_lang() ) . '</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- built from fixed strings and esc_url().
	},
	2
);

/* Same fonts in the block editor (in the editing user's language). */
add_action(
	'enqueue_block_editor_assets',
	function () {
		wp_register_style( 'yac-editor-fonts', false, array(), YALLA_AC_VERSION );
		wp_enqueue_style( 'yac-editor-fonts' );
		wp_add_inline_style( 'yac-editor-fonts', yalla_ac_lang_font_css( yalla_ac_lang_from_locale( get_user_locale() ) ) );
	}
);
