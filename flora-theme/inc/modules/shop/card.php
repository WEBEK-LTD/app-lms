<?php
/**
 * The product card and product grids.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A product card.
 *
 * @param WC_Product|int $product Product or id.
 * @param array          $args {
 *     @type string $size           md | lg.
 *     @type bool   $show_quick_add Quick add button (default: the setting).
 *     @type string $context        loop | grid | carousel | wishlist | section …
 *     @type string $heading        Heading tag of the name (h2, h3…).
 *     @type bool   $lazy           Lazy-load the photo (default true).
 * }
 * @return string HTML.
 */
function yf_product_card( $product, $args = array() ) {
	$product = is_numeric( $product ) ? wc_get_product( (int) $product ) : $product;
	if ( ! $product instanceof WC_Product ) {
		return '';
	}
	$args = wp_parse_args(
		(array) $args,
		array(
			'size'           => 'md',
			'show_quick_add' => (bool) yf_opt( 'shop.card_quick_add', true ),
			'context'        => 'grid',
			'heading'        => 'h3',
			'lazy'           => true,
		)
	);
	if ( ! in_array( $args['heading'], array( 'h2', 'h3', 'h4', 'p' ), true ) ) {
		$args['heading'] = 'h3';
	}
	/**
	 * Filters the arguments of a product card.
	 *
	 * @param array      $args    Arguments.
	 * @param WC_Product $product Product.
	 */
	$args            = (array) apply_filters( 'yf_product_card_args', $args, $product );
	$args['product'] = $product;
	return yf_get_part( 'product/card', $args );
}

/**
 * Products for a grid.
 *
 * @param array|int[] $query_args_or_ids A list of ids, or wc_get_products() arguments.
 * @return WC_Product[]
 */
function yf_shop_query_products( $query_args_or_ids ) {
	$q = (array) $query_args_or_ids;
	if ( $q && array_keys( $q ) === range( 0, count( $q ) - 1 ) && array_filter( $q, 'is_numeric' ) === $q ) {
		$ids = array_map( 'absint', $q );
		if ( ! $ids ) {
			return array();
		}
		$found = wc_get_products(
			array(
				'include' => $ids,
				'status'  => 'publish',
				'limit'   => count( $ids ),
			)
		);
		$by    = array();
		foreach ( $found as $p ) {
			if ( $p->is_visible() ) {
				$by[ $p->get_id() ] = $p;
			}
		}
		$out = array();
		foreach ( $ids as $id ) {
			if ( isset( $by[ $id ] ) ) {
				$out[] = $by[ $id ];
			}
		}
		return $out;
	}
	$q = wp_parse_args(
		$q,
		array(
			'status'     => 'publish',
			'limit'      => 8,
			'visibility' => 'catalog',
		)
	);
	if ( 'yes' === get_option( 'woocommerce_hide_out_of_stock_items' ) && ! isset( $q['stock_status'] ) ) {
		$q['stock_status'] = 'instock';
	}
	$q['return'] = 'objects';
	return (array) wc_get_products( $q );
}

/**
 * A grid of product cards.
 *
 * @param array|int[] $query_args_or_ids A list of ids, or wc_get_products() arguments.
 * @param array       $args {
 *     @type int    $columns  Columns on large screens (default the shop setting).
 *     @type bool   $carousel One scrolling row with arrows.
 *     @type string $class    Extra class.
 *     @type string $label    Accessible name of a carousel.
 *     Card args (size, show_quick_add, context, heading) are passed through.
 * }
 * @return string HTML ('' when no product).
 */
function yf_product_grid( $query_args_or_ids, $args = array() ) {
	$args     = wp_parse_args(
		(array) $args,
		array(
			'columns'  => yf_shop_columns(),
			'carousel' => false,
			'class'    => '',
			'label'    => '',
			'context'  => 'grid',
		)
	);
	$products = yf_shop_query_products( $query_args_or_ids );
	if ( ! $products ) {
		return '';
	}
	$card_args = array_diff_key( $args, array_flip( array( 'columns', 'carousel', 'class', 'label' ) ) );
	$items     = '';
	foreach ( $products as $p ) {
		$items .= '<li class="yf-grid__item">' . yf_product_card( $p, $card_args ) . '</li>';
	}
	$cols  = max( 2, min( 6, (int) $args['columns'] ) );
	$class = 'yf-grid' . ( $args['carousel'] ? ' yf-grid--carousel' : '' ) . ( $args['class'] ? ' ' . $args['class'] : '' );
	if ( ! $args['carousel'] ) {
		return '<ul class="' . esc_attr( $class ) . '" role="list" style="--yf-cols:' . (int) $cols . '">' . $items . '</ul>';
	}
	$label = '' !== $args['label'] ? $args['label'] : __( 'Products', 'yalla-flora' );
	$out   = '<div class="yf-carousel" data-yf-carousel>';
	$out  .= '<ul class="' . esc_attr( $class ) . '" style="--yf-cols:' . (int) $cols . '" aria-label="' . esc_attr( $label ) . '" tabindex="0">' . $items . '</ul>';
	$out  .= '<div class="yf-carousel__nav">';
	$out  .= '<button type="button" class="yf-icon-btn yf-carousel__btn" data-yf-dir="-1" aria-label="' . esc_attr__( 'Previous', 'yalla-flora' ) . '">' . yf_icon( 'arrow-left', 20, 'yf-flip' ) . '</button>';
	$out  .= '<button type="button" class="yf-icon-btn yf-carousel__btn" data-yf-dir="1" aria-label="' . esc_attr__( 'Next', 'yalla-flora' ) . '">' . yf_icon( 'arrow-right', 20, 'yf-flip' ) . '</button>';
	$out  .= '</div></div>';
	return $out;
}
