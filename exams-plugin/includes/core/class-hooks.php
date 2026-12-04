<?php
/**
 * Events of this plugin. Each fires as yalla_exams_{name} and, for code
 * written for the exams of Yalla LMS, as the old name too:
 *
 * started($a)            yalla_lms_exam_started
 * submitted($a, $why)    yalla_lms_exam_submitted
 * graded($a)             yalla_lms_exam_graded
 * result($a)             yalla_lms_exam_result
 * rated($a, $stars)      yalla_lms_exam_rated
 * saved($exam_id)        yalla_lms_exam_saved
 * attempt_deleted($a)    yalla_lms_exam_attempt_deleted
 * question_saved($id)    yalla_lms_question_saved
 * question_deleted($id)  yalla_lms_question_deleted
 * question_reported($row) yalla_lms_question_reported
 *
 * Anything else fires as yalla_exams_{name} only.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

defined( 'ABSPATH' ) || exit;

final class Hooks {

	/** Our name => Yalla LMS's name. */
	const LEGACY = array(
		'started'           => 'yalla_lms_exam_started',
		'submitted'         => 'yalla_lms_exam_submitted',
		'graded'            => 'yalla_lms_exam_graded',
		'result'            => 'yalla_lms_exam_result',
		'rated'             => 'yalla_lms_exam_rated',
		'saved'             => 'yalla_lms_exam_saved',
		'attempt_deleted'   => 'yalla_lms_exam_attempt_deleted',
		'question_saved'    => 'yalla_lms_question_saved',
		'question_deleted'  => 'yalla_lms_question_deleted',
		'question_reported' => 'yalla_lms_question_reported',
	);

	/**
	 * Fires an event under both names.
	 *
	 * @param string $name  Event, e.g. result.
	 * @param mixed  ...$args Arguments.
	 */
	public static function fire( $name, ...$args ) {
		do_action( 'yalla_exams_' . $name, ...$args ); // phpcs:ignore WordPress.NamingConventions.ValidHookName.UseUnderscores -- dynamic event name.
		if ( isset( self::LEGACY[ $name ] ) ) {
			do_action( self::LEGACY[ $name ], ...$args ); // phpcs:ignore WordPress.NamingConventions.ValidHookName.UseUnderscores, WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- Yalla LMS's old event names.
		}
	}
}
