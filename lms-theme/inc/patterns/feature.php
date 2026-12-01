<?php
/**
 * Pattern: image beside a heading, text and a list.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'title'      => __( 'Yalla: image with text', 'yalla' ),
	'categories' => array( 'yalla' ),
	'content'    => '<!-- wp:media-text {"align":"wide","mediaType":"image","verticalAlignment":"center"} --><div class="wp-block-media-text alignwide is-stacked-on-mobile is-vertically-aligned-center"><figure class="wp-block-media-text__media"></figure><div class="wp-block-media-text__content"><!-- wp:heading --><h2 class="wp-block-heading">' . esc_html__( 'Taught the way it’s practised.', 'yalla' ) . '</h2><!-- /wp:heading --><!-- wp:paragraph --><p>' . esc_html__( 'Instructors who still practise what they teach, every week.', 'yalla' ) . '</p><!-- /wp:paragraph --><!-- wp:list --><ul class="wp-block-list"><!-- wp:list-item --><li>' . esc_html__( 'Timed exams and certificates anyone can verify online.', 'yalla' ) . '</li><!-- /wp:list-item --><!-- wp:list-item --><li>' . esc_html__( 'Scheduled sessions with reminders before they start.', 'yalla' ) . '</li><!-- /wp:list-item --></ul><!-- /wp:list --></div></div><!-- /wp:media-text -->',
);
