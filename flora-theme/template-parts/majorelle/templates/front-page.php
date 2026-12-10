<?php
/**
 * Majorelle home page (docs/LIGHT-STAGE.md §6): the stage sections in the
 * order of Flora Admin › Pages › Majorelle home (inc/modules/majorelle/home.php).
 * A home page built in the Yalla Editor or Elementor keeps its own layout.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$mj_front   = 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
$mj_builder = $mj_front && function_exists( 'yf_sections_page_builder' ) ? yf_sections_page_builder( $mj_front ) : '';

if ( in_array( $mj_builder, array( 'yalla', 'elementor' ), true ) ) {
	require YF_DIR . 'front-page.php';
	return;
}
get_header();
echo '<div class="mj-home">';
yf_mj_home();
echo '</div>';
get_footer();
