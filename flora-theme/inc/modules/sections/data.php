<?php
/**
 * What the sections show: products by query, categories, delivery places,
 * fallback photographs. Queries are cached briefly and the cache is dropped
 * whenever a product or a category changes.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The cache generation (bumped when products or categories change).
 *
 * @return string
 */
function yf_sections_cache_gen() {
	$g = get_option( 'yf_sections_cache_gen' );
	if ( ! $g ) {
		$g = (string) time();
		update_option( 'yf_sections_cache_gen', $g, true );
	}
	return (string) $g;
}

/**
 * Drops the sections' cached queries.
 */
function yf_sections_cache_flush() {
	update_option( 'yf_sections_cache_gen', (string) microtime( true ), true );
}
add_action( 'save_post_product', 'yf_sections_cache_flush' );
add_action( 'woocommerce_update_product', 'yf_sections_cache_flush' );
add_action( 'edited_product_cat', 'yf_sections_cache_flush' );
add_action( 'created_product_cat', 'yf_sections_cache_flush' );
add_action( 'delete_product_cat', 'yf_sections_cache_flush' );

/**
 * A cached value.
 *
 * @param string   $key   Key.
 * @param callable $make  Builds the value.
 * @param int      $ttl   Seconds.
 * @return mixed
 */
function yf_sections_cached( $key, callable $make, $ttl = 600 ) {
	$k = 'yf_sec_' . md5( $key . '|' . yf_sections_cache_gen() );
	$v = get_transient( $k );
	if ( false === $v ) {
		$v = call_user_func( $make );
		set_transient( $k, $v, $ttl );
	}
	return $v;
}

/**
 * Product IDs of a query from a section's settings.
 *
 * @param array  $s   Settings.
 * @param string $key Base key of the products control.
 * @return int[]
 */
function yf_sections_product_ids( array $s, $key = 'q' ) {
	if ( ! function_exists( 'wc_get_products' ) ) {
		return array();
	}
	$q = array(
		'source' => isset( $s[ $key . '_source' ] ) ? (string) $s[ $key . '_source' ] : 'featured',
		'cat'    => isset( $s[ $key . '_cat' ] ) ? sanitize_title( (string) $s[ $key . '_cat' ] ) : '',
		'tag'    => isset( $s[ $key . '_tag' ] ) ? sanitize_title( (string) $s[ $key . '_tag' ] ) : '',
		'ids'    => isset( $s[ $key . '_ids' ] ) ? (string) $s[ $key . '_ids' ] : '',
		'limit'  => isset( $s[ $key . '_limit' ] ) ? max( 1, min( 24, (int) $s[ $key . '_limit' ] ) ) : 8,
	);
	return yf_sections_query_products( $q );
}

/**
 * Product IDs for a query description.
 *
 * @param array $q source (featured|sale|new|best|category|tag|ids), cat, tag, ids, limit.
 * @return int[]
 */
function yf_sections_query_products( array $q ) {
	if ( ! function_exists( 'wc_get_products' ) ) {
		return array();
	}
	$q = wp_parse_args(
		$q,
		array(
			'source' => 'featured',
			'cat'    => '',
			'tag'    => '',
			'ids'    => '',
			'limit'  => 8,
		)
	);
	return (array) yf_sections_cached(
		'products|' . wp_json_encode( $q ),
		function () use ( $q ) {
			$args = array(
				'status'     => 'publish',
				'limit'      => (int) $q['limit'],
				'return'     => 'ids',
				'visibility' => 'catalog',
				'orderby'    => 'date',
				'order'      => 'DESC',
			);
			if ( 'yes' === get_option( 'woocommerce_hide_out_of_stock_items' ) ) {
				$args['stock_status'] = 'instock';
			}
			switch ( $q['source'] ) {
				case 'featured':
					$args['featured'] = true;
					break;
				case 'sale':
					$on_sale = function_exists( 'wc_get_product_ids_on_sale' ) ? array_map( 'absint', wc_get_product_ids_on_sale() ) : array();
					if ( ! $on_sale ) {
						return array();
					}
					$args['include'] = array_slice( $on_sale, 0, 300 );
					break;
				case 'best':
					$args['orderby']  = 'meta_value_num';
					$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- WooCommerce's own sales counter.
					break;
				case 'category':
					if ( '' !== $q['cat'] ) {
						$args['category'] = array( $q['cat'] );
					}
					break;
				case 'tag':
					if ( '' !== $q['tag'] ) {
						$args['tag'] = array( $q['tag'] );
					}
					break;
				case 'ids':
					$ids = array_values( array_filter( array_map( 'absint', preg_split( '/[\s,]+/', (string) $q['ids'] ) ) ) );
					if ( ! $ids ) {
						return array();
					}
					$args['include'] = $ids;
					$args['limit']   = count( $ids );
					$found           = array_map( 'intval', (array) wc_get_products( $args ) );
					// In the order they were typed.
					return array_values( array_intersect( $ids, $found ) );
			}
			$ids = array_map( 'intval', (array) wc_get_products( $args ) );
			// Featured with nothing marked: the newest instead, so the section is never empty on a new shop.
			if ( ! $ids && 'featured' === $q['source'] ) {
				unset( $args['featured'] );
				$ids = array_map( 'intval', (array) wc_get_products( $args ) );
			}
			return $ids;
		}
	);
}

