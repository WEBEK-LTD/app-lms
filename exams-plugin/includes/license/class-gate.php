<?php
/**
 * What runs in each licence state of Yalla Exams.
 *
 * - none / invalid / expired / suspended: exams already published keep
 *   working for students (taking, grading, results, certificates); nothing
 *   can be created or changed, and the admin screens show the activation.
 * - active / grace: everything.
 *
 * @package YallaExams
 */

namespace YallaExams\License;

defined( 'ABSPATH' ) || exit;

final class Gate {

	/** @var Client */
	private $license;

	public function __construct( Client $license ) {
		$this->license = $license;
	}

	/** The admin screens work (anything else shows the activation screen). */
	public function is_open() {
		return in_array( $this->license->state(), array( 'active', 'grace' ), true );
	}

	/** Admins can change things, sell and create. */
	public function can_write() {
		/**
		 * Whether exams can be created and changed.
		 *
		 * @param bool $can The licence is active.
		 */
		return (bool) apply_filters( 'yalla_exams_can_write', $this->license->is_active() );
	}

	/** Students can take published exams: always (filterable). */
	public function can_take() {
		/**
		 * Whether students can start published exams.
		 *
		 * @param bool $can True.
		 */
		return (bool) apply_filters( 'yalla_exams_can_take', true );
	}

	/** active | grace | expired | suspended | invalid | none. */
	public function state() {
		return $this->license->state();
	}
}
