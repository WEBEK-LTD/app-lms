<?php
/**
 * Settings › Design and › Advanced helpers: button text colour, number limits,
 * YouTube links and durations.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Core\Design;
use YallaLMS\Core\Settings;
use YallaLMS\Core\Site_Options;

final class DesignOptionsTest extends TestCase {

	public static function setUpBeforeClass(): void {
		foreach ( array(
			'MINUTE_IN_SECONDS' => 60,
			'HOUR_IN_SECONDS'   => 3600,
			'DAY_IN_SECONDS'    => 86400,
		) as $k => $v ) {
			if ( ! defined( $k ) ) {
				define( $k, $v );
			}
		}
	}

	public function test_button_text_reads_on_the_brand_colour() {
		$this->assertSame( '#0a0a0a', Design::ink( '#3DDC97' ) ); // Light green: dark text.
		$this->assertSame( '#0a0a0a', Design::ink( '#FACC15' ) );
		$this->assertSame( '#ffffff', Design::ink( '#E11D48' ) ); // Deep rose: white text.
		$this->assertSame( '#ffffff', Design::ink( '#123' ) );
		$this->assertSame( '#0a0a0a', Design::ink( 'nonsense' ) );
	}

	public function test_numbers_stay_inside_the_schema_limits() {
		$f = array(
			'min' => 5,
			'max' => 100,
		);
		$this->assertSame( 100, Settings::clamp( 1000, $f ) );
		$this->assertSame( 5, Settings::clamp( -3, $f ) );
		$this->assertSame( 20, Settings::clamp( 20, $f ) );
		$this->assertSame( 7.5, Settings::clamp( 7.5, array() ) );
	}

	public function test_youtube_ids_and_durations() {
		$this->assertSame( 'dQw4w9WgXcQ', Site_Options::youtube_id( 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3' ) );
		$this->assertSame( 'dQw4w9WgXcQ', Site_Options::youtube_id( 'https://youtu.be/dQw4w9WgXcQ' ) );
		$this->assertSame( 'dQw4w9WgXcQ', Site_Options::youtube_id( 'https://www.youtube.com/shorts/dQw4w9WgXcQ' ) );
		$this->assertSame( '', Site_Options::youtube_id( 'https://vimeo.com/123' ) );
		$this->assertSame( 3723, Site_Options::iso_seconds( 'PT1H2M3S' ) );
		$this->assertSame( 45, Site_Options::iso_seconds( 'PT45S' ) );
		$this->assertSame( 600, Site_Options::iso_seconds( 'PT10M' ) );
		$this->assertSame( 93600, Site_Options::iso_seconds( 'P1DT2H' ) );
		$this->assertSame( 0, Site_Options::iso_seconds( 'P0D' ) );
		$this->assertSame( 0, Site_Options::iso_seconds( 'bad' ) );
	}
}
