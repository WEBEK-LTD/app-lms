<?php
/**
 * Herbier: the home page.
 *
 * The page set as the front page draws its own builder layout, or its own
 * Greenhouse sections when it has them (saved with the Yalla Editor);
 * otherwise the Greenhouse home (yf_hb_greenhouse_home()): the BLOOM hero,
 * the Colour Bloom, the corridor, the sun sale, the app and the Index.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

$hb_page = 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
$hb_secs = $hb_page ? yf_hb_page_sections( $hb_page ) : array();
$hb_done = false;

if ( $hb_page && ! $hb_secs && function_exists( 'yf_layout_has_builder' ) && yf_layout_has_builder( $hb_page ) ) {
	while ( have_posts() ) {
		the_post();
		echo '<div class="hb-built">';
		the_content();
		echo '</div>';
	}
	$hb_done = true;
}
if ( ! $hb_done ) {
	$hb_own = false;
	foreach ( $hb_secs as $hb_s ) {
		if ( isset( $hb_s['type'] ) && in_array( $hb_s['type'], array( 'bloomhero', 'colourbloom', 'corridor', 'sunsale', 'catalogue' ), true ) ) {
			$hb_own = true;
			break;
		}
	}
	if ( ! $hb_own ) {
		$hb_secs = yf_hb_greenhouse_home();
	}
	echo '<div class="hb-home">';
	yf_hb_render_sections( $hb_secs, array( 'page' => $hb_page ) );
	echo '</div>';
}

yf_hb_get_footer();
