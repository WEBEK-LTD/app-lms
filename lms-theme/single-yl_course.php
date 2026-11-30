<?php
/**
 * Single course (Yalla LMS). Keeps the plugin's data attributes and classes
 * that its script uses (enrol, wishlist, reviews, retake, complete) and the
 * yalla_lms_buy_button filter for paid courses.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( ! yalla_theme_lms() ) {
	get_template_part( 'single' );
	return;
}

the_post();
$yalla_cid    = get_the_ID();
$yalla_c      = yalla_theme_course( $yalla_cid );
$yalla_cat    = $yalla_c['cats'] ? $yalla_c['cats'][0] : null;
$yalla_crumbs = array( array( __( 'Courses', 'yalla' ), yalla_theme_courses_url() ) );
if ( $yalla_cat ) {
	$yalla_crumbs[] = array( $yalla_cat->name, get_term_link( $yalla_cat ) );
}
$yalla_crumbs[] = array( get_the_title(), '' );

get_header(
	null,
	array(
		'head'   => 'course',
		'course' => $yalla_cid,
		'media'  => has_post_thumbnail() ? $yalla_cid : 0,
		'crumbs' => $yalla_crumbs,
	)
);
get_template_part( 'template-parts/course/body', null, array( 'id' => $yalla_cid ) );
get_footer();
