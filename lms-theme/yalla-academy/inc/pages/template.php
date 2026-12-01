<?php
/**
 * Full-width template for designed pages shown in their block version (Elementor not building them).
 * Mirrors the theme's Elementor branch of page.php: header, the content edge to edge, footer.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yacp_post = get_queried_object();
$yacp_hero = $yacp_post instanceof WP_Post && false !== strpos( $yacp_post->post_content, 'yac-hero-shell' ) && 0 === strpos( ltrim( preg_replace( '/^\s*<!--[^>]*-->\s*/', '', $yacp_post->post_content ) ), '<section class="yac-hero-shell' );
yalla_ac_header_mode( $yacp_hero ? 'overlay' : 'solid' );
get_header();
while ( have_posts() ) {
	the_post();
	echo '<div class="yacp-canvas">';
	the_content();
	echo '</div>';
}
get_footer();
