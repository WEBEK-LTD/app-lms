<?php
/**
 * Free gifts and paid add-ons.
 *
 * Free gift rules (yf_data 'gifts', kind "gift"): a gift product is added to
 * the cart at 0 (or chosen by the shopper from a short list) when the cart
 * holds enough of the targeted products; it leaves by itself when the
 * conditions stop holding, and its quantity stays at one.
 *
 * Paid add-on sets (kind "addon"): chocolates, balloons, a vase, a teddy
 * offered on the product page as small cards; each one picked becomes its
 * own cart line linked to the bouquet it was bought with (order line meta
 * `_yallapp_addon_of`, the Yallapp plugin's marker, plus `_yf_addon_of`).
 *
 * Products ticked "Gift only" are hidden from the shop and can only reach
 * the cart as a gift or an add-on.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A gift or add-on rule with every key.
 *
 * @param array $r Stored rule.
 * @return array
 */
function yf_gift_normalize( array $r ) {
	$r = wp_parse_args(
		$r,
		array(
			'id'           => '',
			'kind'         => 'gift',
			'enabled'      => false,
			'name'         => array(),
			'gifts'        => array(),
			'mode'         => 'auto',
			'target'       => 'all',
			'products'     => array(),
			'cats'         => array(),
			'min_subtotal' => 0,
			'min_qty'      => 0,
			'start'        => '',
			'end'          => '',
			'limit'        => 1,
			'notice'       => array(),
			'progress'     => array(),
			'addons'       => array(),
			'note'         => array(),
		)
	);
	$r['kind']         = 'addon' === $r['kind'] ? 'addon' : 'gift';
	$r['gifts']        = array_values( array_filter( array_map( 'absint', (array) $r['gifts'] ) ) );
	$r['addons']       = array_values( array_filter( array_map( 'absint', (array) $r['addons'] ) ) );
	$r['min_subtotal'] = max( 0, (float) $r['min_subtotal'] );
	$r['min_qty']      = max( 0, (int) $r['min_qty'] );
	$r['limit']        = max( 0, (int) $r['limit'] );
	$r['mode']         = 'choose' === $r['mode'] ? 'choose' : 'auto';
	return $r;
}

/**
 * Live rules of a kind, normalised.
 *
 * @param string $kind gift | addon.
 * @return array<string,array>
 */
function yf_gift_rules( $kind = 'gift' ) {
	$out = array();
	foreach ( yf_marketing_live_items( 'gifts', $kind ) as $id => $r ) {
		$out[ $id ] = yf_gift_normalize( $r );
	}
	return $out;
}

/**
 * A rule's gift products that can be given now (simple products or variations, in stock).
 *
 * @param array $rule Rule.
 * @return WC_Product[]
 */
function yf_gift_products( array $rule ) {
	$out = array();
	foreach ( $rule['gifts'] as $id ) {
		$p = wc_get_product( $id );
		if ( $p && ! $p->is_type( array( 'variable', 'grouped', 'external' ) ) && $p->is_in_stock() && 'trash' !== get_post_status( $id ) ) {
			$out[] = $p;
		}
	}
	return $out;
}

/**
 * The names of a rule's gifts, "a candle and a card".
 *
 * @param array $rule Rule.
 * @return string
 */
function yf_gift_names( array $rule ) {
	$names = array();
	foreach ( yf_gift_products( $rule ) as $p ) {
		$names[] = $p->get_name();
	}
	if ( 'choose' === $rule['mode'] && count( $names ) > 1 ) {
		return __( 'gift of your choice', 'yalla-flora' );
	}
	return wp_sprintf( '%l', $names );
}

/**
 * Where the cart stands with a rule.
 *
 * @param array      $rule  Rule.
 * @param array|null $lines Cart lines.
 * @return array{met:bool,total:float,qty:int,need_amount:float,need_qty:int,pct:float,relevant:bool}
 */
function yf_gift_rule_state( array $rule, $lines = null ) {
	$scope     = yf_marketing_cart_scope( $rule, $lines );
	$min       = yf_marketing_from_base( $rule['min_subtotal'] );
	$need_amt  = max( 0, $min - $scope['total'] );
	$need_qty  = max( 0, (int) $rule['min_qty'] - $scope['qty'] );
	$met       = $scope['qty'] > 0 && $need_amt <= 0.004 && 0 === $need_qty;
	$pct_amt   = $min > 0 ? min( 1, $scope['total'] / $min ) : 1;
	$pct_qty   = $rule['min_qty'] > 0 ? min( 1, $scope['qty'] / $rule['min_qty'] ) : 1;
	$relevant  = 'all' === $rule['target'] || $scope['qty'] > 0;
	return array(
		'met'         => $met,
		'total'       => $scope['total'],
		'qty'         => $scope['qty'],
		'need_amount' => $need_amt,
		'need_qty'    => $need_qty,
		'pct'         => min( $pct_amt, $pct_qty ),
		'relevant'    => $relevant,
	);
}

