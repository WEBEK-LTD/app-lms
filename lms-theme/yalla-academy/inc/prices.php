<?php
/**
 * Prices in the Yalla Academy look: the store price, with an optional second
 * currency line under it ("≈ US$91"), on course and product cards, the product
 * page, the cart and checkout. The second currency is the Yalla one
 * (Customizer › Yalla theme › Shop and prices, or Yalla LMS › Settings ›
 * Theme & Store); the labels are under Customizer › Yalla Academy › Prices.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Text pieces used around prices.
 *
 * @return array{label:string,charged:string,show_second:bool}
 */
function yalla_ac_price_labels() {
	return array(
		'label'       => trim( (string) yalla_ac_opt( 'price_label' ) ),
		'charged'     => trim( (string) yalla_ac_opt( 'charged_note' ) ),
		'show_second' => (bool) yalla_ac_opt( 'show_second' ),
	);
}

/**
 * Should prices be rewritten on this request (front end, AJAX fragments, REST)?
 *
 * @return bool
 */
function yalla_ac_price_front() {
	return ! is_admin() || wp_doing_ajax();
}

/**
 * Price markup.
 *
 * Contexts: card (second currency line), line (cart rows and subtotal), enrol
 * (course box and product page, with the "charged" note), total (order total,
 * with the note).
 *
 * @param float $now  Price now (the lowest of a range).
 * @param array $args old (regular price when on sale), max (highest of a range), context.
 * @return string HTML (spans only).
 */
function yalla_ac_price_html( $now, $args = array() ) {
	$args = wp_parse_args(
		$args,
		array(
			'old'     => 0,
			'max'     => 0,
			'context' => 'card',
		)
	);
	$l    = yalla_ac_price_labels();
	$ctx  = sanitize_html_class( $args['context'] );
	$sale = (float) $args['old'] > (float) $now;
	$text = yalla_theme_money( $now );
	if ( (float) $args['max'] > (float) $now ) {
		$text .= ' – ' . yalla_theme_money( $args['max'] );
	}

	$out  = '<span class="yac-price yac-price--' . esc_attr( $ctx ) . ( $sale ? ' yac-price--sale' : '' ) . '">';
	$out .= '<span class="yac-price__row">';
	if ( $sale ) {
		$out .= '<del class="yac-price__old"><span class="screen-reader-text">' . esc_html__( 'Was', 'yalla' ) . ' </span>' . esc_html( yalla_theme_money( $args['old'] ) ) . '</del> ';
		$out .= '<ins class="yac-price__now"><span class="screen-reader-text">' . esc_html__( 'Now', 'yalla' ) . ' </span>' . esc_html( $text ) . '</ins>';
	} else {
		$out .= '<span class="yac-price__now">' . esc_html( $text ) . '</span>';
	}
	if ( $l['label'] ) {
		$out .= '<span class="yac-price__cur">' . esc_html( $l['label'] ) . '</span>';
	}
	$out .= '</span>';

	$line = $l['show_second'] ? yalla_theme_second_currency( $now ) : '';
	if ( $line && (float) $args['max'] > (float) $now ) {
		$hi = yalla_theme_second_currency( $args['max'] );
		if ( $hi ) {
			$line .= ' – ' . ltrim( $hi, '≈ ' );
		}
	}
	if ( in_array( $ctx, array( 'enrol', 'total' ), true ) && $l['charged'] ) {
		$line = trim( $line . ( $line ? ' · ' : '' ) . $l['charged'] );
	}
	if ( '' !== $line ) {
		$out .= '<span class="yac-price__usd">' . esc_html( $line ) . '</span>';
	}
	return $out . '</span>';
}

/**
 * A course's price block (Yalla LMS): "Free", or the price with the sale and second line.
 *
 * @param int    $course_id Course.
 * @param string $context   card | enrol.
 * @return string HTML.
 */
function yalla_ac_course_price_html( $course_id, $context = 'card' ) {
	$c = function_exists( 'yalla_theme_course' ) ? yalla_theme_course( $course_id ) : null;
	if ( ! $c ) {
		return '';
	}
	if ( $c['free'] ) {
		return '<span class="yac-price yac-price--' . esc_attr( $context ) . ' yac-price--free"><span class="yac-price__row"><span class="yac-price__now">' . esc_html__( 'Free', 'yalla' ) . '</span></span></span>';
	}
	return yalla_ac_price_html(
		$c['price'],
		array(
			'old'     => $c['regular'],
			'context' => $context,
		)
	);
}

