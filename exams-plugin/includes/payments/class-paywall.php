<?php
/**
 * Who has to pay before (or after) an exam, how much, and for how long.
 *
 * An exam is paid when one of its payment methods is on and set up: PayPal,
 * Stripe or Razorpay (with their keys), a WooCommerce product, or an Easy
 * Digital Downloads download. Exams taken inside a course never ask: the
 * course is what is sold there.
 *
 * Settings › Payment type (exam_payment_type): prepay asks before the start;
 * postpay lets the exam be taken and keeps the result locked until that
 * attempt is paid for.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Models\Attempt;
use YallaExams\Models\Order;

defined( 'ABSPATH' ) || exit;

final class Paywall {

	/** @var Gateway[]|null */
	private static $gateways = null;

	/**
	 * The hosted-page gateways: key => object.
	 *
	 * @return Gateway[]
	 */
	public static function gateways() {
		if ( null === self::$gateways ) {
			$all = array(
				'stripe'   => new Gateway_Stripe(),
				'paypal'   => new Gateway_Paypal(),
				'razorpay' => new Gateway_Razorpay(),
			);
			/**
			 * Payment gateways for single exams (objects extending Payments\Gateway).
			 *
			 * @param Gateway[] $all key => gateway.
			 */
			self::$gateways = (array) apply_filters( 'yalla_exams_gateways', $all );
		}
		return self::$gateways;
	}

	/** One gateway, or null. */
	public static function gateway( $key ) {
		$all = self::gateways();
		return isset( $all[ $key ] ) ? $all[ $key ] : null;
	}

	/**
	 * What an exam costs through one gateway: amount, currency and terms.
	 *
	 * @param int    $exam_id Exam.
	 * @param string $key     stripe | paypal | razorpay | woocommerce | edd.
	 * @return array{amount:float,currency:string,terms:string,period:int,unit:string,attempts:int}
	 */
	public static function price( $exam_id, $key ) {
		$s        = Settings::exam( (int) $exam_id );
		$currency = Money::code( $s[ 'exam_' . $key . '_currency' ] ?? '' );
		$currency = '' !== $currency ? $currency : Money::code( $s['currency'] ?? '' );
		$currency = '' !== $currency ? $currency : Money::site_currency();
		$amount   = (float) ( $s[ 'exam_' . $key . '_amount' ] ?? 0 );
		$amount   = $amount > 0 ? $amount : (float) ( $s['price'] ?? 0 );
		$terms    = (string) ( $s['payment_terms'] ?? 'default' );
		if ( isset( Fields::terms()[ $terms ] ) ) {
			$period   = (int) ( $s['payment_period'] ?? 1 );
			$unit     = (string) ( $s['payment_period_unit'] ?? 'month' );
			$attempts = (int) ( $s['payment_attempts'] ?? 1 );
		} else {
			$terms    = (string) Settings::get( $key . '_terms', 'lifetime' );
			$terms    = isset( Fields::terms()[ $terms ] ) ? $terms : 'lifetime';
			$period   = (int) Settings::get( $key . '_period', 1 );
			$unit     = (string) Settings::get( $key . '_period_unit', 'month' );
			$attempts = (int) Settings::get( $key . '_attempts', 1 );
		}
		return array(
			'amount'   => Money::round( $amount, $currency ),
			'currency' => $currency,
			'terms'    => $terms,
			'period'   => max( 1, $period ),
			'unit'     => isset( Fields::units()[ $unit ] ) ? $unit : 'month',
			'attempts' => max( 1, $attempts ),
		);
	}

	/**
	 * The ways an exam can be bought now: key => price row + name.
	 *
	 * @param int $exam_id Exam.
	 * @return array
	 */
	public static function offers( $exam_id ) {
		$s   = Settings::exam( (int) $exam_id );
		$out = array();
		foreach ( self::gateways() as $k => $g ) {
			if ( ! empty( $s[ $k . '_on' ] ) && $g->ready() ) {
				$p = self::price( $exam_id, $k );
				if ( $p['amount'] > 0 ) {
					$out[ $k ] = $p + array(
						'name' => $g->name(),
						'note' => (string) ( $s[ 'exam_' . $k . '_message' ] ?? '' ),
					);
				}
			}
		}
		$pid = Woo::product_of( $exam_id );
		if ( $pid ) {
			$product            = wc_get_product( $pid );
			$out['woocommerce'] = array_merge(
				self::price( $exam_id, 'woocommerce' ),
				array(
					'amount'   => (float) $product->get_price(),
					'currency' => Money::code( get_woocommerce_currency() ),
					'name'     => __( 'Checkout', 'yalla-exams' ),
					'note'     => (string) ( $s['exam_woocommerce_message'] ?? '' ),
					'product'  => $pid,
				)
			);
		}
		$dl = Edd::download_of( $exam_id );
		if ( $dl ) {
			$out['edd'] = array_merge(
				self::price( $exam_id, 'edd' ),
				array(
					'amount'   => (float) edd_get_download_price( $dl ),
					'currency' => Money::code( function_exists( 'edd_get_currency' ) ? edd_get_currency() : '' ),
					'terms'    => 'lifetime',
					'name'     => __( 'Easy Digital Downloads', 'yalla-exams' ),
					'note'     => '',
					'download' => $dl,
				)
			);
		}
		/**
		 * The ways a single exam can be bought.
		 *
		 * @param array $out     key => offer.
		 * @param int   $exam_id Exam.
		 */
		return (array) apply_filters( 'yalla_exams_offers', $out, (int) $exam_id );
	}

	/** Does the exam ask for a payment? */
	public static function is_paid( $exam_id ) {
		return (bool) self::offers( $exam_id );
	}

	/** Pay after the exam (the result waits) instead of before it? */
	public static function after( $exam_id ) {
		return 'postpay' === Settings::exam_value( (int) $exam_id, 'exam_payment_type', 'prepay' );
	}

	/** People who never pay: those who can edit the exam. */
	public static function free_for( $user_id, $exam_id ) {
		return $user_id && user_can( (int) $user_id, 'edit_post', (int) $exam_id );
	}

	/**
	 * The paid order that gives access now (ours, or a WooCommerce or EDD
	 * purchase made outside our orders), or null.
	 *
	 * @param int $exam_id Exam.
	 * @param int $user_id User.
	 * @return array|null Order row, or array( 'id' => 0 ) for an outside purchase.
	 */
	public static function access( $exam_id, $user_id ) {
		if ( ! $user_id ) {
			return null;
		}
		$o = Order::access( (int) $exam_id, (int) $user_id );
		if ( $o ) {
			return $o;
		}
		$dl = Edd::download_of( $exam_id );
		if ( $dl && function_exists( 'edd_has_user_purchased' ) && edd_has_user_purchased( (int) $user_id, $dl ) ) {
			return array(
				'id'    => 0,
				'terms' => 'lifetime',
			);
		}
		return null;
	}

	/**
	 * The checkout page of an exam.
	 *
	 * @param int $exam_id Exam.
	 * @param int $attempt Attempt to pay for (pay after), or 0.
	 * @return string
	 */
	public static function checkout_url( $exam_id, $attempt = 0 ) {
		return add_query_arg(
			array_filter(
				array(
					'yalla_exam_pay' => (int) $exam_id,
					'attempt'        => (int) $attempt,
				)
			),
			home_url( '/' )
		);
	}

	/**
	 * yalla_exams_can_start: a paid exam needs a paid order (prepay).
	 *
	 * @param true|WP_Error $ok        Answer so far.
	 * @param int           $user_id   User.
	 * @param int           $exam_id   Exam.
	 * @param int           $course_id Course.
	 * @return true|WP_Error
	 */
	public static function can_start( $ok, $user_id, $exam_id, $course_id ) {
		if ( is_wp_error( $ok ) || $course_id > 0 || self::after( $exam_id ) || self::free_for( $user_id, $exam_id ) || ! self::is_paid( $exam_id ) ) {
			return $ok;
		}
		if ( ! $user_id ) {
			return new WP_Error(
				'sign_in',
				__( 'Sign in to buy this exam.', 'yalla-exams' ),
				array(
					'login'    => true,
					'checkout' => self::checkout_url( $exam_id ),
					'status'   => 401,
				)
			);
		}
		if ( self::access( $exam_id, $user_id ) ) {
			return $ok;
		}
		return new WP_Error(
			'payment_required',
			self::price_line( $exam_id ),
			array(
				'checkout' => self::checkout_url( $exam_id ),
				'status'   => 402,
			)
		);
	}

	/** "This exam costs $10. Buy it to start." */
	public static function price_line( $exam_id, $after = false ) {
		$offers = self::offers( $exam_id );
		$first  = $offers ? reset( $offers ) : null;
		if ( ! $first || $first['amount'] <= 0 ) {
			return $after ? __( 'Pay for this exam to see your result.', 'yalla-exams' ) : __( 'Buy this exam to start it.', 'yalla-exams' );
		}
		$price = Money::format( $first['amount'], $first['currency'] );
		/* translators: %s: price */
		return sprintf( $after ? __( 'Your result is ready. Pay %s to see it.', 'yalla-exams' ) : __( 'This exam costs %s. Buy it to start.', 'yalla-exams' ), $price );
	}

	/** What the terms give, in words. */
	public static function terms_line( array $p ) {
		switch ( $p['terms'] ) {
			case 'onetime':
				return __( 'One attempt', 'yalla-exams' );
			case 'count':
				/* translators: %d: attempts */
				return sprintf( _n( '%d attempt', '%d attempts', (int) $p['attempts'], 'yalla-exams' ), (int) $p['attempts'] );
			case 'period':
				$n     = (int) $p['period'];
				$units = array(
					/* translators: %d: number of days */
					'day'   => _n( 'Access for %d day', 'Access for %d days', $n, 'yalla-exams' ),
					/* translators: %d: number of weeks */
					'week'  => _n( 'Access for %d week', 'Access for %d weeks', $n, 'yalla-exams' ),
					/* translators: %d: number of months */
					'month' => _n( 'Access for %d month', 'Access for %d months', $n, 'yalla-exams' ),
					/* translators: %d: number of years */
					'year'  => _n( 'Access for %d year', 'Access for %d years', $n, 'yalla-exams' ),
				);
				return sprintf( $units[ $p['unit'] ] ?? $units['month'], $n );
		}
		return __( 'Access for good', 'yalla-exams' );
	}

	/**
	 * yalla_exams_started: the attempt uses the order that paid for it.
	 *
	 * @param array $a Attempt.
	 */
	public static function started( $a ) {
		if ( ! is_array( $a ) || ! empty( $a['course_id'] ) || empty( $a['user_id'] ) || self::after( $a['exam_id'] ) ) {
			return;
		}
		$o = Order::access( (int) $a['exam_id'], (int) $a['user_id'] );
		if ( $o && ! self::free_for( $a['user_id'], $a['exam_id'] ) ) {
			Orders::bind( $o, (int) $a['id'] );
		}
	}

	/**
	 * yalla_exams_result_locked (asked by the result page): a pay-after
	 * attempt keeps its result hidden until it is paid for.
	 *
	 * @param bool  $locked Locked so far.
	 * @param array $a      Attempt.
	 * @return bool
	 */
	public static function result_locked( $locked, $a ) {
		if ( $locked || ! is_array( $a ) ) {
			return (bool) $locked;
		}
		return self::unpaid_after( $a );
	}

	/** Is this a pay-after attempt that isn't paid for? */
	public static function unpaid_after( array $a ) {
		if ( ! empty( $a['course_id'] ) || ! empty( $a['order_id'] ) || ! self::after( $a['exam_id'] ) || self::free_for( $a['user_id'], $a['exam_id'] ) || ! self::is_paid( $a['exam_id'] ) ) {
			return false;
		}
		// Bought for good (or for a period) before: nothing more to pay.
		$o = $a['user_id'] ? Order::access( (int) $a['exam_id'], (int) $a['user_id'] ) : null;
		if ( $o ) {
			Orders::bind( $o, (int) $a['id'] );
			return false;
		}
		return null === self::access( $a['exam_id'], $a['user_id'] );
	}

	/** May this user pay for this attempt? */
	public static function attempt_for( $attempt_id, $exam_id, $user_id ) {
		$a = $attempt_id ? Attempt::get( (int) $attempt_id ) : null;
		return $a && (int) $a['exam_id'] === (int) $exam_id && (int) $a['user_id'] === (int) $user_id ? $a : null;
	}
}