/**
 * Product grid or row markup: the shop module's cards, or a simple card.
 *
 * @param int[] $ids  Product IDs.
 * @param array $opt  layout (grid|carousel), columns, context, size.
 * @return string
 */
function yf_sections_products_html( array $ids, array $opt = array() ) {
	$opt = wp_parse_args(
		$opt,
		array(
			'layout'  => 'grid',
			'columns' => 4,
			'context' => 'section',
			'size'    => 'md',
			'label'   => '',
		)
	);
	if ( ! $ids || ! function_exists( 'wc_get_product' ) ) {
		return '';
	}
	if ( 'grid' === $opt['layout'] && function_exists( 'yf_product_grid' ) ) {
		return '<div class="yf-s-products__grid" style="--yf-cols:' . (int) $opt['columns'] . '">' . yf_product_grid(
			$ids,
			array(
				'columns' => (int) $opt['columns'],
				'context' => $opt['context'],
				'size'    => $opt['size'],
			)
		) . '</div>';
	}
	$cards = '';
	$i     = 0;
	foreach ( $ids as $pid ) {
		$product = wc_get_product( $pid );
		if ( ! $product || ! $product->is_visible() ) {
			continue;
		}
		$card = function_exists( 'yf_product_card' )
			? yf_product_card(
				$product,
				array(
					'size'           => $opt['size'],
					'show_quick_add' => true,
					'context'        => $opt['context'],
				)
			)
			: yf_sections_simple_card( $product );
		$tag   = 'carousel' === $opt['layout'] ? 'li' : 'div';
		$cards .= '<' . $tag . ' class="yf-s-products__item"' . yf_sec_reveal( $i++ % 4 ) . '>' . $card . '</' . $tag . '>';
	}
	if ( '' === $cards ) {
		return '';
	}
	if ( 'carousel' === $opt['layout'] ) {
		return '<ul class="yf-s-track yf-s-products__track" data-yf-track role="list"' . ( $opt['label'] ? ' aria-label="' . esc_attr( $opt['label'] ) . '"' : '' ) . ' tabindex="0">' . $cards . '</ul>';
	}
	return '<div class="yf-s-products__grid yf-s-grid" style="--yf-cols:' . (int) $opt['columns'] . '">' . $cards . '</div>';
}

/**
 * A plain product card when the shop module is missing.
 *
 * @param WC_Product $product Product.
 * @return string
 */
function yf_sections_simple_card( $product ) {
	$url  = get_permalink( $product->get_id() );
	$img  = $product->get_image_id()
		? wp_get_attachment_image(
			$product->get_image_id(),
			'yf-card',
			false,
			array(
				'loading'  => 'lazy',
				'decoding' => 'async',
				'alt'      => $product->get_name(),
				'sizes'    => '(min-width: 1024px) 22vw, 46vw',
			)
		)
		: '<span class="yf-s-ph" aria-hidden="true">' . yf_sec_art( 'peony' ) . '</span>';
	$out  = '<article class="yf-s-pcard">';
	$out .= '<a class="yf-s-pcard__media" href="' . esc_url( $url ) . '" tabindex="-1" aria-hidden="true">' . $img . '</a>';
	$out .= '<h3 class="yf-s-pcard__title"><a href="' . esc_url( $url ) . '">' . esc_html( $product->get_name() ) . '</a></h3>';
	$out .= '<p class="yf-price">' . wp_kses_post( $product->get_price_html() ) . '</p>';
	return $out . '</article>';
}