/**
 * Gifts declined by the shopper this session ("rule:product").
 *
 * @return string[]
 */
function yf_gift_declined() {
	return ( function_exists( 'WC' ) && WC()->session ) ? (array) WC()->session->get( 'yf_gifts_declined', array() ) : array();
}

/**
 * Remembers or forgets a declined gift.
 *
 * @param string $token "rule:product".
 * @param bool   $on    Declined.
 */
function yf_gift_set_declined( $token, $on ) {
	if ( ! function_exists( 'WC' ) || ! WC()->session ) {
		return;
	}
	$list = yf_gift_declined();
	$list = $on ? array_values( array_unique( array_merge( $list, array( $token ) ) ) ) : array_values( array_diff( $list, array( $token ) ) );
	WC()->session->set( 'yf_gifts_declined', $list );
}

/**
 * Gift lines in the cart: rule id => product id => cart key.
 *
 * @param WC_Cart $cart Cart.
 * @return array<string,array<int,string>>
 */
function yf_gift_lines( $cart ) {
	$have = array();
	foreach ( $cart->get_cart() as $key => $item ) {
		if ( ! empty( $item['yf_gift'] ) ) {
			$gid                                       = (int) ( $item['variation_id'] ? $item['variation_id'] : $item['product_id'] );
			$have[ (string) $item['yf_gift'] ][ $gid ] = (string) $key;
		}
	}
	return $have;
}

/**
 * Adds a gift line.
 *
 * @param WC_Cart    $cart Cart.
 * @param string     $rid  Rule id.
 * @param WC_Product $p    Gift product.
 * @return bool
 */
function yf_gift_add( $cart, $rid, WC_Product $p ) {
	$parent = (int) $p->get_parent_id();
	yf_marketing_adding( 'gift' );
	$key = $cart->add_to_cart( $parent ? $parent : $p->get_id(), 1, $parent ? $p->get_id() : 0, $parent ? $p->get_variation_attributes() : array(), array( 'yf_gift' => (string) $rid ) );
	yf_marketing_adding( '' );
	return (bool) $key;
}

/**
 * Keeps the gift lines in step with the rules (and drops orphaned add-ons and
 * "gift only" products that arrived another way).
 *
 * @param WC_Cart $cart Cart.
 */
function yf_gifts_sync( $cart ) {
	static $running = false;
	if ( $running || ! $cart instanceof WC_Cart || ( is_admin() && ! wp_doing_ajax() ) ) {
		return;
	}
	$running  = true;
	$rules    = yf_gift_rules( 'gift' );
	$lines    = yf_marketing_cart_lines( $cart );
	$declined = yf_gift_declined();
	$states   = array();
	foreach ( $rules as $rid => $rule ) {
		$states[ $rid ] = yf_gift_rule_state( $rule, $lines );
	}
	$have = array();
	yf_marketing_adding( 'sync' );
	foreach ( $cart->get_cart() as $key => $item ) {
		$pid = (int) $item['product_id'];
		if ( ! empty( $item['yf_addon_of'] ) && ! isset( $cart->cart_contents[ $item['yf_addon_of'] ] ) ) {
			$cart->remove_cart_item( $key ); // Its bouquet left the cart.
			continue;
		}
		if ( empty( $item['yf_gift'] ) ) {
			if ( empty( $item['yf_addon_of'] ) && yf_marketing_is_gift_only( $pid ) ) {
				$cart->remove_cart_item( $key );
			}
			continue;
		}
		$rid   = (string) $item['yf_gift'];
		$gid   = (int) ( $item['variation_id'] ? $item['variation_id'] : $pid );
		$rule  = $rules[ $rid ] ?? null;
		$limit = $rule && $rule['limit'] > 0 ? $rule['limit'] : PHP_INT_MAX;
		$ok    = $rule && $states[ $rid ]['met'] && ( in_array( $gid, $rule['gifts'], true ) || in_array( $pid, $rule['gifts'], true ) ) && count( $have[ $rid ] ?? array() ) < $limit && ! isset( $have[ $rid ][ $gid ] );
		if ( ! $ok ) {
			$cart->remove_cart_item( $key );
			continue;
		}
		if ( 1 !== (int) $item['quantity'] ) {
			$cart->set_quantity( $key, 1, false );
		}
		$have[ $rid ][ $gid ] = $key;
	}
	yf_marketing_adding( '' );
	foreach ( $rules as $rid => $rule ) {
		if ( 'auto' !== $rule['mode'] || ! $states[ $rid ]['met'] ) {
			continue;
		}
		$limit = $rule['limit'] > 0 ? $rule['limit'] : PHP_INT_MAX;
		foreach ( yf_gift_products( $rule ) as $p ) {
			if ( count( $have[ $rid ] ?? array() ) >= $limit ) {
				break;
			}
			$gid = (int) $p->get_id();
			if ( isset( $have[ $rid ][ $gid ] ) || in_array( $rid . ':' . $gid, $declined, true ) ) {
				continue;
			}
			if ( yf_gift_add( $cart, $rid, $p ) ) {
				$have[ $rid ][ $gid ] = 'added';
			}
		}
	}
	$running = false;
}
add_action( 'woocommerce_before_calculate_totals', 'yf_gifts_sync', 1 );

