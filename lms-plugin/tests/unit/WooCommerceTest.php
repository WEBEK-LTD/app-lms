<?php
/**
 * Selling courses with WooCommerce: the pure parts (order status for the app,
 * which courses an order's lines give).
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Payments\WooCommerce;

final class WooCommerceTest extends TestCase {

	public function test_woocommerce_statuses_map_to_the_app_order_statuses() {
		$this->assertSame( 'processing', WooCommerce::app_status( 'processing' ) );
		$this->assertSame( 'processing', WooCommerce::app_status( 'wc-processing' ) );
		$this->assertSame( 'on_hold', WooCommerce::app_status( 'on-hold' ) );
		$this->assertSame( 'completed', WooCommerce::app_status( 'completed' ) );
		$this->assertSame( 'refunded', WooCommerce::app_status( 'refunded' ) );
		$this->assertSame( 'cancelled', WooCommerce::app_status( 'cancelled' ) );
		$this->assertSame( 'failed', WooCommerce::app_status( 'failed' ) );
		$this->assertSame( 'pending', WooCommerce::app_status( 'checkout-draft' ) );
		$this->assertSame( 'pending', WooCommerce::app_status( '' ) );
	}

	public function test_an_order_gives_the_courses_of_its_products_once() {
		$map   = array(
			71 => array( 10 ),
			76 => array( 10, 74 ),
			90 => array(),
		);
		$lines = array(
			array( 'product_id' => 71, 'variation_id' => 0 ),
			array( 'product_id' => 76, 'variation_id' => 0 ),
			array( 'product_id' => 90, 'variation_id' => 0 ),
			array( 'product_id' => 55, 'variation_id' => 0 ),
		);
		$this->assertSame( array( 10, 74 ), WooCommerce::courses_in( $lines, $map ) );
		$this->assertSame( array(), WooCommerce::courses_in( array( array( 'product_id' => 55, 'variation_id' => 0 ) ), $map ) );
	}

	public function test_a_variation_linked_to_a_course_wins_over_its_parent() {
		$map = array(
			200 => array( 12 ),
			201 => array( 13 ),
		);
		$this->assertSame( array( 13 ), WooCommerce::courses_in( array( array( 'product_id' => 200, 'variation_id' => 201 ) ), $map ) );
		$this->assertSame( array( 12 ), WooCommerce::courses_in( array( array( 'product_id' => 200, 'variation_id' => 202 ) ), $map ) );
	}
}
