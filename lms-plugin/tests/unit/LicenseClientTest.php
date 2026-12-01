<?php
/**
 * The activation code's shape and the licence states, as the Yallapp plugin has them.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\License\License_Client;

final class LicenseClientTest extends TestCase {

	public function test_normalizes_the_code_however_it_is_pasted() {
		$this->assertSame( 'YLMS-AB12-CD34-EF56', License_Client::normalize_key( 'ylms-ab12-cd34-ef56' ) );
		$this->assertSame( 'YLMS-AB12-CD34-EF56', License_Client::normalize_key( ' YLMS AB12 CD34 EF56 ' ) );
		$this->assertSame( 'YLMS-AB12-CD34-EF56', License_Client::normalize_key( 'AB12CD34EF56' ) );
	}

	public function test_accepts_the_app_licence_key() {
		$this->assertSame( 'YLMS-AB12-CD34-EF56', License_Client::normalize_key( 'YALL-AB12-CD34-EF56' ) );
		$this->assertSame( 'YLMS-AB12-CD34-EF56', License_Client::normalize_key( 'yall ab12 cd34 ef56' ) );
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
}