/**
 * Gift lines cost nothing.
 *
 * @param WC_Cart $cart Cart.
 */
function yf_gifts_zero_price( $cart ) {
	if ( ! $cart instanceof WC_Cart ) {
		return;
	}
	foreach ( $cart->get_cart() as $item ) {
		if ( ! empty( $item['yf_gift'] ) && ! empty( $item['data'] ) && $item['data'] instanceof WC_Product ) {
			$item['data']->set_price( 0 );
		}
	}
}
add_action( 'woocommerce_before_calculate_totals', 'yf_gifts_zero_price', 999 );

/**
 * Remembers a gift the shopper removed (so it is not added back), and takes
 * a bouquet's add-ons out with it.
 *
 * @param string  $key  Cart key.
 * @param WC_Cart $cart Cart.
 */
function yf_gifts_on_remove( $key, $cart ) {
	$item = $cart->cart_contents[ $key ] ?? null;
	if ( ! $item ) {
		return;
	}
	if ( ! empty( $item['yf_gift'] ) && '' === yf_marketing_adding() ) {
		$gid = (int) ( $item['variation_id'] ? $item['variation_id'] : $item['product_id'] );
		yf_gift_set_declined( $item['yf_gift'] . ':' . $gid, true );
	}
	if ( empty( $item['yf_addon_of'] ) && empty( $item['yf_gift'] ) ) {
		foreach ( $cart->cart_contents as $k => $other ) {
			if ( $k !== $key && ! empty( $other['yf_addon_of'] ) && $other['yf_addon_of'] === $key ) {
				unset( $cart->cart_contents[ $k ] ); // Removed with the bouquet it belongs to.
			}
		}
	}
}
add_action( 'woocommerce_remove_cart_item', 'yf_gifts_on_remove', 10, 2 );

/**
 * "Gift only" products are not sold on their own.
 *
 * @param bool $passed     Valid so far.
 * @param int  $product_id Product.
 * @return bool
 */
function yf_gifts_validate_add( $passed, $product_id ) {
	if ( $passed && '' === yf_marketing_adding() && yf_marketing_is_gift_only( (int) $product_id ) ) {
		wc_add_notice( __( 'This little extra comes with a bouquet: choose it on a bouquet’s page.', 'yalla-flora' ), 'error' );
		return false;
	}
	return $passed;
}
add_filter( 'woocommerce_add_to_cart_validation', 'yf_gifts_validate_add', 5, 2 );

/**
 * Gift lines keep a quantity of one.
 *
 * @param bool   $passed Valid so far.
 * @param string $key    Cart key.
 * @param array  $values Line.
 * @param int    $qty    New quantity.
 * @return bool
 */
function yf_gifts_validate_qty( $passed, $key, $values, $qty ) {
	unset( $key );
	if ( ! empty( $values['yf_gift'] ) && 1 !== (int) $qty && 0 !== (int) $qty ) {
		wc_add_notice( __( 'A free gift comes one at a time.', 'yalla-flora' ), 'notice' );
		return false;
	}
	return $passed;
}
add_filter( 'woocommerce_update_cart_validation', 'yf_gifts_validate_qty', 10, 4 );

/**
 * Cart quantity field: fixed for gifts.
 *
 * @param string $html Field.
 * @param string $key  Cart key.
 * @param array  $item Line.
 * @return string
 */
