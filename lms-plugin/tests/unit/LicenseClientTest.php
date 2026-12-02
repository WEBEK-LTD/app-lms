<?php
/**
 * The activation code's shape and the licence states, as the Yallapp plugin has them.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\License\License_Client;

if ( ! function_exists( 'sanitize_key' ) ) {
	function sanitize_key( $k ) { // phpcs:ignore
		return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( (string) $k ) );
	}
}

final class LicenseClientTest extends TestCase {

	public function test_normalizes_the_code_however_it_is_pasted() {
		$this->assertSame( 'YLMS-AB12-CD34-EF56', License_Client::normalize_key( 'ylms-ab12-cd34-ef56' ) );
		$this->assertSame( 'YLMS-AB12-CD34-EF56', License_Client::normalize_key( ' YLMS AB12 CD34 EF56 ' ) );
	}

	/** Codes are Yallapp's: an app licence key is never turned into a Yalla LMS code here (2026-12-02 contract). */
	public function test_never_converts_another_key() {
		$this->assertSame( '', License_Client::normalize_key( 'YALL-AB12-CD34-EF56' ) );
		$this->assertSame( '', License_Client::normalize_key( 'AB12CD34EF56' ) );
	}

	public function test_refuses_a_code_of_the_wrong_length() {
		$this->assertSame( '', License_Client::normalize_key( 'YLMS-AB12-CD34' ) );
		$this->assertSame( '', License_Client::normalize_key( '' ) );
	}

	public function test_states() {
		$now = 1000000;
		$this->assertSame( 'none', License_Client::state_of( array(), $now ) );
		$this->assertSame( 'active', License_Client::state_of( array( 'status' => 'active' ), $now ) );
		$this->assertSame( 'suspended', License_Client::state_of( array( 'status' => 'suspended' ), $now ) );
		$this->assertSame( 'none', License_Client::state_of( array( 'status' => 'something else' ), $now ) );
	}

	public function test_an_unreachable_yallapp_keeps_the_site_working_for_72_hours() {
		$now = 1000000;
		$this->assertSame( 'grace', License_Client::state_of( array( 'status' => 'active', 'unreachable_since' => $now - 3600 ), $now ) );
		$this->assertSame( 'grace', License_Client::state_of( array( 'status' => 'active', 'unreachable_since' => $now - License_Client::GRACE ), $now ) );
		$this->assertSame( 'expired', License_Client::state_of( array( 'status' => 'active', 'unreachable_since' => $now - License_Client::GRACE - 1 ), $now ) );
	}

	public function test_with_no_features_list_everything_is_included() {
		// Today's /licenses/check: status and source, no features list.
		$this->assertTrue( License_Client::feature_in( array( 'status' => 'active', 'source' => 'plan' ), 'whatsapp' ) );
		$this->assertTrue( License_Client::feature_in( array( 'features' => array() ), 'updates' ) );
		$this->assertTrue( License_Client::feature_in( array( 'features' => array( '' ) ), 'updates' ) );
	}

	public function test_with_a_features_list_only_listed_features_are_included() {
		$s = array( 'features' => array( 'yalla_lms', 'push' ) );
		$this->assertTrue( License_Client::feature_in( $s, 'push' ) );
		$this->assertFalse( License_Client::feature_in( $s, 'whatsapp' ) );
	}

	/** Only Yallapp's own answer names an error: a bare 404 page (a proxy or CDN) is an outage, not "unknown code". */
	public function test_bare_404_is_not_an_answer() {
		$this->assertSame( 'platform_error', License_Client::error_code( null ) );
		$this->assertSame( 'platform_error', License_Client::error_code( json_decode( '<html>Not Found</html>', true ) ) );
		$this->assertSame( 'platform_error', License_Client::error_code( array( 'message' => 'Not Found' ) ) );
		$this->assertSame( 'license_not_found', License_Client::error_code( array( 'code' => 'license_not_found' ) ) );
		// An active licence stays active through such a page: only explicit codes invalidate it in check().
		$this->assertNotContains( License_Client::error_code( null ), array( 'license_not_found', 'license_in_use', 'license_not_for_site' ) );
	}
}
