<?php
/**
 * Exam reviews: stars and an optional comment after an attempt.
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

defined( 'ABSPATH' ) || exit;

final class Review extends Row {

	const TABLE   = 'exam_reviews';
	const COLUMNS = array(
		'exam_id'    => '%d',
		'attempt_id' => '%d',
		'user_id'    => '%d',
		'stars'      => '%d',
		'review'     => '%s',
		'anonymous'  => '%d',
		'status'     => '%s',
		'created_at' => '%s',
	);

	/**
	 * Adds (or replaces) the review of an attempt.
	 *
	 * @return int Review id.
	 */
	public static function add( $exam_id, $attempt_id, $user_id, $stars, $text = '', $anonymous = false ) {
		$data = array(
			'exam_id'    => (int) $exam_id,
			'attempt_id' => (int) $attempt_id,
			'user_id'    => (int) $user_id,
			'stars'      => max( 1, min( 5, (int) $stars ) ),
			'review'     => sanitize_textarea_field( (string) $text ),
			'anonymous'  => $anonymous ? 1 : 0,
			'status'     => 'publish',
		);
		$have = $attempt_id ? self::where( array( 'attempt_id' => (int) $attempt_id ), 'id', 'DESC', 1 ) : array();
		if ( $have ) {
			self::update( $have[0]['id'], $data );
			return $have[0]['id'];
		}
		$data['created_at'] = self::now();
		$id                 = self::insert( $data );
		/**
		 * A review was added.
		 *
		 * @param int   $id   Review.
		 * @param array $data Review.
		 */
		do_action( 'yalla_exams_review_added', $id, $data );
		return $id;
	}

	/** Published reviews of an exam, newest first. */
	public static function of_exam( $exam_id, $limit = 20, $offset = 0 ) {
		return self::where(
			array(
				'exam_id' => (int) $exam_id,
				'status'  => 'publish',
			),
			'created_at',
			'DESC',
			$limit,
			$offset
		);
	}

	/** @return array{avg:float,count:int} */
	public static function summary( $exam_id ) {
		global $wpdb;
		$t = self::table();
		$r = $wpdb->get_row( $wpdb->prepare( "SELECT AVG(stars) a, COUNT(*) n FROM {$t} WHERE exam_id = %d AND status = 'publish'", (int) $exam_id ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		return array(
			'avg'   => $r ? round( (float) $r['a'], 2 ) : 0.0,
			'count' => $r ? (int) $r['n'] : 0,
		);
	}
}