function yf_gifts_qty_html( $html, $key = '', $item = array() ) {
	unset( $key );
	return ! empty( $item['yf_gift'] ) ? '<span class="yf-mk-qty-fixed">1</span>' : $html;
}
add_filter( 'woocommerce_cart_item_quantity', 'yf_gifts_qty_html', 10, 3 );

/**
 * Block cart: gift quantities can't change.
 *
 * @param bool       $editable Editable.
 * @param WC_Product $product  Product.
 * @param array      $item     Line.
 * @return bool
 */
function yf_gifts_qty_editable( $editable, $product = null, $item = array() ) {
	unset( $product );
	return ! empty( $item['yf_gift'] ) ? false : $editable;
}
add_filter( 'woocommerce_store_api_product_quantity_editable', 'yf_gifts_qty_editable', 10, 3 );

/**
 * Price and subtotal of a gift line: "Free".
 *
 * @param string $html Price HTML.
 * @param array  $item Line.
 * @return string
 */
function yf_gifts_price_html( $html, $item = array() ) {
	return ! empty( $item['yf_gift'] ) ? '<span class="yf-mk-free">' . esc_html_x( 'Free', 'a gift', 'yalla-flora' ) . '</span>' : $html;
}
add_filter( 'woocommerce_cart_item_price', 'yf_gifts_price_html', 20, 2 );
add_filter( 'woocommerce_cart_item_subtotal', 'yf_gifts_price_html', 20, 2 );

/**
 * Gift and add-on lines: a "Gift" label after the name.
 *
 * @param string $name Name HTML.
 * @param array  $item Line.
 * @return string
 */
function yf_gifts_item_name( $name, $item = array() ) {
	if ( ! empty( $item['yf_gift'] ) ) {
		$name .= ' <span class="yf-ribbon yf-ribbon--gift yf-mk-line-tag">' . esc_html__( 'Gift', 'yalla-flora' ) . '</span>';
	}
	return $name;
}
add_filter( 'woocommerce_cart_item_name', 'yf_gifts_item_name', 20, 2 );

/**
 * Gift-only products don't link to their (hidden) page from the cart.
 *
 * @param string $link Link.
 * @param array  $item Line.
 * @return string
 */
function yf_gifts_item_link( $link, $item = array() ) {
	return ( ! empty( $item['product_id'] ) && yf_marketing_is_gift_only( (int) $item['product_id'] ) ) ? '' : $link;
}
add_filter( 'woocommerce_cart_item_permalink', 'yf_gifts_item_link', 20, 2 );

/**
 * Line details: which rule gave the gift, which bouquet an add-on goes with.
 *
 * @param array $data Item data.
 * @param array $item Line.
 * @return array
 */
function yf_gifts_item_data( $data, $item ) {
	if ( ! empty( $item['yf_gift'] ) ) {
		$rule   = yf_marketing_item( 'gifts', (string) $item['yf_gift'] );
		$data[] = array(
			'key'   => __( 'Free gift', 'yalla-flora' ),
			'value' => $rule ? yf_marketing_t( $rule['name'] ?? '', __( 'With our compliments', 'yalla-flora' ) ) : __( 'With our compliments', 'yalla-flora' ),
		);
	}
	if ( ! empty( $item['yf_addon_main'] ) ) {
		$data[] = array(
			'key'   => __( 'With', 'yalla-flora' ),
			'value' => get_the_title( (int) $item['yf_addon_main'] ),
		);
	}
	return $data;
}
add_filter( 'woocommerce_get_item_data', 'yf_gifts_item_data', 10, 2 );

/**
 * Order lines remember gifts and add-ons.
 *
 * @param WC_Order_Item_Product $item          Line.
 * @param string                $cart_item_key Cart key.
 * @param array                 $values        Cart values.
 */
function yf_gifts_order_line( $item, $cart_item_key, $values ) {
	unset( $cart_item_key );
	if ( ! empty( $values['yf_gift'] ) ) {
		$rule = yf_marketing_item( 'gifts', (string) $values['yf_gift'] );
		$item->add_meta_data( '_yf_gift', (string) $values['yf_gift'], true );
		$item->add_meta_data( __( 'Free gift', 'yalla-flora' ), $rule ? yf_marketing_t( $rule['name'] ?? '', __( 'Yes', 'yalla-flora' ) ) : __( 'Yes', 'yalla-flora' ), true );
	}
	if ( ! empty( $values['yf_addon_main'] ) ) {
		$item->add_meta_data( '_yf_addon_of', (int) $values['yf_addon_main'], true );
		if ( ! $item->get_meta( '_yallapp_addon_of' ) ) {
			$item->add_meta_data( '_yallapp_addon_of', (int) $values['yf_addon_main'], true );
		}
	}
}
add_action( 'woocommerce_checkout_create_order_line_item', 'yf_gifts_order_line', 20, 3 );

