<?php
/**
 * Ruban: collections as gift tags (docs/RUBAN.md §6.10). Eight tags hang
 * from the page ribbon; each shows its category's best seller as a
 * cut-out, its name and its real count.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The tags' setting: term ids chosen by the owner (empty: automatic).
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_rb_tags_defaults( $d ) {
	$d['ruban.tags'] = array();
	return $d;
}
add_filter( 'yf_defaults', 'yf_rb_tags_defaults' );

/**
 * Is a category a utility one rather than "what's inside"? Best sellers,
 * same day, add-ons, uncategorised, a delivery city, or one that holds
 * the same gifts as an occasion (occasions are the moments).
 *
 * @param WP_Term $t Category.
 * @return bool
 */
function yf_rb_tags_is_utility( $t ) {
	$slug = (string) $t->slug;
	if ( (int) get_option( 'default_product_cat' ) === (int) $t->term_id || preg_match( '/(uncategori|best|same-?day|delivery|add-?to|sale|promo|new-?in|gift-?card|featured)/', $slug ) ) {
		return true;
	}
	// A delivery city or area.
	static $places = null;
	if ( null === $places ) {
		$places = array();
		if ( function_exists( 'yf_delivery_zones' ) ) {
			$walk = static function ( array $nodes ) use ( &$walk, &$places ) {
				foreach ( $nodes as $n ) {
					foreach ( (array) ( $n['name'] ?? array() ) as $nm ) {
						$places[ sanitize_title( (string) $nm ) ] = true;
					}
					$places[ sanitize_title( (string) ( $n['id'] ?? '' ) ) ] = true;
					if ( ! empty( $n['children'] ) ) {
						$walk( (array) $n['children'] );
					}
				}
			};
			$walk( (array) yf_delivery_zones() );
		}
	}
	if ( isset( $places[ $slug ] ) || isset( $places[ sanitize_title( $t->name ) ] ) ) {
		return true;
	}
	// The same gifts as an occasion (90% of them or more).
	if ( function_exists( 'yf_send_occasions' ) && function_exists( 'yf_send_occasion_ids' ) && $t->count > 0 ) {
		$mine = get_posts(
			array(
				'post_type'      => 'product',
				'post_status'    => 'publish',
				'fields'         => 'ids',
				'posts_per_page' => -1,
				'no_found_rows'  => true,
				'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- cached with the tags.
					array(
						'taxonomy' => 'product_cat',
						'field'    => 'term_id',
						'terms'    => (int) $t->term_id,
					),
				),
			)
		);
		$mine = array_fill_keys( array_map( 'intval', $mine ), true );
		foreach ( array_keys( yf_send_occasions() ) as $occ ) {
			$ids = array_map( 'intval', (array) yf_send_occasion_ids( $occ ) );
			if ( ! $ids || ! $mine ) {
				continue;
			}
			$both = count( array_intersect_key( $mine, array_fill_keys( $ids, true ) ) );
			if ( $both >= 0.9 * count( $mine ) && $both >= 0.9 * count( $ids ) ) {
				return true;
			}
		}
	}
	return false;
}

/**
 * The collections: every non-utility product category with products,
 * largest first. Filter yf_rb_tags_exclude (term ids to leave out).
 *
 * @return WP_Term[]
 */
function yf_rb_collections() {
	if ( ! yf_wc() ) {
		return array();
	}
	$ver = function_exists( 'yf_send_version' ) ? (string) yf_send_version() : '0';
	$key = 'yf_rb_cols_' . md5( $ver . '|' . (string) wp_cache_get_last_changed( 'terms' ) );
	$ids = get_transient( $key );
	if ( ! is_array( $ids ) ) {
		$ids   = array();
		$terms = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'hide_empty' => true,
			)
		);
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			if ( ! yf_rb_tags_is_utility( $t ) ) {
				$ids[ (int) $t->term_id ] = (int) $t->count;
			}
		}
		arsort( $ids );
		$ids = array_keys( $ids );
		set_transient( $key, $ids, 6 * HOUR_IN_SECONDS );
	}
	/**
	 * Filters the categories left out of the collection tags.
	 *
	 * @param int[] $exclude Term ids.
	 */
	$ex  = array_map( 'intval', (array) apply_filters( 'yf_rb_tags_exclude', array() ) );
	$out = array();
	foreach ( $ids as $id ) {
		$t = get_term( (int) $id, 'product_cat' );
		if ( $t instanceof WP_Term && ! in_array( (int) $id, $ex, true ) ) {
			$out[] = $t;
		}
	}
	return $out;
}

