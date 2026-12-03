<?php
/**
 * 240 The LMS that serves the app is the site's LMS, in the license check's `lms` and on the
 * Compatibility card: an adapter added through `yallapp_lms_adapter` with its ADAPTER_ID (Yalla
 * LMS) wins over a detected plugin, which the card lists as also installed.
 *
 * @package Yallapp
 */

namespace Yallapp\Tests\Lms240 {

	/** Yalla LMS's bridge adapter as 1.4.4 declares it. */
	class Yalla_Bridge_Adapter {
		const ADAPTER_ID      = 'yalla_lms';
		const ADAPTER_NAME    = 'Yalla LMS';
		const ADAPTER_VERSION = '1.0.0';
	}

	/** An adapter that declares nothing. */
	class Bare_Adapter {}

	/** An adapter whose id isn't a plain slug. */
	class Odd_Adapter {
		const ADAPTER_ID = 'Yalla LMS <b>';
	}
}

namespace {

	use PHPUnit\Framework\TestCase;
	use Yallapp\Plugin;
	use Yallapp\Tests\Lms240\Bare_Adapter;
	use Yallapp\Tests\Lms240\Odd_Adapter;
	use Yallapp\Tests\Lms240\Yalla_Bridge_Adapter;

	class FilteredLms240Test extends TestCase {

		private const TUTOR = array(
			'id'        => 'tutor',
			'name'      => 'Tutor LMS',
			'version'   => '3.1.0',
			'supported' => true,
			'pro'       => true,
		);

		public function test_the_license_check_sends_the_filtered_adapters_id() {
			$this->assertSame( 'yalla_lms', Plugin::lms_id( null, new Yalla_Bridge_Adapter() ) );
			// Tutor LMS and Yalla LMS: Yalla LMS's adapter serves the app, so its id is sent.
			$this->assertSame( 'yalla_lms', Plugin::lms_id( self::TUTOR, new Yalla_Bridge_Adapter() ) );
			// Tutor LMS's own adapter serving (or one without an id): the detected id, as before.
			$this->assertSame( 'tutor', Plugin::lms_id( self::TUTOR, new \Yallapp\Lms\Tutor_Adapter() ) );
			$this->assertSame( 'tutor', Plugin::lms_id( self::TUTOR, new Bare_Adapter() ) );
			$this->assertSame( 'tutor', Plugin::lms_id( self::TUTOR, null ) );
			// Nothing to report: no plugin, no adapter, or an adapter without a usable id.
			$this->assertSame( '', Plugin::lms_id( null, null ) );
			$this->assertSame( '', Plugin::lms_id( null, new Bare_Adapter() ) );
			$this->assertSame( '', Plugin::lms_id( null, new Odd_Adapter() ) );
		}

		public function test_the_compatibility_card_shows_the_filtered_adapter_as_compatible() {
			$this->assertSame(
				array(
					'name'      => 'Yalla LMS',
					'version'   => '1.0.0',
					'supported' => true,
					'pro'       => false,
					'filtered'  => true,
					'also'      => '',
				),
				Plugin::lms_status( null, new Yalla_Bridge_Adapter() )
			);
			// Without ADAPTER_NAME, the class's short name; without ADAPTER_VERSION, no version.
			$this->assertSame( array( 'Bare_Adapter', '' ), array_values( array_slice( Plugin::lms_status( null, new Bare_Adapter() ), 0, 2 ) ) );
			$this->assertNull( Plugin::lms_status( null, null ) );
			// Tutor LMS and Yalla LMS, Yalla LMS serving: the card shows Yalla LMS, with Tutor LMS also installed.
			$this->assertSame(
				array( 'Yalla LMS', '1.0.0', true, 'Tutor LMS 3.1.0' ),
				array_values( array_intersect_key( Plugin::lms_status( self::TUTOR, new Yalla_Bridge_Adapter() ), array_flip( array( 'name', 'version', 'filtered', 'also' ) ) ) )
			);
			// Tutor LMS's own adapter, or an adapter without an id beside it: the detected plugin, as before.
			$tutor = self::TUTOR + array(
				'filtered' => false,
				'also'     => '',
			);
			$this->assertSame( $tutor, Plugin::lms_status( self::TUTOR, new \Yallapp\Lms\Tutor_Adapter() ) );
			$this->assertSame( $tutor, Plugin::lms_status( self::TUTOR, new Bare_Adapter() ) );
		}

		public function test_both_places_use_them() {
			$dir      = dirname( __DIR__, 2 ) . '/includes/';
			$settings = (string) file_get_contents( $dir . 'admin/class-settings-page.php' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			$client   = (string) file_get_contents( $dir . 'license/class-license-client.php' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			$this->assertStringContainsString( 'Plugin::lms_status( $detected, $this->plugin->lms() )', $settings );
			$this->assertStringContainsString( "'lms'            => \\Yallapp\\Plugin::lms_id( \$lms, \\Yallapp\\Plugin::instance()->lms() )", $client );
		}
	}
}
