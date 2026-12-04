<?php
/**
 * One finished attempt as the outside services see it: who took it and how
 * it went. Built from the attempt row; read-only.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Models\Attempt;

defined( 'ABSPATH' ) || exit;

final class Result {

	/**
	 * The taker and the result.
	 *
	 * @param array $a Attempt row (Models\Attempt).
	 * @return array{user_id:int,email:string,name:string,first:string,last:string,phone:string,exam_id:int,exam:string,course:string,score:float,max:float,percent:float,passed:bool,correct:int,wrong:int,questions:int,time:int,fields:array,attempt_id:int,date:string,url:string}
	 */
	public static function of( array $a ) {
		$guest = isset( $a['guest'] ) && is_array( $a['guest'] ) ? $a['guest'] : array();
		$u     = ! empty( $a['user_id'] ) ? get_userdata( (int) $a['user_id'] ) : null;
		$name  = $u ? UI::user_name( $u ) : trim( (string) ( $guest['name'] ?? '' ) );
		$first = $u && '' !== $u->first_name ? $u->first_name : '';
		$last  = $u ? (string) $u->last_name : '';
		if ( '' === $first ) {
			$parts = preg_split( '/\s+/u', $name, 2 );
			$first = (string) ( $parts[0] ?? '' );
			$last  = '' !== $last ? $last : (string) ( $parts[1] ?? '' );
		}
		$phone = (string) ( $guest['phone'] ?? '' );
		if ( $u && '' === $phone ) {
			$phone = (string) get_user_meta( $u->ID, 'yalla_phone', true );
		}
		$extra = Attempt::extra( $a );
		$right = 0;
		$wrong = 0;
		foreach ( (array) ( $a['responses'] ?? array() ) as $r ) {
			if ( is_array( $r ) && isset( $r['correct'] ) ) {
				if ( $r['correct'] ) {
					++$right;
				} else {
					++$wrong;
				}
			}
		}
		$course = (int) ( $a['course_id'] ?? 0 );
		return array(
			'user_id'    => (int) ( $a['user_id'] ?? 0 ),
			'email'      => $u ? (string) $u->user_email : sanitize_email( (string) ( $guest['email'] ?? '' ) ),
			'name'       => $name,
			'first'      => $first,
			'last'       => $last,
			'phone'      => preg_replace( '/[^0-9+]/', '', $phone ),
			'exam_id'    => (int) $a['exam_id'],
			'exam'       => html_entity_decode( get_the_title( (int) $a['exam_id'] ), ENT_QUOTES, 'UTF-8' ),
			'course'     => $course ? html_entity_decode( get_the_title( $course ), ENT_QUOTES, 'UTF-8' ) : '',
			'score'      => (float) ( $a['score'] ?? 0 ),
			'max'        => (float) ( $a['max_score'] ?? 0 ),
			'percent'    => round( (float) ( $a['percent'] ?? 0 ), 2 ),
			'passed'     => (bool) (int) ( $a['passed'] ?? 0 ),
			'correct'    => $right,
			'wrong'      => $wrong,
			'questions'  => count( (array) ( $a['questions'] ?? array() ) ),
			'time'       => (int) ( $a['time_spent'] ?? 0 ),
			'fields'     => isset( $extra['fields'] ) && is_array( $extra['fields'] ) ? $extra['fields'] : array(),
			'attempt_id' => (int) $a['id'],
			'date'       => ! empty( $a['finished_at'] ) ? (string) $a['finished_at'] : current_time( 'mysql', true ),
			'url'        => get_permalink( (int) $a['exam_id'] ),
			'ip'         => Settings::enabled( 'do_not_store_ip_addresses' ) ? '' : (string) ( $a['ip'] ?? '' ),
			'lms'        => Lms::active(),
		);
	}

	/**
	 * The score range a percent falls in, from the exam's result messages:
	 * array( min, max, keyword ) or null.
	 *
	 * @param array $intervals Exam intervals [ { min, max, keyword } ].
	 * @param float $percent   Percent.
	 * @return array|null
	 */
	public static function interval( array $intervals, $percent ) {
		foreach ( $intervals as $iv ) {
			if ( is_array( $iv ) && '' === (string) ( $iv['keyword'] ?? '' ) && isset( $iv['min'], $iv['max'] ) && $percent >= (float) $iv['min'] && $percent <= (float) $iv['max'] ) {
				return $iv;
			}
		}
		return null;
	}

	/**
	 * Rows of a "by score range" list that match a percent.
	 *
	 * @param array $rows    [ { min, max, … } ].
	 * @param float $percent Percent.
	 * @return array[]
	 */
	public static function in_range( array $rows, $percent ) {
		$out = array();
		foreach ( $rows as $r ) {
			if ( is_array( $r ) && isset( $r['min'], $r['max'] ) && '' !== (string) $r['min'] && $percent >= (float) $r['min'] && $percent <= (float) $r['max'] ) {
				$out[] = $r;
			}
		}
		return $out;
	}
}
