<?php
/**
 * Certificate codes (includes/cert-designer/class-codes.php): every code ends
 * with a random part of 12 Crockford base32 characters, and only such codes
 * count as public. Also the designer's file_of() refusing other hosts and
 * encoded "..".
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use Yalla\CertDesigner\Codes;

require_once YALLA_LMS_DIR . 'includes/cert-designer/class-codes.php';

final class CertCodesTest extends TestCase {

	public function test_secret_is_12_crockford_characters() {
		$seen = array();
		for ( $i = 0; $i < 200; $i++ ) {
			$s = Codes::secret();
			$this->assertSame( 12, strlen( $s ) );
			$this->assertMatchesRegularExpression( '/^[0-9A-HJKMNP-TV-Z]{12}$/', $s );
			$seen[ $s ] = true;
		}
		$this->assertCount( 200, $seen, 'Random parts repeat.' );
	}

	public function test_make_keeps_the_readable_start_and_adds_the_random_part() {
		$c = Codes::make( 'YL-2026-00042' );
		$this->assertMatchesRegularExpression( '/^YL-2026-00042-[0-9A-HJKMNP-TV-Z]{12}$/', $c );
		$this->assertTrue( Codes::is_strong( $c ) );

		$this->assertMatchesRegularExpression( '/^[0-9A-HJKMNP-TV-Z]{12}$/', Codes::make( '' ) );
		$this->assertMatchesRegularExpression( '/^YE-2026-[0-9A-HJKMNP-TV-Z]{12}$/', Codes::make( 'ye-2026--' ) );
		// Long formats: the start is cut so the whole code fits the 40-character column.
		$long = Codes::make( str_repeat( 'A', 60 ) );
		$this->assertLessThanOrEqual( 40, strlen( $long ) );
		$this->assertTrue( Codes::is_strong( $long ) );
	}

	public function test_old_codes_are_not_strong() {
		foreach ( array( 'YL-2026-00001', 'YE-2026-00042', 'YL-2026-00001-AB12', 'YL-2026-1234567890', '', 'YL-OOOOOOOOOOOO', 'YL-IIIIIIIIIIII' ) as $c ) {
			$this->assertFalse( Codes::is_strong( $c ), $c );
		}
		$this->assertTrue( Codes::is_strong( 'yl-2026-00001-7kq4m9x2b8tz' ), 'Case does not matter.' );
	}

	public function test_clean() {
		$this->assertSame( 'YL-2026-00001SCRIPT', Codes::clean( " yl-2026-00001\n<script>" ) );
		$this->assertSame( 64, strlen( Codes::clean( str_repeat( 'a', 200 ) ) ) );
	}

	public function test_file_of_refuses_other_hosts_and_encoded_dots() {
		if ( ! function_exists( 'wp_get_upload_dir' ) || ! function_exists( 'content_url' ) ) {
			$this->markTestSkipped( 'Needs WordPress.' );
		}
		require_once YALLA_LMS_DIR . 'includes/cert-designer/render/class-renderer.php';
		$r = '\\Yalla\\CertDesigner\\Render\\Renderer';
		$this->assertSame( '', $r::file_of( 'https://evil.example/wp-content/uploads/a.png' ) );
		$this->assertSame( '', $r::file_of( content_url( '/uploads/%2e%2e/%2e%2e/wp-config.png' ) ) );
		$this->assertSame( '', $r::file_of( content_url( '/uploads/..%2f..%2fx.png' ) ) );
	}
}
