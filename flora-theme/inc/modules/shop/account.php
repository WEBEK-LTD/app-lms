<?php
/**
 * My Account (except the sign-in form, which belongs to the auth module):
 * navigation with icons and the wishlist, the dashboard and orders as cards
 * with the delivery date and the recipient (Yallapp's shared order meta).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Menu items: the wishlist before "Log out"; downloads only for shops that sell files.
 *
 * @param array $items endpoint => label.
 * @return array
 */
function yf_account_menu_items( $items ) {
	// WooCommerce's own labels, still in English where its language pack is
	// missing, take the theme's translation; any other label stays as it is.
	$own = array(
		'dashboard'       => array( 'Dashboard', __( 'Dashboard', 'yalla-flora' ) ),
		'orders'          => array( 'Orders', __( 'Orders', 'yalla-flora' ) ),
		'downloads'       => array( 'Downloads', __( 'Downloads', 'yalla-flora' ) ),
		'edit-address'    => array( 'Addresses', __( 'Addresses', 'yalla-flora' ) ),
		'payment-methods' => array( 'Payment methods', __( 'Payment methods', 'yalla-flora' ) ),
		'edit-account'    => array( 'Account details', __( 'Account details', 'yalla-flora' ) ),
		'customer-logout' => array( 'Log out', __( 'Log out', 'yalla-flora' ) ),
	);
	foreach ( $own as $k => $pair ) {
		if ( isset( $items[ $k ] ) && $pair[0] === $items[ $k ] ) {
			$items[ $k ] = $pair[1];
		}
	}
	if ( isset( $items['downloads'] ) && ! yf_account_shop_has_downloads() ) {
		unset( $items['downloads'] );
	}
	if ( yf_opt( 'shop.wishlist', true ) ) {
		$out = array();
		foreach ( $items as $k => $v ) {
			if ( 'customer-logout' === $k ) {
				$out['wishlist'] = __( 'Wishlist', 'yalla-flora' );
			}
			$out[ $k ] = $v;
		}
		if ( ! isset( $out['wishlist'] ) ) {
			$out['wishlist'] = __( 'Wishlist', 'yalla-flora' );
		}
		$items = $out;
	}
	return $items;
}
add_filter( 'woocommerce_account_menu_items', 'yf_account_menu_items', 20 );

/**
 * Does the shop sell downloadable products? (cached for a day)
 *
 * @return bool
 */
function yf_account_shop_has_downloads() {
	$v = get_transient( 'yf_shop_has_downloads' );
	if ( false === $v ) {
		$ids = wc_get_products(
			array(
				'downloadable' => true,
				'limit'        => 1,
				'return'       => 'ids',
				'status'       => 'publish',
			)
		);
		$v   = $ids ? 'yes' : 'no';
		set_transient( 'yf_shop_has_downloads', $v, DAY_IN_SECONDS );
	}
	return 'yes' === $v;
}

/**
 * The cached answer is dropped when a product is saved.
 */
function yf_account_downloads_reset() {
	delete_transient( 'yf_shop_has_downloads' );
}
add_action( 'woocommerce_update_product', 'yf_account_downloads_reset' );

/**
 * Icon of a My Account menu item.
 *
 * @param string $endpoint Endpoint.
 * @return string Icon key.
 */
function yf_account_icon( $endpoint ) {
	$map = array(
		'dashboard'       => 'home',
		'orders'          => 'receipt',
		'downloads'       => 'download',
		'edit-address'    => 'pin',
		'payment-methods' => 'card',
		'edit-account'    => 'user',
		'wishlist'        => 'heart',
		'customer-logout' => 'logout',
	);
	return isset( $map[ $endpoint ] ) ? $map[ $endpoint ] : 'arrow-right';
}

/**
 * The customer's first name, or display name.
 *
 * @param WP_User|null $user User.
 * @return string
 */
function yf_account_first_name( $user = null ) {
	$user = $user instanceof WP_User ? $user : wp_get_current_user();
	if ( ! $user || ! $user->exists() ) {
		return '';
	}
	foreach ( array( $user->first_name, get_user_meta( $user->ID, 'billing_first_name', true ), $user->display_name ) as $n ) {
		if ( '' !== trim( (string) $n ) && false === strpos( (string) $n, '@' ) ) {
			return trim( (string) $n );
		}
	}
	return '';
}

/**
 * A greeting for the time of day, with the name in the accent.
 *
 * @return string Text with {accent}.
 */
function yf_account_greeting() {
	$h    = (int) yf_now()->format( 'G' );
	$name = yf_account_first_name();
	$name = str_replace( array( '{', '}' ), '', $name );
	if ( $h < 12 ) {
		/* translators: %s: first name */
		$text = '' !== $name ? __( 'Good morning, {%s}', 'yalla-flora' ) : __( 'Good {morning}', 'yalla-flora' );
	} elseif ( $h < 18 ) {
		/* translators: %s: first name */
		$text = '' !== $name ? __( 'Good afternoon, {%s}', 'yalla-flora' ) : __( 'Good {afternoon}', 'yalla-flora' );
	} else {
		/* translators: %s: first name */
		$text = '' !== $name ? __( 'Good evening, {%s}', 'yalla-flora' ) : __( 'Good {evening}', 'yalla-flora' );
	}
	return '' !== $name ? sprintf( $text, $name ) : $text;
}

/**
 * Delivery details of an order from the shared order meta.
 *
 * @param WC_Order $order Order.
 * @return array date (formatted), slot, recipient, zone.
 */
function yf_account_order_delivery( $order ) {
	$out  = array(
		'date'      => '',
		'slot'      => '',
		'recipient' => '',
		'zone'      => '',
	);
	$date = (string) $order->get_meta( '_yallapp_delivery_date' );
	if ( preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
		$ts = strtotime( $date . ' 12:00:00' );
		if ( $ts ) {
			$out['date'] = date_i18n( __( 'l j F', 'yalla-flora' ), $ts );
		}
	}
	$out['slot'] = (string) $order->get_meta( '_yallapp_delivery_slot_label' );
	if ( '' === $out['slot'] ) {
		$out['slot'] = (string) $order->get_meta( '_yallapp_delivery_slot' );
	}
	$rec = $order->get_meta( '_yallapp_recipient' );
	if ( is_array( $rec ) && ! empty( $rec['name'] ) ) {
		$out['recipient'] = (string) $rec['name'];
	} elseif ( $order->get_shipping_first_name() || $order->get_shipping_last_name() ) {
		$out['recipient'] = trim( $order->get_shipping_first_name() . ' ' . $order->get_shipping_last_name() );
	}
	$out['zone'] = (string) $order->get_meta( '_yf_zone_label' );
	if ( '' === $out['zone'] ) {
		$out['zone'] = (string) $order->get_shipping_city();
	}
	/**
	 * Filters the delivery details shown on an order card.
	 *
	 * @param array    $out   date, slot, recipient, zone.
	 * @param WC_Order $order Order.
	 */
	return (array) apply_filters( 'yf_account_order_delivery', $out, $order );
}

/**
 * An order card.
 *
 * @param WC_Order|int $order Order or id.
 * @return string
 */
function yf_account_order_card( $order ) {
	$order = is_numeric( $order ) ? wc_get_order( (int) $order ) : $order;
	if ( ! $order instanceof WC_Order ) {
		return '';
	}
	return yf_get_part( 'product/order-card', array( 'order' => $order ) );
}
