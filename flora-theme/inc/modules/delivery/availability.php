<?php
/**
 * When the shop can deliver: modes (same day, next day, a chosen date), the
 * weekly time slots and their capacity, closed days and special days, the
 * same-day cut-off and the preparation time. Everything in the site's time
 * zone. Slots use the Yallapp plugin's text format "10:00-13:00 | 20 | 25"
 * (start-end | capacity | extra fee).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Minutes past midnight of "HH:MM".
 *
 * @param string $time Time.
 * @return int
 */
function yf_delivery_minutes( $time ) {
	$p = explode( ':', (string) $time );
	return (int) $p[0] * 60 + (int) ( $p[1] ?? 0 );
}

/**
 * A slot's id (stable while its times stay the same).
 *
 * @param string $start HH:MM.
 * @param string $end   HH:MM.
 * @return string "10:00-13:00".
 */
function yf_delivery_slot_id( $start, $end ) {
	return $start . '-' . $end;
}

/**
 * A slot array.
 *
 * @param string     $start    HH:MM.
 * @param string     $end      HH:MM.
 * @param int|null   $capacity Orders it takes, null for no limit.
 * @param float|null $fee      Extra fee (base currency).
 * @return array
 */
function yf_delivery_make_slot( $start, $end, $capacity, $fee ) {
	return array(
		'id'       => yf_delivery_slot_id( $start, $end ),
		'start'    => $start,
		'end'      => $end,
		'label'    => $start . '–' . $end,
		'capacity' => null !== $capacity && (int) $capacity > 0 ? (int) $capacity : null,
		'fee'      => null !== $fee && (float) $fee > 0 ? round( (float) $fee, 2 ) : 0.0,
	);
}

/**
 * Parses slots written one a line (or separated by ";"), as the Yallapp
 * plugin does: "10:00-13:00 | 20 | 25".
 *
 * @param string $text Text.
 * @param int    $max  Most slots.
 * @return array[]
 */
function yf_delivery_parse_slots( $text, $max = 12 ) {
	$slots = array();
	foreach ( preg_split( '/[\r\n;]+/', (string) $text ) as $line ) {
		$parts = array_map( 'trim', explode( '|', (string) $line ) );
		if ( ! preg_match( '/^([01][0-9]|2[0-3]):([0-5][0-9])\s*[-–]\s*([01][0-9]|2[0-3]):([0-5][0-9])$/u', $parts[0], $m ) ) {
			continue;
		}
		$start = $m[1] . ':' . $m[2];
		$end   = $m[3] . ':' . $m[4];
		if ( yf_delivery_minutes( $end ) <= yf_delivery_minutes( $start ) ) {
			continue;
		}
		$cap = isset( $parts[1] ) && preg_match( '/^\d{1,5}$/', $parts[1] ) ? (int) $parts[1] : null;
		$fee = isset( $parts[2] ) && is_numeric( str_replace( ',', '.', $parts[2] ) ) ? (float) str_replace( ',', '.', $parts[2] ) : null;
		$slots[ yf_delivery_slot_id( $start, $end ) ] = yf_delivery_make_slot( $start, $end, $cap, $fee );
		if ( count( $slots ) >= $max ) {
			break;
		}
	}
	return array_values( $slots );
}

/**
 * Slots written back in the Yallapp format, one a line.
 *
 * @param array[] $slots Slots.
 * @return string
 */
function yf_delivery_slots_text( array $slots ) {
	$lines = array();
	foreach ( $slots as $s ) {
		$lines[] = $s['start'] . '-' . $s['end'] . ' | ' . ( $s['capacity'] ? (int) $s['capacity'] : '' ) . ' | ' . ( $s['fee'] > 0 ? $s['fee'] : '' );
	}
	return implode( "\n", $lines );
}

/**
 * The delivery rules from the settings, cleaned.
 *
 * @return array
 */
