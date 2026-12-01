<?php
/**
 * Pattern: closing call to action.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_c = yalla_theme_starter_cta();

return array(
	'title'      => __( 'Yalla: call to action', 'yalla' ),
	'categories' => array( 'yalla' ),
	'content'    => '<!-- wp:group {"backgroundColor":"soft","layout":{"type":"constrained"}} --><div class="wp-block-group has-soft-background-color has-background"><!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $yalla_c['title'] ) . '</h2><!-- /wp:heading --><!-- wp:paragraph --><p>' . esc_html( $yalla_c['text'] ) . '</p><!-- /wp:paragraph --><!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button">' . esc_html( $yalla_c['btn1'] ) . '</a></div><!-- /wp:button --><!-- wp:button {"className":"is-style-outline"} --><div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button">' . esc_html( $yalla_c['btn2'] ) . '</a></div><!-- /wp:button --></div><!-- /wp:buttons --></div><!-- /wp:group -->',
);
