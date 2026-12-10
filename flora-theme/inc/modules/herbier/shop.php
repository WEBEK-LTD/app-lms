<?php
/**
 * Herbier's shop: specimen plates, the index view, the colour strip and
 * the shop's filter addresses.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A specimen plate (the product card of Herbier).
 *
 * @param WC_Product|int $product Product.
 * @param array          $args    size (md|lg|sm), eager (bool), index (position, for the reveal delay).
 * @return string Safe HTML.
 */
function yf_hb_plate( $product, array $args = array() ) {
	$product = $product instanceof WC_Product ? $product : wc_get_product( (int) $product );
	if ( ! $product ) {
		return '';
	}
	return yf_hb_get_part(
		'product/plate',
		array(
			'product' => $product,
			'rec'     => yf_hb_record( $product ),
			'args'    => wp_parse_args(
				$args,
				array(
					'size'  => 'md',
					'eager' => false,
					'index' => 0,
				)
			),
		)
	);
}

/**
 * Plates for a list of products.
 *
 * @param array $ids  Product ids or objects.
 * @param array $args layout (grid|rail|editorial), columns.
 * @return string Safe HTML.
 */
function yf_hb_plates( array $ids, array $args = array() ) {
	$a    = wp_parse_args(
		$args,
		array(
			'layout'  => 'grid',
			'columns' => 4,
		)
	);
	$html = '';
	$i    = 0;
	foreach ( $ids as $p ) {
		$size  = 'md';
		if ( 'editorial' === $a['layout'] && 0 === $i ) {
			$size = 'lg';
		}
		$html .= yf_hb_plate(
			$p,
			array(
				'size'  => $size,
				'index' => $i,
			)
		);
		++$i;
	}
	if ( '' === $html ) {
		return '';
	}
	$cls = 'hb-plates hb-plates--' . sanitize_html_class( $a['layout'] ) . ' hb-cols-' . (int) $a['columns'];
	if ( 'rail' === $a['layout'] ) {
		return '<div class="hb-rail" data-hb-rail><div class="' . esc_attr( $cls ) . '" data-hb-rail-track>' . $html . '</div></div>';
	}
	return '<div class="' . esc_attr( $cls ) . '">' . $html . '</div>';
}

/**
 * The index view (a dense table of the listing).
 *
 * @param WC_Product[] $products Products.
 * @return string Safe HTML.
 */
function yf_hb_index_table( array $products ) {
	return yf_hb_get_part( 'shop/index', array( 'products' => $products ) );
}

/**
 * Swatches of a product as small squares.
 *
 * @param array  $colours Swatches.
 * @param string $mode    row | bar | list.
 * @return string Safe HTML.
 */
function yf_hb_swatches( array $colours, $mode = 'row' ) {
	if ( ! $colours ) {
		return '';
	}
	if ( 'bar' === $mode ) {
		$html = '<span class="hb-swbar" aria-hidden="true">';
		foreach ( $colours as $c ) {
			$html .= '<i style="--c:' . esc_attr( $c['hex'] ) . ';--w:' . esc_attr( (string) max( 0.06, (float) $c['w'] ) ) . '"></i>';
		}
		return $html . '</span>';
	}
	if ( 'list' === $mode ) {
		$html = '<ol class="hb-swlist">';
		foreach ( $colours as $c ) {
			$fam   = yf_hb_families();
			$name  = yf_hb_is_neutral( $c ) ? ( $c['l'] < 0.3 ? $fam['dark'] : $fam['white'] ) : $fam[ yf_hb_family_of( (int) $c['h'], (float) $c['s'], (float) $c['l'] ) ];
			$html .= '<li><i style="--c:' . esc_attr( $c['hex'] ) . '"></i><span class="hb-swlist__n">' . esc_html( $name ) . '</span><span class="hb-mono hb-swlist__hex" dir="ltr">' . esc_html( strtoupper( $c['hex'] ) ) . '</span><span class="hb-mono hb-swlist__w">' . esc_html( (string) round( $c['w'] * 100 ) ) . '%</span></li>';
		}
		return $html . '</ol>';
	}
	$html = '<span class="hb-sw" aria-hidden="true">';
	foreach ( $colours as $c ) {
		$html .= '<i style="--c:' . esc_attr( $c['hex'] ) . '"></i>';
	}
	return $html . '</span>';
}

/**
 * The address of the current listing with some parameters changed (keeps
 * the Atelier filters, the colour and the view).
 *
 * @param array $changes key => value (null removes).
 * @return string
 */
