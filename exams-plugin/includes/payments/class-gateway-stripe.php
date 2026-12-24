<?php
/**
 * Stripe Checkout (hosted page), through the Stripe API with the secret key.
 *
 * start(): POST /v1/checkout/sessions (mode payment, one line for the exam,
 * client_reference_id = our order) with an Idempotency-Key per order. The
 * site's owner is the seller: Stripe's Managed Payments, on by default in some
 * new accounts, is turned off for the session (it refuses every exam without
 * a product tax code).
 * confirm(): GET the session; it must be paid, for our order, for the same
 * amount and currency.
 * webhook(): the Stripe-Signature header (t=…,v1=HMAC-SHA256 of "t.body"
 * with the endpoint's signing secret, five minutes' tolerance);
 * checkout.session.completed / async_payment_succeeded pay the order,
 * charge.refunded marks it refunded.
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

final class Gateway_Stripe extends Gateway {

	const KEY       = 'stripe';
	const API       = 'https://api.stripe.com/v1';
	const VERSION   = '2025-09-30.clover';
	const TOLERANCE = 300;
	const EXAM_KEYS = array(
		'on'       => 'stripe_on',
		'amount'   => 'exam_stripe_amount',
		'currency' => 'exam_stripe_currency',
		'message'  => 'exam_stripe_message',
	);

	public function name() {
		return __( 'Card (Stripe)', 'yalla-exams' );
	}

	private static function secret() {
		return trim( (string) Settings::get( 'stripe_secret_key', '' ) );
	}

	public function ready() {
		return (bool) preg_match( '/^(sk|rk)_(test|live)_/', self::secret() );
	}

	/** Is it in test mode (a test key)? */
	public static function test_mode() {
		return 0 === strpos( self::secret(), 'sk_test_' ) || 0 === strpos( self::secret(), 'rk_test_' );
	}

	public function hosts() {
		return array( 'checkout.stripe.com' );
	}

	private function call( $method, $path, $form = null, $idem = '', $version = '' ) {
		$args = array( 'headers' => array( 'Authorization' => 'Bearer ' . self::secret() ) );
		if ( null !== $form ) {
			$args['form'] = $form;
		}
		if ( '' !== $idem ) {
			$args['headers']['Idempotency-Key'] = $idem;
		}
		if ( '' !== $version ) {
			$args['headers']['Stripe-Version'] = $version;
		}
		return Http::json( 'Stripe', $method, self::API . $path, $args );
	}

	/**
	 * Opens a Checkout Session with Managed Payments off. Stripe reads that
	 * choice from its 2025-03-31 version on, so the request names a version,
	 * whatever the account's default is. An account Stripe doesn't let choose
	 * is asked once more without it, with a key of its own.
	 *
	 * @param array  $form Session form.
	 * @param string $idem Idempotency key.
	 * @return array|WP_Error
	 */
	private function open_session( array $form, $idem ) {
		$off = $form + array( 'managed_payments' => array( 'enabled' => 'false' ) );
		$res = $this->call( 'POST', '/checkout/sessions', $off, $idem, self::VERSION );
		$why = is_wp_error( $res ) ? (array) $res->get_error_data() : array();
		if ( 400 === (int) ( $why['status'] ?? 0 ) && 0 === strpos( (string) ( $why['param'] ?? '' ), 'managed_payments' ) ) {
			return $this->call( 'POST', '/checkout/sessions', $form, $idem . '-plain', self::VERSION );
		}
		return $res;
	}

	/**
	 * The Checkout Session form.
	 *
	 * @param array  $order  Order.
	 * @param array  $item   Item.
	 * @param string $back   Return address.
	 * @param string $cancel Cancel address.
	 * @return array
	 */
	public static function session_form( array $order, array $item, $back, $cancel ) {
		$form = array(
			'mode'                => 'payment',
			'client_reference_id' => (string) $order['id'],
			'success_url'         => add_query_arg( 'session_id', '{CHECKOUT_SESSION_ID}', $back ),
			'cancel_url'          => $cancel,
			'line_items'          => array(
				array(
					'quantity'   => 1,
					'price_data' => array(
						'currency'     => strtolower( (string) $order['currency'] ),
						'unit_amount'  => Money::to_minor( $order['amount'], $order['currency'] ),
						'product_data' => array( 'name' => mb_substr( (string) $item['title'], 0, 250 ) ),
					),
				),
			),
			'metadata'            => array(
				'yalla_order' => (string) $order['id'],
				'exam'        => (string) $item['exam_id'],
			),
			'payment_intent_data' => array(
				'metadata' => array(
					'yalla_order' => (string) $order['id'],
					'exam'        => (string) $item['exam_id'],
				),
			),
		);
		if ( ! empty( $item['email'] ) && is_email( $item['email'] ) ) {
			$form['customer_email'] = (string) $item['email'];
		}
		// Stripe takes the placeholder literally: keep the braces unescaped.
		$form['success_url'] = str_replace( array( '%7B', '%7D' ), array( '{', '}' ), $form['success_url'] );
		return $form;
	}

	public function start( array $order, array $item, $back, $cancel ) {
		if ( ! $this->ready() ) {
			return new WP_Error( 'yalla_exams_gateway', $this->missing() );
		}
		$res = $this->open_session( self::session_form( $order, $item, $back, $cancel ), 'yalla-exams-order-' . (int) $order['id'] . '-' . md5( (string) $order['amount'] . $order['currency'] ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		if ( empty( $res['url'] ) || empty( $res['id'] ) ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'Stripe didn’t open a checkout page.', 'yalla-exams' ) );
		}
		return array(
			'url'         => (string) $res['url'],
			'external_id' => (string) $res['id'],
		);
	}

	public function test() {
		if ( ! $this->ready() ) {
			return new WP_Error( 'yalla_exams_gateway', $this->missing() );
		}
		$res = $this->call( 'GET', '/checkout/sessions?limit=1' );
		return is_wp_error( $res ) ? $res : true;
	}

	/**
	 * What a session says about our order.
	 *
	 * @param array $s     Session object.
	 * @param array $order Order (its id is checked).
	 * @return array|WP_Error
	 */
	public static function from_session( array $s, array $order ) {
		if ( (string) ( $s['client_reference_id'] ?? '' ) !== (string) $order['id'] ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'This payment is for another order.', 'yalla-exams' ) );
		}
		$cur = Money::code( $s['currency'] ?? '' );
		return array(
			'external_id' => ! empty( $s['payment_intent'] ) && is_string( $s['payment_intent'] ) ? (string) $s['payment_intent'] : (string) $s['id'],
			'amount'      => Money::from_minor( (int) ( $s['amount_total'] ?? 0 ), $cur ),
			'currency'    => $cur,
			'paid'        => 'paid' === ( $s['payment_status'] ?? '' ),
			'meta'        => array( 'stripe_session' => (string) ( $s['id'] ?? '' ) ),
		);
	}

	public function confirm( array $order, array $query ) {
		$sid = preg_replace( '/[^A-Za-z0-9_]/', '', (string) ( $query['session_id'] ?? '' ) );
		$own = (string) ( $order['meta']['stripe_session'] ?? $order['external_id'] );
		if ( '' === $sid || ( 0 === strpos( $own, 'cs_' ) && $sid !== $own ) ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'This payment is for another order.', 'yalla-exams' ) );
		}
		$res = $this->call( 'GET', '/checkout/sessions/' . rawurlencode( $sid ) );
		return is_wp_error( $res ) ? $res : self::from_session( $res, $order );
	}

	/**
	 * Checks a Stripe-Signature header.
	 *
	 * @param string $payload Raw body.
	 * @param string $header  Stripe-Signature.
	 * @param string $secret  Endpoint signing secret (whsec_…).
	 * @param int    $now     Unix time.
	 * @return bool
	 */
	public static function verify( $payload, $header, $secret, $now ) {
		if ( '' === (string) $secret || '' === (string) $header ) {
			return false;
		}
		$t    = 0;
		$sigs = array();
		foreach ( explode( ',', (string) $header ) as $part ) {
			$kv = explode( '=', trim( $part ), 2 );
			if ( 2 !== count( $kv ) ) {
				continue;
			}
			if ( 't' === $kv[0] ) {
				$t = (int) $kv[1];
			} elseif ( 'v1' === $kv[0] ) {
				$sigs[] = $kv[1];
			}
		}
		if ( ! $t || ! $sigs || abs( (int) $now - $t ) > self::TOLERANCE ) {
			return false;
		}
		$want = hash_hmac( 'sha256', $t . '.' . $payload, (string) $secret );
		foreach ( $sigs as $s ) {
			if ( self::same( $want, $s ) ) {
				return true;
			}
		}
		return false;
	}

	public function webhook( WP_REST_Request $r ) {
		$body = (string) $r->get_body();
		if ( ! self::verify( $body, (string) $r->get_header( 'stripe_signature' ), trim( (string) Settings::get( 'stripe_webhook_secret', '' ) ), time() ) ) {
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
		if ( ! is_array( $e ) || ! isset( $e['type'], $e['data']['object'] ) ) {
			return null;
		}
		$o = (array) $e['data']['object'];
		switch ( $e['type'] ) {
			case 'checkout.session.completed':
			case 'checkout.session.async_payment_succeeded':
				$oid = (int) ( $o['client_reference_id'] ?? 0 );
				if ( ! $oid || 'paid' !== ( $o['payment_status'] ?? '' ) ) {
					return null;
				}
				$cur = Money::code( $o['currency'] ?? '' );
				return array(
					'event'       => 'paid',
					'order_id'    => $oid,
					'external_id' => ! empty( $o['payment_intent'] ) && is_string( $o['payment_intent'] ) ? (string) $o['payment_intent'] : (string) $o['id'],
					'amount'      => Money::from_minor( (int) ( $o['amount_total'] ?? 0 ), $cur ),
					'currency'    => $cur,
					'meta'        => array( 'stripe_session' => (string) $o['id'] ),
				);
			case 'checkout.session.async_payment_failed':
				return array(
					'event'       => 'failed',
					'order_id'    => (int) ( $o['client_reference_id'] ?? 0 ),
					'external_id' => (string) ( $o['id'] ?? '' ),
					'amount'      => 0,
					'currency'    => '',
					'meta'        => array(),
				);
			case 'charge.refunded':
				$pi    = (string) ( $o['payment_intent'] ?? '' );
				$order = '' !== $pi ? Order::by_external( self::KEY, $pi ) : null;
				if ( ! $order || empty( $o['refunded'] ) ) {
					return null; // A part refund keeps access.
				}
				return array(
					'event'       => 'refunded',
					'order_id'    => (int) $order['id'],
					'external_id' => $pi,
					'amount'      => 0,
					'currency'    => '',
					'meta'        => array(),
				);
		}
		return null;
	}
}
