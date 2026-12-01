<?php
/**
 * The learning events points plugins reward (GamiPress, myCred).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

defined( 'ABSPATH' ) || exit;

final class Points {

	/**
	 * Calls $cb( $event, $user_id, $ref_id ) for: enrol, lesson, course,
	 * exam_passed, assignment_pass, certificate.
	 *
	 * @param callable $cb Listener.
	 */
	public static function listen( callable $cb ) {
		add_action(
			'yalla_lms_enrolled',
			function ( $user_id, $course_id ) use ( $cb ) {
				$cb( 'enrol', $user_id, $course_id );
			},
			50,
			2
		);
		add_action(
			'yalla_lms_item_completed',
			function ( $user_id, $course_id, $type, $id ) use ( $cb ) {
				if ( 'lesson' === $type ) {
					$cb( 'lesson', $user_id, $id );
				}
			},
			50,
			4
		);
		add_action(
			'yalla_lms_course_completed',
			function ( $user_id, $course_id ) use ( $cb ) {
				$cb( 'course', $user_id, $course_id );
			},
			50,
			2
		);
		add_action(
			'yalla_lms_exam_result',
			function ( $a ) use ( $cb ) {
				if ( is_array( $a ) && ! empty( $a['user_id'] ) && (int) $a['passed'] ) {
					$cb( 'exam_passed', (int) $a['user_id'], (int) $a['exam_id'] );
				}
			},
			50
		);
		add_action(
			'yalla_lms_assignment_graded',
			function ( $row ) use ( $cb ) {
				if ( is_array( $row ) && (int) $row['passed'] ) {
					$cb( 'assignment_pass', (int) $row['user_id'], (int) $row['assignment_id'] );
				}
			},
			50
		);
		add_action(
			'yalla_lms_certificate_issued',
			function ( $row ) use ( $cb ) {
				if ( is_array( $row ) ) {
					$cb( 'certificate', (int) $row['user_id'], (int) $row['course_id'] );
				}
			},
			50
		);
	}
}
