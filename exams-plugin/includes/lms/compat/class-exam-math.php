<?php
/**
 * Stands in for YallaLMS\Exams\Exam_Math: the pure grading arithmetic.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Exam_Math extends Facade {

	const KEYWORDS = \YallaExams\Grading\Exam_Math::KEYWORDS;
	const TARGETS  = array(
		'YallaExams\\Grading\\Exam_Math',
	);
}
