<?php
/**
 * A page.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	yf_part( 'content/page' );
endwhile;

get_footer();
