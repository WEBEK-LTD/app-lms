<?php
/**
 * Shop and category pages: the chip filters (plain links over WooCommerce's
 * own query parameters), the active filters and the "Load more" button.
 *
 * Parameters:
 *   product_tag=a,b             occasions (product tags), WordPress' own query var
 *   filter_color=red,white      colour attribute, WooCommerce's layered navigation
 *   min_price / max_price       WooCommerce's price filter (main currency)
 *   yf_sale=1, yf_stock=1       on sale, in stock (this module)
 *   orderby                     WooCommerce's sorting
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The colour attribute taxonomy, if the shop has one.
 *
 * @return string pa_color | pa_colour | ''.
 */
function yf_shop_color_tax() {
	foreach ( array( 'pa_color', 'pa_colour', 'pa_couleur' ) as $t ) {
		if ( taxonomy_exists( $t ) ) {
			return $t;
		}
	}
	return '';
}

/**
 * Query parameters the filters keep from one link to the next.
 *
 * @return string[]
 */
function yf_shop_filter_params() {
	$keys = array( 'product_tag', 'min_price', 'max_price', 'yf_sale', 'yf_stock', 'orderby', 's', 'post_type' );
	$ct   = yf_shop_color_tax();
	if ( $ct ) {
		$name   = substr( $ct, 3 );
		$keys[] = 'filter_' . $name;
		$keys[] = 'query_type_' . $name;
	}
	return $keys;
}

/**
 * The current value of a filter parameter.
 *
 * @param string $key Key.
 * @return string
 */
function yf_shop_param( $key ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only filters.
	return isset( $_GET[ $key ] ) ? sanitize_text_field( wp_unslash( (string) $_GET[ $key ] ) ) : '';
}

/**
 * Values of a comma list parameter.
 *
 * @param string $key Key.
 * @return string[]
 */
function yf_shop_param_list( $key ) {
	return array_values( array_filter( array_map( 'sanitize_title', explode( ',', yf_shop_param( $key ) ) ) ) );
}

/**
 * The address of the current listing without paging and filters.
 *
 * @return string
 */
function yf_shop_archive_base() {
	if ( is_product_category() || ( is_product_taxonomy() && ! is_product_tag() ) ) {
		$link = get_term_link( get_queried_object() );
		if ( ! is_wp_error( $link ) ) {
			return $link;
		}
	}
	if ( is_search() ) {
		return home_url( '/' );
	}
	$shop = wc_get_page_permalink( 'shop' );
	return $shop ? $shop : home_url( '/' );
}

/**
 * The listing's address with some parameters changed.
 *
 * @param array $changes key => value (null or '' removes).
 * @return string
 */
function yf_shop_filter_url( array $changes = array() ) {
	$args = array();
	foreach ( yf_shop_filter_params() as $k ) {
		$v = yf_shop_param( $k );
		if ( '' !== $v ) {
			$args[ $k ] = $v;
		}
	}
	// On a tag page the tag becomes a filter of the whole shop.
	if ( is_product_tag() && ! isset( $args['product_tag'] ) ) {
		$term = get_queried_object();
		if ( $term instanceof WP_Term ) {
			$args['product_tag'] = $term->slug;
		}
	}
	if ( is_search() ) {
		$args['s']         = get_search_query( false );
		$args['post_type'] = 'product';
	}
	foreach ( $changes as $k => $v ) {
		if ( null === $v || '' === $v ) {
			unset( $args[ $k ] );
		} else {
			$args[ $k ] = $v;
		}
	}
	$ct = yf_shop_color_tax();
	if ( $ct ) {
		$name = substr( $ct, 3 );
		if ( isset( $args[ 'filter_' . $name ] ) ) {
			$args[ 'query_type_' . $name ] = 'or';
		} else {
			unset( $args[ 'query_type_' . $name ] );
		}
	}
	return add_query_arg( array_map( 'rawurlencode', $args ), yf_shop_archive_base() );
}

/**
 * Toggles a value in a comma list parameter and returns the address.
 *
 * @param string $key   Key.
 * @param string $value Value.
 * @return string
 */
