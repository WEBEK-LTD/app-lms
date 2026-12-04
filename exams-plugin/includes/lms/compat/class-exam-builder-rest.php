<?php
/**
 * Stands in for YallaLMS\Exams\Exam_Builder_Rest: the builder's REST answers.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Exam_Builder_Rest extends Facade {

	const NS      = 'yalla-lms/v1';
	const TARGETS = array(
		'YallaExams\\Admin\\Builder_Rest',
	);
}
