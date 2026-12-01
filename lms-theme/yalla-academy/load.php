<?php
/**
 * Yalla Academy: a complete front-end look for the Yalla theme (header, home
 * sections, course pages, shop, cart, checkout, journal, contact, footer),
 * chosen as the style "Yalla Academy" (Customizer › Yalla theme › Style, or
 * Appearance › Yalla Templates › Yalla Academy).
 *
 * Its settings are always registered (Customizer › Yalla Academy); the rest
 * loads on `init` once the style is active, after a template preview has
 * applied its settings. The theme's own header.php and footer.php hand over
 * to the files here, and its templates are swapped for the ones here.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

define( 'YALLA_AC_VERSION', YALLA_THEME_VERSION );
define( 'YALLA_AC_DIR', YALLA_THEME_DIR . 'yalla-academy' );
define( 'YALLA_AC_URI', YALLA_THEME_URI . 'yalla-academy' );

/**
 * Is the Yalla Academy look active on this request?
 *
 * @return bool
 */
function yalla_ac_active() {
	return function_exists( 'yalla_theme_style' ) && 'yalla-academy' === yalla_theme_style();
}

/**
 * Runs a setup step now when its hook has already run, else on the hook.
 *
 * @param string   $hook     Action.
 * @param callable $callback Step.
 * @param int      $priority Priority.
 */
function yalla_ac_when( $hook, $callback, $priority = 10 ) {
	if ( did_action( $hook ) && ! doing_action( $hook ) ) {
		call_user_func( $callback );
	} else {
		add_action( $hook, $callback, $priority );
	}
}

/* Image sizes are always registered, so photos uploaded before switching have them too. */
add_action(
	'after_setup_theme',
	function () {
		add_image_size( 'yac-card', 720, 470, true );
		add_image_size( 'yac-wide', 1600, 686, true );
		add_image_size( 'yac-social', 1200, 630, true );
	}
);

require YALLA_AC_DIR . '/inc/helpers.php';
require YALLA_AC_DIR . '/inc/customizer.php';

/** Loads the look once it is the active style. */
function yalla_ac_boot() {
	static $done = false;
	if ( $done || ! yalla_ac_active() ) {
		return;
	}
	$done = true;
	foreach ( array( 'setup', 'bridge', 'assets', 'i18n', 'header-mode', 'prices', 'seo', 'contact', 'blog/blog', 'blog/article-meta', 'blog/blocks', 'lms', 'pages' ) as $file ) {
		require_once YALLA_AC_DIR . '/inc/' . $file . '.php';
	}
	if ( class_exists( 'WooCommerce' ) ) {
		require_once YALLA_AC_DIR . '/inc/woocommerce.php';
	}
	if ( did_action( 'elementor/loaded' ) || defined( 'ELEMENTOR_VERSION' ) ) {
		require_once YALLA_AC_DIR . '/inc/elementor/elementor.php';
	}
	/**
	 * Fires once the Yalla Academy look has loaded.
	 */
	do_action( 'yalla_ac_loaded' );
}
add_action( 'init', 'yalla_ac_boot', 2 );

/**
 * Another template was applied: the Yalla LMS design settings that Yalla
 * Academy changed (light, red, the sign-in page headline) go back to what they
 * were before.
 *
 * @param string $slug Template.
 */
function yalla_ac_template_applied( $slug ) {
	$before = get_option( 'yac_lms_design_before' );
	if ( 'yalla-academy' === $slug || ! is_array( $before ) || ! function_exists( 'yalla_lms' ) || ! yalla_lms()->settings() ) {
		return;
	}
	yalla_lms()->settings()->update( $before );
	delete_option( 'yac_lms_design_before' );
}
add_action( 'yalla_theme_tpl_applied', 'yalla_ac_template_applied' );
add_action(
	'yalla_theme_tpl_restored',
	function () {
		yalla_ac_template_applied( '' );
	}
);
