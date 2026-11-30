<?php
/**
 * Pattern: our story (heading, two paragraphs and a quote).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'title'       => __( 'Yalla: our story', 'yalla' ),
	'categories'  => array( 'yalla' ),
	'description' => __( 'How the academy started, with a quote.', 'yalla' ),
	'content'     => '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html__( 'How we started', 'yalla' ) . '</h2><!-- /wp:heading --><!-- wp:paragraph --><p>' . esc_html__( 'Tell the story of the first class: who taught it, who came, and the one rule you kept since.', 'yalla' ) . '</p><!-- /wp:paragraph --><!-- wp:paragraph --><p>' . esc_html__( 'Then say what changed: online lessons, reviewed projects, exams that hold up.', 'yalla' ) . '</p><!-- /wp:paragraph --><!-- wp:quote --><blockquote class="wp-block-quote"><!-- wp:paragraph --><p>' . esc_html__( 'Teach the way it is practised, and check that it was learned.', 'yalla' ) . '</p><!-- /wp:paragraph --><cite>' . esc_html__( 'The founders', 'yalla' ) . '</cite></blockquote><!-- /wp:quote -->',
);
