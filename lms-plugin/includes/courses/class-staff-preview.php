<?php
/**
 * Settings › Course › Course Content Access.
 *
 * On: admins and the course team open every lesson without enrolling.
 * Off: they see courses as a student would (enrolment and drip rules apply),
 * with a "previewing as a student" note. Admins can always open the lessons
 * anyway for 12 hours from that note, so nobody is ever locked out; Yalla
 * Admin, the course builder and course files stay open to the team either way.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Staff_Preview {

	/** User meta: until when an admin opens lessons without enrolling (timestamp). */
	const META = '_yl_staff_open_until';

	/** How long "Open lessons anyway" lasts. */
	const HOURS = 12;

	public function register() {
		add_action( 'admin_post_yalla_staff_open', array( $this, 'handle' ) );
		add_action( 'yalla_lms_learn_notices', array( $this, 'learn_note' ), 5, 1 );
		add_action( 'wp_body_open', array( $this, 'course_note' ), 5 );
		add_action(
			'wp_enqueue_scripts',
			function () {
				if ( is_singular( Post_Types::COURSE ) && current_user_can( 'edit_post', get_queried_object_id() ) && ! yalla_lms()->settings()->enabled( 'course.course_content_access' ) ) {
					wp_enqueue_style( 'yalla-layouts', UI::asset( 'css/layouts.css' ), array(), YALLA_LMS_VERSION );
				}
			}
		);
	}

	/**
	 * May this staff member skip enrolment right now?
	 *
	 * @param int $user_id User.
	 * @return bool
	 */
	public static function staff_open( $user_id ) {
		if ( yalla_lms()->settings()->enabled( 'course.course_content_access' ) ) {
			return true;
		}
		return user_can( $user_id, 'manage_options' ) && (int) get_user_meta( $user_id, self::META, true ) > time();
	}

	/**
	 * May this person open the course's lessons without enrolling? Administrators: every
	 * course. Instructors: only the courses they teach (author or co-instructor), never
	 * another instructor's. Both only while Course Content Access is on (or, for an
	 * administrator, while "Open every lesson as admin" is on).
	 *
	 * @param int $user_id   User.
	 * @param int $course_id Course.
	 * @return bool
	 */
	public static function can_skip( $user_id, $course_id ) {
		return $user_id && $course_id && self::on_team( $user_id, $course_id ) && self::staff_open( $user_id );
	}

	/**
	 * An administrator, or the course's author or co-instructor.
	 *
	 * @param int $user_id   User.
	 * @param int $course_id Course.
	 * @return bool
	 */
	public static function on_team( $user_id, $course_id ) {
		if ( user_can( $user_id, 'manage_options' ) ) {
			return true;
		}
		return in_array( (int) $user_id, Course::team( (int) $course_id ), true );
	}

	/**
	 * Is this person on the course team (or an admin) but seeing the course as a student?
	 *
	 * @param int $user_id   User.
	 * @param int $course_id Course.
	 * @return bool
	 */
	public static function previewing( $user_id, $course_id ) {
		return $user_id && $course_id && self::on_team( $user_id, $course_id ) && ! self::staff_open( $user_id );
	}

	/**
	 * Admin-post link that turns "open lessons anyway" on or off.
	 *
	 * @param bool   $open   On or off.
	 * @param string $back   Where to return.
	 * @return string
	 */
	public static function toggle_url( $open, $back ) {
		return wp_nonce_url(
			add_query_arg(
				array(
					'action' => 'yalla_staff_open',
					'open'   => $open ? 1 : 0,
					'back'   => rawurlencode( $back ),
				),
				admin_url( 'admin-post.php' )
			),
			'yalla_staff_open'
		);
	}

	public function handle() {
		check_admin_referer( 'yalla_staff_open' );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Only administrators can do this.', 'yalla-lms' ), 403 );
		}
		$open = ! empty( $_GET['open'] );
		if ( $open ) {
			update_user_meta( get_current_user_id(), self::META, time() + self::HOURS * HOUR_IN_SECONDS );
		} else {
			delete_user_meta( get_current_user_id(), self::META );
		}
		$back = isset( $_GET['back'] ) ? esc_url_raw( rawurldecode( wp_unslash( $_GET['back'] ) ) ) : home_url( '/' ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- esc_url_raw.
		wp_safe_redirect( remove_query_arg( 'yl_notice', wp_validate_redirect( $back, home_url( '/' ) ) ) );
		exit;
	}

	/**
	 * The note itself.
	 *
	 * @param int    $course_id Course.
	 * @param string $back      This page.
	 * @param string $css_class Wrapper classes.
	 */
	private static function note( $course_id, $back, $css_class ) {
		$uid   = get_current_user_id();
		$admin = current_user_can( 'manage_options' );
		if ( self::previewing( $uid, $course_id ) ) {
			echo '<div class="' . esc_attr( $css_class ) . '" role="status">' . UI::icon( 'eye', 17 ) . '<span>' . esc_html__( 'You’re previewing this course as a student: enrolment and drip rules apply to you too (Settings › Course › Course Content Access is off).', 'yalla-lms' ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
			if ( $admin ) {
				echo '<a href="' . esc_url( self::toggle_url( true, $back ) ) . '">' . esc_html__( 'Open every lesson as admin', 'yalla-lms' ) . '</a>';
			}
			echo '</div>';
		} elseif ( $admin && ! yalla_lms()->settings()->enabled( 'course.course_content_access' ) && (int) get_user_meta( $uid, self::META, true ) > time() ) {
			echo '<div class="' . esc_attr( $css_class ) . '" role="status">' . UI::icon( 'lock-keyhole', 17 ) . '<span>' . esc_html__( 'You’re opening lessons as admin, without enrolling.', 'yalla-lms' ) . '</span><a href="' . esc_url( self::toggle_url( false, $back ) ) . '">' . esc_html__( 'Preview as a student again', 'yalla-lms' ) . '</a></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
		}
	}

	/**
	 * On the learning page.
	 *
	 * @param int $course_id Course.
	 */
	public function learn_note( $course_id ) {
		self::note( (int) $course_id, get_permalink(), 'yl-staffnote' );
	}

	/** At the top of the course page, on any theme. */
	public function course_note() {
		if ( ! is_singular( Post_Types::COURSE ) || ! is_user_logged_in() ) {
			return;
		}
		self::note( (int) get_queried_object_id(), get_permalink( get_queried_object_id() ), 'yl-course yl-staffnote yl-staffnote-top' );
	}
}
