<?php
/**
 * Phone numbers from any country, whatever the site's default country.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Auth\Phone;

final class PhoneTest extends TestCase {

	public function test_local_numbers_take_the_default_country() {
		$this->assertSame( '201012345678', Phone::normalize( '010 1234 5678', '+20 Egypt' ) );
		$this->assertSame( '905321234567', Phone::normalize( '0532 123 45 67', '+90 Türkiye' ) );
	}

	public function test_numbers_with_plus_keep_their_own_country() {
		$this->assertSame( '905321234567', Phone::normalize( '+90 532 123 45 67', '+20 Egypt' ) );
		$this->assertSame( '966501234567', Phone::normalize( '+966501234567', '+20 Egypt' ) );
		$this->assertSame( '201012345678', Phone::normalize( '+201012345678', '+90 Türkiye' ) );
	}

	public function test_numbers_with_00_keep_their_own_country() {
		$this->assertSame( '905321234567', Phone::normalize( '00905321234567', '+20 Egypt' ) );
	}

	public function test_rejects_what_cannot_be_a_number() {
		$this->assertSame( '', Phone::normalize( 'abc', '+20 Egypt' ) );
		$this->assertSame( '', Phone::normalize( '+12', '+20 Egypt' ) );
	}

	public function test_default_country_iso() {
		$this->assertSame( 'TR', Phone::default_iso( '+90 Türkiye' ) );
		$this->assertSame( 'EG', Phone::default_iso( '+20 Egypt' ) );
		$this->assertSame( 'EG', Phone::default_iso( 'nonsense' ) );
	}
}
