<?php
/**
 * ES256 signing (Apple client secret) and RS256 id_token checks (Apple JWKS).
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Auth\Jwt;

final class JwtTest extends TestCase {

	private static function ec_key() {
		$k = openssl_pkey_new(
			array(
				'private_key_type' => OPENSSL_KEYTYPE_EC,
				'curve_name'       => 'prime256v1',
			)
		);
		openssl_pkey_export( $k, $pem );
		return array( $pem, openssl_pkey_get_details( $k )['key'] );
	}

	private static function rsa_key() {
		$k = openssl_pkey_new(
			array(
				'private_key_type' => OPENSSL_KEYTYPE_RSA,
				'private_key_bits' => 2048,
			)
		);
		$d = openssl_pkey_get_details( $k );
		return array(
			$k,
			array(
				'kid' => 'TEST1',
				'kty' => 'RSA',
				'alg' => 'RS256',
				'n'   => Jwt::b64url( $d['rsa']['n'] ),
				'e'   => Jwt::b64url( $d['rsa']['e'] ),
			),
		);
	}

	private static function rs256( $priv, array $claims, $kid = 'TEST1' ) {
		$in = Jwt::b64url( json_encode( array( 'alg' => 'RS256', 'kid' => $kid ) ) ) . '.' . Jwt::b64url( json_encode( $claims ) );
		openssl_sign( $in, $sig, $priv, OPENSSL_ALGO_SHA256 );
		return $in . '.' . Jwt::b64url( $sig );
	}

	public function test_es256_signature_verifies_with_the_public_key() {
		list( $pem, $pub ) = self::ec_key();
		$jwt               = Jwt::sign_es256( array( 'iss' => 'TEAMID1234', 'sub' => 'com.example.signin' ), $pem, 'KEY123' );
		$this->assertIsString( $jwt );
		list( $head, $claims, $input, $raw ) = Jwt::parse( $jwt );
		$this->assertSame( 'ES256', $head['alg'] );
		$this->assertSame( 'KEY123', $head['kid'] );
		$this->assertSame( 'TEAMID1234', $claims['iss'] );
		$this->assertSame( 64, strlen( $raw ) );
		$this->assertSame( 1, openssl_verify( $input, Jwt::raw_to_der( $raw ), $pub, OPENSSL_ALGO_SHA256 ) );
	}

	public function test_es256_accepts_a_key_pasted_on_one_line() {
		list( $pem ) = self::ec_key();
		$this->assertIsString( Jwt::sign_es256( array( 'a' => 1 ), str_replace( "\n", ' ', $pem ), 'K' ) );
	}

	public function test_es256_with_a_bad_key_fails() {
		$this->assertFalse( Jwt::sign_es256( array( 'a' => 1 ), 'not a key', 'K' ) );
	}

	public function test_der_raw_round_trip() {
		for ( $i = 0; $i < 20; $i++ ) {
			$raw = random_bytes( 64 );
			$this->assertSame( $raw, Jwt::der_to_raw( Jwt::raw_to_der( $raw ), 32 ) );
		}
	}

	public function test_rs256_valid_token() {
		list( $priv, $jwk ) = self::rsa_key();
		$now                = 1800000000;
		$jwt                = self::rs256(
			$priv,
			array(
				'iss' => 'https://appleid.apple.com',
				'aud' => 'com.example.signin',
				'exp' => $now + 600,
				'sub' => '001.abc',
			)
		);
		$c = Jwt::verify_rs256( $jwt, array( 'keys' => array( $jwk ) ), 'https://appleid.apple.com', 'com.example.signin', $now );
		$this->assertIsArray( $c );
		$this->assertSame( '001.abc', $c['sub'] );
	}

	public function test_rs256_rejections() {
		list( $priv, $jwk ) = self::rsa_key();
		list( $other )      = self::rsa_key();
		$now                = 1800000000;
		$ok                 = array(
			'iss' => 'https://appleid.apple.com',
			'aud' => 'com.example.signin',
			'exp' => $now + 600,
		);
		$jwks               = array( 'keys' => array( $jwk ) );
		$this->assertSame( 'signature', Jwt::verify_rs256( self::rs256( $other, $ok ), $jwks, $ok['iss'], $ok['aud'], $now ) );
		$this->assertSame( 'kid', Jwt::verify_rs256( self::rs256( $priv, $ok, 'NOPE' ), $jwks, $ok['iss'], $ok['aud'], $now ) );
		$this->assertSame( 'aud', Jwt::verify_rs256( self::rs256( $priv, array( 'aud' => 'x' ) + $ok ), $jwks, $ok['iss'], $ok['aud'], $now ) );
		$this->assertSame( 'iss', Jwt::verify_rs256( self::rs256( $priv, array( 'iss' => 'https://evil' ) + $ok ), $jwks, $ok['iss'], $ok['aud'], $now ) );
		$this->assertSame( 'exp', Jwt::verify_rs256( self::rs256( $priv, array( 'exp' => $now - 3600 ) + $ok ), $jwks, $ok['iss'], $ok['aud'], $now ) );
		$this->assertSame( 'format', Jwt::verify_rs256( 'abc', $jwks, $ok['iss'], $ok['aud'], $now ) );
		$tampered = explode( '.', self::rs256( $priv, $ok ) );
		$tampered[1] = Jwt::b64url( json_encode( array( 'sub' => 'admin' ) + $ok ) );
		$this->assertSame( 'signature', Jwt::verify_rs256( implode( '.', $tampered ), $jwks, $ok['iss'], $ok['aud'], $now ) );
	}
}
