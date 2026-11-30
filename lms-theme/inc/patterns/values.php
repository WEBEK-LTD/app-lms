<?php
/**
 * Pattern: four values in columns.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_col = function ( $n, $title, $text ) {
	return '<!-- wp:column --><div class="wp-block-column"><!-- wp:paragraph {"fontSize":"small","textColor":"brand"} --><p class="has-brand-color has-text-color has-small-font-size"><strong>' . esc_html( $n ) . '</strong></p><!-- /wp:paragraph --><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">' . esc_html( $title ) . '</h3><!-- /wp:heading --><!-- wp:paragraph {"fontSize":"small"} --><p class="has-small-font-size">' . esc_html( $text ) . '</p><!-- /wp:paragraph --></div><!-- /wp:column -->';
};

return array(
	'title'      => __( 'Yalla: values', 'yalla' ),
	'categories' => array( 'yalla' ),
	'content'    => '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html__( 'What we believe', 'yalla' ) . '</h2><!-- /wp:heading --><!-- wp:columns --><div class="wp-block-columns">' . $yalla_col( '01', __( 'Make, then talk', 'yalla' ), __( 'Every lesson ends with something you do.', 'yalla' ) ) . $yalla_col( '02', __( 'Practitioners teach', 'yalla' ), __( 'Instructors still do the work they teach.', 'yalla' ) ) . $yalla_col( '03', __( 'Honest feedback', 'yalla' ), __( 'Specific, written down, and kind.', 'yalla' ) ) . $yalla_col( '04', __( 'Certificates that hold', 'yalla' ), __( 'Timed exams and a public verification link.', 'yalla' ) ) . '</div><!-- /wp:columns -->',
);