function yf_delivery_rules() {
	static $rules = null;
	if ( null !== $rules && ! did_action( 'yf_settings_saved' ) ) {
		return $rules;
	}
	$weekly = array();
	foreach ( (array) yf_opt( 'delivery.slots', array() ) as $row ) {
		if ( ! is_array( $row ) || empty( $row['start'] ) || empty( $row['end'] ) ) {
			continue;
		}
		if ( yf_delivery_minutes( $row['end'] ) <= yf_delivery_minutes( $row['start'] ) ) {
			continue;
		}
		$day = isset( $row['day'] ) ? (string) $row['day'] : '*';
		$day = preg_match( '/^[0-6]$/', $day ) ? $day : '*';
		$cap = isset( $row['capacity'] ) && '' !== (string) $row['capacity'] ? (int) $row['capacity'] : null;
		$fee = isset( $row['fee'] ) && '' !== (string) $row['fee'] ? (float) $row['fee'] : null;
		$weekly[ $day ][] = yf_delivery_make_slot( (string) $row['start'], (string) $row['end'], $cap, $fee );
	}
	$special = array();
	foreach ( (array) yf_opt( 'delivery.special_days', array() ) as $row ) {
		if ( ! is_array( $row ) || empty( $row['date'] ) || ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $row['date'] ) ) {
			continue;
		}
		$slots                     = trim( (string) ( $row['slots'] ?? '' ) );
		$special[ $row['date'] ] = array(
			'kind'  => 'closed' === ( $row['kind'] ?? '' ) ? 'closed' : 'special',
			'label' => is_array( $row['label'] ?? null ) ? $row['label'] : array( 'en' => (string) ( $row['label'] ?? '' ) ),
			'fee'   => isset( $row['fee'] ) && is_numeric( $row['fee'] ) ? max( 0, (float) $row['fee'] ) : 0.0,
			'slots' => '' !== $slots ? yf_delivery_parse_slots( $slots ) : null,
		);
	}
	$rules = array(
		'same_day'   => yf_on( 'delivery.same_day' ),
		'next_day'   => yf_on( 'delivery.next_day' ),
		'pick_date'  => yf_on( 'delivery.pick_date' ),
		'days_ahead' => max( 1, min( 180, (int) yf_opt( 'delivery.days_ahead', 45 ) ) ),
		'cutoff'     => (string) yf_opt( 'delivery.cutoff', '15:00' ),
		'prep'       => max( 0, (int) yf_opt( 'delivery.prep_minutes', 120 ) ),
		'closed'     => array_map( 'intval', array_filter( (array) yf_opt( 'delivery.closed_weekdays', array() ), 'is_numeric' ) ),
		'weekly'     => $weekly,
		'special'    => $special,
	);
	return $rules;
}

/**
 * A date as a DateTimeImmutable at midnight in the site's time zone.
 *
 * @param string $date Y-m-d.
 * @return DateTimeImmutable|null
 */
function yf_delivery_date_obj( $date ) {
	$d = DateTimeImmutable::createFromFormat( '!Y-m-d', (string) $date, wp_timezone() );
	return ( $d && $d->format( 'Y-m-d' ) === $date ) ? $d : null;
}

/**
 * The special day on a date (closed day, Valentine's…), or null.
 *
 * @param string $date Y-m-d.
 * @return array|null
 */
function yf_delivery_special( $date ) {
	$r = yf_delivery_rules();
	return isset( $r['special'][ $date ] ) ? $r['special'][ $date ] : null;
}

/**
 * The slots of a date: the special day's own slots, else that weekday's,
 * else the "every day" ones.
 *
 * @param string $date Y-m-d.
 * @return array[]
 */
