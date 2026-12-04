<?php
/**
 * Stands in for YallaLMS\Exams\Question_Types: question types and their grading.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Question_Types extends Facade {

	const TARGETS = array(
		'YallaExams\\Grading\\Question_Types',
	);
}