/**
 * Product photographs to stand in for an empty image setting (featured
 * products first), so a fresh section still shows flowers.
 *
 * @param int $index Which one (0 = the first).
 * @return array Normalised image or array().
 */
function yf_sections_fallback_image( $index = 0 ) {
	if ( ! function_exists( 'wc_get_products' ) ) {
		return array();
	}
	$list = (array) yf_sections_cached(
		'fallback-images',
		function () {
			$out = array();
			foreach ( array( true, false ) as $featured ) {
				$args = array(
					'status' => 'publish',
					'limit'  => 8,
					'return' => 'ids',
				);
				if ( $featured ) {
					$args['featured'] = true;
				}
				foreach ( (array) wc_get_products( $args ) as $pid ) {
					$img = (int) get_post_thumbnail_id( $pid );
					if ( $img && ! in_array( $img, $out, true ) ) {
						$out[] = $img;
					}
				}
				if ( count( $out ) >= 6 ) {
					break;
				}
			}
			return $out;
		},
		HOUR_IN_SECONDS
	);
	if ( ! $list ) {
		return array();
	}
	return array(
		'id'  => (int) $list[ $index % count( $list ) ],
		'url' => '',
		'alt' => '',
	);
}

/**
 * An image setting, or a product photograph when it is empty.
 *
 * @param array $media Normalised image.
 * @param int   $index Fallback index.
 * @return array
 */
function yf_sections_image_or_fallback( $media, $index = 0 ) {
	return ! empty( $media ) ? $media : yf_sections_fallback_image( $index );
}

/**
 * A product category or tag by slug.
 *
 * @param string $slug Slug.
 * @param string $tax  product_cat | product_tag | any.
 * @return WP_Term|null
 */
function yf_sections_term( $slug, $tax = 'any' ) {
	$slug = sanitize_title( (string) $slug );
	if ( '' === $slug ) {
		return null;
	}
	$taxes = 'any' === $tax ? array( 'product_tag', 'product_cat' ) : array( $tax );
	foreach ( $taxes as $t ) {
		if ( ! taxonomy_exists( $t ) ) {
			continue;
		}
		$term = get_term_by( 'slug', $slug, $t );
		if ( $term instanceof WP_Term ) {
			return $term;
		}
	}
	return null;
}

/**
 * A term's picture: its own thumbnail (categories), else the photograph of
 * its newest product.
 *
 * @param WP_Term $term Term.
 * @return array Normalised image or array().
 */
function yf_sections_term_image( $term ) {
	if ( ! $term instanceof WP_Term ) {
		return array();
	}
	$thumb = (int) get_term_meta( $term->term_id, 'thumbnail_id', true );
	if ( $thumb ) {
		return array(
			'id'  => $thumb,
			'url' => '',
			'alt' => '',
		);
	}
	$img = (int) yf_sections_cached(
		'term-img|' . $term->taxonomy . '|' . $term->term_id,
		function () use ( $term ) {
			if ( ! function_exists( 'wc_get_products' ) ) {
				return 0;
			}
			$ids = wc_get_products(
				array(
					'status'                                    => 'publish',
					'limit'                                     => 1,
					'return'                                    => 'ids',
					( 'product_tag' === $term->taxonomy ? 'tag' : 'category' ) => array( $term->slug ),
				)
			);
			return $ids ? (int) get_post_thumbnail_id( (int) $ids[0] ) : 0;
		},
		HOUR_IN_SECONDS
	);
	return $img ? array(
		'id'  => $img,
		'url' => '',
		'alt' => '',
	) : array();
}

/**
 * Top product categories (for the arches when none are chosen).
 *
 * @param int $limit How many.
 * @return WP_Term[]
 */
