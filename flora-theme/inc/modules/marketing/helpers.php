<?php
/**
 * Marketing: storage, schedules, targeting, money and cart helpers shared by
 * flash sales, gifts, offers and popups.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The marketing collections: type => yf_data() name.
 *
 * @return array<string,string>
 */
function yf_marketing_stores() {
	return array(
		'flash'  => 'flash_sales',
		'gifts'  => 'gifts',
		'offers' => 'offers',
		'popups' => 'popups',
	);
}

/**
 * Every item of a collection, id => item, in the admin's order.
 *
 * @param string $type  flash | gifts | offers | popups.
 * @param bool   $flush Forget the per-request copy.
 * @return array<string,array>
 */
function yf_marketing_items( $type, $flush = false ) {
	static $cache = array();
	$stores = yf_marketing_stores();
	if ( ! isset( $stores[ $type ] ) ) {
		return array();
	}
	if ( $flush ) {
		unset( $cache[ $type ] );
	}
	if ( ! isset( $cache[ $type ] ) ) {
		$raw   = yf_data( $stores[ $type ], array() );
		$items = array();
		foreach ( is_array( $raw ) ? $raw : array() as $id => $item ) {
			if ( is_array( $item ) ) {
				$item['id']           = (string) $id;
				$items[ (string) $id ] = $item;
			}
		}
		$cache[ $type ] = $items;
	}
	return $cache[ $type ];
}

/**
 * Forgets the per-request cache of a collection (after a save).
 *
 * @param string $type Collection.
 */
function yf_marketing_items_flush( $type ) {
	yf_marketing_items( $type, true );
	delete_transient( 'yf_mk_state_' . $type );
	if ( 'flash' === $type ) {
		delete_transient( 'wc_products_onsale' );
	}
	/**
	 * After a marketing collection changed.
	 *
	 * @param string $type Collection.
	 */
	do_action( 'yf_marketing_saved', $type );
}

/**
 * One item.
 *
 * @param string $type Collection.
 * @param string $id   Id.
 * @return array|null
 */
function yf_marketing_item( $type, $id ) {
	$items = yf_marketing_items( $type );
	return isset( $items[ (string) $id ] ) ? $items[ (string) $id ] : null;
}

/**
 * Saves a whole collection.
 *
 * @param string $type  Collection.
 * @param array  $items id => item.
 */
function yf_marketing_save_items( $type, array $items ) {
	$stores = yf_marketing_stores();
	if ( ! isset( $stores[ $type ] ) ) {
		return;
	}
	yf_set_data( $stores[ $type ], $items );
	yf_marketing_items_flush( $type );
}

/**
 * A new short id.
 *
 * @param string $prefix Letter for the collection.
 * @return string
 */
function yf_marketing_new_id( $prefix ) {
	return sanitize_key( $prefix ) . '_' . strtolower( wp_generate_password( 8, false, false ) );
}

/**
 * A local "Y-m-d\TH:i" time (site time zone) as a Unix time.
 *
 * @param string $value Stored value.
 * @return int 0 when empty or invalid.
 */
function yf_marketing_ts( $value ) {
	$value = (string) $value;
	if ( '' === $value ) {
		return 0;
	}
	$at = DateTimeImmutable::createFromFormat( 'Y-m-d\TH:i', $value, wp_timezone() );
	return $at ? $at->getTimestamp() : 0;
}

/**
 * A Unix time as ISO 8601 (for data-end attributes).
 *
 * @param int $ts Unix time.
 * @return string
 */
function yf_marketing_iso( $ts ) {
	return $ts ? gmdate( 'c', (int) $ts ) : '';
}

/**
 * A Unix time in the site's date and time format.
 *
 * @param int  $ts       Unix time.
 * @param bool $with_time Add the time.
 * @return string
 */
function yf_marketing_date( $ts, $with_time = true ) {
	if ( ! $ts ) {
		return '';
	}
	$fmt = get_option( 'date_format', 'j F Y' ) . ( $with_time ? ' ' . get_option( 'time_format', 'H:i' ) : '' );
	return wp_date( $fmt, (int) $ts );
}

/**
 * Where an item is in its life: off, scheduled, live or ended.
 *
 * @param array    $item Item with enabled, start, end.
 * @param int|null $now  Unix time.
 * @return string
 */
function yf_marketing_status( array $item, $now = null ) {
	if ( empty( $item['enabled'] ) ) {
		return 'off';
	}
	$now   = null === $now ? time() : (int) $now;
	$start = yf_marketing_ts( $item['start'] ?? '' );
	$end   = yf_marketing_ts( $item['end'] ?? '' );
	if ( $end && $end <= $now ) {
		return 'ended';
	}
	if ( $start && $start > $now ) {
		return 'scheduled';
	}
	/**
	 * An item's status (flash sales mark sold-out campaigns as ended).
	 *
	 * @param string $status Status.
	 * @param array  $item   Item.
	 */
	return (string) apply_filters( 'yf_marketing_status', 'live', $item );
}

