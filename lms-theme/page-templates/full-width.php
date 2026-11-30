<?php
/**
 * Template Name: Full width (for page builders)
 * Template Post Type: page, post
 *
 * The site header and footer around the page content only.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

get_header();
while ( have_posts() ) {
	the_post();
	echo '<div class="yl-page-content">';
	the_content();
	echo '</div>';
}
get_footer();
