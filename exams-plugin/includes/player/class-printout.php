<?php
/**
 * Printable pages, saved as PDF by the browser (no PDF service, Arabic and
 * every script render as on screen):
 *
 * - a result:  {exam}/?result={token}&print=1  (Results › Download the result as PDF)
 * - the exam:  {exam}/?yx_export=1             (Settings › Export the exam as PDF, for the
 *   chosen users; anyone signed in when none are chosen)
 *
 * The page is the theme's yalla-exams/exam/print.php, else this plugin's.
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Core\UI;
use YallaExams\Grading\Attempts;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Printout {

	public function register() {
		add_filter( 'template_include', array( __CLASS__, 'template' ), 60 );
	}

	/** May the current user export this exam's questions? */
	public static function can_export( $exam_id ) {
		$s = Exam::settings( $exam_id );
		if ( current_user_can( 'edit_post', $exam_id ) ) {
			return true;
		}
		if ( empty( $s['allow_exporting_exams'] ) || ! is_user_logged_in() ) {
			return false;
		}
		$users = array_filter( array_map( 'intval', (array) $s['users_to_export_search'] ) );
		return ! $users || in_array( get_current_user_id(), $users, true );
	}

	/** The result an address points at, when the visitor may see it. */
	public static function result( $exam_id ) {
		$token = isset( $_GET['result'] ) ? sanitize_text_field( wp_unslash( $_GET['result'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the token is the key.
		$a     = '' !== $token ? Attempts::by_token( $token ) : null;
		if ( ! $a || (int) $a['exam_id'] !== (int) $exam_id || 'in_progress' === $a['status'] ) {
			return null;
		}
		if ( $a['user_id'] && get_current_user_id() !== (int) $a['user_id'] && ! current_user_can( 'edit_post', $exam_id ) ) {
			return null;
		}
		return $a;
	}

	public static function template( $template ) {
		if ( ! is_singular( Exam::TYPE ) ) {
			return $template;
		}
		$id = (int) get_queried_object_id();
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only views.
		if ( ! empty( $_GET['print'] ) && isset( $_GET['result'] ) ) {
			$a = self::result( $id );
			if ( $a && ! empty( Exam::settings( $id )['result_page_pdf_download_on'] ) ) {
				set_query_var(
					'yx_print',
					array(
						'mode'    => 'result',
						'attempt' => $a,
					)
				);
				return UI::locate( 'exam/print' );
			}
		}
		if ( ! empty( $_GET['yx_export'] ) && self::can_export( $id ) ) {
			set_query_var( 'yx_print', array( 'mode' => 'exam' ) );
			return UI::locate( 'exam/print' );
		}
		// phpcs:enable
		return $template;
	}
}
