<?php
/**
 * Small JSON Web Token helpers written with PHP's openssl, for Sign in with Apple:
 *   - ES256 signing (the client secret JWT, signed with the .p8 key);
 *   - RS256 verification of an id_token against a JWKS key (n, e).
 *
 * No Composer dependency. Pure functions, unit tested.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

defined( 'ABSPATH' ) || exit;

final class Jwt {

	/**
	 * JSON for a JWT segment (wp_json_encode when WordPress is loaded).
	 *
	 * @param mixed $data Data.
	 * @return string
	 */
	private static function json( $data ) {
		return (string) ( function_exists( 'wp_json_encode' ) ? wp_json_encode( $data, JSON_UNESCAPED_SLASHES ) : json_encode( $data, JSON_UNESCAPED_SLASHES ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.json_encode_json_encode -- unit tests run without WordPress.
	}

	public static function b64url( $bin ) {
		return rtrim( strtr( base64_encode( (string) $bin ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- JWT encoding.
	}

	public static function b64url_decode( $text ) {
		$text = strtr( (string) $text, '-_', '+/' );
		$pad  = strlen( $text ) % 4;
		if ( $pad ) {
			$text .= str_repeat( '=', 4 - $pad );
		}
		$out = base64_decode( $text, true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- JWT decoding.
		return false === $out ? '' : $out;
	}

	/**
	 * Signs claims with ES256 (ECDSA P-256 + SHA-256).
	 *
	 * @param array  $claims Payload.
	 * @param string $pem    EC private key (PEM, e.g. Apple's .p8 file).
	 * @param string $kid    Key ID for the header.
	 * @return string|false JWT, or false when the key can't be read.
	 */
	public static function sign_es256( array $claims, $pem, $kid ) {
		$key = openssl_pkey_get_private( self::normalize_pem( $pem ) );
		if ( ! $key ) {
			return false;
		}
		$head  = self::b64url(
			self::json(
				array(
					'alg' => 'ES256',
					'kid' => (string) $kid,
					'typ' => 'JWT',
				)
			)
		);
		$body  = self::b64url( self::json( $claims ) );
		$input = $head . '.' . $body;
		$der   = '';
		if ( ! openssl_sign( $input, $der, $key, OPENSSL_ALGO_SHA256 ) ) {
			return false;
		}
		$raw = self::der_to_raw( $der, 32 );
		return false === $raw ? false : $input . '.' . self::b64url( $raw );
	}

	/**
	 * A pasted key file with its line breaks lost (one line) put back into PEM shape.
	 *
	 * @param string $pem Key text.
	 * @return string
	 */
	public static function normalize_pem( $pem ) {
		$pem = trim( str_replace( "\r", '', (string) $pem ) );
		if ( preg_match( '/-----BEGIN ([A-Z ]+)-----(.+?)-----END \1-----/s', $pem, $m ) ) {
			$body = preg_replace( '/\s+/', '', $m[2] );
			return '-----BEGIN ' . $m[1] . "-----\n" . chunk_split( $body, 64, "\n" ) . '-----END ' . $m[1] . "-----\n";
		}
		return $pem;
	}

	/**
	 * ECDSA signature: DER SEQUENCE { INTEGER r, INTEGER s } to raw r||s (JWS form).
	 *
	 * @param string $der  DER signature.
	 * @param int    $size Bytes per number (32 for P-256).
	 * @return string|false
	 */
	public static function der_to_raw( $der, $size = 32 ) {
		$pos = 0;
		$len = strlen( $der );
		if ( $len < 8 || "\x30" !== $der[0] ) {
			return false;
		}
		$pos = 2;
		if ( ord( $der[1] ) & 0x80 ) {
			$pos += ord( $der[1] ) & 0x7f;
		}
		$out = '';
		for ( $i = 0; $i < 2; $i++ ) {
			if ( $pos + 2 > $len || "\x02" !== $der[ $pos ] ) {
				return false;
			}
			$n    = ord( $der[ $pos + 1 ] );
			$int  = substr( $der, $pos + 2, $n );
			$pos += 2 + $n;
			$int  = ltrim( $int, "\x00" );
			if ( strlen( $int ) > $size ) {
				return false;
			}
			$out .= str_pad( $int, $size, "\x00", STR_PAD_LEFT );
		}
		return $out;
	}

	/**
	 * Raw r||s back to DER (for checking an ES256 signature with openssl_verify).
	 *
	 * @param string $raw Raw signature.
	 * @return string
	 */
	public static function raw_to_der( $raw ) {
		$half = (int) ( strlen( $raw ) / 2 );
		$seq  = '';
		foreach ( array( substr( $raw, 0, $half ), substr( $raw, $half ) ) as $int ) {
			$int = ltrim( $int, "\x00" );
			if ( '' === $int || ord( $int[0] ) > 0x7f ) {
				$int = "\x00" . $int;
			}
			$seq .= "\x02" . self::der_len( strlen( $int ) ) . $int;
		}
		return "\x30" . self::der_len( strlen( $seq ) ) . $seq;
	}

	private static function der_len( $n ) {
		if ( $n < 0x80 ) {
			return chr( $n );
		}
		$bytes = ltrim( pack( 'N', $n ), "\x00" );
		return chr( 0x80 | strlen( $bytes ) ) . $bytes;
	}

	/**
	 * An RSA public key in PEM from a JWK's modulus and exponent (base64url).
	 *
	 * @param string $n Modulus.
	 * @param string $e Exponent.
	 * @return string PEM ("BEGIN PUBLIC KEY").
	 */
	public static function rsa_pem( $n, $e ) {
		$int  = function ( $bin ) {
			$bin = ltrim( $bin, "\x00" );
			if ( '' === $bin || ord( $bin[0] ) > 0x7f ) {
				$bin = "\x00" . $bin;
			}
			return "\x02" . self::der_len( strlen( $bin ) ) . $bin;
		};
		$rsa  = $int( self::b64url_decode( $n ) ) . $int( self::b64url_decode( $e ) );
		$rsa  = "\x30" . self::der_len( strlen( $rsa ) ) . $rsa;
		$bits = "\x03" . self::der_len( strlen( $rsa ) + 1 ) . "\x00" . $rsa;
		// The AlgorithmIdentifier for rsaEncryption (OID 1.2.840.113549.1.1.1) with no parameters.
		$alg  = "\x30\x0d\x06\x09\x2a\x86\x48\x86\xf7\x0d\x01\x01\x01\x05\x00";
		$spki = "\x30" . self::der_len( strlen( $alg . $bits ) ) . $alg . $bits;
		return "-----BEGIN PUBLIC KEY-----\n" . chunk_split( base64_encode( $spki ), 64, "\n" ) . "-----END PUBLIC KEY-----\n"; // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- PEM.
	}

	/**
	 * Splits a JWT without checking it.
	 *
	 * @param string $jwt Token.
	 * @return array|false [ header, claims, signing input, signature ]
	 */
	public static function parse( $jwt ) {
		$parts = explode( '.', (string) $jwt );
		if ( 3 !== count( $parts ) ) {
			return false;
		}
		$head   = json_decode( self::b64url_decode( $parts[0] ), true );
		$claims = json_decode( self::b64url_decode( $parts[1] ), true );
		if ( ! is_array( $head ) || ! is_array( $claims ) ) {
			return false;
		}
		return array( $head, $claims, $parts[0] . '.' . $parts[1], self::b64url_decode( $parts[2] ) );
	}

	/**
	 * Verifies an RS256 id_token against a JSON Web Key Set and checks its claims.
	 *
	 * @param string $jwt      Token.
	 * @param array  $jwks     { keys: [ { kid, kty, alg, n, e } ] }.
	 * @param string $issuer   Expected iss.
	 * @param string $audience Expected aud.
	 * @param int    $now      Time (for tests).
	 * @param int    $leeway   Seconds of clock skew allowed.
	 * @return array|string Claims, or an error code: format, alg, kid, signature, iss, aud, exp.
	 */
	public static function verify_rs256( $jwt, array $jwks, $issuer, $audience, $now = 0, $leeway = 60 ) {
		$now = $now ? (int) $now : time();
		$p   = self::parse( $jwt );
		if ( ! $p ) {
			return 'format';
		}
		list( $head, $claims, $input, $sig ) = $p;
		if ( ! isset( $head['alg'] ) || 'RS256' !== $head['alg'] ) {
			return 'alg';
		}
		$jwk = null;
		foreach ( isset( $jwks['keys'] ) ? (array) $jwks['keys'] : array() as $k ) {
			if ( is_array( $k ) && isset( $k['kid'], $k['n'], $k['e'] ) && ( $head['kid'] ?? '' ) === $k['kid'] && ( ! isset( $k['kty'] ) || 'RSA' === $k['kty'] ) ) {
				$jwk = $k;
			}
		}
		if ( ! $jwk ) {
			return 'kid';
		}
		$key = openssl_pkey_get_public( self::rsa_pem( $jwk['n'], $jwk['e'] ) );
		if ( ! $key || 1 !== openssl_verify( $input, $sig, $key, OPENSSL_ALGO_SHA256 ) ) {
			return 'signature';
		}
		if ( ( $claims['iss'] ?? '' ) !== $issuer ) {
			return 'iss';
		}
		$aud = isset( $claims['aud'] ) ? (array) $claims['aud'] : array();
		if ( ! in_array( $audience, $aud, true ) ) {
			return 'aud';
		}
		if ( ! isset( $claims['exp'] ) || (int) $claims['exp'] + $leeway < $now ) {
			return 'exp';
		}
		return $claims;
	}
}
