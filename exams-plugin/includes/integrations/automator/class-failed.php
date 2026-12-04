<?php
/**
 * Uncanny Automator trigger: an exam is failed.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Automator;

defined( 'ABSPATH' ) || exit;

/**
 * Trigger.
 */
class Failed extends Trigger {

	protected function what() {
		return array(
			'YE_EXAM_FAILED',
			/* translators: %1$s: exam picker */
			sprintf( __( '{{An exam:%1$s}} is failed', 'yalla-exams' ), self::EXAM ),
			__( '{{An exam}} is failed', 'yalla-exams' ),
		);
	}

	protected function matches( $trigger, array $r ) {
		return ! $r['passed'];
	}
}
