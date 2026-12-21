<?php
/**
 * Pricing: the "Flora delivery" WooCommerce shipping method. Its cost is the
 * zone's price (free over the zone's threshold) plus the chosen time slot's
 * fee and the special day's fee, all included in the one shipping line with
 * the detail in its label and meta. Amounts are in the base currency (the
 * currency module converts shipping rates).
 *
 * The method is added once to WooCommerce's "everywhere else" zone; when
 * another WooCommerce zone answers first, the rate is still provided through
 * woocommerce_package_rates.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Loads the shipping method class (needs WooCommerce's base class).
 */
function yf_delivery_shipping_init() {
	if ( class_exists( 'WC_Shipping_Method' ) && ! class_exists( 'YF_Delivery_Shipping_Method' ) ) {
		require YF_DELIVERY_DIR . 'class-yf-delivery-shipping-method.php';
	}
}
add_action( 'woocommerce_shipping_init', 'yf_delivery_shipping_init' );

/**
 * Registers the method.
 *
 * @param array $methods id => class.
 * @return array
 */
function yf_delivery_shipping_methods( $methods ) {
	yf_delivery_shipping_init();
	if ( class_exists( 'YF_Delivery_Shipping_Method' ) ) {
		$methods['yf_delivery'] = 'YF_Delivery_Shipping_Method';
	}
	return $methods;
}
add_filter( 'woocommerce_shipping_methods', 'yf_delivery_shipping_methods' );

/**
 * The delivery the visitor chose (zone, date, slot), from the WooCommerce session.
 *
 * @return array{zone:string,date:string,slot:string}
 */
