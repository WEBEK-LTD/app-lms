<?php
/**
 * The site's WooCommerce orders, sent to Yallapp for the owner's Yallapp Business and dashboard.
 *
 * @package Yallapp
 */

namespace Yallapp\Commerce;

defined( 'ABSPATH' ) || exit;

use Yallapp\License\License_Client;
use Yallapp\Plugin;
use Yallapp\Store\Checkout;

/**
 * 272 `POST /store/site-orders` (docs/api/platform.yaml, sendSiteOrders): each WooCommerce order
 * placed on the site (on the website, or in the app through the site's checkout) and each change
 * of its status or refunds, as a compact record: its number, status, amounts, dates, items, the
 * customer's name, phone and email, where it goes, the payment method's title, whether it came
 * from the app and its page in wp-admin; 306 each item with its product in full (its picture, link,
 * code, choices, description and details). Never during the checkout: the order's ID is queued (an
 * option) and WP-Cron sends the queue a few seconds later, at most 50 at a time; when Yallapp
 * can't be reached the queue waits and is tried again (1, 5, 30 minutes, then 2 hours; after
 * that with the next license check). Once (after the update to 0.4.61, again to 0.4.63 for their
 * products, or the license's activation), the orders of the last 30 days go too (at most 200,
 * `backfill`: never announced as new).
 */
class Site_Orders {

	const QUEUE_OPTION    = 'yallapp_site_orders_queue';
	const ATTEMPT_OPTION  = 'yallapp_site_orders_attempt';
	const BACKFILL_OPTION = 'yallapp_site_orders_backfill';
	const SEND_HOOK       = 'yallapp_site_orders_send';
	const BACKFILL_HOOK   = 'yallapp_site_orders_backfill';

	/**
	 * Seconds between an order's change and its send (many changes of a checkout go at once).
	 */
	const DELAY = 10;

	/**
	 * Orders per request (docs/api/platform.yaml: at most 50).
	 */
	const BATCH = 50;

	/**
	 * 306 Bytes of orders per request: with their products a batch may outgrow what Yallapp reads
	 * in one (it refuses a longer one), so the orders beyond this go in the next.
	 */
	const BATCH_BYTES = 700000;

	/**
	 * Orders the queue keeps at most (the oldest go first).
	 */
	const MAX_QUEUE = 500;

	/**
	 * Items kept per order.
	 */
	const MAX_LINES = 50;

	/**
	 * 306 What is kept of an item's product: its choices, its details, and the characters of its
	 * description and of each link.
	 */
	const MAX_CHOICES     = 20;
	const MAX_DETAILS     = 20;
	const MAX_DESCRIPTION = 1200;
	const MAX_URL         = 1000;

	/**
	 * The backfill: the days and the orders at most.
	 */
	const BACKFILL_DAYS = 30;
	const BACKFILL_MAX  = 200;

	/**
	 * The backfill's version: it goes once per site (and again after the license's activation);
	 * raised only when the record gains something the backfilled orders should have too (2: 306
	 * the items' products).
	 */
	const BACKFILL_VERSION = '2';

	/**
	 * Tries of a batch Yallapp couldn't take, before waiting for the next license check.
	 */
	const ATTEMPTS = 5;

	/**
	 * Plugin.
	 *
	 * @var Plugin
	 */
	private $plugin;

	/**
	 * Constructor.
	 *
	 * @param Plugin $plugin Plugin.
	 */
	public function __construct( Plugin $plugin ) {
		$this->plugin = $plugin;
	}

	/**
	 * Hooks.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'woocommerce_new_order', array( $this, 'on_order' ), 20, 1 );
		add_action( 'woocommerce_order_status_changed', array( $this, 'on_order' ), 20, 1 );
		add_action( 'woocommerce_order_refunded', array( $this, 'on_order' ), 20, 1 );
		add_action( self::SEND_HOOK, array( $this, 'send' ) );
		add_action( self::BACKFILL_HOOK, array( $this, 'backfill' ) );
		add_action( 'init', array( $this, 'maybe_backfill' ) );
		// A license activated (again): its app gets the last 30 days.
		add_action( 'yallapp_license_activated', array( $this, 'backfill_again' ) );
		// A queue that waited for Yallapp goes again with each license check.
		add_action( 'yallapp_license_checked', array( $this, 'soon' ) );
	}

	/**
	 * Whether orders are sent: WooCommerce runs and a license key is saved.
	 *
	 * @return bool
	 */
	private function enabled() {
		return function_exists( 'wc_get_order' ) && $this->plugin->license()->has_key();
	}

