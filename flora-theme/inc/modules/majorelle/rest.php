<?php
/**
 * Majorelle catalogue over REST (LIGHT-STAGE §6.9): GET
 * /wp-json/yf-mj/v1/catalogue filters every published product without a
 * page reload. Parameters:
 *   cat     category ID (children included)
 *   tag     occasion (product tag) ID
 *   s       words to search for
 *   colour  colour family (yf_img_hue_groups())
 *   price   "min-max" in the shop's currency (either side may be empty)
 *   sale    1 = on sale (the flash sale included)
 *   sort    best | new | price | price-desc | colour | shop (the shop's own order)
 *   offset, limit (≤ 48), lang
 * Answer: { total, ids (every matching ID, in order), items (cards of the
 * requested page) }. Read-only and public, like the shop pages.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the route.
 */
function yf_mj_rest_routes() {
	register_rest_route(
		'yf-mj/v1',
		'/catalogue',
		array(
			'methods'             => 'GET',
			'permission_callback' => '__return_true',
			'callback'            => 'yf_mj_rest_catalogue',
			'args'                => array(
				'cat'    => array( 'sanitize_callback' => 'absint' ),
				'tag'    => array( 'sanitize_callback' => 'absint' ),
				's'      => array( 'sanitize_callback' => 'sanitize_text_field' ),
				'colour' => array( 'sanitize_callback' => 'sanitize_key' ),
				'price'  => array( 'sanitize_callback' => 'sanitize_text_field' ),
				'sale'   => array( 'sanitize_callback' => 'absint' ),
				'sort'   => array( 'sanitize_callback' => 'sanitize_key' ),
				'offset' => array( 'sanitize_callback' => 'absint' ),
				'limit'  => array( 'sanitize_callback' => 'absint' ),
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_mj_rest_routes' );

/**
 * The matching product IDs, in order.
 *
 * @param array $f cat, colour, price, sale, sort.
 * @return int[]
 */
function yf_mj_catalogue_ids( array $f ) {
	global $wpdb;
	$ids = yf_mj_all_ids();
	if ( ! $ids ) {
		return array();
	}
	if ( ! empty( $f['cat'] ) ) {
		$in  = array_map(
			'intval',
			get_posts(
				array(
					'post_type'        => 'product',
					'post_status'      => 'publish',
					'posts_per_page'   => -1,
					'fields'           => 'ids',
					'suppress_filters' => true,
					'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
						array(
							'taxonomy'         => 'product_cat',
							'terms'            => array( (int) $f['cat'] ),
							'include_children' => true,
						),
					),
				)
			)
		);
		$ids = array_values( array_intersect( $ids, $in ) );
	}
	if ( ! empty( $f['tag'] ) ) {
		$in  = array_map(
			'intval',
			get_posts(
				array(
					'post_type'        => 'product',
					'post_status'      => 'publish',
					'posts_per_page'   => -1,
					'fields'           => 'ids',
					'suppress_filters' => true,
					'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
						array(
							'taxonomy' => 'product_tag',
							'terms'    => array( (int) $f['tag'] ),
						),
					),
				)
			)
		);
		$ids = array_values( array_intersect( $ids, $in ) );
	}
	if ( isset( $f['s'] ) && '' !== trim( (string) $f['s'] ) ) {
		// The shop's own search (the i18n module searches the translations too).
		$in  = array_map(
			'intval',
			get_posts(
				array(
					'post_type'        => 'product',
					'post_status'      => 'publish',
					'posts_per_page'   => -1,
					'fields'           => 'ids',
					's'                => trim( (string) $f['s'] ),
					'suppress_filters' => false,
				)
			)
		);
		$ids = array_values( array_intersect( $ids, $in ) );
	}
	if ( ! empty( $f['colour'] ) && isset( yf_img_hue_groups()[ $f['colour'] ] ) ) {
		$ids = array_values(
			array_filter(
				$ids,
				function ( $id ) use ( $f ) {
					return yf_img_hue_group( yf_img_rgb( $id, false ) ) === $f['colour'];
				}
			)
		);
	}
	if ( ! empty( $f['sale'] ) ) {
		$sale = array_map( 'intval', function_exists( 'wc_get_product_ids_on_sale' ) ? wc_get_product_ids_on_sale() : array() );
		$fl   = yf_mj_flash();
		if ( $fl ) {
			$sale = array_merge( $sale, $fl['ids'] );
		}
		$ids = array_values( array_intersect( $ids, $sale ) );
	}
	// Prices and sales, in one read of WooCommerce's lookup table.
	$look = array();
	if ( $ids && yf_wc() ) {
		$rows = $wpdb->get_results( "SELECT product_id, min_price, total_sales FROM {$wpdb->prefix}wc_product_meta_lookup WHERE product_id IN (" . implode( ',', array_map( 'intval', $ids ) ) . ')', OBJECT_K ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- integers only.
		foreach ( $rows as $id => $r ) {
			$look[ (int) $id ] = array( (float) $r->min_price, (int) $r->total_sales );
		}
	}
	if ( ! empty( $f['price'] ) && preg_match( '/^(\d*)-(\d*)$/', (string) $f['price'], $m ) ) {
		$min = '' !== $m[1] ? (float) $m[1] : 0;
		$max = '' !== $m[2] ? (float) $m[2] : INF;
		$ids = array_values(
			array_filter(
				$ids,
				function ( $id ) use ( $look, $min, $max ) {
					$p = $look[ $id ][0] ?? 0;
					return $p >= $min && $p <= $max;
				}
			)
		);
	}
	$sort = $f['sort'] ?? 'best';
	$pos  = array_flip( yf_mj_all_ids() );
	if ( 'price' === $sort || 'price-desc' === $sort ) {
		usort(
			$ids,
			function ( $a, $b ) use ( $look, $sort ) {
				$c = ( $look[ $a ][0] ?? 0 ) <=> ( $look[ $b ][0] ?? 0 );
				return 'price' === $sort ? $c : -$c;
			}
		);
	} elseif ( 'colour' === $sort ) {
		$spec = array_flip( wp_list_pluck( yf_mj_spectrum(), 'id' ) );
		usort(
			$ids,
			function ( $a, $b ) use ( $spec ) {
				return ( $spec[ $a ] ?? PHP_INT_MAX ) <=> ( $spec[ $b ] ?? PHP_INT_MAX );
			}
		);
	} elseif ( 'new' === $sort ) {
		rsort( $ids );
	} elseif ( 'best' === $sort ) {
		usort(
			$ids,
			function ( $a, $b ) use ( $look, $pos ) {
				$c = ( $look[ $b ][1] ?? 0 ) <=> ( $look[ $a ][1] ?? 0 );
				return $c ? $c : $pos[ $a ] <=> $pos[ $b ];
			}
		);
	}
	return array_map( 'intval', $ids );
}

/**
 * The endpoint.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_mj_rest_catalogue( WP_REST_Request $req ) {
	$f      = array(
		'cat'    => (int) $req->get_param( 'cat' ),
		'tag'    => (int) $req->get_param( 'tag' ),
		's'      => (string) $req->get_param( 's' ),
		'colour' => (string) $req->get_param( 'colour' ),
		'price'  => (string) $req->get_param( 'price' ),
		'sale'   => (int) $req->get_param( 'sale' ),
		'sort'   => (string) ( $req->get_param( 'sort' ) ? $req->get_param( 'sort' ) : 'best' ),
	);
	$ids    = yf_mj_catalogue_ids( $f );
	$offset = (int) $req->get_param( 'offset' );
	$limit  = min( 48, max( 1, (int) ( $req->get_param( 'limit' ) ? $req->get_param( 'limit' ) : 12 ) ) );
	$items  = array();
	foreach ( array_slice( $ids, $offset, $limit ) as $id ) {
		$c = yf_mj_card_json( $id );
		if ( $c ) {
			$items[] = $c;
		}
	}
	$res = new WP_REST_Response(
		array(
			'total' => count( $ids ),
			'ids'   => $ids,
			'items' => $items,
		)
	);
	$res->header( 'Cache-Control', 'public, max-age=120' );
	return $res;
}