/**
 * A free gift is not a sale. WooCommerce adds every order line to its
 * product's total_sales when the order is placed, and takes it back when the
 * order is cancelled, trashed or deleted; without this, the gift a rule adds
 * to many orders would climb every best-seller list (the shop's "Best
 * sellers" sort and each template's best sellers). This undoes the gift
 * lines' share, whichever way WooCommerce has just gone.
 *
 * @param int $order_id Order.
 */
function yf_gifts_unrecord_sales( $order_id ) {
	$order = wc_get_order( $order_id );
	if ( ! $order instanceof WC_Order ) {
		return;
	}
	// WooCommerce's own test in wc_update_total_sales_counts(): a cancelled,
	// trashed or deleted order has just given its sales back.
	$back  = in_array( $order->get_status(), array( 'cancelled', 'trash' ), true ) || doing_action( 'woocommerce_before_delete_order' );
	$store = null;
	foreach ( $order->get_items() as $item ) {
		if ( ! $item instanceof WC_Order_Item_Product || '' === (string) $item->get_meta( '_yf_gift', true ) ) {
			continue;
		}
		$pid = (int) $item->get_product_id();
		if ( ! $pid ) {
			continue;
		}
		$store = $store ? $store : WC_Data_Store::load( 'product' );
		$store->update_product_sales( $pid, absint( $item->get_quantity() ), $back ? 'increase' : 'decrease' );
	}
}
add_action( 'woocommerce_recorded_sales', 'yf_gifts_unrecord_sales' );

/**
 * The link that puts a chosen (or declined) gift in the cart.
 *
 * @param string $rid Rule id.
 * @param int    $gid Gift product id.
 * @return string URL.
 */
function yf_gift_pick_url( $rid, $gid ) {
	return add_query_arg(
		array(
			'yf_mk_gift_pick'  => rawurlencode( (string) $rid ),
			'yf_mk_gift_pid'   => (int) $gid,
			'yf_mk_gift_nonce' => wp_create_nonce( 'yf_mk_gift' ),
		),
		function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/' )
	);
}

/**
 * "Choose your gift" and "Add it back" (plain links, so they work inside any
 * cart template and without JavaScript).
 */
function yf_gifts_pick_handler() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- verified just below.
	if ( empty( $_GET['yf_mk_gift_pick'] ) || ! isset( $_GET['yf_mk_gift_nonce'] ) ) {
		return;
	}
	if ( ! wp_verify_nonce( sanitize_key( wp_unslash( $_GET['yf_mk_gift_nonce'] ) ), 'yf_mk_gift' ) ) {
		return;
	}
	$rid = sanitize_key( wp_unslash( $_GET['yf_mk_gift_pick'] ) );
	$gid = isset( $_GET['yf_mk_gift_pid'] ) ? absint( $_GET['yf_mk_gift_pid'] ) : 0;
	// phpcs:enable
	$cart = yf_marketing_cart();
	$back = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/' );
	$rule = yf_gift_rules( 'gift' )[ $rid ] ?? null;
	if ( ! $cart || ! $rule || ! in_array( $gid, $rule['gifts'], true ) ) {
		wp_safe_redirect( $back );
		exit;
	}
	$state = yf_gift_rule_state( $rule );
	$have  = yf_gift_lines( $cart )[ $rid ] ?? array();
	$limit = $rule['limit'] > 0 ? $rule['limit'] : PHP_INT_MAX;
	$p     = wc_get_product( $gid );
	yf_gift_set_declined( $rid . ':' . $gid, false );
	if ( $state['met'] && $p && ! isset( $have[ $gid ] ) && count( $have ) < $limit && yf_gift_add( $cart, $rid, $p ) ) {
		/* translators: %s: gift name */
		yf_marketing_notice( sprintf( __( '%s is in your basket, with our compliments.', 'yalla-flora' ), $p->get_name() ) );
	}
	wp_safe_redirect( $back );
	exit;
}
add_action( 'wp_loaded', 'yf_gifts_pick_handler', 25 );

/**
 * Product page: "Comes with a free …" on a card tag.
 *
 * @param WC_Product|null $product Product.
 */
