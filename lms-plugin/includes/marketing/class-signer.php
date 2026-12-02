<?php
/**
 * Signatures for the links in campaign emails (open, click, unsubscribe):
 * an HMAC over the link's parts with a key kept in an option that is made on
 * first use and never leaves the server. A link whose parts were changed
 * fails the check.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Marketing;

defined( 'ABSPATH' ) || exit;

final class Signer {

	const OPTION = 'yalla_lms_campaign_key';

	/** @return string The signing key (made on first use). */
	public static function key() {
		$key = (string) get_option( self::OPTION, '' );
		if ( strlen( $key ) < 32 ) {
			$key = wp_generate_password( 64, false, false );
			update_option( self::OPTION, $key, false );
		}
		return $key;
	}

	/**
	 * Signature of a text.
	 *
	 * @param string      $data Text.
	 * @param string|null $key  Key (default: the site's).
	 * @return string 32 hex characters.
	 */
	public static function sign( $data, $key = null ) {
		return substr( hash_hmac( 'sha256', (string) $data, null === $key ? self::key() : (string) $key ), 0, 32 );
	}

	/**
	 * Whether a signature matches.
	 *
	 * @param string      $data Text.
	 * @param mixed       $sig  Signature from the link.
	 * @param string|null $key  Key.
	 * @return bool
	 */
	public static function verify( $data, $sig, $key = null ) {
		return is_string( $sig ) && 32 === strlen( $sig ) && hash_equals( self::sign( $data, $key ), $sig );
	}

	/**
	 * URL-safe base64.
	 *
	 * @param string $text Text.
	 * @return string
	 */
	public static function b64( $text ) {
		return rtrim( strtr( base64_encode( (string) $text ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- carries a link address in a query string.
	}

	/**
	 * Decodes URL-safe base64 ('' when it is not valid).
	 *
	 * @param string $text Text.
	 * @return string
	 */
	public static function unb64( $text ) {
		$out = base64_decode( strtr( (string) $text, '-_', '+/' ), true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- reads the link address back.
		return false === $out ? '' : $out;
	}
}
