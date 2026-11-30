<?php
/**
 * Pattern: closing call to action.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'title'      => __( 'Yalla: call to action', 'yalla' ),
	'categories' => array( 'yalla' ),
	'content'    => '<!-- wp:group {"backgroundColor":"soft","layout":{"type":"constrained"}} --><div class="wp-block-group has-soft-background-color has-background"><!-- wp:heading --><h2 class="wp-block-heading">' . esc_html__( 'Your first project starts here.', 'yalla' ) . '</h2><!-- /wp:heading --><!-- wp:paragraph --><p>' . esc_html__( 'Try a free lesson from any course, or talk to an advisor about which path fits your goals.', 'yalla' ) . '</p><!-- /wp:paragraph --><!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button">' . esc_html__( 'Browse courses', 'yalla' ) . '</a></div><!-- /wp:button --><!-- wp:button {"className":"is-style-outline"} --><div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button">' . esc_html__( 'Talk to an advisor', 'yalla' ) . '</a></div><!-- /wp:button --></div><!-- /wp:buttons --></div><!-- /wp:group -->',
);
