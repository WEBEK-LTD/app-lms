<?php
/**
 * The arithmetic of the marketplace and memberships, with no WordPress in it
 * so it can be unit tested: commission splits, balances, withdrawal checks,
 * plan periods and the currency settings' WooCommerce equivalents.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Payments;

defined( 'ABSPATH' ) || exit;

final class Money_Math {

	/** Plan period units. */
	const UNITS = array( 'days', 'months', 'year', 'lifetime' );

	/** Settings › Monetization › Currency Position ↔ WooCommerce's woocommerce_currency_pos. */
	const POSITIONS = array(
		'Left'             => 'left',
		'Right'            => 'right',
		'Left with space'  => 'left_space',
		'Right with space' => 'right_space',
	);

	/**
	 * A commission rate in percent, 0 to 100. An empty override falls back to
	 * the site default; an empty default means 0 (nothing is earned).
	 *
	 * @param mixed $override Per-instructor rate ('' = none).
	 * @param mixed $fallback Site-wide rate ('' = none).
	 * @return float
	 */
	public static function rate( $override, $fallback ) {
		$pick = ( '' !== (string) $override && null !== $override && is_numeric( $override ) ) ? $override : $fallback;
		if ( '' === (string) $pick || ! is_numeric( $pick ) ) {
			return 0.0;
		}
		return (float) max( 0, min( 100, (float) $pick ) );
	}

	/**
	 * Shares of a course's instructor part, in percent, for each team member.
	 * Saved shares are used when they add up to more than 0 (they are scaled to
	 * 100); members without a saved share get 0. No saved shares: equal parts.
	 *
	 * @param int[] $team   User ids, author first.
	 * @param array $shares user id => share (any positive numbers).
	 * @return array user id => percent
	 */
	public static function shares( array $team, array $shares ) {
		$team = array_values( array_unique( array_map( 'intval', $team ) ) );
		if ( ! $team ) {
			return array();
		}
		$given = array();
		foreach ( $team as $uid ) {
			$given[ $uid ] = isset( $shares[ $uid ] ) && is_numeric( $shares[ $uid ] ) ? max( 0, (float) $shares[ $uid ] ) : 0.0;
		}
		$sum = array_sum( $given );
		$out = array();
		foreach ( $team as $uid ) {
			$out[ $uid ] = $sum > 0 ? $given[ $uid ] * 100 / $sum : 100 / count( $team );
		}
		return $out;
	}

	/**
	 * What each team member earns from a sale: base × rate, split by shares,
	 * rounded to cents. The rounding difference goes to the first member
	 * with a share, so the parts always add up to the instructor part.
	 *
	 * @param float $base   Line total after discounts, without tax.
	 * @param float $rate   Instructor rate in percent.
	 * @param array $shares user id => percent (from shares()).
	 * @return array user id => amount
	 */
	public static function split( $base, $rate, array $shares ) {
		$part = round( (float) $base * (float) $rate / 100, 2 );
		$out  = array();
		if ( $part <= 0 || ! $shares ) {
			return $out;
		}
		$first = null;
		foreach ( $shares as $uid => $pct ) {
			if ( $pct <= 0 ) {
				continue;
			}
			$out[ $uid ] = round( $part * $pct / 100, 2 );
			if ( null === $first ) {
				$first = $uid;
			}
		}
		if ( null !== $first ) {
			$out[ $first ] = round( $out[ $first ] + $part - array_sum( $out ), 2 );
		}
		return $out;
	}

	/**
	 * Splits a bundle line between its courses by their prices (equal parts
	 * when no course has a price).
	 *
	 * @param float $base   Line total.
	 * @param array $prices course id => price.
	 * @return array course id => amount
	 */
	public static function by_weight( $base, array $prices ) {
		if ( ! $prices ) {
			return array();
		}
		$sum = array_sum( array_map( 'floatval', $prices ) );
		$out = array();
		foreach ( $prices as $cid => $p ) {
			$out[ $cid ] = $sum > 0 ? (float) $base * (float) $p / $sum : (float) $base / count( $prices );
		}
		return $out;
	}

	/**
	 * An instructor's balance from their ledger and withdrawals.
	 *
	 * @param array $rows        Ledger rows: amount, available_at (Unix time).
	 * @param array $withdrawals Each: amount, status (pending|approved|paid|rejected).
	 * @param int   $now         Unix time.
	 * @return array earned, pending, available, requested, paid (rounded to cents).
	 */
	public static function balance( array $rows, array $withdrawals, $now ) {
		$ready   = 0.0;
		$pending = 0.0;
		foreach ( $rows as $r ) {
			if ( (int) $r['available_at'] > (int) $now ) {
				$pending += (float) $r['amount'];
			} else {
				$ready += (float) $r['amount'];
			}
		}
		$requested = 0.0;
		$paid      = 0.0;
		foreach ( $withdrawals as $w ) {
			if ( 'paid' === $w['status'] ) {
				$paid += (float) $w['amount'];
			} elseif ( in_array( $w['status'], array( 'pending', 'approved' ), true ) ) {
				$requested += (float) $w['amount'];
			}
		}
		return array(
			'earned'    => round( $ready + $pending, 2 ),
			'pending'   => round( $pending, 2 ),
			'available' => round( $ready - $requested - $paid, 2 ),
			'requested' => round( $requested, 2 ),
			'paid'      => round( $paid, 2 ),
		);
	}

	/**
	 * Why an amount can't be withdrawn, or '' when it can.
	 *
	 * @param float $amount    Asked for.
	 * @param float $available Available balance.
	 * @param float $minimum   Settings minimum (0 = none).
	 * @return string '' | not_positive | below_minimum | above_balance
	 */
	public static function withdraw_error( $amount, $available, $minimum ) {
		$amount = round( (float) $amount, 2 );
		if ( $amount <= 0 ) {
			return 'not_positive';
		}
		if ( (float) $minimum > 0 && $amount < round( (float) $minimum, 2 ) ) {
			return 'below_minimum';
		}
		if ( $amount > round( (float) $available, 2 ) ) {
			return 'above_balance';
		}
		return '';
	}

	/**
	 * End of a plan period that starts at $from, or null for lifetime.
	 * Months keep the day of the month, clamped to the month's last day
	 * (31 January + 1 month = 28 or 29 February).
	 *
	 * @param int    $from  Unix time.
	 * @param int    $count How many units.
	 * @param string $unit  days | months | year | lifetime.
	 * @return int|null
	 */
	public static function period_end( $from, $count, $unit ) {
		$count = max( 1, (int) $count );
		if ( 'lifetime' === $unit || ! in_array( $unit, self::UNITS, true ) ) {
			return null;
		}
		if ( 'days' === $unit ) {
			return (int) $from + $count * 86400;
		}
		$months = 'year' === $unit ? 12 * $count : $count;
		$y      = (int) gmdate( 'Y', $from );
		$m      = (int) gmdate( 'n', $from ) + $months;
		$d      = (int) gmdate( 'j', $from );
		$y     += intdiv( $m - 1, 12 );
		$mon    = ( ( $m - 1 ) % 12 ) + 1;
		$last   = (int) gmdate( 't', gmmktime( 0, 0, 0, $mon, 1, $y ) );
		return gmmktime( (int) gmdate( 'G', $from ), (int) gmdate( 'i', $from ), (int) gmdate( 's', $from ), $mon, min( $d, $last ), $y );
	}

	/**
	 * Where a renewal starts: at the current expiry while the plan is still
	 * running (no days are lost), else now.
	 *
	 * @param int|null $expires Current expiry (null = none).
	 * @param int      $now     Unix time.
	 * @return int
	 */
	public static function renew_from( $expires, $now ) {
		return ( null !== $expires && (int) $expires > (int) $now ) ? (int) $expires : (int) $now;
	}

	/**
	 * Does a plan cover a course?
	 *
	 * @param array $plan     scope (all|categories|courses), categories, courses.
	 * @param int   $course   Course id.
	 * @param int[] $cats     The course's category ids.
	 * @return bool
	 */
	public static function covers( array $plan, $course, array $cats ) {
		$scope = isset( $plan['scope'] ) ? $plan['scope'] : 'courses';
		if ( 'all' === $scope ) {
			return true;
		}
		if ( 'categories' === $scope ) {
			return (bool) array_intersect( array_map( 'intval', (array) $plan['categories'] ), array_map( 'intval', $cats ) );
		}
		return in_array( (int) $course, array_map( 'intval', (array) ( isset( $plan['courses'] ) ? $plan['courses'] : array() ) ), true );
	}

	/**
	 * The ISO code in a Currency option ("EGP (E£)" → "EGP").
	 *
	 * @param string $option Option text.
	 * @return string
	 */
	public static function currency_code( $option ) {
		return preg_match( '/^\s*([A-Z]{3})\b/', (string) $option, $m ) ? $m[1] : '';
	}

	/**
	 * Formats an amount with a symbol in a position (left, right, left_space, right_space).
	 *
	 * @param float  $amount   Amount.
	 * @param string $symbol   Symbol.
	 * @param string $position WooCommerce position.
	 * @param int    $decimals Decimals.
	 * @param string $dec      Decimal point.
	 * @param string $thousand Thousands separator.
	 * @return string
	 */
	public static function format( $amount, $symbol, $position, $decimals = 2, $dec = '.', $thousand = ',' ) {
		$neg = (float) $amount < 0;
		$num = number_format( abs( (float) $amount ), max( 0, (int) $decimals ), $dec, $thousand );
		switch ( $position ) {
			case 'right':
				$out = $num . $symbol;
				break;
			case 'right_space':
				$out = $num . ' ' . $symbol;
				break;
			case 'left_space':
				$out = $symbol . ' ' . $num;
				break;
			default:
				$out = $symbol . $num;
		}
		return ( $neg ? '-' : '' ) . $out;
	}
}
