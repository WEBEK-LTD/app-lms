<?php
/**
 * The app section in the Greenhouse: its heading and its files. The module
 * (inc/modules/app) keeps the settings, the store links and the states;
 * template-parts/herbier/sections/app.php draws it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The heading it starts with.
 *
 * @param string $title Heading.
 * @return string
 */
function yf_hb_app_title( $title ) {
	/* translators: the app section's heading; the words in {braces} are set in colour. */
	return yf_hb_active() ? __( 'The greenhouse, {in your pocket.}', 'yalla-flora' ) : $title;
}
add_filter( 'yf_app_section_title', 'yf_hb_app_title' );

/**
 * Its stylesheet and script.
 *
 * @param array $files Files.
 * @return array
 */
function yf_hb_app_files( $files ) {
	return yf_hb_active() ? array(
		'css'       => yf_asset( 'css/herbier-app.css' ),
		'js'        => yf_asset( 'js/herbier-app.js' ),
		'css_after' => array( 'yf-app', 'yf-herbier' ),
	) : $files;
}
add_filter( 'yf_app_section_files', 'yf_hb_app_files' );

/**
 * Whether Herbier's home shows it: on the Greenhouse home, unless Flora
 * Admin › App takes it off; on a home put together by hand, only where its
 * sections name it. A page made in an editor loads the files itself, when it
 * holds the section.
 *
 * @param bool $on On.
 * @return bool
 */
function yf_hb_app_on_home( $on ) {
	if ( ! yf_hb_active() ) {
		return $on;
	}
	$id    = 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
	$types = $id ? array_column( yf_hb_page_sections( $id ), 'type' ) : array();
	if ( $id && ! $types && function_exists( 'yf_layout_has_builder' ) && yf_layout_has_builder( $id ) ) {
		return false;
	}
	return in_array( 'app', $types, true ) || ( yf_on( 'app.home' ) && ! array_intersect( $types, array( 'bloomhero', 'colourbloom', 'corridor', 'sunsale', 'catalogue' ) ) );
}
add_filter( 'yf_app_on_home', 'yf_hb_app_on_home' );
