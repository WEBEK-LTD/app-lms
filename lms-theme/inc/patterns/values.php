<?php
/**
 * Pattern: four values in columns.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_v    = yalla_theme_starter_values();
$yalla_cols = '';
foreach ( $yalla_v['items'] as $yalla_i => $yalla_item ) {
	$yalla_cols .= '<!-- wp:column --><div class="wp-block-column"><!-- wp:paragraph {"fontSize":"small","textColor":"brand"} --><p class="has-brand-color has-text-color has-small-font-size"><strong>' . esc_html( sprintf( '%02d', $yalla_i + 1 ) ) . '</strong></p><!-- /wp:paragraph --><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">' . esc_html( $yalla_item[0] ) . '</h3><!-- /wp:heading --><!-- wp:paragraph {"fontSize":"small"} --><p class="has-small-font-size">' . esc_html( $yalla_item[1] ) . '</p><!-- /wp:paragraph --></div><!-- /wp:column -->';
}

return array(
	'title'      => __( 'Yalla: values', 'yalla' ),
	'categories' => array( 'yalla' ),
	'content'    => '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $yalla_v['title'] ) . '</h2><!-- /wp:heading --><!-- wp:columns --><div class="wp-block-columns">' . $yalla_cols . '</div><!-- /wp:columns -->',
);
