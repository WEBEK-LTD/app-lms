<?php
/**
 * Stands in for YallaLMS\Exams\Exam_Extras: access codes, custom fields, ratings, buttons and sounds.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Exam_Extras extends Facade {

	const CODE_USES = \YallaExams\Player\Extras::CODE_USES;
	const TARGETS   = array(
		'YallaExams\\Player\\Extras',
	);
}
