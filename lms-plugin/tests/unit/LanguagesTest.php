<?php
/**
 * Content in several languages: language codes in addresses, reading the
 * language from an address and adding it to links.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\I18n\Languages;

if ( ! function_exists( 'get_option' ) ) {
	function get_option( $name, $fallback = false ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		$opts = $GLOBALS['yalla_test_options'] ?? array();
		if ( array_key_exists( $name, $opts ) ) {
			return $opts[ $name ];
		}
		return 'stylesheet' === $name ? 'yalla' : $fallback;
	}
}
if ( ! function_exists( 'wp_parse_url' ) ) {
	function wp_parse_url( $url, $component = -1 ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return parse_url( $url, $component ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- test double.
	}
}
if ( ! function_exists( 'untrailingslashit' ) ) {
	function untrailingslashit( $s ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return rtrim( (string) $s, '/\\' );
	}
}
if ( ! function_exists( 'set_url_scheme' ) ) {
	function set_url_scheme( $url, $scheme = null ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return null === $scheme ? $url : (string) preg_replace( '#^\w+://#', $scheme . '://', (string) $url );
	}
}
if ( ! function_exists( 'add_query_arg' ) ) {
	function add_query_arg( $key, $value, $url ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return $url . ( false === strpos( $url, '?' ) ? '?' : '&' ) . rawurlencode( $key ) . '=' . rawurlencode( $value );
	}
}

final class LanguagesTest extends TestCase {

	/** @var array|null Other tests' stored settings. */
	private $kept;

	protected function setUp(): void {
		$this->kept                    = $GLOBALS['yalla_test_options'] ?? null;
		$GLOBALS['yalla_test_options'] = array(
			'home'                => 'https://example.com',
			'WPLANG'              => '',
			'permalink_structure' => '/%postname%/',
			Languages::OPTION     => array(
				'on'    => true,
				'langs' => array(
					'ar'    => 'ar',
					'tr_TR' => 'tr',
					'en_US' => 'en',
					'fr_FR' => 'wp-admin',
					'bad-x' => 'de',
				),
			),
		);
	}

	protected function tearDown(): void {
		$GLOBALS['yalla_test_options'] = $this->kept;
	}

	public function test_address_codes() {
		$this->assertSame( 'ar', Languages::clean_slug( 'AR' ) );
		$this->assertSame( 'pt-br', Languages::clean_slug( ' pt-br ' ) );
		$this->assertSame( '', Languages::clean_slug( 'a' ) );
		$this->assertSame( '', Languages::clean_slug( '1ar' ) );
		$this->assertSame( '', Languages::clean_slug( 'ar/x' ) );
		$this->assertSame( '', Languages::clean_slug( 'feed' ) );
		$this->assertSame( '', Languages::clean_slug( 'wp-json' ) );
		$this->assertSame( '', Languages::clean_slug( 'averyverylongcode' ) );
	}

	public function test_settings_drop_the_main_language_and_bad_entries() {
		$s = Languages::settings();
		$this->assertTrue( $s['on'] );
		$this->assertSame(
			array(
				'ar'    => 'ar',
				'tr_TR' => 'tr',
			),
			$s['langs']
		);
		$this->assertTrue( Languages::active() );
		$this->assertSame( 'tr_TR', Languages::locale_of_slug( 'TR' ) );
		$this->assertSame( '', Languages::locale_of_slug( 'en' ) );
	}

	public function test_language_is_read_from_the_address() {
		$this->assertSame( array( 'ar', '/courses/x/' ), Languages::split_path( '/ar/courses/x/' ) );
		$this->assertSame( array( 'ar', '/' ), Languages::split_path( '/ar' ) );
		$this->assertSame( array( 'tr_TR', '/?s=kurs' ), Languages::split_path( '/tr?s=kurs' ) );
		$this->assertNull( Languages::split_path( '/arabic/' ) );
		$this->assertNull( Languages::split_path( '/de/' ) );
		$this->assertNull( Languages::split_path( '/' ) );
	}

	public function test_language_in_a_site_in_a_folder() {
		$GLOBALS['yalla_test_options']['home'] = 'https://example.com/academy';
		$this->assertSame( array( 'ar', '/academy/lessons/' ), Languages::split_path( '/academy/ar/lessons/' ) );
		$this->assertNull( Languages::split_path( '/ar/lessons/' ) );
		$this->assertSame( 'https://example.com/academy/ar/lessons/', Languages::with_lang( 'https://example.com/academy/lessons/', 'ar' ) );
	}

	public function test_language_is_added_to_links() {
		$this->assertSame( 'https://example.com/ar/', Languages::with_lang( 'https://example.com', 'ar' ) );
		$this->assertSame( 'https://example.com/ar/', Languages::with_lang( 'https://example.com/', 'ar' ) );
		$this->assertSame( 'https://example.com/tr/courses/', Languages::with_lang( 'https://example.com/courses/', 'tr_TR' ) );
		$this->assertSame( 'https://example.com/ar/?s=x', Languages::with_lang( 'https://example.com?s=x', 'ar' ) );
		$this->assertSame( 'http://example.com/ar/a/', Languages::with_lang( 'http://example.com/a/', 'ar' ) );
		// Already in that language, the main language, another site.
		$this->assertSame( 'https://example.com/ar/a/', Languages::with_lang( 'https://example.com/ar/a/', 'ar' ) );
		$this->assertSame( 'https://example.com/a/', Languages::with_lang( 'https://example.com/a/', 'en_US' ) );
		$this->assertSame( 'https://other.com/a/', Languages::with_lang( 'https://other.com/a/', 'ar' ) );
	}

	public function test_plain_addresses_use_a_parameter() {
		$GLOBALS['yalla_test_options']['permalink_structure'] = '';
		$this->assertSame( 'https://example.com/?p=5&lang=ar', Languages::with_lang( 'https://example.com/?p=5', 'ar' ) );
	}
}
