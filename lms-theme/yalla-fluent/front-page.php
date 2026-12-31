<?php
/**
 * Fluent: the front page, the top part and then the sections in their order.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

get_header();
yalla_fl_part( 'hero' );
foreach ( yalla_fl_shown() as $yalla_key ) {
	yalla_fl_part( $yalla_key );
}
get_footer();
