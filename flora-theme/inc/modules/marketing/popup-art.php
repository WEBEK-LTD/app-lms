<?php
/**
 * What stands in a popup that has no photo of its own: the shop's own
 * flowers, cut out of their photograph when the shop has the cut-out, or the
 * shop's app on a phone. Each template lights and moves them its own way
 * (assets/css/popups.css).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A popup layout that covers the page (it dims it, and keeps the keyboard
 * inside until it is closed).
 *
 * @param array $p Popup.
 * @return bool
 */
function yf_popup_is_modal( array $p ) {
	return ! in_array( $p['layout'], array( 'bar', 'corner' ), true );
}

/**
 * The cut-out of a photograph that may stand on a light page: one made from
 * a black ground is used only while its rim is clean.
 *
 * @param int $att Attachment.
 * @return array|null See yf_img_cutout().
 */
function yf_popup_cut( $att ) {
	$cut = $att && function_exists( 'yf_img_cutout' ) ? yf_img_cutout( (int) $att ) : null;
	if ( $cut && 'black' === $cut['kind'] && empty( $cut['own'] ) && $cut['rim'] > 0.12 ) {
		return null;
	}
	return $cut;
}

/**
 * How well a product stands for the shop in a popup without a photo, from
 * its categories, its name and its cut-out: 0 for what is not a bouquet to
 * show anyone (chocolates, vases, sympathy wreaths, balloons and the like).
 *
 * @param int $id Product.
 * @return int
 */
function yf_popup_flower_score( $id ) {
	$id    = (int) $id;
	$slugs = implode( ' ', (array) wp_get_post_terms( $id, 'product_cat', array( 'fields' => 'slugs' ) ) );
	$name  = get_the_title( $id );
	$score = 0;
	if ( preg_match( '/(rose|bouquet|peon|tulip|lil(y|ies)|orchid|fleur|flower)/i', $slugs . ' ' . $name )
		&& ! preg_match( '/(chocolat|sweet|candy|bonbon|teddy|nounours|balloon|ballon|wreath|couronne|sympath|funeral|condol|deuil|vase|hamper|gift set|parfum|perfume|number|cake)/i', $name )
		&& ! preg_match( '/(sympath|funeral|condol|deuil)/i', $slugs ) ) {
		$cut   = yf_popup_cut( (int) get_post_thumbnail_id( $id ) );
		$score = 1 + ( preg_match( '/bouquet/i', $slugs . ' ' . $name ) ? 3 : 0 ) + ( preg_match( '/rose|peon/i', $slugs . ' ' . $name ) ? 2 : 0 ) + ( preg_match( '/best/i', $slugs ) ? 1 : 0 );
		if ( $cut ) {
			$side   = min( $cut['w'], $cut['h'] );
			$score += 4 + ( $side >= 700 ? 5 : ( $side >= 420 ? 3 : 0 ) ) + ( $cut['h'] >= 0.85 * $cut['w'] ? 1 : 0 );
		}
	}
	/**
	 * How well a product may stand for the shop in a popup without a photo (0: never).
	 *
	 * @param int $score Score.
	 * @param int $id    Product id.
	 */
	return (int) apply_filters( 'yf_popup_flower_score', $score, $id );
}

/**
 * The shop's bouquets that stand best in a popup, the better sellers first
 * among equals.
 *
 * @param int $n How many.
 * @return int[] Product ids.
 */
function yf_popup_best_flowers( $n = 1 ) {
	if ( ! function_exists( 'wc_get_products' ) ) {
		return array();
	}
	$ids = get_transient( 'yf_popup_flowers' );
	if ( ! is_array( $ids ) ) {
		$scores = array();
		$all    = wc_get_products(
			array(
				'status'       => 'publish',
				'limit'        => 80,
				'orderby'      => 'popularity',
				'stock_status' => 'instock',
				'return'       => 'ids',
			)
		);
		foreach ( $all as $i => $id ) {
			$score = get_post_thumbnail_id( $id ) ? yf_popup_flower_score( $id ) : 0;
			if ( $score ) {
				$scores[ (int) $id ] = $score * 1000 - $i;
			}
		}
		arsort( $scores );
		$ids = array_slice( array_keys( $scores ), 0, 8 );
		set_transient( 'yf_popup_flowers', $ids, DAY_IN_SECONDS );
	}
	return array_slice( array_map( 'absint', $ids ), 0, max( 1, (int) $n ) );
}

/**
 * The choice is remade when a product changes.
 */
function yf_popup_flowers_forget() {
	delete_transient( 'yf_popup_flowers' );
}
add_action( 'woocommerce_update_product', 'yf_popup_flowers_forget' );
add_action( 'woocommerce_new_product', 'yf_popup_flowers_forget' );
add_action( 'yf_img_cutout_made', 'yf_popup_flowers_forget' );
add_action( 'trashed_post', 'yf_popup_flowers_forget' );

/**
 * The product whose flowers stand in a popup: the visitor's own basket for a
 * basket reminder, the shop's choice, else the best-selling flowers.
 *
 * @param array $p Popup (normalised).
 * @return int Product id, or 0.
 */
