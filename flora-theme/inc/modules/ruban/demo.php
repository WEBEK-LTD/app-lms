<?php
/**
 * Ruban and the demo import: the hero is the demo's roses in a round hatbox, and
 * the best-selling rose products get their cut-outs.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * After a demo import: set the hero (remembered, so removing the demo puts
 * the owner's choice back) and make the top rose products' cut-outs.
 */
function yf_rb_demo_imported() {
	if ( ! yf_wc() || ! function_exists( 'yf_demo_set_opts' ) ) {
		return;
	}
	if ( ! (int) yf_opt( 'ruban.hero', 0 ) ) {
		// Roses in a round hatbox whose cut-out is clean (a white box on a white photo loses its walls).
		foreach ( array( 'box-of-36-white-roses-pure-elegance', 'box-of-12-red-roses' ) as $slug ) {
			$p = get_page_by_path( $slug, OBJECT, 'product' );
			if ( $p && 'publish' === $p->post_status ) {
				yf_demo_set_opts( array( 'ruban.hero' => (int) $p->ID ) );
				break;
			}
		}
	}
	if ( ! function_exists( 'yf_img_product_cutout' ) ) {
		return;
	}
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'posts_per_page' => 12,
			'fields'         => 'ids',
			'meta_key'       => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- once, at import.
			'orderby'        => 'meta_value_num',
			'order'          => 'DESC',
			'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- once, at import.
				array(
					'taxonomy' => 'product_cat',
					'field'    => 'slug',
					'terms'    => array( 'roses', 'box-flowers' ),
				),
			),
		)
	);
	foreach ( $ids as $id ) {
		$c = yf_img_product_cutout( (int) $id );
		if ( ! is_array( $c ) || empty( $c['url'] ) ) {
			yf_img_product_cutout( (int) $id, true );
		}
	}
}
add_action( 'yf_demo_imported', 'yf_rb_demo_imported', 20 );
