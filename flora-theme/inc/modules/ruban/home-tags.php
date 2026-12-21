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
 * Is a category named after a delivery place? Compared by the zones' ids
 * and their names in every language, so the answer is the same in EN, FR
 * and AR.
 *
 * @param WP_Term $t Category.
 * @return bool
 */
function yf_rb_tags_is_place( $t ) {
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
		unset( $places[''] );
	}
	return isset( $places[ (string) $t->slug ] ) || isset( $places[ sanitize_title( $t->name ) ] );
}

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
	if ( yf_rb_tags_is_place( $t ) ) {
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
 * The product whose picture stands for a tag's collection, not one another
 * tag already shows. Products often carry many categories (a chocolate cake
 * filed under bouquets, lilies and roses too), so the best seller alone can
 * picture the wrong collection. Products with a cut-out are ranked by:
 *  1. how many words of the collection's name their title holds;
 *  2. being in no other tag's collection;
 *  3. the fewest categories;
 *  4. sales, then menu order.
 * The owner's own category thumbnail, when set, is used before any product
 * (see yf_rb_tags()); the product then only gives the tag its tint.
 *
 * @param int   $term_id Category.
 * @param int[] $used    Products already on a tag.
 * @param int[] $others  The other tags' categories.
 * @return int Product id or 0.
 */
function yf_rb_tag_product( $term_id, array $used = array(), array $others = array() ) {
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => 200, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- one collection, the tags are cached.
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
	$ids = array_values( array_diff( array_map( 'intval', $ids ), array_map( 'intval', $used ) ) );
	if ( ! $ids ) {
		return 0;
	}
	// Each other tag's category with its sub-categories.
	$other = array();
	foreach ( $others as $o ) {
		$o = (int) $o;
		if ( $o === (int) $term_id ) {
			continue;
		}
		$other[ $o ] = true;
		$kids        = get_term_children( $o, 'product_cat' );
		foreach ( is_array( $kids ) ? $kids : array() as $k ) {
			$other[ (int) $k ] = true;
		}
	}
	$cats = array();
	foreach ( (array) wp_get_object_terms( $ids, 'product_cat', array( 'fields' => 'all_with_object_id' ) ) as $t ) {
		$cats[ (int) $t->object_id ][] = (int) $t->term_id;
	}
	$cut   = static function ( $id ) {
		$c = function_exists( 'yf_img_product_cutout' ) ? yf_img_product_cutout( (int) $id ) : null;
		return is_array( $c ) && ! empty( $c['url'] );
	};
	$words = yf_rb_tag_words( (string) get_term_field( 'name', (int) $term_id, 'product_cat', 'raw' ) );
	$rank  = array();
	foreach ( $ids as $i => $id ) {
		$mine     = $cats[ $id ] ?? array();
		$rank[]   = array(
			'id'    => $id,
			// Words of the collection's name in the product's title.
			'title' => $words ? count( array_intersect( $words, yf_rb_tag_words( (string) get_post_field( 'post_title', $id, 'raw' ) ) ) ) : 0,
			// In no other tag's collection.
			'only'  => array_intersect_key( array_flip( $mine ), $other ) ? 0 : 1,
			'cats'  => count( $mine ),
			'i'     => $i, // Sales, then menu order.
		);
	}
	usort(
		$rank,
		static function ( $x, $y ) {
			return array( $y['title'], $y['only'], $x['cats'], $x['i'] ) <=> array( $x['title'], $x['only'], $y['cats'], $y['i'] );
		}
	);
	foreach ( array_slice( $rank, 0, 12 ) as $r ) {
		if ( $cut( $r['id'] ) ) {
			return (int) $r['id'];
		}
	}
	return (int) $rank[0]['id'];
}

/**
 * The words of a name, lower-cased and singular, without small or generic
 * words: "Lilies & arrangements" → lily, arrangement.
 *
 * @param string $name Name.
 * @return string[]
 */
function yf_rb_tag_words( $name ) {
	$name = strtolower( remove_accents( html_entity_decode( $name, ENT_QUOTES, 'UTF-8' ) ) );
	$skip = array( 'gift', 'gifts', 'and', 'with', 'the', 'for', 'des', 'les', 'pour', 'avec', 'cadeau', 'cadeaux' );
	$out  = array();
	foreach ( preg_split( '/[^a-z]+/', $name, -1, PREG_SPLIT_NO_EMPTY ) as $w ) {
		if ( strlen( $w ) < 4 || in_array( $w, $skip, true ) ) {
			continue;
		}
		if ( preg_match( '/ies$/', $w ) ) {
			$w = substr( $w, 0, -3 ) . 'y';
		} elseif ( preg_match( '/(xes|ches|shes)$/', $w ) ) {
			$w = substr( $w, 0, -2 );
		} elseif ( 's' === substr( $w, -1 ) && 'ss' !== substr( $w, -2 ) ) {
			$w = substr( $w, 0, -1 );
		}
		$out[ $w ] = $w;
	}
	return array_values( $out );
}

/**
 * The eight tags: the owner's choice, else the eight largest collections.
 *
 * @return array<int,array{id:int,name:string,url:string,count:int,product:int,thumb:int}>
 */
function yf_rb_tags() {
	static $memo = array();
	if ( ! yf_wc() ) {
		return array();
	}
	$key = 'yf_rb_tags_' . md5( wp_json_encode( array( yf_lang(), yf_opt( 'ruban.tags', array() ), wp_cache_get_last_changed( 'posts' ), wp_cache_get_last_changed( 'terms' ) ) ) );
	if ( isset( $memo[ $key ] ) ) {
		return $memo[ $key ];
	}
	$hit = get_transient( $key );
	if ( is_array( $hit ) ) {
		$memo[ $key ] = $hit;
		return $hit;
	}
	$memo[ $key ] = yf_rb_tags_build();
	set_transient( $key, $memo[ $key ], HOUR_IN_SECONDS );
	return $memo[ $key ];
}

/**
 * Builds the eight tags (yf_rb_tags() caches them).
 *
 * @return array
 */
function yf_rb_tags_build() {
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
	$terms = array_slice( $terms, 0, 8 );
	$tids  = wp_list_pluck( $terms, 'term_id' );
	$out   = array();
	$used  = array();
	foreach ( $terms as $t ) {
		$name  = function_exists( 'yf_tr_term' ) ? (string) yf_tr_term( $t->term_id, 'name' ) : '';
		$count = (int) get_term_meta( $t->term_id, 'product_count_product_cat', true );
		$url   = get_term_link( $t );
		$pid   = yf_rb_tag_product( $t->term_id, $used, $tids );
		$thumb = (int) get_term_meta( $t->term_id, 'thumbnail_id', true );
		$used[] = $pid;
		$out[] = array(
			'id'      => (int) $t->term_id,
			'name'    => html_entity_decode( '' !== $name ? $name : $t->name, ENT_QUOTES, 'UTF-8' ),
			'url'     => is_wp_error( $url ) ? '' : (string) $url,
			'count'   => $count > 0 ? $count : (int) $t->count,
			'product' => $pid,
			'thumb'   => $thumb && wp_attachment_is_image( $thumb ) ? $thumb : 0,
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
