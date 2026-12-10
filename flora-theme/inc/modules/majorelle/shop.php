<?php
/**
 * Majorelle: shop helpers (product queries for sections, the category
 * landing, the card message preview on the product page).
 *
 * The product card itself is template-parts/majorelle/product/card.php: it
 * replaces the shop module's card everywhere yf_product_card() is used.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Product IDs for a section source.
 *
 * @param mixed $source 'best' | 'new' | 'sale' | array( 'cat' => slug ) | array( 'tag' => slug ) | array( 'slugs' => list ).
 * @param int   $limit  How many.
 * @return int[]
 */
function yf_mj_product_ids( $source, $limit = 8 ) {
	if ( ! yf_wc() ) {
		return array();
	}
	$limit = max( 1, min( 48, (int) $limit ) );
	$args  = array(
		'post_type'        => 'product',
		'post_status'      => 'publish',
		'posts_per_page'   => $limit,
		'fields'           => 'ids',
		'no_found_rows'    => true,
		'suppress_filters' => false,
		'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
			array(
				'taxonomy' => 'product_visibility',
				'field'    => 'name',
				'terms'    => array( 'exclude-from-catalog' ),
				'operator' => 'NOT IN',
			),
		),
	);
	if ( is_array( $source ) && ! empty( $source['slugs'] ) ) {
		$ids = array();
		foreach ( (array) $source['slugs'] as $slug ) {
			$id = yf_mj_post_id( 'product', (string) $slug );
			if ( $id ) {
				$ids[] = $id;
			}
		}
		return array_slice( $ids, 0, $limit );
	}
	if ( is_array( $source ) && ( ! empty( $source['cat'] ) || ! empty( $source['tag'] ) ) ) {
		$tax                 = ! empty( $source['cat'] ) ? 'product_cat' : 'product_tag';
		$t                   = yf_mj_term( (string) ( $source['cat'] ?? $source['tag'] ), $tax );
		$args['tax_query'][] = array(
			'taxonomy' => $tax,
			'terms'    => $t ? array( $t->term_id ) : array( 0 ),
		);
		$args['meta_key']    = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
		$args['orderby']     = array(
			'menu_order'     => 'ASC',
			'meta_value_num' => 'DESC',
		);
	} elseif ( 'new' === $source ) {
		$args['orderby'] = 'date';
		$args['order']   = 'DESC';
	} elseif ( 'sale' === $source ) {
		$ids = array_map( 'intval', wc_get_product_ids_on_sale() );
		if ( ! $ids ) {
			return array();
		}
		$args['post__in'] = $ids;
	} else { // Best sellers: the "best-sellers" category when there is one, else sales.
		$t = yf_mj_term( 'best-sellers' );
		if ( $t && $t->count ) {
			$args['tax_query'][] = array(
				'taxonomy' => 'product_cat',
				'terms'    => array( $t->term_id ),
			);
			$args['orderby']     = 'menu_order date';
			$args['order']       = 'ASC';
		} else {
			$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			$args['orderby']  = 'meta_value_num';
		}
	}
	$q = new WP_Query( $args );
	return array_map( 'intval', $q->posts );
}

/**
 * The cards of some products.
 *
 * @param int[] $ids  Products.
 * @param array $args Card arguments.
 * @return string <li> items.
 */
function yf_mj_cards( array $ids, array $args = array() ) {
	$out = '';
	foreach ( $ids as $i => $id ) {
		if ( function_exists( 'yf_product_card' ) ) {
			$out .= '<li class="mj-grid__item">' . yf_product_card( $id, array_merge( array( 'lazy' => $i > 3 ), $args ) ) . '</li>';
		}
	}
	return $out;
}

/**
 * The text of a price "from" for a product, in plain words (for alt and
 * rails).
 *
 * @param WC_Product $p Product.
 * @return string HTML.
 */
function yf_mj_price( $p ) {
	if ( function_exists( 'yf_shop_price_html' ) ) {
		return (string) yf_shop_price_html( $p );
	}
	return (string) $p->get_price_html();
}
