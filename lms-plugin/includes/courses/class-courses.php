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
		( new Assignments() )->register();
		( new Certificates() )->register();
		( new Community() )->register();
		( new Dashboard() )->register();
		( new Catalog() )->register();
		( new \YallaLMS\Integrations\Webhooks() )->register();
		( new Gradebook() )->register();
		( new Drip_Notices() )->register();
		// Settings › Design, › Course and › Advanced: layouts, public profiles, staff access, editors, lesson comments and the course list page.
		\YallaLMS\Core\Design::register_sync();
		add_action( 'template_redirect', array( \YallaLMS\Core\Design::class, 'maybe_switch_mode' ), 1 );
		( new Profiles() )->register();
		( new Staff_Preview() )->register();
		( new Editors() )->register();
		( new Lesson_Comments() )->register();
		( new Archive_Page() )->register();
		add_action( 'init', array( $this, 'maybe_flush_rewrites' ), 99 );
	}

	/**
	 * Rewrite rules are refreshed after install or update, and whenever one
	 * of ours is missing (for example after another plugin flushed them).
	 */
	public function maybe_flush_rewrites() {
		$rules   = (array) get_option( 'rewrite_rules', array() );
		$base    = Post_Types::course_base();
		$missing = false;
		$dash    = Dashboard::page_id() ? get_page_uri( Dashboard::page_id() ) : '';
		$need    = array( '^certificate/([A-Za-z0-9-]+)/?$', '^' . $base . '/([^/]+)/' . Post_Types::segment( 'lesson' ) . '/([^/]+)/?$', '^' . $base . '/([^/]+)/' . Post_Types::segment( 'assignment' ) . '/([^/]+)/?$', '^' . $base . '/([^/]+)/' . Post_Types::segment( 'exam' ) . '/([^/]+)/?$', $base . '/?$' );
		foreach ( $need as $rule ) {
			if ( ! isset( $rules[ $rule ] ) ) {
				$missing = true;
				break;
			}
		}
		if ( $dash ) {
			$key = '^' . preg_quote( $dash, '#' ) . '/(' . implode( '|', Dashboard::TABS ) . ')/?$';
			// The rule must point at the current dashboard page.
			if ( ! isset( $rules[ $key ] ) || false === strpos( $rules[ $key ], 'page_id=' . Dashboard::page_id() . '&' ) ) {
				$missing = true;
			}
		}
		if ( $missing || get_option( 'yalla_lms_rewrites' ) !== YALLA_LMS_VERSION . '-' . YALLA_LMS_DB_VERSION ) {
			flush_rewrite_rules( false );
			update_option( 'yalla_lms_rewrites', YALLA_LMS_VERSION . '-' . YALLA_LMS_DB_VERSION, true );
		}
	}
}
