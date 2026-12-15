<?php
/**
 * 272 The site's WooCommerce orders as Yallapp takes them: the record, read from the order, and
 * the queue WP-Cron sends.
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\Commerce\Site_Orders;
use Yallapp\Store\Checkout;

/**
 * An order item with the getters Site_Orders reads.
 */
class SiteOrders272Item {
	private $name;
	private $quantity;
	private $total;
	public function __construct( $name, $quantity, $total ) {
		$this->name     = $name;
		$this->quantity = $quantity;
		$this->total    = $total;
	}
	public function get_name() {
		return $this->name;
	}
	public function get_quantity() {
		return $this->quantity;
	}
	public function get_total() {
		return $this->total;
	}
}

/**
 * An order with the getters Site_Orders reads.
 */
class SiteOrders272Order {
	public array $meta = array();
	public string $created_via = 'checkout';
	public string $shipping_address = '12 Rose St';
	public array $items;

	public function __construct() {
		$this->items = array( new SiteOrders272Item( '<b>Red roses</b>', 2, 300.0 ), new SiteOrders272Item( 'Card', 1, 10.5 ) );
	}
	public function get_id() {
		return 4521;
	}
	public function get_order_number() {
		return '4521';
	}
	public function get_status() {
		return 'processing';
	}
	public function get_items() {
		return $this->items;
	}
	public function get_currency() {
		return 'TRY';
	}
	public function get_total() {
		return '350.50';
	}
	public function get_subtotal() {
		return 310.5;
	}
	public function get_shipping_total() {
		return '40.00';
	}
	public function get_discount_total() {
		return '0';
	}
	public function get_total_tax() {
		return '0';
	}
	public function get_total_refunded() {
		return 0;
	}
	public function get_date_created() {
		return new DateTimeImmutable( '2026-12-10T09:30:00Z' );
	}
	public function get_date_paid() {
		return null;
	}
	public function get_date_modified() {
		return new DateTimeImmutable( '2026-12-10T09:31:00Z' );
	}
	public function get_billing_first_name() {
		return 'Ayse';
	}
	public function get_billing_last_name() {
		return 'Kaya';
	}
	public function get_billing_phone() {
		return '+905551112233';
	}
	public function get_billing_email() {
		return 'ayse@example.com';
	}
	public function get_shipping_address_1() {
		return $this->shipping_address;
	}
	public function get_shipping_address_2() {
		return '';
	}
	public function get_shipping_city() {
		return '' === $this->shipping_address ? '' : 'Istanbul';
	}
	public function get_billing_address_1() {
		return '3 Billing Ave';
	}
	public function get_billing_address_2() {
		return '';
	}
	public function get_billing_city() {
		return 'Ankara';
	}
	public function get_payment_method_title() {
		return 'Cash on delivery';
	}
	public function get_created_via() {
		return $this->created_via;
	}
	public function get_meta( $key, $single = true ) {
		return $this->meta[ $key ] ?? '';
	}
	public function get_edit_order_url() {
		return 'https://shop.example.com/wp-admin/post.php?post=4521&action=edit';
	}
}

class SiteOrders272Test extends TestCase {

	public function test_the_record_yallapp_takes() {
		$record = Site_Orders::record( Site_Orders::facts( new SiteOrders272Order() ), false, 2 );
		$this->assertSame( 4521, $record['id'] );
		$this->assertSame( '4521', $record['number'] );
		$this->assertSame( 'processing', $record['status'] );
		$this->assertSame( 'TRY', $record['currency'] );
		$this->assertSame( '350.50', $record['total'] );
		$this->assertSame( '310.50', $record['subtotal'] );
		$this->assertSame( '40.00', $record['shipping_total'] );
		$this->assertSame( '2026-12-10T09:30:00Z', $record['created_at'] );
		$this->assertNull( $record['paid_at'] );
		$this->assertSame( '2026-12-10T09:31:00Z', $record['modified_at'] );
		$this->assertSame(
			array(
				array(
					'name'     => 'Red roses',
					'quantity' => 2,
					'total'    => '300.00',
				),
				array(
					'name'     => 'Card',
					'quantity' => 1,
					'total'    => '10.50',
				),
			),
			$record['lines']
		);
		$this->assertSame(
			array(
				'name'  => 'Ayse Kaya',
				'phone' => '+905551112233',
				'email' => 'ayse@example.com',
			),
			$record['customer']
		);
		$this->assertSame(
			array(
				'city'    => 'Istanbul',
				'address' => '12 Rose St',
			),
			$record['shipping']
		);
		$this->assertSame( 'Cash on delivery', $record['payment_method'] );
		$this->assertFalse( $record['via_app'] );
		$this->assertFalse( $record['backfill'] );
		$this->assertSame( 'https://shop.example.com/wp-admin/post.php?post=4521&action=edit', $record['edit_url'] );
	}