function yf_gifts_product_notice( $product = null ) {
	$product = yf_marketing_current_product( $product );
	if ( ! $product || yf_marketing_is_gift_only( $product->get_id() ) ) {
		return;
	}
	$notes = array();
	foreach ( yf_gift_rules( 'gift' ) as $rule ) {
		if ( ! yf_marketing_targets( $rule, $product ) || ! yf_gift_products( $rule ) ) {
			continue;
		}
		$text = yf_pick( $rule['notice'] );
		if ( '' === trim( $text ) ) {
			$names = yf_gift_names( $rule );
			if ( $rule['min_subtotal'] > 0 ) {
				/* translators: 1: gift names, 2: amount */
				$text = sprintf( __( 'Comes with a free %1$s on orders over %2$s', 'yalla-flora' ), $names, yf_marketing_plain( yf_marketing_money( $rule['min_subtotal'] ) ) );
			} else {
				/* translators: %s: gift names */
				$text = sprintf( __( 'Comes with a free %s', 'yalla-flora' ), $names );
			}
		}
		$notes[] = $text;
	}
	if ( $notes ) {
		yf_part( 'marketing/gift-notice', array( 'notes' => $notes ) );
	}
}
add_action( 'yf_product_after_add_to_cart', 'yf_gifts_product_notice', 20 );

/**
 * Progress entries for the cart band (see yf_marketing_progress()).
 *
 * @param array $lines Cart lines.
 * @return array<int,array>
 */
function yf_gifts_progress( array $lines ) {
	$out  = array();
	$cart = yf_marketing_cart();
	if ( ! $cart ) {
		return $out;
	}
	$have     = yf_gift_lines( $cart );
	$declined = yf_gift_declined();
	foreach ( yf_gift_rules( 'gift' ) as $rid => $rule ) {
		$gifts = yf_gift_products( $rule );
		if ( ! $gifts ) {
			continue;
		}
		$s     = yf_gift_rule_state( $rule, $lines );
		$names = yf_gift_names( $rule );
		if ( ! $s['relevant'] ) {
			continue;
		}
		if ( ! $s['met'] ) {
			$tpl = yf_pick( $rule['progress'] );
			if ( $s['need_amount'] > 0 ) {
				$amount = yf_marketing_plain( yf_marketing_cart_money( $s['need_amount'] ) );
				/* translators: 1: amount still to add, 2: gift names */
				$text = '' !== trim( $tpl ) ? strtr( $tpl, array( '{amount}' => $amount, '{gift}' => $names ) ) : sprintf( __( 'Add %1$s more to receive a free %2$s', 'yalla-flora' ), $amount, $names );
			} else {
				/* translators: 1: number of items still to add, 2: gift names */
				$text = '' !== trim( $tpl ) ? strtr( $tpl, array( '{amount}' => (string) $s['need_qty'], '{gift}' => $names ) ) : sprintf( _n( 'Add %1$d more item to receive a free %2$s', 'Add %1$d more items to receive a free %2$s', $s['need_qty'], 'yalla-flora' ), $s['need_qty'], $names );
			}
			$out[] = array(
				'kind' => 'gift',
				'id'   => $rid,
				'pct'  => $s['pct'],
				'need' => $s['need_amount'],
				'text' => $text,
				'done' => false,
			);
			continue;
		}
		$in     = $have[ $rid ] ?? array();
		$limit  = $rule['limit'] > 0 ? $rule['limit'] : PHP_INT_MAX;
		$choose = array();
		foreach ( $gifts as $p ) {
			$token = $rid . ':' . $p->get_id();
			if ( ! isset( $in[ $p->get_id() ] ) && count( $in ) < $limit && ( 'choose' === $rule['mode'] || in_array( $token, $declined, true ) ) ) {
				$choose[] = $p;
			}
		}
		$out[] = array(
			'kind'   => 'gift',
			'id'     => $rid,
			'pct'    => 1,
			'need'   => 0,
			'done'   => true,
			'mode'   => $rule['mode'],
			'choose' => $choose,
			'text'   => $in
				/* translators: %s: gift names */
				? sprintf( __( 'Your free %s is in your basket.', 'yalla-flora' ), wp_sprintf( '%l', array_map( 'get_the_title', array_keys( $in ) ) ) )
				: ( 'choose' === $rule['mode'] ? __( 'You’ve earned a free gift: choose it below.', 'yalla-flora' ) : __( 'You’ve earned a free gift: add it back below.', 'yalla-flora' ) ),
		);
	}
	return $out;
}

/* ------------------------------------------------------------ add-ons */

/**
 * Products the Yallapp plugin marks as add-ons, with their rule.
 *
 * @return array<int,array{offer_with:string,category_ids:int[],product_ids:int[]}>
 */
