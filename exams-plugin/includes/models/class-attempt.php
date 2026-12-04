<?php
/**
 * Attempts: storage of the {prefix}yalla_attempts table.
 *
 * An attempt is an array: id, exam_id, course_id, user_id, token, attempt,
 * status (in_progress | submitted | pending | graded | abandoned | expired),
 * questions (served list), responses (qid => {v, flag, note}), score,
 * max_score, percent, passed, pending, violations, guest (name, email, phone…),
 * ip, note, started_at, deadline_at, finished_at, time_spent, code, rating,
 * rating_note, extra (JSON text), last_seen, is_read, reviewed_by, reviewed_at,
 * order_id, anonymous.
 *
 * Starting, answering, finishing and grading are YallaExams\Grading\Attempts.
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

use YallaExams\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Attempt {

	/** Statuses with a final result or on the way to one. */
	const STATUSES = array( 'in_progress', 'submitted', 'pending', 'graded', 'abandoned', 'expired' );

	public static function table() {
		return Installer::table( 'attempts' );
	}

	/**
	 * Types an attempt row read from the table.
	 *
	 * @param array|null $r Row.
	 * @return array|null
	 */
	public static function hydrate( $r ) {
		if ( ! $r ) {
			return null;
		}
		foreach ( array( 'id', 'exam_id', 'course_id', 'user_id', 'attempt', 'pending', 'violations', 'time_spent' ) as $k ) {
			$r[ $k ] = (int) $r[ $k ];
		}
		foreach ( array( 'is_read', 'reviewed_by', 'order_id', 'anonymous' ) as $k ) {
			if ( isset( $r[ $k ] ) ) {
				$r[ $k ] = (int) $r[ $k ];
			}
		}
		$r['rating']    = isset( $r['rating'] ) && null !== $r['rating'] ? (int) $r['rating'] : null;
		$q              = json_decode( (string) $r['questions'], true );
		$a              = json_decode( (string) $r['responses'], true );
		$g              = json_decode( (string) $r['guest'], true );
		$r['questions'] = is_array( $q ) ? $q : array();
		$r['responses'] = is_array( $a ) ? $a : array();
		$r['guest']     = is_array( $g ) ? $g : array();
		return $r;
	}

	public static function get( $id ) {
		global $wpdb;
		return self::hydrate( $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::table() . ' WHERE id = %d', $id ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	public static function by_token( $token ) {
		global $wpdb;
		if ( ! preg_match( '/^[a-zA-Z0-9]{32}$/', (string) $token ) ) {
			return null;
		}
		return self::hydrate( $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::table() . ' WHERE token = %s', $token ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	/** The attempt with a verification code like K7QF-29TX. */
	public static function by_code( $code ) {
		global $wpdb;
		$code = strtoupper( preg_replace( '/[^A-Za-z0-9-]/', '', (string) $code ) );
		return '' === $code ? null : self::hydrate( $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::table() . ' WHERE code = %s', $code ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	/** Attempts by a user on an exam, newest first. */
	public static function of( $user_id, $exam_id ) {
		global $wpdb;
		return array_map( array( __CLASS__, 'hydrate' ), (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::table() . ' WHERE user_id = %d AND exam_id = %d ORDER BY id DESC', $user_id, $exam_id ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Updates columns of an attempt. Arrays are stored as JSON.
	 *
	 * @param int   $id   Attempt.
	 * @param array $data Column => value.
	 * @return bool
	 */
	public static function update( $id, array $data ) {
		global $wpdb;
		foreach ( $data as $k => $v ) {
			if ( is_array( $v ) || is_object( $v ) ) {
				$data[ $k ] = wp_json_encode( $v );
			}
		}
		return false !== $wpdb->update( self::table(), $data, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/**
	 * Attempt list.
	 *
	 * @param array $args exam, exams (int[]|null), user, status ('' = every finished one), limit.
	 * @return array[]
	 */
	public static function query( array $args ) {
		global $wpdb;
		$where = array( '1=1' );
		$vals  = array();
		if ( ! empty( $args['exam'] ) ) {
			$where[] = 'exam_id = %d';
			$vals[]  = (int) $args['exam'];
		}
		if ( isset( $args['exams'] ) && null !== $args['exams'] ) {
			$where[] = 'exam_id IN (' . ( $args['exams'] ? implode( ',', array_map( 'intval', $args['exams'] ) ) : '0' ) . ')';
		}
		if ( ! empty( $args['user'] ) ) {
			$where[] = 'user_id = %d';
			$vals[]  = (int) $args['user'];
		}
		if ( ! empty( $args['status'] ) ) {
			$where[] = 'status = %s';
			$vals[]  = (string) $args['status'];
		} else {
			$where[] = "status <> 'in_progress'";
		}
		$limit = max( 1, min( 500, (int) ( $args['limit'] ?? 100 ) ) );
		$sql   = 'SELECT * FROM ' . self::table() . ' WHERE ' . implode( ' AND ', $where ) . ' ORDER BY id DESC LIMIT ' . $limit;
		return array_map( array( __CLASS__, 'hydrate' ), (array) $wpdb->get_results( $vals ? $wpdb->prepare( $sql, $vals ) : $sql, ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * A new per-attempt verification code like "K7QF-29TX" (no 0/O, 1/I).
	 *
	 * @return string
	 */
	public static function new_code() {
		global $wpdb;
		$abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
		$c   = '';
		for ( $i = 0; $i < 6; $i++ ) {
			$c = '';
			for ( $j = 0; $j < 8; $j++ ) {
				$c .= $abc[ wp_rand( 0, strlen( $abc ) - 1 ) ];
			}
			$c = substr( $c, 0, 4 ) . '-' . substr( $c, 4 );
			if ( ! $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . self::table() . ' WHERE code = %s', $c ) ) ) { // phpcs:ignore WordPress.DB
				return $c;
			}
		}
		return $c;
	}

	/** The attempt's extra data (fields, access, payment…). */
	public static function extra( array $a ) {
		$x = isset( $a['extra'] ) ? json_decode( (string) $a['extra'], true ) : null;
		return is_array( $x ) ? $x : array();
	}

	/**
	 * Merges keys into the attempt's extra data.
	 *
	 * @param int   $id   Attempt.
	 * @param array $more Keys to set.
	 */
	public static function set_extra( $id, array $more ) {
		$a = self::get( $id );
		if ( $a ) {
			self::update( $id, array( 'extra' => array_merge( self::extra( $a ), $more ) ) );
		}
	}

	/** Marks a result as read by staff. */
	public static function mark_read( $id, $read = true ) {
		return self::update( $id, array( 'is_read' => $read ? 1 : 0 ) );
	}
}