function yf_hb_shop_url( array $changes ) {
	$base = function_exists( 'yf_shop_filter_url' ) ? yf_shop_filter_url( array() ) : ( is_tax() ? get_term_link( get_queried_object() ) : wc_get_page_permalink( 'shop' ) );
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only filters.
	$keep = array();
	foreach ( array( 'hue', 'colour', 'view' ) as $k ) {
		if ( isset( $_GET[ $k ] ) && '' !== $_GET[ $k ] ) {
			$keep[ $k ] = sanitize_text_field( wp_unslash( $_GET[ $k ] ) );
		}
	}
	// phpcs:enable
	foreach ( $changes as $k => $v ) {
		if ( null === $v || '' === $v ) {
			unset( $keep[ $k ] );
			$base = remove_query_arg( $k, $base );
		} else {
			$keep[ $k ] = $v;
		}
	}
	$base = remove_query_arg( 'paged', (string) $base );
	$base = (string) preg_replace( '#/page/\d+/?#', '/', $base );
	return add_query_arg( array_map( 'rawurlencode', $keep ), $base );
}

/**
 * The shop-by-colour strip: every product's main colour, sorted by hue,
 * as one continuous band. Each stop links to the shop filtered on that
 * hue.
 *
 * @param array $args context (home|shop), base (URL to filter; shop by default).
 * @return string Safe HTML.
 */
function yf_hb_strip_html( array $args = array() ) {
	if ( ! yf_wc() ) {
		return '';
	}
	$a     = wp_parse_args(
		$args,
		array(
			'context' => 'shop',
			'base'    => '',
		)
	);
	$strip = yf_hb_strip();
	// On a category or tag, the strip holds that family's specimens only.
	if ( 'shop' === $a['context'] && ( is_product_category() || is_product_tag() ) ) {
		$term = get_queried_object();
		if ( $term instanceof WP_Term ) {
			$in    = array_flip(
				get_posts(
					array(
						'post_type'      => 'product',
						'post_status'    => 'publish',
						'fields'         => 'ids',
						'posts_per_page' => -1,
						'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
							array(
								'taxonomy' => $term->taxonomy,
								'terms'    => $term->term_id,
							),
						),
					)
				)
			);
			$strip = array_values(
				array_filter(
					$strip,
					function ( $c ) use ( $in ) {
						return isset( $in[ $c['id'] ] );
					}
				)
			);
		}
	}
	if ( count( $strip ) < 6 ) {
		return '';
	}
	$hue  = yf_hb_hue_param();
	$base = '' !== $a['base'] ? $a['base'] : (string) wc_get_page_permalink( 'shop' );
	$n    = count( $strip );
	$stops = array();
	foreach ( $strip as $i => $c ) {
		$stops[] = $c['hex'] . ' ' . round( $i / max( 1, $n - 1 ) * 100, 2 ) . '%';
	}
	$html  = '<div class="hb-strip-colour hb-strip-colour--' . esc_attr( $a['context'] ) . '" data-hb-spectrum>';
	$html .= '<div class="hb-strip-colour__band" style="--hb-grad:linear-gradient(90deg,' . esc_attr( implode( ',', $stops ) ) . ')">';
	// One link per specimen, as thin as the band allows: the band is a row of real links.
	$html .= '<ol class="hb-strip-colour__stops">';
	foreach ( $strip as $i => $c ) {
		$h      = $c['h'] < 0 ? 'n' : (string) $c['h'];
		$url    = 'shop' === $a['context'] ? yf_hb_shop_url( array( 'hue' => $h, 'colour' => null ) ) : add_query_arg( 'hue', $h, $base );
		$on     = null !== $hue && ( ( $hue < 0 && $c['h'] < 0 ) || ( $hue >= 0 && $c['h'] >= 0 && min( abs( $hue - $c['h'] ), 360 - abs( $hue - $c['h'] ) ) <= 18 ) );
		$label  = $c['h'] < 0 ? __( 'White & neutral', 'yalla-flora' ) : yf_hb_families()[ yf_hb_family_of( $c['h'], 0.6, $c['l'] ) ];
		$html  .= '<li' . ( $on ? ' class="is-on"' : '' ) . ' style="--c:' . esc_attr( $c['hex'] ) . '"><a href="' . esc_url( $url ) . '" data-hue="' . esc_attr( $h ) . '" tabindex="-1" aria-hidden="true" title="' . esc_attr( $label . ' · ' . strtoupper( $c['hex'] ) ) . '"></a></li>';
	}
	$html .= '</ol></div>';
	// Keyboard and screen readers (and everyone): the families as plain links.
	$fams = array();
	foreach ( $strip as $c ) {
		$f = ! empty( $c['f'] ) ? $c['f'] : ( $c['h'] < 0 ? 'white' : yf_hb_family_of( $c['h'], 0.6, $c['l'] ) );
		if ( ! isset( $fams[ $f ] ) ) {
			$fams[ $f ] = array(
				'hex' => $c['hex'],
				'n'   => 0,
			);
		}
		++$fams[ $f ]['n'];
	}
	$order = array_keys( yf_hb_families() );
	uksort(
		$fams,
		function ( $a, $b ) use ( $order ) {
			return array_search( $a, $order, true ) <=> array_search( $b, $order, true );
		}
	);
	$cur   = yf_hb_family_param();
	$html .= '<ul class="hb-strip-colour__fams">';
	foreach ( $fams as $f => $d ) {
		$url   = 'shop' === $a['context'] ? yf_hb_shop_url( array( 'colour' => $f, 'hue' => null ) ) : add_query_arg( 'colour', $f, $base );
		$html .= '<li><a href="' . esc_url( $url ) . '"' . ( $cur === $f ? ' aria-current="true"' : '' ) . '><i style="--c:' . esc_attr( yf_hb_family_swatch( $f ) ) . '"></i>' . esc_html( yf_hb_families()[ $f ] ) . ' <span class="hb-mono hb-dim">' . esc_html( (string) $d['n'] ) . '</span></a></li>';
	}
	if ( ( null !== $hue || '' !== $cur ) && 'shop' === $a['context'] ) {
		$html .= '<li class="hb-strip-colour__clear"><a href="' . esc_url( yf_hb_shop_url( array( 'hue' => null, 'colour' => null ) ) ) . '">' . esc_html__( 'Every colour', 'yalla-flora' ) . ' ×</a></li>';
	}
	$html .= '</ul></div>';
	return $html;
}

