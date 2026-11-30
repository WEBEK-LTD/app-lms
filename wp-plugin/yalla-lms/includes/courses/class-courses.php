<?php
/**
 * Course module: post types, Course Builder API and the learning rules.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

defined( 'ABSPATH' ) || exit;

final class Courses {

	public function register() {
		( new Post_Types() )->register();
		( new Builder_Rest() )->register();
		( new Learning() )->register();
		add_action( 'init', array( $this, 'maybe_flush_rewrites' ), 99 );
	}

	/** Rewrite rules are refreshed once after install or update. */
	public function maybe_flush_rewrites() {
		if ( get_option( 'yalla_lms_rewrites' ) !== YALLA_LMS_VERSION . '-' . YALLA_LMS_DB_VERSION ) {
			flush_rewrite_rules( false );
			update_option( 'yalla_lms_rewrites', YALLA_LMS_VERSION . '-' . YALLA_LMS_DB_VERSION, true );
		}
	}
}