function yf_delivery_selection() {
	$sel = array(
		'zone' => '',
		'date' => '',
		'slot' => '',
	);
	if ( function_exists( 'WC' ) && WC()->session ) {
		$s = (array) WC()->session->get( 'yf_delivery', array() );
		$sel['zone'] = isset( $s['zone'] ) ? yf_delivery_clean_path( $s['zone'] ) : '';
		$sel['date'] = isset( $s['date'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $s['date'] ) ? (string) $s['date'] : '';
		$sel['slot'] = isset( $s['slot'] ) ? substr( sanitize_text_field( (string) $s['slot'] ), 0, 20 ) : '';
	}
	return $sel;
}

/**
 * Saves the visitor's choice in the WooCommerce session.
 *
 * @param array $sel zone, date, slot.
 */
function yf_delivery_set_selection( array $sel ) {
	if ( ! function_exists( 'WC' ) || ! WC()->session ) {
		return;
	}
	$clean = array(
		'zone' => yf_delivery_clean_path( $sel['zone'] ?? '' ),
		'date' => isset( $sel['date'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $sel['date'] ) ? (string) $sel['date'] : '',
		'slot' => substr( sanitize_text_field( (string) ( $sel['slot'] ?? '' ) ), 0, 20 ),
	);
	WC()->session->set( 'yf_delivery', $clean );
}

/**
 * Adds the choice to each package so WooCommerce recalculates rates when it
 * changes. The language goes in too: WooCommerce keeps a package's rates,
 * labels included ("Delivery to Guéliz"), until the package changes, so
 * without it a visitor who switches language keeps the first language's
 * label in the basket and the checkout.
 *
 * @param array $packages Packages.
 * @return array
 */
function yf_delivery_packages( $packages ) {
	if ( ! yf_delivery_on() ) {
		return $packages;
	}
	$sel  = yf_delivery_selection();
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : '';
	foreach ( $packages as $i => $p ) {
		$packages[ $i ]['yf_delivery'] = $sel;
		$packages[ $i ]['yf_lang']     = $lang;
	}
	return $packages;
}
add_filter( 'woocommerce_cart_shipping_packages', 'yf_delivery_packages' );

/**
 * The price of a delivery: zone price (free over the threshold), slot fee, special-day fee.
 *
 * @param array $sel           zone, date, slot.
 * @param float $contents_cost Items total in the visitor's currency (converted to base here).
 * @return array{ok:bool,zone:?array,base:float,free:bool,slot_fee:float,special_fee:float,cost:float,slot:?array,label:string,meta:array}
 */
function yf_delivery_quote( array $sel, $contents_cost ) {
	$out  = array(
		'ok'          => false,
		'zone'        => null,
		'base'        => 0.0,
		'free'        => false,
		'slot_fee'    => 0.0,
		'special_fee' => 0.0,
		'cost'        => 0.0,
		'slot'        => null,
		'label'       => __( 'Delivery', 'yalla-flora' ),
		'meta'        => array(),
	);
	$zone = '' !== ( $sel['zone'] ?? '' ) ? yf_delivery_zone( $sel['zone'] ) : null;
	if ( ! $zone || ! $zone['enabled'] ) {
		return $out;
	}
	$out['zone'] = $zone;
	$out['ok']   = true;
	$out['base'] = (float) $zone['price'];
	$contents_base = function_exists( 'yf_currency_to_base' ) ? yf_currency_to_base( (float) $contents_cost ) : (float) $contents_cost;
	if ( $zone['free_over'] > 0 && $contents_base >= $zone['free_over'] ) {
		$out['base'] = 0.0;
		$out['free'] = true;
	}
	$out['label'] = false === strpos( (string) $zone['path'], '/' )
		/* translators: %s: country. French puts no preposition before it ("Livraison – Maroc"). */
		? sprintf( _x( 'Delivery to %s', 'country', 'yalla-flora' ), $zone['name'] )
		/* translators: %s: neighbourhood or city. */
		: sprintf( __( 'Delivery to %s', 'yalla-flora' ), $zone['name'] );
	$out['meta'][ __( 'Area', 'yalla-flora' ) ] = yf_delivery_zone_label( $zone['path'], yf_default_lang() );
	if ( '' !== ( $sel['date'] ?? '' ) ) {
		$sp = yf_delivery_special( $sel['date'] );
		if ( $sp && 'special' === $sp['kind'] && $sp['fee'] > 0 ) {
			$out['special_fee'] = (float) $sp['fee'];
			/* translators: 1: special day name, 2: amount. */
			$out['meta'][ __( 'Special day', 'yalla-flora' ) ] = sprintf( __( '%1$s, + %2$s', 'yalla-flora' ), yf_pick( $sp['label'], yf_default_lang() ), yf_delivery_money_text( $sp['fee'] ) );
		}
		foreach ( yf_delivery_slots_for( $sel['date'] ) as $s ) {
			if ( $s['id'] === ( $sel['slot'] ?? '' ) ) {
				$out['slot']     = $s;
				$out['slot_fee'] = (float) $s['fee'];
			}
		}
		$when = $sel['date'] . ( $out['slot'] ? ' ' . $out['slot']['label'] : '' );
		$out['meta'][ __( 'Delivery time', 'yalla-flora' ) ] = $when;
		if ( $out['slot_fee'] > 0 ) {
			$out['meta'][ __( 'Time slot fee', 'yalla-flora' ) ] = '+ ' . yf_delivery_money_text( $out['slot_fee'] );
		}
	}
	if ( $out['free'] ) {
		$out['meta'][ __( 'Delivery price', 'yalla-flora' ) ] = __( 'Free', 'yalla-flora' );
	}
	$out['cost'] = round( $out['base'] + $out['slot_fee'] + $out['special_fee'], 2 );
	/**
	 * Filters a delivery quote (amounts in the base currency).
	 *
	 * @param array $out           Quote.
	 * @param array $sel           Selection.
	 * @param float $contents_cost Items total.
	 */
	return apply_filters( 'yf_delivery_quote', $out, $sel, $contents_cost );
}

/**
 * The rate for a package.
 *
 * @param array  $package Package.
 * @param string $rate_id Rate id.
 * @param string $title   Method title.
 * @param int    $instance_id Instance id.
 * @return WC_Shipping_Rate
 */
function yf_delivery_build_rate( array $package, $rate_id = 'yf_delivery', $title = '', $instance_id = 0 ) {
	$sel   = isset( $package['yf_delivery'] ) ? (array) $package['yf_delivery'] : yf_delivery_selection();
	$cost  = isset( $package['contents_cost'] ) ? (float) $package['contents_cost'] : 0.0;
	$q     = yf_delivery_quote( $sel, $cost );
	$label = $q['ok'] ? $q['label'] : ( '' !== $title ? $title : __( 'Delivery', 'yalla-flora' ) );
	$rate  = new WC_Shipping_Rate( $rate_id, $label, $q['cost'], array(), 'yf_delivery', $instance_id );
	foreach ( $q['meta'] as $k => $v ) {
		$rate->add_meta_data( $k, $v );
	}
	if ( $q['ok'] && $q['cost'] <= 0.004 ) {
		// A known area that delivers this basket for nothing (see yf_delivery_free_label()).
		$rate->add_meta_data( '_yf_free', 'yes' );
	}
	return $rate;
}

/**
 * Whether a delivery rate or order line costs nothing because the area or
 * an offer makes it free (not because the area is still unknown).
 *
 * @param WC_Shipping_Rate|WC_Order_Item_Shipping $line Rate or order line.
 * @return bool
 */
function yf_delivery_is_free( $line ) {
	if ( $line instanceof WC_Shipping_Rate ) {
		$meta = $line->get_meta_data();
		return (float) $line->get_cost() <= 0.004 && ( ! empty( $meta['_yf_free'] ) || ! empty( $meta['_yf_free_delivery'] ) );
	}
	if ( $line instanceof WC_Order_Item_Shipping ) {
		return (float) $line->get_total() <= 0.004 && ( 'yes' === $line->get_meta( '_yf_free' ) || 'yes' === $line->get_meta( '_yf_free_delivery' ) );
	}
	return false;
}

/**
 * "Delivery to Guéliz: Free" in the basket and the checkout: WooCommerce
 * prints a rate that costs nothing with its name alone, which leaves the
 * visitor wondering what delivery will cost.
 *
 * @param string           $label  Label (escaped).
 * @param WC_Shipping_Rate $method Rate.
 * @return string
 */
function yf_delivery_free_label( $label, $method ) {
	return yf_delivery_is_free( $method ) ? $label . ': ' . esc_html__( 'Free', 'yalla-flora' ) : $label;
}
add_filter( 'woocommerce_cart_shipping_method_full_label', 'yf_delivery_free_label', 10, 2 );

/**
 * The same on the order: thank-you page, account and emails.
 *
 * @param string   $shipping Shipping text.
 * @param WC_Order $order    Order.
 * @return string
 */
function yf_delivery_free_order_label( $shipping, $order ) {
	if ( ! $order instanceof WC_Order || 0.004 < abs( (float) $order->get_shipping_total() ) ) {
		return $shipping;
	}
	foreach ( $order->get_items( 'shipping' ) as $item ) {
		if ( yf_delivery_is_free( $item ) ) {
			return $shipping . ': ' . esc_html__( 'Free', 'yalla-flora' );
		}
	}
	return $shipping;
}
add_filter( 'woocommerce_order_shipping_to_display', 'yf_delivery_free_order_label', 10, 2 );

/**
 * Provides the rate when no WooCommerce zone offers "Flora delivery", and
 * hides other methods when the shop asks for it.
 *
 * @param WC_Shipping_Rate[] $rates   Rates.
 * @param array              $package Package.
 * @return array
 */
function yf_delivery_package_rates( $rates, $package ) {
	if ( ! yf_delivery_on() || ! class_exists( 'WC_Shipping_Rate' ) ) {
		return $rates;
	}
	$ours = array();
	foreach ( (array) $rates as $id => $rate ) {
		if ( $rate instanceof WC_Shipping_Rate && 'yf_delivery' === $rate->get_method_id() ) {
			$ours[ $id ] = $rate;
		}
	}
	if ( ! $ours ) {
		$rate                      = yf_delivery_build_rate( (array) $package );
		$ours[ $rate->get_id() ] = $rate;
	}
	if ( yf_on( 'delivery.only_flora' ) ) {
		// Keep local pickup if the shop offers it.
		foreach ( (array) $rates as $id => $rate ) {
			if ( $rate instanceof WC_Shipping_Rate && in_array( $rate->get_method_id(), array( 'local_pickup', 'pickup_location' ), true ) ) {
				$ours[ $id ] = $rate;
			}
		}
		return $ours;
	}
	return $ours + (array) $rates;
}
add_filter( 'woocommerce_package_rates', 'yf_delivery_package_rates', 20, 2 );

/**
 * Adds "Flora delivery" to WooCommerce's "Locations not covered by your
 * other zones" once, so the method shows up in WooCommerce › Shipping.
 * Runs on the first request once WooCommerce is active, whoever makes it,
 * so a shop that activates WooCommerce after the theme has its Where and
 * When steps straight away.
 */
function yf_delivery_ensure_wc_zone() {
	if ( ! yf_wc() || ! class_exists( 'WC_Shipping_Zones' ) || get_option( 'yf_delivery_wc_zone' ) ) {
		return;
	}
	yf_delivery_shipping_init();
	$found = false;
	$zones = WC_Shipping_Zones::get_zones();
	$zones[] = array( 'zone_id' => 0 );
	foreach ( $zones as $z ) {
		$zone = WC_Shipping_Zones::get_zone( (int) $z['zone_id'] );
		if ( ! $zone ) {
			continue;
		}
		foreach ( $zone->get_shipping_methods() as $m ) {
			if ( 'yf_delivery' === $m->id ) {
				$found = true;
			}
		}
	}
	if ( ! $found ) {
		$rest = WC_Shipping_Zones::get_zone( 0 );
		if ( $rest ) {
			$rest->add_shipping_method( 'yf_delivery' );
		}
	}
	update_option( 'yf_delivery_wc_zone', 1, false );
}
add_action( 'wp_loaded', 'yf_delivery_ensure_wc_zone', 30 );
