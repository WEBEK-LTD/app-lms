<?php
/**
 * Stands in for YallaLMS\Exams\Exams: the exam page and player.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

final class Exams extends Facade {

	const NS      = 'yalla-lms/v1';
	const SEAT    = \YallaExams\Player\Player::SEAT;
	const TARGETS = array(
		'YallaExams\\Player\\Player',
	);
}
