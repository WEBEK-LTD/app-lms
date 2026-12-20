<?php
/**
 * Yallapp's "change a website order's status" request, from the owner's Yallapp Business.
 *
 * @package Yallapp
 */

namespace Yallapp\Commerce;

defined( 'ABSPATH' ) || exit;

use Yallapp\Store\Paid_Order_Request;

/**
 * 272 `POST /store/site-orders/status` (docs/api/openapi.yaml, setSiteOrderStatus): the owner (or
 * a team member with Orders) moves one of the site's WooCommerce orders to processing, on hold,
 * completed or cancelled from Yallapp Business. Signed as `POST /store/paid-orders` is (the
 * headers `Yallapp-Timestamp` and `Yallapp-Signature`, HMAC-SHA256 keyed with the license key in
 * capitals, 5 minutes at most), over `yallapp-site-order-status:<timestamp>:<the raw body>`, so a
 * signature for one request is never one for the other. The order moves through
 * `WC_Order::update_status()`, as in wp-admin: WooCommerce's hooks run, its emails go to the
 * customer as they would there, and its note says who changed it. Its change is sent to Yallapp
 * again as any change is (Site_Orders).
 */
class Site_Order_Status {

	/**
	 * What is signed, before the timestamp.
	 */
	const PREFIX = 'yallapp-site-order-status:';

	/**
	 * The statuses an order may be moved to from Yallapp Business.
	 */
	const TARGETS = array( 'processing', 'on-hold', 'completed', 'cancelled' );

	/**
	 * The statuses an order is never moved from here: refunded (its money went back), and
	 * what isn't an order (a draft of the checkout block, the trash).
	 */
	const FROZEN = array( 'refunded', 'checkout-draft', 'trash' );

	/**
	 * The signature of a body.
	 *
	 * @param string $key       License key.
	 * @param int    $timestamp Unix time in seconds.
	 * @param string $raw       The body as sent.
	 * @return string
	 */
	public static function sign( $key, $timestamp, $raw ) {
		return Paid_Order_Request::sign( $key, $timestamp, $raw, self::PREFIX );
	}

	/**
	 * Whether the request is Yallapp's (Paid_Order_Request::verify, with this request's prefix).
	 *
	 * @param string $key       The saved license key ('' when none).
	 * @param mixed  $timestamp The `Yallapp-Timestamp` header.
	 * @param mixed  $signature The `Yallapp-Signature` header.
	 * @param mixed  $raw       The body as received.
	 * @param int    $now       Unix time now.
	 * @return bool
	 */
	public static function verify( $key, $timestamp, $signature, $raw, $now ) {
		return Paid_Order_Request::verify( $key, $timestamp, $signature, $raw, $now, self::PREFIX );
	}

	/**
	 * The request's fields, checked: null when one is missing or wrong. Pure.
	 *
	 * @param mixed $data Decoded body.
	 * @return array{order_id: int, status: string, by: string}|null
	 */
	public static function parse( $data ) {
		if ( ! is_array( $data ) ) {
			return null;
		}
		$id     = $data['order_id'] ?? null;
		$status = is_string( $data['status'] ?? null ) ? (string) preg_replace( '/^wc-/', '', $data['status'] ) : '';
		if ( ! is_int( $id ) || $id < 1 || ! in_array( $status, self::TARGETS, true ) ) {
			return null;
		}
		$by = is_string( $data['by'] ?? null ) ? trim( (string) preg_replace( '/\s+/u', ' ', wp_strip_all_tags( $data['by'] ) ) ) : '';
		$by = function_exists( 'mb_substr' ) ? mb_substr( $by, 0, 80 ) : substr( $by, 0, 80 );
		return array(
			'order_id' => $id,
			'status'   => $status,
			'by'       => $by,
		);
	}

	/**
	 * The order note: who changed it, from where (WooCommerce adds "Order status changed from …
	 * to …" after it). Pure.
	 *
	 * @param string $by The person's name ('' when Yallapp didn't send one).
	 * @return string
	 */
	public static function note( $by ) {
		$by = trim( (string) $by );
		if ( '' === $by ) {
			return __( 'Changed from Yallapp Business.', 'yallapp' );
		}
		/* translators: %s: the name of the person who changed the order's status. */
		return sprintf( __( 'Changed from Yallapp Business by %s.', 'yallapp' ), $by );
	}

	/**
	 * Moves the order (a `WC_Order`, or anything with its `get_status` and `update_status`):
	 * `changed` false when it already has that status, an error code when it can't move.
	 *
	 * @param object $order   Order.
	 * @param array  $request Site_Order_Status::parse().
	 * @return array{changed: bool, from: string}|string `invalid_status` when it can't move from where it is, `not_changed` when WooCommerce couldn't save it.
	 */
	public static function apply( $order, array $request ) {
		$from = (string) preg_replace( '/^wc-/', '', (string) $order->get_status() );
		if ( in_array( $from, self::FROZEN, true ) || ! in_array( $request['status'], self::TARGETS, true ) ) {
			return 'invalid_status';
		}
		if ( $from === $request['status'] ) {
			return array(
				'changed' => false,
				'from'    => $from,
			);
		}
		// As wp-admin does (`manual`): WooCommerce's hooks and emails, and its note with ours.
		if ( false === $order->update_status( $request['status'], self::note( $request['by'] ), true ) ) {
			return 'not_changed';
		}
		return array(
			'changed' => true,
			'from'    => $from,
		);
	}
}
