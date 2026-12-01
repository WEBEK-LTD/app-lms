<?php
/**
 * myCred points: adds a "Yalla LMS" hook to myCred › Hooks, where the admin sets
 * how many points each learning event gives (all 0 until set) and the log text.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

defined( 'ABSPATH' ) || exit;

final class Mycred {

	public function register() {
		add_filter( 'mycred_setup_hooks', array( $this, 'hook' ), 10, 2 );
	}

	public function hook( $installed, $point_type = '' ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the filter's arguments.
		if ( ! class_exists( '\myCRED_Hook' ) ) {
			return $installed;
		}
		require_once __DIR__ . '/class-yallalms-mycred-hook.php';
		$installed['yalla_lms'] = array(
			'title'       => __( 'Yalla LMS', 'yalla-lms' ),
			'description' => __( 'Points for enrolling, completing lessons and courses, passing exams and assignments, and earning certificates.', 'yalla-lms' ),
			'callback'    => array( 'YallaLMS_MyCred_Hook' ),
		);
		return $installed;
	}
}
