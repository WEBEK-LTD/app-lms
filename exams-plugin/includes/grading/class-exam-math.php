<?php
/**
 * Pure exam arithmetic: leaderboards, result messages and their variables,
 * personality keywords and results by category. No WordPress calls, so it is
 * unit tested on its own.
 *
 * @package YallaExams
 */

namespace YallaExams\Grading;

defined( 'ABSPATH' ) || exit;

final class Exam_Math {

	/** Keywords answers can carry: A to Z. */
	const KEYWORDS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

	/**
	 * A clean keyword, or '' when it isn't one of the first $count letters.
	 *
	 * @param mixed $kw    Input.
	 * @param int   $count How many keywords are in use (0 = none).
	 * @return string
	 */
	public static function keyword( $kw, $count = 26 ) {
		$kw    = strtoupper( trim( (string) $kw ) );
		$count = max( 0, min( 26, (int) $count ) );
		return 1 === strlen( $kw ) && false !== strpos( substr( self::KEYWORDS, 0, $count ), $kw ) ? $kw : '';
	}

	/**
	 * Counts keywords, most frequent first (ties alphabetical).
	 *
	 * @param string[] $keywords Every keyword picked in an attempt.
	 * @return array<string,int>
	 */
	public static function tally( array $keywords ) {
		$out = array();
		foreach ( $keywords as $k ) {
			$k = self::keyword( $k );
			if ( '' !== $k ) {
				$out[ $k ] = ( $out[ $k ] ?? 0 ) + 1;
			}
		}
		uksort(
			$out,
			function ( $a, $b ) use ( $out ) {
				return $out[ $a ] === $out[ $b ] ? strcmp( $a, $b ) : $out[ $b ] - $out[ $a ];
			}
		);
		return $out;
	}

	/**
	 * The result message: a keyword message when the student's top keyword has one,
	 * else the last score range that matches, else the pass or fail message.
	 *
	 * @param float  $percent   Score.
	 * @param bool   $passed    Passed.
	 * @param string $pass      Pass message.
	 * @param string $fail      Fail message.
	 * @param array  $intervals [ { min, max, message, keyword? } ].
	 * @param string $top       The student's most picked keyword ('' = none).
	 * @return string
	 */
	public static function message( $percent, $passed, $pass, $fail, array $intervals, $top = '' ) {
		$msg = $passed ? (string) $pass : (string) $fail;
		foreach ( $intervals as $iv ) {
			if ( '' === (string) ( $iv['message'] ?? '' ) || '' !== (string) ( $iv['keyword'] ?? '' ) ) {
				continue;
			}
			if ( (float) $percent >= (float) $iv['min'] && (float) $percent <= (float) $iv['max'] ) {
				$msg = $iv['message'];
			}
		}
		if ( '' !== (string) $top ) {
			foreach ( $intervals as $iv ) {
				if ( (string) ( $iv['keyword'] ?? '' ) === (string) $top && '' !== (string) ( $iv['message'] ?? '' ) ) {
					return $iv['message'];
				}
			}
		}
		return $msg;
	}

	/**
	 * Only the score-range or keyword message ('' when none applies).
	 *
	 * @param float  $percent   Score.
	 * @param array  $intervals [ { min, max, message, keyword? } ].
	 * @param string $top       Top keyword.
	 * @return string
	 */
	public static function interval_message( $percent, array $intervals, $top = '' ) {
		return self::message( $percent, true, '', '', $intervals, $top );
	}

	/**
	 * Has an unfinished attempt been idle too long?
	 *
	 * @param int $last  Last activity (timestamp).
	 * @param int $now   Now.
	 * @param int $hours Hours allowed.
	 * @return bool
	 */
	public static function idle( $last, $now, $hours ) {
		return $last > 0 && $hours > 0 && $now - $last > $hours * 3600;
	}

	/**
	 * Result page blocks in the saved order: known rows only, missing ones appended.
	 *
	 * @param mixed    $saved Saved order.
	 * @param string[] $all   Every block, in the default order.
	 * @return string[]
	 */
	public static function block_order( $saved, array $all ) {
		$out = array();
		foreach ( is_array( $saved ) ? $saved : array() as $b ) {
			if ( is_string( $b ) && in_array( $b, $all, true ) && ! in_array( $b, $out, true ) ) {
				$out[] = $b;
			}
		}
		return array_merge( $out, array_values( array_diff( $all, $out ) ) );
	}

	/**
	 * Spreadsheet column letters: 0 => A, 25 => Z, 26 => AA.
	 *
	 * @param int $i Zero-based column.
	 * @return string
	 */
	public static function column_name( $i ) {
		$s = '';
		for ( $i = (int) $i + 1; $i > 0; $i = intdiv( $i - 1, 26 ) ) {
			$s = chr( 65 + ( $i - 1 ) % 26 ) . $s;
		}
		return $s;
	}

