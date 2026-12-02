<?php
/**
 * Instructors: who teaches (the Instructor role plus course authors and
 * co-instructors), applications, adding, suspending and removing.
 *
 * Status (user meta _yl_instructor_status): pending (applied, waiting for an
 * admin), approved, suspended (keeps the role, loses teaching rights).
 *
 * Applications: POST yalla-lms/v1/instructors/apply (signed in, wp_rest
 * nonce; optional "note"), or Instructors::apply() from a theme. With
 * Settings › General › Approve New Instructors Manually off, applicants
 * are approved at once.
 *
 * Admin actions (admin-post, manage_options + nonce): yalla_instructor_add,
 * yalla_instructor_status (to = approve | reject | suspend | restore | remove).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Core\Installer;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Instructors {

	const ROLE    = 'yalla_instructor';
	const STATUS  = '_yl_instructor_status';
	const APPLIED = '_yl_instructor_applied';
	const NOTE    = '_yl_instructor_note';

	/** Capabilities a suspended instructor loses. */
	const TEACH_CAPS = array( 'teach_yalla_lms', 'edit_yl_courses', 'edit_published_yl_courses', 'delete_yl_courses', 'publish_yl_courses', 'delete_published_yl_courses' );

	public function register() {
		add_filter( 'user_has_cap', array( $this, 'suspended_caps' ), 20, 4 );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'admin_post_yalla_instructor_add', array( $this, 'handle_add' ) );
		add_action( 'admin_post_yalla_instructor_status', array( $this, 'handle_status' ) );
	}

	public static function status( $user_id ) {
		$s = (string) get_user_meta( (int) $user_id, self::STATUS, true );
		if ( in_array( $s, array( 'pending', 'approved', 'suspended' ), true ) ) {
			return $s;
		}
		$u = get_userdata( (int) $user_id );
		return $u && in_array( self::ROLE, (array) $u->roles, true ) ? 'approved' : '';
	}

	/** Suspended instructors keep their account and courses but can't teach. */
	public function suspended_caps( $allcaps, $caps, $args, $user ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundInExtendedClassBeforeLastUsed -- the user_has_cap filter's arguments.
		if ( ! $user || empty( $allcaps['teach_yalla_lms'] ) || ! empty( $allcaps['manage_options'] ) ) {
			return $allcaps;
		}
		if ( 'suspended' === get_user_meta( $user->ID, self::STATUS, true ) ) {
			foreach ( self::TEACH_CAPS as $c ) {
				$allcaps[ $c ] = false;
			}
		}
		return $allcaps;
	}

	/* ------------------------------------------------------------------ data */

	/**
	 * User ids of everyone who teaches or applied: the role, course authors,
	 * co-instructors and applicants.
	 *
	 * @return int[]
	 */
	public static function ids() {
		global $wpdb;
		$role = get_users(
			array(
				'role'   => self::ROLE,
				'fields' => 'ID',
				'number' => 2000,
			)
		);
		// phpcs:disable WordPress.DB.DirectDatabaseQuery -- small, indexed lookups for the admin list.
		$authors = $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT post_author FROM {$wpdb->posts} WHERE post_type = %s AND post_status NOT IN ('trash','auto-draft')", Post_Types::COURSE ) );
		$co      = $wpdb->get_col( "SELECT DISTINCT meta_value FROM {$wpdb->postmeta} WHERE meta_key = '_yl_instructor'" );
		$applied = $wpdb->get_col( $wpdb->prepare( "SELECT user_id FROM {$wpdb->usermeta} WHERE meta_key = %s AND meta_value IN ('pending','suspended','approved')", self::STATUS ) );
		// phpcs:enable
		$ids = array_unique( array_filter( array_map( 'intval', array_merge( $role, $authors, $co, $applied ) ) ) );
		sort( $ids );
		return array_values( $ids );
	}

	/** Course ids a user authors or co-teaches (any status but trash). */
	public static function courses_of( $user_id ) {
		$base = array(
			'post_type'      => Post_Types::COURSE,
			'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
		);
		$own  = get_posts( $base + array( 'author' => (int) $user_id ) );
		$co   = get_posts(
			$base + array(
				'meta_key'   => '_yl_instructor', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- co-taught courses.
				'meta_value' => (int) $user_id, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			)
		);
		return array_values( array_unique( array_map( 'intval', array_merge( $own, $co ) ) ) );
	}

	/** Courses, published courses, distinct students and the average rating of one instructor. */
	public static function stats( $user_id ) {
		global $wpdb;
		$courses = self::courses_of( $user_id );
		$out     = array(
			'courses'   => count( $courses ),
			'published' => 0,
			'students'  => 0,
			'rating'    => 0.0,
			'reviews'   => 0,
		);
		$sum     = 0.0;
		foreach ( $courses as $c ) {
			if ( 'publish' === get_post_status( $c ) ) {
				++$out['published'];
			}
			$r               = Community::rating( $c );
			$sum            += (float) $r['avg'] * (int) $r['count'];
			$out['reviews'] += (int) $r['count'];
		}
		$out['rating'] = $out['reviews'] ? round( $sum / $out['reviews'], 1 ) : 0.0;
		if ( $courses ) {
			$t               = Installer::table( 'enrolments' );
			$out['students'] = (int) $wpdb->get_var( "SELECT COUNT(DISTINCT user_id) FROM {$t} WHERE status IN ('active','completed') AND course_id IN (" . implode( ',', array_map( 'intval', $courses ) ) . ')' ); // phpcs:ignore WordPress.DB
		}
		return $out;
	}

	/* ----------------------------------------------------------- applications */

	/**
	 * A signed-in user asks to teach.
	 *
	 * @return string|WP_Error pending | approved.
	 */
	public static function apply( $user_id, $note = '' ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u ) {
			return new WP_Error( 'sign_in', __( 'Sign in to apply.', 'yalla-lms' ) );
		}
		$now = self::status( $u->ID );
		if ( 'approved' === $now && user_can( $u, 'teach_yalla_lms' ) ) {
			return new WP_Error( 'already', __( 'You already teach on this site.', 'yalla-lms' ) );
		}
		if ( 'suspended' === $now ) {
			return new WP_Error( 'suspended', __( 'Your instructor account is paused. Contact the site team.', 'yalla-lms' ) );
		}
		if ( 'pending' === $now ) {
			return 'pending';
		}
		update_user_meta( $u->ID, self::APPLIED, time() );
		update_user_meta( $u->ID, self::NOTE, sanitize_textarea_field( (string) $note ) );
		$s = yalla_lms()->settings();
		if ( ! $s->enabled( 'general.approve_new_instructors_manually' ) ) {
			self::approve( $u->ID );
			return 'approved';
		}
		update_user_meta( $u->ID, self::STATUS, 'pending' );
		if ( $s->enabled( 'email.admin_emails_new_instructor_application' ) ) {
			// In the admin's language, not the applicant's.
			\YallaLMS\Core\Emails::as_recipient(
				get_option( 'admin_email' ),
				function () use ( $u ) {
					return \YallaLMS\Core\Mailer::send(
						get_option( 'admin_email' ),
						/* translators: %s: applicant */
						sprintf( __( 'New instructor application: %s', 'yalla-lms' ), Builder_Rest::user_name( $u ) ),
						/* translators: 1: applicant 2: email 3: link */
						sprintf( __( "%1\$s (%2\$s) applied to teach.\n\nReview the application:\n%3\$s", 'yalla-lms' ), Builder_Rest::user_name( $u ), $u->user_email, Yalla_Admin::url( 'instructors', array( 'tab' => 'pending' ) ) )
					);
				}
			);
		}
		/**
		 * Fires when someone applies to teach and waits for approval.
		 *
		 * @param int $user_id Applicant.
		 */
		do_action( 'yalla_lms_instructor_applied', (int) $u->ID );
		return 'pending';
	}

	/** Gives the role (keeping other roles) and marks the instructor approved. */
	public static function approve( $user_id, $notify = true ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u ) {
			return false;
		}
		$was = (string) get_user_meta( $u->ID, self::STATUS, true );
		if ( ! in_array( self::ROLE, (array) $u->roles, true ) ) {
			$u->add_role( self::ROLE );
		}
		update_user_meta( $u->ID, self::STATUS, 'approved' );
		if ( $notify && 'pending' === $was && is_email( $u->user_email ) && yalla_lms()->settings()->enabled( 'email.instructor_emails_application_approved' ) ) {
			// In the applicant's language, not the admin's.
			\YallaLMS\Core\Emails::as_recipient(
				$u->user_email,
				function () use ( $u ) {
					return \YallaLMS\Core\Mailer::send(
						$u->user_email,
						/* translators: %s: site */
						sprintf( __( 'You can now teach on %s', 'yalla-lms' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ),
						/* translators: 1: name 2: link */
						sprintf( __( "Hi %1\$s,\n\nYour instructor application was approved. Create your first course here:\n%2\$s", 'yalla-lms' ), $u->first_name ? $u->first_name : $u->display_name, Yalla_Admin::url( 'courses' ) )
					);
				}
			);
		}
		/**
		 * Fires when someone becomes an instructor (approved, or restored).
		 *
		 * @param int    $user_id Instructor.
		 * @param string $was     Their status before: pending (an application), suspended, or ''.
		 */
		do_action( 'yalla_lms_instructor_approved', (int) $u->ID, $was );
		return true;
	}

	/** Takes the Instructor role away (courses stay). Users left with no role become subscribers. */
	public static function remove( $user_id ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u ) {
			return false;
		}
		$u->remove_role( self::ROLE );
		delete_user_meta( $u->ID, self::STATUS );
		if ( ! $u->roles ) {
			$u->set_role( 'subscriber' );
		}
		return true;
	}

	public function routes() {
		register_rest_route(
			'yalla-lms/v1',
			'/instructors/apply',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return is_user_logged_in();
				},
				'callback'            => function ( WP_REST_Request $r ) {
					$res = self::apply( get_current_user_id(), (string) $r->get_param( 'note' ) );
					if ( is_wp_error( $res ) ) {
						$res->add_data( array( 'status' => 400 ) );
						return $res;
					}
					return array(
						'status'  => $res,
						'message' => 'approved' === $res ? __( 'You can start teaching now.', 'yalla-lms' ) : __( 'Thanks! We’ll email you when your application is reviewed.', 'yalla-lms' ),
					);
				},
			)
		);
	}

	/* --------------------------------------------------------------- admin */

	/** Capability (the caller checked the nonce). */
	private static function guard( $action ) {
		// Administrators, or a team role with Instructors (the team adds only instructor accounts, see handle_add()).
		$admin = current_user_can( 'manage_options' ) && ( 'yalla_instructor_add' !== $action || current_user_can( 'create_users' ) );
		if ( ! $admin && ! ( ! current_user_can( 'manage_options' ) && \YallaLMS\Admin\Access::can( 'instructors' ) ) ) {
			wp_die( esc_html__( 'You do not have permission to manage instructors.', 'yalla-lms' ), 403 );
		}
	}

	private static function done( $kind, $text, array $args = array() ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'instructors', $args ) );
		exit;
	}

	public function handle_add() {
		check_admin_referer( 'yalla_instructor_add' );
		self::guard( 'yalla_instructor_add' );
		$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
		$name  = isset( $_POST['name'] ) ? sanitize_text_field( wp_unslash( $_POST['name'] ) ) : '';
		if ( ! is_email( $email ) ) {
			self::done( 'b', __( 'Type a valid email address.', 'yalla-lms' ) );
		}
		$u = get_user_by( 'email', $email );
		if ( $u ) {
			if ( user_can( $u, 'manage_options' ) ) {
				self::done( 'b', __( 'Administrators can already teach.', 'yalla-lms' ) );
			}
			if ( ! Yalla_Admin::may_act_on( $u->ID ) ) {
				self::done( 'b', __( 'You can’t change this account here.', 'yalla-lms' ) );
			}
			self::approve( $u->ID, false );
			/* translators: %s: name */
			self::done( 'ok', sprintf( __( '%s is now an instructor.', 'yalla-lms' ), Builder_Rest::user_name( $u ) ), array( 'user' => $u->ID ) );
		}
		$login = sanitize_user( strtolower( strstr( $email, '@', true ) ), true );
		$login = '' !== $login ? $login : 'instructor';
		$base  = $login;
		$i     = 2;
		while ( username_exists( $login ) ) {
			$login = $base . $i;
			++$i;
		}
		$parts = preg_split( '/\s+/u', trim( $name ), 2 );
		$id    = wp_insert_user(
			array(
				'user_login'   => $login,
				'user_email'   => $email,
				'user_pass'    => wp_generate_password( 24 ),
				'first_name'   => isset( $parts[0] ) ? $parts[0] : '',
				'last_name'    => isset( $parts[1] ) ? $parts[1] : '',
				'display_name' => '' !== $name ? $name : $login,
				'role'         => self::ROLE,
			)
		);
		if ( is_wp_error( $id ) ) {
			self::done( 'b', $id->get_error_message() );
		}
		update_user_meta( $id, self::STATUS, 'approved' );
		if ( ! empty( $_POST['notify'] ) ) {
			wp_new_user_notification( $id, null, 'user' );
		}
		/* translators: %s: email */
		self::done( 'ok', ! empty( $_POST['notify'] ) ? sprintf( __( 'Instructor added. %s got an email to set a password.', 'yalla-lms' ), $email ) : __( 'Instructor added.', 'yalla-lms' ), array( 'user' => $id ) );
	}

	public function handle_status() {
		check_admin_referer( 'yalla_instructor_status' );
		self::guard( 'yalla_instructor_status' );
		$uid = isset( $_POST['user'] ) ? absint( $_POST['user'] ) : 0;
		$to  = isset( $_POST['to'] ) ? sanitize_key( wp_unslash( $_POST['to'] ) ) : '';
		$u   = get_userdata( $uid );
		if ( ! $u || user_can( $u, 'manage_options' ) || get_current_user_id() === $uid || ! Yalla_Admin::may_act_on( $uid ) ) {
			self::done( 'b', __( 'You can’t change this account here.', 'yalla-lms' ) );
		}
		$back = isset( $_POST['back'] ) && 'user' === $_POST['back'] ? array( 'user' => $uid ) : array();
		switch ( $to ) {
			case 'approve':
				self::approve( $uid );
				self::done( 'ok', __( 'Application approved. The instructor can create courses now.', 'yalla-lms' ), $back );
				break;
			case 'reject':
				$was = (string) get_user_meta( $uid, self::STATUS, true );
				delete_user_meta( $uid, self::STATUS );
				delete_user_meta( $uid, self::APPLIED );
				// The applicant was told "We'll email you when the team has looked at it".
				if ( 'pending' === $was && is_email( $u->user_email ) && yalla_lms()->settings()->enabled( 'email.instructor_emails_application_declined' ) ) {
					// In the applicant's language, not the admin's.
					\YallaLMS\Core\Emails::as_recipient(
						$u->user_email,
						function () use ( $u ) {
							return \YallaLMS\Core\Mailer::send(
								$u->user_email,
								/* translators: %s: site */
								sprintf( __( 'Your instructor application on %s', 'yalla-lms' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ),
								/* translators: %s: name */
								sprintf( __( "Hi %s,\n\nThank you for applying to teach. The team looked at your application and can’t accept it for now. You can keep learning with your account as before.", 'yalla-lms' ), $u->first_name ? $u->first_name : $u->display_name )
							);
						}
					);
				}
				if ( 'pending' === $was ) {
					/**
					 * Fires when an instructor application is declined.
					 *
					 * @param int $user_id Applicant.
					 */
					do_action( 'yalla_lms_instructor_declined', (int) $uid );
				}
				self::done( 'ok', __( 'Application declined.', 'yalla-lms' ), array( 'tab' => 'pending' ) );
				break;
			case 'suspend':
				update_user_meta( $uid, self::STATUS, 'suspended' );
				self::done( 'ok', __( 'Instructor suspended. Their courses stay online; they can’t edit or teach until you restore them.', 'yalla-lms' ), $back );
				break;
			case 'restore':
				self::approve( $uid, false );
				self::done( 'ok', __( 'Instructor restored.', 'yalla-lms' ), $back );
				break;
			case 'remove':
				self::remove( $uid );
				self::done( 'ok', __( 'The Instructor role was removed. Their courses stay as they are.', 'yalla-lms' ) );
				break;
		}
		self::done( 'b', __( 'Unknown action.', 'yalla-lms' ) );
	}
}