function yf_delivery_slots_for( $date ) {
	$r   = yf_delivery_rules();
	$sp  = yf_delivery_special( $date );
	$obj = yf_delivery_date_obj( $date );
	if ( ! $obj ) {
		return array();
	}
	if ( $sp && is_array( $sp['slots'] ) ) {
		$slots = $sp['slots'];
	} else {
		$w     = $obj->format( 'w' );
		$slots = ! empty( $r['weekly'][ $w ] ) ? $r['weekly'][ $w ] : ( $r['weekly']['*'] ?? array() );
	}
	usort(
		$slots,
		static function ( $a, $b ) {
			return yf_delivery_minutes( $a['start'] ) <=> yf_delivery_minutes( $b['start'] );
		}
	);
	/**
	 * Filters a day's delivery slots.
	 *
	 * @param array  $slots Slots.
	 * @param string $date  Y-m-d.
	 */
	return (array) apply_filters( 'yf_delivery_slots', $slots, $date );
}

/**
 * Orders already booked per slot on a date (cached for the day, cleared
 * when an order is placed). Pending orders older than an hour are ignored,
 * as the Yallapp plugin does.
 *
 * @param string $date  Y-m-d.
 * @param bool   $fresh Skip the cache (at checkout).
 * @return array<string,int>
 */
function yf_delivery_slot_counts( $date, $fresh = false ) {
	if ( ! function_exists( 'wc_get_orders' ) || ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $date ) ) {
		return array();
	}
	$key = 'yf_dlv_cnt_' . $date;
	if ( ! $fresh ) {
		$cached = get_transient( $key );
		if ( is_array( $cached ) ) {
			return $cached;
		}
	}
	$counts = array();
	// meta_key / meta_value, not meta_query: WooCommerce's posts order storage
	// ignores meta_query (every order would count on every day); both the posts
	// and the HPOS storage read these two.
	$orders = wc_get_orders(
		array(
			'limit'      => 1000,
			'type'       => 'shop_order',
			'status'     => array( 'wc-processing', 'wc-completed', 'wc-on-hold', 'wc-pending' ),
			'meta_key'   => '_yallapp_delivery_date', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one day's orders.
			'meta_value' => (string) $date, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
		)
	);
	foreach ( $orders as $order ) {
		if ( ! $order instanceof WC_Order || (string) $order->get_meta( '_yallapp_delivery_date' ) !== (string) $date ) {
			continue;
		}
		$created = $order->get_date_created();
		if ( 'pending' === $order->get_status() && $created && $created->getTimestamp() < time() - HOUR_IN_SECONDS ) {
			continue;
		}
		$slot            = (string) $order->get_meta( '_yallapp_delivery_slot' );
		$counts[ $slot ] = ( $counts[ $slot ] ?? 0 ) + 1;
	}
	set_transient( $key, $counts, 10 * MINUTE_IN_SECONDS );
	return $counts;
}

/**
 * Forgets a day's slot counts.
 *
 * @param string $date Y-m-d.
 */
function yf_delivery_forget_counts( $date ) {
	if ( preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $date ) ) {
		delete_transient( 'yf_dlv_cnt_' . $date );
	}
}

/**
 * Clears the counts when an order's status changes (cancelled orders free their slot).
 *
 * @param int $order_id Order id.
 */
function yf_delivery_status_changed( $order_id ) {
	$order = function_exists( 'wc_get_order' ) ? wc_get_order( $order_id ) : null;
	if ( $order ) {
		yf_delivery_forget_counts( (string) $order->get_meta( '_yallapp_delivery_date' ) );
	}
}
add_action( 'woocommerce_order_status_changed', 'yf_delivery_status_changed' );

/**
 * One delivery day for a zone: whether it is open and its slots.
 *
 * @param string                 $date        Y-m-d.
 * @param array|null             $zone        Resolved zone (yf_delivery_zone()) or null for the shop's defaults.
 * @param DateTimeImmutable|null $now         Now (site time zone).
 * @param bool                   $with_counts Count booked orders (capacity).
 * @param bool                   $fresh       Count without the cache.
 * @param int                    $extra_lead  Extra minutes (a product that takes longer).
 * @return array {date, open, reason, when, special, special_fee, slots[], first}
 */
