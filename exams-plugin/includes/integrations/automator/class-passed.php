<?php
/**
 * Uncanny Automator trigger: an exam is passed.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Automator;

defined( 'ABSPATH' ) || exit;

/**
 * Trigger.
 */
class Passed extends Trigger {

	protected function what() {
		return array(
			'YE_EXAM_PASSED',
			/* translators: %1$s: exam picker */
			sprintf( __( '{{An exam:%1$s}} is passed', 'yalla-exams' ), self::EXAM ),
			__( '{{An exam}} is passed', 'yalla-exams' ),
		);
	}

	protected function matches( $trigger, array $r ) {
		return $r['passed'];
	}
}
