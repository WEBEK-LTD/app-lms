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
	$now = yf_hb_now();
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

/**
 * Where the sun is at the shop today: sunrise and sunset from PHP's own
 * astronomy (date_sun_info) at the location of the shop's time zone (the
 * `yf_hb_sun_place` filter can set exact coordinates), and how far along
 * its arc it is.
 *
 * @param int|null $ts Timestamp (now).
 * @return array{rise:int,set:int,f:float,phase:string,words:string}
 *   f: 0 at sunrise, 1 at sunset (below 0 or above 1 at night).
 */
function yf_hb_sun( $ts = null ) {
	$ts  = null === $ts ? yf_hb_now()->getTimestamp() : (int) $ts;
	$tz  = wp_timezone();
	$loc = $tz->getLocation();
	$lat = is_array( $loc ) && isset( $loc['latitude'] ) && 0.0 !== (float) $loc['latitude'] ? (float) $loc['latitude'] : 0.0;
	$lon = is_array( $loc ) && isset( $loc['longitude'] ) ? (float) $loc['longitude'] : 0.0;
	/**
	 * Coordinates the sun is computed for.
	 *
	 * @param float[] $place [latitude, longitude].
	 */
	$place = (array) apply_filters( 'yf_hb_sun_place', array( $lat, $lon ) );
	$noon  = ( new DateTimeImmutable( '@' . $ts ) )->setTimezone( $tz )->setTime( 12, 0 )->getTimestamp();
	$info  = ( 0.0 === (float) $place[0] && 0.0 === (float) $place[1] ) ? false : date_sun_info( $noon, (float) $place[0], (float) $place[1] );
	$rise  = is_array( $info ) && is_int( $info['sunrise'] ) ? $info['sunrise'] : $noon - 6 * HOUR_IN_SECONDS;
	$set   = is_array( $info ) && is_int( $info['sunset'] ) ? $info['sunset'] : $noon + 6 * HOUR_IN_SECONDS;
	$f     = ( $ts - $rise ) / max( 1, $set - $rise );
	return array(
		'rise'  => (int) $rise,
		'set'   => (int) $set,
		'f'     => round( $f, 4 ),
		'phase' => yf_hb_sun_phase( $f ),
		'words' => yf_hb_sun_words( yf_hb_sun_phase( $f ) ),
	);
}

/**
 * The sun's phase from its place on the arc.
 *
 * @param float $f 0 at sunrise, 1 at sunset.
 * @return string before|rise|morning|high|afternoon|low|after
 */
function yf_hb_sun_phase( $f ) {
	if ( $f < 0 ) {
		return 'before';
	}
	if ( $f > 1 ) {
		return 'after';
	}
	if ( $f < 0.1 ) {
		return 'rise';
	}
	if ( $f < 0.35 ) {
		return 'morning';
	}
	if ( $f < 0.65 ) {
		return 'high';
	}
	if ( $f < 0.9 ) {
		return 'afternoon';
	}
	return 'low';
}

/**
 * Words for a phase of the sun.
 *
 * @param string $phase Phase.
 * @return string
 */
function yf_hb_sun_words( $phase = '' ) {
	$w = array(
		'before'    => __( 'before sunrise', 'yalla-flora' ),
		'rise'      => __( 'sunrise', 'yalla-flora' ),
		'morning'   => __( 'morning sun', 'yalla-flora' ),
		'high'      => __( 'sun high', 'yalla-flora' ),
		'afternoon' => __( 'afternoon sun', 'yalla-flora' ),
		'low'       => __( 'sun setting', 'yalla-flora' ),
		'after'     => __( 'after sunset', 'yalla-flora' ),
	);
	return '' === $phase ? $w : ( $w[ $phase ] ?? '' );
}

/**
 * Time left until a moment, as "2 h 44 min" (Arabic: "2 س 44 د").
 *
 * @param int $secs Seconds.
 * @return string
 */
