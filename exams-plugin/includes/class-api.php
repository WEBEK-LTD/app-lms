<?php
/**
 * The public PHP API of Yalla Exams, for themes and other plugins. These
 * names stay stable across versions; the classes behind them may move.
 *
 * @package YallaExams
 */

namespace YallaExams;

use YallaExams\Core\Settings;
use YallaExams\Grading\Attempts;
use YallaExams\Models\Exam;
use YallaExams\Player\Player;

defined( 'ABSPATH' ) || exit;

final class Api {

	/** Plugin version. */
	public static function version() {
		return YALLA_EXAMS_VERSION;
	}

	/** Is $id an exam? */
	public static function is_exam( $id ) {
		return Exam::TYPE === get_post_type( (int) $id );
	}

	/** An exam's settings (every registry key, defaults filled in). */
	public static function exam_settings( $exam_id ) {
		return Settings::exam( (int) $exam_id );
	}

	/** A general setting. */
	public static function setting( $key, $fallback = null ) {
		return Settings::get( (string) $key, $fallback );
	}

	/** Question count, total points and time of an exam. */
	public static function totals( $exam_id ) {
		return Exam::totals( (int) $exam_id );
	}

	/**
	 * Can this user start the exam now?
	 *
	 * @return true|\WP_Error
	 */
	public static function can_start( $exam_id, $user_id = 0, $course_id = 0 ) {
		return Attempts::can_start( (int) $user_id, (int) $exam_id, (int) $course_id );
	}

	/** A user's attempts at an exam, newest first. */
	public static function attempts( $user_id, $exam_id ) {
		return Attempts::of( (int) $user_id, (int) $exam_id );
	}

	/** A user's final grade in an exam (percent), or null. */
	public static function final_grade( $user_id, $exam_id ) {
		return Attempts::final_grade( (int) $user_id, (int) $exam_id );
	}

	/** An attempt by its id. */
	public static function attempt( $attempt_id ) {
		return Attempts::get( (int) $attempt_id );
	}

	/** Address of an attempt's result page. */
	public static function result_url( array $attempt ) {
		return Player::result_url( $attempt );
	}

	/** Can this site edit exams now (licence)? Published exams run either way. */
	public static function can_edit() {
		return yalla_exams()->gate()->can_write();
	}
}