if ( class_exists( 'WooCommerce' ) ) {

	/**
	 * Price block for a WooCommerce product or variation.
	 *
	 * @param WC_Product $product Product.
	 * @param string     $context card | enrol.
	 * @return string '' when the product has no price.
	 */
	function yalla_ac_wc_price_html( $product, $context ) {
		if ( ! $product || '' === $product->get_price() ) {
			return '';
		}
		if ( $product->is_type( 'variable' ) ) {
			$min = (float) $product->get_variation_price( 'min', true );
			$max = (float) $product->get_variation_price( 'max', true );
			return yalla_ac_price_html(
				$min,
				array(
					'max'     => $max,
					'context' => $context,
				)
			);
		}
		$now  = (float) wc_get_price_to_display( $product );
		$reg  = (float) wc_get_price_to_display( $product, array( 'price' => $product->get_regular_price() ) );
		$sale = $product->is_on_sale() && $reg > $now;
		return yalla_ac_price_html(
			$now,
			array(
				'old'     => $sale ? $reg : 0,
				'context' => $context,
			)
		);
	}

	/* Every WooCommerce price block (shop, product page, related, courses sold through WooCommerce). */
	add_filter(
		'woocommerce_get_price_html',
		function ( $html, $product ) {
			if ( ! yalla_ac_price_front() || '' === $html || false !== strpos( $html, 'yac-price' ) ) {
				return $html;
			}
			$main = is_singular( 'product' ) && (int) get_queried_object_id() === (int) $product->get_id() && ! wc_get_loop_prop( 'name' );
			$new  = yalla_ac_wc_price_html( $product, $main ? 'enrol' : 'card' );
			return $new ? $new : $html;
		},
		50,
		2
	);

	/* Selected variation on the product page. */
	add_filter(
		'woocommerce_available_variation',
		function ( $data, $product, $variation ) {
			if ( yalla_ac_price_front() && ! empty( $data['price_html'] ) ) {
				$new = yalla_ac_wc_price_html( $variation, 'enrol' );
				if ( $new ) {
					$data['price_html'] = '<span class="price">' . $new . '</span>';
				}
			}
			return $data;
		},
		50,
		3
	);

	/**
	 * Unit price a cart row is charged (as displayed: with or without tax).
	 *
	 * @param array $item Cart item.
	 * @return float
	 */
	function yalla_ac_cart_item_unit( $item ) {
		$product = $item['data'];
		return (float) ( WC()->cart->display_prices_including_tax() ? wc_get_price_including_tax( $product ) : wc_get_price_excluding_tax( $product ) );
	}

	/**
	 * Line subtotal (before coupons, as displayed).
	 *
	 * @param array $item Cart item.
	 * @return float
	 */
	function yalla_ac_cart_item_line( $item ) {
		$sum = (float) ( isset( $item['line_subtotal'] ) ? $item['line_subtotal'] : 0 );
		if ( WC()->cart->display_prices_including_tax() ) {
			$sum += (float) ( isset( $item['line_subtotal_tax'] ) ? $item['line_subtotal_tax'] : 0 );
		}
		return $sum;
	}

	add_filter(
		'woocommerce_cart_item_price',
		function ( $html, $item ) {
			if ( ! yalla_ac_price_front() || empty( $item['data'] ) || ! WC()->cart ) {
				return $html;
			}
			$v = yalla_ac_cart_item_unit( $item );
			return $v > 0 ? yalla_ac_price_html( $v, array( 'context' => 'line' ) ) : $html;
		},
		50,
		2
	);

	add_filter(
		'woocommerce_cart_item_subtotal',
		function ( $html, $item ) {
			if ( ! yalla_ac_price_front() || empty( $item['data'] ) || ! WC()->cart ) {
				return $html;
			}
			$v = yalla_ac_cart_item_line( $item );
			return $v > 0 ? yalla_ac_price_html( $v, array( 'context' => 'line' ) ) : $html;
		},
		50,
		2
	);

	/* Cart, checkout and mini cart subtotal. */
	add_filter(
		'woocommerce_cart_subtotal',
		function ( $html, $compound, $cart ) {
			if ( ! yalla_ac_price_front() || $compound || ! $cart ) {
				return $html;
			}
			$v = (float) $cart->get_subtotal() + ( $cart->display_prices_including_tax() ? (float) $cart->get_subtotal_tax() : 0 );
			return $v > 0 ? yalla_ac_price_html( $v, array( 'context' => 'line' ) ) : $html;
		},
		50,
		3
	);

	/* Order total, with the note. */
	add_filter(
		'woocommerce_cart_totals_order_total_html',
		function ( $html ) {
			if ( ! yalla_ac_price_front() || ! function_exists( 'WC' ) || ! WC()->cart ) {
				return $html;
			}
			$v = (float) WC()->cart->get_total( 'edit' );
			if ( $v <= 0 ) {
				return $html;
			}
			$tax = preg_match( '#<small class="includes_tax">.*?</small>#s', $html, $m ) ? ' ' . $m[0] : '';
			return yalla_ac_price_html( $v, array( 'context' => 'total' ) ) . $tax;
		},
		50
	);
}