	/**
	 * An order was placed, changed status or was refunded: queued, sent from WP-Cron.
	 *
	 * @param int $order_id Order ID.
	 * @return void
	 */
	public function on_order( $order_id ) {
		if ( (int) $order_id > 0 && $this->enabled() ) {
			$this->enqueue( array( (int) $order_id ), false );
		}
	}

	/**
	 * Adds orders to the queue and schedules its send.
	 *
	 * @param int[] $ids      Order IDs.
	 * @param bool  $backfill From the backfill.
	 * @return void
	 */
	private function enqueue( array $ids, $backfill ) {
		$queue = self::queue_add( self::queued(), $ids, $backfill, microtime( true ), self::MAX_QUEUE );
		update_option( self::QUEUE_OPTION, $queue, false );
		$this->soon();
	}

	/**
	 * Sends the queue within seconds, once for any number of orders meanwhile.
	 *
	 * @return void
	 */
	public function soon() {
		if ( self::queued() && ! wp_next_scheduled( self::SEND_HOOK ) ) {
			wp_schedule_single_event( time() + self::DELAY, self::SEND_HOOK );
		}
	}

	/**
	 * The queue: order ID => `b` (1: from the backfill) and `at` (when it was queued, microseconds).
	 *
	 * @return array<int, array{b: int, at: float}>
	 */
	private static function queued() {
		// Read from the database, not this request's copy: an order queued by another request
		// while a batch was being sent must not be written over.
		if ( function_exists( 'wp_cache_delete' ) ) {
			wp_cache_delete( self::QUEUE_OPTION, 'options' );
		}
		$queue = get_option( self::QUEUE_OPTION, array() );
		return is_array( $queue ) ? $queue : array();
	}

	/**
	 * The queue with these orders added (again): a live change wins over the backfill, and the
	 * oldest go when there are more than `$max`. Pure.
	 *
	 * @param array $queue    The queue.
	 * @param int[] $ids      Order IDs.
	 * @param bool  $backfill From the backfill.
	 * @param float $now      Now, in seconds with microseconds.
	 * @param int   $max      Orders kept at most.
	 * @return array
	 */
	public static function queue_add( array $queue, array $ids, $backfill, $now, $max ) {
		foreach ( $ids as $id ) {
			$id = (int) $id;
			if ( $id <= 0 ) {
				continue;
			}
			$was = isset( $queue[ $id ] ) ? $queue[ $id ] : null;
			unset( $queue[ $id ] );
			$queue[ $id ] = array(
				'b'  => $backfill && ( null === $was || ! empty( $was['b'] ) ) ? 1 : 0,
				'at' => (float) $now,
			);
		}
		return count( $queue ) > $max ? array_slice( $queue, -$max, null, true ) : $queue;
	}

	/**
	 * The queue without the orders of a batch Yallapp took, unless one was queued again after the
	 * batch started (its new change goes next). Pure.
	 *
	 * @param array $queue   The queue now.
	 * @param int[] $sent    The batch's order IDs.
	 * @param float $started When the batch started.
	 * @return array
	 */
	public static function queue_done( array $queue, array $sent, $started ) {
		foreach ( $sent as $id ) {
			if ( isset( $queue[ $id ] ) && (float) $queue[ $id ]['at'] <= (float) $started ) {
				unset( $queue[ $id ] );
			}
		}
		return $queue;
	}

