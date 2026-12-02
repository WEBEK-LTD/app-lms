<?php
/**
 * Yalla theme helpers: the exchange-rate field, the second currency line and
 * the hidden fields that keep GET forms working with Plain permalinks.
 * Skipped when the theme is not next to the plugin.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;

final class ThemeHelpersTest extends TestCase {

	/** Theme mods the stubbed get_theme_mod() returns. */
	public static $mods = array();

	public static function setUpBeforeClass(): void {
		require_once __DIR__ . '/theme-stubs.php';
		$dir = yalla_test_theme_dir();
		if ( '' === $dir || ! is_readable( $dir . 'inc/helpers.php' ) ) {
			return;
		}
		if ( ! defined( 'YALLA_THEME_DIR' ) ) {
			define( 'YALLA_THEME_DIR', $dir );
		}
		require_once __DIR__ . '/theme-stubs.php';
		require_once $dir . 'inc/helpers.php';
		require_once $dir . 'inc/customizer.php';
		require_once $dir . 'inc/template-tags.php';
	}

	protected function setUp(): void {
		if ( ! function_exists( 'yalla_theme_sanitize_decimal' ) ) {
			$this->markTestSkipped( 'The Yalla theme is not next to the plugin.' );
		}
		self::$mods = array();
	}

	public function test_exchange_rate_keeps_only_positive_numbers() {
		$this->assertSame( '49.5', yalla_theme_sanitize_decimal( '49,5' ) );
		$this->assertSame( '12', yalla_theme_sanitize_decimal( ' 12 ' ) );
		$this->assertSame( '0.03', yalla_theme_sanitize_decimal( '0.03' ) );
		$this->assertSame( '', yalla_theme_sanitize_decimal( 'abc' ) );
		$this->assertSame( '', yalla_theme_sanitize_decimal( '-3' ) );
		$this->assertSame( '', yalla_theme_sanitize_decimal( '0' ) );
		$this->assertSame( '', yalla_theme_sanitize_decimal( '' ) );
	}

	public function test_second_currency_needs_a_symbol_and_a_rate() {
		$this->assertSame( '', yalla_theme_second_currency( 4500 ) );
		self::$mods = array( 'yalla_second_currency' => 'US$' );
		$this->assertSame( '', yalla_theme_second_currency( 4500 ), 'no rate: off' );
		self::$mods['yalla_second_rate'] = '49.5';
		$this->assertSame( '≈ US$91', yalla_theme_second_currency( 4500 ) );
		$this->assertSame( '≈ US$9.09', yalla_theme_second_currency( 450 ), 'small amounts keep cents' );
		$this->assertSame( '≈ US$1,000', yalla_theme_second_currency( 49500 ), 'Western digits with a thousands comma' );
		$this->assertSame( '', yalla_theme_second_currency( 0 ), 'free: nothing' );
	}

	public function test_get_forms_keep_the_query_of_their_action() {
		$this->assertSame( '', yalla_theme_action_fields( 'http://example.test/courses/' ) );
		$this->assertSame(
			'<input type="hidden" name="post_type" value="yl_course">',
			yalla_theme_action_fields( 'http://example.test/?post_type=yl_course' )
		);
		$this->assertSame(
			'<input type="hidden" name="yl_course_category" value="biology">',
			yalla_theme_action_fields( 'http://example.test/?yl_course_category=biology&s=x', array( 's' ) )
		);
		$this->assertSame(
			'<input type="hidden" name="a" value="&quot;&gt;">',
			yalla_theme_action_fields( 'http://example.test/?a=%22%3E' ),
			'values are escaped'
		);
	}
}
