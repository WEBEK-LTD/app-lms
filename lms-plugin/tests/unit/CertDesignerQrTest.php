<?php
/**
 * Certificate designer: the QR encoder (qr/class-qr.php). Every matrix is
 * compared with the one the bundled reference encoder (assets/vendor/qrcode)
 * makes for the same text and mask, at error correction level M.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use Yalla\CertDesigner\Qr\Qr;

require_once YALLA_LMS_DIR . 'includes/cert-designer/qr/class-qr.php';

final class CertDesignerQrTest extends TestCase {

	/**
	 * Text, modules per side, and the first 16 hex digits of the SHA-1 of the
	 * matrix rows ("1" dark, "0" light) for masks 0 to 7, from the reference encoder.
	 */
	public static function vectors() {
		return array(
			array( 'https://example.com/certificate/YL-2026-00001/', 33, array( '39b53e6201f01f0f', 'b97927a2ef25f5a3', '98c53f0f5caa013d', '777d9710339a3f44', '39970f4a00b929ac', '5e159454451c7576', 'fb71c1222de2f2f0', 'a3600e6379da4681' ) ),
			array( 'A', 21, array( 'f53efe8c20ad02cc', 'eec72a6c30b74fba', '2182d05b5ae25cfc', '444d3cd9b5a3fc15', '2e938cc0ac4ab12f', 'a663707a52410f43', '8a3ff23f69b061c2', 'dca4c207f4df3e3b' ) ),
			array( 'CD test 0123456789 abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ https://example.org/verify?code=YL-2026-00042&x=1', 45, array( '6daa7f70c4160d8f', '7a7635cf68e956a0', 'f5bda3b1273245fc', '75983e9bb5c09603', '648292eda27dcde5', '7e7fa2c508d389f9', '0eb07fe47eb3f8ed', 'ccc6a25e8feb3bf4' ) ),
			array( str_repeat( 'x', 150 ), 49, array( 'e0dbc1c09c715e65', '5e418ae143473e62', '317e2540eb3f5f3f', '2b586605b804a874', 'dfdf935e3dc7bcdb', '885bf6799bcb53d0', '182111d644c84220', '31acbb9f8b7e85e5' ) ),
			array( str_repeat( 'y', 200 ), 57, array( '7fdb75b5ead8bd5c', 'eeac1fc5360c23c4', '2378337dafa5cbf5', '9d7afeaeefac91ca', '9fef82d108e81d83', '786210d7a86cd116', '793df8ce53eb8e86', '04f13632fb9f7572' ) ),
			array( str_repeat( 'z', 213 ), 57, array( '9580f02d1e4e78e4', '026e415497f245fc', 'd2e4b6987cdd1908', '57d2e0755643d533', '8a8d4e079e33ce81', 'd748dfa4c79111ce', '5bd2c29833cc5e32', 'b2b9b718071a7604' ) ),
			array( 'Hello, World! 1234', 25, array( '432bb331c120cfca', 'eb8385f4517478cb', 'ff86c690bfc7af41', 'bbde0d4f02772407', '9818adb6e27932c0', 'e17925b43cb853d1', 'a05a017e780b0ea3', 'e42edbd2a3749971' ) ),
		);
	}

	private static function sig( Qr $q ) {
		$s = '';
		foreach ( $q->modules() as $row ) {
			foreach ( $row as $c ) {
				$s .= $c ? '1' : '0';
			}
		}
		return substr( sha1( $s ), 0, 16 );
	}

	public function test_every_mask_matches_the_reference_encoder() {
		foreach ( self::vectors() as $v ) {
			foreach ( $v[2] as $mask => $want ) {
				$q = Qr::encode( $v[0], $mask );
				$this->assertNotNull( $q );
				$this->assertSame( $v[1], $q->size(), 'size for ' . strlen( $v[0] ) . ' bytes' );
				$this->assertSame( $want, self::sig( $q ), 'mask ' . $mask . ' for ' . strlen( $v[0] ) . ' bytes' );
			}
		}
	}

	public function test_the_chosen_mask_has_the_lowest_penalty() {
		foreach ( self::vectors() as $v ) {
			$best = Qr::encode( $v[0] );
			for ( $m = 0; $m < 8; $m++ ) {
				$this->assertLessThanOrEqual( Qr::encode( $v[0], $m )->penalty(), $best->penalty() );
			}
		}
	}

	public function test_finder_patterns_sit_in_three_corners() {
		$q = Qr::encode( 'https://example.com/certificate/YL-2026-00001/' );
		$n = $q->size();
		foreach ( array( array( 0, 0 ), array( 0, $n - 7 ), array( $n - 7, 0 ) ) as $o ) {
			for ( $i = 0; $i < 7; $i++ ) {
				$this->assertTrue( $q->dark( $o[0], $o[1] + $i ) );
				$this->assertTrue( $q->dark( $o[0] + 6, $o[1] + $i ) );
				$this->assertTrue( $q->dark( $o[0] + $i, $o[1] ) );
			}
			$this->assertFalse( $q->dark( $o[0] + 1, $o[1] + 1 ) );
			$this->assertTrue( $q->dark( $o[0] + 3, $o[1] + 3 ) );
		}
	}

	public function test_utf8_text_is_encoded_as_bytes() {
		$q = Qr::encode( 'شهادة' );
		$this->assertSame( 21, $q->size() );
	}

	public function test_too_long_text_gives_nothing() {
		$this->assertNotNull( Qr::encode( str_repeat( 'a', 213 ) ) );
		$this->assertNull( Qr::encode( str_repeat( 'a', 214 ) ) );
		$this->assertSame( '', Qr::svg( str_repeat( 'a', 214 ) ) );
	}

	public function test_svg_is_a_vector_drawing_of_the_dark_modules() {
		$svg = Qr::svg( 'CD test', '#112233', '' );
		$this->assertStringStartsWith( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 29"', $svg );
		$this->assertStringContainsString( 'fill="#112233"', $svg );
		$this->assertStringNotContainsString( '<rect', $svg );
		$this->assertStringNotContainsString( '<image', $svg );
		// An unsafe colour falls back to black.
		$this->assertStringContainsString( 'fill="#000000"', Qr::svg( 'CD test', 'red"/><script>' ) );
		// Run-length path covers exactly the dark modules.
		$q    = Qr::encode( 'CD test' );
		$dark = 0;
		foreach ( $q->modules() as $row ) {
			$dark += count( array_filter( $row ) );
		}
		$sum = 0;
		foreach ( $q->runs() as $r ) {
			$sum += $r[2];
		}
		$this->assertSame( $dark, $sum );
	}
}
