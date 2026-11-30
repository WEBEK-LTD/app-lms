<?php
/**
 * The pure parts of Reports (no WordPress, unit tested): date ranges and
 * chart buckets, splitting bundle revenue between courses, rates and the
 * CSV rows.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

defined( 'ABSPATH' ) || exit;

final class Report_Math {

	const PRESETS = array( '7', '30', '90', '365' );

	/** Longest custom range, in days. */
	const MAX_DAYS = 1096;

	private static function date( $s ) {
		$s = (string) $s;
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $s ) ) {
			return null;
		}
		$d = \DateTimeImmutable::createFromFormat( '!Y-m-d', $s, new \DateTimeZone( 'UTC' ) );
		return $d && $d->format( 'Y-m-d' ) === $s ? $d : null;
	}

	/**
	 * The range to report on: a preset (last N days, today included) or a
	 * custom from/to (inclusive, swapped when reversed, capped at 3 years).
	 *
	 * @param string $preset 7 | 30 | 90 | 365 | custom.
	 * @param string $from   Y-m-d (custom).
	 * @param string $to     Y-m-d (custom).
	 * @param string $today  Y-m-d in the site's time zone.
	 * @return array{preset:string,from:string,to:string,days:int,prev_from:string,prev_to:string}
	 */
	public static function range( $preset, $from, $to, $today ) {
		$t = self::date( $today );
		$t = $t ? $t : new \DateTimeImmutable( 'today', new \DateTimeZone( 'UTC' ) );
		$a = self::date( $from );
		$b = self::date( $to );
		if ( 'custom' === $preset && $a && $b ) {
			if ( $a > $b ) {
				list( $a, $b ) = array( $b, $a );
			}
			if ( $b > $t ) {
				$b = $t;
			}
			if ( $a > $b ) {
				$a = $b;
			}
			$days = (int) $a->diff( $b )->days + 1;
			if ( $days > self::MAX_DAYS ) {
				$a    = $b->modify( '-' . ( self::MAX_DAYS - 1 ) . ' days' );
				$days = self::MAX_DAYS;
			}
		} else {
			$preset = in_array( (string) $preset, self::PRESETS, true ) ? (string) $preset : '30';
			$days   = (int) $preset;
			$b      = $t;
			$a      = $t->modify( '-' . ( $days - 1 ) . ' days' );
		}
		$pb = $a->modify( '-1 day' );
		$pa = $pb->modify( '-' . ( $days - 1 ) . ' days' );
		return array(
			'preset'    => 'custom' === $preset && self::date( $from ) && self::date( $to ) ? 'custom' : (string) $preset,
			'from'      => $a->format( 'Y-m-d' ),
			'to'        => $b->format( 'Y-m-d' ),
			'days'      => $days,
			'prev_from' => $pa->format( 'Y-m-d' ),
			'prev_to'   => $pb->format( 'Y-m-d' ),
		);
	}

	/** Chart unit for a range: day (up to 62 days), week (up to a year), else month. */
	public static function unit( $days ) {
		return $days <= 62 ? 'day' : ( $days <= 371 ? 'week' : 'month' );
	}

	/** The bucket a day falls in: the day, the Monday of its week, or the 1st of its month. */
	public static function bucket( $day, $unit ) {
		$d = self::date( $day );
		if ( ! $d ) {
			return '';
		}
		if ( 'week' === $unit ) {
			$d = $d->modify( '-' . ( (int) $d->format( 'N' ) - 1 ) . ' days' );
		} elseif ( 'month' === $unit ) {
			$d = $d->modify( 'first day of this month' );
		}
		return $d->format( 'Y-m-d' );
	}

	/**
	 * Every bucket of a range, in order, starting at zero.
	 *
	 * @return array<string,float>
	 */
	public static function buckets( $from, $to, $unit ) {
		$a   = self::date( $from );
		$b   = self::date( $to );
		$out = array();
		if ( ! $a || ! $b || $a > $b ) {
			return $out;
		}
		for ( $d = $a; $d <= $b; $d = $d->modify( '+1 day' ) ) {
			$out[ self::bucket( $d->format( 'Y-m-d' ), $unit ) ] = 0;
		}
		return $out;
	}

	/**
	 * Adds per-day values into the buckets (days outside the range are dropped).
	 *
	 * @param array<string,float> $buckets From buckets().
	 * @param array<string,float> $daily   Y-m-d => value.
	 * @param string              $unit    day | week | month.
	 * @return array<string,float>
	 */
	public static function fill( array $buckets, array $daily, $unit ) {
		foreach ( $daily as $day => $v ) {
			$k = self::bucket( $day, $unit );
			if ( isset( $buckets[ $k ] ) ) {
				$buckets[ $k ] += $v;
			}
		}
		return $buckets;
	}

	/**
	 * Splits order-line revenue between courses. A product that sells several
	 * courses (a bundle) gives each an equal share.
	 *
	 * @param array      $lines Each: product_id, variation_id, revenue, day (Y-m-d).
	 * @param array      $map   product id => course ids.
	 * @param array|null $scope Course ids to count (null: all).
	 * @return array{total:float,courses:array<int,float>,daily:array<string,float>}
	 */
	public static function split( array $lines, array $map, $scope = null ) {
		$out = array(
			'total'   => 0.0,
			'courses' => array(),
			'daily'   => array(),
		);
		foreach ( $lines as $l ) {
			$courses = array();
			foreach ( array( 'variation_id', 'product_id' ) as $k ) {
				$pid = isset( $l[ $k ] ) ? (int) $l[ $k ] : 0;
				if ( $pid && ! empty( $map[ $pid ] ) ) {
					$courses = array_values( array_unique( array_map( 'intval', (array) $map[ $pid ] ) ) );
					break;
				}
			}
			if ( ! $courses ) {
				continue;
			}
			$share = (float) $l['revenue'] / count( $courses );
			$added = 0.0;
			foreach ( $courses as $c ) {
				if ( null !== $scope && ! in_array( $c, $scope, true ) ) {
					continue;
				}
				$out['courses'][ $c ] = ( isset( $out['courses'][ $c ] ) ? $out['courses'][ $c ] : 0.0 ) + $share;
				$added               += $share;
			}
			if ( $added ) {
				$out['total'] += $added;
				$day           = isset( $l['day'] ) ? (string) $l['day'] : '';
				if ( '' !== $day ) {
					$out['daily'][ $day ] = ( isset( $out['daily'][ $day ] ) ? $out['daily'][ $day ] : 0.0 ) + $added;
				}
			}
		}
		$out['total'] = round( $out['total'], 2 );
		foreach ( $out['courses'] as $c => $v ) {
			$out['courses'][ $c ] = round( $v, 2 );
		}
		arsort( $out['courses'] );
		return $out;
	}

	/** Percentage with one decimal, or null when there is nothing to divide. */
	public static function rate( $part, $whole ) {
		return $whole > 0 ? round( 100 * $part / $whole, 1 ) : null;
	}

	/** Change against the previous period in whole percent, or null without a base. */
	public static function delta( $now, $prev ) {
		return $prev > 0 ? (int) round( 100 * ( $now - $prev ) / $prev ) : null;
	}

	/** Spreadsheet-safe text: text that starts like a formula is quoted (titles arrive as plain text). */
	public static function cell( $v ) {
		if ( is_float( $v ) ) {
			$v = rtrim( rtrim( number_format( $v, 2, '.', '' ), '0' ), '.' );
		}
		$v = trim( (string) $v );
		return preg_match( '/^[=+\-@\t\r]/', $v ) && ! is_numeric( $v ) ? "'" . $v : $v;
	}

	/**
	 * The CSV export as rows: summary, the series, top courses and exams.
	 *
	 * @param array $r      Report (Reports::data()).
	 * @param array $labels Column and row names, translated by the caller.
	 * @return array<int,array<int,string>>
	 */
	public static function csv_rows( array $r, array $labels ) {
		$l    = function ( $k ) use ( $labels ) {
			return isset( $labels[ $k ] ) ? $labels[ $k ] : $k;
		};
		$num  = function ( $v ) {
			return null === $v ? '' : $v;
		};
		$rows = array(
			array( $l( 'report' ), $r['site'], $r['range']['from'], $r['range']['to'] ),
			array(),
			array( $l( 'summary' ) ),
			array( $l( 'enrolments' ), $r['kpi']['enrolments'] ),
			array( $l( 'completions' ), $r['kpi']['completions'] ),
			array( $l( 'active' ), $r['kpi']['active'] ),
			array( $l( 'revenue' ), null === $r['kpi']['revenue'] ? $l( 'no_store' ) : (float) $r['kpi']['revenue'] ),
			array( $l( 'pass_rate' ), null === $r['kpi']['pass_rate'] ? '' : (float) $r['kpi']['pass_rate'] ),
			array(),
			array( $l( 'period' ), $l( 'enrolments' ), $l( 'completions' ), $l( 'revenue' ) ),
		);
		foreach ( $r['series']['enrolments'] as $k => $v ) {
			$rows[] = array( $k, (int) $v, (int) ( $r['series']['completions'][ $k ] ?? 0 ), null === $r['series']['revenue'] ? '' : (float) ( $r['series']['revenue'][ $k ] ?? 0 ) );
		}
		$rows[] = array();
		$rows[] = array( $l( 'course' ), $l( 'enrolments' ), $l( 'completions' ), $l( 'revenue' ), $l( 'rating' ), $l( 'reviews' ) );
		foreach ( $r['courses'] as $c ) {
			$rows[] = array( $c['title'], (int) $c['enrolments'], (int) $c['completions'], null === $c['revenue'] ? '' : (float) $c['revenue'], $c['reviews'] ? (float) $c['rating'] : '', (int) $c['reviews'] );
		}
		$rows[] = array();
		$rows[] = array( $l( 'exam' ), $l( 'attempts' ), $l( 'passed' ), $l( 'pass_rate' ) );
		foreach ( $r['exams'] as $e ) {
			$rows[] = array( $e['title'], (int) $e['attempts'], (int) $e['passed'], $num( null === $e['rate'] ? null : (float) $e['rate'] ) );
		}
		return array_map(
			function ( $row ) {
				return array_map( array( __CLASS__, 'cell' ), $row );
			},
			$rows
		);
	}
}
