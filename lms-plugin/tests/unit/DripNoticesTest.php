<?php
/**
 * Content drip notices: when an item opens for a student (pure part).
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Courses\Drip_Notices;

final class DripNoticesTest extends TestCase {

	public static function setUpBeforeClass(): void {
		if ( ! defined( 'DAY_IN_SECONDS' ) ) {
			define( 'DAY_IN_SECONDS', 86400 );
		}
	}

	public function test_days_after_enrolment() {
		$this->assertSame( 1000 + 3 * 86400, Drip_Notices::unlock_time( 'days', array( 'drip_days' => 3 ), 1000, 0 ) );
		$this->assertSame( 0, Drip_Notices::unlock_time( 'days', array( 'drip_days' => 0 ), 1000, 0 ) );
	}

	public function test_date_is_site_time() {
		$utc = strtotime( '2026-12-10 09:00 UTC' );
		$this->assertSame( $utc, Drip_Notices::unlock_time( 'date', array( 'drip_date' => '2026-12-10 09:00' ), 0, 0 ) );
		// Cairo is UTC+2: 09:00 there is 07:00 UTC.
		$this->assertSame( $utc - 7200, Drip_Notices::unlock_time( 'date', array( 'drip_date' => '2026-12-10 09:00' ), 0, 7200 ) );
		$this->assertSame( 0, Drip_Notices::unlock_time( 'sequential', array( 'drip_date' => '2026-12-10 09:00' ), 0, 0 ) );
	}
}
