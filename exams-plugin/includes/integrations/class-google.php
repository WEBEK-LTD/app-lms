<?php
/**
 * Google service-account sign-in (OAuth 2.0 JWT bearer grant, RS256) for the
 * Sheets API, without a library: the JWT is signed with openssl_sign().
 *
 * Tokens are cached in a transient for a little less than their life. The key
 * file stays server side; nothing about it is ever logged.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Google {

	const TOKEN_URL = 'https://oauth2.googleapis.com/token';

	/** base64url without padding. */
	public static function b64url( $data ) {
		return rtrim( strtr( base64_encode( (string) $data ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions -- JWT encoding.
	}

	/**
	 * The signed assertion for a service account.
	 *
	 * @param array  $sa    Decoded key file (client_email, private_key, token_uri).
	 * @param string $scope Scope.
	 * @param int    $now   Unix time.
	 * @return string|WP_Error
	 */
	public static function assertion( array $sa, $scope, $now ) {
		if ( ! function_exists( 'openssl_sign' ) ) {
			return new WP_Error( 'google_openssl', __( 'This server can’t sign the Google request (the PHP OpenSSL extension is missing).', 'yalla-exams' ) );
		}
		$head   = self::b64url(
			wp_json_encode(
				array(
					'alg' => 'RS256',
					'typ' => 'JWT',
				)
			)
		);
		$claims = self::b64url(
			wp_json_encode(
				array(
					'iss'   => (string) $sa['client_email'],
					'scope' => (string) $scope,
					'aud'   => ! empty( $sa['token_uri'] ) ? (string) $sa['token_uri'] : self::TOKEN_URL,
					'iat'   => (int) $now,
					'exp'   => (int) $now + 3600,
				)
			)
		);
		$key    = openssl_pkey_get_private( (string) $sa['private_key'] );
		if ( ! $key ) {
			return new WP_Error( 'google_key', __( 'The service account key couldn’t be read. Paste the whole JSON file again.', 'yalla-exams' ) );
		}
		$sig = '';
		if ( ! openssl_sign( $head . '.' . $claims, $sig, $key, OPENSSL_ALGO_SHA256 ) ) {
			return new WP_Error( 'google_key', __( 'The service account key couldn’t sign the request.', 'yalla-exams' ) );
		}
		return $head . '.' . $claims . '.' . self::b64url( $sig );
	}

	/**
	 * An access token for a service account.
	 *
	 * @param string $json  Key file contents.
	 * @param string $scope Scope.
	 * @return string|WP_Error
	 */
	public static function service_token( $json, $scope ) {
		$sa = json_decode( (string) $json, true );
		if ( ! is_array( $sa ) || empty( $sa['client_email'] ) || empty( $sa['private_key'] ) ) {
			return new WP_Error( 'google_key', __( 'Paste the Google service account key (the JSON file).', 'yalla-exams' ) );
		}
		$cache = 'yalla_exams_gsa_' . md5( $sa['client_email'] . '|' . $scope );
		$hit   = get_transient( $cache );
		if ( is_string( $hit ) && '' !== $hit ) {
			return $hit;
		}
		$jwt = self::assertion( $sa, $scope, time() );
		if ( is_wp_error( $jwt ) ) {
			return $jwt;
		}
		$res = Http::json(
			'Google',
			'POST',
			self::TOKEN_URL,
			array(
				'form' => array(
					'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
					'assertion'  => $jwt,
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		if ( empty( $res['access_token'] ) ) {
			return new WP_Error( 'google_token', __( 'Google didn’t give an access token. Check the service account key.', 'yalla-exams' ) );
		}
		set_transient( $cache, (string) $res['access_token'], max( 60, (int) ( $res['expires_in'] ?? 3600 ) - 120 ) );
		return (string) $res['access_token'];
	}

	/** The service account's email (to share the spreadsheet with), or ''. */
	public static function account_email( $json ) {
		$sa = json_decode( (string) $json, true );
		return is_array( $sa ) && ! empty( $sa['client_email'] ) && is_email( $sa['client_email'] ) ? (string) $sa['client_email'] : '';
	}

	/** A spreadsheet ID, also from a pasted spreadsheet address. */
	public static function spreadsheet_id( $value ) {
		$value = trim( (string) $value );
		if ( preg_match( '#/spreadsheets/d/([A-Za-z0-9_-]+)#', $value, $m ) ) {
			return $m[1];
		}
		return preg_match( '/^[A-Za-z0-9_-]{20,}$/', $value ) ? $value : '';
	}
}