/**
 * Products of the shop's sections (best sellers, new, on sale, a category).
 *
 * @param mixed $source 'best' | 'new' | 'sale' | [ 'cat' => slug ] | [ 'tag' => slug ] | [ 'slugs' => list ].
 * @param int   $limit  How many.
 * @return int[] Product ids.
 */
function yf_hb_products( $source, $limit = 8 ) {
	if ( ! yf_wc() ) {
		return array();
	}
	$limit = max( 1, min( 60, (int) $limit ) );
	$args  = array(
		'post_type'      => 'product',
		'post_status'    => 'publish',
		'posts_per_page' => $limit,
		'fields'         => 'ids',
		'no_found_rows'  => true,
		'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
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
		foreach ( (array) $source['slugs'] as $s ) {
			$id = yf_hb_post_id( 'product', (string) $s );
			if ( $id ) {
				$ids[] = $id;
			}
		}
		return array_slice( $ids, 0, $limit );
	}
	if ( is_array( $source ) && ( ! empty( $source['cat'] ) || ! empty( $source['tag'] ) ) ) {
		$tax                 = ! empty( $source['cat'] ) ? 'product_cat' : 'product_tag';
		$args['tax_query'][] = array(
			'taxonomy' => $tax,
			'field'    => 'slug',
			'terms'    => (array) ( ! empty( $source['cat'] ) ? $source['cat'] : $source['tag'] ),
		);
		$args['orderby']     = 'menu_order date';
		$args['order']       = 'ASC';
	} elseif ( 'best' === $source ) {
		$best = yf_hb_term( 'best-sellers' );
		if ( $best && $best->count ) {
			$args['tax_query'][] = array(
				'taxonomy' => 'product_cat',
				'field'    => 'term_id',
				'terms'    => array( $best->term_id ),
			);
		} else {
			$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			$args['orderby']  = 'meta_value_num';
		}
	} elseif ( 'new' === $source ) {
		$args['orderby'] = 'date ID';
		$args['order']   = 'DESC';
	} elseif ( 'sale' === $source ) {
		$args['post__in'] = array_merge( array( 0 ), wc_get_product_ids_on_sale() );
	}
	$q = new WP_Query( $args );
	return array_map( 'intval', $q->posts );
}

/**
 * The swatch that stands for a colour family in the filters.
 *
 * @param string $family Family.
 * @return string Hex.
 */
function yf_hb_family_swatch( $family ) {
	$c = array(
		'red'    => '#a8172e',
		'pink'   => '#e58aa6',
		'orange' => '#de7f3b',
		'yellow' => '#e6c44a',
		'green'  => '#58753a',
		'blue'   => '#4b7cbe',
		'purple' => '#7b4a9e',
		'white'  => '#ece7da',
		'dark'   => '#26221f',
	);
	return isset( $c[ $family ] ) ? $c[ $family ] : '#999999';
}
