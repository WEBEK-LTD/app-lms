<?php
/**
 * 272.8 Yallapp Business changes a website order's status: the signed request, its fields, the
 * order note and the move through WooCommerce's own update_status().
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\Commerce\Site_Order_Status;
use Yallapp\Store\Paid_Order_Request;

/**
 * An order with the two methods Site_Order_Status uses, recording each update_status() call.
 */
class SiteOrderStatus272Order {
	/**
	 * Its status.
	 *
	 * @var string
	 */
	public $status;

	/**
	 * Each update_status() call: status, note, manual.
	 *
	 * @var array
	 */
	public $updates = array();

	/**
	 * What update_status() answers (WooCommerce: false when saving failed).
	 *
	 * @var bool
	 */
	public $saves = true;

	/**
	 * Constructor.
	 *
	 * @param string $status Status.
	 */
	public function __construct( $status ) {
		$this->status = $status;
	}

	/**
	 * Status.
	 *
	 * @return string
	 */
	public function get_status() {
		return $this->status;
	}

	/**
	 * WooCommerce's status change.
	 *
	 * @param string $to     Status.
	 * @param string $note   Note.
	 * @param bool   $manual Changed by a person.
	 * @return bool
	 */
	public function update_status( $to, $note = '', $manual = false ) {
		$this->updates[] = array( $to, $note, $manual );
		if ( $this->saves ) {
			$this->status = $to;
		}
		return $this->saves;
	}
}

class SiteOrderStatus272Test extends TestCase {

	const KEY = 'YALL-AB12-CD34-EF56';

	public function test_the_signature_is_yallapps_for_this_request_only() {
		$now = 1797000000;
		$raw = '{"order_id":4521,"status":"completed","by":"Leyla Kaya"}';
		$sig = Site_Order_Status::sign( self::KEY, $now, $raw );
		// The same vector the platform's test signs (platform/web tests/unit/phase272-site-order-status.test.ts).
		$this->assertSame( 'd7ffbe67f5983bf059b259b197a7f33eaf61e4ab1707108c4a57c3ba49b6edc9', $sig );
		$this->assertTrue( Site_Order_Status::verify( self::KEY, (string) $now, $sig, $raw, $now + 30 ) );
		// The key in lower case is the same key.
		$this->assertTrue( Site_Order_Status::verify( strtolower( self::KEY ), (string) $now, $sig, $raw, $now ) );
		$this->assertFalse( Site_Order_Status::verify( self::KEY, (string) $now, $sig, $raw . ' ', $now ), 'another body' );
		$this->assertFalse( Site_Order_Status::verify( 'YALL-0000-0000-0000', (string) $now, $sig, $raw, $now ), 'another key' );
		$this->assertFalse( Site_Order_Status::verify( self::KEY, (string) $now, $sig, $raw, $now + 301 ), 'too old' );
		$this->assertFalse( Site_Order_Status::verify( '', (string) $now, $sig, $raw, $now ), 'no key saved' );
		$this->assertFalse( Site_Order_Status::verify( self::KEY, null, $sig, $raw, $now ), 'no timestamp' );
		// A paid order's signature is never a status change's, nor the other way round.
		$this->assertFalse( Site_Order_Status::verify( self::KEY, (string) $now, Paid_Order_Request::sign( self::KEY, $now, $raw ), $raw, $now ) );
		$this->assertFalse( Paid_Order_Request::verify( self::KEY, (string) $now, $sig, $raw, $now ) );
	}

	public function test_only_the_four_statuses_and_a_real_order() {
		$this->assertSame(
			array(
				'order_id' => 4521,
				'status'   => 'completed',
				'by'       => 'Leyla Kaya',
			),
			Site_Order_Status::parse(
				array(
					'order_id' => 4521,
					'status'   => 'completed',
					'by'       => " <b>Leyla</b>\n Kaya ",
				)
			)
		);
		foreach ( array( 'processing', 'on-hold', 'completed', 'cancelled', 'wc-on-hold' ) as $status ) {
			$this->assertNotNull( Site_Order_Status::parse( array( 'order_id' => 1, 'status' => $status ) ), $status );
		}
		$this->assertSame( 'on-hold', Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'wc-on-hold' ) )['status'] );
		$this->assertSame( '', Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'completed' ) )['by'] );
		foreach ( array( 'refunded', 'pending', 'failed', 'trash', 'shipped', '' ) as $status ) {
			$this->assertNull( Site_Order_Status::parse( array( 'order_id' => 1, 'status' => $status ) ), $status );
		}
		foreach ( array( 0, -3, '12', 1.5, null ) as $id ) {
			$this->assertNull( Site_Order_Status::parse( array( 'order_id' => $id, 'status' => 'completed' ) ) );
		}
		$this->assertNull( Site_Order_Status::parse( 'completed' ) );
		$this->assertSame( 80, mb_strlen( Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'completed', 'by' => str_repeat( 'a', 200 ) ) )['by'] ) );
	}

	public function test_the_order_moves_through_woocommerce_with_who_changed_it() {
		$order = new SiteOrderStatus272Order( 'processing' );
		$done  = Site_Order_Status::apply( $order, Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'completed', 'by' => 'Leyla Kaya' ) ) );
		$this->assertSame(
			array(
				'changed' => true,
				'from'    => 'processing',
			),
			$done
		);
		$this->assertSame( 'completed', $order->status );
		// As wp-admin moves it (manual), so WooCommerce's hooks and emails are the same.
		$this->assertSame( array( array( 'completed', 'Changed from Yallapp Business by Leyla Kaya.', true ) ), $order->updates );
	}

	public function test_the_same_status_changes_nothing() {
		$order = new SiteOrderStatus272Order( 'on-hold' );
		$done  = Site_Order_Status::apply( $order, Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'on-hold' ) ) );
		$this->assertFalse( $done['changed'] );
		$this->assertSame( array(), $order->updates );
	}

	public function test_a_refunded_order_or_a_draft_never_moves() {
		foreach ( array( 'refunded', 'checkout-draft', 'trash' ) as $status ) {
			$order = new SiteOrderStatus272Order( $status );
			$this->assertSame( 'invalid_status', Site_Order_Status::apply( $order, Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'processing' ) ) ), $status );
			$this->assertSame( array(), $order->updates );
		}
		// A cancelled order may be opened again (WooCommerce takes the stock again, as in wp-admin).
		$order = new SiteOrderStatus272Order( 'cancelled' );
		$this->assertTrue( Site_Order_Status::apply( $order, Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'processing' ) ) )['changed'] );
	}

	public function test_a_change_woocommerce_couldnt_save() {
		$order        = new SiteOrderStatus272Order( 'processing' );
		$order->saves = false;
		$this->assertSame( 'not_changed', Site_Order_Status::apply( $order, Site_Order_Status::parse( array( 'order_id' => 1, 'status' => 'cancelled' ) ) ) );
	}

	public function test_the_note_without_a_name() {
		$this->assertSame( 'Changed from Yallapp Business.', Site_Order_Status::note( '  ' ) );
		$this->assertSame( 'Changed from Yallapp Business by Ali.', Site_Order_Status::note( 'Ali' ) );
		$this->assertSame( array( 'processing', 'on-hold', 'completed', 'cancelled' ), Site_Order_Status::TARGETS );
	}
}
