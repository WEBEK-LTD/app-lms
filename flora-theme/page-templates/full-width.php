<?php
/**
 * Template Name: Full width
 * Template Post Type: page, post
 *
 * The page's content across the whole width, under the title band (or
 * without it for pages built with Elementor or the Yalla Editor).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	if ( yf_layout_has_builder( get_the_ID() ) ) {
		echo '<div id="post-' . (int) get_the_ID() . '" class="' . esc_attr( implode( ' ', get_post_class( 'yf-built-content yf-full' ) ) ) . '">';
		the_content();
		echo '</div>';
	} else {
		yf_part( 'content/page', array( 'full' => true ) );
	}
endwhile;

get_footer();
