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
 *   POST /yalla-lms/v1/auth/reset      { challenge, code, password }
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

	public function code( WP_REST_Request $r ) {
		return $this->respond( $this->auth->request_code( (string) $r['channel'], (string) $r['target'], (string) ( $r['purpose'] ? $r['purpose'] : 'login' ), ! empty( $r['fallback'] ) ) );
	}

	public function verify( WP_REST_Request $r ) {
		return $this->respond( $this->auth->sign_in_with_code( (string) $r['challenge'], (string) $r['code'], ! empty( $r['remember'] ), (string) $r['token'] ) );
	}

	public function confirm() {
		return $this->respond( $this->auth->request_confirm_code() );
	}

	public function password( WP_REST_Request $r ) {
		return $this->respond( $this->auth->sign_in_with_password( 'phone' === $r['channel'] ? 'phone' : 'email', (string) $r['identifier'], (string) $r['password'], ! empty( $r['remember'] ) ) );
	}

	public function register_user( WP_REST_Request $r ) {
		$fields = array();
		foreach ( array( 'first_name', 'last_name', 'email', 'phone', 'password', 'country', 'city', 'birth_date', 'job_title' ) as $k ) {
			$fields[ $k ] = (string) $r[ $k ];
		}
		$fields['agree'] = ! empty( $r['agree'] );
		return $this->respond( $this->auth->register( (string) $r['token'], $fields, null === $r['remember'] ? true : ! empty( $r['remember'] ) ) );
	}

	public function reset( WP_REST_Request $r ) {
		return $this->respond( $this->auth->reset_password( (string) $r['challenge'], (string) $r['code'], (string) $r['password'] ) );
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
			foreach ( array( 'email_fallback', 'retry_after', 'field' ) as $k ) {
				if ( isset( $data[ $k ] ) ) {
					$out[ $k ] = $data[ $k ];
				}
			}
			return new \WP_REST_Response( $out, isset( $data['status'] ) && $data['status'] >= 400 ? (int) $data['status'] : 400 );
		}
		return rest_ensure_response( $result );
	}
}