	/**
	 * Sends a batch of the queue. Runs in WP-Cron.
	 *
	 * @return void
	 */
	public function send() {
		$queue = self::queued();
		if ( ! $queue || ! $this->enabled() ) {
			return;
		}
		$started  = microtime( true );
		$batch    = array_slice( $queue, 0, self::BATCH, true );
		$orders   = array();
		$done     = array();
		$bytes    = 0;
		$decimals = function_exists( 'wc_get_price_decimals' ) ? (int) wc_get_price_decimals() : 2;
		foreach ( $batch as $id => $entry ) {
			$order = wc_get_order( $id );
			// A refund, a deleted order or a draft of the checkout block: nothing to send.
			if ( ! $order instanceof \WC_Order || 'checkout-draft' === $order->get_status() ) {
				$done[] = $id;
				continue;
			}
			$record = self::record( self::facts( $order ), ! empty( $entry['b'] ), $decimals );
			$size   = strlen( (string) wp_json_encode( $record ) );
			if ( ! self::fits( $bytes, $size ) ) {
				break;
			}
			$bytes   += $size;
			$orders[] = $record;
			$done[]   = $id;
		}
		$code = $orders ? $this->plugin->license()->send_site_orders( $orders ) : 200;
		if ( License_Client::forget_should_retry( $code ) ) {
			$attempt = (int) get_option( self::ATTEMPT_OPTION, 0 ) + 1;
			if ( $attempt < self::ATTEMPTS ) {
				update_option( self::ATTEMPT_OPTION, $attempt, false );
				wp_schedule_single_event( time() + License_Client::forget_retry_delay( $attempt + 1 ), self::SEND_HOOK );
			} else {
				// Kept for the next license check.
				delete_option( self::ATTEMPT_OPTION );
			}
			return;
		}
		// Taken, or refused for good (the license isn't active here, a body it can't read): the batch goes.
		delete_option( self::ATTEMPT_OPTION );
		$left = self::queue_done( self::queued(), $done, $started );
		update_option( self::QUEUE_OPTION, $left, false );
		if ( $left && ! wp_next_scheduled( self::SEND_HOOK ) ) {
			wp_schedule_single_event( time() + 1, self::SEND_HOOK );
		}
	}

	/**
	 * 306 Whether an order still goes in this request; one alone always does. Pure.
	 *
	 * @param int $bytes The request's orders so far, in bytes.
	 * @param int $size  The order's own bytes.
	 * @return bool
	 */
	public static function fits( $bytes, $size ) {
		return 0 === (int) $bytes || $bytes + $size <= self::BATCH_BYTES;
	}

	/**
	 * Schedules the backfill when this site hasn't sent it yet.
	 *
	 * @return void
	 */
	public function maybe_backfill() {
		if ( self::BACKFILL_VERSION === (string) get_option( self::BACKFILL_OPTION ) || ! $this->enabled() || wp_next_scheduled( self::BACKFILL_HOOK ) ) {
			return;
		}
		wp_schedule_single_event( time() + MINUTE_IN_SECONDS, self::BACKFILL_HOOK );
	}

	/**
	 * The license was activated: the backfill goes again (perhaps for another app).
	 *
	 * @return void
	 */
	public function backfill_again() {
		delete_option( self::BACKFILL_OPTION );
		$this->maybe_backfill();
	}

	/**
	 * Queues the orders of the last 30 days, newest first, at most 200. Runs in WP-Cron.
	 *
	 * @return void
	 */
	public function backfill() {
		if ( ! $this->enabled() || ! function_exists( 'wc_get_orders' ) ) {
			return;
		}
		$ids = wc_get_orders(
			array(
				'type'         => 'shop_order',
				'status'       => function_exists( 'wc_get_order_statuses' ) ? array_keys( wc_get_order_statuses() ) : 'any',
				'date_created' => '>=' . ( time() - self::BACKFILL_DAYS * DAY_IN_SECONDS ),
				'limit'        => self::BACKFILL_MAX,
				'orderby'      => 'date',
				'order'        => 'DESC',
				'return'       => 'ids',
			)
		);
		update_option( self::BACKFILL_OPTION, self::BACKFILL_VERSION, true );
		if ( is_array( $ids ) && $ids ) {
			// Oldest first, so the newest are sent last and win over nothing.
			$this->enqueue( array_reverse( array_map( 'intval', $ids ) ), true );
		}
	}

