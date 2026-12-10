<?php
/**
 * "Out for delivery" order status.
 *
 * Registered as wc-shipped so the Yallapp plugin, which maps that status to
 * its out_for_delivery stage, reads orders from this theme the same way.
 * Moving an order to it fires yf_delivery_out_for_delivery (the mail module
 * sends the "on the way" email from that action).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the post status (legacy posts storage; HPOS reads the list below).
 */
function yf_delivery_register_status() {
	if ( ! yf_wc() ) {
		return;
	}
	register_post_status(
		'wc-shipped',
		array(
			'label'                     => _x( 'Out for delivery', 'Order status', 'yalla-flora' ),
			'public'                    => false,
			'exclude_from_search'       => false,
			'show_in_admin_all_list'    => true,
			'show_in_admin_status_list' => true,
			/* translators: %s: number of orders */
			'label_count'               => _n_noop( 'Out for delivery <span class="count">(%s)</span>', 'Out for delivery <span class="count">(%s)</span>', 'yalla-flora' ),
		)
	);
}
add_action( 'init', 'yf_delivery_register_status', 20 );

/**
 * Adds the status after "Processing" in WooCommerce's list.
 *
 * @param array $statuses Statuses.
 * @return array
 */
function yf_delivery_order_statuses( $statuses ) {
	$out = array();
	foreach ( $statuses as $key => $label ) {
		$out[ $key ] = $label;
		if ( 'wc-processing' === $key ) {
			$out['wc-shipped'] = _x( 'Out for delivery', 'Order status', 'yalla-flora' );
		}
	}
	if ( ! isset( $out['wc-shipped'] ) ) {
		$out['wc-shipped'] = _x( 'Out for delivery', 'Order status', 'yalla-flora' );
	}
	return $out;
}
add_filter( 'wc_order_statuses', 'yf_delivery_order_statuses' );

/**
 * Orders out for delivery still count as paid (reports, downloads, stock).
 *
 * @param array $statuses Paid statuses without the wc- prefix.
 * @return array
 */
function yf_delivery_paid_statuses( $statuses ) {
	$statuses[] = 'shipped';
	return array_values( array_unique( $statuses ) );
}
add_filter( 'woocommerce_order_is_paid_statuses', 'yf_delivery_paid_statuses' );

/**
 * Bulk action in the orders list.
 *
 * @param array $actions Bulk actions.
 * @return array
 */
function yf_delivery_bulk_action( $actions ) {
	$actions['mark_shipped'] = __( 'Change status to out for delivery', 'yalla-flora' );
	return $actions;
}
add_filter( 'bulk_actions-edit-shop_order', 'yf_delivery_bulk_action' );
add_filter( 'bulk_actions-woocommerce_page_wc-orders', 'yf_delivery_bulk_action' );

/**
 * Fires the module's own action when an order moves to the status.
 *
 * @param int      $order_id Order id.
 * @param WC_Order $order    Order.
 */
function yf_delivery_status_changed( $order_id, $order = null ) {
	if ( ! $order instanceof WC_Order ) {
		$order = wc_get_order( $order_id );
	}
	if ( $order ) {
		/**
		 * The order is on its way to the recipient.
		 *
		 * @param WC_Order $order Order.
		 */
		do_action( 'yf_delivery_out_for_delivery', $order );
	}
}
add_action( 'woocommerce_order_status_shipped', 'yf_delivery_status_changed', 10, 2 );
