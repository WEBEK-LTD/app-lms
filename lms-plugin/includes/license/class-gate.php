<?php
/**
 * What runs in each licence state.
 *
 * - none / invalid: nothing but the activation screen; visitors see "Coming soon".
 * - expired / suspended: read-only admin; enrolled students keep learning; no new sales.
 * - active / grace: everything.
 *
 * @package YallaLMS
 */

namespace YallaLMS\License;

defined( 'ABSPATH' ) || exit;

final class Gate {

	/** @var License_Client */
	private $license;

	public function __construct( License_Client $license ) {
		$this->license = $license;
	}

	public function register() {
		if ( ! $this->is_open() ) {
			add_action( 'template_redirect', array( $this, 'coming_soon' ), 1 );
		}
	}

	/** Plugin features load (students keep access even when expired). */
	public function is_open() {
		return in_array( $this->license->state(), array( 'active', 'grace', 'expired', 'suspended' ), true );
	}

	/** Admin can change things, sell and create. */
	public function can_write() {
		return $this->license->is_active();
	}

	public function coming_soon() {
		if ( is_user_logged_in() && current_user_can( 'manage_options' ) ) {
			return;
		}
		if ( wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return;
		}
		status_header( 503 );
		header( 'Retry-After: 3600' );
		nocache_headers();
		include YALLA_LMS_DIR . 'templates/coming-soon.php';
		exit;
	}
}
