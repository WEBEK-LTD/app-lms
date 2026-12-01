<?php
/**
 * Settings › Login & Registration › Social login: Google, Facebook and Apple.
 *
 *   GET      /yalla-lms/v1/social/{provider}            start: state, PKCE (Google), nonce; redirect to the provider
 *   GET|POST /yalla-lms/v1/social/{provider}/callback   the provider sends the student back here
 *   POST     /yalla-lms/v1/social/complete              new account: consents ticked, create it
 *   POST     /yalla-lms/v1/account/social/unlink        signed in: disconnect a provider
 *
 * Google: OAuth 2.0 authorization code with state and PKCE (S256), then the
 * OpenID userinfo. Facebook: the Login dialog, then /me?fields=id,name,email on
 * the Graph API (with appsecret_proof). Apple: Sign in with Apple with
 * response_mode=form_post; the client secret is an ES256 JWT signed with the
 * .p8 key, and the id_token is checked (RS256) against Apple's JWKS.
 *
 * Accounts are found by the provider's user ID (user meta yalla_social_{provider}),
 * then by verified email; otherwise a new account is made when registration is
 * open. Two-step sign-in and "After Sign-in Go To" apply as for any sign-in.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;
use WP_REST_Request;
use WP_User;
use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Social_Login {

	const NS        = 'yalla-lms/v1';
	const PROVIDERS = array( 'google', 'facebook', 'apple' );
	const META      = 'yalla_social_';
	const COOKIE    = 'yalla_social';
	const GRAPH     = 'https://graph.facebook.com/v19.0';
	const APPLE     = 'https://appleid.apple.com';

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
		add_filter( 'yalla_lms_settings_status', array( $this, 'status' ), 10, 2 );
	}

	/* ------------------------------------------------------------ settings */

	public static function label( $provider ) {
		$names = array(
			'google'   => 'Google',
			'facebook' => 'Facebook',
			'apple'    => 'Apple',
		);
		return isset( $names[ $provider ] ) ? $names[ $provider ] : '';
	}

	/** On, with its keys saved. */
	public function configured( $provider ) {
		$s = $this->settings;
		$v = function ( $k ) use ( $s ) {
			return '' !== trim( (string) $s->get( 'login.' . $k, '' ) );
		};
		switch ( $provider ) {
			case 'google':
				return $s->enabled( 'login.google' ) && $v( 'google_client_id' ) && $v( 'google_client_secret' );
			case 'facebook':
				return $s->enabled( 'login.facebook' ) && $v( 'facebook_app_id' ) && $v( 'facebook_app_secret' );
			case 'apple':
				return $s->enabled( 'login.apple' ) && $v( 'apple_services_id' ) && $v( 'apple_team_id' ) && $v( 'apple_key_id' ) && $v( 'apple_private_key' );
		}
		return false;
	}

	/** @return string[] Providers whose buttons show. */
	public function available() {
		return array_values( array_filter( self::PROVIDERS, array( $this, 'configured' ) ) );
	}

	public static function callback_url( $provider ) {
		return rest_url( self::NS . '/social/' . $provider . '/callback' );
	}

	/**
	 * Where a button goes.
	 *
	 * @param string $provider Provider.
	 * @param array  $args     redirect_to, as (instructor), intent (link).
	 * @return string
	 */
	public static function start_url( $provider, array $args = array() ) {
		$args = array_filter( $args );
		if ( isset( $args['intent'] ) && 'link' === $args['intent'] ) {
			$args['_wpnonce'] = wp_create_nonce( 'wp_rest' );
		}
		if ( isset( $args['redirect_to'] ) ) {
			$args['redirect_to'] = rawurlencode( $args['redirect_to'] );
		}
		return add_query_arg( $args, rest_url( self::NS . '/social/' . $provider ) );
	}

	/** Settings › Social login: the redirect / return URL to copy, as a status line. */
	public function status( $state, $f ) {
		$map = array(
			'login.google_redirect_uri'   => 'google',
			'login.facebook_redirect_uri' => 'facebook',
			'login.apple_return_url'      => 'apple',
		);
		if ( ! isset( $f['key'], $map[ $f['key'] ] ) ) {
			return $state;
		}
		$p    = $map[ $f['key'] ];
		$url  = self::callback_url( $p );
		$on   = $this->configured( $p );
		$text = array(
			/* translators: %s: address */
			'google'   => __( 'In Google Cloud › Credentials › your OAuth client, add this to Authorized redirect URIs: %s', 'yalla-lms' ),
			/* translators: %s: address */
			'facebook' => __( 'In Facebook Login › Settings, add this to Valid OAuth Redirect URIs: %s', 'yalla-lms' ),
			/* translators: %s: address */
			'apple'    => __( 'In your Services ID › Sign in with Apple › Configure, add your domain and this Return URL (Apple needs https): %s', 'yalla-lms' ),
		);
		$line = sprintf( $text[ $p ], $url );
		if ( ! $on ) {
			$line .= ' ' . __( 'The button shows once this is on and the keys above are saved.', 'yalla-lms' );
		}
		return array( $on ? 'ok' : 'w', $line, '', '' );
	}

	/* --------------------------------------------------------------- buttons */

	/**
	 * The buttons for the sign-in card.
	 *
	 * @param array $args redirect_to, as.
	 * @return string HTML.
	 */
	public function buttons( array $args = array() ) {
		$list = $this->available();
		if ( ! $list ) {
			return '';
		}
		$text = array(
			'google'   => __( 'Continue with Google', 'yalla-lms' ),
			'facebook' => __( 'Continue with Facebook', 'yalla-lms' ),
			'apple'    => __( 'Continue with Apple', 'yalla-lms' ),
		);
		$out  = '<div class="yl-social" data-yl-social>';
		foreach ( $list as $p ) {
			$out .= '<a class="yl-sbtn ' . esc_attr( $p ) . '" href="' . esc_url( self::start_url( $p, $args ) ) . '" rel="nofollow">' . self::logo( $p ) . '<span>' . esc_html( $text[ $p ] ) . '</span></a>';
		}
		return $out . '<div class="yl-or"><span>' . esc_html__( 'or', 'yalla-lms' ) . '</span></div></div>';
	}

	/** The brands' own marks, as their sign-in guidelines ask. */
	public static function logo( $provider ) {
		switch ( $provider ) {
			case 'google':
				return '<svg class="yl-slogo" viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
			case 'facebook':
				return '<svg class="yl-slogo" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z"/></svg>';
			case 'apple':
				return '<svg class="yl-slogo" viewBox="0 0 17 20" width="16" height="19" aria-hidden="true"><path fill="currentColor" d="M14.2 10.6c0-2.5 2.1-3.7 2.2-3.8-1.2-1.7-3-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.2zM11.7 3.2c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>';
		}
		return '';
	}

	/* ----------------------------------------------------------------- REST */

	public function routes() {
		$p = '(?P<provider>google|facebook|apple)';
		register_rest_route(
			self::NS,
			'/social/' . $p,
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'start' ),
			)
		);
		register_rest_route(
			self::NS,
			'/social/' . $p . '/callback',
			array(
				'methods'             => 'GET, POST',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'callback' ),
			)
		);
		register_rest_route(
			self::NS,
			'/social/complete',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'complete' ),
			)
		);
		register_rest_route(
			self::NS,
			'/account/social/unlink',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return is_user_logged_in();
				},
				'callback'            => array( $this, 'unlink' ),
			)
		);
	}

	/** Leaves the REST response and goes to a same-site page (or, with $hosts, a provider). */
	private static function go( $url, array $hosts = array() ) {
		$allow = function ( $known ) use ( $hosts ) {
			return array_merge( (array) $known, $hosts );
		};
		if ( $hosts ) {
			add_filter( 'allowed_redirect_hosts', $allow );
		}
		nocache_headers();
		wp_safe_redirect( $url, 302, 'Yalla LMS' );
		exit;
	}

	/** Back to the sign-in page (or the account page when linking) with a message code. */
	private function fail( $code, $link = false ) {
		$this->auth->log( 'social_failed', 'social', '', get_current_user_id(), false, 0, $code );
		$url = $link && class_exists( '\\YallaLMS\\Courses\\Dashboard' )
			? add_query_arg( 'yl_social', $code, \YallaLMS\Courses\Dashboard::url( 'settings' ) ) . '#security'
			: Login_Page::url( array( 'yl_social' => $code ) );
		self::go( $url );
	}

	public function start( WP_REST_Request $r ) {
		$p = (string) $r['provider'];
		if ( ! $this->configured( $p ) ) {
			$this->fail( 'off' );
		}
		$link  = 'link' === $r['intent'] && is_user_logged_in();
		$to    = $r['redirect_to'] ? wp_validate_redirect( esc_url_raw( rawurldecode( (string) $r['redirect_to'] ) ), '' ) : '';
		$state = bin2hex( random_bytes( 16 ) );
		$bind  = bin2hex( random_bytes( 16 ) );
		$row   = array(
			'p'        => $p,
			'verifier' => Jwt::b64url( random_bytes( 32 ) ),
			'nonce'    => bin2hex( random_bytes( 16 ) ),
			'user'     => $link ? get_current_user_id() : 0,
			'to'       => $to,
			'as'       => 'instructor' === $r['as'] ? 'instructor' : '',
			'bind'     => hash( 'sha256', $bind ),
		);
		set_transient( 'yalla_social_' . $state, $row, 15 * MINUTE_IN_SECONDS );
		// Ties the answer to this browser (a link someone else started can't sign you in).
		if ( ! headers_sent() ) {
			setcookie(
				self::COOKIE,
				$bind,
				array(
					'expires'  => time() + 15 * MINUTE_IN_SECONDS,
					'path'     => COOKIEPATH ? COOKIEPATH : '/',
					'domain'   => COOKIE_DOMAIN,
					'secure'   => is_ssl(),
					'httponly' => true,
					'samesite' => 'Lax',
				)
			);
		}
		list( $url, $host ) = $this->authorize_url( $p, $state, $row );
		self::go( $url, array( $host ) );
	}

	/**
	 * The provider's sign-in address.
	 *
	 * @return array [ url, host ]
	 */
	public function authorize_url( $p, $state, array $row ) {
		$s        = $this->settings;
		$redirect = self::callback_url( $p );
		if ( 'google' === $p ) {
			return array(
				add_query_arg(
					array_map(
						'rawurlencode',
						array(
							'response_type'         => 'code',
							'client_id'             => trim( (string) $s->get( 'login.google_client_id' ) ),
							'redirect_uri'          => $redirect,
							'scope'                 => 'openid email profile',
							'state'                 => $state,
							'nonce'                 => $row['nonce'],
							'code_challenge'        => self::pkce_challenge( $row['verifier'] ),
							'code_challenge_method' => 'S256',
							'prompt'                => 'select_account',
						)
					),
					'https://accounts.google.com/o/oauth2/v2/auth'
				),
				'accounts.google.com',
			);
		}
		if ( 'facebook' === $p ) {
			return array(
				add_query_arg(
					array_map(
						'rawurlencode',
						array(
							'client_id'     => trim( (string) $s->get( 'login.facebook_app_id' ) ),
							'redirect_uri'  => $redirect,
							'state'         => $state,
							'response_type' => 'code',
							'scope'         => 'email,public_profile',
						)
					),
					'https://www.facebook.com/v19.0/dialog/oauth'
				),
				'www.facebook.com',
			);
		}
		return array(
			add_query_arg(
				array_map(
					'rawurlencode',
					array(
						'response_type' => 'code',
						'response_mode' => 'form_post',
						'client_id'     => trim( (string) $s->get( 'login.apple_services_id' ) ),
						'redirect_uri'  => $redirect,
						'scope'         => 'name email',
						'state'         => $state,
						'nonce'         => $row['nonce'],
					)
				),
				self::APPLE . '/auth/authorize'
			),
			'appleid.apple.com',
		);
	}

	public static function pkce_challenge( $verifier ) {
		return Jwt::b64url( hash( 'sha256', (string) $verifier, true ) );
	}

	public function callback( WP_REST_Request $r ) {
		$p     = (string) $r['provider'];
		$state = preg_replace( '/[^a-f0-9]/', '', (string) $r['state'] );
		$post  = 'POST' === $r->get_method();
		// Apple posts the answer from its own site, so the browser holds back our
		// cookies. Keep the answer for a moment and come back with a normal visit.
		if ( $post && '' !== $state && empty( $r['resume'] ) ) {
			set_transient(
				'yalla_social_post_' . $state,
				array(
					'code'     => (string) $r['code'],
					'id_token' => (string) $r['id_token'],
					'user'     => (string) $r['user'],
					'error'    => (string) $r['error'],
				),
				5 * MINUTE_IN_SECONDS
			);
			nocache_headers();
			wp_safe_redirect(
				add_query_arg(
					array(
						'state'  => $state,
						'resume' => 1,
					),
					self::callback_url( $p )
				),
				303,
				'Yalla LMS'
			);
			exit;
		}
		$in = array(
			'code'     => (string) $r['code'],
			'id_token' => '',
			'user'     => '',
			'error'    => (string) $r['error'],
		);
		if ( ! empty( $r['resume'] ) ) {
			$stash = get_transient( 'yalla_social_post_' . $state );
			delete_transient( 'yalla_social_post_' . $state );
			$in = is_array( $stash ) ? $stash : array_map( '__return_empty_string', $in );
		}
		$row = '' !== $state ? get_transient( 'yalla_social_' . $state ) : false;
		delete_transient( 'yalla_social_' . $state );
		$bind = isset( $_COOKIE[ self::COOKIE ] ) ? sanitize_key( wp_unslash( $_COOKIE[ self::COOKIE ] ) ) : '';
		if ( ! is_array( $row ) || $row['p'] !== $p || '' === $bind || ! hash_equals( (string) $row['bind'], hash( 'sha256', $bind ) ) ) {
			$this->fail( 'expired' );
		}
		$link = ! empty( $row['user'] );
		if ( '' !== $in['error'] || '' === $in['code'] ) {
			$this->fail( 'cancelled', $link );
		}
		$profile = $this->exchange( $p, $in, $row );
		if ( is_wp_error( $profile ) ) {
			$this->auth->log( 'social_failed', $p, '', 0, false, 0, $profile->get_error_code(), $profile->get_error_message() );
			$this->fail( 'provider', $link );
		}
		if ( $link ) {
			$this->link( (int) $row['user'], $p, $profile );
		}
		$this->sign_in( $p, $profile, $row );
	}

	/* ------------------------------------------------------------- providers */

	private static function json( $res ) {
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$data = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		$code = (int) wp_remote_retrieve_response_code( $res );
		if ( $code < 200 || $code >= 300 || ! is_array( $data ) ) {
			$why = is_array( $data ) ? ( isset( $data['error_description'] ) ? $data['error_description'] : ( isset( $data['error']['message'] ) ? $data['error']['message'] : ( isset( $data['error'] ) && is_string( $data['error'] ) ? $data['error'] : '' ) ) ) : '';
			return new WP_Error( 'http_' . $code, substr( sanitize_text_field( (string) $why ), 0, 180 ) );
		}
		return $data;
	}

	/**
	 * Code → the person: { sub, email, email_verified, first, last }.
	 *
	 * @return array|WP_Error
	 */
	public function exchange( $p, array $in, array $row ) {
		$s        = $this->settings;
		$redirect = self::callback_url( $p );
		if ( 'google' === $p ) {
			$tok = self::json(
				wp_remote_post(
					'https://oauth2.googleapis.com/token',
					array(
						'timeout' => 10,
						'body'    => array(
							'code'          => $in['code'],
							'client_id'     => trim( (string) $s->get( 'login.google_client_id' ) ),
							'client_secret' => trim( (string) $s->get( 'login.google_client_secret' ) ),
							'redirect_uri'  => $redirect,
							'grant_type'    => 'authorization_code',
							'code_verifier' => $row['verifier'],
						),
					)
				)
			);
			if ( is_wp_error( $tok ) ) {
				return $tok;
			}
			if ( empty( $tok['access_token'] ) ) {
				return new WP_Error( 'no_token', 'Google returned no access token.' );
			}
			$me = self::json(
				wp_remote_get(
					'https://openidconnect.googleapis.com/v1/userinfo',
					array(
						'timeout' => 10,
						'headers' => array( 'Authorization' => 'Bearer ' . $tok['access_token'] ),
					)
				)
			);
			if ( is_wp_error( $me ) ) {
				return $me;
			}
			return self::profile( $me['sub'] ?? '', $me['email'] ?? '', ! empty( $me['email_verified'] ) && 'false' !== $me['email_verified'], $me['given_name'] ?? '', $me['family_name'] ?? '', $me['name'] ?? '' );
		}
		if ( 'facebook' === $p ) {
			$secret = trim( (string) $s->get( 'login.facebook_app_secret' ) );
			$tok    = self::json(
				wp_remote_get(
					add_query_arg(
						array_map(
							'rawurlencode',
							array(
								'client_id'     => trim( (string) $s->get( 'login.facebook_app_id' ) ),
								'redirect_uri'  => $redirect,
								'client_secret' => $secret,
								'code'          => $in['code'],
							)
						),
						self::GRAPH . '/oauth/access_token'
					),
					array( 'timeout' => 10 )
				)
			);
			if ( is_wp_error( $tok ) ) {
				return $tok;
			}
			if ( empty( $tok['access_token'] ) ) {
				return new WP_Error( 'no_token', 'Facebook returned no access token.' );
			}
			$me = self::json(
				wp_remote_get(
					add_query_arg(
						array_map(
							'rawurlencode',
							array(
								'fields'          => 'id,name,email',
								'access_token'    => $tok['access_token'],
								'appsecret_proof' => hash_hmac( 'sha256', $tok['access_token'], $secret ),
							)
						),
						self::GRAPH . '/me'
					),
					array( 'timeout' => 10 )
				)
			);
			if ( is_wp_error( $me ) ) {
				return $me;
			}
			$name = trim( (string) ( $me['name'] ?? '' ) );
			$bits = preg_split( '/\s+/', $name, 2 );
			// Facebook only gives an email the person has confirmed with Facebook.
			return self::profile( $me['id'] ?? '', $me['email'] ?? '', ! empty( $me['email'] ), $bits[0] ?? '', $bits[1] ?? '', $name );
		}
		// Apple.
		$secret = $this->apple_client_secret();
		if ( false === $secret ) {
			return new WP_Error( 'apple_key', 'The Apple private key could not be read.' );
		}
		$tok = self::json(
			wp_remote_post(
				self::APPLE . '/auth/token',
				array(
					'timeout' => 10,
					'body'    => array(
						'client_id'     => trim( (string) $s->get( 'login.apple_services_id' ) ),
						'client_secret' => $secret,
						'code'          => $in['code'],
						'grant_type'    => 'authorization_code',
						'redirect_uri'  => $redirect,
					),
				)
			)
		);
		if ( is_wp_error( $tok ) ) {
			return $tok;
		}
		$claims = $this->apple_claims( (string) ( $tok['id_token'] ?? '' ) );
		if ( is_wp_error( $claims ) ) {
			return $claims;
		}
		if ( isset( $claims['nonce'] ) && ! hash_equals( (string) $row['nonce'], (string) $claims['nonce'] ) ) {
			return new WP_Error( 'nonce', 'The Apple token was made for another sign-in.' );
		}
		// The name comes only once, with the first sign-in, in the posted "user".
		$u = json_decode( (string) $in['user'], true );
		$n = is_array( $u ) && isset( $u['name'] ) ? (array) $u['name'] : array();
		return self::profile( $claims['sub'] ?? '', $claims['email'] ?? '', isset( $claims['email_verified'] ) && ( true === $claims['email_verified'] || 'true' === $claims['email_verified'] ), $n['firstName'] ?? '', $n['lastName'] ?? '', '' );
	}

	private static function profile( $sub, $email, $verified, $first, $last, $name ) {
		$sub = substr( preg_replace( '/[^A-Za-z0-9._-]/', '', (string) $sub ), 0, 191 );
		if ( '' === $sub ) {
			return new WP_Error( 'no_sub', 'The provider gave no user ID.' );
		}
		$email = sanitize_email( (string) $email );
		return array(
			'sub'            => $sub,
			'email'          => is_email( $email ) ? strtolower( $email ) : '',
			'email_verified' => (bool) $verified && is_email( $email ),
			'first'          => sanitize_text_field( (string) $first ),
			'last'           => sanitize_text_field( (string) $last ),
			'name'           => sanitize_text_field( (string) $name ),
		);
	}

	/** The ES256 client secret Apple asks for, valid five minutes. */
	public function apple_client_secret() {
		$s   = $this->settings;
		$now = time();
		return Jwt::sign_es256(
			array(
				'iss' => trim( (string) $s->get( 'login.apple_team_id' ) ),
				'iat' => $now,
				'exp' => $now + 300,
				'aud' => self::APPLE,
				'sub' => trim( (string) $s->get( 'login.apple_services_id' ) ),
			),
			(string) $s->get( 'login.apple_private_key' ),
			trim( (string) $s->get( 'login.apple_key_id' ) )
		);
	}

	/** Checks Apple's id_token against its JWKS (kept for 12 hours; fetched again for a new key). */
	private function apple_claims( $jwt ) {
		$aud = trim( (string) $this->settings->get( 'login.apple_services_id' ) );
		for ( $try = 0; $try < 2; $try++ ) {
			$jwks = $try ? false : get_transient( 'yalla_apple_jwks' );
			if ( ! is_array( $jwks ) ) {
				$jwks = self::json( wp_remote_get( self::APPLE . '/auth/keys', array( 'timeout' => 10 ) ) );
				if ( is_wp_error( $jwks ) ) {
					return $jwks;
				}
				set_transient( 'yalla_apple_jwks', $jwks, 12 * HOUR_IN_SECONDS );
			}
			$c = Jwt::verify_rs256( $jwt, $jwks, self::APPLE, $aud );
			if ( is_array( $c ) ) {
				return $c;
			}
			if ( 'kid' !== $c ) {
				break;
			}
		}
		return new WP_Error( 'id_token', 'Apple id_token check failed: ' . $c );
	}

	/* -------------------------------------------------------------- accounts */

	/** The account linked to this provider ID. */
	public static function linked_user( $p, $sub ) {
		$ids = get_users(
			array(
				'meta_key'   => self::META . $p, // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value' => (string) $sub, // phpcs:ignore WordPress.DB.SlowDBQuery
				'number'     => 1,
				'fields'     => 'ID',
			)
		);
		return $ids ? get_userdata( (int) $ids[0] ) : null;
	}

	private function store_link( $user_id, $p, array $profile ) {
		update_user_meta( $user_id, self::META . $p, $profile['sub'] );
		update_user_meta( $user_id, self::META . $p . '_email', $profile['email'] );
		update_user_meta( $user_id, self::META . $p . '_at', time() );
		if ( $profile['email_verified'] && strtolower( (string) get_userdata( $user_id )->user_email ) === $profile['email'] ) {
			update_user_meta( $user_id, 'yalla_email_verified', 1 );
		}
	}

	/** Account page › Connect: links the provider to the signed-in student. */
	private function link( $user_id, $p, array $profile ) {
		$other = self::linked_user( $p, $profile['sub'] );
		if ( $other && (int) $other->ID !== (int) $user_id ) {
			$this->fail( 'taken', true );
		}
		$this->store_link( $user_id, $p, $profile );
		$this->auth->log( 'social_linked', $p, $profile['email'], $user_id, true );
		self::go( add_query_arg( 'yl_social', 'linked', \YallaLMS\Courses\Dashboard::url( 'settings' ) ) . '#security' );
	}

	private function sign_in( $p, array $profile, array $row ) {
		$user = self::linked_user( $p, $profile['sub'] );
		if ( ! $user && $profile['email_verified'] ) {
			$user = get_user_by( 'email', $profile['email'] );
			if ( $user ) {
				$this->store_link( $user->ID, $p, $profile );
			}
		}
		if ( $user ) {
			$this->finish( $user, $p, $row, false );
		}
		if ( ! $this->settings->enabled( 'login.allow_registration' ) ) {
			$this->fail( 'no_account' );
		}
		if ( '' === $profile['email'] ) {
			$this->fail( 'no_email' );
		}
		if ( ! $profile['email_verified'] ) {
			$this->fail( 'unverified' );
		}
		if ( Consents::needs_answer( 'signup' ) ) {
			// Ask for the sign-up consents before the account exists.
			$token = bin2hex( random_bytes( 16 ) );
			set_transient(
				'yalla_social_new_' . $token,
				array(
					'p'       => $p,
					'profile' => $profile,
					'row'     => $row,
				),
				30 * MINUTE_IN_SECONDS
			);
			self::go(
				Login_Page::url(
					array_filter(
						array(
							'tab'         => 'social',
							'token'       => $token,
							'redirect_to' => $row['to'] ? rawurlencode( $row['to'] ) : '',
						)
					)
				)
			);
		}
		$uid = $this->create( $p, $profile, array() );
		if ( is_wp_error( $uid ) ) {
			$this->fail( 'create' );
		}
		$this->finish( get_userdata( $uid ), $p, $row, true );
	}

	/**
	 * A new account from the provider's details.
	 *
	 * @param string $p        Provider.
	 * @param array  $profile  Profile.
	 * @param array  $consents Consents ticked.
	 * @return int|WP_Error
	 */
	private function create( $p, array $profile, array $consents ) {
		$base = sanitize_user( strtolower( remove_accents( (string) strstr( $profile['email'], '@', true ) ) ), true );
		$base = $base ? substr( $base, 0, 40 ) : 'student';
		$name = $base;
		$i    = 1;
		while ( username_exists( $name ) ) {
			$name = $base . ( ++$i );
		}
		$first = $profile['first'];
		$last  = $profile['last'];
		$uid   = wp_insert_user(
			array(
				'user_login'   => $name,
				'user_email'   => $profile['email'],
				'user_pass'    => wp_generate_password( 32, true, true ),
				'first_name'   => $first,
				'last_name'    => $last,
				'display_name' => trim( $first . ' ' . $last ) ? trim( $first . ' ' . $last ) : ( $profile['name'] ? $profile['name'] : $name ),
				'role'         => get_option( 'default_role', 'subscriber' ),
			)
		);
		if ( is_wp_error( $uid ) ) {
			return $uid;
		}
		update_user_meta( $uid, 'yalla_no_password', 1 );
		$this->store_link( $uid, $p, $profile );
		update_user_meta( $uid, 'yalla_email_verified', 1 );
		Consents::record( $uid, 'signup', $consents );
		$this->auth->log( 'registered', $p, $profile['email'], $uid, true );
		do_action( 'yalla_lms_user_registered', $uid );
		return $uid;
	}

	/**
	 * Signs in (or asks for the two-step code first) and leaves for the right page.
	 *
	 * @param WP_User $user Account.
	 * @param string  $p    Provider.
	 * @param array   $row  Start data (to, as).
	 * @param bool    $created Just created.
	 */
	private function finish( WP_User $user, $p, array $row, $created ) {
		$result = $this->sign_in_result( $user, $p, $row, $created );
		if ( is_wp_error( $result ) ) {
			$this->fail( 'refused' === $result->get_error_code() ? 'refused' : 'code' );
		}
		if ( 'needs_code' === $result['status'] ) {
			self::go(
				Login_Page::url(
					array_filter(
						array(
							'tab'         => 'twostep',
							'c'           => $result['challenge'],
							'redirect_to' => $row['to'] ? rawurlencode( $row['to'] ) : '',
						)
					)
				)
			);
		}
		self::go( $result['redirect'] );
	}

	/**
	 * Two-step or sign-in, as an API answer.
	 *
	 * @return array|WP_Error { status: signed_in, redirect } or { status: needs_code, challenge, … }
	 */
	private function sign_in_result( WP_User $user, $p, array $row, $created ) {
		if ( 'instructor' === $row['as'] && class_exists( '\\YallaLMS\\Courses\\Instructors' ) ) {
			\YallaLMS\Courses\Instructors::apply( $user->ID );
		}
		if ( ! $created && $this->auth->wants_two_step( $user ) ) {
			list( $ch, $target ) = $this->auth->own_target( $user );
			if ( '' === $ch ) {
				return new WP_Error( 'no_target', '' );
			}
			$sent = $this->auth->request_code( $ch, $target, 'admin' );
			if ( is_wp_error( $sent ) ) {
				return $sent;
			}
			set_transient( 'yalla_2fa_' . $sent['challenge'], $user->ID, 15 * MINUTE_IN_SECONDS );
			set_transient( 'yalla_2fa_r_' . $sent['challenge'], 1, 15 * MINUTE_IN_SECONDS );
			set_transient( 'yalla_2fa_view_' . $sent['challenge'], $sent, 15 * MINUTE_IN_SECONDS );
			return array_merge( array( 'status' => 'needs_code' ), $sent );
		}
		$ok = $this->auth->sign_in_user( $user, true, $p . '_social' );
		if ( is_wp_error( $ok ) ) {
			return new WP_Error( 'refused', $ok->get_error_message() );
		}
		$to = $row['to'] ? $row['to'] : $this->auth->redirect_for( $user );
		if ( 'instructor' === $row['as'] && class_exists( '\\YallaLMS\\Courses\\Dashboard' ) && ! $row['to'] ) {
			$to = add_query_arg( 'yl_applied', user_can( $user, 'teach_yalla_lms' ) ? 'approved' : 'pending', \YallaLMS\Courses\Dashboard::url() );
		}
		return array(
			'status'   => 'signed_in',
			'redirect' => wp_validate_redirect( $to, home_url( '/' ) ),
		);
	}

	/** The new-account step's details for the card ({ name, email, provider }), or null. */
	public static function pending( $token ) {
		$t = get_transient( 'yalla_social_new_' . preg_replace( '/[^a-f0-9]/', '', (string) $token ) );
		if ( ! is_array( $t ) ) {
			return null;
		}
		$pr = $t['profile'];
		return array(
			'provider' => self::label( $t['p'] ),
			'name'     => trim( $pr['first'] . ' ' . $pr['last'] ) ? trim( $pr['first'] . ' ' . $pr['last'] ) : $pr['name'],
			'email'    => $pr['email'],
		);
	}

	/** POST /social/complete { token, agree, consents }: the account after the consents step. */
	public function complete( WP_REST_Request $r ) {
		$token = preg_replace( '/[^a-f0-9]/', '', (string) $r['token'] );
		$t     = get_transient( 'yalla_social_new_' . $token );
		if ( ! is_array( $t ) ) {
			return new WP_Error( 'expired', __( 'This sign-in has expired. Start again.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$given = Consents::from_request( $r );
		$ok    = Consents::validate( 'signup', $given );
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		if ( email_exists( $t['profile']['email'] ) ) {
			delete_transient( 'yalla_social_new_' . $token );
			return new WP_Error( 'exists', __( 'An account with this email already exists. Sign in instead.', 'yalla-lms' ), array( 'status' => 409 ) );
		}
		$uid = $this->create( $t['p'], $t['profile'], $given );
		delete_transient( 'yalla_social_new_' . $token );
		if ( is_wp_error( $uid ) ) {
			return new WP_Error( 'create_failed', __( 'We couldn’t create the account. Try again.', 'yalla-lms' ), array( 'status' => 500 ) );
		}
		$res = $this->sign_in_result( get_userdata( $uid ), $t['p'], $t['row'], true );
		if ( is_wp_error( $res ) ) {
			$res->add_data( array( 'status' => 403 ) );
		}
		return $res;
	}

	/** POST /account/social/unlink { provider }. */
	public function unlink( WP_REST_Request $r ) {
		$p    = (string) $r['provider'];
		$user = wp_get_current_user();
		if ( ! in_array( $p, self::PROVIDERS, true ) || '' === (string) get_user_meta( $user->ID, self::META . $p, true ) ) {
			return new WP_Error( 'not_linked', __( 'That account isn’t connected.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		// Keep a way in: an email or phone for codes.
		if ( '' === $this->auth->own_target( $user )[0] ) {
			return new WP_Error( 'last_way', __( 'Add an email or mobile number first, so you can still sign in.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		foreach ( array( '', '_email', '_at' ) as $suffix ) {
			delete_user_meta( $user->ID, self::META . $p . $suffix );
		}
		$this->auth->log( 'social_unlinked', $p, '', $user->ID, true );
		return array(
			'ok'      => true,
			/* translators: %s: Google, Facebook or Apple */
			'message' => sprintf( __( '%s disconnected.', 'yalla-lms' ), self::label( $p ) ),
		);
	}

	/**
	 * Messages for ?yl_social= codes (never text from the address bar).
	 *
	 * @param string $code Code.
	 * @return array [ text, ok ]
	 */
	public static function message( $code ) {
		$m = array(
			'linked'     => array( __( 'Connected. You can now sign in with it.', 'yalla-lms' ), true ),
			'off'        => array( __( 'This sign-in option isn’t available.', 'yalla-lms' ), false ),
			'expired'    => array( __( 'That sign-in took too long or was opened in another browser. Try again.', 'yalla-lms' ), false ),
			'cancelled'  => array( __( 'Sign-in was cancelled.', 'yalla-lms' ), false ),
			'provider'   => array( __( 'We couldn’t confirm your account with the provider. Try again, or use another way to sign in.', 'yalla-lms' ), false ),
			'taken'      => array( __( 'That account is already connected to another account on this site.', 'yalla-lms' ), false ),
			'no_account' => array( __( 'There is no account with this email, and new accounts are closed on this site.', 'yalla-lms' ), false ),
			'no_email'   => array( __( 'The provider didn’t share an email address. Allow email access, or sign up another way.', 'yalla-lms' ), false ),
			'unverified' => array( __( 'This email isn’t verified with the provider. Sign up with a code instead.', 'yalla-lms' ), false ),
			'create'     => array( __( 'We couldn’t create the account. Try again.', 'yalla-lms' ), false ),
			'refused'    => array( __( 'You can’t sign in on this device right now. Sign out of another device first.', 'yalla-lms' ), false ),
			'code'       => array( __( 'We couldn’t send your sign-in code. Try again in a minute.', 'yalla-lms' ), false ),
		);
		return isset( $m[ $code ] ) ? $m[ $code ] : array( '', false );
	}

	/** Account page › Connected accounts. */
	public function account_rows( WP_User $user ) {
		$rows = array();
		foreach ( self::PROVIDERS as $p ) {
			$sub = (string) get_user_meta( $user->ID, self::META . $p, true );
			if ( '' === $sub && ! $this->configured( $p ) ) {
				continue;
			}
			$rows[] = array(
				'p'      => $p,
				'label'  => self::label( $p ),
				'linked' => '' !== $sub,
				'email'  => (string) get_user_meta( $user->ID, self::META . $p . '_email', true ),
				'can'    => $this->configured( $p ),
				'url'    => self::start_url( $p, array( 'intent' => 'link' ) ),
			);
		}
		return $rows;
	}
}
