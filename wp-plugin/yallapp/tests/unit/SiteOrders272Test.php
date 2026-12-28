<?php
/**
 * 272 The site's WooCommerce orders as Yallapp takes them: the record, read from the order (306
 * with each item's product), and the queue WP-Cron sends.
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
 * 306 An order item with its product and what was chosen, as WC_Order_Item_Product gives them.
 */
class SiteOrders306Item extends SiteOrders272Item {
	public $product = false;
	public array $meta = array();
	public int $variation_id = 0;
	public function get_product_id() {
		return 31;
	}
	public function get_variation_id() {
		return $this->variation_id;
	}
	public function get_product() {
		if ( $this->product instanceof Throwable ) {
			throw $this->product;
		}
		return $this->product;
	}
	public function get_formatted_meta_data( $hideprefix = '_', $include_all = false ) {
		return $include_all ? $this->meta : array();
	}
}

/**
 * 306 A product with the getters Site_Orders reads.
 */
class SiteOrders306Product {
	private array $data;
	public function __construct( array $data ) {
		$this->data = $data + array(
			'id'                => 31,
			'type'              => 'simple',
			'parent_id'         => 0,
			'status'            => 'publish',
			'sku'               => '',
			'image_id'          => 0,
			'permalink'         => 'https://shop.example.com/product/morning-garden/',
			'short_description' => '',
			'description'       => '',
			'attributes'        => array(),
			'weight'            => '',
			'dimensions'        => array(),
		);
	}
	public function is_type( $type ) {
		return $this->data['type'] === $type;
	}
	public function has_weight() {
		return '' !== $this->data['weight'];
	}
	public function has_dimensions() {
		return (bool) $this->data['dimensions'];
	}
	public function __call( $name, $args ) {
		return $this->data[ substr( $name, 4 ) ];
	}
}

/**
 * 306 An attribute as WC_Product_Attribute gives it.
 */