function yf_hb_dur( $secs ) {
	$secs = max( 0, (int) $secs );
	$h    = intdiv( $secs, 3600 );
	$m    = intdiv( $secs % 3600, 60 );
	return ( $h ? $h . ' ' . _x( 'h', 'hours, short', 'yalla-flora' ) . ' ' : '' ) . $m . ' ' . _x( 'min', 'minutes, short', 'yalla-flora' );
}

/**
 * The sun-clock (header pill and phone line): the sun on its arc, the
 * shop's place and time, the sun's phase and the same-day cut-off from
 * Delivery ("Tomorrow from 10:00" after it). JS keeps it live.
 *
 * @param string $context header | line.
 * @return string Safe HTML.
 */
function yf_hb_sunclock_html( $context = 'header' ) {
	if ( ! yf_on( 'herbier.clock' ) ) {
		return '';
	}
	$c    = yf_hb_clock();
	$sun  = yf_hb_sun( $c['now'] );
	$left = $c['deadline'] - $c['now'];
	if ( 'today' === $c['state'] && $left > 0 ) {
		/* translators: %s: time left, like "2 h 14 min" */
		$text = sprintf( __( 'Same-day: %s left', 'yalla-flora' ), yf_hb_dur( $left ) );
		$mode = 'open';
	} else {
		$text = $c['next'];
		$mode = 'closed';
	}
	$f    = max( 0, min( 1, $sun['f'] ) );
	$a    = M_PI * $f;
	$x    = round( 37 - 33 * cos( $a ), 2 );
	$y    = round( 34 - 33 * sin( $a ), 2 );
	$up   = $sun['f'] >= 0 && $sun['f'] <= 1;
	$time = wp_date( 'H:i', $c['now'] );
	$data = ' data-hb-clock data-now="' . (int) $c['now'] . '" data-offset="' . (int) $c['offset'] . '" data-deadline="' . (int) $c['deadline'] . '" data-next="' . esc_attr( $c['next'] ) . '" data-rise="' . (int) $sun['rise'] . '" data-set="' . (int) $sun['set'] . '"';
	$meta = '<span class="hb-m hb-sunclock__meta"><bdi data-hb-clock-place>' . esc_html( $c['place'] ) . '</bdi> · <time data-hb-clock-time dir="ltr">' . esc_html( $time ) . '</time> · <span data-hb-sun-words>' . esc_html( $sun['words'] ) . '</span></span>';
	$cut  = '' !== $text ? '<b class="hb-sunclock__cut" data-hb-clock-text>' . esc_html( $text ) . '</b>' : '';
	if ( 'line' === $context ) {
		return '<p class="hb-sunline hb-m is-' . esc_attr( $mode ) . '"' . $data . '><time data-hb-clock-time dir="ltr">' . esc_html( $time ) . '</time> · <span data-hb-sun-words>' . esc_html( $sun['words'] ) . '</span>' . ( '' !== $text ? ' · <span data-hb-clock-text>' . esc_html( $text ) . '</span>' : '' ) . '</p>';
	}
	$svg  = '<svg class="hb-sunclock__arc" width="74" height="38" viewBox="0 0 74 38" aria-hidden="true" focusable="false">';
	$svg .= '<path d="M4 34A33 33 0 0 1 70 34" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="1.5" stroke-dasharray="2 4"/>';
	$svg .= '<path class="hb-sunclock__trail" d="M4 34A33 33 0 0 1 70 34" pathLength="100" fill="none" stroke-width="2" stroke-linecap="round" stroke-dasharray="' . round( $f * 100, 1 ) . ' 100" data-hb-sun-trail/>';
	$svg .= '<circle class="hb-sunclock__sun' . ( $up ? '' : ' is-down' ) . '" cx="' . $x . '" cy="' . $y . '" r="4.5" data-hb-sun-dot/>';
	$svg .= '</svg>';
	return '<div class="hb-sunclock hb-glass is-' . esc_attr( $mode ) . '"' . $data . ' role="group" aria-label="' . esc_attr__( 'Time at the shop', 'yalla-flora' ) . '">' . $svg . '<span class="hb-sunclock__txt">' . $meta . $cut . '</span></div>';
}

