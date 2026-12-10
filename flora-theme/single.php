<?php
/**
 * A single post (journal story) or any single item without its own template.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	if ( 'post' === get_post_type() || ! yf_layout_has_builder( get_the_ID() ) ) {
		yf_part( 'content/single' );
	} else {
		echo '<div class="yf-built-content">';
		the_content();
		echo '</div>';
	}
endwhile;

get_footer();
