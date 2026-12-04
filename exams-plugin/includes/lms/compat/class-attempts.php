<?php
/**
 * Stands in for YallaLMS\Exams\Attempts: starting, saving and grading attempts.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Attempts extends Facade {

	const OPEN    = \YallaExams\Grading\Attempts::OPEN;
	const TARGETS = array(
		'YallaExams\\Grading\\Attempts',
	);
}
