<?php
/**
 * Selling single exams as WooCommerce products: a product made for the exam
 * (Create) or one that already exists (Connect). A paid WooCommerce order
 * becomes an exam order here (one per exam it sells), so access, terms and
 * the Orders screen work the same as for the other payment methods.
 *
 * With Yalla LMS active its WooCommerce rules apply to exam products too:
 * Settings › Monetization › Automatically complete orders, and cash on
 * delivery waits on hold until the money is in.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Models\Order;

defined( 'ABSPATH' ) || exit;

final class Woo {

	const EXAMS = '_yalla_exam_ids';
	const MADE  = '_yalla_exam_made_for';
	const BUY   = 'yalla_exam_buy';

	public static function active() {
		return class_exists( '\\WooCommerce' ) && function_exists( 'wc_get_product' );
	}

	public function register() {
		if ( ! self::active() ) {
			return;
		}
		add_action( 'wp_loaded', array( $this, 'handle_buy' ), 25 );
		add_action( 'woocommerce_order_status_processing', array( __CLASS__, 'grant' ) );
		add_action( 'woocommerce_order_status_completed', array( __CLASS__, 'grant' ) );
		add_action( 'woocommerce_order_status_refunded', array( __CLASS__, 'revoke_refunded' ) );
		add_action( 'woocommerce_order_status_cancelled', array( __CLASS__, 'revoke_cancelled' ) );
		add_action( 'woocommerce_order_status_failed', array( __CLASS__, 'revoke_failed' ) );
		add_filter( 'woocommerce_payment_complete_order_status', array( $this, 'auto_complete' ), 20, 3 );
		add_filter( 'woocommerce_cod_process_payment_order_status', array( $this, 'cod_waits' ), 20, 2 );
		add_filter( 'woocommerce_checkout_registration_required', array( $this, 'registration_required' ), 20 );
		add_action( 'template_redirect', array( $this, 'back_to_exam' ), 6 );
		add_action( 'woocommerce_thankyou', array( $this, 'thankyou_note' ), 5 );
	}

	/* ------------------------------------------------------------ products */

	/** The product that sells an exam now, or 0. */
	public static function product_of( $exam_id ) {
		if ( ! self::active() ) {
			return 0;
		}
		$s = Settings::exam( (int) $exam_id );
		if ( empty( $s['woocommerce_on'] ) ) {
			return 0;
		}
		$pid     = (int) ( $s['exam_woocommerce_product'] ?? 0 );
		$product = $pid ? wc_get_product( $pid ) : null;
		return $product && $product->is_purchasable() && 'publish' === $product->get_status() ? $pid : 0;
	}

	/** The exams a product sells. */
	public static function exams_of( $product_id ) {
		$ids = get_post_meta( (int) $product_id, self::EXAMS, true );
		$out = array();
		foreach ( (array) $ids as $id ) {
			// Only while the exam still sells with this product.
			if ( (int) $id && self::product_of( (int) $id ) === (int) $product_id ) {
				$out[] = (int) $id;
			}
		}
		return array_values( array_unique( $out ) );
	}

	/** Links a product to an exam. */
	public static function link( $product_id, $exam_id ) {
		$ids = array_map( 'intval', (array) get_post_meta( (int) $product_id, self::EXAMS, true ) );
		if ( ! in_array( (int) $exam_id, $ids, true ) ) {
			$ids[] = (int) $exam_id;
			update_post_meta( (int) $product_id, self::EXAMS, array_values( array_filter( $ids ) ) );
		}
	}

	/**
	 * yalla_exams_save_settings: makes (or updates) the exam's product, or
	 * links the chosen one.
	 *
	 * @param array|\WP_Error $s       Settings.
	 * @param int             $exam_id Exam.
	 * @return array|\WP_Error
	 */
	public static function on_save( $s, $exam_id ) {
		if ( is_wp_error( $s ) || ! self::active() || empty( $s['woocommerce_on'] ) ) {
			return $s;
		}
		if ( 'connect' === ( $s['exam_woocommerce_method'] ?? 'create' ) ) {
			$pid     = (int) ( $s['exam_woocommerce_product'] ?? 0 );
			$product = $pid ? wc_get_product( $pid ) : null;
			if ( ! $product ) {
				return new \WP_Error( 'exam_woocommerce_product', __( 'Choose the WooCommerce product that sells this exam.', 'yalla-exams' ), array( 'field' => 'exam_woocommerce_product' ) );
			}
			self::link( $pid, $exam_id );
			return $s;
		}
		$price = max( 0, (float) ( $s['exam_woocommerce_price'] ?? 0 ) );
		if ( $price <= 0 ) {
			return new \WP_Error( 'exam_woocommerce_price', __( 'Give the WooCommerce product a price.', 'yalla-exams' ), array( 'field' => 'exam_woocommerce_price' ) );
		}
		$pid     = (int) ( $s['exam_woocommerce_product'] ?? 0 );
		$product = $pid ? wc_get_product( $pid ) : null;
		if ( ! $product || (int) get_post_meta( $pid, self::MADE, true ) !== (int) $exam_id ) {
			$product = new \WC_Product_Simple();
		}
		$title = trim( (string) ( $s['exam_woocommerce_title'] ?? '' ) );
		$product->set_name( '' !== $title ? $title : get_the_title( (int) $exam_id ) );
		$product->set_regular_price( wc_format_decimal( $price ) );
		$product->set_virtual( true );
		$product->set_sold_individually( true );
		$product->set_status( 'publish' );
		$cat = trim( (string) ( $s['exam_woocommerce_category'] ?? '' ) );
		if ( '' !== $cat ) {
			$term = term_exists( $cat, 'product_cat' );
			$term = $term ? $term : wp_insert_term( $cat, 'product_cat' );
			if ( ! is_wp_error( $term ) ) {
				$product->set_category_ids( array( (int) $term['term_id'] ) );
			}
		}
		$pid = (int) $product->save();
		if ( ! $pid ) {
			return new \WP_Error( 'exam_woocommerce_product', __( 'The WooCommerce product couldn’t be made.', 'yalla-exams' ) );
		}
		update_post_meta( $pid, self::MADE, (int) $exam_id );
		self::link( $pid, $exam_id );
		$s['exam_woocommerce_product'] = $pid;
		return $s;
	}

	/** Products to pick from (Connect): id => name, latest first. */
	public static function product_choices() {
		if ( ! self::active() ) {
			return array();
		}
		$out = array();
		foreach ( wc_get_products(
			array(
				'status'  => 'publish',
				'limit'   => 200,
				'orderby' => 'date',
				'order'   => 'DESC',
				'type'    => array( 'simple', 'variable', 'subscription' ),
			)
		) as $p ) {
			$out[ (int) $p->get_id() ] = $p->get_name() . ' · ' . html_entity_decode( wp_strip_all_tags( wc_price( (float) $p->get_price() ) ), ENT_QUOTES, 'UTF-8' );
		}
		return $out;
	}

	/* ---------------------------------------------------------------- buying */

	/** The buy link: the product in the cart, then the checkout. */
	public static function buy_url( $exam_id ) {
		return add_query_arg( self::BUY, (int) $exam_id, home_url( '/' ) );
	}

	public function handle_buy() {
		// phpcs:disable WordPress.Security.NonceVerification -- puts a product in the visitor's own cart, like WooCommerce's ?add-to-cart.
		if ( empty( $_GET[ self::BUY ] ) || is_admin() || wp_doing_ajax() ) {
			return;
		}
		$exam = absint( $_GET[ self::BUY ] );
		// phpcs:enable
		$pid  = self::product_of( $exam );
		$back = $exam ? get_permalink( $exam ) : home_url( '/' );
		if ( ! $pid ) {
			wp_safe_redirect( $back );
			exit;
		}
		$uid = get_current_user_id();
		if ( $uid && Paywall::access( $exam, $uid ) ) {
			wp_safe_redirect( $back );
			exit;
		}
		if ( ! WC()->cart && function_exists( 'wc_load_cart' ) ) {
			wc_load_cart();
		}
		$cart = WC()->cart;
		if ( $cart && ! $cart->find_product_in_cart( $cart->generate_cart_id( $pid ) ) ) {
			$cart->add_to_cart( $pid, 1 );
		}
		if ( WC()->session ) {
			WC()->session->set( 'yalla_exam_buying', $exam );
		}
		wp_safe_redirect( wc_get_checkout_url() );
		exit;
	}

	/** The exams an order sells: item id => exam ids. */
	public static function order_exams( $order ) {
		$out = array();
		if ( ! $order instanceof \WC_Order ) {
			return $out;
		}
		foreach ( $order->get_items() as $item_id => $item ) {
			if ( ! is_callable( array( $item, 'get_product_id' ) ) ) {
				continue;
			}
			$ids = self::exams_of( $item->get_product_id() );
			if ( $item->get_variation_id() ) {
				$ids = array_merge( $ids, self::exams_of( $item->get_variation_id() ) );
			}
			if ( $ids ) {
				$out[ (int) $item_id ] = array_values( array_unique( $ids ) );
			}
		}
		return $out;
	}

	/** Exam accounts are needed: access is kept on the account. */
	public function registration_required( $required ) {
		if ( $required || ! WC()->cart ) {
			return $required;
		}
		foreach ( WC()->cart->get_cart() as $item ) {
			if ( self::exams_of( $item['product_id'] ) ) {
				return true;
			}
		}
		return $required;
	}

	/** Cash on delivery waits on hold for exam products (no access before the money). */
	public function cod_waits( $status, $order = null ) {
		return $order instanceof \WC_Order && self::order_exams( $order ) ? 'on-hold' : $status;
	}

	/**
	 * Orders of exam products only go straight to completed: with Yalla LMS
	 * when its "Automatically complete orders" is on, without it always.
	 */
	public function auto_complete( $status, $order_id, $order = null ) {
		if ( 'processing' !== $status ) {
			return $status;
		}
		if ( Lms::active() && ! Lms::enabled( 'monetization.automatically_complete_woocommerce_orders' ) ) {
			return $status;
		}
		$order = $order instanceof \WC_Order ? $order : wc_get_order( $order_id );
		if ( ! $order ) {
			return $status;
		}
		$exams = self::order_exams( $order );
		if ( ! $exams ) {
			return $status;
		}
		foreach ( $order->get_items() as $item_id => $item ) {
			$product = is_callable( array( $item, 'get_product' ) ) ? $item->get_product() : null;
			if ( ! isset( $exams[ $item_id ] ) || ! $product || ! $product->is_virtual() ) {
				return $status;
			}
		}
		return 'completed';
	}

	/* ------------------------------------------------------------ mirroring */

	/** The exam order id of a WooCommerce line. */
	public static function external( $order_id, $item_id, $exam_id ) {
		return 'wc' . (int) $order_id . '-' . (int) $item_id . '-' . (int) $exam_id;
	}

	/** Paid (processing or completed): one exam order per exam sold, once. */
	public static function grant( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order ) {
			return;
		}
		$uid = (int) $order->get_customer_id();
		if ( ! $uid ) {
			$u   = get_user_by( 'email', (string) $order->get_billing_email() );
			$uid = $u ? (int) $u->ID : 0;
		}
		$cur = Money::code( $order->get_currency() );
		foreach ( self::order_exams( $order ) as $item_id => $exams ) {
			$item  = $order->get_item( $item_id );
			$total = $item ? (float) $item->get_total() + (float) $item->get_total_tax() : 0.0;
			$qty   = $item ? max( 1, (int) $item->get_quantity() ) : 1;
			foreach ( $exams as $exam_id ) {
				$ext = self::external( $order_id, $item_id, $exam_id );
				$own = Order::by_external( 'woocommerce', $ext );
				if ( $own && in_array( $own['status'], array( 'paid', 'used', 'refunded' ), true ) ) {
					continue;
				}
				if ( ! $own ) {
					$p   = Paywall::price( $exam_id, 'woocommerce' );
					$amt = Money::round( $total / count( $exams ), $cur );
					$id  = Order::create(
						array(
							'exam_id'     => $exam_id,
							'user_id'     => $uid,
							'email'       => (string) $order->get_billing_email(),
							'name'        => trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() ),
							'provider'    => 'woocommerce',
							'amount'      => $amt,
							'currency'    => $cur,
							'terms'       => $p['terms'],
							'status'      => 'pending',
							'external_id' => $ext,
							'meta'        => array(
								'wc_order' => (int) $order_id,
								'period'   => $p['period'],
								'unit'     => $p['unit'],
								'attempts' => $p['attempts'] * $qty,
							),
						)
					);
					$own = Order::get( $id );
				}
				Orders::paid( (int) $own['id'], $ext, (float) $own['amount'], (string) $own['currency'], array( 'wc_order' => (int) $order_id ) );
			}
		}
	}

	/** The exam orders made from a WooCommerce order. */
	public static function mirrored( $order_id ) {
		global $wpdb;
		return $wpdb->get_col( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare(
				'SELECT id FROM ' . Order::table() . " WHERE provider = 'woocommerce' AND external_id LIKE %s", // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- table name from the model.
				$wpdb->esc_like( 'wc' . (int) $order_id . '-' ) . '%'
			)
		);
	}

	public static function revoke_refunded( $order_id ) {
		foreach ( self::mirrored( $order_id ) as $id ) {
			Orders::close( (int) $id, 'refunded' );
		}
	}

	public static function revoke_cancelled( $order_id ) {
		foreach ( self::mirrored( $order_id ) as $id ) {
			Orders::close( (int) $id, 'cancelled' );
		}
	}

	public static function revoke_failed( $order_id ) {
		foreach ( self::mirrored( $order_id ) as $id ) {
			Orders::close( (int) $id, 'cancelled' );
		}
	}

	/* ------------------------------------------------------------ after it */

	/** The order on the "order received" page, when its key is right. */
	private static function received_order() {
		if ( ! function_exists( 'is_order_received_page' ) || ! is_order_received_page() ) {
			return null;
		}
		$order = wc_get_order( absint( get_query_var( 'order-received' ) ) );
		$key   = isset( $_GET['key'] ) ? sanitize_text_field( wp_unslash( $_GET['key'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- WooCommerce's own order key check.
		return $order && $order->key_is_valid( $key ) ? $order : null;
	}

	/** Exam › Back to the exam after buying: a paid order of one exam opens it. */
	public function back_to_exam() {
		$order = self::received_order();
		if ( ! $order || ! $order->has_status( array( 'processing', 'completed' ) ) ) {
			return;
		}
		$exams = array();
		foreach ( self::order_exams( $order ) as $ids ) {
			$exams = array_merge( $exams, $ids );
		}
		$exams = array_values( array_unique( $exams ) );
		if ( 1 !== count( $exams ) || empty( Settings::exam( (int) $exams[0] )['exam_woocommerce_redirect'] ) ) {
			return;
		}
		wp_safe_redirect( add_query_arg( 'yalla_paid', 1, get_permalink( (int) $exams[0] ) ) );
		exit;
	}

	/** Exam › Message while the payment is processed (on hold, pending). */
	public function thankyou_note( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order || $order->has_status( array( 'processing', 'completed' ) ) ) {
			return;
		}
		foreach ( self::order_exams( $order ) as $exams ) {
			foreach ( $exams as $exam_id ) {
				$msg = trim( (string) ( Settings::exam( $exam_id )['exam_woocommerce_processing_message'] ?? '' ) );
				if ( '' !== $msg ) {
					echo '<div class="woocommerce-info">' . wp_kses_post( wpautop( $msg ) ) . '</div>';
					return;
				}
			}
		}
	}

	/**
	 * {recommended_products}: Exam › Products by score range, as links.
	 *
	 * @param array $v Variables.
	 * @param array $a Attempt.
	 * @return array
	 */
	public static function recommended( $v, $a ) {
		$v = (array) $v;
		if ( ! self::active() || ! is_array( $a ) ) {
			return $v;
		}
		$rows  = (array) ( Settings::exam( (int) $a['exam_id'] )['exam_woocommerce_list'] ?? array() );
		$items = array();
		foreach ( \YallaExams\Integrations\Result::in_range( $rows, (float) $a['percent'] ) as $row ) {
			$p = wc_get_product( (int) ( $row['product'] ?? 0 ) );
			if ( $p && 'publish' === $p->get_status() ) {
				$items[] = '<li><a href="' . esc_url( $p->get_permalink() ) . '">' . esc_html( $p->get_name() ) . '</a></li>';
			}
		}
		$v['recommended_products'] = $items ? '<ul class="yx-products">' . implode( '', $items ) . '</ul>' : '';
		return $v;
	}
}
