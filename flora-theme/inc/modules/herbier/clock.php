<?php
/**
 * The living clock: the shop's local time and the same-day cut-off, read
 * from Flora Admin › Delivery (never invented). Before the cut-off the
 * header counts down ("Same-day: 2 h 14 min left"); after it, it names the
 * next delivery ("Tomorrow from 10:00", the first slot of the next open day).
 *
 * The page carries the facts (timestamps); assets/js/herbier.js ticks.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The city the clock is named after: the delivery promise zone's city, or
 * the last part of the site's time zone (Africa/Casablanca → Casablanca).
 *
 * @return string
 */
function yf_hb_clock_place() {
	if ( function_exists( 'yf_delivery_promise_zone' ) ) {
		$z = yf_delivery_promise_zone();
		if ( is_array( $z ) ) {
			foreach ( array( 'city_name', 'name' ) as $k ) {
				if ( ! empty( $z[ $k ] ) ) {
					return is_array( $z[ $k ] ) ? yf_pick( $z[ $k ] ) : (string) $z[ $k ];
				}
			}
			if ( ! empty( $z['names'] ) && is_array( $z['names'] ) ) {
				return yf_pick( $z['names'] );
			}
		}
	}
	$tz = (string) get_option( 'timezone_string' );
	if ( '' !== $tz && false !== strpos( $tz, '/' ) ) {
		return str_replace( '_', ' ', substr( $tz, strrpos( $tz, '/' ) + 1 ) );
	}
	return '';
}

/**
 * The facts the clock needs.
 *
 * @return array{now:int,offset:int,place:string,deadline:int,next:string,next_ts:int,state:string}
 *   deadline: today's cut-off (0 when there is no same-day today),
 *   next: words for the next delivery after the cut-off.
 */
function yf_hb_clock() {
	$now = yf_now();
	$out = array(
		'now'      => $now->getTimestamp(),
		'offset'   => (int) $now->getOffset(),
		'place'    => yf_hb_clock_place(),
		'deadline' => 0,
		'next'     => '',
		'next_ts'  => 0,
		'state'    => 'off',
	);
	if ( ! function_exists( 'yf_delivery_rules' ) || ! yf_on( 'delivery.enabled' ) ) {
		return $out;
	}
	$r    = yf_delivery_rules();
	$zone = function_exists( 'yf_delivery_promise_zone' ) ? yf_delivery_promise_zone() : null;
	$cut  = is_array( $zone ) && ! empty( $zone['cutoff'] ) ? (string) $zone['cutoff'] : (string) $r['cutoff'];

	$today = yf_delivery_day( $now->format( 'Y-m-d' ), $zone, $now, false );
	if ( $today['open'] && '' !== $cut && preg_match( '/^(\d{1,2}):(\d{2})$/', $cut, $m ) ) {
		$out['deadline'] = $now->setTime( (int) $m[1], (int) $m[2] )->getTimestamp();
		$out['state']    = 'today';
	}
	// The next delivery once today's window has closed.
	$after = $out['deadline'] ? ( new DateTimeImmutable( '@' . ( $out['deadline'] + 60 ) ) )->setTimezone( wp_timezone() ) : $now;
	$next  = yf_delivery_earliest( $zone, $after );
	if ( $next && $next['date'] === $now->format( 'Y-m-d' ) && $out['deadline'] ) {
		$next = yf_delivery_earliest( $zone, $after->modify( '+1 day' )->setTime( 0, 1 ) );
	}
	if ( $next && ! empty( $next['first'] ) ) {
		$d    = yf_delivery_date_obj( $next['date'] );
		$time = (string) $next['first']['start'];
		$diff = $d ? (int) $now->setTime( 0, 0 )->diff( $d )->format( '%r%a' ) : 2;
		if ( 1 === $diff ) {
			/* translators: %s: a time like 10:00 */
			$out['next'] = sprintf( __( 'Tomorrow from %s', 'yalla-flora' ), $time );
		} elseif ( 0 === $diff ) {
			/* translators: %s: a time like 16:00 */
			$out['next'] = sprintf( __( 'Today from %s', 'yalla-flora' ), $time );
		} else {
			/* translators: 1: a day like "Saturday 12 December", 2: a time like 10:00 */
			$out['next'] = sprintf( __( '%1$s from %2$s', 'yalla-flora' ), yf_delivery_date_label( $next['date'], false ), $time );
		}
		$out['next_ts'] = $d ? $d->setTime( (int) substr( $time, 0, 2 ), (int) substr( $time, 3, 2 ) )->getTimestamp() : 0;
		if ( 'off' === $out['state'] ) {
			$out['state'] = 'later';
		}
	}
	return $out;
}

/**
 * The clock's markup (header and product page). JS keeps it live; the
 * server-side text is right at the moment the page was made.
 *
 * @param string $context header | product.
 * @return string Safe HTML.
 */
function yf_hb_clock_html( $context = 'header' ) {
	if ( ! yf_on( 'herbier.clock' ) && 'header' === $context ) {
		return '';
	}
	$c    = yf_hb_clock();
	$left = $c['deadline'] - $c['now'];
	if ( 'today' === $c['state'] && $left > 0 ) {
		$h    = intdiv( $left, 3600 );
		$m    = intdiv( $left % 3600, 60 );
		$dur  = ( $h ? $h . ' ' . _x( 'h', 'hours, short', 'yalla-flora' ) . ' ' : '' ) . $m . ' ' . _x( 'min', 'minutes, short', 'yalla-flora' );
		/* translators: %s: time left, like "2 h 14 min" */
		$text = sprintf( __( 'Same-day: %s left', 'yalla-flora' ), $dur );
		$mode = 'open';
	} else {
		$text = $c['next'];
		$mode = 'closed';
	}
	$time = wp_date( 'H:i', $c['now'] );
	$html  = '<div class="hb-clock hb-clock--' . esc_attr( $context ) . ' is-' . esc_attr( $mode ) . '" data-hb-clock data-now="' . (int) $c['now'] . '" data-offset="' . (int) $c['offset'] . '" data-deadline="' . (int) $c['deadline'] . '" data-next="' . esc_attr( $c['next'] ) . '">';
	$html .= '<span class="hb-clock__place">' . esc_html( $c['place'] ) . '</span>';
	$html .= '<time class="hb-clock__time" data-hb-clock-time>' . esc_html( $time ) . '<span class="hb-clock__s" data-hb-clock-s>:' . esc_html( wp_date( 's', $c['now'] ) ) . '</span></time>';
	if ( '' !== $text ) {
		$html .= '<span class="hb-clock__cut"><i class="hb-clock__dot" aria-hidden="true"></i><span data-hb-clock-text>' . esc_html( $text ) . '</span></span>';
	}
	$html .= '</div>';
	return $html;
}
