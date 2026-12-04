<?php
/**
 * PayPal Checkout (Orders API v2), with the REST app's client ID and secret.
 *
 * start(): POST /v2/checkout/orders (intent CAPTURE, custom_id = our order)
 * with a PayPal-Request-Id per order; the buyer approves on PayPal's page.
 * confirm(): the server captures the order (POST …/capture) and checks the
 * capture's amount and currency against our order.
 * webhook(): PayPal's own check (POST /v1/notifications/verify-webhook-signature
 * with the transmission headers and the webhook ID from Settings);
 * PAYMENT.CAPTURE.COMPLETED pays the order, PAYMENT.CAPTURE.REFUNDED and
 * PAYMENT.CAPTURE.REVERSED mark it refunded, CHECKOUT.ORDER.APPROVED captures.
 *
 * Sandbox or live comes from Settings › Integrations › PayPal › Mode.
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

final class Gateway_Paypal extends Gateway {

	const KEY       = 'paypal';
	const EXAM_KEYS = array(
		'on'       => 'paypal_on',
		'amount'   => 'exam_paypal_amount',
		'currency' => 'exam_paypal_currency',
		'message'  => 'exam_paypal_message',
	);

	/** Currencies PayPal takes. */
	const CURRENCIES = array( 'AUD', 'BRL', 'CAD', 'CNY', 'CZK', 'DKK', 'EUR', 'HKD', 'HUF', 'ILS', 'JPY', 'MYR', 'MXN', 'TWD', 'NZD', 'NOK', 'PHP', 'PLN', 'GBP', 'SGD', 'SEK', 'CHF', 'THB', 'USD' );

	public function name() {
		return 'PayPal';
	}

	private static function client() {
		return trim( (string) Settings::get( 'paypal_client_id', '' ) );
	}

	private static function secret() {
		return trim( (string) Settings::get( 'paypal_secret', '' ) );
	}

	public static function sandbox() {
		return 'sandbox' === Settings::get( 'paypal_mode', 'live' );
	}

	public static function base() {
		return self::sandbox() ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
	}

	public function ready() {
		return '' !== self::client() && '' !== self::secret();
	}

	public function hosts() {
		return array( 'www.paypal.com', 'www.sandbox.paypal.com', 'paypal.com' );
	}

	/** An access token (client credentials), cached for its life. */
	private static function token() {
		$cache = 'yalla_exams_pp_' . md5( self::client() . '|' . self::base() );
		$hit   = get_transient( $cache );
		if ( is_string( $hit ) && '' !== $hit ) {
			return $hit;
		}
		$res = Http::json(
			'PayPal',
			'POST',
			self::base() . '/v1/oauth2/token',
			array(
				'headers' => array( 'Authorization' => Http::basic( self::client(), self::secret() ) ),
				'form'    => array( 'grant_type' => 'client_credentials' ),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		if ( empty( $res['access_token'] ) ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'PayPal didn’t give an access token. Check the client ID and secret.', 'yalla-exams' ) );
		}
		set_transient( $cache, (string) $res['access_token'], max( 60, (int) ( $res['expires_in'] ?? 3600 ) - 120 ) );
		return (string) $res['access_token'];
	}

	private function call( $method, $path, $json = null, $request_id = '' ) {
		$token = self::token();
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		$args = array(
			'headers' => array(
				'Authorization' => 'Bearer ' . $token,
				'Prefer'        => 'return=representation',
			),
		);
		if ( null !== $json ) {
			$args['json'] = $json;
		}
		if ( '' !== $request_id ) {
			$args['headers']['PayPal-Request-Id'] = $request_id;
		}
		return Http::json( 'PayPal', $method, self::base() . $path, $args );
	}

	public function test() {
		if ( ! $this->ready() ) {
			return new WP_Error( 'yalla_exams_gateway', $this->missing() );
		}
		delete_transient( 'yalla_exams_pp_' . md5( self::client() . '|' . self::base() ) );
		$t = self::token();
		return is_wp_error( $t ) ? $t : true;
	}

	/**
	 * The order body.
	 *
	 * @param array  $order  Our order.
	 * @param array  $item   Item.
	 * @param string $back   Return address.
	 * @param string $cancel Cancel address.
	 * @return array
	 */
	public static function order_body( array $order, array $item, $back, $cancel ) {
		return array(
			'intent'         => 'CAPTURE',
			'purchase_units' => array(
				array(
					'reference_id' => 'yalla-exams-' . (int) $order['id'],
					'custom_id'    => (string) $order['id'],
					'description'  => mb_substr( (string) $item['title'], 0, 127 ),
					'amount'       => array(
						'currency_code' => (string) $order['currency'],
						'value'         => Money::plain( $order['amount'], $order['currency'] ),
					),
				),
			),
			'payment_source' => array(
				'paypal' => array(
					'experience_context' => array(
						'brand_name'          => mb_substr( wp_strip_all_tags( get_bloginfo( 'name' ) ), 0, 127 ),
						'user_action'         => 'PAY_NOW',
						'shipping_preference' => 'NO_SHIPPING',
						'return_url'          => $back,
						'cancel_url'          => $cancel,
					),
				),
			),
		);
	}

	public function start( array $order, array $item, $back, $cancel ) {
		if ( ! $this->ready() ) {
			return new WP_Error( 'yalla_exams_gateway', $this->missing() );
		}
		if ( ! in_array( $order['currency'], self::CURRENCIES, true ) ) {
			/* translators: %s: currency code */
			return new WP_Error( 'yalla_exams_currency', sprintf( __( 'PayPal doesn’t take %s. Choose another currency for PayPal on the exam.', 'yalla-exams' ), $order['currency'] ) );
		}
		$res = $this->call( 'POST', '/v2/checkout/orders', self::order_body( $order, $item, $back, $cancel ), 'yalla-exams-' . (int) $order['id'] . '-' . md5( (string) $order['amount'] . $order['currency'] ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$url = '';
		foreach ( (array) ( $res['links'] ?? array() ) as $l ) {
			if ( is_array( $l ) && in_array( $l['rel'] ?? '', array( 'payer-action', 'approve' ), true ) ) {
				$url = (string) $l['href'];
			}
		}
		if ( '' === $url || empty( $res['id'] ) ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'PayPal didn’t open a checkout page.', 'yalla-exams' ) );
		}
		return array(
			'url'         => $url,
			'external_id' => (string) $res['id'],
		);
	}

	/**
	 * The completed capture in a PayPal order, as our result.
	 *
	 * @param array $po    PayPal order (after capture).
	 * @param array $order Our order.
	 * @return array|WP_Error
	 */
	public static function from_order( array $po, array $order ) {
		$unit = $po['purchase_units'][0] ?? array();
		if ( (string) ( $unit['custom_id'] ?? '' ) !== (string) $order['id'] && (string) ( $unit['reference_id'] ?? '' ) !== 'yalla-exams-' . (int) $order['id'] ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'This payment is for another order.', 'yalla-exams' ) );
		}
		$cap = $unit['payments']['captures'][0] ?? null;
		if ( ! is_array( $cap ) ) {
			return array(
				'external_id' => (string) ( $po['id'] ?? '' ),
				'amount'      => 0,
				'currency'    => '',
				'paid'        => false,
				'meta'        => array(),
			);
		}
		return array(
			'external_id' => (string) ( $po['id'] ?? '' ),
			'amount'      => (float) ( $cap['amount']['value'] ?? 0 ),
			'currency'    => Money::code( $cap['amount']['currency_code'] ?? '' ),
			'paid'        => 'COMPLETED' === ( $cap['status'] ?? '' ),
			'meta'        => array( 'paypal_capture' => (string) ( $cap['id'] ?? '' ) ),
		);
	}

	public function confirm( array $order, array $query ) {
		$id = preg_replace( '/[^A-Za-z0-9]/', '', (string) ( $query['token'] ?? '' ) );
		if ( '' === $id || $id !== (string) $order['external_id'] ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'This payment is for another order.', 'yalla-exams' ) );
		}
		return $this->capture( $order, $id );
	}

	/** Captures an approved PayPal order (or reads it when it was captured before). */
	private function capture( array $order, $id ) {
		$res = $this->call( 'POST', '/v2/checkout/orders/' . rawurlencode( $id ) . '/capture', new \stdClass(), 'yalla-exams-capture-' . (int) $order['id'] );
		if ( is_wp_error( $res ) && 422 === (int) ( $res->get_error_data()['status'] ?? 0 ) ) {
			$res = $this->call( 'GET', '/v2/checkout/orders/' . rawurlencode( $id ) );
		}
		return is_wp_error( $res ) ? $res : self::from_order( $res, $order );
	}

	/**
	 * The body PayPal's verify-webhook-signature call takes.
	 *
	 * @param WP_REST_Request $r          Request.
	 * @param string          $webhook_id Webhook ID.
	 * @return array|null Null when a header is missing.
	 */
	public static function verify_body( WP_REST_Request $r, $webhook_id ) {
		$h     = array(
			'auth_algo'         => (string) $r->get_header( 'paypal_auth_algo' ),
			'cert_url'          => (string) $r->get_header( 'paypal_cert_url' ),
			'transmission_id'   => (string) $r->get_header( 'paypal_transmission_id' ),
			'transmission_sig'  => (string) $r->get_header( 'paypal_transmission_sig' ),
			'transmission_time' => (string) $r->get_header( 'paypal_transmission_time' ),
		);
		$event = json_decode( (string) $r->get_body(), true );
		if ( in_array( '', $h, true ) || '' === (string) $webhook_id || ! is_array( $event ) ) {
			return null;
		}
		return array_merge(
			$h,
			array(
				'webhook_id'    => (string) $webhook_id,
				'webhook_event' => $event,
			)
		);
	}

	public function webhook( WP_REST_Request $r ) {
		$bad  = new WP_Error( 'yalla_exams_signature', __( 'The signature doesn’t match.', 'yalla-exams' ), array( 'status' => 400 ) );
		$body = self::verify_body( $r, trim( (string) Settings::get( 'paypal_webhook_id', '' ) ) );
		if ( ! $body || ! $this->ready() ) {
			return $bad;
		}
		$res = $this->call( 'POST', '/v1/notifications/verify-webhook-signature', $body );
		if ( is_wp_error( $res ) || 'SUCCESS' !== ( $res['verification_status'] ?? '' ) ) {
			return $bad;
		}
		$e = $body['webhook_event'];
		$o = (array) ( $e['resource'] ?? array() );
		switch ( $e['event_type'] ?? '' ) {
			case 'CHECKOUT.ORDER.APPROVED':
				$oid   = (int) ( $o['purchase_units'][0]['custom_id'] ?? 0 );
				$order = $oid ? Order::get( $oid ) : null;
				if ( ! $order || 'pending' !== $order['status'] || (string) ( $o['id'] ?? '' ) !== (string) $order['external_id'] ) {
					return null;
				}
				$got = $this->capture( $order, (string) $o['id'] );
				if ( is_wp_error( $got ) || ! $got['paid'] ) {
					return null;
				}
				return array_merge(
					$got,
					array(
						'event'    => 'paid',
						'order_id' => $oid,
					)
				);
			case 'PAYMENT.CAPTURE.COMPLETED':
				$oid = (int) ( $o['custom_id'] ?? 0 );
				if ( ! $oid ) {
					return null;
				}
				return array(
					'event'       => 'paid',
					'order_id'    => $oid,
					'external_id' => (string) ( $o['supplementary_data']['related_ids']['order_id'] ?? '' ),
					'amount'      => (float) ( $o['amount']['value'] ?? 0 ),
					'currency'    => Money::code( $o['amount']['currency_code'] ?? '' ),
					'meta'        => array( 'paypal_capture' => (string) ( $o['id'] ?? '' ) ),
				);
			case 'PAYMENT.CAPTURE.REFUNDED':
			case 'PAYMENT.CAPTURE.REVERSED':
				$cap = 'PAYMENT.CAPTURE.REVERSED' === $e['event_type'] ? $o : $this->refunded_capture( $o );
				if ( ! $cap || ! in_array( $cap['status'] ?? '', array( 'REFUNDED', 'REVERSED' ), true ) ) {
					return null; // A part refund keeps access.
				}
				$oid = (int) ( $cap['custom_id'] ?? 0 );
				if ( ! $oid ) {
					$found = Orders::by_meta( self::KEY, 'paypal_capture', (string) ( $cap['id'] ?? '' ) );
					$oid   = $found ? (int) $found['id'] : 0;
				}
				return $oid ? array(
					'event'       => 'refunded',
					'order_id'    => $oid,
					'external_id' => '',
					'amount'      => 0,
					'currency'    => '',
					'meta'        => array(),
				) : null;
		}
		return null;
	}

	/** The capture a refund belongs to (its "up" link), as PayPal has it now, or null. */
	private function refunded_capture( array $refund ) {
		$id = self::capture_of( $refund );
		if ( '' === $id ) {
			return null;
		}
		$cap = $this->call( 'GET', '/v2/payments/captures/' . rawurlencode( $id ) );
		return is_array( $cap ) ? $cap : null;
	}

	/** The capture id in a refund's links, or ''. */
	public static function capture_of( array $refund ) {
		foreach ( (array) ( $refund['links'] ?? array() ) as $l ) {
			if ( is_array( $l ) && 'up' === ( $l['rel'] ?? '' ) && preg_match( '#/captures/([A-Za-z0-9]+)$#', (string) ( $l['href'] ?? '' ), $m ) ) {
				return $m[1];
			}
		}
		return '';
	}
}
