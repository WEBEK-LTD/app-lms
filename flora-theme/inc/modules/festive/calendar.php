<?php
/**
 * Festive: when each occasion falls.
 *
 * Gregorian occasions come from a fixed day, a range or a weekday rule.
 * Hijri occasions come from the Umm al-Qura calendar: PHP's intl extension
 * when it is there (IntlCalendar, "islamic-umalqura"), otherwise the bundled
 * table (hijri-table.php, 1447–1460). Morocco declares the months by its own
 * moon sighting, often a day after Umm al-Qura, so the result moves by the
 * "Hijri offset" setting (default +1) unless the owner typed the date for
 * that year (festive.hijri_overrides).
 *
 * Dates are Y-m-d strings in the site's time zone.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The Hijri days the occasions start from.
 *
 * @return array<string,array{0:int,1:int,2:string}> event => [ month, day, label ].
 */
function yf_festive_hijri_events() {
	return array(
		'muharram' => array( 1, 1, __( '1 Muharram (Islamic New Year)', 'yalla-flora' ) ),
		'mawlid'   => array( 3, 12, __( '12 Rabi’ al-Awwal (Mawlid)', 'yalla-flora' ) ),
		'ramadan'  => array( 9, 1, __( '1 Ramadan', 'yalla-flora' ) ),
		'shawwal'  => array( 10, 1, __( '1 Shawwal (Eid al-Fitr)', 'yalla-flora' ) ),
		'adha'     => array( 12, 10, __( '10 Dhu al-Hijjah (Eid al-Adha)', 'yalla-flora' ) ),
	);
}

/**
 * Today in the site's time zone (filterable for tests and previews).
 *
 * @return string Y-m-d.
 */
function yf_festive_today() {
	/**
	 * Filters "today" for the occasion calendar.
	 *
	 * @param string $today Y-m-d in the site's time zone.
	 */
	return (string) apply_filters( 'yf_festive_today', current_time( 'Y-m-d' ) );
}

/**
 * Adds days to a date.
 *
 * @param string $ymd  Y-m-d.
 * @param int    $days Days (may be negative).
 * @return string
 */
function yf_festive_add_days( $ymd, $days ) {
	$t = strtotime( $ymd . ' 12:00:00 UTC' );
	return gmdate( 'Y-m-d', $t + (int) $days * 86400 );
}

/**
 * The n-th weekday of a month.
 *
 * @param int $year  Year.
 * @param int $month Month 1–12.
 * @param int $nth   1–4, or -1 for the last.
 * @param int $dow   0 = Sunday … 6 = Saturday.
 * @return string Y-m-d.
 */
function yf_festive_nth_weekday( $year, $month, $nth, $dow ) {
	if ( $nth < 0 ) {
		$last = (int) gmdate( 't', gmmktime( 12, 0, 0, $month, 1, $year ) );
		$w    = (int) gmdate( 'w', gmmktime( 12, 0, 0, $month, $last, $year ) );
		$day  = $last - ( ( $w - $dow + 7 ) % 7 );
	} else {
		$w   = (int) gmdate( 'w', gmmktime( 12, 0, 0, $month, 1, $year ) );
		$day = 1 + ( ( $dow - $w + 7 ) % 7 ) + 7 * ( $nth - 1 );
	}
	return sprintf( '%04d-%02d-%02d', $year, $month, $day );
}

/**
 * A Hijri date as Gregorian, by Umm al-Qura, before the offset.
 *
 * @param int    $hy    Hijri year.
 * @param string $event Event key (yf_festive_hijri_events()).
 * @return string Y-m-d, or '' when unknown.
 */
function yf_festive_hijri_raw( $hy, $event ) {
	static $table = null, $memo = array();
	$events = yf_festive_hijri_events();
	if ( ! isset( $events[ $event ] ) ) {
		return '';
	}
	$key = $hy . '/' . $event;
	if ( isset( $memo[ $key ] ) ) {
		return $memo[ $key ];
	}
	$out = '';
	if ( class_exists( 'IntlCalendar' ) && apply_filters( 'yf_festive_use_intl', true ) ) {
		$cal = IntlCalendar::createInstance( 'UTC', 'en_US@calendar=islamic-umalqura' );
		if ( $cal && 'islamic-umalqura' === $cal->getType() ) {
			$cal->clear();
			$cal->set( (int) $hy, $events[ $event ][0] - 1, $events[ $event ][1], 12, 0, 0 );
			$ms = $cal->getTime();
			if ( is_numeric( $ms ) ) {
				$out = gmdate( 'Y-m-d', (int) floor( $ms / 1000 ) );
			}
		}
	}
	if ( '' === $out ) {
		if ( null === $table ) {
			$table = (array) require __DIR__ . '/hijri-table.php';
		}
		$out = isset( $table[ $hy ][ $event ] ) ? (string) $table[ $hy ][ $event ] : '';
	}
	$memo[ $key ] = $out;
	return $out;
}