function yf_shop_toggle_url( $key, $value ) {
	$list = yf_shop_param_list( $key );
	if ( 'product_tag' === $key && is_product_tag() && ! $list ) {
		$term = get_queried_object();
		$list = $term instanceof WP_Term ? array( $term->slug ) : array();
	}
	$i = array_search( $value, $list, true );
	if ( false === $i ) {
		$list[] = $value;
	} else {
		unset( $list[ $i ] );
	}
	return yf_shop_filter_url( array( $key => implode( ',', $list ) ) );
}

/**
 * Price steps from the setting, in the main currency.
 *
 * @return array [ [min, max], … ] (0 = open).
 */
function yf_shop_price_ranges() {
	$steps = array_values( array_unique( array_filter( array_map( 'floatval', explode( ',', (string) yf_opt( 'shop.price_steps', '300, 600, 1000' ) ) ) ) ) );
	sort( $steps );
	if ( ! $steps ) {
		return array();
	}
	$out  = array();
	$prev = 0;
	foreach ( $steps as $s ) {
		$out[] = array( $prev, $s );
		$prev  = $s;
	}
	$out[] = array( $prev, 0 );
	return $out;
}

/**
 * A money amount in the visitor's currency (no decimals for round amounts).
 *
 * @param float $amount Amount in the main currency.
 * @return string Plain text.
 */
function yf_shop_money_text( $amount ) {
	$html = function_exists( 'yf_money' ) ? yf_money( $amount ) : wc_price( $amount, array( 'decimals' => floor( $amount ) === (float) $amount ? 0 : wc_get_price_decimals() ) );
	return trim( html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) );
}

/**
 * Label of a price range.
 *
 * @param float $min Min.
 * @param float $max Max (0 = open).
 * @return string
 */
function yf_shop_price_label( $min, $max ) {
	if ( ! $min ) {
		/* translators: %s: amount */
		return sprintf( __( 'Under %s', 'yalla-flora' ), yf_shop_money_text( $max ) );
	}
	if ( ! $max ) {
		/* translators: %s: amount */
		return sprintf( __( 'Over %s', 'yalla-flora' ), yf_shop_money_text( $min ) );
	}
	/* translators: 1: amount, 2: amount */
	return sprintf( __( '%1$s – %2$s', 'yalla-flora' ), yf_shop_money_text( $min ), yf_shop_money_text( $max ) );
}

/**
 * On sale and in stock filters.
 *
 * @param WP_Query $q Main product query.
 */
function yf_shop_product_query( $q ) {
	if ( '1' === yf_shop_param( 'yf_sale' ) ) {
		$ids  = array_merge( array( 0 ), wc_get_product_ids_on_sale() );
		$have = (array) $q->get( 'post__in' );
		$q->set( 'post__in', $have ? array_merge( array( 0 ), array_intersect( $have, $ids ) ) : $ids );
	}
	if ( '1' === yf_shop_param( 'yf_stock' ) ) {
		$terms = wc_get_product_visibility_term_ids();
		if ( ! empty( $terms['outofstock'] ) ) {
			$tax   = (array) $q->get( 'tax_query' );
			$tax[] = array(
				'taxonomy' => 'product_visibility',
				'field'    => 'term_taxonomy_id',
				'terms'    => array( (int) $terms['outofstock'] ),
				'operator' => 'NOT IN',
			);
			$q->set( 'tax_query', $tax );
		}
	}
}
add_action( 'woocommerce_product_query', 'yf_shop_product_query' );

/**
 * The filter groups for the current listing.
 *
 * @return array id => [ title, type (multi|single|toggle), options [ [label, url, on, swatch] ] ].
 */
