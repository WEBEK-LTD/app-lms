<?php
/**
 * Yalla Admin › Import: moves courses, students and their progress from another
 * course plugin on the same site. Tutor LMS for now (Import\Tutor does the work).
 *
 * The page lists the courses found and moves them one at a time, in small steps
 * (assets/js/import.js), so a site with many students never hits a time limit.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Import\Tutor;

defined( 'ABSPATH' ) || exit;

final class Importer {

	const NONCE = 'yalla_lms_import';

	public function register() {
		add_action( 'wp_ajax_yalla_lms_import_step', array( $this, 'step' ) );
	}

	/** Administrators only: it makes courses, accounts' enrolments and results. */
	public static function allowed() {
		/**
		 * Whether the current user may import from another course plugin.
		 *
		 * @param bool $allowed Default: administrators.
		 */
		return (bool) apply_filters( 'yalla_lms_can_import', current_user_can( 'manage_options' ) );
	}

	/**
	 * One step for one course.
	 *
	 * POST: step (content|people|community|finish), course (Tutor LMS id), offset, people (0|1),
	 * community (0|1).
	 */
	public function step() {
		if ( ! self::allowed() ) {
			wp_send_json_error( array( 'message' => __( 'You can’t import courses.', 'yalla-lms' ) ), 403 );
		}
		check_ajax_referer( self::NONCE );
		if ( ! yalla_lms()->gate()->can_write() ) {
			wp_send_json_error( array( 'message' => __( 'Your Yallapp plan has ended, so courses can’t be imported until you renew it.', 'yalla-lms' ) ), 403 );
		}
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked above.
		$step   = isset( $_POST['step'] ) ? sanitize_key( wp_unslash( $_POST['step'] ) ) : '';
		$course = isset( $_POST['course'] ) ? absint( $_POST['course'] ) : 0;
		$offset = isset( $_POST['offset'] ) ? absint( $_POST['offset'] ) : 0;
		// phpcs:enable
		if ( function_exists( 'set_time_limit' ) ) {
			@set_time_limit( 300 ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- not allowed on every host.
		}
		wp_raise_memory_limit( 'admin' );
		if ( 'finish' === $step ) {
			wp_send_json_success( Tutor::finish() );
		}
		if ( ! $course || Tutor::T_COURSE !== get_post_type( $course ) ) {
			wp_send_json_error( array( 'message' => __( 'That Tutor LMS course was not found.', 'yalla-lms' ) ), 404 );
		}
		switch ( $step ) {
			case 'content':
				$r = Tutor::content( $course );
				break;
			case 'people':
				$r = Tutor::people( $course, $offset );
				break;
			case 'community':
				$r = Tutor::community( $course );
				break;
			default:
				wp_send_json_error( array( 'message' => __( 'Unknown step.', 'yalla-lms' ) ), 400 );
		}
		if ( is_wp_error( $r ) ) {
			wp_send_json_error( array( 'message' => $r->get_error_message() ), 400 );
		}
		if ( 'content' === $step ) {
			$r['notes'] = array_map(
				fn( $n ) => array(
					'kind' => (string) $n[0],
					'text' => html_entity_decode( (string) $n[1], ENT_QUOTES, 'UTF-8' ),
				),
				$r['notes']
			);
			if ( ! empty( $r['id'] ) ) {
				$r['edit'] = Yalla_Admin::url( 'course', array( 'id' => (int) $r['id'] ) );
				$r['view'] = (string) get_permalink( (int) $r['id'] );
			}
			unset( $r['url'] );
		}
		wp_send_json_success( $r );
	}
}
