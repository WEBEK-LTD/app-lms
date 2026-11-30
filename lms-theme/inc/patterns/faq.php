<?php
/**
 * Pattern: a topic with questions (for the Questions page template).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_q = function ( $q, $a ) {
	return '<!-- wp:details --><details class="wp-block-details"><summary>' . esc_html( $q ) . '</summary><!-- wp:paragraph --><p>' . esc_html( $a ) . '</p><!-- /wp:paragraph --></details><!-- /wp:details -->';
};

return array(
	'title'       => __( 'Yalla: questions topic', 'yalla' ),
	'categories'  => array( 'yalla' ),
	'description' => __( 'A heading for the topic and a Details block per question.', 'yalla' ),
	'content'     => '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html__( 'Payments', 'yalla' ) . '</h2><!-- /wp:heading -->' . $yalla_q( __( 'Which payment methods can I use?', 'yalla' ), __( 'Cards, wallets and the other methods shown at checkout.', 'yalla' ) ) . $yalla_q( __( 'Can I pay in instalments?', 'yalla' ), __( 'When the payment provider offers it, you will see it at checkout.', 'yalla' ) ),
);
