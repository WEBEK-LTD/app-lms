<?php
/**
 * Keeps the per-answer index ({prefix}yalla_attempt_answers) that the
 * question, answer, category and keyword statistics read: one row per
 * question of a finished attempt.
 *
 * Rows are written when an attempt is submitted, graded or graded again,
 * removed with the attempt, and older attempts are indexed in small batches
 * (when a statistics screen opens and with the daily clean-up).
 *
 * Package WP4 (statistics) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Stats;

use YallaExams\Core\Installer;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Attempt;
use YallaExams\Models\Question;

defined( 'ABSPATH' ) || exit;

final class Indexer {

	public function register() {
		add_action( 'yalla_exams_submitted', array( __CLASS__, 'index' ), 20 );
		add_action( 'yalla_exams_graded', array( __CLASS__, 'index' ), 20 );
		add_action( 'yalla_exams_attempt_deleted', array( __CLASS__, 'forget' ) );
		add_action( 'yalla_exams_cleanup', array( __CLASS__, 'catch_up_cron' ) );
	}

	public static function t() {
		return Installer::table( 'attempt_answers' );
	}

	/**
	 * Writes the rows of one attempt (replaces what was there).
	 *
	 * @param array $a Attempt.
	 */
	public static function index( $a ) {
		global $wpdb;
		if ( ! is_array( $a ) || empty( $a['id'] ) || ! in_array( (string) $a['status'], array( 'graded', 'pending' ), true ) ) {
			return;
		}
		$qs = Question::many( wp_list_pluck( (array) $a['questions'], 'id' ) );
		$wpdb->delete( self::t(), array( 'attempt_id' => (int) $a['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$at = $a['finished_at'] ? $a['finished_at'] : $a['started_at'];
		foreach ( (array) $a['questions'] as $r ) {
			$q = $qs[ (int) $r['id'] ] ?? null;
			if ( ! $q || 'info' === $q['type'] ) {
				continue;
			}
			$resp    = $a['responses'][ $r['id'] ] ?? array();
			$v       = $resp['v'] ?? null;
			$pending = ! empty( $resp['pending'] );
			$scored  = Question_Types::scored( $q );
			$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				self::t(),
				array(
					'attempt_id'  => (int) $a['id'],
					'exam_id'     => (int) $a['exam_id'],
					'question_id' => (int) $q['id'],
					'user_id'     => (int) $a['user_id'],
					'value'       => null === $v ? null : wp_json_encode( $v ),
					'answered'    => Question_Types::answered( $q, $v ) ? 1 : 0,
					'correct'     => ( $pending || ! $scored ) ? null : ( ! empty( $resp['correct'] ) ? 1 : 0 ),
					'score'       => (float) ( $resp['score'] ?? 0 ),
					'max_score'   => $scored ? (float) ( $resp['max'] ?? $q['points'] ) : 0,
					'keyword'     => mb_substr( implode( ',', Question_Types::keywords( $q, $v ) ), 0, 40 ),
					'created_at'  => (string) $at,
				)
			);
		}
	}

	/**
	 * Removes the rows of a deleted attempt.
	 *
	 * @param array $a Attempt.
	 */
	public static function forget( $a ) {
		global $wpdb;
		if ( is_array( $a ) && ! empty( $a['id'] ) ) {
			$wpdb->delete( self::t(), array( 'attempt_id' => (int) $a['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		}
	}

	/**
	 * Indexes finished attempts that have no rows yet.
	 *
	 * @param int $limit Attempts per run.
	 * @return int How many were indexed.
	 */
	public static function catch_up( $limit = 200 ) {
		global $wpdb;
		$at  = Attempt::table();
		$ids = $wpdb->get_col( 'SELECT a.id FROM ' . $at . ' a LEFT JOIN ' . self::t() . " x ON x.attempt_id = a.id WHERE a.status IN ('graded','pending') AND x.id IS NULL ORDER BY a.id DESC LIMIT " . max( 1, (int) $limit ) ); // phpcs:ignore WordPress.DB
		$n   = 0;
		foreach ( (array) $ids as $id ) {
			$a = Attempt::get( (int) $id );
			if ( $a ) {
				self::index( $a );
				++$n;
			}
		}
		return $n;
	}

	public static function catch_up_cron() {
		self::catch_up( 1000 );
	}
}
