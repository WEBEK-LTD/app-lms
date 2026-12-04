<?php
/**
 * A payment gateway that takes the money on its own hosted page.
 *
 * The flow is the same for each one:
 * 1. start(): the server creates the payment at the gateway for the amount
 *    the exam costs (never an amount from the browser) and gets the address
 *    of the gateway's page;
 * 2. the buyer pays there and comes back to pay/return/{gateway};
 * 3. confirm(): the server asks the gateway what was paid and checks the
 *    amount and currency against the order;
 * 4. webhook(): the gateway's signed notice does the same if the buyer never
 *    comes back, and reports refunds.
 * Orders::paid() makes 3 and 4 safe to run twice.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

abstract class Gateway {

	/** Key (stripe, paypal, razorpay): the order's provider. */
	const KEY = '';

	/** Per-exam keys: on, amount, currency, message. */
	const EXAM_KEYS = array();

	/** Name on screens. */
	abstract public function name();

	/** Is it set up (its keys saved)? */
	abstract public function ready();

	/**
	 * Creates the payment at the gateway.
	 *
	 * @param array  $order  Order row.
	 * @param array  $item   What is sold: title, exam_id, email, name.
	 * @param string $back   Return address (pay/return/{key}?order=…&k=…).
	 * @param string $cancel Address when the buyer cancels.
	 * @return array{url:string,external_id:string}|WP_Error
	 */
	abstract public function start( array $order, array $item, $back, $cancel );

	/**
	 * Asks the gateway what was paid when the buyer comes back.
	 *
	 * @param array $order Order row.
	 * @param array $query The return address's query.
	 * @return array{external_id:string,amount:float,currency:string,paid:bool,meta:array}|WP_Error
	 */
	abstract public function confirm( array $order, array $query );

	/**
	 * Reads and checks a webhook notice.
	 *
	 * @param WP_REST_Request $r Request (raw body and headers).
	 * @return array|null|WP_Error array{event:paid|refunded|failed, order_id:int, external_id:string, amount:float, currency:string, meta:array};
	 *                            null when the notice is about something else; WP_Error when its signature fails.
	 */
	abstract public function webhook( WP_REST_Request $r );

	/**
	 * Checks the saved keys with one harmless call.
	 *
	 * @return true|WP_Error
	 */
	public function test() {
		return $this->ready() ? true : new WP_Error( 'yalla_exams_gateway', $this->missing() );
	}

	/** Where the gateway sends its notices (to paste in its dashboard). */
	public function webhook_url() {
		return \YallaExams\Core\Rest::url( 'pay/webhook/' . static::KEY );
	}

	/** Hosts start() may send the buyer to. */
	public function hosts() {
		return array();
	}

	/** Why it isn't ready. */
	public function missing() {
		/* translators: %s: gateway name */
		return sprintf( __( 'Add the %s keys in Exam settings › Integrations first.', 'yalla-exams' ), $this->name() );
	}

	/** Constant-time comparison of two signatures. */
	protected static function same( $a, $b ) {
		return is_string( $a ) && is_string( $b ) && '' !== $a && hash_equals( $a, $b );
	}

	/** A "paid amount differs" error. */
	protected static function mismatch() {
		return new WP_Error( 'yalla_exams_amount', __( 'The amount paid doesn’t match the price.', 'yalla-exams' ) );
	}
}