/**
 * Is an item running now?
 *
 * @param array $item Item.
 * @return bool
 */
function yf_marketing_live( array $item ) {
	return 'live' === yf_marketing_status( $item );
}

/**
 * The live items of a collection, optionally of some kinds.
 *
 * @param string          $type  Collection.
 * @param string|string[] $kinds Kinds to keep (empty: all).
 * @return array<string,array>
 */
function yf_marketing_live_items( $type, $kinds = array() ) {
	$kinds = (array) $kinds;
	$out   = array();
	foreach ( yf_marketing_items( $type ) as $id => $item ) {
		if ( $kinds && ! in_array( (string) ( $item['kind'] ?? '' ), $kinds, true ) ) {
			continue;
		}
		if ( yf_marketing_live( $item ) ) {
			$out[ $id ] = $item;
		}
	}
	return $out;
}

/**
 * Status labels for the admin and the cards.
 *
 * @return array<string,string>
 */
function yf_marketing_status_labels() {
	return array(
		'live'      => __( 'Live', 'yalla-flora' ),
		'scheduled' => __( 'Scheduled', 'yalla-flora' ),
		'ended'     => __( 'Ended', 'yalla-flora' ),
		'off'       => _x( 'Off', 'a popup, an offer', 'yalla-flora' ),
	);
}

/**
 * Text in the visitor's language from a per-language map, with a fallback.
 *
 * @param mixed  $map      Map or string.
 * @param string $fallback When empty.
 * @return string
 */
function yf_marketing_t( $map, $fallback = '' ) {
	$text = yf_pick( is_array( $map ) || is_string( $map ) ? $map : '' );
	return '' !== trim( $text ) ? $text : (string) $fallback;
}

/* ------------------------------------------------------------------ money */

/**
 * Rate from the base currency to the currency the cart is in. 1 when the
 * currency module is absent or customers pay in the base currency (then the
 * cart stays in base and only the display is converted).
 *
 * @return float
 */
function yf_marketing_rate() {
	if ( function_exists( 'yf_currency_converting' ) && ! yf_currency_converting() ) {
		return 1.0;
	}
	$code = function_exists( 'yf_currency' ) ? (string) yf_currency() : '';
	if ( '' === $code || ! function_exists( 'yf_currencies' ) ) {
		return 1.0;
	}
	$all = (array) yf_currencies();
	return ( isset( $all[ $code ]['rate'] ) && (float) $all[ $code ]['rate'] > 0 ) ? (float) $all[ $code ]['rate'] : 1.0;
}

/**
 * A base-currency amount in the cart's currency (for comparing with cart amounts).
 *
 * @param float $amount Base amount.
 * @return float
 */
function yf_marketing_from_base( $amount ) {
	return (float) $amount * yf_marketing_rate();
}

/**
 * A cart amount back in the base currency.
 *
 * @param float $amount Amount in the cart's currency.
 * @return float
 */
function yf_marketing_to_base( $amount ) {
	if ( 1.0 === yf_marketing_rate() ) {
		return (float) $amount;
	}
	if ( function_exists( 'yf_currency_to_base' ) ) {
		return (float) yf_currency_to_base( $amount );
	}
	return (float) $amount / yf_marketing_rate();
}

/**
 * A base-currency amount as price HTML in the visitor's currency.
 *
 * @param float $amount Base amount.
 * @return string Safe HTML.
 */
function yf_marketing_money( $amount ) {
	if ( function_exists( 'yf_money' ) ) {
		return (string) yf_money( (float) $amount );
	}
	return function_exists( 'wc_price' ) ? (string) wc_price( (float) $amount ) : esc_html( number_format_i18n( (float) $amount, 2 ) );
}

/**
 * An amount already in the visitor's currency (read from the cart) as price HTML.
 *
 * @param float $amount Amount.
 * @return string Safe HTML.
 */
function yf_marketing_cart_money( $amount ) {
	return function_exists( 'wc_price' ) ? (string) wc_price( (float) $amount ) : esc_html( number_format_i18n( (float) $amount, 2 ) );
}

/**
 * Price HTML without markup, for plain-text places (labels, aria).
 *
 * @param string $html Price HTML.
 * @return string
 */
function yf_marketing_plain( $html ) {
	return trim( html_entity_decode( wp_strip_all_tags( (string) $html ), ENT_QUOTES, 'UTF-8' ) );
}

/**
 * Rounds to the shop's price decimals.
 *
 * @param float $amount Amount.
 * @return float
 */
function yf_marketing_round( $amount ) {
	return round( (float) $amount, function_exists( 'wc_get_price_decimals' ) ? wc_get_price_decimals() : 2 );
}