function yf_addons_yallapp() {
	$cached = get_transient( 'yf_mk_yallapp_addons' );
	if ( is_array( $cached ) ) {
		return $cached;
	}
	$out = array();
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => 50,
			'no_found_rows'  => true,
			'meta_key'       => '_yallapp_addon', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- cached an hour.
			'meta_value'     => 'yes', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- cached an hour.
		)
	);
	foreach ( $ids as $id ) {
		$split      = function ( $v ) {
			return array_values( array_filter( array_map( 'absint', preg_split( '/[\s,]+/', (string) $v ) ) ) );
		};
		$offer      = (string) get_post_meta( $id, '_yallapp_addon_offer', true );
		$out[ $id ] = array(
			'offer_with'   => in_array( $offer, array( 'categories', 'products' ), true ) ? $offer : 'all',
			'category_ids' => $split( get_post_meta( $id, '_yallapp_addon_categories', true ) ),
			'product_ids'  => $split( get_post_meta( $id, '_yallapp_addon_products', true ) ),
		);
	}
	set_transient( 'yf_mk_yallapp_addons', $out, HOUR_IN_SECONDS );
	return $out;
}

/**
 * Clears the Yallapp add-on cache when a product is saved.
 */
function yf_addons_flush_yallapp() {
	delete_transient( 'yf_mk_yallapp_addons' );
}
add_action( 'woocommerce_update_product', 'yf_addons_flush_yallapp' );

/**
 * The add-ons offered with a product, and the heading to show them under.
 *
 * @param WC_Product $product Product.
 * @return array{products:WC_Product[],heading:string,note:string}
 */
function yf_addons_for( WC_Product $product ) {
	static $cache = array();
	$pid = yf_marketing_pid( $product );
	if ( isset( $cache[ $pid ] ) ) {
		return $cache[ $pid ];
	}
	$ids     = array();
	$heading = '';
	$note    = '';
	foreach ( yf_gift_rules( 'addon' ) as $rule ) {
		if ( ! yf_marketing_targets( $rule, $pid ) ) {
			continue;
		}
		$ids = array_merge( $ids, $rule['addons'] );
		if ( '' === $heading ) {
			$heading = yf_pick( $rule['name'] );
			$note    = yf_pick( $rule['note'] );
		}
	}
	if ( yf_on( 'marketing.addons_yallapp' ) && ! yf_marketing_is_gift_only( $pid ) ) {
		$cats = yf_marketing_product_cats( $pid );
		foreach ( yf_addons_yallapp() as $aid => $r ) {
			if ( 'all' === $r['offer_with'] || ( 'products' === $r['offer_with'] && in_array( $pid, $r['product_ids'], true ) ) || ( 'categories' === $r['offer_with'] && array_intersect( $cats, $r['category_ids'] ) ) ) {
				$ids[] = (int) $aid;
			}
		}
	}
	$products = array();
	foreach ( array_unique( $ids ) as $id ) {
		if ( (int) $id === $pid || count( $products ) >= 8 ) {
			continue;
		}
		$p = wc_get_product( $id );
		if ( $p && $p->is_type( 'simple' ) && $p->is_purchasable() && $p->is_in_stock() && 'publish' === get_post_status( $id ) ) {
			$products[] = $p;
		}
	}
	$cache[ $pid ] = array(
		'products' => $products,
		'heading'  => '' !== trim( $heading ) ? $heading : __( 'Add a little more', 'yalla-flora' ),
		'note'     => $note,
	);
	return $cache[ $pid ];
}

/**
 * Product page: the add-on cards.
 *
 * @param WC_Product|null $product Product.
 */
function yf_addons_product_cards( $product = null ) {
	$product = yf_marketing_current_product( $product );
	if ( ! $product || ! $product->is_purchasable() ) {
		return;
	}
	$set = yf_addons_for( $product );
	if ( ! $set['products'] ) {
		return;
	}
	yf_part(
		'marketing/addons',
		array(
			'product'  => $product,
			'addons'   => $set['products'],
			'heading'  => $set['heading'],
			'note'     => $set['note'],
		)
	);
}
add_action( 'yf_product_before_add_to_cart', 'yf_addons_product_cards', 20 );

/**
 * After a bouquet is added: its chosen add-ons, as lines linked to it.
 *
 * @param string $key          Cart key of the bouquet.
 * @param int    $product_id   Product.
 * @param int    $quantity     Quantity.
 * @param int    $variation_id Variation.
 */
