<?php
/**
 * Stands in for YallaLMS\Exams\Exam: an exam's settings and question list.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Exam extends Facade {

	const TYPE      = \YallaExams\Models\Exam::TYPE;
	const META      = \YallaExams\Models\Exam::META;
	const LIST_META = \YallaExams\Models\Exam::LIST_META;
	const TARGETS   = array(
		'YallaExams\\Models\\Exam',
	);
}
