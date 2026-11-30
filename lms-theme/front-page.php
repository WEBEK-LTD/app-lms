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
$yalla_media    = (int) get_theme_mod( 'yalla_hero_image', 0 );
if ( ! $yalla_media ) {
	foreach ( yalla_theme_popular_courses( 4 ) as $yalla_cid ) {
		if ( has_post_thumbnail( $yalla_cid ) ) {
			$yalla_media = $yalla_cid;
			break;
		}
	}
}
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