/**
 * The shop's "now". On a local development install only, `?hb_at=1215`
 * previews the page at that time of today (the clock, the sun and the
 * cut-off together), for review captures. Everywhere else it is the real
 * time.
 *
 * @return DateTimeImmutable
 */
function yf_hb_now() {
	$now = yf_now();
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a read-only preview on local installs.
	if ( 'local' === wp_get_environment_type() && isset( $_GET['hb_at'] ) && preg_match( '/^(\d{1,2}):?(\d{2})$/', (string) wp_unslash( $_GET['hb_at'] ), $m ) ) {
		$now = $now->setTime( min( 23, (int) $m[1] ), min( 59, (int) $m[2] ) );
	}
	return $now;
}


/**
 * A short date in the visitor's language ("Thu 17 Dec", "jeu. 17 déc.",
 * "الخميس 17 ديسمبر"), from Herbier's own translated names, so it follows the
 * page's language whatever the site's locale.
 *
 * @param int $ts Timestamp.
 * @return string
 */
function yf_hb_date_short( $ts ) {
	$days   = array( __( 'Sun', 'yalla-flora' ), __( 'Mon', 'yalla-flora' ), __( 'Tue', 'yalla-flora' ), __( 'Wed', 'yalla-flora' ), __( 'Thu', 'yalla-flora' ), __( 'Fri', 'yalla-flora' ), __( 'Sat', 'yalla-flora' ) );
	$months = array( __( 'Jan', 'yalla-flora' ), __( 'Feb', 'yalla-flora' ), __( 'Mar', 'yalla-flora' ), __( 'Apr', 'yalla-flora' ), __( 'May', 'yalla-flora' ), __( 'Jun', 'yalla-flora' ), __( 'Jul', 'yalla-flora' ), __( 'Aug', 'yalla-flora' ), __( 'Sep', 'yalla-flora' ), __( 'Oct', 'yalla-flora' ), __( 'Nov', 'yalla-flora' ), __( 'Dec', 'yalla-flora' ) );
	$w      = (int) wp_date( 'w', (int) $ts );
	$n      = (int) wp_date( 'n', (int) $ts ) - 1;
	/* translators: 1: weekday, 2: day of the month, 3: month (short names) */
	return sprintf( __( '%1$s %2$s %3$s', 'yalla-flora' ), $days[ $w ], wp_date( 'j', (int) $ts ), $months[ $n ] );
}

/**
 * A full date in the page's language: the site's own date format in the
 * default language; elsewhere day, month and year with the month spelled
 * from the theme's own translations, so it reads in Arabic and French even
 * without WordPress's language packs (digits stay Western).
 *
 * @param int $ts Timestamp.
 * @return string
 */
function yf_hb_date_long( $ts ) {
	$ts = (int) $ts;
	if ( ! function_exists( 'yf_lang' ) || ! function_exists( 'yf_default_lang' ) || yf_lang() === yf_default_lang() ) {
		return wp_date( (string) get_option( 'date_format', 'F j, Y' ), $ts );
	}
	$months = array( __( 'January', 'yalla-flora' ), __( 'February', 'yalla-flora' ), __( 'March', 'yalla-flora' ), __( 'April', 'yalla-flora' ), __( 'May', 'yalla-flora' ), __( 'June', 'yalla-flora' ), __( 'July', 'yalla-flora' ), __( 'August', 'yalla-flora' ), __( 'September', 'yalla-flora' ), __( 'October', 'yalla-flora' ), __( 'November', 'yalla-flora' ), __( 'December', 'yalla-flora' ) );
	/* translators: a full date: 1: day of the month, 2: month name, 3: year */
	return sprintf( _x( '%1$s %2$s %3$s', 'full date: day, month, year', 'yalla-flora' ), wp_date( 'j', $ts ), $months[ (int) wp_date( 'n', $ts ) - 1 ], wp_date( 'Y', $ts ) );
}
