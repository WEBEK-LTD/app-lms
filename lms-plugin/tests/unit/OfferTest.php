<?php
/**
 * Selling from Yallapp: codes stay as Yallapp made them, products per code, and
 * the offer card shows only a well-formed answer.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\License\License_Client;
use YallaLMS\License\Offer;

if ( ! function_exists( 'esc_url_raw' ) ) {
	function esc_url_raw( $url, $protocols = null ) {
		$scheme = strtolower( (string) parse_url( (string) $url, PHP_URL_SCHEME ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- test stub.
		return $protocols && ! in_array( $scheme, (array) $protocols, true ) ? '' : (string) $url;
	}
}
if ( ! function_exists( 'wp_parse_url' ) ) {
	function wp_parse_url( $url, $component = -1 ) {
		return parse_url( (string) $url, $component ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- test stub.
	}
}

if ( ! function_exists( 'trailingslashit' ) ) {
	function trailingslashit( $s ) {
		return rtrim( (string) $s, '/\\' ) . '/';
	}
}
if ( ! function_exists( 'untrailingslashit' ) ) {
	function untrailingslashit( $s ) {
		return rtrim( (string) $s, '/\\' );
	}
}

final class OfferTest extends TestCase {

	public function test_codes_are_tidied_never_converted() {
		$this->assertSame( 'YLMS-ABCD-EFGH-1234', License_Client::normalize_key( ' ylms abcd-efgh 1234 ' ) );
		$this->assertSame( '', License_Client::normalize_key( 'YALL-ABCD-EFGH-1234' ) );
		$this->assertSame( '', License_Client::normalize_key( 'ABCD-EFGH-1234' ) );
	}

	public function test_products_per_code() {
		$this->assertTrue( License_Client::products_in( array( 'products' => array( 'yalla_lms', 'yalla_theme' ) ), 'yalla_theme' ) );
		$this->assertFalse( License_Client::products_in( array( 'products' => array( 'yalla_lms' ) ), 'yalla_theme' ) );
		// An older answer without a list: Yalla LMS only.
		$this->assertTrue( License_Client::products_in( array(), 'yalla_lms' ) );
		$this->assertFalse( License_Client::products_in( array(), 'yalla_theme' ) );
	}

	public function test_offer_is_cleaned() {
		$o = Offer::clean(
			array(
				'currency' => 'USD',
				'items'    => array(
					array(
						'product'  => 'yalla_theme',
						'owned'    => false,
						'price'    => array( 'amount' => '300.00', 'currency' => 'usd', 'billing' => 'year' ),
						'discount' => array( 'percent' => 20 ),
						'final'    => array( 'amount' => '240.00', 'currency' => 'USD' ),
						'buy_url'  => 'https://yallapp.com.tr/buy/yalla_theme',
					),
					array(
						'product' => 'bundle',
						'price'   => array( 'amount' => '400.00', 'currency' => 'USD' ),
						'final'   => array( 'amount' => '320.00', 'currency' => 'USD' ),
						'buy_url' => 'https://yallapp.com.tr.evil.example/buy',
					),
					array(
						'product' => 'yalla_lms',
						'price'   => array( 'amount' => '300', 'currency' => 'USD' ),
						'final'   => array( 'amount' => '1;DROP', 'currency' => 'USD' ),
					),
					array(
						'product' => 'something_else',
						'price'   => array( 'amount' => '1', 'currency' => 'USD' ),
						'final'   => array( 'amount' => '1', 'currency' => 'USD' ),
					),
				),
			)
		);
		$this->assertSame( array( 'bundle', 'yalla_theme' ), array_column( $o['items'], 'product' ) );
		$this->assertSame( '', $o['items'][0]['buy_url'] );
		$this->assertSame( 'https://yallapp.com.tr/buy/yalla_theme', $o['items'][1]['buy_url'] );
		$this->assertSame( 'USD', $o['items'][1]['price']['currency'] );
		$this->assertSame( 20.0, $o['items'][1]['discount']['percent'] );
		$this->assertSame( '400 USD', Offer::money( $o['items'][0]['price'] ) );
		$this->assertSame( '240 USD', Offer::money( $o['items'][1]['final'] ) );
		$this->assertNull( Offer::clean( array( 'items' => array() ) ) );
	}

	/** One code, one website: a copy elsewhere is not the same site; http/https and www. are. */
	public function test_same_site() {
		$this->assertTrue( License_Client::same_site( 'http://academy.example.com/', 'https://www.academy.example.com' ) );
		$this->assertFalse( License_Client::same_site( 'https://academy.example.com/', 'https://copy.example.net/' ) );
		$this->assertFalse( License_Client::same_site( 'https://example.com/a/', 'https://example.com/b/' ) );
		$this->assertTrue( License_Client::is_local_host( 'shop.test' ) );
		$this->assertFalse( License_Client::is_local_host( 'academy.example.com' ) );
		$this->assertFalse( License_Client::is_local_host( 'localhost.example.com' ) );
	}
}