/* -------------------------------------------------------------- targeting */

/**
 * The product id that targeting looks at (a variation's parent).
 *
 * @param WC_Product|int $product Product.
 * @return int
 */
function yf_marketing_pid( $product ) {
	if ( $product instanceof WC_Product ) {
		return $product->get_parent_id() ? (int) $product->get_parent_id() : (int) $product->get_id();
	}
	return (int) $product;
}

/**
 * Category ids with all their children (cached per request).
 *
 * @param int[] $ids Term ids.
 * @return int[]
 */
function yf_marketing_cat_tree( array $ids ) {
	static $cache = array();
	$ids = array_values( array_unique( array_filter( array_map( 'absint', $ids ) ) ) );
	$key = implode( ',', $ids );
	if ( isset( $cache[ $key ] ) ) {
		return $cache[ $key ];
	}
	$all = $ids;
	foreach ( $ids as $id ) {
		$kids = get_term_children( $id, 'product_cat' );
		if ( is_array( $kids ) ) {
			$all = array_merge( $all, array_map( 'intval', $kids ) );
		}
	}
	$cache[ $key ] = array_values( array_unique( $all ) );
	return $cache[ $key ];
}

/**
 * The category ids of a product (cached per request).
 *
 * @param int $pid Product id.
 * @return int[]
 */
function yf_marketing_product_cats( $pid ) {
	static $cache = array();
	$pid = (int) $pid;
	if ( ! isset( $cache[ $pid ] ) ) {
		$terms         = function_exists( 'wc_get_product_term_ids' ) ? wc_get_product_term_ids( $pid, 'product_cat' ) : wp_get_post_terms( $pid, 'product_cat', array( 'fields' => 'ids' ) );
		$cache[ $pid ] = is_array( $terms ) ? array_map( 'intval', $terms ) : array();
	}
	return $cache[ $pid ];
}

/**
 * Does an item's targeting (target all | products | categories) include a product?
 *
 * @param array          $item    Item with target, products, cats.
 * @param WC_Product|int $product Product.
 * @param string         $prefix  Key prefix for a second targeting on the same item (e.g. "get_").
 * @return bool
 */
function yf_marketing_targets( array $item, $product, $prefix = '' ) {
	$pid    = yf_marketing_pid( $product );
	$target = (string) ( $item[ $prefix . 'target' ] ?? 'all' );
	if ( ! $pid ) {
		return false;
	}
	if ( yf_marketing_is_gift_only( $pid ) ) {
		return false;
	}
	switch ( $target ) {
		case 'products':
			$ids = array_map( 'intval', (array) ( $item[ $prefix . 'products' ] ?? array() ) );
			$vid = $product instanceof WC_Product ? (int) $product->get_id() : 0;
			return in_array( $pid, $ids, true ) || ( $vid && in_array( $vid, $ids, true ) );
		case 'categories':
			$cats = yf_marketing_cat_tree( (array) ( $item[ $prefix . 'cats' ] ?? array() ) );
			return (bool) array_intersect( yf_marketing_product_cats( $pid ), $cats );
		default:
			return true;
	}
}

/**
 * Is a product "gift only" (hidden from the shop, given as a gift or add-on)?
 *
 * @param int $pid Product id.
 * @return bool
 */
function yf_marketing_is_gift_only( $pid ) {
	static $cache = array();
	$pid = (int) $pid;
	if ( ! isset( $cache[ $pid ] ) ) {
		$cache[ $pid ] = $pid > 0 && 'yes' === get_post_meta( $pid, '_yf_gift_only', true );
	}
	return $cache[ $pid ];
}

/**
 * The product of the current single product page.
 *
 * @param WC_Product|null $product Given product.
 * @return WC_Product|null
 */
function yf_marketing_current_product( $product = null ) {
	if ( $product instanceof WC_Product ) {
		return $product;
	}
	if ( isset( $GLOBALS['product'] ) && $GLOBALS['product'] instanceof WC_Product ) {
		return $GLOBALS['product'];
	}
	$id = get_the_ID();
	if ( $id && 'product' === get_post_type( $id ) && function_exists( 'wc_get_product' ) ) {
		$p = wc_get_product( $id );
		return $p ? $p : null;
	}
	return null;
}

/* -------------------------------------------------------------------- cart */

/**
 * The cart, when there is one.
 *
 * @return WC_Cart|null
 */
function yf_marketing_cart() {
	return ( function_exists( 'WC' ) && WC()->cart instanceof WC_Cart ) ? WC()->cart : null;
}

/**
 * The cart's paid lines (no free gifts), each: key, product, pid, vid, qty, unit, total.
 * Unit prices are in the visitor's currency, as the shopper sees them.
 *
 * @param WC_Cart|null $cart Cart.
 * @return array<int,array>
 */