/**
 * A Hijri date as Gregorian, as the shop's country will observe it: the
 * owner's date for that year when typed, otherwise Umm al-Qura plus the offset.
 *
 * @param int    $hy    Hijri year.
 * @param string $event Event key.
 * @return string Y-m-d or ''.
 */
function yf_festive_hijri( $hy, $event ) {
	foreach ( (array) yf_opt( 'festive.hijri_overrides', array() ) as $row ) {
		if ( is_array( $row ) && (int) ( $row['year'] ?? 0 ) === (int) $hy && ( $row['event'] ?? '' ) === $event && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) ( $row['date'] ?? '' ) ) ) {
			return (string) $row['date'];
		}
	}
	$raw = yf_festive_hijri_raw( $hy, $event );
	if ( '' === $raw ) {
		return '';
	}
	$offset = max( -1, min( 2, (int) yf_opt( 'festive.hijri_offset', 1 ) ) );
	return yf_festive_add_days( $raw, $offset );
}

/**
 * The Hijri year a Gregorian year mostly falls in (approximate, ±1).
 *
 * @param int $gy Gregorian year.
 * @return int
 */
function yf_festive_hijri_year_of( $gy ) {
	return (int) floor( ( $gy - 622 ) * 33 / 32 ) + 1;
}

/**
 * Occurrences of an occasion around a Gregorian year: a list of
 * [ start, end ] (Y-m-d), sorted, covering the year before to the year after.
 *
 * @param array $o  Occasion (yf_festive_get()).
 * @param int   $gy Gregorian year in the middle.
 * @return array<int,array{start:string,end:string}>
 */
function yf_festive_occurrences( array $o, $gy ) {
	$out  = array();
	$date = (array) ( $o['date'] ?? array() );
	$type = (string) ( $date['type'] ?? 'fixed' );
	$push = static function ( $s, $e ) use ( &$out ) {
		if ( '' !== $s && '' !== $e ) {
			$out[] = array(
				'start' => $s,
				'end'   => $e < $s ? $s : $e,
			);
		}
	};
	for ( $y = $gy - 1; $y <= $gy + 1; $y++ ) {
		switch ( $type ) {
			case 'fixed':
				$md = isset( $o['id'] ) ? yf_festive_md( 'festive.' . $o['id'] . '.md', (string) $date['md'] ) : (string) $date['md'];
				if ( '02-29' === $md && ! checkdate( 2, 29, $y ) ) {
					$md = '02-28';
				}
				$push( $y . '-' . $md, $y . '-' . $md );
				break;
			case 'yennayer':
				$d = '13' === (string) yf_opt( 'festive.yennayer.day', '14' ) ? '01-13' : '01-14';
				$push( $y . '-' . $d, $y . '-' . $d );
				break;
			case 'range':
				$from = yf_festive_md( 'festive.' . $date['key'] . '.from', $date['from'] );
				$to   = yf_festive_md( 'festive.' . $date['key'] . '.to', $date['to'] );
				$push( $y . '-' . $from, ( $to < $from ? $y + 1 : $y ) . '-' . $to );
				break;
			case 'rule':
				$d = yf_festive_rule_date( (string) $date['key'], $y );
				$push( $d, $d );
				break;
			case 'custom':
				if ( empty( $date['yearly'] ) ) {
					if ( $y === $gy ) {
						$push( $date['from'], $date['to'] );
					}
					break;
				}
				$span = (int) round( ( strtotime( $date['to'] . ' 12:00 UTC' ) - strtotime( $date['from'] . ' 12:00 UTC' ) ) / 86400 );
				$md   = substr( $date['from'], 5 );
				if ( '02-29' === $md && ! checkdate( 2, 29, $y ) ) {
					$md = '02-28';
				}
				$push( $y . '-' . $md, yf_festive_add_days( $y . '-' . $md, $span ) );
				break;
		}
	}
	if ( 'hijri' === $type ) {
		$h0 = yf_festive_hijri_year_of( $gy - 1 );
		$h1 = yf_festive_hijri_year_of( $gy + 1 ) + 1;
		for ( $hy = $h0; $hy <= $h1; $hy++ ) {
			$start = yf_festive_hijri( $hy, $date['event'] );
			if ( '' === $start ) {
				continue;
			}
			if ( ! empty( $date['until'] ) ) {
				$next = yf_festive_hijri( $hy, $date['until'] );
				$end  = '' !== $next ? yf_festive_add_days( $next, -1 ) : yf_festive_add_days( $start, 29 );
			} else {
				$end = yf_festive_add_days( $start, max( 1, (int) ( $date['days'] ?? 1 ) ) - 1 );
			}
			$push( $start, $end );
		}
	}
	$out = yf_festive_exact_dates( $o, $out );
	usort(
		$out,
		static function ( $a, $b ) {
			return strcmp( $a['start'], $b['start'] );
		}
	);
	return $out;
}

