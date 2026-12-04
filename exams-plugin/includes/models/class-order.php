<?php
/**
 * Payments for paid exams (WP6 fills them; the player asks has_access()).
 *
 * Terms: lifetime (pays once, takes it for good), onetime (one attempt per
 * payment), period (until period_end), count (remaining attempts).
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

defined( 'ABSPATH' ) || exit;

final class Order extends Row {

	const TABLE   = 'exam_orders';
	const COLUMNS = array(
		'exam_id'     => '%d',
		'user_id'     => '%d',
		'email'       => '%s',
		'name'        => '%s',
		'provider'    => '%s',
		'amount'      => '%f',
		'currency'    => '%s',
		'terms'       => '%s',
		'period_end'  => '%s',
		'remaining'   => '%d',
		'status'      => '%s',
		'external_id' => '%s',
		'meta'        => '%s',
		'created_at'  => '%s',
		'updated_at'  => '%s',
	);

	const STATUSES = array( 'pending', 'paid', 'used', 'refunded', 'failed', 'cancelled' );

	protected static function hydrate( array $r ) {
		$r         = parent::hydrate( $r );
		$m         = json_decode( (string) ( $r['meta'] ?? '' ), true );
		$r['meta'] = is_array( $m ) ? $m : array();
		return $r;
	}

	/** @return int New order id. */
	public static function create( array $in ) {
		$in['status']     = in_array( $in['status'] ?? '', self::STATUSES, true ) ? $in['status'] : 'pending';
		$in['created_at'] = self::now();
		$in['updated_at'] = $in['created_at'];
		$in['currency']   = strtoupper( substr( preg_replace( '/[^A-Za-z]/', '', (string) ( $in['currency'] ?? '' ) ), 0, 3 ) );
		$id               = self::insert( $in );
		/**
		 * An order was created.
		 *
		 * @param int   $id Order.
		 * @param array $in Data.
		 */
		do_action( 'yalla_exams_order_created', $id, $in );
		return $id;
	}

	/** Changes an order's status (and anything else given). */
	public static function set_status( $id, $status, array $more = array() ) {
		if ( ! in_array( $status, self::STATUSES, true ) ) {
			return false;
		}
		$more['status']     = $status;
		$more['updated_at'] = self::now();
		$ok                 = self::update( $id, $more );
		/**
		 * An order's status changed.
		 *
		 * @param int    $id     Order.
		 * @param string $status New status.
		 */
		do_action( 'yalla_exams_order_status', (int) $id, $status );
		return $ok;
	}

	public static function by_external( $provider, $external_id ) {
		$r = self::where(
			array(
				'provider'    => (string) $provider,
				'external_id' => (string) $external_id,
			),
			'id',
			'DESC',
			1
		);
		return $r ? $r[0] : null;
	}

	/** The paid order that gives a person access to an exam now, or null. */
	public static function access( $exam_id, $user_id, $email = '' ) {
		$rows = $user_id ? self::where(
			array(
				'exam_id' => (int) $exam_id,
				'user_id' => (int) $user_id,
				'status'  => 'paid',
			)
		) : ( $email ? self::where(
			array(
				'exam_id' => (int) $exam_id,
				'email'   => (string) $email,
				'status'  => 'paid',
			)
		) : array() );
		$now  = time();
		foreach ( $rows as $o ) {
			if ( 'period' === $o['terms'] && ( ! $o['period_end'] || strtotime( $o['period_end'] . ' UTC' ) < $now ) ) {
				continue;
			}
			if ( in_array( $o['terms'], array( 'count', 'onetime' ), true ) && null !== $o['remaining'] && (int) $o['remaining'] <= 0 ) {
				continue;
			}
			return $o;
		}
		return null;
	}

	/** Has the person paid for this exam (and still has access)? */
	public static function has_access( $exam_id, $user_id, $email = '' ) {
		return null !== self::access( $exam_id, $user_id, $email );
	}

	/** Uses one attempt of a count/onetime order. */
	public static function use_attempt( array $order ) {
		if ( ! in_array( $order['terms'], array( 'count', 'onetime' ), true ) ) {
			return;
		}
		$left = max( 0, (int) ( null === $order['remaining'] ? 1 : $order['remaining'] ) - 1 );
		self::update(
			$order['id'],
			array(
				'remaining'  => $left,
				'updated_at' => self::now(),
			)
		);
		if ( 0 === $left ) {
			self::set_status( $order['id'], 'used' );
		}
	}
}
