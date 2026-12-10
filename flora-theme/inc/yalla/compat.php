<?php
/**
 * The names the shared Yalla files (yalla-editor/, inc/yalla/license.php)
 * expect from the theme they run in. The Yalla theme (lms-theme) defines
 * them in its own files; here they map to the flower theme.
 *
 * yalla-editor/ and inc/yalla/license.php are copies: never edit them here.
 * Change lms-theme, then run bin/sync-yalla.sh.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

if ( ! defined( 'YALLA_THEME_RELEASE_SLUG' ) ) {
	define( 'YALLA_THEME_RELEASE_SLUG', 'yalla-flora' ); // Updates come from Yallapp's /theme/yalla-flora/info.
}

if ( ! function_exists( 'yalla_theme_icons' ) ) {
	/**
	 * Icon set used by the Yalla Editor.
	 *
	 * @return array<string,string>
	 */
	function yalla_theme_icons() {
		return yf_icons();
	}
}

if ( ! function_exists( 'yalla_theme_icon' ) ) {
	/**
	 * Inline SVG icon for the Yalla Editor.
	 *
	 * @param string $name      Key.
	 * @param int    $size      Size.
	 * @param string $css_class Class.
	 * @return string
	 */
	function yalla_theme_icon( $name, $size = 18, $css_class = '' ) {
		return yf_icon( $name, $size, trim( 'yl-i ' . $css_class ) );
	}
}

if ( ! function_exists( 'yalla_theme_social_networks' ) ) {
	/**
	 * Social networks the theme can link to.
	 *
	 * @return array<string,string>
	 */
	function yalla_theme_social_networks() {
		return yf_social_networks();
	}
}

if ( ! function_exists( 'yalla_theme_num' ) ) {
	/**
	 * Localised number.
	 *
	 * @param int|float $n        Number.
	 * @param int       $decimals Decimals.
	 * @return string
	 */
	function yalla_theme_num( $n, $decimals = 0 ) {
		return yf_num( $n, $decimals );
	}
}

if ( ! function_exists( 'yalla_theme_builder_on' ) ) {
	/**
	 * Is a page builder's integration on?
	 *
	 * @param string $builder yalla | elementor | gutenberg.
	 * @return bool
	 */
	function yalla_theme_builder_on( $builder ) {
		return yf_builder_on( $builder );
	}
}

/**
 * Social networks: key => name.
 *
 * @return array<string,string>
 */
function yf_social_networks() {
	return array(
		'instagram' => 'Instagram',
		'facebook'  => 'Facebook',
		'tiktok'    => 'TikTok',
		'pinterest' => 'Pinterest',
		'youtube'   => 'YouTube',
		'x'         => 'X',
		'whatsapp'  => 'WhatsApp',
		'snapchat'  => 'Snapchat',
		'linkedin'  => 'LinkedIn',
	);
}

/**
 * The Yalla Editor's widget group for the flower sections.
 */
add_filter(
	'yalla_editor_groups',
	function ( $groups ) {
		$groups = (array) $groups;
		$groups['flora'] = __( 'Flower shop', 'yalla-flora' );
		return $groups;
	}
);