/**
 * The owner's exact dates for an occasion (festive.<id>.dates): in each year
 * where the owner set dates, they replace the calculated occurrences that
 * start in that year.
 *
 * @param array $o   Occasion.
 * @param array $out Calculated occurrences.
 * @return array
 */
function yf_festive_exact_dates( array $o, array $out ) {
	if ( empty( $o['id'] ) ) {
		return $out;
	}
	$set = array();
	foreach ( (array) yf_opt( 'festive.' . $o['id'] . '.dates', array() ) as $row ) {
		$from = is_array( $row ) ? (string) ( $row['from'] ?? '' ) : '';
		$to   = is_array( $row ) ? (string) ( $row['to'] ?? '' ) : '';
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $from ) ) {
			continue;
		}
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $to ) || $to < $from ) {
			$to = $from;
		}
		$set[] = array(
			'start' => $from,
			'end'   => $to,
		);
	}
	if ( ! $set ) {
		return $out;
	}
	$years = array();
	foreach ( $set as $r ) {
		$years[ substr( $r['start'], 0, 4 ) ] = true;
	}
	$keep = array();
	foreach ( $out as $r ) {
		if ( empty( $years[ substr( $r['start'], 0, 4 ) ] ) ) {
			$keep[] = $r;
		}
	}
	return array_merge( $keep, $set );
}

/**
 * Mother's or Father's Day in a year, by the chosen rule.
 *
 * @param string $key  mothers | fathers.
 * @param int    $year Year.
 * @return string Y-m-d.
 */
function yf_festive_rule_date( $key, $year ) {
	$rule = (string) yf_opt( 'festive.' . $key . '.rule', 'mothers' === $key ? 'last-sun-may' : 'third-sun-jun' );
	switch ( $rule ) {
		case 'second-sun-may':
			return yf_festive_nth_weekday( $year, 5, 2, 0 );
		case 'mar-21':
			return $year . '-03-21';
		case 'jun-21':
			return $year . '-06-21';
		case 'third-sun-jun':
			return yf_festive_nth_weekday( $year, 6, 3, 0 );
		case 'custom':
			$md = yf_festive_md( 'festive.' . $key . '.date', 'mothers' === $key ? '05-31' : '06-21' );
			return $year . '-' . $md;
		case 'last-sun-may':
		default:
			return 'mothers' === $key ? yf_festive_nth_weekday( $year, 5, -1, 0 ) : yf_festive_nth_weekday( $year, 6, 3, 0 );
	}
}

/**
 * Where an occasion stands on a day: showing now, and its current or next
 * dates (with the run window around them).
 *
 * @param array       $o     Occasion.
 * @param string|null $today Y-m-d; today when null.
 * @return array{active:bool,start:string,end:string,show_from:string,show_to:string}
 */
function yf_festive_status( array $o, $today = null ) {
	$today  = null === $today ? yf_festive_today() : $today;
	$gy     = (int) substr( $today, 0, 4 );
	$before = (int) ( $o['before'] ?? 0 );
	$after  = (int) ( $o['after'] ?? 0 );
	$best   = null;
	foreach ( yf_festive_occurrences( $o, $gy ) as $occ ) {
		$from = yf_festive_add_days( $occ['start'], -$before );
		$to   = yf_festive_add_days( $occ['end'], $after );
		if ( $to < $today ) {
			continue;
		}
		$best = array(
			'active'    => $from <= $today,
			'start'     => $occ['start'],
			'end'       => $occ['end'],
			'show_from' => $from,
			'show_to'   => $to,
		);
		break;
	}
	if ( null === $best ) {
		$best = array(
			'active'    => false,
			'start'     => '',
			'end'       => '',
			'show_from' => '',
			'show_to'   => '',
		);
	}
	return $best;
}

/**
 * A date for people: "14 Feb 2027" in the admin's language.
 *
 * @param string $ymd Y-m-d.
 * @return string
 */
function yf_festive_human_date( $ymd ) {
	if ( '' === $ymd ) {
		return '';
	}
	$t = strtotime( $ymd . ' 12:00:00 UTC' );
	return function_exists( 'wp_date' ) ? (string) wp_date( get_option( 'date_format', 'j M Y' ), $t, new DateTimeZone( 'UTC' ) ) : gmdate( 'j M Y', $t );
}

/**
 * A run of days for people: "14 Feb 2027" or "18 Feb – 19 Mar 2027".
 *
 * @param string $start Y-m-d.
 * @param string $end   Y-m-d.
 * @return string
 */
function yf_festive_human_span( $start, $end ) {
	if ( '' === $start ) {
		return '';
	}
	if ( $start === $end || '' === $end ) {
		return yf_festive_human_date( $start );
	}
	/* translators: 1: first day, 2: last day. */
	return sprintf( __( '%1$s – %2$s', 'yalla-flora' ), yf_festive_human_date( $start ), yf_festive_human_date( $end ) );
}
