<?php
/**
 * Fluent page: Levels.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => yalla_fl_opt( 'levels_eb' ),
		'title'   => get_the_title(),
		'lead'    => has_excerpt() ? get_the_excerpt() : yalla_fl_opt( 'levels_lead' ),
	)
);
yalla_fl_part( 'levels', array( 'plain' => true ) );
yalla_fl_part( 'courses' );
yalla_fl_part( 'test' );
if ( '' !== trim( get_the_content() ) ) {
	echo '<div class="yl-wrap yl-prose yl-entry fl-entry">';
	the_content();
	echo '</div>';
}
get_footer();
