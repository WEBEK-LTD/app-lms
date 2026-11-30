<?php
/**
 * Seals short strings (e.g. embed URLs) so they don't appear in page source.
 * AES-256-GCM with a key derived from the site's salts; tokens expire.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

defined( 'ABSPATH' ) || exit;

final class Secret_Box {

	private static function key() {
		return hash( 'sha256', wp_salt( 'secure_auth' ) . '|yalla-box', true );
	}

	public static function seal( $plain, $ttl = DAY_IN_SECONDS ) {
		$msg = ( time() + (int) $ttl ) . '|' . $plain;
		if ( ! function_exists( 'openssl_encrypt' ) ) {
			// No OpenSSL: sign only (the value is still hidden from casual view).
			$body = base64_encode( $msg ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
			return 's.' . rtrim( strtr( $body, '+/', '-_' ), '=' ) . '.' . hash_hmac( 'sha256', $body, self::key() );
		}
		$iv  = random_bytes( 12 );
		$tag = '';
		$ct  = openssl_encrypt( $msg, 'aes-256-gcm', self::key(), OPENSSL_RAW_DATA, $iv, $tag );
		return 'g.' . rtrim( strtr( base64_encode( $iv . $tag . $ct ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
	}

	/** Returns the sealed string, or '' when invalid or expired. */
	public static function open( $token ) {
		$token = (string) $token;
		$msg   = '';
		if ( 0 === strpos( $token, 'g.' ) && function_exists( 'openssl_decrypt' ) ) {
			$raw = base64_decode( strtr( substr( $token, 2 ), '-_', '+/' ) ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
			if ( strlen( $raw ) > 28 ) {
				$msg = (string) openssl_decrypt( substr( $raw, 28 ), 'aes-256-gcm', self::key(), OPENSSL_RAW_DATA, substr( $raw, 0, 12 ), substr( $raw, 12, 16 ) );
			}
		} elseif ( preg_match( '/^s\.([A-Za-z0-9_-]+)\.([a-f0-9]{64})$/', $token, $m ) ) {
			$body = base64_encode( (string) base64_decode( strtr( $m[1], '-_', '+/' ) ) ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
			if ( hash_equals( hash_hmac( 'sha256', $body, self::key() ), $m[2] ) ) {
				$msg = (string) base64_decode( $body ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
			}
		}
		$p = explode( '|', $msg, 2 );
		if ( 2 !== count( $p ) || (int) $p[0] < time() ) {
			return '';
		}
		return $p[1];
	}
}
