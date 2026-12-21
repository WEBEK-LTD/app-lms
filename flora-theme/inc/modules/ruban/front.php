<?php
/**
 * Ruban on the front end (stage 0): a body class and the bare stylesheet
 * that shows the template is on. Its look comes with the visual spec.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Body class.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_rb_body_class( $classes ) {
	$classes[] = 'rb';
	return $classes;
}
add_filter( 'body_class', 'yf_rb_body_class' );

/**
 * Stylesheet and script.
 */
function yf_rb_assets() {
	wp_enqueue_style( 'yf-rb', YF_URI . 'assets/ruban/css/rb-base.css', array( 'yf-base' ), YF_VERSION );
	if ( is_front_page() ) {
		wp_enqueue_script( 'yf-rb', YF_URI . 'assets/ruban/js/ruban.js', array(), YF_VERSION, true );
	}
}
add_action( 'wp_enqueue_scripts', 'yf_rb_assets', 30 );
