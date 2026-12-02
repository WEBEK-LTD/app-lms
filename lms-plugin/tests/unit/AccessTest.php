<?php
/**
 * Team permissions: what a team role can and can never be given.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Admin\Access;
use YallaLMS\Seo\Seo_Admin;

if ( ! function_exists( 'current_user_can' ) ) {
	function current_user_can( $cap ) {
		return ! empty( $GLOBALS['yl_test_caps'][ $cap ] );
	}
}
if ( ! function_exists( 'wp_parse_url' ) ) {
	function wp_parse_url( $url, $component = -1 ) {
		return parse_url( (string) $url, $component ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- test stub.
	}
}
if ( ! function_exists( 'home_url' ) ) {
	function home_url( $path = '' ) {
		return 'https://example.com' . $path;
	}
}

final class AccessTest extends TestCase {

	public function test_no_area_grants_a_forbidden_capability() {
		$caps = Access::caps_for( Access::AREAS );
		foreach ( Access::NEVER as $c ) {
			$this->assertArrayNotHasKey( $c, $caps, $c );
		}
		foreach ( Access::AREAS as $a ) {
			$this->assertSame( array(), array_intersect( Access::wp_caps( $a ), Access::NEVER ), $a );
		}
	}

	public function test_areas_are_cleaned() {
		$this->assertSame( array( 'courses', 'campaigns' ), Access::clean_areas( array( 'campaigns', 'manage_options', 'courses', 'team', 'settings' ) ) );
	}

	public function test_each_area_has_its_marker() {
		$caps = Access::caps_for( array( 'campaigns' ) );
		$this->assertTrue( $caps['yalla_lms_area_campaigns'] );
		$this->assertTrue( $caps[ Access::MARKER ] );
		$this->assertArrayNotHasKey( 'yalla_lms_area_courses', $caps );
		$this->assertArrayNotHasKey( 'edit_others_yl_courses', $caps );
	}

	public function test_courses_area_brings_course_capabilities() {
		$caps = Access::caps_for( array( 'courses' ) );
		$this->assertTrue( $caps['edit_others_yl_courses'] );
		$this->assertTrue( $caps['teach_yalla_lms'] );
		$this->assertArrayNotHasKey( 'edit_theme_options', $caps );
	}

	/**
	 * The SEO area can't reach administrator powers: code that runs on every
	 * page (analytics, tag manager, raw head meta) and redirects to other
	 * websites stay with administrators.
	 */
	public function test_seo_area_keeps_admin_powers_out() {
		$this->assertContains( 'analytics', Seo_Admin::ADMIN_TABS );
		foreach ( array( 'gtm', 'ga4', 'clarity', 'yandex_metrica', 'analytics_skip_admin', 'verify_extra' ) as $k ) {
			$this->assertContains( $k, Seo_Admin::ADMIN_KEYS, $k );
		}
		$GLOBALS['yl_test_caps'] = array( 'yalla_lms_area_seo' => true );
		$this->assertTrue( Seo_Admin::target_allowed( '/new-page/' ) );
		$this->assertTrue( Seo_Admin::target_allowed( 'https://example.com/new/' ) );
		$this->assertFalse( Seo_Admin::target_allowed( 'https://phish.example.net/login' ) );
		$this->assertFalse( Seo_Admin::target_allowed( '//phish.example.net/' ) );
		$this->assertFalse( Seo_Admin::target_allowed( '/\\phish.example.net/' ) );
		$this->assertFalse( Seo_Admin::target_allowed( 'https://example.com.phish.net/' ) );
		$GLOBALS['yl_test_caps'] = array( 'manage_options' => true );
		$this->assertTrue( Seo_Admin::target_allowed( 'https://partner.example.org/' ) );
		$GLOBALS['yl_test_caps'] = array();
	}
}