function yf_delivery_day( $date, $zone = null, $now = null, $with_counts = true, $fresh = false, $extra_lead = 0 ) {
	$r     = yf_delivery_rules();
	$now   = $now instanceof DateTimeImmutable ? $now : yf_now();
	$out   = array(
		'date'        => (string) $date,
		'open'        => false,
		'reason'      => 'invalid',
		'when'        => 'later',
		'special'     => '',
		'special_fee' => 0.0,
		'slots'       => array(),
		'first'       => null,
	);
	$day = yf_delivery_date_obj( $date );
	if ( ! $day ) {
		return $out;
	}
	$today = $now->setTime( 0, 0 );
	$diff  = (int) $today->diff( $day )->format( '%r%a' );
	$sp    = yf_delivery_special( $date );
	$out['when'] = 0 === $diff ? 'today' : ( 1 === $diff ? 'tomorrow' : 'later' );
	if ( $sp ) {
		$out['special']     = yf_pick( $sp['label'] );
		$out['special_fee'] = 'special' === $sp['kind'] ? (float) $sp['fee'] : 0.0;
	}
	$same  = null === $zone || ! empty( $zone['same_day'] );
	$next  = null === $zone || ! empty( $zone['next_day'] );
	$lead  = ( null === $zone ? $r['prep'] : (int) $zone['lead_minutes'] ) + max( 0, (int) $extra_lead );
	$cut   = null === $zone ? $r['cutoff'] : (string) $zone['cutoff'];
	$why   = null;
	if ( $diff < 0 ) {
		$why = 'too_soon';
	} elseif ( $diff > $r['days_ahead'] ) {
		$why = 'too_far';
	} elseif ( 0 === $diff && ! ( $r['same_day'] && $same ) ) {
		$why = 'no_same_day';
	} elseif ( 1 === $diff && ! ( $r['next_day'] && $next ) ) {
		$why = 'no_next_day';
	} elseif ( $diff >= 2 && ! $r['pick_date'] ) {
		$why = 'no_pick';
	} elseif ( in_array( (int) $day->format( 'w' ), $r['closed'], true ) || ( $sp && 'closed' === $sp['kind'] ) ) {
		$why = 'closed';
	} elseif ( 0 === $diff && '' !== $cut && yf_delivery_minutes( $now->format( 'H:i' ) ) >= yf_delivery_minutes( $cut ) ) {
		$why = 'cutoff';
	}
	$earliest = $now->getTimestamp() + $lead * MINUTE_IN_SECONDS;
	if ( null === $why && $earliest > $day->setTime( 23, 59 )->getTimestamp() ) {
		$why = 0 === $diff ? 'cutoff' : 'too_soon';
	}
	$counts = ( null === $why && $with_counts ) ? yf_delivery_slot_counts( $date, $fresh ) : array();
	$any    = false;
	$full   = 0;
	foreach ( yf_delivery_slots_for( $date ) as $s ) {
		$start_ts  = $day->setTime( (int) substr( $s['start'], 0, 2 ), (int) substr( $s['start'], 3, 2 ) )->getTimestamp();
		$late      = $start_ts < $earliest;
		$remaining = null !== $s['capacity'] ? max( 0, $s['capacity'] - (int) ( $counts[ $s['id'] ] ?? 0 ) ) : null;
		$ok        = null === $why && ! $late && 0 !== $remaining;
		if ( 0 === $remaining && ! $late ) {
			++$full;
		}
		$s['remaining']  = $remaining;
		$s['full']       = 0 === $remaining;
		$s['late']       = $late;
		$s['available']  = $ok;
		$s['total_fee']  = (float) $s['fee'] + (float) $out['special_fee'];
		$out['slots'][]  = $s;
		if ( $ok && ! $any ) {
			$out['first'] = $s;
			$any          = true;
		}
	}
	if ( null === $why && $out['slots'] && ! $any ) {
		$why = $full ? 'full' : ( 0 === $diff ? 'cutoff' : 'too_soon' );
	}
	$out['open']   = null === $why;
	$out['reason'] = $why;
	return $out;
}