function yf_addons_after_add( $key, $product_id, $quantity = 1, $variation_id = 0 ) {
	static $done = false;
	unset( $quantity, $variation_id );
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- adding products to a cart, like WooCommerce's own add-to-cart (no nonce there either).
	if ( $done || '' !== yf_marketing_adding() || empty( $_REQUEST['yf_addons'] ) || ! is_array( $_REQUEST['yf_addons'] ) ) {
		return;
	}
	$for = isset( $_REQUEST['yf_addons_for'] ) ? absint( $_REQUEST['yf_addons_for'] ) : 0;
	if ( $for !== (int) $product_id ) {
		return;
	}
	$picked = array_slice( array_unique( array_map( 'absint', wp_unslash( $_REQUEST['yf_addons'] ) ) ), 0, 8 );
	// phpcs:enable
	$done = true;
	$main = wc_get_product( $product_id );
	$cart = yf_marketing_cart();
	if ( ! $main || ! $cart ) {
		return;
	}
	$allowed = array();
	foreach ( yf_addons_for( $main )['products'] as $p ) {
		$allowed[] = (int) $p->get_id();
	}
	foreach ( $picked as $aid ) {
		if ( ! in_array( $aid, $allowed, true ) ) {
			continue;
		}
		yf_marketing_adding( 'addon' );
		$cart->add_to_cart(
			$aid,
			1,
			0,
			array(),
			array(
				'yf_addon_of'   => (string) $key,
				'yf_addon_main' => (int) $product_id,
			)
		);
		yf_marketing_adding( '' );
	}
}
add_action( 'woocommerce_add_to_cart', 'yf_addons_after_add', 30, 4 );

/* ------------------------------------------------------- "Gift only" */

/**
 * The "Gift only" box on WooCommerce's product screen.
 */
function yf_gifts_product_field() {
	global $post;
	echo '<div class="options_group yf-gift-only">';
	woocommerce_wp_checkbox(
		array(
			'id'          => '_yf_gift_only',
			'label'       => __( 'Gift only', 'yalla-flora' ),
			'description' => __( 'Hidden from the shop and search. It reaches the cart only as a free gift or as an add-on with a bouquet (Flora Admin › Gifts).', 'yalla-flora' ),
			'value'       => $post && yf_marketing_is_gift_only( $post->ID ) ? 'yes' : 'no',
		)
	);
	echo '</div>';
}
add_action( 'woocommerce_product_options_general_product_data', 'yf_gifts_product_field' );

/**
 * Saves "Gift only" and hides the product from the catalogue (restoring its
 * visibility when unticked).
 *
 * @param WC_Product $product Product.
 */
function yf_gifts_product_save( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return;
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- WooCommerce checked the product form's nonce.
	$on  = isset( $_POST['_yf_gift_only'] ) && 'yes' === sanitize_key( wp_unslash( $_POST['_yf_gift_only'] ) );
	$was = 'yes' === $product->get_meta( '_yf_gift_only' );
	if ( $on ) {
		if ( ! $was ) {
			$product->update_meta_data( '_yf_gift_only_vis', $product->get_catalog_visibility( 'edit' ) );
		}
		$product->update_meta_data( '_yf_gift_only', 'yes' );
		$product->set_catalog_visibility( 'hidden' );
	} elseif ( $was ) {
		$prev = (string) $product->get_meta( '_yf_gift_only_vis' );
		$product->delete_meta_data( '_yf_gift_only' );
		$product->delete_meta_data( '_yf_gift_only_vis' );
		$product->set_catalog_visibility( in_array( $prev, array( 'visible', 'catalog', 'search' ), true ) ? $prev : 'visible' );
	}
}
add_action( 'woocommerce_admin_process_product_object', 'yf_gifts_product_save' );

/**
 * Gift-only products never show in product lists, even outside WooCommerce's own queries.
 *
 * @param bool $visible Visible.
 * @param int  $id      Product.
 * @return bool
 */
function yf_gifts_hide_visible( $visible, $id ) {
	return yf_marketing_is_gift_only( (int) $id ) ? false : $visible;
}
add_filter( 'woocommerce_product_is_visible', 'yf_gifts_hide_visible', 10, 2 );

/**
 * Gift-only products out of related products and up-sells.
 *
 * @param int[] $ids Ids.
 * @return int[]
 */
function yf_gifts_hide_related( $ids ) {
	return array_values(
		array_filter(
			(array) $ids,
			function ( $id ) {
				return ! yf_marketing_is_gift_only( (int) $id );
			}
		)
	);
}
add_filter( 'woocommerce_related_products', 'yf_gifts_hide_related' );
