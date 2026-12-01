<?php
/**
 * REST routes for the sign-in page and the Yallapp app.
 *
 *   GET  /yalla-lms/v1/auth/config
 *   POST /yalla-lms/v1/auth/code       { channel, target, purpose?, fallback? }
 *   POST /yalla-lms/v1/auth/verify     { challenge, code, remember?, token? }
 *   POST /yalla-lms/v1/auth/confirm    {}  (signed in: code to the user's own phone or email)
 *   POST /yalla-lms/v1/auth/password   { channel, identifier, password, remember? }
 *   POST /yalla-lms/v1/auth/register   { token?, first_name, last_name, email, phone, password, country, city, birth_date, job_title, agree, remember? }
 *   POST /yalla-lms/v1/auth/reset      { challenge, code, password } or { login, key, password } (emailed link)
 *   POST /yalla-lms/v1/auth/reset-link { channel, identifier }   (resets by link)
 *
 * Sign-in, code requests, sign-up and resets also carry { captcha, human } when
 * Settings › Security has reCAPTCHA or Turnstile on.
 *   POST /yalla-lms/v1/admin/test-otp  { phone }   (administrators)
 *
 * Browser calls carry the wp_rest nonce; limits live in Auth_Service.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Auth_Rest {

	const NS = 'yalla-lms/v1';

	/** @var Auth_Service */
	private $auth;

	public function __construct( Auth_Service $auth ) {
		$this->auth = $auth;
	}

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function routes() {
		$public = array( $this, 'public_permission' );
		register_rest_route(
			self::NS,
			'/auth/config',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'config' ),
			)
		);
		register_rest_route(
			self::NS,
			'/auth/code',
			array(
				'methods'             => 'POST',
				'permission_callback' => $public,
				'callback'            => array( $this, 'code' ),
			)
		);
		register_rest_route(
			self::NS,
			'/auth/verify',
			array(
				'methods'             => 'POST',
				'permission_callback' => $public,
				'callback'            => array( $this, 'verify' ),
			)
		);
		register_rest_route(
			self::NS,
			'/auth/confirm',
			array(
				'methods'             => 'POST',
				'permission_callback' => function ( WP_REST_Request $request ) {
					return is_user_logged_in() ? $this->public_permission( $request ) : false;
				},
				'callback'            => array( $this, 'confirm' ),
			)
		);
		register_rest_route(
			self::NS,
			'/auth/password',
			array(
				'methods'             => 'POST',
				'permission_callback' => $public,
				'callback'            => array( $this, 'password' ),
			)
		);
		register_rest_route(
			self::NS,
			'/auth/register',
			array(
				'methods'             => 'POST',
				'permission_callback' => $public,
				'callback'            => array( $this, 'register_user' ),
			)
		);
		register_rest_route(
			self::NS,
			'/auth/reset',
			array(
				'methods'             => 'POST',
				'permission_callback' => $public,
				'callback'            => array( $this, 'reset' ),
			)
		);
		register_rest_route(
			self::NS,
			'/auth/reset-link',
			array(
				'methods'             => 'POST',
				'permission_callback' => $public,
				'callback'            => array( $this, 'reset_link' ),
			)
		);
		register_rest_route(
			self::NS,
			'/admin/test-otp',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return current_user_can( 'manage_options' );
				},
				'callback'            => array( $this, 'test_otp' ),
			)
		);
	}

	/**
	 * Browser requests must carry a valid wp_rest nonce (cookie sessions). Requests without
	 * cookies (the mobile app) are allowed; Auth_Service rate-limits every caller.
	 */
	public function public_permission( WP_REST_Request $request ) {
		if ( empty( $_COOKIE ) ) {
			return true;
		}
		$nonce = $request->get_header( 'x_wp_nonce' );
		return $nonce && wp_verify_nonce( $nonce, 'wp_rest' ) ? true : new WP_Error( 'bad_nonce', __( 'This page has expired. Refresh it and try again.', 'yalla-lms' ), array( 'status' => 403 ) );
	}

	public function config() {
		return rest_ensure_response( $this->auth->public_config() );
	}

	/**
	 * Settings › Security: reCAPTCHA or Turnstile, when one is on.
	 *
	 * @param WP_REST_Request $r      Request with captcha (token) and human (pass from an earlier answer).
	 * @param string          $action What is being done.
	 * @return true|WP_Error
	 */
	private function human( WP_REST_Request $r, $action ) {
		return Captcha::instance()->check( (string) $r['captcha'], (string) $r['human'], $action );
	}

	public function code( WP_REST_Request $r ) {
		$purpose = (string) ( $r['purpose'] ? $r['purpose'] : 'login' );
		if ( in_array( $purpose, array( 'login', 'register', 'reset' ), true ) ) {
			$ok = $this->human( $r, 'register' === $purpose ? 'register' : ( 'reset' === $purpose ? 'reset' : 'login' ) );
			if ( is_wp_error( $ok ) ) {
				return $this->respond( $ok );
			}
		}
		return $this->respond( $this->auth->request_code( (string) $r['channel'], (string) $r['target'], (string) ( $r['purpose'] ? $r['purpose'] : 'login' ), ! empty( $r['fallback'] ) ) );
	}

	public function verify( WP_REST_Request $r ) {
		return $this->respond( $this->auth->sign_in_with_code( (string) $r['challenge'], (string) $r['code'], ! empty( $r['remember'] ), (string) $r['token'] ) );
	}

	public function confirm() {
		return $this->respond( $this->auth->request_confirm_code() );
	}

	public function password( WP_REST_Request $r ) {
		$ok = $this->human( $r, 'login' );
		if ( is_wp_error( $ok ) ) {
			return $this->respond( $ok );
		}
		return $this->respond( $this->auth->sign_in_with_password( 'phone' === $r['channel'] ? 'phone' : 'email', (string) $r['identifier'], (string) $r['password'], ! empty( $r['remember'] ) ) );
	}

	public function register_user( WP_REST_Request $r ) {
		$fields = array();
		foreach ( array( 'first_name', 'last_name', 'email', 'phone', 'password', 'country', 'city', 'birth_date', 'job_title' ) as $k ) {
			$fields[ $k ] = (string) $r[ $k ];
		}
		$fields['agree']    = ! empty( $r['agree'] );
		$fields['consents'] = Consents::from_request( array( 'consents' => is_array( $r['consents'] ) ? $r['consents'] : array() ) );
		// A sign-up that went through a code already passed the bot check when the code was asked for.
		if ( '' === (string) $r['token'] || false === get_transient( 'yalla_reg_' . (string) $r['token'] ) ) {
			$ok = $this->human( $r, 'register' );
			if ( is_wp_error( $ok ) ) {
				return $this->respond( $ok );
			}
		}
		$result = $this->auth->register( (string) $r['token'], $fields, null === $r['remember'] ? true : ! empty( $r['remember'] ) );
		// Settings › Advanced › Instructor Registration Page: the account and the application in one step.
		if ( ! is_wp_error( $result ) && 'instructor' === $r['as'] && 'signed_in' === ( $result['status'] ?? '' ) && class_exists( '\\YallaLMS\\Courses\\Instructors' ) ) {
			$applied = \YallaLMS\Courses\Instructors::apply( get_current_user_id(), sanitize_textarea_field( (string) $r['note'] ) );
			if ( ! is_wp_error( $applied ) ) {
				$result['redirect'] = add_query_arg( 'yl_applied', $applied, \YallaLMS\Courses\Dashboard::url() );
			}
		}
		return $this->respond( $result );
	}

	public function reset( WP_REST_Request $r ) {
		if ( '' !== (string) $r['key'] ) {
			return $this->respond( $this->auth->reset_with_key( (string) $r['login'], (string) $r['key'], (string) $r['password'] ) );
		}
		return $this->respond( $this->auth->reset_password( (string) $r['challenge'], (string) $r['code'], (string) $r['password'] ) );
	}

	/** POST /auth/reset-link { channel, identifier }: a reset link by email (when resets don't use codes). */
	public function reset_link( WP_REST_Request $r ) {
		$ok = $this->human( $r, 'reset' );
		if ( is_wp_error( $ok ) ) {
			return $this->respond( $ok );
		}
		return $this->respond( $this->auth->send_reset_link( 'phone' === $r['channel'] ? 'phone' : 'email', (string) $r['identifier'] ) );
	}

	public function test_otp( WP_REST_Request $r ) {
		$result = $this->auth->request_code( 'phone', (string) $r['phone'], 'admin' );
		if ( is_wp_error( $result ) ) {
			return rest_ensure_response(
				array(
					'ok'      => false,
					'message' => $result->get_error_message(),
				)
			);
		}
		return rest_ensure_response(
			array(
				'ok'      => true,
				/* translators: %s: masked number */
				'message' => sprintf( __( 'Test code sent to %s on WhatsApp.', 'yalla-lms' ), $result['sent_to'] ),
			)
		);
	}

	private function respond( $result ) {
		if ( is_wp_error( $result ) ) {
			$data = (array) $result->get_error_data();
			$out  = array(
				'code'    => $result->get_error_code(),
				'message' => $result->get_error_message(),
			);
			foreach ( array( 'email_fallback', 'retry_after', 'field', 'url' ) as $k ) {
				if ( isset( $data[ $k ] ) ) {
					$out[ $k ] = $data[ $k ];
				}
			}
			if ( '' !== Captcha::issued() ) {
				$out['human'] = Captcha::issued();
			}
			return new \WP_REST_Response( $out, isset( $data['status'] ) && $data['status'] >= 400 ? (int) $data['status'] : 400 );
		}
		if ( is_array( $result ) && '' !== Captcha::issued() ) {
			$result['human'] = Captcha::issued();
		}
		return rest_ensure_response( $result );
	}
}