function yf_popup_flower( array $p ) {
	if ( 'exit_cart' === $p['type'] ) {
		$cart = yf_marketing_cart();
		foreach ( $cart ? $cart->get_cart() : array() as $item ) {
			$id = (int) ( $item['product_id'] ?? 0 );
			if ( $id && get_post_thumbnail_id( $id ) ) {
				return $id;
			}
		}
	}
	$id = (int) ( $p['flower'][0] ?? 0 );
	if ( $id && 'publish' === get_post_status( $id ) && get_post_thumbnail_id( $id ) ) {
		return $id;
	}
	$best = yf_popup_best_flowers( 1 );
	return (int) ( $best[0] ?? 0 );
}

/**
 * A product's flowers for a popup: the cut-out, else the photograph in a frame.
 *
 * @param int    $id   Product.
 * @param string $size lg (stage) | sm (bar, corner, phone screen).
 * @return string HTML, or ''.
 */
function yf_popup_flower_img( $id, $size = 'lg' ) {
	$att = $id ? (int) get_post_thumbnail_id( (int) $id ) : 0;
	if ( ! $att ) {
		return '';
	}
	$cut = yf_popup_cut( $att );
	if ( $cut ) {
		return '<img class="yf-mk-pop__flower" src="' . esc_url( 'sm' === $size ? $cut['url_sm'] : $cut['url'] ) . '" width="' . (int) $cut['w'] . '" height="' . (int) $cut['h'] . '" alt="" loading="lazy" decoding="async">';
	}
	$img = wp_get_attachment_image(
		$att,
		'sm' === $size ? 'medium' : 'large',
		false,
		array(
			'alt'      => '',
			'loading'  => 'lazy',
			'decoding' => 'async',
		)
	);
	return $img ? '<span class="yf-mk-pop__flower is-photo">' . $img . '</span>' : '';
}

/**
 * Small shapes the templates animate: n empty elements in a wrapper.
 *
 * @param string $class Wrapper class.
 * @param int    $n     How many.
 * @return string HTML.
 */
function yf_popup_bits( $class, $n ) {
	return '<span class="' . esc_attr( $class ) . '">' . str_repeat( '<i></i>', max( 0, (int) $n ) ) . '</span>';
}

/**
 * The stage of a popup without a photo.
 *
 * @param array $p Popup (normalised).
 * @return string HTML (decorative, hidden from screen readers), or ''.
 */
function yf_popup_art( array $p ) {
	if ( 'none' === $p['art'] || 'sale' === $p['type'] ) {
		return '';
	}
	if ( 'app' === $p['type'] ) {
		return yf_popup_phone( $p );
	}
	$small = in_array( $p['layout'], array( 'bar', 'corner' ), true );
	$img   = yf_popup_flower_img( yf_popup_flower( $p ), $small ? 'sm' : 'lg' );
	if ( '' === $img ) {
		return '';
	}
	$word = '';
	if ( 'editorial' === $p['layout'] ) {
		$w = trim( yf_pick( $p['eyebrow'] ) );
		if ( '' !== $w && mb_strlen( $w ) <= 14 ) {
			$word = '<span class="yf-mk-pop__word" style="--len:' . (int) mb_strlen( $w ) . '">' . esc_html( $w ) . '</span>';
		}
	}
	return '<div class="yf-mk-pop__art" aria-hidden="true">'
		. yf_popup_bits( 'yf-mk-pop__halo', $small ? 0 : 9 )
		. $word
		. $img
		. yf_popup_bits( 'yf-mk-pop__petals', $small ? 3 : 8 )
		. '</div>';
}

/**
 * The shop's app on a phone: its name and its own bouquets on the screen.
 *
 * @param array $p Popup (normalised).
 * @return string HTML (decorative).
 */
function yf_popup_phone( array $p ) {
	$ids   = yf_popup_best_flowers( 3 );
	$first = (int) ( $p['flower'][0] ?? 0 );
	if ( $first ) {
		$ids = array_slice( array_values( array_unique( array_merge( array( $first ), $ids ) ) ), 0, 3 );
	}
	$name = function_exists( 'yf_app_name' ) ? yf_app_name() : (string) get_bloginfo( 'name' );
	$rows = '';
	foreach ( array_slice( $ids, 1 ) as $id ) {
		$prod = wc_get_product( $id );
		if ( $prod ) {
			$rows .= '<span class="yf-mk-pop__screen-row">' . yf_popup_flower_img( $id, 'sm' ) . '<span><b>' . esc_html( $prod->get_name() ) . '</b><small>' . wp_kses_post( $prod->get_price_html() ) . '</small></span></span>';
		}
	}
	return '<div class="yf-mk-pop__art yf-mk-pop__art--app" aria-hidden="true">'
		. yf_popup_bits( 'yf-mk-pop__halo', 9 )
		. '<span class="yf-mk-pop__phone"><span class="yf-mk-pop__screen">'
		. '<span class="yf-mk-pop__screen-top"><b>' . esc_html( $name ) . '</b></span>'
		. ( $ids ? '<span class="yf-mk-pop__screen-hero">' . yf_popup_flower_img( $ids[0], 'lg' ) . '</span>' : '' )
		. $rows
		. '</span></span>'
		. yf_popup_bits( 'yf-mk-pop__petals', 8 )
		. '</div>';
}
