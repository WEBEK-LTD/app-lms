<?php
/**
 * Order handling for paid exams, on top of Models\Order.
 *
 * - open(): one pending order per buyer, exam and gateway is reused for two
 *   hours (a second click doesn't make a second order), with a random key
 *   that the return address must carry.
 * - paid(): checks the amount and currency the gateway reports against the
 *   order (which was priced on the server), then moves the order to "paid"
 *   with one conditional UPDATE, so a return and a webhook arriving together
 *   pay it once. Running it again does nothing.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use WP_Error;
use YallaExams\Models\Attempt;
use YallaExams\Models\Order;

defined( 'ABSPATH' ) || exit;

final class Orders {

	/**
	 * A pending order for this buyer, exam and gateway (reused when recent).
	 *
	 * @param int    $exam_id  Exam.
	 * @param int    $user_id  Buyer.
	 * @param string $provider Gateway key.
	 * @param array  $price    Paywall::price() row: amount, currency, terms, period, unit, attempts.
	 * @param int    $attempt  Attempt being paid for (pay after), or 0.
	 * @return array Order row.
	 */
	public static function open( $exam_id, $user_id, $provider, array $price, $attempt = 0 ) {
		foreach ( Order::where(
			array(
				'exam_id'  => (int) $exam_id,
				'user_id'  => (int) $user_id,
				'provider' => (string) $provider,
				'status'   => 'pending',
			),
			'id',
			'DESC',
			5
		) as $o ) {
			$fresh = strtotime( $o['created_at'] . ' UTC' ) > time() - 2 * HOUR_IN_SECONDS;
			if ( $fresh && Money::same( $o['amount'], $price['amount'], $price['currency'] ) && $o['currency'] === $price['currency'] && $o['terms'] === $price['terms'] && (int) ( $o['meta']['attempt'] ?? 0 ) === (int) $attempt ) {
				return $o;
			}
		}
		$u  = $user_id ? get_userdata( (int) $user_id ) : null;
		$id = Order::create(
			array(
				'exam_id'  => (int) $exam_id,
				'user_id'  => (int) $user_id,
				'email'    => $u ? (string) $u->user_email : '',
				'name'     => $u ? (string) $u->display_name : '',
				'provider' => (string) $provider,
				'amount'   => Money::round( $price['amount'], $price['currency'] ),
				'currency' => (string) $price['currency'],
				'terms'    => (string) $price['terms'],
				'status'   => 'pending',
				'meta'     => array(
					'key'      => wp_generate_password( 24, false, false ),
					'attempt'  => (int) $attempt,
					'period'   => (int) $price['period'],
					'unit'     => (string) $price['unit'],
					'attempts' => (int) $price['attempts'],
				),
			)
		);
		return Order::get( $id );
	}

	/** Does a return address's key belong to the order? */
	public static function key_ok( array $order, $key ) {
		$own = (string) ( $order['meta']['key'] ?? '' );
		return '' !== $own && is_string( $key ) && hash_equals( $own, $key );
	}

	/** When a period order ends, from now. */
	public static function period_end( $n, $unit ) {
		$n    = max( 1, (int) $n );
		$unit = in_array( $unit, array( 'day', 'week', 'month', 'year' ), true ) ? $unit : 'month';
		return gmdate( 'Y-m-d H:i:s', strtotime( '+' . $n . ' ' . $unit, time() ) );
	}

	/**
	 * Marks an order paid after the gateway confirmed it.
	 *
	 * @param int    $order_id    Order.
	 * @param string $external_id Gateway's payment id.
	 * @param float  $amount      Amount the gateway reports.
	 * @param string $currency    Currency the gateway reports.
	 * @param array  $meta        More to keep.
	 * @return true|WP_Error True also when it was paid before (nothing done twice).
	 */
	public static function paid( $order_id, $external_id, $amount, $currency, array $meta = array() ) {
		global $wpdb;
		$order = Order::get( (int) $order_id );
		if ( ! $order ) {
			return new WP_Error( 'yalla_exams_order', __( 'This order doesn’t exist.', 'yalla-exams' ) );
		}
		if ( in_array( $order['status'], array( 'paid', 'used' ), true ) ) {
			return true;
		}
		if ( 'refunded' === $order['status'] ) {
			return new WP_Error( 'yalla_exams_order', __( 'This order was refunded.', 'yalla-exams' ) );
		}
		if ( Money::code( $currency ) !== $order['currency'] || ! Money::same( $amount, $order['amount'], $order['currency'] ) ) {
			Order::set_status(
				$order['id'],
				'failed',
				array(
					'meta' => array_merge(
						$order['meta'],
						array(
							'error'    => 'amount',
							'reported' => Money::plain( $amount, $order['currency'] ) . ' ' . Money::code( $currency ),
						)
					),
				)
			);
			return new WP_Error( 'yalla_exams_amount', __( 'The amount paid doesn’t match the price, so access wasn’t given. Contact the site owner.', 'yalla-exams' ) );
		}
		$now = current_time( 'mysql', true );
		// The one transition: whoever changes the row first pays it.
		$won = $wpdb->query( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the conditional update is what makes paying idempotent.
			$wpdb->prepare(
				'UPDATE ' . Order::table() . " SET status = 'paid', updated_at = %s WHERE id = %d AND status IN ('pending','failed','cancelled')", // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- table name from the model.
				$now,
				(int) $order['id']
			)
		);
		if ( 1 !== (int) $won ) {
			return true;
		}
		$more = array(
			'external_id' => '' !== (string) $external_id ? (string) $external_id : (string) $order['external_id'],
			'meta'        => array_merge( $order['meta'], $meta, array( 'paid_at' => time() ) ),
		);
		unset( $more['meta']['error'], $more['meta']['reported'] );
		if ( 'period' === $order['terms'] ) {
			$more['period_end'] = self::period_end( $order['meta']['period'] ?? 1, $order['meta']['unit'] ?? 'month' );
		}
		if ( 'count' === $order['terms'] ) {
			$more['remaining'] = max( 1, (int) ( $order['meta']['attempts'] ?? 1 ) );
		} elseif ( 'onetime' === $order['terms'] ) {
			$more['remaining'] = 1;
		}
		Order::set_status( $order['id'], 'paid', $more );
		$order = Order::get( $order['id'] );
		// Paid after the exam: the payment is for that attempt.
		$attempt = (int) ( $order['meta']['attempt'] ?? 0 );
		if ( $attempt ) {
			self::bind( $order, $attempt );
		}
		/**
		 * An exam order was paid (once per order).
		 *
		 * @param array $order Order row.
		 */
		do_action( 'yalla_exams_order_paid', $order );
		return true;
	}

	/** Links an attempt to the order that pays for it (and uses an attempt of it). */
	public static function bind( array $order, $attempt_id ) {
		$a = Attempt::get( (int) $attempt_id );
		if ( ! $a || (int) $a['exam_id'] !== (int) $order['exam_id'] || ( $order['user_id'] && (int) $a['user_id'] !== (int) $order['user_id'] ) ) {
			return;
		}
		Attempt::update( (int) $a['id'], array( 'order_id' => (int) $order['id'] ) );
		Order::use_attempt( $order );
	}

	/**
	 * Refunded or cancelled at the gateway (or by hand): access ends.
	 *
	 * @param int    $order_id Order.
	 * @param string $status   refunded | cancelled | failed.
	 * @return bool
	 */
	public static function close( $order_id, $status ) {
		$order = Order::get( (int) $order_id );
		if ( ! $order || $status === $order['status'] || ! in_array( $status, array( 'refunded', 'cancelled', 'failed' ), true ) ) {
			return false;
		}
		if ( 'failed' === $status && 'pending' !== $order['status'] ) {
			return false;
		}
		return Order::set_status( $order['id'], $status );
	}

	/**
	 * A gateway's confirmed result for an order: paid, or why not.
	 *
	 * @param array $order Order.
	 * @param array $got   Gateway::confirm() / webhook() result.
	 * @return true|WP_Error
	 */
	public static function settle( array $order, array $got ) {
		if ( empty( $got['paid'] ) && 'paid' !== ( $got['event'] ?? '' ) ) {
			return new WP_Error( 'yalla_exams_unpaid', __( 'The payment isn’t complete yet. If you paid, it will show up in a few minutes.', 'yalla-exams' ) );
		}
		return self::paid( (int) $order['id'], (string) $got['external_id'], (float) $got['amount'], (string) $got['currency'], (array) ( $got['meta'] ?? array() ) );
	}

	/**
	 * The newest order of a gateway whose meta holds a value (a capture id…).
	 *
	 * @param string $provider Gateway key.
	 * @param string $key      Meta key.
	 * @param string $value    Value (letters and digits).
	 * @return array|null
	 */
	public static function by_meta( $provider, $key, $value ) {
		global $wpdb;
		$value = preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $value );
		if ( '' === $value ) {
			return null;
		}
		$like = '%' . $wpdb->esc_like( wp_json_encode( array( (string) $key => $value ) ) ) . '%';
		$like = str_replace( array( '{', '}' ), '', $like );
		$id   = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . Order::table() . ' WHERE provider = %s AND meta LIKE %s ORDER BY id DESC LIMIT 1', (string) $provider, $like ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- table name from the model.
		return $id ? Order::get( $id ) : null;
	}
}
