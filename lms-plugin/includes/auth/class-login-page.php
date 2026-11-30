<?php
/**
 * The Yalla LMS sign-in page. On by default: it replaces the WordPress and theme
 * sign-in everywhere unless turned off in Settings › Login & Registration.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Login_Page {

	const OPTION_PAGE = 'yalla_lms_login_page_id';

	/** @var Settings */
	private $settings;

	/** @var Auth_Service */
	private $auth;

	public function __construct( Settings $settings, Auth_Service $auth ) {
		$this->settings = $settings;
		$this->auth     = $auth;
	}

	public function register() {
		add_shortcode( 'yalla_login', array( $this, 'shortcode' ) );
		if ( ! $this->settings->enabled( 'login.use_the_yalla_lms_login_and_registration_page' ) ) {
			return;
		}
		add_action( 'init', array( $this, 'ensure_page' ) );
		add_filter( 'template_include', array( $this, 'template' ), 99 );
		add_action( 'login_init', array( $this, 'redirect_wp_login' ) );
		add_filter( 'login_url', array( $this, 'login_url' ), 10, 3 );
		add_filter( 'register_url', array( $this, 'register_url' ) );
		add_filter( 'lostpassword_url', array( $this, 'lostpassword_url' ), 10, 2 );
		add_action( 'template_redirect', array( $this, 'force_sign_in' ), 5 );
	}

	public static function page_id() {
		return (int) get_option( self::OPTION_PAGE, 0 );
	}

	public static function url( array $args = array() ) {
		$id  = self::page_id();
		$url = $id ? get_permalink( $id ) : home_url( '/sign-in/' );
		return $args ? add_query_arg( $args, $url ) : $url;
	}

	public function ensure_page() {
		$id = self::page_id();
		if ( $id && 'publish' === get_post_status( $id ) ) {
			return;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => __( 'Sign in', 'yalla-lms' ),
				'post_name'    => 'sign-in',
				'post_content' => '[yalla_login]',
			)
		);
		if ( $id && ! is_wp_error( $id ) ) {
			update_option( self::OPTION_PAGE, $id );
		}
	}

	public function login_url( $url, $redirect, $force ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the login_url filter's arguments.
		if ( did_action( 'login_init' ) && ! empty( $_REQUEST['wp'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return $url;
		}
		return self::url( $redirect ? array( 'redirect_to' => rawurlencode( $redirect ) ) : array() );
	}

	public function register_url() {
		return self::url( array( 'tab' => 'register' ) );
	}

	public function lostpassword_url( $url, $redirect ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the lostpassword_url filter's arguments.
		return self::url( array( 'tab' => 'reset' ) );
	}

	/** GET wp-login.php → our page. Posts, logout, admin “?wp=1” and interim logins keep working. */
	public function redirect_wp_login() {
		// phpcs:disable WordPress.Security.NonceVerification
		$action = isset( $_REQUEST['action'] ) ? sanitize_key( $_REQUEST['action'] ) : 'login';
		if ( 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : 'GET' ) || ! empty( $_REQUEST['wp'] ) || ! empty( $_REQUEST['interim-login'] ) ) {
			return;
		}
		if ( ! in_array( $action, array( 'login', 'register', 'lostpassword', 'retrievepassword' ), true ) ) {
			return;
		}
		$args = array();
		if ( ! empty( $_GET['redirect_to'] ) ) {
			$args['redirect_to'] = rawurlencode( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ) );
		}
		if ( 'register' === $action ) {
			$args['tab'] = 'register';
		} elseif ( 'login' !== $action ) {
			$args['tab'] = 'reset';
		}
		// phpcs:enable
		wp_safe_redirect( self::url( $args ) );
		exit;
	}

	/** Settings › Who Must Sign In = Whole site. ("Course content only" is applied by the course pages.) */
	public function force_sign_in() {
		if ( 'Whole site' !== $this->settings->get( 'login.who_must_sign_in' ) || is_user_logged_in() ) {
			return;
		}
		if ( is_page( self::page_id() ) || is_feed() || is_robots() ) {
			return;
		}
		$legal = array_filter( array( (int) get_option( 'wp_page_for_privacy_policy' ) ) );
		if ( $legal && is_page( $legal ) ) {
			return;
		}
		wp_safe_redirect( self::url( array( 'redirect_to' => rawurlencode( home_url( add_query_arg( array() ) ) ) ) ) );
		exit;
	}

	/** The sign-in page uses its own full-screen layout, whatever the theme. */
	public function template( $template ) {
		if ( self::page_id() && is_page( self::page_id() ) ) {
			if ( is_user_logged_in() && empty( $_GET['tab'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
				wp_safe_redirect( $this->auth->redirect_for( wp_get_current_user() ) );
				exit;
			}
			return YALLA_LMS_DIR . 'templates/auth/page.php';
		}
		return $template;
	}

	public function shortcode() {
		ob_start();
		$this->render_card();
		return ob_get_clean();
	}

	public function assets() {
		wp_enqueue_style( 'yalla-fonts', 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap', array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters
		wp_enqueue_style( 'yalla-auth', UI::asset( 'css/auth.css' ), array(), YALLA_LMS_VERSION );
		wp_enqueue_script( 'yalla-auth', UI::asset( 'js/auth.js' ), array(), YALLA_LMS_VERSION, true );
		$redirect = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ), '' ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		wp_localize_script(
			'yalla-auth',
			'yallaAuth',
			array_merge(
				$this->auth->public_config(),
				array(
					'rest'     => esc_url_raw( rest_url( Auth_Rest::NS . '/auth/' ) ),
					'nonce'    => wp_create_nonce( 'wp_rest' ),
					'redirect' => $redirect,
					'terms'    => get_privacy_policy_url(),
					'i18n'     => array(
						'sendWa'    => __( 'Send code on WhatsApp', 'yalla-lms' ),
						'emailCode' => __( 'Email code', 'yalla-lms' ),
						'hintWa'    => __( 'We’ll send a 6-digit code to this number on WhatsApp.', 'yalla-lms' ),
						'hintEmail' => __( 'We’ll email you a 6-digit code.', 'yalla-lms' ),
						'resetHint' => __( 'Enter your email or number and we’ll send a code to reset your password.', 'yalla-lms' ),
						'sendEmail' => __( 'Send code by email', 'yalla-lms' ),
						'signIn'    => __( 'Sign in', 'yalla-lms' ),
						'resendIn'  => __( 'Resend code in', 'yalla-lms' ),
						'resend'    => __( 'Resend code', 'yalla-lms' ),
						'sentWa'    => __( 'We sent a 6-digit code on WhatsApp to', 'yalla-lms' ),
						'sentEmail' => __( 'We emailed a code to', 'yalla-lms' ),
						'emailMe'   => __( 'Email me the code instead', 'yalla-lms' ),
						'network'   => __( 'Couldn’t reach the site. Check your connection and try again.', 'yalla-lms' ),
						'agree'     => __( 'Please accept the terms to continue.', 'yalla-lms' ),
						'working'   => __( 'Please wait…', 'yalla-lms' ),
						'saved'     => __( 'Password updated. Signing you in…', 'yalla-lms' ),
					),
				)
			)
		);
	}

	public function render_card() {
		$this->assets();
		UI::template(
			'auth/card',
			array(
				'config'   => $this->auth->public_config(),
				'settings' => $this->settings,
			)
		);
	}
}