	/**
	 * Replaces {variables} in a message. Unknown ones stay as they are.
	 *
	 * @param string               $text Message.
	 * @param array<string,scalar> $vars name => value, without braces.
	 * @return string
	 */
	public static function fill( $text, array $vars ) {
		$map = array();
		foreach ( $vars as $k => $v ) {
			$map[ '{' . $k . '}' ] = (string) $v;
		}
		return strtr( (string) $text, $map );
	}

	/**
	 * Score per question category.
	 *
	 * @param array $rows [ { cat: string, score: float, max: float } ].
	 * @return array [ { name, score, max, percent } ] in first-seen order.
	 */
	public static function by_category( array $rows ) {
		$out = array();
		foreach ( $rows as $r ) {
			$k = (string) $r['cat'];
			if ( ! isset( $out[ $k ] ) ) {
				$out[ $k ] = array(
					'name'  => $k,
					'score' => 0.0,
					'max'   => 0.0,
				);
			}
			$out[ $k ]['score'] += (float) $r['score'];
			$out[ $k ]['max']   += (float) $r['max'];
		}
		foreach ( $out as &$c ) {
			$c['score']   = round( $c['score'], 2 );
			$c['max']     = round( $c['max'], 2 );
			$c['percent'] = $c['max'] > 0 ? (int) round( max( 0, $c['score'] ) * 100 / $c['max'] ) : 0;
		}
		unset( $c );
		return array_values( $out );
	}

	/**
	 * Leaderboard rows from graded attempts.
	 *
	 * @param array  $attempts [ { id, user_id, email, percent, time_spent } ], oldest first or any order.
	 * @param string $group    user | email | none.
	 * @param string $score    best | average | first.
	 * @return array [ { key, user_id, email, percent, time, tries, ids } ] best first; ties go to the faster.
	 */
	public static function leaderboard( array $attempts, $group = 'user', $score = 'best' ) {
		usort(
			$attempts,
			function ( $a, $b ) {
				return (int) $a['id'] - (int) $b['id'];
			}
		);
		$by = array();
		foreach ( $attempts as $a ) {
			$email = strtolower( trim( (string) ( $a['email'] ?? '' ) ) );
			if ( 'none' === $group ) {
				$key = 'a' . (int) $a['id'];
			} elseif ( 'email' === $group && '' !== $email ) {
				$key = 'e' . $email;
			} else {
				$key = (int) $a['user_id'] ? 'u' . (int) $a['user_id'] : ( '' !== $email ? 'e' . $email : 'a' . (int) $a['id'] );
			}
			$by[ $key ][] = $a;
		}
		$out = array();
		foreach ( $by as $key => $list ) {
			if ( 'first' === $score ) {
				$pick = $list[0];
				$pct  = (float) $pick['percent'];
			} elseif ( 'average' === $score ) {
				$pick = $list[0];
				$pct  = array_sum( array_map( 'floatval', array_column( $list, 'percent' ) ) ) / count( $list );
				$time = array_sum( array_map( 'intval', array_column( $list, 'time_spent' ) ) ) / count( $list );
			} else {
				$pick = $list[0];
				foreach ( $list as $a ) {
					if ( (float) $a['percent'] > (float) $pick['percent'] || ( (float) $a['percent'] === (float) $pick['percent'] && (int) $a['time_spent'] < (int) $pick['time_spent'] ) ) {
						$pick = $a;
					}
				}
				$pct = (float) $pick['percent'];
			}
			$out[] = array(
				'key'     => $key,
				'user_id' => (int) $pick['user_id'],
				'email'   => (string) ( $pick['email'] ?? '' ),
				'percent' => round( $pct, 2 ),
				'time'    => (int) round( isset( $time ) ? $time : (int) $pick['time_spent'] ),
				'tries'   => count( $list ),
				'ids'     => array_map( 'intval', array_column( $list, 'id' ) ),
			);
			unset( $time );
		}
		usort(
			$out,
			function ( $x, $y ) {
				if ( $x['percent'] === $y['percent'] ) {
					return $x['time'] - $y['time'];
				}
				return $y['percent'] > $x['percent'] ? 1 : -1;
			}
		);
		return $out;
	}

	/**
	 * Is a timed attempt past its deadline plus the grace period?
	 *
	 * @param int|null $deadline Unix time, or null for untimed.
	 * @param int      $now      Unix time.
	 * @param int      $grace    Seconds.
	 * @return bool
	 */
	public static function expired( $deadline, $now, $grace ) {
		return null !== $deadline && (int) $deadline + max( 0, (int) $grace ) < (int) $now;
	}
}