function yf_marketing_cart_lines( $cart = null ) {
	$cart = $cart ? $cart : yf_marketing_cart();
	$out  = array();
	if ( ! $cart ) {
		return $out;
	}
	foreach ( $cart->get_cart() as $key => $item ) {
		if ( ! empty( $item['yf_gift'] ) || empty( $item['data'] ) || ! $item['data'] instanceof WC_Product ) {
			continue;
		}
		$product = $item['data'];
		$qty     = max( 0, (int) $item['quantity'] );
		if ( ! $qty ) {
			continue;
		}
		$unit  = (float) wc_get_price_to_display(
			$product,
			array(
				'qty'             => 1,
				'price'           => $product->get_price(),
				'display_context' => 'cart',
			)
		);
		$out[] = array(
			'key'     => (string) $key,
			'product' => $product,
			'pid'     => (int) $item['product_id'],
			'vid'     => (int) $item['variation_id'],
			'qty'     => $qty,
			'unit'    => $unit,
			'total'   => $unit * $qty,
			'addon'   => ! empty( $item['yf_addon_of'] ),
		);
	}
	return $out;
}

/**
 * Subtotal and units of the cart lines an item's targeting covers.
 *
 * @param array      $item  Item (target, products, cats); null for every line.
 * @param array|null $lines Lines from yf_marketing_cart_lines().
 * @return array{total:float,qty:int}
 */
function yf_marketing_cart_scope( $item = null, $lines = null ) {
	$lines = null === $lines ? yf_marketing_cart_lines() : $lines;
	$total = 0.0;
	$qty   = 0;
	foreach ( $lines as $l ) {
		if ( null !== $item && ! yf_marketing_targets( $item, $l['product'] ) ) {
			continue;
		}
		$total += $l['total'];
		$qty   += $l['qty'];
	}
	return array(
		'total' => $total,
		'qty'   => $qty,
	);
}

/**
 * Internal "we are adding this to the cart" flag (gifts, add-ons, bundles).
 *
 * @param string|null $set  Set a reason; '' clears; null reads.
 * @return string
 */
function yf_marketing_adding( $set = null ) {
	static $flag = '';
	if ( null !== $set ) {
		$flag = (string) $set;
	}
	return $flag;
}

/**
 * Adds a notice when WooCommerce can show it.
 *
 * @param string $text Text.
 * @param string $kind success | error | notice.
 */
function yf_marketing_notice( $text, $kind = 'success' ) {
	if ( function_exists( 'wc_add_notice' ) && function_exists( 'WC' ) && WC()->session ) {
		wc_add_notice( $text, $kind );
	}
}

/**
 * A wax seal: circular text around a short centre (e.g. "−20%").
 *
 * @param string $ring   Text around the circle.
 * @param string $centre Text in the middle.
 * @param string $tone   rose | pollen | wine.
 * @return string Safe HTML.
 */
function yf_marketing_seal( $ring, $centre, $tone = 'rose' ) {
	static $n = 0;
	++$n;
	$id   = 'yf-seal-path-' . $n;
	$ring = trim( (string) $ring );
	$ring = $ring . ' · ' . $ring . ' · ';
	return '<span class="yf-seal yf-mk-seal yf-mk-seal--' . esc_attr( sanitize_key( $tone ) ) . '" aria-hidden="true">'
		. '<svg viewBox="0 0 100 100" focusable="false"><defs><path id="' . esc_attr( $id ) . '" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"/></defs>'
		. '<text><textPath href="#' . esc_attr( $id ) . '" textLength="228">' . esc_html( $ring ) . '</textPath></text></svg>'
		. '<b>' . esc_html( $centre ) . '</b></span>';
}

/**
 * A discount as short text: "−20%" or "−50 MAD".
 *
 * @param string $type   percent | fixed | price.
 * @param float  $amount Value (base currency for fixed/price).
 * @return string Plain text.
 */
function yf_marketing_discount_text( $type, $amount ) {
	if ( 'percent' === $type ) {
		/* translators: %s: percentage, e.g. 20 */
		return sprintf( __( '−%s%%', 'yalla-flora' ), yf_num( (float) $amount, floor( (float) $amount ) == (float) $amount ? 0 : 1 ) ); // phpcs:ignore Universal.Operators.StrictComparisons.LooseEqual -- comparing a float with its floor.
	}
	if ( 'price' === $type ) {
		return yf_marketing_plain( yf_marketing_money( (float) $amount ) );
	}
	return '−' . yf_marketing_plain( yf_marketing_money( (float) $amount ) );
}

/**
 * A discount text without its leading minus sign ("−20%" → "20%").
 *
 * @param string $text Text.
 * @return string
 */
function yf_marketing_unsign( $text ) {
	$text = (string) $text;
	return 0 === strpos( $text, '−' ) ? substr( $text, strlen( '−' ) ) : ltrim( $text, '-' );
}
