<?php
/**
 * Stands in for YallaLMS\Exams\Exam_Admin: access rules, results and the builder screens.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Exam_Admin extends Facade {

	const TARGETS = array(
		'YallaExams\\Core\\Access',
		'YallaExams\\Results\\Results',
		'YallaExams\\Admin\\Builder',
	);
}
