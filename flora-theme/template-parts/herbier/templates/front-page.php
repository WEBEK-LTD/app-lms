<?php
/**
 * Herbier: the home page.
 *
 * The page set as the front page draws its sections (or its own builder
 * layout). With no front page yet, the content of the demo home is drawn,
 * so the template never opens on an empty screen.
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
	if ( ! $hb_secs ) {
		$hb_home = yf_hb_content_file( 'pages', 'home' );
		$hb_secs = isset( $hb_home['sections'] ) ? (array) $hb_home['sections'] : array();
	}
	echo '<div class="hb-home">';
	yf_hb_render_sections( $hb_secs, array( 'page' => $hb_page ) );
	echo '</div>';
}

yf_hb_get_footer();
