<?php
/**
 * Front page: the hero and the sections chosen in the Customizer, or the
 * page's own content (block editor or Elementor).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( yalla_theme_home_uses_content() ) {
	get_header();
	while ( have_posts() ) {
		the_post();
		echo '<div class="yl-page-content">';
		the_content();
		echo '</div>';
	}
	get_footer();
	return;
}

$yalla_sections = yalla_theme_home_sections();
$yalla_media    = yalla_theme_hero_media();
get_header(
	null,
	in_array( 'hero', $yalla_sections, true ) ? array(
		'head'  => 'home',
		'media' => $yalla_media,
	) : array()
);
echo '<div class="yl-home">';
foreach ( $yalla_sections as $yalla_key ) {
	yalla_theme_home_section( $yalla_key );
}
echo '</div>';
get_footer();