function yf_shop_filter_groups() {
	$groups = array();

	// Occasions: product tags.
	$tags = get_terms(
		array(
			'taxonomy'   => 'product_tag',
			'hide_empty' => true,
			'orderby'    => 'count',
			'order'      => 'DESC',
			'number'     => 14,
		)
	);
	if ( ! is_wp_error( $tags ) && $tags ) {
		$on = yf_shop_param_list( 'product_tag' );
		if ( is_product_tag() && ! $on && get_queried_object() instanceof WP_Term ) {
			$on = array( get_queried_object()->slug );
		}
		$opts = array();
		foreach ( $tags as $t ) {
			$opts[] = array(
				'label' => $t->name,
				'url'   => yf_shop_toggle_url( 'product_tag', $t->slug ),
				'on'    => in_array( $t->slug, $on, true ),
			);
		}
		$groups['occasion'] = array(
			'title'   => __( 'Occasion', 'yalla-flora' ),
			'type'    => 'multi',
			'options' => $opts,
		);
	}

	// Colours: the colour attribute.
	$ct = yf_shop_color_tax();
	if ( $ct ) {
		$colors = get_terms(
			array(
				'taxonomy'   => $ct,
				'hide_empty' => true,
				'number'     => 16,
			)
		);
		if ( ! is_wp_error( $colors ) && $colors ) {
			$key  = 'filter_' . substr( $ct, 3 );
			$on   = yf_shop_param_list( $key );
			$opts = array();
			foreach ( $colors as $t ) {
				$hex = (string) get_term_meta( $t->term_id, '_yf_color', true );
				if ( '' === $hex ) {
					$hex = (string) get_term_meta( $t->term_id, 'color', true );
				}
				$opts[] = array(
					'label'  => $t->name,
					'url'    => yf_shop_toggle_url( $key, $t->slug ),
					'on'     => in_array( $t->slug, $on, true ),
					'swatch' => sanitize_hex_color( $hex ),
				);
			}
			$groups['colour'] = array(
				'title'   => __( 'Colour', 'yalla-flora' ),
				'type'    => 'multi',
				'options' => $opts,
			);
		}
	}

	// Price.
	$ranges = yf_shop_price_ranges();
	if ( $ranges ) {
		$cur_min = yf_shop_param( 'min_price' );
		$cur_max = yf_shop_param( 'max_price' );
		$opts    = array();
		foreach ( $ranges as $r ) {
			$min    = $r[0] ? (string) $r[0] : '';
			$max    = $r[1] ? (string) $r[1] : '';
			$on     = (string) (float) $cur_min === (string) (float) $min && (string) (float) $cur_max === (string) (float) $max && ( '' !== $cur_min || '' !== $cur_max );
			$opts[] = array(
				'label' => yf_shop_price_label( $r[0], $r[1] ),
				'url'   => $on ? yf_shop_filter_url(
					array(
						'min_price' => null,
						'max_price' => null,
					)
				) : yf_shop_filter_url(
					array(
						'min_price' => $min,
						'max_price' => $max,
					)
				),
				'on'    => $on,
			);
		}
		$groups['price'] = array(
			'title'   => __( 'Price', 'yalla-flora' ),
			'type'    => 'single',
			'options' => $opts,
		);
	}

	// Availability.
	$sale                   = '1' === yf_shop_param( 'yf_sale' );
	$stock                  = '1' === yf_shop_param( 'yf_stock' );
	$groups['availability'] = array(
		'title'   => __( 'Availability', 'yalla-flora' ),
		'type'    => 'toggle',
		'options' => array(
			array(
				'label' => __( 'On sale', 'yalla-flora' ),
				'url'   => yf_shop_filter_url( array( 'yf_sale' => $sale ? null : '1' ) ),
				'on'    => $sale,
			),
			array(
				'label' => __( 'In stock', 'yalla-flora' ),
				'url'   => yf_shop_filter_url( array( 'yf_stock' => $stock ? null : '1' ) ),
				'on'    => $stock,
			),
		),
	);

	/**
	 * Filters the shop's filter groups.
	 *
	 * @param array $groups id => [ title, type, options [ [label, url, on, swatch] ] ].
	 */
	return (array) apply_filters( 'yf_shop_filter_groups', $groups );
}

/**
 * The active filters as removable chips.
 *
 * @return array [ [label, remove url], … ].
 */
function yf_shop_active_filters() {
	$out = array();
	foreach ( yf_shop_filter_groups() as $g ) {
		foreach ( $g['options'] as $o ) {
			if ( ! empty( $o['on'] ) ) {
				$out[] = array( $o['label'], $o['url'] );
			}
		}
	}
	return $out;
}

/**
 * The address without any filter (the sorting stays).
 *
 * @return string
 */
