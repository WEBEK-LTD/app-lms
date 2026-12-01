<?php
/**
 * Template Name: Questions (FAQ)
 *
 * Add a Heading (H2) per topic and a Details block per question in the
 * editor; the template turns them into topic tabs and an accordion.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_groups  = yalla_theme_faq_groups( get_the_ID() );
$yalla_contact = yalla_theme_template_url( 'page-templates/contact.php' );
$yalla_wa      = preg_replace( '/[^0-9]/', '', (string) get_theme_mod( 'yalla_whatsapp', '' ) );
ob_start();
get_search_form( array( 'placeholder' => __( 'Search the help centre', 'yalla' ) ) );
$yalla_search = ob_get_clean();
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => __( 'Help centre', 'yalla' ),
		'title'   => get_the_title(),
		'lead'    => has_excerpt() ? get_the_excerpt() : __( 'Everything about courses, payments and certificates.', 'yalla' ),
		'aside'   => $yalla_search,
	)
);
if ( $yalla_groups ) {
	get_template_part( 'template-parts/page/faq', null, array( 'groups' => $yalla_groups ) );
} else {
	echo '<div class="yl-wrap yl-sec-sm yl-faqpage"><div class="yl-prose yl-entry">';
	the_content();
	echo '</div></div>';
}
if ( $yalla_contact || $yalla_wa ) {
	echo '<div class="yl-wrap">';
	get_template_part(
		'template-parts/page/banner',
		null,
		array(
			'eyebrow' => __( 'Still need help?', 'yalla' ),
			'title'   => __( 'Talk to a {person.}', 'yalla' ),
			'buttons' => ( $yalla_wa ? '<a class="yl-btn is-cta" href="' . esc_url( 'https://wa.me/' . $yalla_wa ) . '">' . yalla_theme_icon( 'chat', 17 ) . esc_html__( 'WhatsApp', 'yalla' ) . '</a>' : '' ) . ( $yalla_contact ? yalla_theme_button( __( 'Contact us', 'yalla' ), $yalla_contact, 'is-ghost' ) : '' ),
			'class'   => 'yl-person',
			'wrap'    => false,
		)
	);
	echo '</div>';
}
get_footer();
