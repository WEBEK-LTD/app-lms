<?php
/**
 * The home page. A page built with Elementor or the Yalla Editor (or with
 * blocks) is drawn full width; otherwise the default story of the shop is
 * told with the sections module (yf_sections_home(), in the order chosen
 * in Flora Admin), or by a small built-in fallback hero.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

$yf_page = 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
$yf_done = false;

if ( $yf_page && have_posts() ) {
	while ( have_posts() ) :
		the_post();
		if ( yf_layout_has_builder( get_the_ID() ) || '' !== trim( (string) get_post_field( 'post_content', get_the_ID() ) ) ) {
			echo '<div id="post-' . (int) get_the_ID() . '" class="' . esc_attr( implode( ' ', get_post_class( 'yf-built-content yf-home' ) ) ) . '">';
			the_content();
			echo '</div>';
			$yf_done = true;
		}
	endwhile;
	rewind_posts();
}

if ( ! $yf_done ) {
	if ( function_exists( 'yf_sections_home' ) && ( ! function_exists( 'yf_sections_home_needed' ) || yf_sections_home_needed() ) ) {
		// The sections module draws the home stack chosen in Flora Admin › Pages.
		// When that stack holds its own newsletter, the footer band steps aside.
		if ( function_exists( 'yf_sections_home_rows' ) ) {
			foreach ( (array) yf_sections_home_rows() as $yf_row ) {
				if ( is_array( $yf_row ) && ! empty( $yf_row['on'] ) && isset( $yf_row['id'] ) && 'newsletter' === $yf_row['id'] ) {
					add_filter( 'yf_footer_newsletter', '__return_false' );
					break;
				}
			}
		}
		yf_sections_home();
	} else {
		yf_part( 'content/home-fallback' );
	}
}

get_footer();
