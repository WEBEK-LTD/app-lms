<?php
/**
 * Live class time math: local time in a time zone to UTC and back, the join
 * window and the reminder time. Pure PHP, no WordPress, so it is unit tested.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Live;

defined( 'ABSPATH' ) || exit;

final class Schedule {

	/** Minutes before the start when "Join" opens, unless the settings say otherwise. */
	const JOIN_WINDOW = 10;

	/** Is this an IANA time zone name PHP knows (or "UTC")? */
	public static function valid_timezone( $tz ) {
		$tz = (string) $tz;
		if ( '' === $tz ) {
			return false;
		}
		return 'UTC' === $tz || in_array( $tz, \DateTimeZone::listIdentifiers(), true );
	}

	/**
	 * A wall-clock time in a time zone as a UTC timestamp.
	 *
	 * @param string $local "Y-m-d H:i" or "Y-m-d\TH:i" (seconds optional).
	 * @param string $tz    IANA name; anything else falls back to UTC.
	 * @return int|null Null when the time can't be read.
	 */
	public static function to_utc( $local, $tz ) {
		$local = trim( str_replace( 'T', ' ', (string) $local ) );
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/', $local ) ) {
			return null;
		}
		if ( strlen( $local ) === 16 ) {
			$local .= ':00';
		}
		$zone = new \DateTimeZone( self::valid_timezone( $tz ) ? $tz : 'UTC' );
		$d    = \DateTimeImmutable::createFromFormat( 'Y-m-d H:i:s', $local, $zone );
		$errs = \DateTimeImmutable::getLastErrors();
		if ( ! $d || ( is_array( $errs ) && ( $errs['warning_count'] || $errs['error_count'] ) ) ) {
			return null;
		}
		return $d->getTimestamp();
	}

	/**
	 * A UTC timestamp as wall-clock time in a time zone.
	 *
	 * @param int    $ts     Timestamp.
	 * @param string $tz     IANA name.
	 * @param string $format PHP date format.
	 * @return string
	 */
	public static function local( $ts, $tz, $format = 'Y-m-d\TH:i' ) {
		$zone = new \DateTimeZone( self::valid_timezone( $tz ) ? $tz : 'UTC' );
		return ( new \DateTimeImmutable( '@' . (int) $ts ) )->setTimezone( $zone )->format( $format );
	}

	/** ISO 8601 in UTC with a Z, e.g. 2026-12-01T17:00:00Z. Null for no time. */
	public static function iso( $ts ) {
		return $ts ? gmdate( 'Y-m-d\TH:i:s\Z', (int) $ts ) : null;
	}

	/** Offset label of a zone at a moment, e.g. "UTC+03:00". */
	public static function offset_label( $ts, $tz ) {
		$zone = new \DateTimeZone( self::valid_timezone( $tz ) ? $tz : 'UTC' );
		$off  = $zone->getOffset( new \DateTimeImmutable( '@' . (int) $ts ) );
		$sign = $off < 0 ? '-' : '+';
		$off  = abs( $off );
		return sprintf( 'UTC%s%02d:%02d', $sign, intdiv( $off, 3600 ), intdiv( $off % 3600, 60 ) );
	}

	/** When "Join" opens. */
	public static function opens_at( $start, $window_minutes ) {
		return (int) $start - max( 0, (int) $window_minutes ) * 60;
	}

	/** When the class ends. */
	public static function ends_at( $start, $duration_minutes ) {
		return (int) $start + max( 1, (int) $duration_minutes ) * 60;
	}

	/**
	 * Where a class stands at $now.
	 *
	 * @param int  $now              Now (UTC timestamp).
	 * @param int  $start            Start (UTC timestamp).
	 * @param int  $duration_minutes Length.
	 * @param int  $window_minutes   Join opens this many minutes before the start.
	 * @param bool $has_recording    A recording link is set.
	 * @return string upcoming | open (join is open, not started) | live | ended | recording
	 */
	public static function state( $now, $start, $duration_minutes, $window_minutes, $has_recording = false ) {
		$now   = (int) $now;
		$start = (int) $start;
		if ( ! $start ) {
			return $has_recording ? 'recording' : 'upcoming';
		}
		if ( $now >= self::ends_at( $start, $duration_minutes ) ) {
			return $has_recording ? 'recording' : 'ended';
		}
		if ( $now >= $start ) {
			return 'live';
		}
		return $now >= self::opens_at( $start, $window_minutes ) ? 'open' : 'upcoming';
	}

	/** Students may join now (from the window until the end). */
	public static function can_join( $now, $start, $duration_minutes, $window_minutes ) {
		return in_array( self::state( $now, $start, $duration_minutes, $window_minutes ), array( 'open', 'live' ), true );
	}

	/**
	 * When to send the reminder, or null when there is nothing to send
	 * (no reminder, or the class has already started).
	 *
	 * @param int $start   Start.
	 * @param int $minutes Minutes before.
	 * @param int $now     Now.
	 * @return int|null A time not earlier than $now.
	 */
	public static function reminder_at( $start, $minutes, $now ) {
		$start = (int) $start;
		if ( ! $start || (int) $minutes <= 0 || $start <= (int) $now ) {
			return null;
		}
		return max( (int) $now, $start - (int) $minutes * 60 );
	}
}
