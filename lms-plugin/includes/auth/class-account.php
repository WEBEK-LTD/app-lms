<?php
/**
 * Settings › Account Pages: what students manage in their account.
 *
 *   POST /yalla-lms/v1/account/change          { channel, target }      code to the new phone or email
 *   POST /yalla-lms/v1/account/change/verify   { challenge, code }      saves it
 *   POST /yalla-lms/v1/account/prefs           { email?, whatsapp?, onsite?, two_step? }
 *   POST /yalla-lms/v1/account/delete/code     { channel }              code to the user's own phone or email
 *   POST /yalla-lms/v1/account/delete          { method, password?, challenge?, code? }
 *   POST /yalla-lms/v1/account/delete/cancel
 *   POST /yalla-lms/v1/account/public-delete/code { channel, target }   public delete-account page
 *   POST /yalla-lms/v1/account/public-delete      { challenge, code }
 *   GET  admin-post.php?action=yalla_my_data                          download my data (JSON)
 *
 * Deletion waits Settings › Waiting Period Before Deletion days (the student
 * can cancel by signing in), then a daily task deletes the account and keeps
 * or deletes orders and certificates as set. The same task trims sign-in
 * activity older than Settings › Keep Activity History.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;
use WP_REST_Request;
use WP_User;
use YallaLMS\Core\Installer;
use YallaLMS\Core\Mailer;
use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Account {

	const NS           = 'yalla-lms/v1';
	const CRON         = 'yalla_lms_account_tasks';
	const DELETE_AT    = 'yalla_delete_at';
	const NO_EMAIL     = 'yalla_no_email';
	const NO_WHATSAPP  = 'yalla_no_whatsapp';
	const NO_MARKETING = 'yalla_no_marketing';
	const NO_ONSITE    = 'yalla_no_onsite';
	const PAGE_OPTION  = 'yalla_lms_delete_page_id';

	/** @var Settings */
	private $settings;

	/** @var Auth_Service */
	private $auth;

	public function __construct( Settings $settings, Auth_Service $auth ) {
		$this->settings = $settings;
		$this->auth     = $auth;
	}

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'admin_post_yalla_my_data', array( $this, 'download' ) );
		add_action( self::CRON, array( $this, 'daily' ) );
		add_action( 'init', array( $this, 'schedule' ) );
		add_action( 'init', array( $this, 'ensure_page' ) );
		add_shortcode( 'yalla_delete_account', array( $this, 'public_page' ) );
		add_filter( 'manage_users_columns', array( $this, 'users_column' ) );
		add_filter( 'manage_users_custom_column', array( $this, 'users_cell' ), 10, 3 );
	}

	public function schedule() {
		if ( ! wp_next_scheduled( self::CRON ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', self::CRON );
		}
	}

	/* -------------------------------------------------------------- helpers */

	/**
	 * Settings › Account Pages › Account Sections.
	 *
	 * @param string $section personal_info, login_and_security, devices_and_activity, privacy_and_data,
	 *                        delete_account, orders_and_invoices, certificates, notifications_preferences.
	 * @return bool
	 */
	public static function section( $section ) {
		return (bool) yalla_lms()->settings()->get( 'account.account_sections_' . $section, true );
	}

	/**
	 * Settings › Account Pages › Marketing Messages Opt-out: may this user get
	 * promotional messages (news, offers, promotional announcements, newsletter
	 * lists)? True unless the student turned them off on their account page or
	 * at checkout. Course messages, codes and receipts don't ask this.
	 *
	 * @param int $user_id User.
	 * @return bool
	 */
	public static function marketing_allowed( $user_id ) {
		$user_id = (int) $user_id;
		// A refusal always counts. Settings › Account Pages › Marketing Messages Opt-out only shows or hides the student's switch.
		$allowed = ! ( $user_id && get_user_meta( $user_id, self::NO_MARKETING, true ) );
		/**
		 * Filters whether a user may get promotional messages.
		 *
		 * @param bool $allowed Allowed.
		 * @param int  $user_id User.
		 */
		return (bool) apply_filters( 'yalla_lms_marketing_allowed', $allowed, $user_id );
	}

	/**
	 * Saves the student's choice and tells listeners (newsletter sync).
	 *
	 * @param int  $user_id User.
	 * @param bool $allowed News and offers allowed.
	 */
	public static function set_marketing( $user_id, $allowed ) {
		$before = ! get_user_meta( (int) $user_id, self::NO_MARKETING, true );
		update_user_meta( (int) $user_id, self::NO_MARKETING, $allowed ? 0 : 1 );
		update_user_meta( (int) $user_id, self::NO_MARKETING . '_at', time() );
		if ( $before !== (bool) $allowed ) {
			/**
			 * Fires when a student turns news and offers on or off.
			 *
			 * @param int  $user_id User.
			 * @param bool $allowed Now allowed.
			 */
			do_action( 'yalla_lms_marketing_changed', (int) $user_id, (bool) $allowed );
		}
	}

	/** Whether a student turned off emails, WhatsApp messages or on-site notifications (onsite) about their courses. */
	public static function muted( $user_id, $channel ) {
		if ( ! $user_id || ! self::section( 'notifications_preferences' ) ) {
			return false;
		}
		$meta = array(
			'email'  => self::NO_EMAIL,
			'onsite' => self::NO_ONSITE,
		);
		return (bool) get_user_meta( (int) $user_id, isset( $meta[ $channel ] ) ? $meta[ $channel ] : self::NO_WHATSAPP, true );
	}

	/** Staff can't delete themselves here: their courses and grading would go with them. */
	private static function is_staff( $user ) {
		return user_can( $user, 'manage_options' ) || user_can( $user, 'teach_yalla_lms' ) || user_can( $user, 'manage_yalla_lms' ) || \YallaLMS\Admin\Access::is_team( $user );
	}

	/** Ways the user can confirm deletion: Settings › Confirm Deletion With, limited to what they have. */
	public function deletion_methods( WP_User $user ) {
		$out   = array();
		$phone = (string) get_user_meta( $user->ID, Phone::META, true );
		if ( $this->settings->has( 'account.confirm_deletion_with', 'Password' ) && ! get_user_meta( $user->ID, 'yalla_no_password', true ) ) {
			$out[] = 'password';
		}
		if ( $this->settings->has( 'account.confirm_deletion_with', 'WhatsApp code' ) && '' !== $phone && yalla_lms()->waabek() && yalla_lms()->waabek()->is_configured() ) {
			$out[] = 'phone';
		}
		if ( $this->settings->has( 'account.confirm_deletion_with', 'Email code' ) && is_email( $user->user_email ) ) {
			$out[] = 'email';
		}
		if ( ! $out ) {
			// Nothing ticked applies to this student: fall back to any code they can receive.
			list( $ch ) = $this->auth->own_target( $user );
			$out        = $ch ? array( $ch ) : array();
		}
		return $out;
	}

	/** When a requested deletion happens (timestamp), or 0. */
	public static function deletion_due( $user_id ) {
		return (int) get_user_meta( (int) $user_id, self::DELETE_AT, true );
	}

	private static function fail( $code, $message, $status = 400, $field = '' ) {
		$data = array( 'status' => $status );
		if ( $field ) {
			$data['field'] = $field;
		}
		return new WP_Error( $code, $message, $data );
	}

	/* ----------------------------------------------------------------- REST */

	public function routes() {
		$in   = function () {
			return is_user_logged_in();
		};
		$open = '__return_true';
		$map  = array(
			'/account/change'             => array( 'change', $in ),
			'/account/change/verify'      => array( 'change_verify', $in ),
			'/account/prefs'              => array( 'prefs', $in ),
			'/account/delete/code'        => array( 'delete_code', $in ),
			'/account/delete'             => array( 'delete', $in ),
			'/account/delete/cancel'      => array( 'cancel', $in ),
			'/account/public-delete/code' => array( 'public_code', $open ),
			'/account/public-delete'      => array( 'public_delete', $open ),
		);
		foreach ( $map as $route => $def ) {
			register_rest_route(
				self::NS,
				$route,
				array(
					'methods'             => 'POST',
					'permission_callback' => $def[1],
					'callback'            => array( $this, $def[0] ),
				)
			);
		}
	}

	/** Step 1 of changing the phone or email: a code to the new one. */
	public function change( WP_REST_Request $r ) {
		if ( ! $this->settings->enabled( 'account.students_can_change_phone_and_email' ) || ! self::section( 'login_and_security' ) ) {
			return self::fail( 'off', __( 'To change your phone or email, contact the academy.', 'yalla-lms' ), 403 );
		}
		if ( $this->auth->needs_confirm( 'Changing phone or email' ) ) {
			return new WP_Error(
				'needs_confirm',
				__( 'Confirm it’s you first.', 'yalla-lms' ),
				array(
					'status' => 403,
					'url'    => $this->auth->confirm_url( \YallaLMS\Courses\Dashboard::url( 'settings' ) ),
				)
			);
		}
		$uid     = get_current_user_id();
		$channel = 'phone' === $r['channel'] ? 'phone' : 'email';
		if ( 'phone' === $channel ) {
			$target = Phone::normalize( (string) $r['target'], (string) $this->settings->get( 'login.default_country_code' ) );
			if ( '' === $target ) {
				return self::fail( 'bad_phone', __( 'Enter a valid mobile number with its country code.', 'yalla-lms' ), 400, 'target' );
			}
			$other = Phone::user_by_phone( $target );
			if ( $other && (int) $other->ID !== $uid ) {
				return self::fail( 'exists', __( 'Another account already uses this number.', 'yalla-lms' ), 409, 'target' );
			}
			if ( (string) get_user_meta( $uid, Phone::META, true ) === $target ) {
				return self::fail( 'same', __( 'This is already your number.', 'yalla-lms' ), 400, 'target' );
			}
			$target = '+' . $target;
		} else {
			$target = sanitize_email( (string) $r['target'] );
			if ( ! is_email( $target ) ) {
				return self::fail( 'bad_email', __( 'Enter a valid email address.', 'yalla-lms' ), 400, 'target' );
			}
			$other = email_exists( $target );
			if ( $other && (int) $other !== $uid ) {
				return self::fail( 'exists', __( 'Another account already uses this email.', 'yalla-lms' ), 409, 'target' );
			}
			if ( strtolower( wp_get_current_user()->user_email ) === strtolower( $target ) ) {
				return self::fail( 'same', __( 'This is already your email.', 'yalla-lms' ), 400, 'target' );
			}
		}
		$sent = $this->auth->request_code( $channel, $target, 'change' );
		if ( is_wp_error( $sent ) ) {
			return $sent;
		}
		set_transient( 'yalla_change_' . $sent['challenge'], $uid, 30 * MINUTE_IN_SECONDS );
		return $sent;
	}

	/** Step 2: the code proves the new phone or email; save it. */
	public function change_verify( WP_REST_Request $r ) {
		$uid       = get_current_user_id();
		$challenge = (string) $r['challenge'];
		if ( (int) get_transient( 'yalla_change_' . $challenge ) !== $uid ) {
			return self::fail( 'expired', __( 'This code has expired. Ask for a new one.', 'yalla-lms' ) );
		}
		$v = $this->auth->verify_code( $challenge, (string) $r['code'] );
		if ( is_wp_error( $v ) ) {
			return $v;
		}
		if ( 'change' !== $v['purpose'] ) {
			return self::fail( 'expired', __( 'This code has expired. Ask for a new one.', 'yalla-lms' ) );
		}
		delete_transient( 'yalla_change_' . $challenge );
		if ( 'phone' === $v['channel'] ) {
			$other = Phone::user_by_phone( $v['target'] );
			if ( $other && (int) $other->ID !== $uid ) {
				return self::fail( 'exists', __( 'Another account already uses this number.', 'yalla-lms' ), 409 );
			}
			update_user_meta( $uid, Phone::META, $v['target'] );
			update_user_meta( $uid, 'yalla_phone_verified', 1 );
			$shown = Phone::display( $v['target'] );
		} else {
			if ( email_exists( $v['target'] ) && (int) email_exists( $v['target'] ) !== $uid ) {
				return self::fail( 'exists', __( 'Another account already uses this email.', 'yalla-lms' ), 409 );
			}
			$old = wp_get_current_user()->user_email;
			// The notice to the old address is ours (below): WordPress's own would be a second email.
			add_filter( 'send_email_change_email', '__return_false' );
			$res = wp_update_user(
				array(
					'ID'         => $uid,
					'user_email' => $v['target'],
				)
			);
			remove_filter( 'send_email_change_email', '__return_false' );
			if ( is_wp_error( $res ) ) {
				return self::fail( 'failed', __( 'We couldn’t save it. Try again.', 'yalla-lms' ), 500 );
			}
			update_user_meta( $uid, 'yalla_email_verified', 1 );
			if ( is_email( $old ) ) {
				// Tell the old address, in case it wasn't them.
				Mailer::send(
					$old,
					/* translators: %s: site name */
					sprintf( __( 'Your %s email was changed', 'yalla-lms' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ),
					/* translators: %s: new email (masked) */
					sprintf( __( "The email on your account was changed to %s.\n\nIf you didn’t do this, contact the academy right away.", 'yalla-lms' ), UI::mask_target( $v['target'] ) )
				);
			}
			$shown = $v['target'];
		}
		$this->auth->log( 'changed', $v['channel'], $v['target'], $uid, true );
		return array(
			'ok'      => true,
			'channel' => $v['channel'],
			'value'   => $shown,
			'message' => 'phone' === $v['channel'] ? __( 'Your mobile number was changed.', 'yalla-lms' ) : __( 'Your email was changed.', 'yalla-lms' ),
		);
	}

	/** Notification preferences and two-step sign-in. */
	public function prefs( WP_REST_Request $r ) {
		$uid = get_current_user_id();
		if ( null !== $r['email'] && self::section( 'notifications_preferences' ) ) {
			update_user_meta( $uid, self::NO_EMAIL, empty( $r['email'] ) ? 1 : 0 );
		}
		if ( null !== $r['whatsapp'] && self::section( 'notifications_preferences' ) ) {
			update_user_meta( $uid, self::NO_WHATSAPP, empty( $r['whatsapp'] ) ? 1 : 0 );
		}
		if ( null !== $r['onsite'] && self::section( 'notifications_preferences' ) ) {
			update_user_meta( $uid, self::NO_ONSITE, empty( $r['onsite'] ) ? 1 : 0 );
		}
		if ( null !== $r['marketing'] ) {
			if ( ! $this->settings->enabled( 'account.marketing_messages_opt_out' ) ) {
				return self::fail( 'off', __( 'This isn’t available on this site.', 'yalla-lms' ), 403 );
			}
			self::set_marketing( $uid, ! empty( $r['marketing'] ) );
		}
		if ( null !== $r['two_step'] ) {
			if ( ! $this->settings->enabled( 'account.students_can_turn_on_two_step_login' ) || ! self::section( 'login_and_security' ) ) {
				return self::fail( 'off', __( 'Two-step sign-in isn’t available on this site.', 'yalla-lms' ), 403 );
			}
			if ( ! empty( $r['two_step'] ) && '' === $this->auth->own_target( wp_get_current_user() )[0] ) {
				return self::fail( 'no_target', __( 'Add a phone number or email first.', 'yalla-lms' ) );
			}
			update_user_meta( $uid, 'yalla_two_step', empty( $r['two_step'] ) ? 0 : 1 );
		}
		return array(
			'ok'      => true,
			'message' => __( 'Saved.', 'yalla-lms' ),
		);
	}

	/** A code to the student's own phone or email, to confirm deletion. */
	public function delete_code( WP_REST_Request $r ) {
		$user = wp_get_current_user();
		$ch   = 'phone' === $r['channel'] ? 'phone' : 'email';
		if ( ! in_array( $ch, $this->deletion_methods( $user ), true ) ) {
			return self::fail( 'method', __( 'Choose another way to confirm.', 'yalla-lms' ) );
		}
		$target = 'phone' === $ch ? '+' . get_user_meta( $user->ID, Phone::META, true ) : $user->user_email;
		$sent   = $this->auth->request_code( $ch, $target, 'delete' );
		if ( ! is_wp_error( $sent ) ) {
			set_transient( 'yalla_del_' . $sent['challenge'], $user->ID, 30 * MINUTE_IN_SECONDS );
		}
		return $sent;
	}

	/** Confirms and schedules the deletion. */
	public function delete( WP_REST_Request $r ) {
		$user = wp_get_current_user();
		if ( ! self::section( 'delete_account' ) ) {
			return self::fail( 'off', __( 'To delete your account, contact the academy.', 'yalla-lms' ), 403 );
		}
		if ( self::is_staff( $user ) ) {
			return self::fail( 'staff', __( 'Instructor and admin accounts are deleted by an administrator. Contact the academy.', 'yalla-lms' ), 403 );
		}
		$method  = (string) $r['method'];
		$methods = $this->deletion_methods( $user );
		if ( ! in_array( $method, $methods, true ) ) {
			return self::fail( 'method', __( 'Choose another way to confirm.', 'yalla-lms' ) );
		}
		if ( 'password' === $method ) {
			if ( ! wp_check_password( (string) $r['password'], $user->user_pass, $user->ID ) ) {
				return self::fail( 'password', __( 'Your password isn’t right.', 'yalla-lms' ), 400, 'password' );
			}
		} else {
			$challenge = (string) $r['challenge'];
			if ( (int) get_transient( 'yalla_del_' . $challenge ) !== (int) $user->ID ) {
				return self::fail( 'expired', __( 'This code has expired. Ask for a new one.', 'yalla-lms' ) );
			}
			$v = $this->auth->verify_code( $challenge, (string) $r['code'] );
			if ( is_wp_error( $v ) ) {
				return $v;
			}
			delete_transient( 'yalla_del_' . $challenge );
		}
		return $this->schedule_deletion( $user, true );
	}

	public function cancel() {
		$uid = get_current_user_id();
		if ( ! self::deletion_due( $uid ) ) {
			return array( 'ok' => true );
		}
		delete_user_meta( $uid, self::DELETE_AT );
		$this->auth->log( 'delete_cancelled', 'account', '', $uid, true );
		return array(
			'ok'      => true,
			'message' => __( 'Deletion cancelled. Your account stays.', 'yalla-lms' ),
		);
	}

	/**
	 * Sets the deletion date (or deletes now when the waiting period is 0) and emails the student.
	 *
	 * @param WP_User $user    Student.
	 * @param bool    $signout Sign this browser out.
	 * @return array|WP_Error
	 */
	private function schedule_deletion( WP_User $user, $signout ) {
		$days = max( 0, (int) $this->settings->get( 'account.waiting_period_before_deletion', 14 ) );
		$this->auth->log( 'delete_requested', 'account', '', $user->ID, true );
		if ( 0 === $days ) {
			$email = $user->user_email;
			$name  = $user->first_name ? $user->first_name : $user->display_name;
			if ( $signout ) {
				wp_logout();
			}
			$this->erase( $user->ID );
			if ( is_email( $email ) ) {
				Mailer::send(
					$email,
					/* translators: %s: site name */
					sprintf( __( 'Your %s account was deleted', 'yalla-lms' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ),
					/* translators: %s: name */
					sprintf( __( "Hi %s,\n\nYour account and your data were deleted as you asked.", 'yalla-lms' ), $name )
				);
			}
			return array(
				'ok'       => true,
				'deleted'  => true,
				'message'  => __( 'Your account was deleted.', 'yalla-lms' ),
				'redirect' => home_url( '/' ),
			);
		}
		$at = time() + $days * DAY_IN_SECONDS;
		update_user_meta( $user->ID, self::DELETE_AT, $at );
		$when = wp_date( get_option( 'date_format' ), $at );
		if ( is_email( $user->user_email ) ) {
			Mailer::send(
				$user->user_email,
				/* translators: %s: site name */
				sprintf( __( 'Your %s account will be deleted', 'yalla-lms' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ),
				/* translators: 1: name 2: date 3: sign-in link */
				sprintf( __( "Hi %1\$s,\n\nYour account will be deleted on %2\$s. Until then you can change your mind: sign in and choose “Keep my account”.\n\n%3\$s", 'yalla-lms' ), $user->first_name ? $user->first_name : $user->display_name, $when, \YallaLMS\Courses\Dashboard::url( 'settings' ) )
			);
		}
		if ( $signout ) {
			wp_logout();
		}
		return array(
			'ok'       => true,
			'at'       => $at,
			/* translators: %s: date */
			'message'  => sprintf( __( 'Your account will be deleted on %s. Sign in before then to cancel.', 'yalla-lms' ), $when ),
			'redirect' => home_url( '/' ),
		);
	}

	/* ----------------------------------------------------- public delete page */

	/** Creates the public "Delete account" page once (Settings › Public Delete-account Page). */
	public function ensure_page() {
		if ( ! $this->settings->enabled( 'account.public_delete_account_page' ) ) {
			return;
		}
		$id = (int) get_option( self::PAGE_OPTION, 0 );
		if ( $id && get_post( $id ) && 'trash' !== get_post_status( $id ) ) {
			return;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => __( 'Delete your account', 'yalla-lms' ),
				'post_name'    => 'delete-account',
				'post_content' => '[yalla_delete_account]',
			)
		);
		if ( $id && ! is_wp_error( $id ) ) {
			update_option( self::PAGE_OPTION, $id );
		}
	}

	/** Public page URL, or '' when the page is off. */
	public static function public_url() {
		$id = (int) get_option( self::PAGE_OPTION, 0 );
		return $id && 'publish' === get_post_status( $id ) && yalla_lms()->settings()->enabled( 'account.public_delete_account_page' ) ? (string) get_permalink( $id ) : '';
	}

	public function public_page() {
		if ( ! $this->settings->enabled( 'account.public_delete_account_page' ) ) {
			return '<p>' . esc_html__( 'To delete your account, contact the academy.', 'yalla-lms' ) . '</p>';
		}
		wp_enqueue_script( 'yalla-delete-account', UI::asset( 'js/delete-account.js' ), array(), YALLA_LMS_VERSION, true );
		wp_localize_script(
			'yalla-delete-account',
			'yallaDelete',
			array(
				'rest'  => esc_url_raw( rest_url( self::NS . '/account/' ) ),
				'nonce' => wp_create_nonce( 'wp_rest' ),
				'i18n'  => array(
					'working' => __( 'Please wait…', 'yalla-lms' ),
					'network' => __( 'Couldn’t reach the site. Check your connection and try again.', 'yalla-lms' ),
				),
			)
		);
		$days = max( 0, (int) $this->settings->get( 'account.waiting_period_before_deletion', 14 ) );
		ob_start();
		UI::template(
			'account/delete-public',
			array(
				'days'     => $days,
				'signedin' => is_user_logged_in(),
				'country'  => (string) $this->settings->get( 'login.default_country_code', '+20 Egypt' ),
				'phone'    => yalla_lms()->waabek() && yalla_lms()->waabek()->is_configured() && $this->settings->has( 'account.confirm_deletion_with', 'WhatsApp code' ),
				'email'    => $this->settings->has( 'account.confirm_deletion_with', 'Email code' ) || ! $this->settings->has( 'account.confirm_deletion_with', 'WhatsApp code' ),
			)
		);
		return ob_get_clean();
	}

	public function public_code( WP_REST_Request $r ) {
		if ( ! $this->settings->enabled( 'account.public_delete_account_page' ) ) {
			return self::fail( 'off', __( 'To delete your account, contact the academy.', 'yalla-lms' ), 403 );
		}
		$ch = 'phone' === $r['channel'] ? 'phone' : 'email';
		return $this->auth->request_code( $ch, (string) $r['target'], 'delete' );
	}

	public function public_delete( WP_REST_Request $r ) {
		if ( ! $this->settings->enabled( 'account.public_delete_account_page' ) ) {
			return self::fail( 'off', __( 'To delete your account, contact the academy.', 'yalla-lms' ), 403 );
		}
		$v = $this->auth->verify_code( (string) $r['challenge'], (string) $r['code'] );
		if ( is_wp_error( $v ) ) {
			return $v;
		}
		if ( 'delete' !== $v['purpose'] ) {
			return self::fail( 'expired', __( 'This code has expired. Ask for a new one.', 'yalla-lms' ) );
		}
		$user = 'phone' === $v['channel'] ? Phone::user_by_phone( $v['target'] ) : get_user_by( 'email', $v['target'] );
		if ( ! $user ) {
			return self::fail( 'no_account', __( 'There is no account with this number or email.', 'yalla-lms' ), 404 );
		}
		if ( self::is_staff( $user ) ) {
			return self::fail( 'staff', __( 'Instructor and admin accounts are deleted by an administrator. Contact the academy.', 'yalla-lms' ), 403 );
		}
		$out = $this->schedule_deletion( $user, false );
		unset( $out['redirect'] );
		return $out;
	}

	/* ------------------------------------------------------------- download */

	/** Everything the site keeps about a student, for "Download my data". */
	public static function export( $user_id ) {
		global $wpdb;
		$u   = get_userdata( (int) $user_id );
		$q   = function ( $table, $cols ) use ( $wpdb, $user_id ) {
			return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT ' . $cols . ' FROM ' . Installer::table( $table ) . ' WHERE user_id = %d ORDER BY id', $user_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		};
		$out = array(
			'exported_at'  => gmdate( 'c' ),
			'site'         => home_url( '/' ),
			'profile'      => array(
				'username'       => $u->user_login,
				'first_name'     => $u->first_name,
				'last_name'      => $u->last_name,
				'display_name'   => $u->display_name,
				'email'          => $u->user_email,
				'phone'          => (string) get_user_meta( $u->ID, Phone::META, true ),
				'country'        => (string) get_user_meta( $u->ID, 'yalla_country', true ),
				'city'           => (string) get_user_meta( $u->ID, 'yalla_city', true ),
				'birth_date'     => (string) get_user_meta( $u->ID, 'yalla_birth_date', true ),
				'job_title'      => (string) get_user_meta( $u->ID, 'yalla_job_title', true ),
				'about'          => $u->description,
				'registered_at'  => $u->user_registered,
				'consents'       => array_values( (array) get_user_meta( $u->ID, 'yalla_consents', true ) ),
				'two_step_login' => (bool) get_user_meta( $u->ID, 'yalla_two_step', true ),
				'news_offers'    => self::marketing_allowed( $u->ID ),
				'connected'      => array_values(
					array_filter(
						Social_Login::PROVIDERS,
						function ( $p ) use ( $u ) {
							return '' !== (string) get_user_meta( $u->ID, Social_Login::META . $p, true );
						}
					)
				),
			),
			'courses'      => array(),
			'progress'     => $q( 'progress', 'course_id, item_type, item_id, status, completed_at, updated_at' ),
			'exams'        => $q( 'attempts', 'exam_id, course_id, attempt, status, score, max_score, percent, passed, started_at, finished_at' ),
			'assignments'  => $q( 'submissions', 'assignment_id, course_id, attempt, status, points, passed, submitted_at, graded_at' ),
			'certificates' => $q( 'certificates', 'code, course_id, name, issued_at' ),
			'devices'      => $q( 'devices', 'label, city, country, created_at, last_seen' ),
			'orders'       => array(),
		);
		foreach ( $q( 'enrolments', '*' ) as $e ) {
			$out['courses'][] = array(
				'course'       => get_the_title( (int) $e['course_id'] ),
				'course_id'    => (int) $e['course_id'],
				'status'       => $e['status'],
				'progress'     => (int) $e['progress'],
				'enrolled_at'  => $e['enrolled_at'],
				'expires_at'   => $e['expires_at'],
				'completed_at' => $e['completed_at'],
			);
		}
		foreach ( $out['certificates'] as &$c ) {
			$c['course'] = get_the_title( (int) $c['course_id'] );
		}
		unset( $c );
		if ( function_exists( 'wc_get_orders' ) ) {
			foreach ( wc_get_orders(
				array(
					'customer_id' => $u->ID,
					'limit'       => -1,
				)
			) as $o ) {
				$out['orders'][] = array(
					'number'   => $o->get_order_number(),
					'date'     => $o->get_date_created() ? $o->get_date_created()->date( 'c' ) : '',
					'status'   => $o->get_status(),
					'total'    => $o->get_total(),
					'currency' => $o->get_currency(),
					'items'    => array_values(
						array_map(
							function ( $i ) {
								return $i->get_name();
							},
							$o->get_items()
						)
					),
				);
			}
		}
		/**
		 * Filters the "Download my data" file.
		 *
		 * @param array $out     Data.
		 * @param int   $user_id Student.
		 */
		return apply_filters( 'yalla_lms_my_data', $out, $user_id );
	}

	/** admin-post.php?action=yalla_my_data: sends the JSON file. */
	public function download() {
		check_admin_referer( 'yalla_my_data' );
		if ( ! $this->settings->enabled( 'account.download_my_data' ) || ! self::section( 'privacy_and_data' ) ) {
			wp_die( esc_html__( 'This isn’t available on this site.', 'yalla-lms' ), '', array( 'response' => 403 ) );
		}
		$uid  = get_current_user_id();
		$name = 'my-data-' . sanitize_file_name( wp_parse_url( home_url(), PHP_URL_HOST ) ) . '-' . gmdate( 'Y-m-d' ) . '.json';
		$this->auth->log( 'data_downloaded', 'account', '', $uid, true );
		nocache_headers();
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="' . $name . '"' );
		echo wp_json_encode( self::export( $uid ), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
		exit;
	}

	public static function download_url() {
		return wp_nonce_url( admin_url( 'admin-post.php?action=yalla_my_data' ), 'yalla_my_data' );
	}

	/* --------------------------------------------------------- daily + erase */

	public function daily() {
		global $wpdb;
		$due = get_users(
			array(
				'meta_key'     => self::DELETE_AT, // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value'   => time(), // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_compare' => '<=',
				'meta_type'    => 'NUMERIC',
				'fields'       => 'ID',
				'number'       => 200,
			)
		);
		foreach ( $due as $uid ) {
			if ( self::deletion_due( $uid ) && ! self::is_staff( (int) $uid ) ) {
				$this->erase( (int) $uid );
			}
		}
		$days = max( 1, (int) $this->settings->get( 'account.keep_activity_history', 90 ) );
		$cut  = gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS );
		$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . Installer::table( 'auth_log' ) . ' WHERE created_at < %s', $cut ) ); // phpcs:ignore WordPress.DB
		$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . Installer::table( 'codes' ) . ' WHERE expires_at < %s', gmdate( 'Y-m-d H:i:s', time() - DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Deletes a student and their learning data. Orders and certificates are
	 * kept without personal details, or deleted (Settings › Orders and
	 * Certificates After Deletion).
	 *
	 * @param int $user_id Student.
	 */
	public function erase( $user_id ) {
		global $wpdb;
		$user_id = (int) $user_id;
		$keep    = 'Delete' !== $this->settings->get( 'account.orders_and_certificates_after_deletion' );
		if ( function_exists( 'wc_get_orders' ) ) {
			foreach ( wc_get_orders(
				array(
					'customer_id' => $user_id,
					'limit'       => -1,
				)
			) as $order ) {
				if ( ! $keep ) {
					$order->delete( true );
				} elseif ( class_exists( '\WC_Privacy_Erasers' ) ) {
					\WC_Privacy_Erasers::remove_order_personal_data( $order );
				}
			}
		}
		$certs = Installer::table( 'certificates' );
		if ( $keep ) {
			// The certificate stays verifiable by its code, without the name.
			$wpdb->update( $certs, array( 'name' => '' ), array( 'user_id' => $user_id ) ); // phpcs:ignore WordPress.DB
		} else {
			$wpdb->delete( $certs, array( 'user_id' => $user_id ) ); // phpcs:ignore WordPress.DB
		}
		foreach ( array( 'enrolments', 'progress', 'submissions', 'attempts', 'devices' ) as $t ) {
			$wpdb->delete( Installer::table( $t ), array( 'user_id' => $user_id ) ); // phpcs:ignore WordPress.DB
		}
		$wpdb->update( Installer::table( 'qa' ), array( 'user_id' => 0 ), array( 'user_id' => $user_id ) ); // phpcs:ignore WordPress.DB
		$wpdb->update( Installer::table( 'auth_log' ), array( 'user_id' => 0 ), array( 'user_id' => $user_id ) ); // phpcs:ignore WordPress.DB
		if ( ! function_exists( 'wp_delete_user' ) ) {
			require_once ABSPATH . 'wp-admin/includes/user.php';
		}
		/**
		 * Fires before a student's account is deleted at their request.
		 *
		 * @param int $user_id Student.
		 */
		do_action( 'yalla_lms_account_erased', $user_id );
		wp_delete_user( $user_id );
	}

	/* ---------------------------------------------------- Users › Consent */

	public function users_column( $cols ) {
		$cols['yalla_consent'] = __( 'Consent', 'yalla-lms' );
		return $cols;
	}

	public function users_cell( $out, $col, $user_id ) {
		if ( 'yalla_consent' !== $col ) {
			return $out;
		}
		$lines = Consents::summary( $user_id );
		if ( yalla_lms()->settings()->enabled( 'account.marketing_messages_opt_out' ) && ! self::marketing_allowed( $user_id ) ) {
			$lines[] = __( 'News and offers turned off', 'yalla-lms' );
		}
		return $lines ? implode( '<br>', array_map( 'esc_html', $lines ) ) : '—';
	}
}
