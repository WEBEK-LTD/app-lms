<?php
/**
 * The "app" section (Yalla Editor, Elementor, home): store buttons, the QR
 * code of /app, the perks and the phone screenshots set in Flora Admin › App.
 * Draws nothing until at least one store link is set. Templates override
 * its markup with template-parts/<template>/sections/app.php.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the section.
 */
function yf_app_register_section() {
	if ( ! function_exists( 'yf_register_section' ) || ! function_exists( 'yf_sec_t' ) ) {
		return;
	}
	yf_register_section(
		'app',
		array(
			'title'    => __( 'App download', 'yalla-flora' ),
			'desc'     => __( 'Your phone app: store buttons, a QR code to scan from a computer, its perks and screenshots (Flora Admin › App). Hidden until a store link is set.', 'yalla-flora' ),
			'icon'     => 'smartphone',
			'eicon'    => 'eicon-device-mobile',
			'keywords' => array( 'flora', 'app', 'download', 'mobile', 'application', 'store', 'qr' ),
			'controls' => array(
				'title'       => yf_sec_t( __( 'Heading', 'yalla-flora' ), __( 'Get our app', 'yalla-flora' ), 'text', array( 'help' => __( 'Put one word in {braces} for the italic accent.', 'yalla-flora' ) ) ),
				'lead'        => yf_sec_t( __( 'Text', 'yalla-flora' ), '', 'textarea', array( 'help' => __( 'Empty: no text under the heading.', 'yalla-flora' ) ) ),
				'show_perks'  => yf_sec_c( 'toggle', __( 'Show the perks', 'yalla-flora' ), true ),
				'show_shots'  => yf_sec_c( 'toggle', __( 'Show the screenshots', 'yalla-flora' ), true ),
				'show_qr'     => yf_sec_c( 'toggle', __( 'Show the QR code', 'yalla-flora' ), true, array( 'help' => __( 'Shown on computers; it opens /app, which sends each phone to its store.', 'yalla-flora' ) ) ),
				'show_rating' => yf_sec_c( 'toggle', __( 'Show the rating and downloads text', 'yalla-flora' ), true ),
			),
		)
	);
}
add_action( 'yf_sections_register', 'yf_app_register_section', 12 );

/**
 * Its styles whenever it is drawn with a store link.
 *
 * @param array  $s  Settings.
 * @param string $id Section id.
 * @return array
 */
function yf_app_section_settings( $s, $id ) {
	if ( 'app' === $id && yf_app_has_store() ) {
		yf_app_enqueue();
	}
	return $s;
}
add_filter( 'yf_section_settings', 'yf_app_section_settings', 10, 2 );
