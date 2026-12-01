<?php
/**
 * Google sign-in for the server, with OpenSSL only:
 *
 * - Service accounts (Google Sheets): a JWT signed RS256 with the account's
 *   private key, exchanged at oauth2.googleapis.com/token
 *   (grant_type urn:ietf:params:oauth:grant-type:jwt-bearer).
 * - A connected Google account (Google Meet through Calendar, Google Classroom
 *   import): the OAuth 2.0 web flow with offline access. The client comes from
 *   Settings › Zoom & Meet › OAuth Credentials (JSON); the refresh token is sealed
 *   with the site's salts and kept in an option, never shown or logged.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use WP_Error;
use YallaLMS\Protection\Secret_Box;

defined( 'ABSPATH' ) || exit;

final class Google_Auth {

	const TOKEN_URL = 'https://oauth2.googleapis.com/token';
	const AUTH_URL  = 'https://accounts.google.com/o/oauth2/v2/auth';
	const REVOKE    = 'https://oauth2.googleapis.com/revoke';
	const OPTION    = 'yalla_lms_google_account';
	const CLIENT    = 'live.oauth_credentials_json';
	const CALENDAR  = 'https://www.googleapis.com/auth/calendar.events';
	const CLASSROOM = 'https://www.googleapis.com/auth/classroom.courses.readonly https://www.googleapis.com/auth/classroom.topics.readonly';

	/* ----------------------------------------------------------- JWT RS256 */

	public static function b64u( $bin ) {
		return rtrim( strtr( base64_encode( (string) $bin ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
	}

	/**
	 * A JWT signed RS256.
	 *
	 * @param array  $claims      Claims.
	 * @param string $private_pem RSA private key (PEM).
	 * @param string $kid         Key id, optional.
	 * @return string '' when the key can't sign.
	 */
	public static function jwt_rs256( array $claims, $private_pem, $kid = '' ) {
		$head = array(
			'alg' => 'RS256',
			'typ' => 'JWT',
		);
		if ( '' !== $kid ) {
			$head['kid'] = $kid;
		}
		$input = self::b64u( (string) json_encode( $head ) ) . '.' . self::b64u( (string) json_encode( $claims, JSON_UNESCAPED_SLASHES ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		$key   = openssl_pkey_get_private( (string) $private_pem );
		$sig   = '';
		if ( ! $key || ! openssl_sign( $input, $sig, $key, OPENSSL_ALGO_SHA256 ) ) {
			return '';
		}
		return $input . '.' . self::b64u( $sig );
	}

	/**
	 * The assertion a service account sends for an access token.
	 *
	 * @param array  $sa    Service account JSON (client_email, private_key, private_key_id, token_uri).
	 * @param string $scope Space-separated scopes.
	 * @param int    $now   Unix time.
	 * @return string
	 */
	public static function service_assertion( array $sa, $scope, $now ) {
		if ( empty( $sa['client_email'] ) || empty( $sa['private_key'] ) ) {
			return '';
		}
		return self::jwt_rs256(
			array(
				'iss'   => (string) $sa['client_email'],
				'scope' => (string) $scope,
				'aud'   => ! empty( $sa['token_uri'] ) ? (string) $sa['token_uri'] : self::TOKEN_URL,
				'iat'   => (int) $now,
				'exp'   => (int) $now + 3600,
			),
			(string) $sa['private_key'],
			isset( $sa['private_key_id'] ) ? (string) $sa['private_key_id'] : ''
		);
	}

	/**
	 * An access token for a service account (cached until a minute before it ends).
	 *
	 * @param string $json  Service account key file.
	 * @param string $scope Scopes.
	 * @return string|WP_Error
	 */
	public static function service_token( $json, $scope ) {
		$sa = json_decode( (string) $json, true );
		if ( ! is_array( $sa ) || empty( $sa['client_email'] ) ) {
			return new WP_Error( 'google_key', __( 'The service account key isn’t a Google service account JSON file.', 'yalla-lms' ) );
		}
		$cache = 'yalla_gsa_' . md5( $sa['client_email'] . '|' . $scope );
		$hit   = get_transient( $cache );
		$tok   = is_string( $hit ) ? Secret_Box::open( $hit ) : '';
		if ( '' !== $tok ) {
			return $tok;
		}
		$assertion = self::service_assertion( $sa, $scope, time() );
		if ( '' === $assertion ) {
			return new WP_Error( 'google_key', __( 'The service account’s private key could not sign. Download a new JSON key and paste it again.', 'yalla-lms' ) );
		}
		$res = self::token_request(
			array(
				'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
				'assertion'  => $assertion,
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$ttl = max( 60, (int) ( $res['expires_in'] ?? 3600 ) - 60 );
		set_transient( $cache, Secret_Box::seal( (string) $res['access_token'], $ttl ), $ttl );
		return (string) $res['access_token'];
	}

	/**
	 * POST to Google's token endpoint.
	 *
	 * @param array $body Form fields.
	 * @return array|WP_Error The JSON answer.
	 */
	private static function token_request( array $body ) {
		$r = wp_remote_post(
			self::TOKEN_URL,
			array(
				'timeout' => 15,
				'body'    => $body,
			)
		);
		if ( is_wp_error( $r ) ) {
			return new WP_Error( 'google_http', __( 'Could not reach Google. Try again in a minute.', 'yalla-lms' ) );
		}
		$data = json_decode( (string) wp_remote_retrieve_body( $r ), true );
		if ( 200 !== (int) wp_remote_retrieve_response_code( $r ) || empty( $data['access_token'] ) ) {
			$why = is_array( $data ) && ! empty( $data['error_description'] ) ? (string) $data['error_description'] : ( is_array( $data ) && ! empty( $data['error'] ) ? (string) $data['error'] : '' );
			/* translators: %s: Google's reason */
			return new WP_Error( 'google_token', trim( sprintf( __( 'Google refused the sign-in. %s', 'yalla-lms' ), sanitize_text_field( $why ) ) ) );
		}
		return $data;
	}

	/* ------------------------------------------------- connected account */

	/**
	 * The OAuth client from the uploaded or pasted JSON ("web" or "installed").
	 *
	 * @return array{client_id: string, client_secret: string}|null
	 */
	public static function client() {
		$data = json_decode( (string) yalla_lms()->settings()->get( self::CLIENT, '' ), true );
		if ( ! is_array( $data ) ) {
			return null;
		}
		$c = isset( $data['web'] ) ? $data['web'] : ( isset( $data['installed'] ) ? $data['installed'] : $data );
		if ( empty( $c['client_id'] ) || empty( $c['client_secret'] ) ) {
			return null;
		}
		return array(
			'client_id'     => (string) $c['client_id'],
			'client_secret' => (string) $c['client_secret'],
		);
	}

	/** Where Google sends the admin back: add it to the OAuth client in Google Cloud. */
	public static function redirect_uri() {
		return rest_url( 'yalla-lms/v1/google/callback' );
	}

	/** Scopes asked for: Calendar always, Classroom when its import is on. */
	public static function scopes() {
		$s = self::CALENDAR . ' openid email';
		if ( yalla_lms()->settings()->get( 'integrations.enable_compatibility_google_classroom_import', false ) ) {
			$s .= ' ' . self::CLASSROOM;
		}
		return $s;
	}

	/**
	 * The Google consent page address (offline access, so a refresh token comes back).
	 *
	 * @param int $user_id Admin who connects.
	 * @return string '' without a client.
	 */
	public static function connect_url( $user_id ) {
		$c = self::client();
		if ( ! $c ) {
			return '';
		}
		$state = wp_generate_password( 32, false );
		set_transient( 'yalla_google_state_' . $state, (int) $user_id, 15 * MINUTE_IN_SECONDS );
		return add_query_arg(
			array(
				'client_id'              => rawurlencode( $c['client_id'] ),
				'redirect_uri'           => rawurlencode( self::redirect_uri() ),
				'response_type'          => 'code',
				'scope'                  => rawurlencode( self::scopes() ),
				'access_type'            => 'offline',
				'prompt'                 => 'consent',
				'include_granted_scopes' => 'true',
				'state'                  => $state,
			),
			self::AUTH_URL
		);
	}

	/**
	 * Finishes the connection: checks the state, swaps the code for tokens and
	 * keeps the refresh token.
	 *
	 * @param string $code  Authorization code.
	 * @param string $state State from connect_url().
	 * @return true|WP_Error
	 */
	public static function finish( $code, $state ) {
		$uid = (int) get_transient( 'yalla_google_state_' . preg_replace( '/[^A-Za-z0-9]/', '', (string) $state ) );
		delete_transient( 'yalla_google_state_' . preg_replace( '/[^A-Za-z0-9]/', '', (string) $state ) );
		$c = self::client();
		if ( ! $uid || ! user_can( $uid, 'manage_options' ) ) {
			return new WP_Error( 'google_state', __( 'The Google sign-in expired. Press “Connect Google account” again.', 'yalla-lms' ) );
		}
		if ( ! $c ) {
			return new WP_Error( 'google_client', __( 'Upload the OAuth credentials file first.', 'yalla-lms' ) );
		}
		$res = self::token_request(
			array(
				'grant_type'    => 'authorization_code',
				'code'          => (string) $code,
				'client_id'     => $c['client_id'],
				'client_secret' => $c['client_secret'],
				'redirect_uri'  => self::redirect_uri(),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$old     = self::account();
		$refresh = ! empty( $res['refresh_token'] ) ? (string) $res['refresh_token'] : ( $old ? $old['refresh'] : '' );
		if ( '' === $refresh ) {
			return new WP_Error( 'google_refresh', __( 'Google didn’t give offline access. Remove Yalla LMS from your Google account’s third-party access, then connect again.', 'yalla-lms' ) );
		}
		$email = '';
		if ( ! empty( $res['id_token'] ) ) {
			$parts = explode( '.', (string) $res['id_token'] );
			$claim = isset( $parts[1] ) ? json_decode( (string) base64_decode( strtr( $parts[1], '-_', '+/' ) ), true ) : null; // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
			$email = is_array( $claim ) && ! empty( $claim['email'] ) ? sanitize_email( $claim['email'] ) : '';
		}
		update_option(
			self::OPTION,
			array(
				'refresh'   => Secret_Box::seal( $refresh, 20 * YEAR_IN_SECONDS ),
				'email'     => $email,
				'scope'     => isset( $res['scope'] ) ? sanitize_text_field( (string) $res['scope'] ) : self::scopes(),
				'connected' => time(),
				'by'        => $uid,
			),
			false
		);
		delete_transient( 'yalla_google_access' );
		return true;
	}

	/**
	 * The connected account, or null.
	 *
	 * @return array{refresh: string, email: string, scope: string, connected: int}|null
	 */
	public static function account() {
		$a = get_option( self::OPTION );
		if ( ! is_array( $a ) || empty( $a['refresh'] ) ) {
			return null;
		}
		$refresh = Secret_Box::open( $a['refresh'] );
		if ( '' === $refresh ) {
			return null;
		}
		return array(
			'refresh'   => $refresh,
			'email'     => (string) ( $a['email'] ?? '' ),
			'scope'     => (string) ( $a['scope'] ?? '' ),
			'connected' => (int) ( $a['connected'] ?? 0 ),
		);
	}

	public static function connected() {
		return null !== self::client() && null !== self::account();
	}

	/** Whether the connected account allowed a scope. */
	public static function has_scope( $scope ) {
		$a = self::account();
		return $a && false !== strpos( $a['scope'], $scope );
	}

	/**
	 * An access token for the connected account (refreshed and cached).
	 *
	 * @return string|WP_Error
	 */
	public static function access_token() {
		$c = self::client();
		$a = self::account();
		if ( ! $c || ! $a ) {
			return new WP_Error( 'google_not_connected', __( 'Connect a Google account in Settings › Zoom & Meet first.', 'yalla-lms' ) );
		}
		$hit = get_transient( 'yalla_google_access' );
		if ( is_string( $hit ) && '' !== Secret_Box::open( $hit ) ) {
			return Secret_Box::open( $hit );
		}
		$res = self::token_request(
			array(
				'grant_type'    => 'refresh_token',
				'refresh_token' => $a['refresh'],
				'client_id'     => $c['client_id'],
				'client_secret' => $c['client_secret'],
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$ttl = max( 60, (int) ( $res['expires_in'] ?? 3600 ) - 60 );
		set_transient( 'yalla_google_access', Secret_Box::seal( (string) $res['access_token'], $ttl ), $ttl );
		return (string) $res['access_token'];
	}

	/** Forgets the account (and asks Google to revoke the token). */
	public static function disconnect() {
		$a = self::account();
		if ( $a ) {
			wp_remote_post(
				self::REVOKE,
				array(
					'timeout'  => 5,
					'blocking' => false,
					'body'     => array( 'token' => $a['refresh'] ),
				)
			);
		}
		delete_option( self::OPTION );
		delete_transient( 'yalla_google_access' );
	}

	/**
	 * A JSON request to a Google API with the connected account's token.
	 *
	 * @param string     $method HTTP method.
	 * @param string     $url    Address.
	 * @param array|null $body   JSON body.
	 * @return array|WP_Error Decoded answer (empty array for 204).
	 */
	public static function api( $method, $url, $body = null ) {
		$token = self::access_token();
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		return self::call( $method, $url, $token, $body );
	}

	/**
	 * A JSON request with a bearer token.
	 *
	 * @param string     $method HTTP method.
	 * @param string     $url    Address.
	 * @param string     $token  Access token.
	 * @param array|null $body   JSON body.
	 * @return array|WP_Error
	 */
	public static function call( $method, $url, $token, $body = null ) {
		$args = array(
			'method'  => $method,
			'timeout' => 15,
			'headers' => array(
				'Authorization' => 'Bearer ' . $token,
				'Accept'        => 'application/json',
			),
		);
		if ( null !== $body ) {
			$args['headers']['Content-Type'] = 'application/json; charset=utf-8';
			$args['body']                    = wp_json_encode( $body );
		}
		$r = wp_remote_request( $url, $args );
		if ( is_wp_error( $r ) ) {
			return new WP_Error( 'google_http', __( 'Could not reach Google. Try again in a minute.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		$data = json_decode( (string) wp_remote_retrieve_body( $r ), true );
		if ( $code < 200 || $code >= 300 ) {
			$why = is_array( $data ) && isset( $data['error']['message'] ) ? sanitize_text_field( (string) $data['error']['message'] ) : '';
			/* translators: 1: HTTP status 2: Google's reason */
			return new WP_Error( 'google_api', trim( sprintf( __( 'Google answered %1$d. %2$s', 'yalla-lms' ), $code, $why ) ), array( 'status' => $code ) );
		}
		return is_array( $data ) ? $data : array();
	}
}