class SiteOrders306Attribute {
	private $name;
	private $options;
	private $visible;
	private $variation;
	public function __construct( $name, array $options, $visible = true, $variation = false ) {
		$this->name      = $name;
		$this->options   = $options;
		$this->visible   = $visible;
		$this->variation = $variation;
	}
	public function get_name() {
		return $this->name;
	}
	public function get_options() {
		return $this->options;
	}
	public function get_visible() {
		return $this->visible;
	}
	public function get_variation() {
		return $this->variation;
	}
	public function is_taxonomy() {
		return 0 === strpos( $this->name, 'pa_' );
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

	/**
	 * 306 Stand-ins for the WooCommerce and WordPress functions an item's product is read with.
	 *
	 * @return void
	 */
	private static function woocommerce() {
		if ( function_exists( 'wc_format_weight' ) ) {
			return;
		}
		// phpcs:disable
		eval( <<<'PHP'
function wc_get_product( $id ) { return $GLOBALS['yallapp_306_products'][ $id ] ?? false; }
function wp_get_attachment_image_url( $id, $size ) { return "https://shop.example.com/wp-content/uploads/$id-$size.jpg"; }
function wp_get_post_terms( $id, $taxonomy, $args ) { return 'product_cat' === $taxonomy ? array( 'Bouquets', 'Roses &amp; lilies' ) : new stdClass(); }
function wc_get_product_terms( $id, $taxonomy, $args ) { return array( 'Handmade', 'Fresh' ); }
function wc_attribute_label( $name, $product ) { return ucfirst( str_replace( 'pa_', '', $name ) ); }
function wc_format_weight( $weight ) { return "$weight kg"; }
function wc_format_dimensions( $dimensions ) { return implode( ' &times; ', $dimensions ) . ' cm'; }
PHP
		);
		// phpcs:enable
	}

	/**
	 * 306 The record of one item.
	 *
	 * @param SiteOrders306Item $item Item.
	 * @return array
	 */
	private static function line( SiteOrders306Item $item ) {
		$order        = new SiteOrders272Order();
		$order->items = array( $item );
		return Site_Orders::record( Site_Orders::facts( $order ), false )['lines'][0];
	}

	/**
	 * @runInSeparateProcess
	 * @preserveGlobalState disabled
	 */
	public function test_an_item_carries_its_product_in_full() {
		self::woocommerce();
		$item          = new SiteOrders306Item( 'Morning Garden', 2, 300 );
		$item->meta    = array(
			(object) array(
				'display_key'   => 'Card message',
				'display_value' => "<p>With love &amp; thanks</p>\n",
			),
		);
		$item->product = new SiteOrders306Product(
			array(
				'sku'               => 'MG-01',
				'image_id'          => 77,
				'short_description' => '<p>White lilies&nbsp;and   roses.</p><ul><li>24 stems</li><li>A card</li></ul>',
				'description'       => 'The long one.',
				'attributes'        => array(
					new SiteOrders306Attribute( 'pa_care', array( 4, 5 ) ),
					new SiteOrders306Attribute( 'Vase', array( 'Glass', '0' ) ),
					new SiteOrders306Attribute( 'Cost', array( '90' ), false ),
				),
				'weight'            => '1.25',
				'dimensions'        => array( 30, 20, 45 ),
			)
		);
		$this->assertSame(
			array(
				'name'        => 'Morning Garden',
				'quantity'    => 2,
				'total'       => '300.00',
				'product_id'  => 31,
				'sku'         => 'MG-01',
				'image_url'   => 'https://shop.example.com/wp-content/uploads/77-woocommerce_single.jpg',
				'permalink'   => 'https://shop.example.com/product/morning-garden/',
				'choices'     => array( 'Card message: With love & thanks' ),
				'description' => "White lilies and roses.\n24 stems\nA card",
				'details'     => array(
					array(
						'kind'  => 'category',
						'label' => 'Category',
						'value' => 'Bouquets, Roses & lilies',
					),
					array(
						'label' => 'Care',
						'value' => 'Handmade, Fresh',
					),
					array(
						'label' => 'Vase',
						'value' => 'Glass, 0',
					),
					array(
						'kind'  => 'weight',
						'label' => 'Weight',
						'value' => '1.25 kg',
					),
					array(
						'kind'  => 'size',
						'label' => 'Size',
						'value' => '30 × 20 × 45 cm',
					),
				),
			),
			self::line( $item )
		);
	}

	/**
	 * @runInSeparateProcess
	 * @preserveGlobalState disabled
	 */
	public function test_a_variation_has_its_own_words_then_its_products() {
		self::woocommerce();
		$GLOBALS['yallapp_306_products'] = array(
			31 => new SiteOrders306Product(
				array(
					'description' => '[row]Tied <b>by hand</b>.[/row] [not a shortcode]',
					'attributes'  => array( new SiteOrders306Attribute( 'pa_size', array( 1, 2 ), true, true ) ),
				)
			),
		);
		$GLOBALS['shortcode_tags']       = array( 'row' => '__return_empty_string' );
		$item                            = new SiteOrders306Item( 'Morning Garden - Large', 1, 300 );
		$item->variation_id              = 32;
		$item->meta                      = array(
			(object) array(
				'display_key'   => 'Size',
				'display_value' => '<p>Large</p>',
			),
		);
		$item->product                   = new SiteOrders306Product(
			array(
				'id'          => 32,
				'type'        => 'variation',
				'parent_id'   => 31,
				'description' => 'With 48 stems.',
				'permalink'   => 'https://shop.example.com/product/morning-garden/?attribute_pa_size=large',
			)
		);
		$line                            = self::line( $item );
		$this->assertSame( 32, $line['variation_id'] );
		$this->assertSame( array( 'Size: Large' ), $line['choices'] );
		$this->assertSame( "With 48 stems.\n\nTied by hand.\n[not a shortcode]", $line['description'] );
		$this->assertSame( array( 'Category' ), array_column( $line['details'], 'label' ) );
		$this->assertStringEndsWith( '?attribute_pa_size=large', $line['permalink'] );
		$this->assertArrayNotHasKey( 'image_url', $line );
		$this->assertArrayNotHasKey( 'sku', $line );
	}

	public function test_a_deleted_product_or_one_that_fails_keeps_its_item() {
		$item       = new SiteOrders306Item( 'Morning Garden', 1, 300 );
		$item->meta = array(
			(object) array(
				'display_key'   => 'Size',
				'display_value' => 'Large',
			),
		);
		$kept       = array(
			'name'       => 'Morning Garden',
			'quantity'   => 1,
			'total'      => '300.00',
			'product_id' => 31,
			'choices'    => array( 'Size: Large' ),
		);
		$this->assertSame( $kept, self::line( $item ) );
		$item->product = new Error( 'Another plugin failed.' );
		$this->assertSame( $kept, self::line( $item ) );
	}

	public function test_a_long_product_is_cut_and_a_heavy_batch_split() {
		$facts          = Site_Orders::facts( new SiteOrders272Order() );
		$facts['lines'] = array(
			array(
				'name'        => 'Morning Garden',
				'quantity'    => 1,
				'total'       => 1.0,
				'description' => str_repeat( 'ورد أبيض ', 400 ),
				'permalink'   => 'https://shop.example.com/' . str_repeat( 'a', 1000 ),
				'image_url'   => 'javascript:alert(1)',
				'choices'     => array_fill(
					0,
					30,
					array(
						'label' => 'Size',
						'value' => 'Large',
					)
				),
			),
		);
		$line           = Site_Orders::record( $facts, false )['lines'][0];
		$this->assertLessThanOrEqual( 1200, mb_strlen( $line['description'] ) );
		$this->assertStringEndsWith( '…', $line['description'] );
		$this->assertCount( 20, $line['choices'] );
		$this->assertArrayNotHasKey( 'permalink', $line );
		$this->assertArrayNotHasKey( 'image_url', $line );

		// One order always goes; the next only while the request stays readable.
		$this->assertTrue( Site_Orders::fits( 0, 2 * Site_Orders::BATCH_BYTES ) );
		$this->assertTrue( Site_Orders::fits( 1000, Site_Orders::BATCH_BYTES - 1000 ) );
		$this->assertFalse( Site_Orders::fits( 1000, Site_Orders::BATCH_BYTES ) );
	}

	public function test_limits() {
		$this->assertSame( '2', Site_Orders::BACKFILL_VERSION );
		$this->assertSame( 50, Site_Orders::BATCH );
		$this->assertSame( 30, Site_Orders::BACKFILL_DAYS );
		$this->assertLessThanOrEqual( 200, Site_Orders::BACKFILL_MAX );
		$this->assertSame( '_yallapp_from_app', Checkout::META_FROM_APP );
	}
}