function yf_sections_top_categories( $limit = 4 ) {
	if ( ! taxonomy_exists( 'product_cat' ) ) {
		return array();
	}
	$skip  = (int) get_option( 'default_product_cat', 0 );
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'parent'     => 0,
			'hide_empty' => true,
			'orderby'    => 'count',
			'order'      => 'DESC',
			'number'     => $limit + 1,
			'exclude'    => $skip ? array( $skip ) : array(),
		)
	);
	return is_array( $terms ) ? array_slice( $terms, 0, $limit ) : array();
}

/**
 * Delivery places from the delivery module's zones: country › city › area.
 *
 * @param string $level cities | areas.
 * @return array[] Each: name, price (base currency, the lowest of its areas), same_day (bool), areas (count), free_over.
 */
function yf_sections_delivery_places( $level = 'cities' ) {
	// The delivery module's zones (its Morocco preset until the shop saves its own).
	$zones = function_exists( 'yf_delivery_zones' ) ? yf_delivery_zones() : yf_data( 'zones', array() );
	if ( ! is_array( $zones ) || ! $zones ) {
		return array();
	}
	$out  = array();
	$walk = function ( array $nodes, $depth ) use ( &$walk, &$out, $level ) {
		foreach ( $nodes as $node ) {
			if ( ! is_array( $node ) || ( isset( $node['enabled'] ) && ! $node['enabled'] ) ) {
				continue;
			}
			$kids = yf_sections_zone_children( $node );
			$name = yf_sections_zone_name( $node );
			if ( 'cities' === $level && 1 === $depth ) {
				$prices = array();
				$same   = ! empty( $node['same_day'] );
				$areas  = 0;
				foreach ( $kids as $k ) {
					if ( ! is_array( $k ) || ( isset( $k['enabled'] ) && ! $k['enabled'] ) ) {
						continue;
					}
					++$areas;
					if ( isset( $k['price'] ) && is_numeric( $k['price'] ) ) {
						$prices[] = (float) $k['price'];
					}
					$same = $same || ! empty( $k['same_day'] );
				}
				if ( isset( $node['price'] ) && is_numeric( $node['price'] ) ) {
					$prices[] = (float) $node['price'];
				}
				$out[] = array(
					'name'      => $name,
					'price'     => $prices ? min( $prices ) : null,
					'from'      => count( array_unique( $prices ) ) > 1,
					'same_day'  => $same,
					'areas'     => $areas,
					'free_over' => isset( $node['free_over'] ) && is_numeric( $node['free_over'] ) ? (float) $node['free_over'] : 0,
				);
				continue;
			}
			if ( 'areas' === $level && $depth >= 2 && ! $kids ) {
				$out[] = array(
					'name'      => $name,
					'price'     => isset( $node['price'] ) && is_numeric( $node['price'] ) ? (float) $node['price'] : null,
					'from'      => false,
					'same_day'  => ! empty( $node['same_day'] ),
					'areas'     => 0,
					'free_over' => isset( $node['free_over'] ) && is_numeric( $node['free_over'] ) ? (float) $node['free_over'] : 0,
				);
				continue;
			}
			if ( $kids ) {
				$walk( $kids, $depth + 1 );
			}
		}
	};
	$walk( array_values( $zones ), 0 );
	return array_values(
		array_filter(
			$out,
			function ( $p ) {
				return '' !== $p['name'];
			}
		)
	);
}

/**
 * A zone's children, whatever the delivery module calls them.
 *
 * @param array $node Zone.
 * @return array
 */
function yf_sections_zone_children( array $node ) {
	foreach ( array( 'children', 'cities', 'areas', 'zones', 'items' ) as $k ) {
		if ( ! empty( $node[ $k ] ) && is_array( $node[ $k ] ) ) {
			return array_values( $node[ $k ] );
		}
	}
	return array();
}

/**
 * A zone's name in the visitor's language.
 *
 * @param array $node Zone.
 * @return string
 */
function yf_sections_zone_name( array $node ) {
	foreach ( array( 'name', 'names', 'label', 'title' ) as $k ) {
		if ( isset( $node[ $k ] ) && ( is_array( $node[ $k ] ) || '' !== (string) $node[ $k ] ) ) {
			return trim( yf_pick( $node[ $k ] ) );
		}
	}
	$lang = yf_lang();
	if ( isset( $node[ 'name_' . $lang ] ) ) {
		return (string) $node[ 'name_' . $lang ];
	}
	return '';
}
