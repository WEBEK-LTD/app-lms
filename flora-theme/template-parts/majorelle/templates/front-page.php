<?php
/**
 * Majorelle home page: the front page's stored sections; otherwise the
 * theme's own home page (builder content, or the sections stack).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$mj_front    = 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
$mj_sections = $mj_front ? yf_mj_page_sections( $mj_front ) : array();

if ( ! $mj_sections ) {
	require YF_DIR . 'front-page.php';
	return;
}
foreach ( $mj_sections as $mj_s ) {
	if ( 'newsletter' === ( $mj_s['type'] ?? '' ) ) {
		add_filter( 'yf_footer_newsletter', '__return_false' );
	}
}
get_header();
echo '<div class="mj-home">';
yf_mj_sections( $mj_sections );
echo '</div>';
get_footer();
