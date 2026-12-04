<?php
/**
 * Uncanny Automator: the "Yalla Exams" integration. Loaded only from the
 * automator_add_integration action, when Automator's classes exist.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Automator;

defined( 'ABSPATH' ) || exit;

/**
 * Integration.
 */
class Integration extends \Uncanny_Automator\Integration {

	protected function setup() {
		$this->set_integration( 'YALLA_EXAMS' );
		$this->set_name( __( 'Yalla Exams', 'yalla-exams' ) );
		$this->set_icon_url( YALLA_EXAMS_URL . 'assets/img/yalla-mark.svg' );
	}
}
