<?php
/**
 * Short-lived links to protected files, bound to one student.
 *
 * Token: base64url("attachment.user.expires.variant") + "." + HMAC.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

defined( 'ABSPATH' ) || exit;

final class Signed_Url {

	const QUERY = 'yalla-media';

	/**
	 * @param int    $attachment_id Attachment.
	 * @param int    $user_id       Student the link belongs to (0 = anyone signed in is refused).
	 * @param int    $ttl           Seconds the link stays valid.
	 * @param string $variant       view | download | a registered image size.
	 */
	public static function make( $attachment_id, $user_id, $ttl, $variant = 'view' ) {
		$expires = self::expiry( $ttl );
		$variant = preg_replace( '/[^a-z0-9_-]/i', '', (string) $variant );
		$payload = (int) $attachment_id . '.' . (int) $user_id . '.' . $expires . '.' . $variant;
		$token   = self::b64( $payload ) . '.' . self::sign( $payload );
		return add_query_arg( self::QUERY, $token, home_url( '/' ) );
	}

	/** When a link made now with this lifetime expires: rounded, so the same page view reuses cached responses. */
	public static function expiry( $ttl ) {
		return (int) ( ceil( ( time() + max( 60, (int) $ttl ) ) / 60 ) * 60 );
	}

	/**
	 * @return array{attachment:int,user:int,expires:int,variant:string}|\WP_Error
	 */
	public static function parse( $token ) {
		$token = (string) $token;
		if ( ! preg_match( '/^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/', $token, $m ) ) {
			return new \WP_Error( 'bad_link', __( 'This link is not valid.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$payload = self::unb64( $m[1] );
		if ( ! hash_equals( self::sign( $payload ), $m[2] ) ) {
			return new \WP_Error( 'bad_link', __( 'This link is not valid.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$p = explode( '.', $payload );
		if ( 4 !== count( $p ) ) {
			return new \WP_Error( 'bad_link', __( 'This link is not valid.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		if ( (int) $p[2] < time() ) {
			return new \WP_Error( 'link_expired', __( 'This link has expired. Reload the page to get a new one.', 'yalla-lms' ), array( 'status' => 410 ) );
		}
		return array(
			'attachment' => (int) $p[0],
			'user'       => (int) $p[1],
			'expires'    => (int) $p[2],
			'variant'    => $p[3],
		);
	}

	private static function sign( $payload ) {
		return self::b64( hash_hmac( 'sha256', $payload, wp_salt( 'secure_auth' ) . 'yalla-media', true ) );
	}

	private static function b64( $s ) {
		return rtrim( strtr( base64_encode( $s ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
	}

	private static function unb64( $s ) {
		return (string) base64_decode( strtr( $s, '-_', '+/' ) ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
	}
}
