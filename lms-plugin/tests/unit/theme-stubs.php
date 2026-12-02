<?php
/**
 * The few WordPress functions the Yalla theme helpers under test call.
 *
 * @package YallaLMS
 */

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals, Universal.Files.SeparateFunctionsFromOO -- test doubles of WordPress functions.

if ( ! function_exists( 'yalla_test_theme_dir' ) ) {
	/**
	 * The Yalla theme next to the plugin: yalla-theme/ in development, lms-theme/ in the app-lms repository.
	 *
	 * @return string Directory with a trailing slash, or '' when the theme is not there.
	 */
	function yalla_test_theme_dir() {
		foreach ( array( 'yalla-theme', 'lms-theme' ) as $d ) {
			$dir = dirname( YALLA_LMS_DIR ) . '/' . $d . '/';
			if ( is_readable( $dir . 'functions.php' ) ) {
				return $dir;
			}
		}
		return '';
	}
}

if ( ! function_exists( 'add_action' ) ) {
	function add_action() {}
}
if ( ! function_exists( 'add_filter' ) ) {
	function add_filter() {}
}
if ( ! function_exists( '__' ) ) {
	function __( $text ) {
		return $text;
	}
}
if ( ! function_exists( 'esc_attr' ) ) {
	function esc_attr( $text ) {
		return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
	}
}
if ( ! function_exists( 'wp_parse_url' ) ) {
	function wp_parse_url( $url, $component = -1 ) {
		return parse_url( $url, $component ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url
	}
}
if ( ! function_exists( 'wp_parse_str' ) ) {
	function wp_parse_str( $input, &$result ) {
		parse_str( (string) $input, $result );
	}
}
if ( ! function_exists( 'get_theme_mod' ) ) {
	function get_theme_mod( $name, $fallback = false ) {
		return array_key_exists( $name, ThemeHelpersTest::$mods ) ? ThemeHelpersTest::$mods[ $name ] : $fallback;
	}
}
