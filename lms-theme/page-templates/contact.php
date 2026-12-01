<?php
/**
 * Template Name: Contact
 *
 * Ways to reach you (from Customizer › Yalla theme › Contact details), the
 * form (a form plugin's shortcode, or the page content), the address and
 * opening hours.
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
		'eyebrow' => __( 'Contact us', 'yalla' ),
		'title'   => get_theme_mod( 'yalla_contact_title', '' ) ? get_theme_mod( 'yalla_contact_title', '' ) : __( 'We’re here to {help.}', 'yalla' ),
		'lead'    => has_excerpt() ? get_the_excerpt() : __( 'Questions about a course, a payment or your certificate? Message us, call, or visit.', 'yalla' ),
	)
);
ob_start();
the_content();
get_template_part( 'template-parts/page/contact', null, array( 'content' => ob_get_clean() ) );
get_footer();