/**
 * A category's best seller with a cut-out (visible, published), not one
 * another tag already shows.
 *
 * @param int   $term_id Category.
 * @param int[] $used    Products already on a tag.
 * @return int Product id or 0.
 */
function yf_rb_tag_product( $term_id, array $used = array() ) {
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => 12,
			'no_found_rows'  => true,
			'meta_key'       => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- the tags are cached.
			'orderby'        => array(
				'meta_value_num' => 'DESC',
				'menu_order'     => 'ASC',
			),
			'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- the tags are cached.
				array(
					'taxonomy' => 'product_cat',
					'field'    => 'term_id',
					'terms'    => (int) $term_id,
				),
				array(
					'taxonomy' => 'product_visibility',
					'field'    => 'name',
					'terms'    => array( 'exclude-from-catalog' ),
					'operator' => 'NOT IN',
				),
			),
		)
	);
	foreach ( $ids as $id ) {
		if ( in_array( (int) $id, $used, true ) ) {
			continue;
		}
		$c = function_exists( 'yf_img_product_cutout' ) ? yf_img_product_cutout( (int) $id ) : null;
		if ( is_array( $c ) && ! empty( $c['url'] ) ) {
			return (int) $id;
		}
	}
	return $ids ? (int) $ids[0] : 0;
}

/**
 * The eight tags: the owner's choice, else the eight largest collections.
 *
 * @return array<int,array{id:int,name:string,url:string,count:int,product:int}>
 */
function yf_rb_tags() {
	if ( ! yf_wc() ) {
		return array();
	}
	$own   = array_filter( array_map( 'absint', (array) yf_opt( 'ruban.tags', array() ) ) );
	$terms = array();
	foreach ( $own as $id ) {
		$t = get_term( $id, 'product_cat' );
		if ( $t instanceof WP_Term && $t->count > 0 ) {
			$terms[] = $t;
		}
	}
	if ( ! $terms ) {
		$terms = array_slice( yf_rb_collections(), 0, 8 );
	}
	$out  = array();
	$used = array();
	foreach ( array_slice( $terms, 0, 8 ) as $t ) {
		$name  = function_exists( 'yf_tr_term' ) ? (string) yf_tr_term( $t->term_id, 'name' ) : '';
		$count = (int) get_term_meta( $t->term_id, 'product_count_product_cat', true );
		$url   = get_term_link( $t );
		$pid   = yf_rb_tag_product( $t->term_id, $used );
		$used[] = $pid;
		$out[] = array(
			'id'      => (int) $t->term_id,
			'name'    => html_entity_decode( '' !== $name ? $name : $t->name, ENT_QUOTES, 'UTF-8' ),
			'url'     => is_wp_error( $url ) ? '' : (string) $url,
			'count'   => $count > 0 ? $count : (int) $t->count,
			'product' => $pid,
		);
	}
	return $out;
}

/**
 * Header links: Collections and Offers, after Moments (or "today").
 *
 * @param array $items Items.
 * @return array
 */
function yf_rb_tags_nav( $items ) {
	if ( ! yf_wc() ) {
		return $items;
	}
	$home = home_url( '/' );
	$add  = array();
	if ( yf_rb_tags() ) {
		$add[] = array(
			'id'    => 'collections',
			'label' => __( 'Collections', 'yalla-flora' ),
			'url'   => $home . '#collections',
		);
	}
	if ( function_exists( 'yf_rb_flash_data' ) && yf_rb_flash_data() ) {
		$add[] = array(
			'id'    => 'offers',
			'label' => __( 'Offers', 'yalla-flora' ),
			'url'   => $home . '#offers',
		);
	}
	if ( ! $add ) {
		return $items;
	}
	$at = null;
	foreach ( $items as $i => $it ) {
		if ( in_array( $it['id'] ?? '', array( 'moments', 'today' ), true ) ) {
			$at = $i;
			if ( 'moments' === $it['id'] ) {
				break;
			}
		}
	}
	$pos = null === $at ? count( $items ) : $at + 1;
	array_splice( $items, $pos, 0, $add );
	return $items;
}
add_filter( 'yf_rb_nav_items', 'yf_rb_tags_nav', 20 );
