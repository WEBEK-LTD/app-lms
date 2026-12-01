<?php
/**
 * Web Push crypto: RFC 8291 test vector, a full round trip with a fresh
 * browser key pair, and the VAPID ES256 JWT.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Notifications\Push_Crypto as C;

final class PushCryptoTest extends TestCase {

	/** SEC1 PEM for a raw P-256 private scalar and its public point. */
	private static function pem( $d, $point ) {
		$der = hex2bin( '30770201010420' ) . $d . hex2bin( 'a00a06082a8648ce3d030107a144034200' ) . $point;
		return "-----BEGIN EC PRIVATE KEY-----\n" . chunk_split( base64_encode( $der ), 64, "\n" ) . "-----END EC PRIVATE KEY-----\n";
	}

	public function test_rfc8291_vector() {
		$as_pem = self::pem( C::b64u_decode( 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' ), C::b64u_decode( 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8' ) );
		$ua_pub = 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4';
		$ua_pem = self::pem( C::b64u_decode( 'q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94' ), C::b64u_decode( $ua_pub ) );
		$auth   = 'BTBZMqHH6r4Tts7J_aSIgg';
		$body   = C::encrypt( 'When I grow up, I want to be a watermelon', $ua_pub, $auth, $as_pem, C::b64u_decode( 'DGv6ra1nlYgDCS1FRnbzlw' ) );
		$this->assertSame( 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN', C::b64u_encode( $body ) );
		$this->assertSame( 'When I grow up, I want to be a watermelon', C::decrypt( $body, $ua_pem, $auth ) );
	}

	public function test_round_trip_with_a_new_subscription() {
		$ua      = C::new_keys();
		$auth    = C::b64u_encode( random_bytes( 16 ) );
		$payload = json_encode( array( 'title' => 'نتيجة الامتحان', 'body' => 'You passed: 92%', 'url' => 'https://academy.example/dashboard/' ) );
		$body    = C::encrypt( $payload, $ua['public'], $auth );
		$this->assertNotNull( $body );
		$this->assertSame( 4096, unpack( 'N', substr( $body, 16, 4 ) )[1] );
		$this->assertSame( 65, ord( $body[20] ) );
		$this->assertSame( $payload, C::decrypt( $body, $ua['private'], $auth ) );
		// Another browser's key can't read it.
		$other = C::new_keys();
		$this->assertNull( C::decrypt( $body, $other['private'], $auth ) );
		// Bad keys are refused.
		$this->assertNull( C::encrypt( 'x', 'short', $auth ) );
	}

	public function test_vapid_jwt() {
		$k   = C::new_keys();
		$jwt = C::vapid_jwt( 'https://fcm.googleapis.com/fcm/send/abc:def', 'mailto:admin@academy.example', $k['private'], 1796083200 );
		$this->assertSame( 3, count( explode( '.', $jwt ) ) );
		$this->assertSame( 64, strlen( C::b64u_decode( explode( '.', $jwt )[2] ) ) );
		$claims = C::verify_es256( $jwt, C::b64u_decode( $k['public'] ) );
		$this->assertSame( 'https://fcm.googleapis.com', $claims['aud'] );
		$this->assertSame( 1796083200 + 43200, $claims['exp'] );
		$this->assertSame( 'mailto:admin@academy.example', $claims['sub'] );
		$other = C::new_keys();
		$this->assertNull( C::verify_es256( $jwt, C::b64u_decode( $other['public'] ) ) );
	}

	public function test_hkdf_rfc5869_case_1() {
		$okm = C::hkdf( hex2bin( '000102030405060708090a0b0c' ), str_repeat( "\x0b", 22 ), hex2bin( 'f0f1f2f3f4f5f6f7f8f9' ), 32 );
		$this->assertSame( '3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf', bin2hex( $okm ) );
	}
}
