<?php
/**
 * Contract suite bootstrap: loads the WordPress site named by YALLA_LMS_WP_LOAD.
 *
 * @package YallaLMS
 */

$yalla_lms_wp_load = getenv( 'YALLA_LMS_WP_LOAD' );
if ( $yalla_lms_wp_load && is_readable( $yalla_lms_wp_load ) ) {
	// WordPress expects a web request; a CLI run has none.
	$_SERVER['HTTP_HOST']   = $_SERVER['HTTP_HOST'] ?? 'localhost';
	$_SERVER['REQUEST_URI'] = $_SERVER['REQUEST_URI'] ?? '/';
	require_once $yalla_lms_wp_load;
	define( 'YALLA_LMS_CONTRACT_WP', true );
}