	public function test_orders_from_the_app() {
		$paid_in_app              = new SiteOrders272Order();
		$paid_in_app->created_via = 'yallapp';
		$this->assertTrue( Site_Orders::record( Site_Orders::facts( $paid_in_app ), false )['via_app'] );

		$app_checkout                             = new SiteOrders272Order();
		$app_checkout->meta[ Checkout::META_FROM_APP ] = '1';
		$this->assertTrue( Site_Orders::record( Site_Orders::facts( $app_checkout ), false )['via_app'] );
	}

	public function test_billing_address_without_a_shipping_one_and_the_backfill() {
		$order                   = new SiteOrders272Order();
		$order->shipping_address = '';
		$record                  = Site_Orders::record( Site_Orders::facts( $order ), true, 0 );
		$this->assertSame(
			array(
				'city'    => 'Ankara',
				'address' => '3 Billing Ave',
			),
			$record['shipping']
		);
		$this->assertTrue( $record['backfill'] );
		// A shop without decimals.
		$this->assertSame( '351', $record['total'] );
	}

	public function test_items_are_capped_and_empty_ones_dropped() {
		$order        = new SiteOrders272Order();
		$order->items = array( new SiteOrders272Item( '  ', 1, 1 ), new SiteOrders272Item( 'Zero', 0, 0 ) );
		for ( $i = 0; $i < 70; $i++ ) {
			$order->items[] = new SiteOrders272Item( "Item $i", 1, 1 );
		}
		$lines = Site_Orders::record( Site_Orders::facts( $order ), false )['lines'];
		$this->assertCount( Site_Orders::MAX_LINES - 2, $lines );
		$this->assertSame( 'Item 0', $lines[0]['name'] );
	}

	public function test_the_queue_keeps_the_latest_change_and_drops_the_oldest() {
		$queue = Site_Orders::queue_add( array(), array( 1, 2, 3 ), true, 10.0, 500 );
		$this->assertSame( array( 1, 2, 3 ), array_keys( $queue ) );
		$this->assertSame( 1, $queue[1]['b'] );
		// A live change wins over the backfill, and goes to the end.
		$queue = Site_Orders::queue_add( $queue, array( 1 ), false, 11.0, 500 );
		$this->assertSame( array( 2, 3, 1 ), array_keys( $queue ) );
		$this->assertSame( 0, $queue[1]['b'] );
		// The backfill again doesn't make a live order old news.
		$queue = Site_Orders::queue_add( $queue, array( 1, 0, -4 ), true, 12.0, 500 );
		$this->assertSame( 0, $queue[1]['b'] );
		$this->assertSame( array( 2, 3, 1 ), array_keys( $queue ) );
		// Beyond the cap, the oldest go.
		$queue = Site_Orders::queue_add( $queue, array( 9 ), false, 13.0, 3 );
		$this->assertSame( array( 3, 1, 9 ), array_keys( $queue ) );
	}

	public function test_a_sent_batch_leaves_the_queue_unless_changed_meanwhile() {
		$queue = Site_Orders::queue_add( array(), array( 1, 2, 3 ), false, 10.0, 500 );
		// Order 2 changed while its batch was on its way: it goes again.
		$queue = Site_Orders::queue_add( $queue, array( 2 ), false, 20.0, 500 );
		$left  = Site_Orders::queue_done( $queue, array( 1, 2 ), 15.0 );
		$this->assertSame( array( 3, 2 ), array_keys( $left ) );
	}

	public function test_limits() {
		$this->assertSame( 50, Site_Orders::BATCH );
		$this->assertSame( 30, Site_Orders::BACKFILL_DAYS );
		$this->assertLessThanOrEqual( 200, Site_Orders::BACKFILL_MAX );
		$this->assertSame( '_yallapp_from_app', Checkout::META_FROM_APP );
	}
}
