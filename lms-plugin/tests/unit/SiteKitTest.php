<?php
/**
 * Yalla SEO with Site Kit by Google (includes/seo/class-site-kit.php and
 * Analytics::source()): a Google tag Site Kit adds is not added again; without
 * Site Kit, or with its module off, Yalla SEO's own fields are used.
 *
 * Site Kit is "active" once GOOGLESITEKIT_VERSION is defined, which can't be
 * undone in one PHP process, so the test without Site Kit runs first.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Seo\Analytics;
use YallaLMS\Seo\Seo;
use YallaLMS\Seo\Site_Kit;

if ( ! function_exists( 'get_option' ) ) {
	function get_option( $name, $fallback = false ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		$opts = $GLOBALS['yalla_test_options'] ?? array();
		if ( array_key_exists( $name, $opts ) ) {
			return $opts[ $name ];
		}
		return 'stylesheet' === $name ? 'yalla' : $fallback;
	}
}
if ( ! function_exists( 'apply_filters' ) ) {
	function apply_filters( $hook, $value, ...$args ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double: passes the value through unless a test set a filter.
		$f = $GLOBALS['yalla_test_filters'][ $hook ] ?? null;
		return $f ? $f( $value, ...$args ) : $value;
	}
}
if ( ! function_exists( '__' ) ) {
	function __( $text ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return $text;
	}
}

final class SiteKitTest extends TestCase {

	/** @var array|null Other tests' stored settings. */
	private $kept;

	protected function setUp(): void {
		$this->kept                   = $GLOBALS['yalla_test_options'] ?? null;
		$GLOBALS['yalla_test_filters'] = array();
	}

	protected function tearDown(): void {
		$GLOBALS['yalla_test_options'] = $this->kept;
		$GLOBALS['yalla_test_filters'] = array();
		Seo::reset_cache();
	}

	/**
	 * Settings for one case.
	 *
	 * @param array      $seo      Yalla SEO settings.
	 * @param array      $modules  Site Kit's turned-on services.
	 * @param array|null $ga4      Site Kit's Analytics settings.
	 * @param array|null $gtm      Site Kit's Tag Manager settings.
	 */
	private function given( array $seo, array $modules = array(), $ga4 = null, $gtm = null ) {
		$o = array(
			Seo::OPTION      => $seo,
			Site_Kit::MODULES => $modules,
		);
		if ( null !== $ga4 ) {
			$o[ Site_Kit::GA4 ] = $ga4;
		}
		if ( null !== $gtm ) {
			$o[ Site_Kit::GTM ] = $gtm;
		}
		$GLOBALS['yalla_test_options'] = $o;
		Seo::reset_cache();
	}

	private function ga4( $snippet = true ) {
		return array(
			'accountID'       => '1',
			'propertyID'      => '2',
			'webDataStreamID' => '3',
			'measurementID'   => 'G-SKTEST123',
			'useSnippet'      => $snippet,
		);
	}

	public function test_1_without_site_kit_own_fields_are_used() {
		if ( Site_Kit::active() ) {
			$this->markTestSkipped( 'Site Kit was already defined in this run.' );
		}
		$this->given( array( 'ga4' => 'G-OWN12345', 'gtm' => 'GTM-OWN1234' ), array( 'analytics-4', 'tagmanager' ), $this->ga4(), array( 'containerID' => 'GTM-SKTEST1' ) );
		$this->assertSame( array( 'own', 'G-OWN12345' ), Analytics::source( 'ga4' ) );
		$this->assertSame( array( 'own', 'GTM-OWN1234' ), Analytics::source( 'gtm' ) );
		$this->assertSame( 'G-OWN12345', Analytics::printed( 'ga4' ) );
		$this->assertSame( '', Site_Kit::tag( 'ga4' )['id'] );
	}

	public function test_2_site_kit_adds_the_tag_so_we_do_not() {
		defined( 'GOOGLESITEKIT_VERSION' ) || define( 'GOOGLESITEKIT_VERSION', '1.193.0' );
		// Our field empty.
		$this->given( array( 'ga4' => '' ), array( 'analytics-4' ), $this->ga4( true ) );
		$this->assertSame( array( 'site_kit', 'G-SKTEST123' ), Analytics::source( 'ga4' ) );
		$this->assertSame( '', Analytics::printed( 'ga4' ) );
		$this->assertTrue( Analytics::measured() );
		// The same ID in our field: kept as saved, still not added twice.
		$this->given( array( 'ga4' => 'g-sktest123' ), array( 'analytics-4' ), $this->ga4( true ) );
		$this->assertSame( '', Analytics::printed( 'ga4' ) );
		// Another ID of our own is a second property: added.
		$this->given( array( 'ga4' => 'G-OWN12345' ), array( 'analytics-4' ), $this->ga4( true ) );
		$this->assertSame( 'G-OWN12345', Analytics::printed( 'ga4' ) );
		// Tag Manager the same way.
		$this->given( array( 'gtm' => 'GTM-SKTEST1' ), array( 'tagmanager' ), null, array( 'containerID' => 'gtm-sktest1', 'useSnippet' => true ) );
		$this->assertSame( array( 'site_kit', 'GTM-SKTEST1' ), Analytics::source( 'gtm' ) );
		$this->assertSame( '', Analytics::printed( 'gtm' ) );
	}

	public function test_3_site_kit_snippet_off() {
		defined( 'GOOGLESITEKIT_VERSION' ) || define( 'GOOGLESITEKIT_VERSION', '1.193.0' );
		// Our field empty: Site Kit's ID is used, by us.
		$this->given( array( 'ga4' => '' ), array( 'analytics-4' ), $this->ga4( false ) );
		$this->assertSame( array( 'site_kit_id', 'G-SKTEST123' ), Analytics::source( 'ga4' ) );
		$this->assertSame( 'G-SKTEST123', Analytics::printed( 'ga4' ) );
		// Our own ID wins.
		$this->given( array( 'ga4' => 'G-OWN12345' ), array( 'analytics-4' ), $this->ga4( false ) );
		$this->assertSame( 'G-OWN12345', Analytics::printed( 'ga4' ) );
		// With Tag Manager on the site, Analytics is left to it.
		$this->given( array( 'ga4' => '', 'gtm' => 'GTM-OWN1234' ), array( 'analytics-4' ), $this->ga4( false ) );
		$this->assertSame( '', Analytics::printed( 'ga4' ) );
		$this->assertSame( 'GTM-OWN1234', Analytics::printed( 'gtm' ) );
		// Where Site Kit adds no tags (its tag is blocked, or the site isn't a production site): nothing from Site Kit's ID.
		$GLOBALS['yalla_test_filters']['googlesitekit_analytics-4_tag_blocked'] = fn() => true;
		$this->given( array( 'ga4' => '' ), array( 'analytics-4' ), $this->ga4( false ) );
		$this->assertSame( array( '', '' ), Analytics::source( 'ga4' ) );
	}

	public function test_4_module_off_in_site_kit() {
		defined( 'GOOGLESITEKIT_VERSION' ) || define( 'GOOGLESITEKIT_VERSION', '1.193.0' );
		$this->given( array( 'ga4' => 'G-OWN12345' ), array(), $this->ga4( true ) );
		$this->assertSame( array( 'own', 'G-OWN12345' ), Analytics::source( 'ga4' ) );
		$this->given( array( 'ga4' => '' ), array( 'search-console' ), $this->ga4( true ) );
		$this->assertSame( array( '', '' ), Analytics::source( 'ga4' ) );
		$this->assertFalse( Analytics::measured() );
		// Site Kit's list saved as JSON text is read too.
		$this->given( array( 'ga4' => '' ), array(), $this->ga4( true ) );
		$GLOBALS['yalla_test_options'][ Site_Kit::MODULES ] = '["analytics-4"]';
		$this->assertSame( 'site_kit', Analytics::source( 'ga4' )[0] );
	}

	public function test_5_filter_can_keep_our_tag() {
		defined( 'GOOGLESITEKIT_VERSION' ) || define( 'GOOGLESITEKIT_VERSION', '1.193.0' );
		$GLOBALS['yalla_test_filters']['yalla_lms_seo_defer_to_site_kit'] = fn() => false;
		$this->given( array( 'ga4' => 'G-SKTEST123' ), array( 'analytics-4' ), $this->ga4( true ) );
		$this->assertSame( 'G-SKTEST123', Analytics::printed( 'ga4' ) );
		// With nothing of our own, the filter never adds Site Kit's tag a second time.
		$this->given( array( 'ga4' => '' ), array( 'analytics-4' ), $this->ga4( true ) );
		$this->assertSame( '', Analytics::printed( 'ga4' ) );
	}
}
