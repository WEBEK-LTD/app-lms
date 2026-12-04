<?php
/**
 * Sign-in and sign-up forms ([yalla_exams_login], [yalla_exams_register])
 * and the certificate check ([yalla_exams_verify]).
 *
 * With Yalla LMS active its own sign-in card is shown (one account system).
 * On its own, this plugin draws plain forms styled by Settings › Extra
 * shortcodes › Sign-in forms.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\Installer;
use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Models\Attempt;

defined( 'ABSPATH' ) || exit;

final class Account {

	const LOGIN    = 'yalla_exams_login';
	const REGISTER = 'yalla_exams_register';

	/** Sign-up fields: Settings name => form name. */
	const FIELDS = array(
		'First name' => 'first_name',
		'Last name'  => 'last_name',
		'User name'  => 'user_login',
		'Email'      => 'email',
		'Password'   => 'password',
	);

	public function register() {
		add_action( 'admin_post_nopriv_' . self::LOGIN, array( __CLASS__, 'login' ) );
		add_action( 'admin_post_' . self::LOGIN, array( __CLASS__, 'already' ) );
		add_action( 'admin_post_nopriv_' . self::REGISTER, array( __CLASS__, 'signup' ) );
		add_action( 'admin_post_' . self::REGISTER, array( __CLASS__, 'already' ) );
	}

	/** Yalla LMS's sign-in card is used. */
	private static function lms_card() {
		return Lms::active() && shortcode_exists( 'yalla_login' );
	}

	/**
	 * A form.
	 *
	 * @param string $kind login | register.
	 * @param array  $a    Attributes (title, redirect).
	 * @return string HTML.
	 */
	public static function form( $kind, array $a ) {
		if ( self::lms_card() ) {
			return do_shortcode( 'register' === $kind ? '[yalla_login tab="register"]' : '[yalla_login]' );
		}
		$style = array();
		foreach ( array(
			'forms_background' => '--yxf-form-bg',
			'forms_main_color' => '--yxf-form-brand',
			'forms_text_color' => '--yxf-form-ink',
		) as $k => $var ) {
			$c = sanitize_hex_color( (string) Settings::get( $k, '' ) );
			if ( $c ) {
				$style[] = $var . ':' . $c;
			}
		}
		$w = (int) Settings::get( 'forms_width', 0 );
		if ( $w > 0 ) {
			$style[] = '--yxf-form-w:' . min( 1200, $w ) . 'px';
		}
		$required = array();
		foreach ( (array) Settings::get( 'forms_required', array( 'Email', 'Password' ) ) as $f ) {
			if ( isset( self::FIELDS[ $f ] ) ) {
				$required[] = self::FIELDS[ $f ];
			}
		}
		$required = array_values( array_unique( array_merge( $required, array( 'email' ) ) ) ); // An account always needs an email.
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a message code only.
		$err = isset( $_GET['yx_acc'] ) ? sanitize_key( wp_unslash( $_GET['yx_acc'] ) ) : '';
		// phpcs:enable
		return UI::render(
			'front/account',
			array(
				'a'        => $a,
				'kind'     => 'register' === $kind ? 'register' : 'login',
				'style'    => implode( ';', $style ),
				'required' => $required,
				'error'    => $err,
				'action'   => admin_url( 'admin-post.php' ),
				'open'     => (bool) get_option( 'users_can_register' ),
				'here'     => is_singular() ? (string) get_permalink() : home_url( '/' ),
			)
		);
	}

	/** Messages of the forms. */
	public static function messages() {
		return array(
			'nonce'   => __( 'The page was open too long. Try again.', 'yalla-exams' ),
			'login'   => __( 'That email or user name and password don’t match.', 'yalla-exams' ),
			'closed'  => __( 'Sign-up is closed on this site.', 'yalla-exams' ),
			'missing' => __( 'Fill in the required fields.', 'yalla-exams' ),
			'email'   => __( 'Enter a valid email address.', 'yalla-exams' ),
			'taken'   => __( 'An account with this email or user name already exists. Sign in instead.', 'yalla-exams' ),
			'weak'    => __( 'Use a password of at least 8 characters.', 'yalla-exams' ),
			'error'   => __( 'That didn’t work. Try again.', 'yalla-exams' ),
		);
	}

	/** Back to the form with a message. */
	private static function back( $code ) {
		$ref = wp_get_referer();
		wp_safe_redirect( add_query_arg( 'yx_acc', $code, remove_query_arg( 'yx_acc', $ref ? $ref : home_url( '/' ) ) ) );
		exit;
	}

	/** Where to go after the form. */
	private static function next( $setting ) {
		$to = (string) Settings::get( $setting, '' );
		if ( '' === $to && isset( $_POST['redirect_to'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked by the caller.
			$to = esc_url_raw( wp_unslash( $_POST['redirect_to'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		}
		return wp_validate_redirect( $to, home_url( '/' ) );
	}

	/** Signed in already. */
	public static function already() {
		wp_safe_redirect( self::next( 'forms_login_redirect' ) );
		exit;
	}

	public static function login() {
		if ( ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::LOGIN ) ) {
			self::back( 'nonce' );
		}
		$user = wp_signon(
			array(
				'user_login'    => isset( $_POST['log'] ) ? sanitize_text_field( wp_unslash( $_POST['log'] ) ) : '',
				'user_password' => isset( $_POST['pwd'] ) ? (string) wp_unslash( $_POST['pwd'] ) : '', // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- passwords are not altered.
				'remember'      => ! empty( $_POST['remember'] ),
			),
			is_ssl()
		);
		if ( is_wp_error( $user ) ) {
			self::back( 'login' );
		}
		wp_safe_redirect( self::next( 'forms_login_redirect' ) );
		exit;
	}

	public static function signup() {
		if ( ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::REGISTER ) ) {
			self::back( 'nonce' );
		}
		if ( ! get_option( 'users_can_register' ) ) {
			self::back( 'closed' );
		}
		$v = array(
			'first_name' => isset( $_POST['first_name'] ) ? sanitize_text_field( wp_unslash( $_POST['first_name'] ) ) : '',
			'last_name'  => isset( $_POST['last_name'] ) ? sanitize_text_field( wp_unslash( $_POST['last_name'] ) ) : '',
			'user_login' => isset( $_POST['user_login'] ) ? sanitize_user( wp_unslash( $_POST['user_login'] ), true ) : '',
			'email'      => isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '',
			'password'   => isset( $_POST['password'] ) ? (string) wp_unslash( $_POST['password'] ) : '', // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- passwords are not altered.
		);
		foreach ( (array) Settings::get( 'forms_required', array( 'Email', 'Password' ) ) as $f ) {
			if ( isset( self::FIELDS[ $f ] ) && '' === trim( $v[ self::FIELDS[ $f ] ] ) ) {
				self::back( 'missing' );
			}
		}
		if ( ! is_email( $v['email'] ) ) {
			self::back( 'email' );
		}
		if ( '' !== $v['password'] && strlen( $v['password'] ) < 8 ) {
			self::back( 'weak' );
		}
		if ( '' === $v['user_login'] ) {
			$v['user_login'] = sanitize_user( strstr( $v['email'], '@', true ), true );
			$base            = '' !== $v['user_login'] ? $v['user_login'] : 'student';
			$i               = 1;
			while ( username_exists( $v['user_login'] ) || '' === $v['user_login'] ) {
				$v['user_login'] = $base . ( ++$i );
			}
		}
		if ( email_exists( $v['email'] ) || username_exists( $v['user_login'] ) ) {
			self::back( 'taken' );
		}
		$pass = '' !== $v['password'] ? $v['password'] : wp_generate_password( 16 );
		$id   = wp_insert_user(
			array(
				'user_login'   => $v['user_login'],
				'user_email'   => $v['email'],
				'user_pass'    => $pass,
				'first_name'   => $v['first_name'],
				'last_name'    => $v['last_name'],
				'display_name' => trim( $v['first_name'] . ' ' . $v['last_name'] ) ? trim( $v['first_name'] . ' ' . $v['last_name'] ) : $v['user_login'],
				'role'         => get_option( 'default_role', 'subscriber' ),
			)
		);
		if ( is_wp_error( $id ) ) {
			self::back( 'error' );
		}
		if ( '' === $v['password'] ) {
			wp_new_user_notification( $id, null, 'user' ); // They set a password from the email.
		} else {
			wp_new_user_notification( $id, null, 'admin' );
			wp_set_current_user( $id );
			wp_set_auth_cookie( $id, false, is_ssl() );
		}
		wp_safe_redirect( self::next( 'forms_signup_redirect' ) );
		exit;
	}

	/* --------------------------------------------------- certificate check */

	/**
	 * Finds a certificate or a result code.
	 *
	 * @param string $code Code.
	 * @return array|null kind (certificate|result), name, title, date, percent, url, passed.
	 */
	public static function lookup( $code ) {
		global $wpdb;
		$code = trim( preg_replace( '/[^A-Za-z0-9-]/', '', (string) $code ) );
		if ( '' === $code || strlen( $code ) > 40 ) {
			return null;
		}
		$row = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . Installer::table( 'certificates' ) . ' WHERE code = %s', $code ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( $row ) {
			$for = (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] );
			return array(
				'kind'    => 'certificate',
				'name'    => (string) $row['name'],
				'title'   => get_the_title( $for ),
				'date'    => View::date( $row['issued_at'] ),
				'percent' => null !== $row['percent'] ? Charts::num( $row['percent'] ) . '%' : '',
				'url'     => Lms::certificate_url( (string) $row['code'] ),
				'passed'  => true,
			);
		}
		$a = Attempt::by_code( $code );
		if ( $a && in_array( $a['status'], array( 'graded', 'submitted' ), true ) ) {
			$p = Data::person( $a );
			return array(
				'kind'    => 'result',
				'name'    => ! empty( $a['anonymous'] ) ? __( 'Anonymous', 'yalla-exams' ) : $p['name'],
				'title'   => get_the_title( (int) $a['exam_id'] ),
				'date'    => View::date( $a['finished_at'] ? $a['finished_at'] : $a['started_at'] ),
				'percent' => 'graded' === $a['status'] ? Charts::num( $a['percent'] ) . '%' : '',
				'url'     => '',
				'passed'  => 'graded' === $a['status'] && (int) $a['passed'],
			);
		}
		return null;
	}

	/** The certificate check. */
	public static function verify( array $a ) {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a public read-only lookup.
		$code = isset( $_GET['code'] ) ? sanitize_text_field( wp_unslash( $_GET['code'] ) ) : '';
		// phpcs:enable
		$here = is_singular() ? (string) get_permalink() : '';
		return UI::render(
			'front/verify',
			array(
				'a'     => $a,
				'code'  => $code,
				'found' => '' !== $code ? self::lookup( $code ) : null,
				'here'  => $here,
			)
		);
	}
}