/**
 * The customer's message for a day that isn't open.
 *
 * @param string|null $reason Reason from yf_delivery_day().
 * @return string
 */
function yf_delivery_reason_text( $reason ) {
	switch ( $reason ) {
		case 'closed':
			return __( 'We don’t deliver on that day. Please choose another one.', 'yalla-flora' );
		case 'cutoff':
			return __( 'Orders for today have closed. Please choose another day.', 'yalla-flora' );
		case 'no_same_day':
			return __( 'Same-day delivery isn’t available for this address.', 'yalla-flora' );
		case 'no_next_day':
			return __( 'Next-day delivery isn’t available for this address.', 'yalla-flora' );
		case 'full':
			return __( 'Every delivery time on that day is taken. Please choose another day.', 'yalla-flora' );
		case 'too_soon':
			return __( 'That day is too soon for this address. Please choose a later day.', 'yalla-flora' );
		case 'too_far':
			return __( 'That day is too far ahead. Please choose an earlier day.', 'yalla-flora' );
		case 'no_pick':
			return __( 'Please choose today or tomorrow.', 'yalla-flora' );
		default:
			return __( 'Please choose a valid delivery date.', 'yalla-flora' );
	}
}

/**
 * The first day (and slot) a zone can be delivered.
 *
 * @param array|null             $zone       Resolved zone or null.
 * @param DateTimeImmutable|null $now        Now.
 * @param int                    $extra_lead Extra minutes for a product.
 * @return array|null yf_delivery_day() of that day.
 */
function yf_delivery_earliest( $zone = null, $now = null, $extra_lead = 0 ) {
	$r   = yf_delivery_rules();
	$now = $now instanceof DateTimeImmutable ? $now : yf_now();
	$max = min( $r['days_ahead'], 60 );
	for ( $i = 0; $i <= $max; $i++ ) {
		$date = $now->modify( '+' . $i . ' day' )->format( 'Y-m-d' );
		$day  = yf_delivery_day( $date, $zone, $now, $i < 7, false, $extra_lead );
		if ( $day['open'] ) {
			return $day;
		}
	}
	return null;
}

/**
 * A date for people: "Today", "Tomorrow" or "Friday 12 December".
 *
 * @param string $date Y-m-d.
 * @param bool   $rel  Say today/tomorrow.
 * @return string
 */
function yf_delivery_date_label( $date, $rel = true ) {
	$d = yf_delivery_date_obj( $date );
	if ( ! $d ) {
		return (string) $date;
	}
	if ( $rel ) {
		$diff = (int) yf_now()->setTime( 0, 0 )->diff( $d )->format( '%r%a' );
		if ( 0 === $diff ) {
			return __( 'Today', 'yalla-flora' );
		}
		if ( 1 === $diff ) {
			return __( 'Tomorrow', 'yalla-flora' );
		}
	}
	/* translators: date format for delivery days, see https://www.php.net/date — e.g. "l j F". */
	return wp_date( _x( 'l j F', 'delivery date format', 'yalla-flora' ), $d->getTimestamp() + 12 * HOUR_IN_SECONDS, wp_timezone() );
}

/**
 * "2 h 10 min" / "45 min".
 *
 * @param int $minutes Minutes.
 * @return string
 */
function yf_delivery_duration( $minutes ) {
	$minutes = max( 1, (int) $minutes );
	$h       = intdiv( $minutes, 60 );
	$m       = $minutes % 60;
	if ( $h && $m ) {
		/* translators: 1: hours, 2: minutes. */
		return sprintf( __( '%1$d h %2$d min', 'yalla-flora' ), $h, $m );
	}
	if ( $h ) {
		/* translators: %d: hours. */
		return sprintf( __( '%d h', 'yalla-flora' ), $h );
	}
	/* translators: %d: minutes. */
	return sprintf( __( '%d min', 'yalla-flora' ), $m );
}