function yf_shop_clear_url() {
	$keep = array();
	foreach ( array( 'orderby' ) as $k ) {
		if ( '' !== yf_shop_param( $k ) ) {
			$keep[ $k ] = yf_shop_param( $k );
		}
	}
	if ( is_search() ) {
		$keep['s']         = get_search_query( false );
		$keep['post_type'] = 'product';
	}
	$base = is_product_tag() ? ( wc_get_page_permalink( 'shop' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) ) : yf_shop_archive_base();
	return add_query_arg( array_map( 'rawurlencode', $keep ), $base );
}

/**
 * The category chips above the grid: the top categories, or the children
 * of the current one.
 *
 * @return array [ [label, url, on], … ].
 */
function yf_shop_category_chips() {
	$current = is_product_category() ? get_queried_object() : null;
	$parent  = 0;
	if ( $current instanceof WP_Term ) {
		$kids   = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'parent'     => $current->term_id,
				'hide_empty' => true,
				'fields'     => 'ids',
			)
		);
		$parent = ( ! is_wp_error( $kids ) && $kids ) ? $current->term_id : $current->parent;
	}
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'parent'     => $parent,
			'hide_empty' => true,
			'number'     => 16,
			'exclude'    => array( (int) get_option( 'default_product_cat', 0 ) ),
		)
	);
	if ( is_wp_error( $terms ) || ! $terms ) {
		return array();
	}
	$out = array();
	if ( $parent ) {
		$p     = get_term( $parent, 'product_cat' );
		$out[] = array( __( 'All', 'yalla-flora' ), get_term_link( $p ), $current && $current->term_id === $parent );
	} else {
		$shop  = wc_get_page_permalink( 'shop' );
		$out[] = array( __( 'All bouquets', 'yalla-flora' ), $shop ? $shop : home_url( '/' ), is_shop() && ! is_search() );
	}
	foreach ( $terms as $t ) {
		$link = get_term_link( $t );
		if ( ! is_wp_error( $link ) ) {
			$out[] = array( $t->name, $link, $current && $current->term_id === $t->term_id );
		}
	}
	return $out;
}

/**
 * Header data of the current listing.
 *
 * @return array eyebrow, title, text (HTML), image (attachment id).
 */
function yf_shop_archive_head() {
	$out = array(
		'eyebrow' => __( 'The shop', 'yalla-flora' ),
		'title'   => '',
		'text'    => '',
		'image'   => 0,
	);
	if ( is_search() ) {
		$out['eyebrow'] = __( 'Search', 'yalla-flora' );
		/* translators: %s: search words */
		$out['title'] = sprintf( __( 'Results for “%s”', 'yalla-flora' ), get_search_query( false ) );
	} elseif ( is_product_taxonomy() ) {
		$term          = get_queried_object();
		$out['title']  = $term instanceof WP_Term ? $term->name : '';
		$out['text']   = $term instanceof WP_Term ? wc_format_content( wp_kses_post( term_description( $term ) ) ) : '';
		$out['image']  = $term instanceof WP_Term ? (int) get_term_meta( $term->term_id, 'thumbnail_id', true ) : 0;
		$out['eyebrow'] = is_product_tag() ? __( 'Occasion', 'yalla-flora' ) : __( 'Collection', 'yalla-flora' );
		if ( $term instanceof WP_Term && $term->parent ) {
			$parent = get_term( $term->parent, $term->taxonomy );
			if ( $parent instanceof WP_Term ) {
				$out['eyebrow'] = $parent->name;
			}
		}
	} else {
		$shop_id      = wc_get_page_id( 'shop' );
		$out['title'] = $shop_id > 0 ? get_the_title( $shop_id ) : __( 'Shop', 'yalla-flora' );
		if ( $shop_id > 0 ) {
			$page         = get_post( $shop_id );
			$out['text']  = $page && $page->post_excerpt ? wpautop( esc_html( $page->post_excerpt ) ) : '';
			$out['image'] = (int) get_post_thumbnail_id( $shop_id );
		}
	}
	/**
	 * Filters the header of a shop listing.
	 *
	 * @param array $out eyebrow, title, text, image.
	 */
	return (array) apply_filters( 'yf_shop_archive_head', $out );
}
