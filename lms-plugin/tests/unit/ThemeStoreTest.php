<?php
/**
 * Settings › Theme & Store: the sync between the settings and the Yalla
 * theme's mods (Theme_Bridge), and the theme's store rules (checkout fields,
 * the one-cart rule, "Better together" discounts, site languages). The theme
 * parts are skipped when the theme is not next to the plugin.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Integrations\Theme_Bridge;

final class ThemeStoreTest extends TestCase {

	public static function setUpBeforeClass(): void {
		require_once __DIR__ . '/theme-stubs.php';
		$dir = yalla_test_theme_dir();
		if ( '' === $dir || ! is_readable( $dir . 'inc/features.php' ) ) {
			return;
		}
		if ( ! defined( 'YALLA_THEME_DIR' ) ) {
			define( 'YALLA_THEME_DIR', $dir );
		}
		require_once __DIR__ . '/theme-stubs.php';
		if ( ! function_exists( 'get_option' ) ) {
			function get_option( $name, $fallback = false ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
				return 'stylesheet' === $name ? 'yalla' : $fallback;
			}
		}
		if ( ! function_exists( 'wc_get_price_decimals' ) ) {
			function wc_get_price_decimals() { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
				return 2;
			}
		}
		if ( ! function_exists( 'absint' ) ) {
			function absint( $n ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
				return abs( (int) $n );
			}
		}
		require_once $dir . 'inc/features.php';
		require_once $dir . 'inc/store.php';
		require_once $dir . 'inc/offers.php';
	}

	private function theme() {
		if ( ! function_exists( 'yalla_theme_checkout_hidden_keys' ) ) {
			$this->markTestSkipped( 'The Yalla theme is not next to the plugin.' );
		}
	}

	/* ------------------------------------------------------------- bridge */

	public function test_defaults_match_the_theme_defaults() {
		$v = Theme_Bridge::from_mods( array() );
		$this->assertSame( 'Floating', $v['theme.header_style'] );
		$this->assertSame( 'Drawer', $v['theme.mini_cart'] );
		$this->assertTrue( $v['theme.sticky_header'] );
		$this->assertSame( array( 'Gutenberg', 'Elementor', 'Yalla Editor' ), $v['theme.page_builders'] );
		$this->assertSame( array( 'English', 'Arabic' ), $v['theme.site_languages'] );
		$this->assertSame( array( 'Name', 'Email', 'Phone', 'Country', 'Address', 'City' ), $v['theme.checkout_fields'] );
		$this->assertFalse( $v['theme.show_a_second_currency_beside_prices'] );
		$this->assertSame( '', $v['theme.exchange_rate'], 'No invented exchange rate.' );
		$this->assertNotContains( 'App download', $v['theme.home_page_sections_shown'] );
		$this->assertSame( 'Hero with stats', $v['theme.home_page_sections'][0] );
	}

	public function test_settings_round_trip_through_the_theme_mods() {
		$values = array(
			'theme.header_style'                     => 'Over the hero',
			'theme.mini_cart'                        => 'Cart page only',
			'theme.sticky_header'                    => false,
			'theme.page_builders'                    => array( 'Elementor' ),
			'theme.site_languages'                   => array( 'Turkish', 'English' ),
			'theme.home_page_sections'               => array( 'Journal', 'Hero with stats' ),
			'theme.home_page_sections_shown'         => array( 'Journal', 'Newsletter' ),
			'theme.show_a_second_currency_beside_prices' => true,
			'theme.second_currency_symbol'           => ' US$ ',
			'theme.exchange_rate'                    => '49,5',
		);
		$mods = Theme_Bridge::to_mods( $values, array( 'unrelated' => 1 ) );
		$this->assertSame( 1, $mods['unrelated'] );
		$this->assertSame( 'overlay', $mods['yalla_header'] );
		$this->assertSame( 'page', $mods['yalla_minicart'] );
		$this->assertSame( 'elementor', $mods['yalla_builders'] );
		$this->assertSame( 'en,tr', $mods['yalla_languages'] );
		$this->assertSame( 1, $mods['yalla_home_journal_order'] );
		$this->assertSame( 2, $mods['yalla_home_hero_order'] );
		$this->assertTrue( $mods['yalla_home_newsletter'] );
		$this->assertFalse( $mods['yalla_home_hero'] );
		$this->assertSame( 'US$', $mods['yalla_second_currency'] );
		$this->assertSame( '49.5', $mods['yalla_second_rate'] );

		$back = Theme_Bridge::from_mods( $mods );
		$this->assertSame( 'Over the hero', $back['theme.header_style'] );
		$this->assertSame( array( 'English', 'Turkish' ), $back['theme.site_languages'] );
		$this->assertSame( array( 'Journal', 'Hero with stats' ), array_slice( $back['theme.home_page_sections'], 0, 2 ) );
		$this->assertSame( array( 'Journal', 'Newsletter' ), $back['theme.home_page_sections_shown'] );
		$this->assertEquals( 49.5, $back['theme.exchange_rate'] );
	}

	public function test_old_floating_glass_value_becomes_floating() {
		$mods = Theme_Bridge::to_mods( array( 'theme.header_style' => 'Floating glass' ), array() );
		$this->assertSame( 'floating', $mods['yalla_header'] );
	}

	public function test_zero_or_bad_rate_is_empty() {
		$this->assertSame( '', Theme_Bridge::to_mods( array( 'theme.exchange_rate' => '0' ), array() )['yalla_second_rate'] );
		$this->assertSame( '', Theme_Bridge::to_mods( array( 'theme.exchange_rate' => 'abc' ), array() )['yalla_second_rate'] );
	}

	public function test_phone_and_company_come_from_woocommerce() {
		$v = Theme_Bridge::from_mods(
			array( 'yalla_checkout_fields' => 'name,phone' ),
			array(
				'phone'   => 'hidden',
				'company' => 'optional',
			)
		);
		$this->assertSame( array( 'Name', 'Company' ), $v['theme.checkout_fields'] );
	}

	public function test_legacy_symbol_turns_the_second_currency_on() {
		$this->assertTrue( Theme_Bridge::from_mods( array( 'yalla_second_currency' => 'US$' ) )['theme.show_a_second_currency_beside_prices'] );
		$this->assertFalse( Theme_Bridge::from_mods( array( 'yalla_second_currency' => 'US$', 'yalla_second_on' => false ) )['theme.show_a_second_currency_beside_prices'] );
	}

	/* -------------------------------------------------------------- theme */

	public function test_lists_keep_allowed_keys_in_order() {
		$this->theme();
		$this->assertSame( array( 'gutenberg', 'elementor' ), yalla_theme_parse_list( 'elementor, gutenberg,bogus', array( 'gutenberg', 'elementor' ) ) );
		$this->assertSame( array(), yalla_theme_parse_list( '', array( 'a' ) ) );
	}

	public function test_courses_only_cart_asks_only_the_ticked_fields() {
		$this->theme();
		$hide = yalla_theme_checkout_hidden_keys( array( 'name', 'email', 'phone' ), false, true );
		$this->assertSame( array( 'country', 'address_1', 'address_2', 'city', 'state', 'postcode' ), $hide );
	}

	public function test_physical_cart_keeps_name_and_address() {
		$this->theme();
		$hide = yalla_theme_checkout_hidden_keys( array( 'email' ), true, true );
		$this->assertSame( array(), $hide );
		$hide = yalla_theme_checkout_hidden_keys( array(), true, true );
		$this->assertSame( array( 'email' ), $hide );
	}

	public function test_guest_keeps_the_email() {
		$this->theme();
		$this->assertNotContains( 'email', yalla_theme_checkout_hidden_keys( array( 'name' ), false, false ) );
		$this->assertContains( 'email', yalla_theme_checkout_hidden_keys( array( 'name' ), false, true ) );
	}

	public function test_only_courses_and_physical_products_clash() {
		$this->theme();
		$this->assertTrue( yalla_theme_kinds_clash( 'course', 'physical' ) );
		$this->assertTrue( yalla_theme_kinds_clash( 'physical', 'course' ) );
		$this->assertFalse( yalla_theme_kinds_clash( 'course', 'course' ) );
		$this->assertFalse( yalla_theme_kinds_clash( 'course', 'other' ) );
	}

	public function test_offer_discounts() {
		$this->theme();
		$this->assertSame( 75.0, yalla_theme_offer_discount( 'percent', 10, 750 ) );
		$this->assertSame( 100.0, yalla_theme_offer_discount( 'fixed', 100, 750 ) );
		$this->assertSame( 50.0, yalla_theme_offer_discount( 'fixed', 100, 50 ), 'Never more than the total.' );
		$this->assertSame( 0.0, yalla_theme_offer_discount( 'percent', 0, 750 ) );
		$this->assertSame( 750.0, yalla_theme_offer_discount( 'percent', 300, 750 ), 'Percent caps at 100.' );
	}

	public function test_offer_clean_has_no_default_discount() {
		$this->theme();
		$o = yalla_theme_offer_clean( array( 'items' => array( 5, '7', 5, 0, 9, 11 ) ) );
		$this->assertSame( array( 5, 7, 9 ), $o['items'] );
		$this->assertSame( 0.0, $o['amount'] );
		$this->assertSame( 'percent', $o['type'] );
	}

	public function test_offer_applies_only_with_every_item_and_once_per_line() {
		$this->theme();
		$offers = array(
			10 => yalla_theme_offer_clean( array( 'items' => array( 20 ), 'type' => 'percent', 'amount' => 10 ) ),
			20 => yalla_theme_offer_clean( array( 'items' => array( 10 ), 'type' => 'fixed', 'amount' => 50 ) ),
			30 => yalla_theme_offer_clean( array( 'items' => array( 40 ), 'type' => 'fixed', 'amount' => 50 ) ),
		);
		$m = yalla_theme_offer_matches( array( 10 => 300.0, 20 => 200.0, 30 => 100.0 ), $offers );
		$this->assertSame( array( 10 => 50.0 ), $m );
	}
}
