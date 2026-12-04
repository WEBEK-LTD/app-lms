<?php
/**
 * One-time copy of Yalla LMS's exam settings (Settings › Exams, keys
 * exams.*) into this plugin's general settings, when this plugin first runs
 * on a site that used the exams built into Yalla LMS. Same keys, same value
 * formats, so nothing else changes.
 *
 * Also copies the saved "starting point for new exams" option.
 *
 * @package YallaExams
 */

namespace YallaExams\Settings;

use YallaExams\Core\Lms;
use YallaExams\Core\Registry;
use YallaExams\Core\Settings;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Lms_Migration {

	const DONE_OPTION = 'yalla_exams_lms_settings_copied';

	/** @return int How many settings were copied. */
	public static function run() {
		if ( get_option( self::DONE_OPTION ) ) {
			return 0;
		}
		$lms    = Lms::stored_settings();
		$fields = Registry::general_fields();
		$stored = Settings::stored();
		$copy   = array();
		foreach ( $lms as $k => $v ) {
			if ( 0 !== strpos( (string) $k, 'exams.' ) ) {
				continue;
			}
			$key = substr( (string) $k, 6 );
			if ( isset( $fields[ $key ] ) && ! array_key_exists( $key, $stored ) ) {
				$copy[ $key ] = $v;
			}
		}
		if ( $copy ) {
			update_option( Settings::OPTION, array_merge( $stored, $copy ), true );
			Settings::reset();
		}
		$old = get_option( Exam::LMS_DEFAULTS_OPTION, null );
		if ( is_array( $old ) && false === get_option( Exam::DEFAULTS_OPTION, false ) ) {
			update_option( Exam::DEFAULTS_OPTION, $old, false );
		}
		update_option( self::DONE_OPTION, time(), false );
		return count( $copy );
	}
}
