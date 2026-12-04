<?php
/**
 * Stands in for YallaLMS\Exams\Question_Reports: questions students reported.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Question_Reports extends Facade {

	const TARGETS = array(
		'YallaExams\\Results\\Question_Reports',
	);
}
