<?php
/**
 * Razorpay, through Payment Links (Razorpay's hosted page: no script on our
 * pages), with the Key ID and Key Secret.
 *
 * start(): POST /v1/payment_links (amount in the smallest unit, reference_id
 * = our order, callback to pay/return/razorpay).
 * confirm(): the callback's razorpay_signature is HMAC-SHA256 of
 * "link_id|reference_id|status|payment_id" with the Key Secret; then the
 * payment is read from the API (captured, same amount and currency).
 * webhook(): X-Razorpay-Signature is HMAC-SHA256 of the raw body with the
 * webhook secret; payment_link.paid pays the order, refund.processed marks it
 * refunded when the whole amount went back.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use WP_Error;
use WP_REST_Request;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;
use YallaExams\Models\Order;

defined( 'ABSPATH' ) || exit;

final class Gateway_Razorpay extends Gateway {

	const KEY       = 'razorpay';
	const API       = 'https://api.razorpay.com/v1';
	const EXAM_KEYS = array(
		'on'       => 'razorpay_on',
		'amount'   => 'exam_razorpay_amount',
		'currency' => 'exam_razorpay_currency',
		'message'  => 'exam_razorpay_message',
	);

	public function name() {
		return 'Razorpay';
	}

	private static function key_id() {
		return trim( (string) Settings::get( 'razorpay_key_id', '' ) );
	}

	private static function secret() {
		return trim( (string) Settings::get( 'razorpay_key_secret', '' ) );
	}

	public function ready() {
		return 0 === strpos( self::key_id(), 'rzp_' ) && '' !== self::secret();
	}

	public function hosts() {
		return array( 'rzp.io', 'razorpay.me', 'pages.razorpay.com', 'api.razorpay.com' );
	}

	private function call( $method, $path, $json = null ) {
		$args = array( 'headers' => array( 'Authorization' => Http::basic( self::key_id(), self::secret() ) ) );
		if ( null !== $json ) {
			$args['json'] = $json;
		}
		return Http::json( 'Razorpay', $method, self::API . $path, $args );
	}

	public function test() {
		if ( ! $this->ready() ) {
			return new WP_Error( 'yalla_exams_gateway', $this->missing() );
		}
		$res = $this->call( 'GET', '/payment_links?count=1' );
		return is_wp_error( $res ) ? $res : true;
	}

	/** Our order's reference at Razorpay. */
	public static function reference( array $order ) {
		return 'ye-' . (int) $order['id'] . '-' . substr( md5( (string) ( $order['meta']['key'] ?? '' ) ), 0, 8 );
	}

	/**
	 * The payment link body.
	 *
	 * @param array  $order Order.
	 * @param array  $item  Item.
	 * @param string $back  Callback address.
	 * @return array
	 */
	public static function link_body( array $order, array $item, $back ) {
		$body = array(
			'amount'          => Money::to_minor( $order['amount'], $order['currency'] ),
			'currency'        => (string) $order['currency'],
			'accept_partial'  => false,
			'reference_id'    => self::reference( $order ),
			'description'     => mb_substr( (string) $item['title'], 0, 2048 ),
			'notify'          => array(
				'sms'   => false,
				'email' => false,
			),
			'reminder_enable' => false,
			'callback_url'    => $back,
			'callback_method' => 'get',
			'notes'           => array(
				'yalla_order' => (string) $order['id'],
				'exam'        => (string) $item['exam_id'],
			),
		);
		if ( ! empty( $item['email'] ) ) {
			$body['customer'] = array_filter(
				array(
					'name'  => mb_substr( (string) ( $item['name'] ?? '' ), 0, 100 ),
					'email' => (string) $item['email'],
				),
				'strlen'
			);
		}
		return $body;
	}

	public function start( array $order, array $item, $back, $cancel ) {
		if ( ! $this->ready() ) {
			return new WP_Error( 'yalla_exams_gateway', $this->missing() );
		}
		$res = $this->call( 'POST', '/payment_links', self::link_body( $order, $item, $back ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		if ( empty( $res['short_url'] ) || empty( $res['id'] ) ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'Razorpay didn’t open a checkout page.', 'yalla-exams' ) );
		}
		return array(
			'url'         => (string) $res['short_url'],
			'external_id' => (string) $res['id'],
		);
	}

	/**
	 * Checks the callback signature.
	 *
	 * @param array  $q      Callback query.
	 * @param string $secret Key secret.
	 * @return bool
	 */
	public static function verify_callback( array $q, $secret ) {
		$parts = array();
		foreach ( array( 'razorpay_payment_link_id', 'razorpay_payment_link_reference_id', 'razorpay_payment_link_status', 'razorpay_payment_id' ) as $k ) {
			$parts[] = isset( $q[ $k ] ) ? (string) $q[ $k ] : '';
		}
		if ( '' === (string) $secret || in_array( '', array( $parts[0], $parts[3] ), true ) ) {
			return false;
		}
		return self::same( hash_hmac( 'sha256', implode( '|', $parts ), (string) $secret ), (string) ( $q['razorpay_signature'] ?? '' ) );
	}

	/** Checks a webhook signature. */
	public static function verify_webhook( $body, $sig, $secret ) {
		return '' !== (string) $secret && self::same( hash_hmac( 'sha256', (string) $body, (string) $secret ), (string) $sig );
	}

	public function confirm( array $order, array $query ) {
		if ( ! self::verify_callback( $query, self::secret() ) ) {
			return new WP_Error( 'yalla_exams_signature', __( 'The payment couldn’t be checked. If you paid, it will show up in a few minutes.', 'yalla-exams' ) );
		}
		if ( (string) $query['razorpay_payment_link_id'] !== (string) $order['external_id'] || (string) ( $query['razorpay_payment_link_reference_id'] ?? '' ) !== self::reference( $order ) ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'This payment is for another order.', 'yalla-exams' ) );
		}
		$pid = preg_replace( '/[^A-Za-z0-9_]/', '', (string) $query['razorpay_payment_id'] );
		$p   = $this->call( 'GET', '/payments/' . rawurlencode( $pid ) );
		if ( is_wp_error( $p ) ) {
			return $p;
		}
		$cur = Money::code( $p['currency'] ?? '' );
		return array(
			'external_id' => $pid,
			'amount'      => Money::from_minor( (int) ( $p['amount'] ?? 0 ), $cur ),
			'currency'    => $cur,
			'paid'        => 'captured' === ( $p['status'] ?? '' ),
			'meta'        => array( 'razorpay_link' => (string) $order['external_id'] ),
		);
	}

	public function webhook( WP_REST_Request $r ) {
		$body = (string) $r->get_body();
		if ( ! self::verify_webhook( $body, (string) $r->get_header( 'x_razorpay_signature' ), trim( (string) Settings::get( 'razorpay_webhook_secret', '' ) ) ) ) {
			return new WP_Error( 'yalla_exams_signature', __( 'The signature doesn’t match.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		return self::read_event( json_decode( $body, true ) );
	}

	/**
	 * What a (verified) event means for an order.
	 *
	 * @param mixed $e Event.
	 * @return array|null
	 */
	public static function read_event( $e ) {
		if ( ! is_array( $e ) || empty( $e['event'] ) ) {
			return null;
		}
		$pay = (array) ( $e['payload']['payment']['entity'] ?? array() );
		switch ( $e['event'] ) {
			case 'payment_link.paid':
				$link = (array) ( $e['payload']['payment_link']['entity'] ?? array() );
				$oid  = (int) ( $link['notes']['yalla_order'] ?? 0 );
				if ( ! $oid || 'captured' !== ( $pay['status'] ?? '' ) ) {
					return null;
				}
				$cur = Money::code( $pay['currency'] ?? '' );
				return array(
					'event'       => 'paid',
					'order_id'    => $oid,
					'external_id' => (string) ( $pay['id'] ?? '' ),
					'amount'      => Money::from_minor( (int) ( $pay['amount'] ?? 0 ), $cur ),
					'currency'    => $cur,
					'meta'        => array( 'razorpay_link' => (string) ( $link['id'] ?? '' ) ),
				);
			case 'refund.processed':
			case 'payment.refunded':
				$pid   = (string) ( $pay['id'] ?? ( $e['payload']['refund']['entity']['payment_id'] ?? '' ) );
				$order = '' !== $pid ? Order::by_external( self::KEY, $pid ) : null;
				if ( ! $order || ( isset( $pay['amount_refunded'], $pay['amount'] ) && (int) $pay['amount_refunded'] < (int) $pay['amount'] ) ) {
					return null;
				}
				return array(
					'event'       => 'refunded',
					'order_id'    => (int) $order['id'],
					'external_id' => $pid,
					'amount'      => 0,
					'currency'    => '',
					'meta'        => array(),
				);
		}
		return null;
	}
}
