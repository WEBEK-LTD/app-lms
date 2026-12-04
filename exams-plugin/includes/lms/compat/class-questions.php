<?php
/**
 * Stands in for YallaLMS\Exams\Questions: the question bank.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Questions extends Facade {

	const TARGETS = array(
		'YallaExams\\Models\\Question',
	);
}
