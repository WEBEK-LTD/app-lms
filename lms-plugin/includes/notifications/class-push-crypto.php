<?php
/**
 * Web Push crypto with PHP's OpenSSL only (no libraries):
 *
 * - VAPID keys: an ECDSA P-256 key pair, the public key sent to browsers as the
 *   65-byte uncompressed point (base64url).
 * - VAPID JWT (RFC 8292): ES256 over { aud, exp, sub }, the DER signature turned
 *   into the 64-byte R || S form JWS uses.
 * - Payload encryption (RFC 8291 with RFC 8188 "aes128gcm"): ECDH with the
 *   browser's p256dh key through openssl_pkey_derive(), HKDF-SHA-256 written
 *   here, AES-128-GCM, a single record.
 *
 * Pure functions, so they are unit tested without WordPress.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Notifications;

defined( 'ABSPATH' ) || exit;

final class Push_Crypto {

	/** DER prefix of a P-256 SubjectPublicKeyInfo, before the 65-byte point. */
	const P256_SPKI = '3059301306072a8648ce3d020106082a8648ce3d030107034200';

	/** Record size in the aes128gcm header. */
	const RECORD_SIZE = 4096;

	/* ------------------------------------------------------------ encoding */

	public static function b64u_encode( $bin ) {
		return rtrim( strtr( base64_encode( (string) $bin ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
	}

	public static function b64u_decode( $text ) {
		$text = strtr( trim( (string) $text ), '-_', '+/' );
		$pad  = strlen( $text ) % 4;
		if ( $pad ) {
			$text .= str_repeat( '=', 4 - $pad );
		}
		$bin = base64_decode( $text, true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
		return false === $bin ? '' : $bin;
	}

	/* ---------------------------------------------------------------- keys */

	/**
	 * A new P-256 key pair.
	 *
	 * @return array{private: string, public: string} PEM private key and the base64url public point.
	 */
	public static function new_keys() {
		$key = openssl_pkey_new(
			array(
				'private_key_type' => OPENSSL_KEYTYPE_EC,
				'curve_name'       => 'prime256v1',
			)
		);
		if ( ! $key ) {
			return array(
				'private' => '',
				'public'  => '',
			);
		}
		$pem = '';
		openssl_pkey_export( $key, $pem );
		return array(
			'private' => $pem,
			'public'  => self::b64u_encode( self::public_point( $key ) ),
		);
	}

	/**
	 * The 65-byte uncompressed point (0x04 || X || Y) of an EC key.
	 *
	 * @param mixed $key Key resource / object or PEM.
	 * @return string
	 */
	public static function public_point( $key ) {
		if ( is_string( $key ) ) {
			$key = openssl_pkey_get_private( $key );
		}
		$d = $key ? openssl_pkey_get_details( $key ) : false;
		if ( ! $d || empty( $d['ec']['x'] ) ) {
			return '';
		}
		return "\x04" . str_pad( $d['ec']['x'], 32, "\0", STR_PAD_LEFT ) . str_pad( $d['ec']['y'], 32, "\0", STR_PAD_LEFT );
	}

	/**
	 * PEM public key for a 65-byte uncompressed P-256 point.
	 *
	 * @param string $point Raw point.
	 * @return string
	 */
	public static function point_to_pem( $point ) {
		if ( 65 !== strlen( (string) $point ) || "\x04" !== $point[0] ) {
			return '';
		}
		$der = hex2bin( self::P256_SPKI ) . $point;
		return "-----BEGIN PUBLIC KEY-----\n" . chunk_split( base64_encode( $der ), 64, "\n" ) . "-----END PUBLIC KEY-----\n"; // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
	}

	/* ---------------------------------------------------------------- HKDF */

	/**
	 * HKDF-SHA-256 extract and expand (RFC 5869), for outputs up to 32 bytes.
	 *
	 * @param string $salt   Salt.
	 * @param string $ikm    Input keying material.
	 * @param string $info   Context.
	 * @param int    $length Bytes wanted (at most 32).
	 * @return string
	 */
	public static function hkdf( $salt, $ikm, $info, $length ) {
		$prk = hash_hmac( 'sha256', $ikm, $salt, true );
		return self::hkdf_expand( $prk, $info, $length );
	}

	/** HKDF expand: T(1) || T(2) ... cut to $length. */
	public static function hkdf_expand( $prk, $info, $length ) {
		$out    = '';
		$prev   = '';
		$rounds = (int) ceil( $length / 32 );
		for ( $i = 1; $i <= $rounds; $i++ ) {
			$prev = hash_hmac( 'sha256', $prev . $info . chr( $i ), $prk, true );
			$out .= $prev;
		}
		return substr( $out, 0, $length );
	}

	/* ---------------------------------------------------------------- ECDH */

	/**
	 * The ECDH shared secret of our private key and their public point.
	 *
	 * @param string $private_pem Our private key.
	 * @param string $their_point Their 65-byte public point.
	 * @return string 32 bytes, or '' when OpenSSL can't do it.
	 */
	public static function ecdh( $private_pem, $their_point ) {
		$pub  = openssl_pkey_get_public( self::point_to_pem( $their_point ) );
		$priv = openssl_pkey_get_private( $private_pem );
		if ( ! $pub || ! $priv || ! function_exists( 'openssl_pkey_derive' ) ) {
			return '';
		}
		$secret = openssl_pkey_derive( $pub, $priv, 32 );
		return false === $secret ? '' : str_pad( $secret, 32, "\0", STR_PAD_LEFT );
	}

	/* ----------------------------------------------------------- aes128gcm */

	/**
	 * Encrypts a push message for one subscription (RFC 8291).
	 *
	 * @param string      $payload  Plain text (JSON) to send.
	 * @param string      $p256dh   The subscription's p256dh key (base64url).
	 * @param string      $auth     The subscription's auth secret (base64url).
	 * @param string|null $as_pem   Sender's one-time private key (PEM); a new one when null.
	 * @param string|null $salt     16 random bytes; new ones when null.
	 * @return string|null The request body, or null when the keys are unusable.
	 */
	public static function encrypt( $payload, $p256dh, $auth, $as_pem = null, $salt = null ) {
		$ua_public = self::b64u_decode( $p256dh );
		$secret    = self::b64u_decode( $auth );
		if ( 65 !== strlen( $ua_public ) || strlen( $secret ) < 16 ) {
			return null;
		}
		if ( null === $as_pem ) {
			$keys   = self::new_keys();
			$as_pem = $keys['private'];
		}
		$as_public = self::public_point( $as_pem );
		$ecdh      = self::ecdh( $as_pem, $ua_public );
		if ( '' === $ecdh || '' === $as_public ) {
			return null;
		}
		$salt = null === $salt ? random_bytes( 16 ) : $salt;

		// RFC 8291 §3.4: IKM from the ECDH secret and the auth secret.
		$ikm = self::hkdf( $secret, $ecdh, "WebPush: info\0" . $ua_public . $as_public, 32 );
		// RFC 8188 §2.2: content key and nonce from the salt.
		$prk   = hash_hmac( 'sha256', $ikm, $salt, true );
		$cek   = self::hkdf_expand( $prk, "Content-Encoding: aes128gcm\0", 16 );
		$nonce = self::hkdf_expand( $prk, "Content-Encoding: nonce\0", 12 );

		// One record: the text, then the 0x02 "last record" delimiter.
		$tag    = '';
		$cipher = openssl_encrypt( $payload . "\x02", 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, $tag, '', 16 );
		if ( false === $cipher ) {
			return null;
		}
		$header = $salt . pack( 'N', self::RECORD_SIZE ) . chr( strlen( $as_public ) ) . $as_public;
		return $header . $cipher . $tag;
	}

	/**
	 * Decrypts a push message as the browser would (for tests and diagnostics).
	 *
	 * @param string $body        Request body.
	 * @param string $ua_pem      The browser's private key (PEM).
	 * @param string $auth        The auth secret (base64url).
	 * @return string|null Plain text, or null when it doesn't decrypt.
	 */
	public static function decrypt( $body, $ua_pem, $auth ) {
		if ( strlen( $body ) < 21 ) {
			return null;
		}
		$salt      = substr( $body, 0, 16 );
		$idlen     = ord( $body[20] );
		$as_public = substr( $body, 21, $idlen );
		$data      = substr( $body, 21 + $idlen );
		$ua_public = self::public_point( $ua_pem );
		$ecdh      = self::ecdh( $ua_pem, $as_public );
		if ( '' === $ecdh || strlen( $data ) < 17 ) {
			return null;
		}
		$ikm   = self::hkdf( self::b64u_decode( $auth ), $ecdh, "WebPush: info\0" . $ua_public . $as_public, 32 );
		$prk   = hash_hmac( 'sha256', $ikm, $salt, true );
		$cek   = self::hkdf_expand( $prk, "Content-Encoding: aes128gcm\0", 16 );
		$nonce = self::hkdf_expand( $prk, "Content-Encoding: nonce\0", 12 );
		$plain = openssl_decrypt( substr( $data, 0, -16 ), 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, substr( $data, -16 ) );
		if ( false === $plain ) {
			return null;
		}
		$plain = rtrim( $plain, "\0" );
		return "\x02" === substr( $plain, -1 ) ? substr( $plain, 0, -1 ) : null;
	}

	/* ---------------------------------------------------------------- JWT */

	/**
	 * A signed ES256 JWT.
	 *
	 * @param array  $claims      Claims.
	 * @param string $private_pem P-256 private key.
	 * @return string '' when signing fails.
	 */
	public static function jwt_es256( array $claims, $private_pem ) {
		$head = self::b64u_encode(
			(string) json_encode( // phpcs:ignore WordPress.WP.AlternativeFunctions -- runs without WordPress in the unit tests.
				array(
					'typ' => 'JWT',
					'alg' => 'ES256',
				)
			)
		); // phpcs:ignore WordPress.WP.AlternativeFunctions
		$body = self::b64u_encode( (string) json_encode( $claims, JSON_UNESCAPED_SLASHES ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		$der  = '';
		$key  = openssl_pkey_get_private( $private_pem );
		if ( ! $key || ! openssl_sign( $head . '.' . $body, $der, $key, OPENSSL_ALGO_SHA256 ) ) {
			return '';
		}
		$raw = self::der_to_raw( $der );
		return '' === $raw ? '' : $head . '.' . $body . '.' . self::b64u_encode( $raw );
	}

	/**
	 * The VAPID JWT for one push service.
	 *
	 * @param string $endpoint    Subscription endpoint.
	 * @param string $subject     mailto: or https: contact.
	 * @param string $private_pem VAPID private key.
	 * @param int    $now         Unix time.
	 * @return string
	 */
	public static function vapid_jwt( $endpoint, $subject, $private_pem, $now ) {
		$p = parse_url( (string) $endpoint ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		if ( empty( $p['scheme'] ) || empty( $p['host'] ) ) {
			return '';
		}
		$aud = $p['scheme'] . '://' . $p['host'] . ( isset( $p['port'] ) ? ':' . $p['port'] : '' );
		return self::jwt_es256(
			array(
				'aud' => $aud,
				'exp' => (int) $now + 12 * 3600,
				'sub' => (string) $subject,
			),
			$private_pem
		);
	}

	/**
	 * Checks an ES256 JWT with a public point (tests and diagnostics).
	 *
	 * @param string $jwt   Token.
	 * @param string $point 65-byte public point.
	 * @return array|null Claims when the signature is good.
	 */
	public static function verify_es256( $jwt, $point ) {
		$parts = explode( '.', (string) $jwt );
		if ( 3 !== count( $parts ) ) {
			return null;
		}
		$der = self::raw_to_der( self::b64u_decode( $parts[2] ) );
		$pub = openssl_pkey_get_public( self::point_to_pem( $point ) );
		if ( ! $pub || 1 !== openssl_verify( $parts[0] . '.' . $parts[1], $der, $pub, OPENSSL_ALGO_SHA256 ) ) {
			return null;
		}
		$claims = json_decode( self::b64u_decode( $parts[1] ), true );
		return is_array( $claims ) ? $claims : null;
	}

	/**
	 * DER ECDSA signature (SEQUENCE { INTEGER r, INTEGER s }) to 64-byte R || S.
	 *
	 * @param string $der Signature.
	 * @return string
	 */
	public static function der_to_raw( $der ) {
		$pos = 0;
		if ( strlen( $der ) < 8 || "\x30" !== $der[ $pos++ ] ) {
			return '';
		}
		$len = ord( $der[ $pos++ ] );
		if ( $len & 0x80 ) {
			$pos += $len & 0x7f;
		}
		$out = '';
		for ( $i = 0; $i < 2; $i++ ) {
			if ( ! isset( $der[ $pos ] ) || "\x02" !== $der[ $pos++ ] ) {
				return '';
			}
			$n    = ord( $der[ $pos++ ] );
			$int  = substr( $der, $pos, $n );
			$pos += $n;
			$int  = ltrim( $int, "\0" );
			if ( strlen( $int ) > 32 ) {
				return '';
			}
			$out .= str_pad( $int, 32, "\0", STR_PAD_LEFT );
		}
		return $out;
	}

	/** 64-byte R || S to a DER ECDSA signature. */
	public static function raw_to_der( $raw ) {
		if ( 64 !== strlen( (string) $raw ) ) {
			return '';
		}
		$int = function ( $bytes ) {
			$bytes = ltrim( $bytes, "\0" );
			if ( '' === $bytes || ord( $bytes[0] ) > 0x7f ) {
				$bytes = "\0" . $bytes;
			}
			return "\x02" . chr( strlen( $bytes ) ) . $bytes;
		};
		$seq = $int( substr( $raw, 0, 32 ) ) . $int( substr( $raw, 32 ) );
		return "\x30" . chr( strlen( $seq ) ) . $seq;
	}
}
