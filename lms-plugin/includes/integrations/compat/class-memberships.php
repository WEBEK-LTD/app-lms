<?php
/**
 * Paid Memberships Pro and Restrict Content Pro: a course those plugins restrict
 * to membership levels opens to members of those levels. When a member opens
 * the course (or their dashboard) they are enrolled (source "membership_plugin");
 * when they lose the level, those enrolments end. Restrict courses in the
 * course's edit screen of each plugin ("Require Membership" / "Restrict this
 * content"); this adds courses to the post types PMPro can restrict.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use YallaLMS\Core\Installer;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Enrolments;

defined( 'ABSPATH' ) || exit;

final class Memberships {

	const SOURCE = 'membership_plugin';

	public function register() {
		add_filter( 'pmpro_restrictable_post_types', array( $this, 'restrictable' ) );
		add_action( 'template_redirect', array( $this, 'on_visit' ), 3 );
		add_action( 'pmpro_after_change_membership_level', array( $this, 'recheck_user' ), 20, 2 );
		add_action( 'rcp_transition_membership_status', array( $this, 'rcp_changed' ), 20, 3 );
		add_action( 'yalla_lms_account_tasks', array( $this, 'recheck_all' ) );
	}

	public function restrictable( $types ) {
		$types   = (array) $types;
		$types[] = Post_Types::COURSE;
		return array_values( array_unique( $types ) );
	}

	/** PMPro on (and enabled), RCP on (and enabled). */
	private static function pmpro() {
		return Loader::on( 'paid_memberships_pro' ) && function_exists( 'pmpro_has_membership_access' );
	}

	private static function rcp() {
		return Loader::on( 'restrict_content_pro' ) && function_exists( 'rcp_is_restricted_content' ) && function_exists( 'rcp_user_can_access' );
	}

	/**
	 * Whether a membership plugin restricts the course, and whether the user passes.
	 *
	 * @param int $course_id Course.
	 * @param int $user_id   User.
	 * @return array{restricted: bool, access: bool}
	 */
	public static function check( $course_id, $user_id ) {
		$restricted = false;
		$access     = false;
		if ( self::pmpro() ) {
			$r = pmpro_has_membership_access( (int) $course_id, (int) $user_id, true );
			if ( is_array( $r ) && ! empty( $r[1] ) ) {
				$restricted = true;
				$access     = $access || ! empty( $r[0] );
			}
		}
		if ( self::rcp() && rcp_is_restricted_content( (int) $course_id ) ) {
			$restricted = true;
			$access     = $access || rcp_user_can_access( (int) $user_id, (int) $course_id );
		}
		return array(
			'restricted' => $restricted,
			'access'     => $restricted && $access,
		);
	}

	/** Enrols members who open a course their level unlocks. */
	public function on_visit() {
		if ( ! is_user_logged_in() || ( ! self::pmpro() && ! self::rcp() ) ) {
			return;
		}
		$uid = get_current_user_id();
		$ids = array();
		if ( is_singular( Post_Types::COURSE ) ) {
			$ids = array( (int) get_queried_object_id() );
		} elseif ( is_singular( array( Post_Types::LESSON, Post_Types::ASSIGNMENT ) ) ) {
			$c   = (int) get_post_meta( (int) get_queried_object_id(), '_yl_course_id', true );
			$ids = $c ? array( $c ) : array();
		}
		foreach ( $ids as $cid ) {
			if ( ! Enrolments::is_enrolled( $uid, $cid ) && self::check( $cid, $uid )['access'] ) {
				Enrolments::enrol( $uid, $cid, self::SOURCE, 0, true );
			}
		}
	}

	/** Ends membership enrolments of a user who lost access. */
	public function recheck_user( $level_id, $user_id ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- the action's arguments.
		global $wpdb;
		$rows = (array) $wpdb->get_col( $wpdb->prepare( 'SELECT course_id FROM ' . Installer::table( 'enrolments' ) . " WHERE user_id = %d AND source = %s AND status = 'active'", $user_id, self::SOURCE ) ); // phpcs:ignore WordPress.DB
		foreach ( $rows as $cid ) {
			if ( ! self::check( (int) $cid, (int) $user_id )['access'] ) {
				Enrolments::cancel( (int) $user_id, (int) $cid, 'cancelled' );
			}
		}
	}

	public function rcp_changed( $old_status, $new_status, $membership_id ) {
		if ( $old_status === $new_status || ! function_exists( 'rcp_get_membership' ) ) {
			return;
		}
		$m = rcp_get_membership( $membership_id );
		$c = $m && method_exists( $m, 'get_customer' ) ? $m->get_customer() : null;
		if ( $c && method_exists( $c, 'get_user_id' ) ) {
			$this->recheck_user( 0, (int) $c->get_user_id() );
		}
	}

	/** Daily: the same check for everyone enrolled this way. */
	public function recheck_all() {
		global $wpdb;
		foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT DISTINCT user_id FROM ' . Installer::table( 'enrolments' ) . " WHERE source = %s AND status = 'active' LIMIT 1000", self::SOURCE ) ) as $uid ) { // phpcs:ignore WordPress.DB
			$this->recheck_user( 0, (int) $uid );
		}
	}
}
