<?php
/**
 * Pattern: our story (heading, two paragraphs and a quote).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_s = yalla_theme_starter_story();
$yalla_p = '';
foreach ( $yalla_s['paragraphs'] as $yalla_line ) {
	$yalla_p .= '<!-- wp:paragraph --><p>' . esc_html( $yalla_line ) . '</p><!-- /wp:paragraph -->';
}

return array(
	'title'       => __( 'Yalla: our story', 'yalla' ),
	'categories'  => array( 'yalla' ),
	'description' => __( 'How the academy started, with a quote.', 'yalla' ),
	'content'     => '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $yalla_s['title'] ) . '</h2><!-- /wp:heading -->' . $yalla_p . '<!-- wp:quote --><blockquote class="wp-block-quote"><!-- wp:paragraph --><p>' . esc_html( $yalla_s['quote'] ) . '</p><!-- /wp:paragraph --><cite>' . esc_html( $yalla_s['cite'] ) . '</cite></blockquote><!-- /wp:quote -->',
);
