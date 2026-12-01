<?php
/**
 * GamiPress points: Yalla LMS events become GamiPress activity triggers, so the
 * admin sets points, achievements and ranks for them in GamiPress (no amounts
 * are set here). Triggers: enrol in a course, complete a lesson, complete a
 * course, pass an exam, pass an assignment, earn a certificate.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

defined( 'ABSPATH' ) || exit;

final class Gamipress {

	/** Trigger (also the action fired) => label. */
	public static function triggers() {
		return array(
			'yalla_lms_gp_enrol'           => __( 'Enrol in a course', 'yalla-lms' ),
			'yalla_lms_gp_lesson'          => __( 'Complete a lesson', 'yalla-lms' ),
			'yalla_lms_gp_course'          => __( 'Complete a course', 'yalla-lms' ),
			'yalla_lms_gp_exam_passed'     => __( 'Pass an exam', 'yalla-lms' ),
			'yalla_lms_gp_assignment_pass' => __( 'Pass an assignment', 'yalla-lms' ),
			'yalla_lms_gp_certificate'     => __( 'Earn a certificate', 'yalla-lms' ),
		);
	}

	public function register() {
		add_filter( 'gamipress_activity_triggers', array( $this, 'add_triggers' ) );
		add_filter( 'gamipress_trigger_get_user_id', array( $this, 'user_id' ), 10, 3 );
		Points::listen(
			function ( $event, $user_id, $ref ) {
				if ( function_exists( 'gamipress_trigger_event' ) ) {
					do_action( 'yalla_lms_gp_' . $event, (int) $user_id, (int) $ref );
				}
			}
		);
	}

	public function add_triggers( $triggers ) {
		$triggers['Yalla LMS'] = self::triggers();
		return $triggers;
	}

	public function user_id( $user_id, $trigger, $args ) {
		return isset( self::triggers()[ $trigger ] ) && isset( $args[0] ) ? (int) $args[0] : $user_id;
	}
}
