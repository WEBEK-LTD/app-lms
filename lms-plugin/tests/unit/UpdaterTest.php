<?php
/**
 * Updates from Yallapp: which installed version is compared, and which answers count as a release.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\License\Updater;

final class UpdaterTest extends TestCase {

	public function test_a_pre_release_suffix_is_ignored() {
		$this->assertMatchesRegularExpression( '/^\d+\.\d+\.\d+$/', Updater::installed_version() );
	}

	public function test_only_a_plain_version_with_an_https_package_is_a_release() {
		$this->assertTrue( Updater::is_release( array( 'version' => '1.2.0', 'download_url' => 'https://yallapp.com.tr/d/abc' ) ) );
		$this->assertFalse( Updater::is_release( array( 'version' => '1.2.0-beta', 'download_url' => 'https://yallapp.com.tr/d/abc' ) ) );
		$this->assertFalse( Updater::is_release( array( 'version' => '1.2.0', 'download_url' => 'http://yallapp.com.tr/d/abc' ) ) );
		$this->assertFalse( Updater::is_release( array( 'version' => '1.2.0' ) ) );
		$this->assertFalse( Updater::is_release( null ) );
		$this->assertFalse( Updater::is_release( array() ) );
	}
}
