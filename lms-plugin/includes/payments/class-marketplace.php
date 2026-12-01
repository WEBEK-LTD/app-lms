<?php
/**
 * Marketplace: instructors earn from their course sales (Settings › General ›
 * Enable Marketplace).
 *
 * - Earnings are written when a WooCommerce order reaches processing or
 *   completed, from each course line's total after discounts and without tax.
 *   Order fees (gateway surcharges, negative "discount" fees) and shipping are
 *   not part of a course's price and stay with the site. A bundle line is split
 *   between its courses by their prices.
 * - The instructor part is the line × the course author's rate (their own
 *   rate in Instructors, else Settings › General › Instructor Commission Rate).
 *   Co-instructors share it by the shares set on the course (equal parts when
 *   none are set). Administrators on a course team earn nothing: their share
 *   stays with the site.
 * - Refunds (partial or full), cancelled and failed orders reverse the earning.
 * - An earning waits Settings › General › Holding Period days before it can be withdrawn.
 * - Withdrawals: the instructor saves payout details for a method the admin
 *   enabled, and requests an amount between the minimum and the available
 *   balance, after a fresh code. The admin approves, rejects (with a note) or
 *   marks it paid (with a reference) in Yalla Admin › Withdrawals.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Payments;

use WP_Error;
use YallaLMS\Core\Installer;
use YallaLMS\Core\Emails;
use YallaLMS\Core\Mailer;
use YallaLMS\Core\Notifier;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Dashboard;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Marketplace {

	/** User meta: the instructor's own commission rate ('' = the site default). */
	const RATE_META = '_yl_commission_rate';

	/** User meta: the chosen payout method and the details per method. */
	const METHOD_META  = '_yl_payout_method';
	const DETAILS_META = '_yl_payout_details';

	/** Order meta: earnings were written for this order. */
	const ORDER_DONE = '_yl_earnings';

	/** Settings › General › Withdrawal Methods option => method id. */
	const METHODS = array(
		'Bank transfer' => 'bank',
		'Vodafone Cash' => 'vodafone_cash',
		'InstaPay'      => 'instapay',
		'PayPal email'  => 'paypal',
		'Custom method' => 'custom',
	);

	const STATUSES = array( 'pending', 'approved', 'rejected', 'paid' );

	public function register() {
		add_action( 'admin_post_yalla_payout_details', array( $this, 'handle_details' ) );
		add_action( 'admin_post_yalla_withdraw', array( $this, 'handle_withdraw' ) );
		add_action( 'admin_post_yalla_withdrawal_status', array( $this, 'handle_status' ) );
		add_action( 'admin_post_yalla_earnings_csv', array( $this, 'handle_csv' ) );
		add_action( 'admin_post_yalla_instructor_rate', array( $this, 'handle_rate' ) );
		add_action( 'yalla_lms_admin_instructor_detail', array( $this, 'instructor_card' ) );
		add_action( 'yalla_lms_admin_reports_after', array( $this, 'reports_card' ), 10, 2 );
		if ( ! WooCommerce::active() ) {
			return;
		}
		add_action( 'woocommerce_order_status_processing', array( $this, 'record' ), 20 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'record' ), 20 );
		add_action( 'woocommerce_order_refunded', array( $this, 'refund_partial' ), 20, 2 );
		add_action( 'woocommerce_order_status_refunded', array( $this, 'reverse_all' ), 20 );
		add_action( 'woocommerce_order_status_cancelled', array( $this, 'reverse_all' ), 20 );
		add_action( 'woocommerce_order_status_failed', array( $this, 'reverse_all' ), 20 );
	}

	public static function enabled() {
		return (bool) yalla_lms()->settings()->enabled( 'general.enable_marketplace' );
	}

	/** The rate (percent) an instructor's courses earn. */
	public static function rate_for( $user_id ) {
		return Money_Math::rate( get_user_meta( (int) $user_id, self::RATE_META, true ), yalla_lms()->settings()->get( 'general.instructor_commission_rate', '' ) );
	}

	/** Course id => share percent saved on the course (may be empty). */
	public static function saved_shares( $course_id ) {
		$s = Course::get( $course_id, 'shares' );
		return is_array( $s ) ? $s : array();
	}

	/** Each team member's percent of a course's instructor part. */
	public static function shares_of( $course_id ) {
		return Money_Math::shares( Course::team( $course_id ), self::saved_shares( $course_id ) );
	}

	/* ------------------------------------------------------------- ledger */

	private static function t( $name ) {
		return Installer::table( $name );
	}

	/**
	 * Order processing or completed: writes the instructors' earnings, once.
	 *
	 * @param int $order_id Order.
	 */
	public function record( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order || ! self::enabled() || 'shop_order' !== $order->get_type() || $order->get_meta( self::ORDER_DONE ) ) {
			return;
		}
		global $wpdb;
		$hold  = max( 0, (int) yalla_lms()->settings()->get( 'general.earnings_holding_period', 0 ) );
		$now   = time();
		$cur   = (string) $order->get_currency();
		$notes = array();
		foreach ( $order->get_items() as $item_id => $item ) {
			if ( ! is_callable( array( $item, 'get_product_id' ) ) ) {
				continue;
			}
			$pid     = $item->get_variation_id() ? (int) $item->get_variation_id() : (int) $item->get_product_id();
			$courses = WooCommerce::courses_of_product( $pid );
			if ( ! $courses && $pid !== (int) $item->get_product_id() ) {
				$courses = WooCommerce::courses_of_product( (int) $item->get_product_id() );
			}
			$base = (float) $item->get_total(); // After coupons, without tax.
			if ( ! $courses || $base <= 0 ) {
				continue;
			}
			$prices = array();
			foreach ( $courses as $cid ) {
				$prices[ $cid ] = Course::is_free( $cid ) ? 0 : Course::price( $cid );
			}
			foreach ( Money_Math::by_weight( $base, $prices ) as $cid => $cbase ) {
				$author = (int) get_post_field( 'post_author', $cid );
				$rate   = self::rate_for( $author );
				$shares = self::shares_of( $cid );
				foreach ( Money_Math::split( $cbase, $rate, $shares ) as $uid => $amount ) {
					if ( $amount <= 0 || user_can( (int) $uid, 'manage_options' ) ) {
						continue; // The site's own share.
					}
					$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
						self::t( 'earnings' ),
						array(
							'instructor_id' => (int) $uid,
							'course_id'     => (int) $cid,
							'order_id'      => (int) $order->get_id(),
							'item_id'       => (int) $item_id,
							'kind'          => 'sale',
							'base'          => round( $cbase, 4 ),
							'rate'          => $rate,
							'share'         => round( $shares[ $uid ], 3 ),
							'amount'        => $amount,
							'currency'      => $cur,
							'created_at'    => gmdate( 'Y-m-d H:i:s', $now ),
							'available_at'  => gmdate( 'Y-m-d H:i:s', $now + $hold * DAY_IN_SECONDS ),
						)
					);
					$u       = get_userdata( (int) $uid );
					$notes[] = ( $u ? $u->display_name : '#' . $uid ) . ': ' . Currency::format( $amount, $cur );
				}
			}
		}
		$order->update_meta_data( self::ORDER_DONE, $now );
		$order->save();
		if ( $notes ) {
			/* translators: %s: instructors and amounts */
			$order->add_order_note( sprintf( __( 'Instructor earnings recorded: %s', 'yalla-lms' ), implode( ', ', $notes ) ) );
		}
	}

	/** Sale rows of an order (optionally one line), with what is left of each after reversals. */
	private static function sales( $order_id, $item_id = 0 ) {
		global $wpdb;
		$t   = self::t( 'earnings' );
		$sql = $wpdb->prepare( "SELECT s.*, s.amount + COALESCE((SELECT SUM(r.amount) FROM {$t} r WHERE r.ref_id = s.id), 0) AS remaining FROM {$t} s WHERE s.order_id = %d AND s.kind = 'sale'", $order_id ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( $item_id ) {
			$sql .= $wpdb->prepare( ' AND s.item_id = %d', $item_id );
		}
		return (array) $wpdb->get_results( $sql, ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	/** Writes a reversal of part of a sale row. */
	private static function reverse( array $sale, $amount, $note ) {
		global $wpdb;
		$amount = min( round( (float) $amount, 2 ), round( (float) $sale['remaining'], 2 ) );
		if ( $amount <= 0 ) {
			return 0;
		}
		$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			self::t( 'earnings' ),
			array(
				'instructor_id' => (int) $sale['instructor_id'],
				'course_id'     => (int) $sale['course_id'],
				'order_id'      => (int) $sale['order_id'],
				'item_id'       => (int) $sale['item_id'],
				'kind'          => 'refund',
				'base'          => 0,
				'rate'          => $sale['rate'],
				'share'         => $sale['share'],
				'amount'        => -$amount,
				'currency'      => $sale['currency'],
				'ref_id'        => (int) $sale['id'],
				'note'          => substr( (string) $note, 0, 190 ),
				'created_at'    => gmdate( 'Y-m-d H:i:s' ),
				// A held sale and its refund cancel out while held; an available one is taken back now.
				'available_at'  => $sale['available_at'],
			)
		);
		return $amount;
	}

	/**
	 * A refund in WooCommerce: each refunded line takes back its share of the
	 * earning; a refund of an amount only takes back the same part of every line.
	 *
	 * @param int $order_id  Order.
	 * @param int $refund_id Refund.
	 */
	public function refund_partial( $order_id, $refund_id ) {
		$order  = wc_get_order( $order_id );
		$refund = wc_get_order( $refund_id );
		if ( ! $order || ! $refund || ! self::sales( (int) $order_id ) ) {
			return;
		}
		/* translators: %d: refund id */
		$note  = sprintf( __( 'Refund #%d', 'yalla-lms' ), (int) $refund_id );
		$lines = false;
		$taken = 0;
		foreach ( $refund->get_items() as $ritem ) {
			$orig_id = (int) $ritem->get_meta( '_refunded_item_id' );
			$orig    = $orig_id ? $order->get_item( $orig_id ) : null;
			if ( ! $orig || ! (float) $orig->get_total() ) {
				continue;
			}
			$lines = true;
			$ratio = min( 1, abs( (float) $ritem->get_total() ) / (float) $orig->get_total() );
			foreach ( self::sales( (int) $order_id, $orig_id ) as $sale ) {
				$taken += self::reverse( $sale, (float) $sale['amount'] * $ratio, $note );
			}
		}
		if ( ! $lines && (float) $order->get_total() > 0 ) {
			$ratio = min( 1, abs( (float) $refund->get_amount() ) / (float) $order->get_total() );
			foreach ( self::sales( (int) $order_id ) as $sale ) {
				$taken += self::reverse( $sale, (float) $sale['amount'] * $ratio, $note );
			}
		}
		if ( $taken > 0 ) {
			/* translators: %s: amount */
			$order->add_order_note( sprintf( __( 'Instructor earnings reversed for the refund: %s', 'yalla-lms' ), Currency::format( $taken, $order->get_currency() ) ) );
		}
	}

	/** Refunded, cancelled or failed: whatever is left of the order's earnings is taken back. */
	public function reverse_all( $order_id ) {
		$order = wc_get_order( $order_id );
		$taken = 0;
		foreach ( self::sales( (int) $order_id ) as $sale ) {
			/* translators: %s: order status */
			$taken += self::reverse( $sale, (float) $sale['remaining'], sprintf( __( 'Order %s', 'yalla-lms' ), $order ? wc_get_order_status_name( $order->get_status() ) : '' ) );
		}
		if ( $order && $taken > 0 ) {
			/* translators: %s: amount */
			$order->add_order_note( sprintf( __( 'Instructor earnings reversed: %s', 'yalla-lms' ), Currency::format( $taken, $order->get_currency() ) ) );
		}
	}

	/* ------------------------------------------------------------ reading */

	/** Ledger rows of an instructor, newest first. */
	public static function rows( $user_id, $limit = 500 ) {
		global $wpdb;
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::t( 'earnings' ) . ' WHERE instructor_id = %d ORDER BY id DESC LIMIT %d', $user_id, $limit ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	/** Withdrawal requests, newest first. */
	public static function withdrawals( $user_id = 0, $status = '', $limit = 200 ) {
		global $wpdb;
		$where = array( '1=1' );
		if ( $user_id ) {
			$where[] = $wpdb->prepare( 'user_id = %d', $user_id );
		}
		if ( in_array( $status, self::STATUSES, true ) ) {
			$where[] = $wpdb->prepare( 'status = %s', $status );
		}
		return (array) $wpdb->get_results( 'SELECT * FROM ' . self::t( 'withdrawals' ) . ' WHERE ' . implode( ' AND ', $where ) . ' ORDER BY id DESC LIMIT ' . (int) $limit, ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function withdrawal( $id ) {
		global $wpdb;
		$row = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t( 'withdrawals' ) . ' WHERE id = %d', $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return $row ? $row : null;
	}

	/** Counts of withdrawal requests by status. */
	public static function counts() {
		global $wpdb;
		$out = array_fill_keys( self::STATUSES, 0 );
		foreach ( (array) $wpdb->get_results( 'SELECT status, COUNT(*) n FROM ' . self::t( 'withdrawals' ) . ' GROUP BY status', ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
			$out[ $r['status'] ] = (int) $r['n'];
		}
		return $out;
	}

	/** An instructor's balance: earned, pending, available, requested, paid. */
	public static function balance( $user_id ) {
		global $wpdb;
		$rows = array();
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT amount, available_at FROM ' . self::t( 'earnings' ) . ' WHERE instructor_id = %d', $user_id ), ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
			$rows[] = array(
				'amount'       => (float) $r['amount'],
				'available_at' => strtotime( $r['available_at'] . ' UTC' ),
			);
		}
		$w = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT amount, status FROM ' . self::t( 'withdrawals' ) . ' WHERE user_id = %d', $user_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return Money_Math::balance( $rows, $w, time() );
	}

	/** User ids with ledger rows or withdrawals. */
	public static function earners() {
		global $wpdb;
		$a = $wpdb->get_col( 'SELECT DISTINCT instructor_id FROM ' . self::t( 'earnings' ) ); // phpcs:ignore WordPress.DB
		$b = $wpdb->get_col( 'SELECT DISTINCT user_id FROM ' . self::t( 'withdrawals' ) ); // phpcs:ignore WordPress.DB
		return array_values( array_unique( array_map( 'intval', array_merge( (array) $a, (array) $b ) ) ) );
	}

	/**
	 * Earnings per instructor in a date range (sales and reversals written then).
	 *
	 * @param string   $from  UTC datetime.
	 * @param string   $to    UTC datetime.
	 * @param int[]|null $users Only these (null: everyone).
	 * @return array user id => sales, refunds, net
	 */
	public static function range( $from, $to, $users = null ) {
		global $wpdb;
		$in  = null === $users ? '' : ' AND instructor_id IN (' . ( $users ? implode( ',', array_map( 'intval', $users ) ) : '0' ) . ')';
		$out = array();
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT instructor_id, SUM(CASE WHEN kind = %s THEN amount ELSE 0 END) sales, SUM(CASE WHEN kind <> %s THEN amount ELSE 0 END) refunds, COUNT(DISTINCT CASE WHEN kind = %s THEN order_id END) orders FROM ' . self::t( 'earnings' ) . " WHERE created_at >= %s AND created_at < %s{$in} GROUP BY instructor_id", 'sale', 'sale', 'sale', $from, $to ), ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
			$out[ (int) $r['instructor_id'] ] = array(
				'sales'   => round( (float) $r['sales'], 2 ),
				'refunds' => round( (float) $r['refunds'], 2 ),
				'net'     => round( (float) $r['sales'] + (float) $r['refunds'], 2 ),
				'orders'  => (int) $r['orders'],
			);
		}
		return $out;
	}

	/* ------------------------------------------------------------ methods */

	/** Methods the admin enabled: id => label. */
	public static function methods() {
		$out = array();
		foreach ( (array) yalla_lms()->settings()->get( 'general.withdrawal_methods', array() ) as $opt ) {
			if ( isset( self::METHODS[ $opt ] ) ) {
				$out[ self::METHODS[ $opt ] ] = self::method_label( self::METHODS[ $opt ] );
			}
		}
		return $out;
	}

	public static function method_label( $id ) {
		$labels = array(
			'bank'          => __( 'Bank transfer', 'yalla-lms' ),
			'vodafone_cash' => __( 'Vodafone Cash', 'yalla-lms' ),
			'instapay'      => __( 'InstaPay', 'yalla-lms' ),
			'paypal'        => __( 'PayPal email', 'yalla-lms' ),
		);
		if ( 'custom' === $id ) {
			$name = trim( (string) yalla_lms()->settings()->get( 'general.custom_method_name', '' ) );
			return '' !== $name ? $name : __( 'Other method', 'yalla-lms' );
		}
		return isset( $labels[ $id ] ) ? $labels[ $id ] : $id;
	}

	/**
	 * The fields an instructor fills in for a method: key => [ label, required, type ].
	 *
	 * @param string $id Method.
	 * @return array
	 */
	public static function method_fields( $id ) {
		switch ( $id ) {
			case 'bank':
				return array(
					'holder'  => array( __( 'Account holder name', 'yalla-lms' ), true, 'text' ),
					'bank'    => array( __( 'Bank name', 'yalla-lms' ), true, 'text' ),
					'account' => array( __( 'Account number or IBAN', 'yalla-lms' ), true, 'text' ),
					'swift'   => array( __( 'SWIFT / BIC (optional)', 'yalla-lms' ), false, 'text' ),
				);
			case 'vodafone_cash':
				return array( 'phone' => array( __( 'Vodafone Cash number', 'yalla-lms' ), true, 'tel' ) );
			case 'instapay':
				return array( 'address' => array( __( 'InstaPay address or mobile number', 'yalla-lms' ), true, 'text' ) );
			case 'paypal':
				return array( 'email' => array( __( 'PayPal email', 'yalla-lms' ), true, 'email' ) );
			case 'custom':
				$out   = array();
				$lines = preg_split( '/\r\n|\r|\n/', (string) yalla_lms()->settings()->get( 'general.custom_method_fields', '' ) );
				foreach ( array_values( array_filter( array_map( 'trim', $lines ) ) ) as $i => $label ) {
					$out[ 'f' . ( $i + 1 ) ] = array( $label, true, 'text' );
				}
				return $out ? $out : array( 'f1' => array( __( 'Payment details', 'yalla-lms' ), true, 'text' ) );
		}
		return array();
	}

	/** The instructor's saved method (if still enabled) and details. */
	public static function payout( $user_id ) {
		$method  = (string) get_user_meta( (int) $user_id, self::METHOD_META, true );
		$details = get_user_meta( (int) $user_id, self::DETAILS_META, true );
		$details = is_array( $details ) ? $details : array();
		return array(
			'method'  => isset( self::methods()[ $method ] ) ? $method : '',
			'details' => isset( $details[ $method ] ) && is_array( $details[ $method ] ) ? $details[ $method ] : array(),
			'all'     => $details,
		);
	}

	/** "Label: value" lines of saved details. */
	public static function details_text( $method, array $details ) {
		$out = array();
		foreach ( self::method_fields( $method ) as $k => $f ) {
			if ( isset( $details[ $k ] ) && '' !== $details[ $k ] ) {
				$out[] = $f[0] . ': ' . $details[ $k ];
			}
		}
		return $out;
	}

	/* ----------------------------------------------------------- handlers */
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- every handler below checks its nonce first (the guard helpers or check_admin_referer()).


	private static function back( $args = array() ) {
		$to = add_query_arg( $args, Dashboard::url( 'earnings' ) );
		wp_safe_redirect( $to );
		exit;
	}

	private static function teacher_guard( $action ) {
		if ( ! is_user_logged_in() || ! current_user_can( 'teach_yalla_lms' ) || ! self::enabled() ) {
			wp_die( esc_html__( 'Earnings are for instructors on this site.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( $action );
	}

	/** Dashboard › Earnings › Payout details: saves the method and its fields. */
	public function handle_details() {
		self::teacher_guard( 'yalla_payout_details' );
		$uid    = get_current_user_id();
		$method = isset( $_POST['method'] ) ? sanitize_key( wp_unslash( $_POST['method'] ) ) : '';
		if ( ! isset( self::methods()[ $method ] ) ) {
			self::back( array( 'yl_msg' => 'method' ) );
		}
		$in      = isset( $_POST['d'] ) && is_array( $_POST['d'] ) ? wp_unslash( $_POST['d'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- each field is sanitised below.
		$clean   = array();
		$missing = false;
		foreach ( self::method_fields( $method ) as $k => $f ) {
			$v           = isset( $in[ $k ] ) && is_scalar( $in[ $k ] ) ? trim( sanitize_text_field( (string) $in[ $k ] ) ) : '';
			$v           = 'email' === $f[2] ? sanitize_email( $v ) : $v;
			$clean[ $k ] = mb_substr( $v, 0, 190 );
			$missing     = $missing || ( $f[1] && '' === $clean[ $k ] );
		}
		if ( $missing ) {
			self::back( array( 'yl_msg' => 'details_missing' ) );
		}
		$all            = self::payout( $uid )['all'];
		$all[ $method ] = $clean;
		update_user_meta( $uid, self::DETAILS_META, $all );
		update_user_meta( $uid, self::METHOD_META, $method );
		self::back( array( 'yl_msg' => 'details_saved' ) );
	}

	/**
	 * Does this request need a fresh code first? Uses the sign-in area's
	 * Auth_Service::require_fresh_code() when it exists; otherwise the
	 * "confirm it's you" code (30 minutes per browser session).
	 *
	 * @param \WP_User $user Instructor.
	 * @return true|string True, or the URL that asks for the code.
	 */
	public static function code_check( $user ) {
		$auth = yalla_lms()->auth();
		$back = add_query_arg( 'yl_confirmed', 1, Dashboard::url( 'earnings' ) );
		/**
		 * Whether a withdrawal request needs a fresh code (WhatsApp, or email).
		 *
		 * @param bool     $needed Default true.
		 * @param \WP_User $user   Instructor.
		 */
		if ( ! $auth || ! apply_filters( 'yalla_lms_withdrawal_needs_code', true, $user ) ) {
			return true;
		}
		if ( is_callable( array( $auth, 'require_fresh_code' ) ) ) {
			$r = call_user_func( array( $auth, 'require_fresh_code' ), $user, 'withdrawal', $back );
			if ( true === $r ) {
				return true;
			}
			if ( is_string( $r ) && '' !== $r ) {
				return $r;
			}
			if ( is_wp_error( $r ) ) {
				$data = (array) $r->get_error_data();
				if ( ! empty( $data['url'] ) ) {
					return (string) $data['url'];
				}
			}
			return $auth->confirm_url( $back );
		}
		return $auth->is_confirmed( $user->ID ) ? true : $auth->confirm_url( $back );
	}

	/** Dashboard › Earnings › Request a withdrawal. */
	public function handle_withdraw() {
		self::teacher_guard( 'yalla_withdraw' );
		$user   = wp_get_current_user();
		$amount = isset( $_POST['amount'] ) ? round( (float) wc_format_decimal( sanitize_text_field( wp_unslash( $_POST['amount'] ) ) ), 2 ) : 0;
		$pay    = self::payout( $user->ID );
		if ( '' === $pay['method'] || ! $pay['details'] ) {
			self::back( array( 'yl_msg' => 'no_method' ) );
		}
		$bal = self::balance( $user->ID );
		$err = Money_Math::withdraw_error( $amount, $bal['available'], (float) yalla_lms()->settings()->get( 'general.minimum_withdrawal', 0 ) );
		if ( '' !== $err ) {
			self::back(
				array(
					'yl_msg'    => $err,
					'yl_amount' => $amount,
				)
			);
		}
		$code = self::code_check( $user );
		if ( true !== $code ) {
			set_transient( 'yalla_withdraw_amount_' . $user->ID, $amount, 30 * MINUTE_IN_SECONDS );
			wp_safe_redirect( $code );
			exit;
		}
		delete_transient( 'yalla_withdraw_amount_' . $user->ID );
		global $wpdb;
		$now = gmdate( 'Y-m-d H:i:s' );
		$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			self::t( 'withdrawals' ),
			array(
				'user_id'    => $user->ID,
				'amount'     => $amount,
				'currency'   => Currency::code(),
				'method'     => $pay['method'],
				'details'    => wp_json_encode( $pay['details'] ),
				'status'     => 'pending',
				'created_at' => $now,
				'updated_at' => $now,
			)
		);
		$id = (int) $wpdb->insert_id;
		self::notify_request( $id );
		/**
		 * Fires when an instructor asks for a withdrawal.
		 *
		 * @param int $id Withdrawal id.
		 */
		do_action( 'yalla_lms_withdrawal_requested', $id );
		self::back( array( 'yl_msg' => 'requested' ) );
	}

	/** Yalla Admin › Withdrawals: approve, reject (note) or mark paid (reference). */
	public function handle_status() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Only administrators can do this.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_withdrawal_status' );
		$id   = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		$to   = isset( $_POST['to'] ) ? sanitize_key( wp_unslash( $_POST['to'] ) ) : '';
		$note = isset( $_POST['note'] ) ? sanitize_textarea_field( wp_unslash( $_POST['note'] ) ) : '';
		$ref  = isset( $_POST['reference'] ) ? sanitize_text_field( wp_unslash( $_POST['reference'] ) ) : '';
		$res  = self::set_status( $id, $to, $note, $ref );
		$msg  = array(
			'approved' => __( 'Approved. The instructor was told.', 'yalla-lms' ),
			'rejected' => __( 'Rejected. The amount is back in the instructor’s balance and they were told why.', 'yalla-lms' ),
			'paid'     => __( 'Marked as paid. The instructor was told.', 'yalla-lms' ),
		);
		set_transient( 'yalla_flash_' . get_current_user_id(), is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', $msg[ $to ] ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'withdrawals', array( 'status' => isset( $_POST['back'] ) ? sanitize_key( wp_unslash( $_POST['back'] ) ) : 'pending' ) ) );
		exit;
	}

	/**
	 * Moves a request on: pending → approved | rejected | paid, approved → rejected | paid.
	 *
	 * @return true|WP_Error
	 */
	public static function set_status( $id, $to, $note = '', $reference = '' ) {
		$row = self::withdrawal( $id );
		if ( ! $row ) {
			return new WP_Error( 'not_found', __( 'That request was not found.', 'yalla-lms' ) );
		}
		$allowed = array(
			'pending'  => array( 'approved', 'rejected', 'paid' ),
			'approved' => array( 'rejected', 'paid' ),
		);
		if ( ! isset( $allowed[ $row['status'] ] ) || ! in_array( $to, $allowed[ $row['status'] ], true ) ) {
			return new WP_Error( 'status', __( 'This request was already processed.', 'yalla-lms' ) );
		}
		if ( 'paid' === $to && '' === trim( $reference ) ) {
			return new WP_Error( 'reference', __( 'Enter the payment reference, such as the transfer number.', 'yalla-lms' ) );
		}
		if ( 'rejected' === $to && '' === trim( $note ) ) {
			return new WP_Error( 'note', __( 'Tell the instructor why the request was rejected.', 'yalla-lms' ) );
		}
		global $wpdb;
		$data = array(
			'status'       => $to,
			'updated_at'   => gmdate( 'Y-m-d H:i:s' ),
			'processed_by' => get_current_user_id(),
		);
		if ( '' !== $note ) {
			$data['note'] = $note;
		}
		if ( '' !== $reference ) {
			$data['reference'] = mb_substr( $reference, 0, 190 );
		}
		$wpdb->update( self::t( 'withdrawals' ), $data, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		self::notify_processed( (int) $id );
		/**
		 * Fires when a withdrawal request changes status.
		 *
		 * @param int    $id Withdrawal.
		 * @param string $to approved | rejected | paid.
		 */
		do_action( 'yalla_lms_withdrawal_status', (int) $id, $to );
		return true;
	}

	/** Yalla Admin › Instructors › one instructor › Commission rate. */
	public function handle_rate() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Only administrators can do this.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_instructor_rate' );
		$uid  = isset( $_POST['user'] ) ? absint( $_POST['user'] ) : 0;
		$rate = isset( $_POST['rate'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['rate'] ) ) ) : '';
		if ( '' === $rate ) {
			delete_user_meta( $uid, self::RATE_META );
		} else {
			update_user_meta( $uid, self::RATE_META, (string) max( 0, min( 100, round( (float) $rate, 3 ) ) ) );
		}
		set_transient( 'yalla_flash_' . get_current_user_id(), array( 'ok', __( 'Commission rate saved. It applies to sales from now on.', 'yalla-lms' ) ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'instructors', array( 'user' => $uid ) ) );
		exit;
	}

	/** Instructor statement: the ledger and withdrawals as CSV. Admins can export anyone's (user=). */
	public function handle_csv() {
		check_admin_referer( 'yalla_earnings_csv' );
		$uid = get_current_user_id();
		if ( current_user_can( 'manage_options' ) && ! empty( $_GET['user'] ) ) {
			$uid = absint( $_GET['user'] );
		} elseif ( ! current_user_can( 'teach_yalla_lms' ) ) {
			wp_die( esc_html__( 'Earnings are for instructors on this site.', 'yalla-lms' ), 403 );
		}
		$u = get_userdata( $uid );
		nocache_headers();
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="earnings-' . sanitize_file_name( $u ? $u->user_login : (string) $uid ) . '-' . gmdate( 'Y-m-d' ) . '.csv"' );
		$out = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		fwrite( $out, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- Excel reads UTF-8 with a BOM.
		fputcsv( $out, array( __( 'Date', 'yalla-lms' ), __( 'Type', 'yalla-lms' ), __( 'Order', 'yalla-lms' ), __( 'Course', 'yalla-lms' ), __( 'Sale amount', 'yalla-lms' ), __( 'Rate %', 'yalla-lms' ), __( 'Share %', 'yalla-lms' ), __( 'Amount', 'yalla-lms' ), __( 'Currency', 'yalla-lms' ), __( 'Available from', 'yalla-lms' ), __( 'Note', 'yalla-lms' ) ) );
		$lines = array(); // [ time, row ]: sales, refunds and withdrawals in date order.
		foreach ( array_reverse( self::rows( $uid, 100000 ) ) as $r ) {
			$lines[] = array( $r['created_at'], array( get_date_from_gmt( $r['created_at'], 'Y-m-d H:i' ), 'sale' === $r['kind'] ? __( 'Sale', 'yalla-lms' ) : __( 'Refund', 'yalla-lms' ), '#' . $r['order_id'], get_the_title( (int) $r['course_id'] ), 'sale' === $r['kind'] ? number_format( (float) $r['base'], 2, '.', '' ) : '', (float) $r['rate'] + 0, round( (float) $r['share'], 2 ) + 0, number_format( (float) $r['amount'], 2, '.', '' ), $r['currency'], get_date_from_gmt( $r['available_at'], 'Y-m-d H:i' ), $r['note'] ) );
		}
		$names = self::status_names();
		foreach ( array_reverse( self::withdrawals( $uid, '', 100000 ) ) as $w ) {
			if ( 'rejected' === $w['status'] ) {
				continue;
			}
			/* translators: %s: status */
			$lines[] = array( $w['created_at'], array( get_date_from_gmt( $w['created_at'], 'Y-m-d H:i' ), sprintf( __( 'Withdrawal (%s)', 'yalla-lms' ), $names[ $w['status'] ] ), '', '', '', '', '', number_format( - (float) $w['amount'], 2, '.', '' ), $w['currency'], '', $w['reference'] ) );
		}
		$order = array_keys( $lines );
		usort(
			$order,
			function ( $a, $b ) use ( $lines ) {
				$c = strcmp( (string) $lines[ $a ][0], (string) $lines[ $b ][0] );
				return $c ? $c : $a - $b;
			}
		);
		foreach ( $order as $i ) {
			fputcsv( $out, self::csv_safe( $lines[ $i ][1] ) );
		}
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		exit;
	}

	/** Cells that start with = + - @ are read as formulas by spreadsheets: they get a leading quote. */
	private static function csv_safe( array $row ) {
		foreach ( $row as $i => $v ) {
			$v         = (string) $v;
			$row[ $i ] = '' !== $v && in_array( $v[0], array( '=', '+', '@' ), true ) ? "'" . $v : $v;
		}
		return $row;
	}

	public static function status_names() {
		return array(
			'pending'  => __( 'Waiting', 'yalla-lms' ),
			'approved' => __( 'Approved', 'yalla-lms' ),
			'rejected' => __( 'Rejected', 'yalla-lms' ),
			'paid'     => _x( 'Paid', 'withdrawal status', 'yalla-lms' ),
		);
	}

	// phpcs:enable

	/* -------------------------------------------------------- notifications */

	/** New request → admin email and WhatsApp to administrators who have a phone. */
	private static function notify_request( $id ) {
		$w = self::withdrawal( $id );
		$u = $w ? get_userdata( (int) $w['user_id'] ) : null;
		if ( ! $w || ! $u ) {
			return;
		}
		$amount = Currency::format( (float) $w['amount'], $w['currency'] );
		$link   = Yalla_Admin::url( 'withdrawals' );
		foreach ( get_users(
			array(
				'role'   => 'administrator',
				'fields' => 'ID',
				'number' => 20,
			)
		) as $admin ) {
			/* translators: 1: instructor 2: amount 3: method 4: link */
			Notifier::whatsapp( (int) $admin, 'new_withdrawal_request', sprintf( __( '%1$s asked to withdraw %2$s by %3$s. Review it: %4$s', 'yalla-lms' ), $u->display_name, $amount, self::method_label( $w['method'] ), $link ) );
		}
		if ( Emails::on( 'admin_emails_new_withdrawal_request' ) && is_email( get_option( 'admin_email' ) ) ) {
			// In the admin's language, not the instructor's.
			Emails::as_recipient(
				get_option( 'admin_email' ),
				function () use ( $u, $amount, $w, $link ) {
					return Mailer::send(
						get_option( 'admin_email' ),
						/* translators: 1: instructor 2: amount */
						sprintf( __( 'Withdrawal request: %1$s, %2$s', 'yalla-lms' ), $u->display_name, $amount ),
						/* translators: 1: instructor 2: amount 3: method 4: link */
						sprintf( __( "%1\$s asked to withdraw %2\$s by %3\$s.\n\nApprove, reject or mark it as paid here:\n%4\$s", 'yalla-lms' ), $u->display_name, $amount, self::method_label( $w['method'] ), $link )
					);
				}
			);
		}
	}

	/**
	 * What the instructor is told when a withdrawal is approved, paid or rejected
	 * (in the current language).
	 *
	 * @param array $w Withdrawal row.
	 * @return string
	 */
	public static function processed_text( array $w ) {
		$amount = Currency::format( (float) $w['amount'], $w['currency'] );
		switch ( $w['status'] ) {
			case 'approved':
				/* translators: 1: amount */
				return sprintf( __( 'Your withdrawal of %1$s was approved. We’ll tell you when it is paid.', 'yalla-lms' ), $amount );
			case 'paid':
				/* translators: 1: amount 2: method 3: reference */
				return sprintf( __( 'Your withdrawal of %1$s was paid by %2$s. Reference: %3$s', 'yalla-lms' ), $amount, self::method_label( $w['method'] ), $w['reference'] );
			default:
				/* translators: 1: amount 2: reason */
				return sprintf( __( 'Your withdrawal of %1$s was rejected: %2$s The amount is back in your balance.', 'yalla-lms' ), $amount, rtrim( (string) $w['note'], '.' ) . '.' );
		}
	}

	/** Approved, rejected or paid → the instructor, on WhatsApp first, then by email. */
	private static function notify_processed( $id ) {
		$w = self::withdrawal( $id );
		$u = $w ? get_userdata( (int) $w['user_id'] ) : null;
		if ( ! $w || ! $u ) {
			return;
		}
		// Written in the instructor's language, not the language of the admin who processed it.
		$sw = Emails::switch_to_person( $u->ID );
		try {
			self::send_processed( $w, $u );
		} finally {
			if ( $sw ) {
				restore_previous_locale();
			}
		}
	}

	/** The approved, rejected or paid message itself (WhatsApp, then email). */
	private static function send_processed( array $w, \WP_User $u ) {
		$amount = Currency::format( (float) $w['amount'], $w['currency'] );
		$link   = Dashboard::url( 'earnings' );
		$text   = self::processed_text( $w );
		Notifier::whatsapp( $u->ID, 'withdrawal_processed', $text . ' ' . $link );
		if ( Emails::on( 'instructor_emails_withdrawal_processed' ) && is_email( $u->user_email ) ) {
			$names = self::status_names();
			Mailer::send(
				$u->user_email,
				/* translators: 1: amount 2: status */
				sprintf( __( 'Withdrawal of %1$s: %2$s', 'yalla-lms' ), $amount, $names[ $w['status'] ] ),
				/* translators: 1: name 2: message 3: link */
				sprintf( __( "Hi %1\$s,\n\n%2\$s\n\nSee your earnings:\n%3\$s", 'yalla-lms' ), $u->first_name ? $u->first_name : $u->display_name, $text, $link )
			);
		}
	}

	/* ----------------------------------------------------------- admin UI */

	/** Yalla Admin › Instructors › one instructor: rate, balance and statement. */
	public function instructor_card( $u ) {
		if ( ! self::enabled() || ! current_user_can( 'manage_options' ) || ! $u instanceof \WP_User ) {
			return;
		}
		$own = (string) get_user_meta( $u->ID, self::RATE_META, true );
		$def = (string) yalla_lms()->settings()->get( 'general.instructor_commission_rate', '' );
		$bal = self::balance( $u->ID );
		?>
<div class="yl-tile yl-card" style="margin-top:16px">
	<div class="yl-h2"><?php esc_html_e( 'Earnings', 'yalla-lms' ); ?><a href="<?php echo esc_url( wp_nonce_url( add_query_arg( 'user', $u->ID, admin_url( 'admin-post.php?action=yalla_earnings_csv' ) ), 'yalla_earnings_csv' ) ); ?>"><?php esc_html_e( 'Download statement (CSV)', 'yalla-lms' ); ?></a></div>
	<dl class="yl-dl">
	<dt><?php esc_html_e( 'Available', 'yalla-lms' ); ?></dt><dd><bdi><?php echo esc_html( Currency::format( $bal['available'] ) ); ?></bdi></dd>
	<dt><?php esc_html_e( 'On hold', 'yalla-lms' ); ?></dt><dd><bdi><?php echo esc_html( Currency::format( $bal['pending'] ) ); ?></bdi></dd>
	<dt><?php esc_html_e( 'Requested', 'yalla-lms' ); ?></dt><dd><bdi><?php echo esc_html( Currency::format( $bal['requested'] ) ); ?></bdi></dd>
	<dt><?php esc_html_e( 'Paid out', 'yalla-lms' ); ?></dt><dd><bdi><?php echo esc_html( Currency::format( $bal['paid'] ) ); ?></bdi></dd>
	</dl>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yl-inline" style="margin-top:16px;align-items:end">
		<input type="hidden" name="action" value="yalla_instructor_rate"><input type="hidden" name="user" value="<?php echo esc_attr( (string) $u->ID ); ?>"><?php wp_nonce_field( 'yalla_instructor_rate' ); ?>
		<label class="yl-lf" style="flex:1"><span class="yl-lab2"><?php esc_html_e( 'Commission rate for this instructor', 'yalla-lms' ); ?></span>
		<span class="yl-unit"><input class="yl-field" type="number" name="rate" min="0" max="100" step="any" value="<?php echo esc_attr( $own ); ?>" placeholder="<?php echo esc_attr( '' !== $def ? $def : '0' ); ?>"><span>%</span></span></label>
		<button class="yl-btn" type="submit"><?php esc_html_e( 'Save rate', 'yalla-lms' ); ?></button>
	</form>
	<p class="yl-mut" style="font-size:13px;margin:8px 0 0">
		<?php
		echo esc_html(
			'' !== $def
				/* translators: %s: percent */
				? sprintf( __( 'Leave it empty to use the site rate (%s%%). It applies to their own courses; co-instructors share it.', 'yalla-lms' ), $def )
				: __( 'Leave it empty to use the site rate, which is not set yet (instructors earn nothing). It applies to their own courses; co-instructors share it.', 'yalla-lms' )
		);
		?>
	</p>
</div>
		<?php
	}

	/** Yalla Admin › Reports: instructor earnings in the range. */
	public function reports_card( $r, $range ) {
		if ( ! self::enabled() || ! WooCommerce::active() ) {
			return;
		}
		$a     = get_gmt_from_date( $range['from'] . ' 00:00:00' );
		$b     = get_gmt_from_date( gmdate( 'Y-m-d', strtotime( $range['to'] . ' +1 day' ) ) . ' 00:00:00' );
		$admin = current_user_can( 'manage_options' );
		$rows  = self::range( $a, $b, $admin ? null : array( get_current_user_id() ) );
		?>
<div class="yl-tile yl-card" style="margin-top:16px">
	<div class="yl-h2"><?php esc_html_e( 'Instructor earnings', 'yalla-lms' ); ?>
		<?php
		if ( $admin ) :
			?>
		<a href="<?php echo esc_url( Yalla_Admin::url( 'withdrawals', array( 'status' => 'balances' ) ) ); ?>"><?php esc_html_e( 'Balances and withdrawals', 'yalla-lms' ); ?></a><?php endif; ?></div>
		<?php if ( ! $rows ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'No instructor earnings in this range', 'yalla-lms' ); ?></b><?php esc_html_e( 'Earnings are written when a course order is processing or completed.', 'yalla-lms' ); ?></div>
		<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Orders', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Earned', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Reversed', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Net', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Available now', 'yalla-lms' ); ?></th></tr></thead><tbody>
			<?php
			foreach ( $rows as $uid => $x ) :
				$u = get_userdata( $uid );
				?>
	<tr><td><?php echo esc_html( $u ? $u->display_name : '#' . $uid ); ?></td><td class="num r"><?php echo esc_html( (string) $x['orders'] ); ?></td><td class="num r"><bdi><?php echo esc_html( Currency::format( $x['sales'] ) ); ?></bdi></td><td class="num r"><bdi><?php echo esc_html( Currency::format( $x['refunds'] ) ); ?></bdi></td><td class="num r"><b><bdi><?php echo esc_html( Currency::format( $x['net'] ) ); ?></bdi></b></td><td class="num r"><bdi><?php echo esc_html( Currency::format( self::balance( $uid )['available'] ) ); ?></bdi></td></tr>
			<?php endforeach; ?>
	</tbody></table></div>
		<?php endif; ?>
</div>
		<?php
	}

	/** Small money icon helper for templates. */
	public static function icon( $name ) {
		UI::e_icon( $name, 18 );
	}
}
