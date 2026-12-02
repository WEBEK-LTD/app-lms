<?php
/**
 * The Yalla theme's licence: only Yallapp saying so closes a site. Network
 * trouble, outages and bad answers keep the last known state, for as long as
 * it takes; a code saved while Yallapp is away keeps the site open.
 *
 * @package YallaLMS
 */

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals, Universal.Files.SeparateFunctionsFromOO -- test doubles.

use PHPUnit\Framework\TestCase;
use YallaLMS\License\License_Client;

if ( ! class_exists( 'WP_Error' ) ) {
	class WP_Error { // phpcs:ignore
		public $code;
		public function __construct( $code = '', $message = '', $data = '' ) { // phpcs:ignore
			$this->code = $code;
		}
		public function get_error_code() { // phpcs:ignore
			return $this->code;
		}
	}
}
if ( ! function_exists( 'is_wp_error' ) ) {
	function is_wp_error( $x ) {
		return $x instanceof WP_Error;
	}
}
if ( ! function_exists( 'untrailingslashit' ) ) {
	function untrailingslashit( $s ) {
		return rtrim( (string) $s, '/\\' );
	}
}

if ( ! function_exists( 'sanitize_key' ) ) {
	function sanitize_key( $k ) { // phpcs:ignore
		return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( (string) $k ) );
	}
}

final class ThemeLicenseTest extends TestCase {

	const SITE = 'https://academy.example.com/';

	public static function setUpBeforeClass(): void {
		require_once __DIR__ . '/theme-stubs.php';
		// The theme in this repository (lms-theme), else an installed copy beside the plugin (yalla-theme).
		foreach ( array( 'lms-theme', 'yalla-theme' ) as $folder ) {
			$dir = dirname( YALLA_LMS_DIR ) . '/' . $folder . '/';
			if ( is_readable( $dir . 'inc/license.php' ) ) {
				if ( ! function_exists( 'yalla_theme_lic_classify' ) ) {
					require_once $dir . 'inc/license.php';
				}
				break;
			}
		}
	}

	protected function setUp(): void {
		if ( ! function_exists( 'yalla_theme_lic_classify' ) ) {
			$this->markTestSkipped( 'The Yalla theme is not next to the plugin.' );
		}
	}

	/** Explicit answers from Yallapp: unknown code (404), not for this site or product, bound to another site. */
	public function test_explicit_answers_close() {
		foreach ( array( 'license_not_found', 'license_not_for_site', 'license_in_use' ) as $code ) {
			$this->assertSame( 'explicit', yalla_theme_lic_classify( new WP_Error( $code ) ), $code );
		}
	}

	/** Timeouts, DNS/TLS errors and 5xx (platform_unreachable), other refusals, bad or empty JSON: never close. */
	public function test_network_trouble_and_bad_answers_are_transient() {
		$this->assertSame( 'transient', yalla_theme_lic_classify( new WP_Error( 'platform_unreachable' ) ) );
		$this->assertSame( 'transient', yalla_theme_lic_classify( new WP_Error( 'platform_error' ) ) );
		$this->assertSame( 'transient', yalla_theme_lic_classify( array() ) );
		$this->assertSame( 'transient', yalla_theme_lic_classify( null ) );
		$this->assertSame( 'transient', yalla_theme_lic_classify( array( 'status' => 'whatever' ) ) );
		$this->assertSame( 'ok', yalla_theme_lic_classify( array( 'status' => 'active' ) ) );
		// The plugin reads answers the same way.
		$this->assertFalse( License_Client::is_status( array() ) );
		$this->assertFalse( License_Client::is_status( 'oops' ) );
		$this->assertTrue( License_Client::is_status( array( 'status' => 'expired' ) ) );
	}

	/** Yallapp away for days: the last good answer holds (no 72-hour cut-off), and the site stays open. */
	public function test_outage_keeps_the_last_good_state() {
		$st = array(
			'status'            => 'active',
			'products'          => array( 'yalla_theme' ),
			'site_url'          => self::SITE,
			'unreachable_since' => time() - 30 * 86400,
		);
		$this->assertSame( 'grace', yalla_theme_lic_state_of( $st, true, self::SITE ) );
		$this->assertNotContains( yalla_theme_lic_state_of( $st, true, self::SITE ), array( 'none', 'invalid' ) );
		unset( $st['unreachable_since'] );
		$this->assertSame( 'active', yalla_theme_lic_state_of( $st, true, self::SITE ) );
	}

	/** Never confirmed because Yallapp was away: open (the admin notice shows), not "Coming soon". */
	public function test_code_saved_during_an_outage_keeps_the_site_open() {
		$st = array(
			'status'   => 'pending',
			'site_url' => self::SITE,
		);
		$this->assertSame( 'pending', yalla_theme_lic_state_of( $st, true, self::SITE ) );
		$this->assertNotContains( 'pending', array( 'none', 'invalid' ) );
	}

	/** An answer without the theme is Yallapp saying the code doesn't include it. */
	public function test_answer_without_the_theme_closes() {
		$st = array(
			'status'   => 'active',
			'products' => array( 'yalla_lms' ),
			'site_url' => self::SITE,
		);
		$this->assertSame( 'invalid', yalla_theme_lic_state_of( $st, true, self::SITE ) );
		$st['products'] = array();
		$this->assertSame( 'invalid', yalla_theme_lic_state_of( $st, true, self::SITE ) );
	}

	/** Not activated at all, and a copy of the site on another address. */
	public function test_not_activated_and_copies() {
		$this->assertSame( 'none', yalla_theme_lic_state_of( array(), false, self::SITE ) );
		$st = array(
			'status'   => 'active',
			'products' => array( 'yalla_theme' ),
			'site_url' => self::SITE,
		);
		$this->assertSame( 'invalid', yalla_theme_lic_state_of( $st, true, 'https://copy.example.net/' ) );
		$this->assertSame( 'active', yalla_theme_lic_state_of( $st, true, 'http://www.academy.example.com' ) );
	}

	/** An ended licence keeps the site open (only updates and the gallery pause). */
	public function test_ended_licence_keeps_the_site_open() {
		$st = array(
			'status'   => 'expired',
			'site_url' => self::SITE,
		);
		$this->assertSame( 'expired', yalla_theme_lic_state_of( $st, true, self::SITE ) );
	}

	public function test_codes_are_tidied_never_converted() {
		$this->assertSame( 'YLMS-AB12-CD34-EF56', yalla_theme_lic_normalize( 'ylms ab12 cd34 ef56' ) );
		$this->assertSame( '', yalla_theme_lic_normalize( 'YALL-AB12-CD34-EF56' ) );
	}

	/** A 404 with an HTML body (a proxy or CDN page) keeps an active licence; a 404 naming license_not_found closes. */
	public function test_bare_404_is_transient_named_404_is_explicit() {
		$bare = yalla_theme_lic_error_code( json_decode( '<html>404 Not Found</html>', true ) );
		$this->assertSame( 'platform_error', $bare );
		$this->assertSame( 'transient', yalla_theme_lic_classify( new WP_Error( $bare ) ) );
		$named = yalla_theme_lic_error_code( array( 'code' => 'license_not_found' ) );
		$this->assertSame( 'explicit', yalla_theme_lic_classify( new WP_Error( $named ) ) );
		// The stored active state is untouched by a transient answer.
		$st = array(
			'status'            => 'active',
			'products'          => array( 'yalla_theme' ),
			'site_url'          => self::SITE,
			'unreachable_since' => time(),
		);
		$this->assertSame( 'grace', yalla_theme_lic_state_of( $st, true, self::SITE ) );
	}
}