	/**
	 * What the record is made of, read from the order (a `WC_Order`, or anything with its getters).
	 *
	 * @param object $order Order.
	 * @return array
	 */
	public static function facts( $order ) {
		$status = (string) $order->get_status();
		$lines  = array();
		foreach ( (array) $order->get_items() as $item ) {
			if ( count( $lines ) >= self::MAX_LINES ) {
				break;
			}
			$lines[] = array_merge(
				array(
					'name'     => (string) $item->get_name(),
					'quantity' => (int) $item->get_quantity(),
					'total'    => (float) $item->get_total(),
				),
				self::product_facts( $item )
			);
		}
		$time    = static function ( $date ) {
			return is_object( $date ) && method_exists( $date, 'getTimestamp' ) ? (int) $date->getTimestamp() : null;
		};
		$address = trim( $order->get_shipping_address_1() . ' ' . $order->get_shipping_address_2() );
		$city    = (string) $order->get_shipping_city();
		if ( '' === $address ) {
			$address = trim( $order->get_billing_address_1() . ' ' . $order->get_billing_address_2() );
			$city    = '' !== $city ? $city : (string) $order->get_billing_city();
		}
		return array(
			'id'             => (int) $order->get_id(),
			'number'         => (string) $order->get_order_number(),
			'status'         => $status,
			'status_label'   => function_exists( 'wc_get_order_status_name' ) ? (string) wc_get_order_status_name( $status ) : ucfirst( $status ),
			'currency'       => (string) $order->get_currency(),
			'total'          => (float) $order->get_total(),
			'subtotal'       => (float) $order->get_subtotal(),
			'shipping'       => (float) $order->get_shipping_total(),
			'discount'       => (float) $order->get_discount_total(),
			'tax'            => (float) $order->get_total_tax(),
			'refunded'       => (float) $order->get_total_refunded(),
			'created'        => $time( $order->get_date_created() ),
			'paid'           => $time( $order->get_date_paid() ),
			'modified'       => $time( $order->get_date_modified() ),
			'lines'          => $lines,
			'name'           => trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() ),
			'phone'          => (string) $order->get_billing_phone(),
			'email'          => (string) $order->get_billing_email(),
			'city'           => $city,
			'address'        => $address,
			'payment_method' => (string) $order->get_payment_method_title(),
			// 134 Paid in the app, or placed through the checkout the app opened.
			'via_app'        => 'yallapp' === $order->get_created_via() || '' !== (string) $order->get_meta( Checkout::META_FROM_APP, true ),
			'edit_url'       => method_exists( $order, 'get_edit_order_url' ) ? (string) $order->get_edit_order_url() : '',
		);
	}

	/**
	 * 306 What the item sold: what was chosen (the item keeps it) and its product as it is today;
	 * only the choices of a product deleted since. All of it is extra: another plugin's code that
	 * fails in here never keeps the order from going.
	 *
	 * @param object $item Order item.
	 * @return array
	 */
	private static function product_facts( $item ) {
		if ( ! method_exists( $item, 'get_product' ) ) {
			return array();
		}
		$facts = array();
		try {
			$facts['product_id']   = (int) $item->get_product_id();
			$facts['variation_id'] = (int) $item->get_variation_id();
			$facts['choices']      = array();
			// The ones the item's name says too ("Roses - Large"), so each is read under its own name.
			foreach ( (array) $item->get_formatted_meta_data( '_', true ) as $meta ) {
				$facts['choices'][] = array(
					'label' => (string) $meta->display_key,
					'value' => (string) $meta->display_value,
				);
			}
			$product = $item->get_product();
			return is_object( $product ) ? array_merge( $facts, self::about( $product ) ) : $facts;
		} catch ( \Throwable $error ) {
			return $facts;
		}
	}

	/**
	 * 306 A product's code, picture, page, description and details. A variation has its own code,
	 * picture, weight and size (WooCommerce gives its product's when it has none) and its product's
	 * description after its own.
	 *
	 * @param \WC_Product $product Product or variation.
	 * @return array
	 */
	private static function about( $product ) {
		$parent = $product->is_type( 'variation' ) ? wc_get_product( $product->get_parent_id() ) : null;
		$main   = is_object( $parent ) ? $parent : $product;
		$image  = (int) $product->get_image_id();
		$texts  = array( '' !== trim( (string) $main->get_short_description() ) ? $main->get_short_description() : $main->get_description() );
		if ( $main !== $product ) {
			array_unshift( $texts, $product->get_description() );
		}
		return array(
			'sku'         => (string) $product->get_sku(),
			'image_url'   => $image ? (string) wp_get_attachment_image_url( $image, 'woocommerce_single' ) : '',
			// A product in the trash has no page.
			'permalink'   => 'trash' === $main->get_status() ? '' : (string) $product->get_permalink(),
			'description' => self::without_shortcodes( implode( "\n\n", array_filter( array_map( 'strval', $texts ) ) ) ),
			'details'     => self::details( $product, $main ),
		);
	}

	/**
	 * 306 What else the shop says of a product, as its page's Additional information does: its
	 * categories and brand, its attributes (not the ones chosen from, nor those hidden from the
	 * page), its weight and its size in the shop's units. `kind` lets Yallapp name the ones it knows
	 * in the reader's language.
	 *
	 * @param \WC_Product $product Product or variation.
	 * @param \WC_Product $main    The product, a variation's too.
	 * @return array[]
	 */
	private static function details( $product, $main ) {
		$details = array();
		$add     = static function ( $kind, $label, $values ) use ( &$details ) {
			$value = is_array( $values ) ? implode( ', ', array_map( 'strval', $values ) ) : '';
			if ( '' !== $value ) {
				$details[] = ( '' !== $kind ? array( 'kind' => $kind ) : array() ) + array(
					'label' => (string) $label,
					'value' => $value,
				);
			}
		};
		$names   = array( 'fields' => 'names' );
		$add( 'category', __( 'Category', 'yallapp' ), wp_get_post_terms( $main->get_id(), 'product_cat', $names ) );
		// WooCommerce's own brands, from 9.6.
		$add( 'brand', __( 'Brand', 'yallapp' ), wp_get_post_terms( $main->get_id(), 'product_brand', $names ) );
		foreach ( (array) $main->get_attributes() as $attribute ) {
			if ( is_object( $attribute ) && $attribute->get_visible() && ! $attribute->get_variation() ) {
				$name = $attribute->get_name();
				$add( '', wc_attribute_label( $name, $main ), $attribute->is_taxonomy() ? wc_get_product_terms( $main->get_id(), $name, $names ) : $attribute->get_options() );
			}
		}
		if ( $product->has_weight() ) {
			$add( 'weight', __( 'Weight', 'yallapp' ), array( wc_format_weight( $product->get_weight() ) ) );
		}
		if ( $product->has_dimensions() ) {
			$add( 'size', __( 'Size', 'yallapp' ), array( wc_format_dimensions( $product->get_dimensions( false ) ) ) );
		}
		return $details;
	}

	/**
	 * 306 A description without its shortcodes' brackets, their text kept (a page builder writes
	 * the whole description inside them).
	 *
	 * @param string $content Description.
	 * @return string
	 */
	private static function without_shortcodes( $content ) {
		$tags = isset( $GLOBALS['shortcode_tags'] ) && is_array( $GLOBALS['shortcode_tags'] ) ? array_keys( $GLOBALS['shortcode_tags'] ) : array();
		if ( ! $tags || false === strpos( $content, '[' ) ) {
			return $content;
		}
		return (string) preg_replace( '/\[\/?(?:' . implode( '|', array_map( 'preg_quote', $tags ) ) . ')(?=[\s\]\/])[^\]]*\]/', "\n", $content );
	}

	/**
	 * 306 HTML as plain text, at most `$max` characters: tags out, entities read ("10 &times; 20 cm"),
	 * spaces tidied; on one line, or with its paragraphs (`$lines`). Pure.
	 *
	 * @param string $html  HTML.
	 * @param int    $max   Characters at most.
	 * @param bool   $lines Keep the line breaks.
	 * @return string
	 */
	private static function plain( $html, $max, $lines = false ) {
		// A line each: tags alone tell "<li>Lilies</li><li>Roses</li>" apart.
		$html = $lines ? preg_replace( '#<br\s*/?>|</(?:p|div|li|tr|h[1-6]|blockquote)\s*>#i', "$0\n", (string) $html ) : (string) $html;
		$text = html_entity_decode( wp_strip_all_tags( (string) $html ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
		if ( $lines ) {
			$text = preg_replace( array( '/\R/u', '/[^\S\n]+/u', '/ ?\n ?/', '/\n{3,}/' ), array( "\n", ' ', "\n", "\n\n" ), $text );
		} else {
			$text = preg_replace( '/\s+/u', ' ', $text );
		}
		$text = trim( (string) $text );
		return mb_strlen( $text ) > $max ? rtrim( mb_substr( $text, 0, $max - 1 ) ) . '…' : $text;
	}

	/**
	 * 306 An item's product as Yallapp takes it; only what it has. Pure.
	 *
	 * @param array $line An item of Site_Orders::facts().
	 * @return array
	 */
	private static function product_record( array $line ) {
		$url     = static function ( $value ) {
			$value = esc_url_raw( (string) $value, array( 'http', 'https' ) );
			return strlen( $value ) <= self::MAX_URL ? $value : '';
		};
		$choices = array();
		foreach ( isset( $line['choices'] ) ? $line['choices'] : array() as $choice ) {
			$label = self::plain( $choice['label'], 80 );
			$value = self::plain( $choice['value'], 300 );
			if ( '' !== $value ) {
				$choices[] = '' !== $label ? "$label: $value" : $value;
			}
		}
		$details = array();
		foreach ( isset( $line['details'] ) ? $line['details'] : array() as $detail ) {
			$detail['label'] = self::plain( $detail['label'], 80 );
			$detail['value'] = self::plain( $detail['value'], 300 );
			if ( '' !== $detail['label'] && '' !== $detail['value'] ) {
				$details[] = $detail;
			}
		}
		$record = array(
			'product_id'   => isset( $line['product_id'] ) ? (int) $line['product_id'] : 0,
			'variation_id' => isset( $line['variation_id'] ) ? (int) $line['variation_id'] : 0,
			'sku'          => self::plain( isset( $line['sku'] ) ? $line['sku'] : '', 100 ),
			'image_url'    => $url( isset( $line['image_url'] ) ? $line['image_url'] : '' ),
			'permalink'    => $url( isset( $line['permalink'] ) ? $line['permalink'] : '' ),
			'choices'      => array_slice( $choices, 0, self::MAX_CHOICES ),
			'description'  => self::plain( isset( $line['description'] ) ? $line['description'] : '', self::MAX_DESCRIPTION, true ),
			'details'      => array_slice( $details, 0, self::MAX_DETAILS ),
		);
		return array_filter(
			$record,
			static function ( $value ) {
				return ! in_array( $value, array( 0, '', array() ), true );
			}
		);
	}

	/**
	 * The order as Yallapp takes it (docs/api/platform.yaml, sendSiteOrders): amounts as decimals
	 * with the shop's decimals, times in UTC, texts trimmed to their lengths. Pure.
	 *
	 * @param array $facts    Site_Orders::facts().
	 * @param bool  $backfill From the backfill.
	 * @param int   $decimals The shop's decimals.
	 * @return array
	 */
	public static function record( array $facts, $backfill, $decimals = 2 ) {
		$amount = static function ( $value ) use ( $decimals ) {
			return number_format( (float) $value, max( 0, (int) $decimals ), '.', '' );
		};
		$text   = static function ( $value, $max ) {
			$value = trim( (string) preg_replace( '/\s+/u', ' ', wp_strip_all_tags( (string) $value ) ) );
			return function_exists( 'mb_substr' ) ? mb_substr( $value, 0, $max ) : substr( $value, 0, $max );
		};
		$time   = static function ( $at ) {
			return null === $at ? null : gmdate( 'Y-m-d\TH:i:s\Z', (int) $at );
		};
		$lines  = array();
		foreach ( array_slice( (array) $facts['lines'], 0, self::MAX_LINES ) as $line ) {
			if ( (int) $line['quantity'] > 0 && '' !== $text( $line['name'], 200 ) ) {
				$lines[] = array_merge(
					array(
						'name'     => $text( $line['name'], 200 ),
						'quantity' => (int) $line['quantity'],
						'total'    => $amount( $line['total'] ),
					),
					self::product_record( $line )
				);
			}
		}
		$created = null !== $facts['created'] ? $facts['created'] : time();
		return array(
			'id'             => (int) $facts['id'],
			'number'         => $text( $facts['number'], 40 ),
			'status'         => (string) preg_replace( '/^wc-/', '', (string) $facts['status'] ),
			'status_label'   => $text( $facts['status_label'], 80 ),
			'currency'       => strtoupper( (string) $facts['currency'] ),
			'total'          => $amount( $facts['total'] ),
			'subtotal'       => $amount( $facts['subtotal'] ),
			'shipping_total' => $amount( $facts['shipping'] ),
			'discount_total' => $amount( $facts['discount'] ),
			'tax_total'      => $amount( $facts['tax'] ),
			'refunded_total' => $amount( $facts['refunded'] ),
			'created_at'     => $time( $created ),
			'paid_at'        => $time( $facts['paid'] ),
			'modified_at'    => $time( null !== $facts['modified'] ? $facts['modified'] : $created ),
			'lines'          => $lines,
			'customer'       => array(
				'name'  => $text( $facts['name'], 120 ),
				'phone' => $text( $facts['phone'], 40 ),
				'email' => $text( $facts['email'], 191 ),
			),
			'shipping'       => array(
				'city'    => $text( $facts['city'], 80 ),
				'address' => $text( $facts['address'], 300 ),
			),
			'payment_method' => $text( $facts['payment_method'], 120 ),
			'via_app'        => (bool) $facts['via_app'],
			'edit_url'       => (string) $facts['edit_url'],
			'backfill'       => (bool) $backfill,
		);
	}
}
