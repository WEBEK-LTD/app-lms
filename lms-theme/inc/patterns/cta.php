<?php
/**
 * Pattern: closing call to action.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_c = yalla_theme_starter_cta();
// The contact page may not exist yet while the starter pages are made: ?pagename= finds it later, with or without pretty links.
$yalla_contact = yalla_theme_template_url( 'page-templates/contact.php' );
$yalla_contact = $yalla_contact ? $yalla_contact : add_query_arg( 'pagename', 'contact', home_url( '/' ) );

return array(
	'title'      => __( 'Yalla: call to action', 'yalla' ),
	'categories' => array( 'yalla' ),
	'content'    => '<!-- wp:group {"backgroundColor":"soft","layout":{"type":"constrained"}} --><div class="wp-block-group has-soft-background-color has-background"><!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $yalla_c['title'] ) . '</h2><!-- /wp:heading --><!-- wp:paragraph --><p>' . esc_html( $yalla_c['text'] ) . '</p><!-- /wp:paragraph --><!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="' . esc_url( yalla_theme_courses_url() ) . '">' . esc_html( $yalla_c['btn1'] ) . '</a></div><!-- /wp:button --><!-- wp:button {"className":"is-style-outline"} --><div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="' . esc_url( $yalla_contact ) . '">' . esc_html( $yalla_c['btn2'] ) . '</a></div><!-- /wp:button --></div><!-- /wp:buttons --></div><!-- /wp:group -->',
);
