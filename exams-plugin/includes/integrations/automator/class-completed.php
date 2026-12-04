<?php
/**
 * Uncanny Automator trigger: an exam is completed.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Automator;

defined( 'ABSPATH' ) || exit;

/**
 * Trigger.
 */
class Completed extends Trigger {

	protected function what() {
		return array(
			'YE_EXAM_COMPLETED',
			/* translators: %1$s: exam picker */
			sprintf( __( '{{An exam:%1$s}} is completed', 'yalla-exams' ), self::EXAM ),
			__( '{{An exam}} is completed', 'yalla-exams' ),
		);
	}
}
