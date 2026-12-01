<?php
/**
 * Selling courses with WooCommerce. WooCommerce and its gateway plugins do
 * the cart, checkout, payments, coupons, taxes and invoices; this is only the
 * glue that turns a paid order into course access:
 *
 * - each paid course gets a virtual WooCommerce product (created and kept in
 *   step on save), or the admin links an existing product to one or more
 *   courses from the product screen (a product linked to several courses is a bundle);
 * - an order that reaches processing or completed enrols the buyer (source
 *   "order"); refunded, cancelled or failed takes that access back;
 * - the course page button, the checkout link and the orders the dashboard
 *   and the Yallapp app show.
 *
 * Nothing here runs WooCommerce code unless WooCommerce is active.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Payments;

use YallaLMS\Auth\Phone;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class WooCommerce {

	/** On a course: the product that sells it (flat copy of the setting, for lookups). */
	const COURSE_PRODUCT = '_yl_wc_product';

	/** On a product Yalla LMS made: the course it was made for. */
	const AUTO_COURSE = '_yl_course_auto';

	/** On any product: more courses it gives access to (a bundle), chosen on the product screen. */
	const PRODUCT_COURSES = '_yl_courses';

	/** On an order: the student and the courses it gave access to. */
	const ORDER_ACCESS = '_yl_access';

	/** Query argument of the buy link. */
	const BUY = 'yl_buy';

	/** Set while this class writes course settings, so its own save hook doesn't run again. */
	private static $syncing = false;

	public function register() {
		add_filter( 'yalla_lms_sells_courses', array( __CLASS__, 'selling' ) );
		add_filter( 'yalla_lms_buy_button', array( $this, 'buy_button' ), 10, 2 );
		add_filter( 'yalla_lms_checkout_url', array( $this, 'checkout_url' ), 10, 2 );
		add_filter( 'yalla_lms_user_orders', array( $this, 'user_orders' ), 10, 2 );
		if ( ! self::active() ) {
			return;
		}
		// Instructors work in Yalla Admin (wp-admin): WooCommerce would send them to My Account.
		add_filter( 'woocommerce_prevent_admin_access', array( $this, 'let_instructors_in' ) );
		add_filter( 'woocommerce_disable_admin_bar', array( $this, 'let_instructors_in' ) );
		// Products.
		add_action( 'yalla_lms_course_settings_saved', array( $this, 'sync_product' ), 10, 2 );
		add_action( 'transition_post_status', array( $this, 'course_status_changed' ), 10, 3 );
		add_action( 'woocommerce_product_options_general_product_data', array( $this, 'product_field' ) );
		add_action( 'woocommerce_admin_process_product_object', array( $this, 'save_product_field' ) );
		add_action( 'admin_init', array( $this, 'maybe_backfill' ) );
		// Buying.
		add_action( 'wp_loaded', array( $this, 'handle_buy' ), 25 );
		add_filter( 'woocommerce_add_to_cart_validation', array( $this, 'refuse_owned' ), 10, 2 );
		add_filter( 'woocommerce_checkout_registration_required', array( $this, 'registration_required' ) );
		add_filter( 'woocommerce_payment_complete_order_status', array( $this, 'auto_complete' ), 10, 3 );
		add_filter( 'woocommerce_product_query_meta_query', array( $this, 'hide_from_shop' ) );
		add_action( 'template_redirect', array( $this, 'redirect_to_courses' ), 5 );
		// Access.
		add_filter( 'woocommerce_cod_process_payment_order_status', array( $this, 'cod_waits' ), 10, 2 );
		add_action( 'woocommerce_order_status_processing', array( $this, 'grant' ) );
		add_action( 'woocommerce_order_status_completed', array( $this, 'grant' ) );
		add_action( 'woocommerce_order_status_refunded', array( $this, 'revoke_refunded' ) );
		add_action( 'woocommerce_order_status_cancelled', array( $this, 'revoke' ) );
		add_action( 'woocommerce_order_status_failed', array( $this, 'revoke' ) );
		// WooCommerce's own emails to the buyer, in the buyer's language (their profile
		// language), like Yalla LMS's messages; also when an admin changes the order.
		foreach ( array( 'pending', 'failed', 'on-hold', 'processing', 'completed', 'refunded', 'cancelled' ) as $st ) {
			add_action( 'woocommerce_order_status_' . $st, array( __CLASS__, 'email_buyer_start' ), 0 );
		}
		add_action( 'woocommerce_order_status_changed', array( __CLASS__, 'email_buyer_end' ), PHP_INT_MAX );
		foreach ( array( 'woocommerce_order_fully_refunded', 'woocommerce_order_partially_refunded' ) as $hook ) {
			add_action( $hook, array( __CLASS__, 'email_buyer_start' ), 0 );
			add_action( $hook, array( __CLASS__, 'email_buyer_end' ), PHP_INT_MAX );
		}
		// Plain links: WooCommerce's block checkout builds its "Log in" link as "<My Account address>?redirect_to=…",
		// which gives "?page_id=8?redirect_to=…". The link is joined with "&", and such an address is repaired.
		add_action( 'init', array( __CLASS__, 'repair_joined_query' ), 1 );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'fix_block_login_link' ), 30 );
		// Checkout (classic and block) starts with the student's name, email and phone from their account.
		foreach ( array( 'billing_first_name', 'billing_last_name', 'billing_email', 'billing_phone' ) as $prop ) {
			add_filter( 'woocommerce_customer_get_' . $prop, array( __CLASS__, 'customer_default' ), 10, 2 );
		}
		add_filter( 'woocommerce_allow_switching_email_locale', array( __CLASS__, 'email_switch_locale' ), 10, 2 );
		add_filter( 'woocommerce_allow_restoring_email_locale', array( __CLASS__, 'email_restore_locale' ), 10, 2 );
	}

	/**
	 * An empty billing name, email or phone of a signed-in customer comes from their
	 * account (first and last name, email, the phone they sign in with), so checkout
	 * starts filled in. What they type at checkout is saved as usual.
	 *
	 * @param mixed        $value    Value.
	 * @param \WC_Customer $customer Customer.
	 * @return mixed
	 */
	public static function customer_default( $value, $customer ) {
		if ( '' !== (string) $value || ! is_object( $customer ) || ! method_exists( $customer, 'get_id' ) || ! $customer->get_id() ) {
			return $value;
		}
		$user = get_userdata( (int) $customer->get_id() );
		if ( ! $user ) {
			return $value;
		}
		$prop = substr( (string) current_filter(), strlen( 'woocommerce_customer_get_' ) );
		switch ( $prop ) {
			case 'billing_first_name':
				return (string) $user->first_name;
			case 'billing_last_name':
				return (string) $user->last_name;
			case 'billing_email':
				return (string) $user->user_email;
			case 'billing_phone':
				$digits = preg_replace( '/\D/', '', (string) get_user_meta( $user->ID, \YallaLMS\Auth\Phone::META, true ) );
				return '' !== $digits ? '+' . $digits : $value;
		}
		return $value;
	}

	/**
	 * Plain links: an address like "?page_id=8?redirect_to=…" (a second "?" where "&" belongs)
	 * is sent on to the same page with the query joined properly.
	 */
	public static function repair_joined_query() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- only reads the address to correct it.
		if ( \YallaLMS\Courses\Post_Types::pretty_links() || is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : 'GET' ) ) {
			return;
		}
		foreach ( array( 'page_id', 'p' ) as $key ) {
			if ( ! isset( $_GET[ $key ] ) || ! is_string( $_GET[ $key ] ) || false === strpos( wp_unslash( $_GET[ $key ] ), '?' ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- split and sanitized below.
				continue;
			}
			list( $id, $rest ) = explode( '?', wp_unslash( $_GET[ $key ] ), 2 ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- split and sanitized below.
			$args              = array();
			foreach ( wp_unslash( $_GET ) as $k => $v ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- each value is sanitized here.
				if ( is_string( $k ) && is_string( $v ) && $k !== $key ) {
					$args[ sanitize_key( $k ) ] = sanitize_text_field( $v );
				}
			}
			$extra = array();
			parse_str( $rest, $extra );
			foreach ( $extra as $k => $v ) {
				if ( is_string( $k ) && is_string( $v ) ) {
					$args[ sanitize_key( $k ) ] = 'redirect_to' === $k ? esc_url_raw( $v ) : sanitize_text_field( $v );
				}
			}
			$args[ $key ] = absint( $id );
			wp_safe_redirect( add_query_arg( array_map( 'rawurlencode', $args ), home_url( '/' ) ) );
			exit;
		}
		// phpcs:enable
	}

	/** Plain links: the block checkout's "Log in" link joins its query with "&". */
	public static function fix_block_login_link() {
		if ( \YallaLMS\Courses\Post_Types::pretty_links() || ! function_exists( 'is_checkout' ) || ! is_checkout() || is_user_logged_in() ) {
			return;
		}
		$fix = '(function(){function fix(r){(r||document).querySelectorAll(\'a[href*="?redirect_to="]\').forEach(function(a){var h=a.getAttribute("href"),i=h.indexOf("?");if(i>-1&&h.indexOf("?",i+1)>i){a.setAttribute("href",h.slice(0,i+1)+h.slice(i+1).replace("?redirect_to=","&redirect_to="));}});}'
			. 'fix();if(window.MutationObserver){new MutationObserver(function(){fix();}).observe(document.documentElement,{childList:true,subtree:true});}})();';
		wp_register_script( 'yalla-plain-login-link', '', array(), YALLA_LMS_VERSION, true );
		wp_enqueue_script( 'yalla-plain-login-link' );
		wp_add_inline_script( 'yalla-plain-login-link', $fix );
	}

	/** The buyer of the order whose status is changing (0: none), and the email locales switched. */
	private static $email_buyer    = 0;
	private static $email_switched = array();

	/**
	 * An order's status starts changing: its emails go to this buyer.
	 *
	 * @param int $order_id Order.
	 */
	public static function email_buyer_start( $order_id ) {
		$order             = function_exists( 'wc_get_order' ) ? wc_get_order( $order_id ) : null;
		self::$email_buyer = $order ? (int) $order->get_customer_id() : 0;
	}

	/** The order's status change is over. */
	public static function email_buyer_end() {
		self::$email_buyer = 0;
	}

	/**
	 * WooCommerce writes customer emails in the site's language: a buyer with a
	 * language of their own gets them in it.
	 *
	 * @param bool      $allow Whether WooCommerce switches to the site's language.
	 * @param \WC_Email $email Email.
	 * @return bool
	 */
	public static function email_switch_locale( $allow, $email ) {
		if ( ! $allow || ! is_object( $email ) || ! method_exists( $email, 'is_customer_email' ) ) {
			return $allow;
		}
		if ( ! $email->is_customer_email() ) {
			// Emails to the shop (New order, Cancelled order…) are written in the recipient's language, else the site's,
			// never in the language of the shopper whose checkout sends them.
			self::$email_switched[] = self::switch_to_staff_locale( $email );
			return $allow;
		}
		$own = self::$email_buyer ? (string) get_user_meta( self::$email_buyer, 'locale', true ) : '';
		if ( '' === $own || ! function_exists( 'switch_to_user_locale' ) ) {
			self::$email_switched[] = false;
			return $allow;
		}
		self::$email_switched[] = (bool) switch_to_user_locale( self::$email_buyer );
		return false;
	}

	/**
	 * Back from the buyer's language after their email.
	 *
	 * @param bool      $allow Whether WooCommerce restores its own switch.
	 * @param \WC_Email $email Email.
	 * @return bool
	 */
	public static function email_restore_locale( $allow, $email ) {
		if ( ! $allow || ! is_object( $email ) || ! method_exists( $email, 'is_customer_email' ) || ! self::$email_switched ) {
			return $allow;
		}
		if ( ! $email->is_customer_email() ) {
			if ( array_pop( self::$email_switched ) ) {
				restore_previous_locale();
				remove_filter( 'plugin_locale', 'get_locale' );
				self::reload_wc_strings();
			}
			return $allow;
		}
		if ( array_pop( self::$email_switched ) ) {
			restore_previous_locale();
			return false;
		}
		return $allow;
	}

	/**
	 * Switches to the language of a shop email's recipient: the one user with that
	 * address and a language of their own, else the site's language.
	 *
	 * @param \WC_Email $email Email.
	 * @return bool Whether the locale was switched.
	 */
	private static function switch_to_staff_locale( $email ) {
		if ( ! function_exists( 'switch_to_locale' ) ) {
			return false;
		}
		$to     = method_exists( $email, 'get_recipient' ) ? array_filter( array_map( 'trim', explode( ',', (string) $email->get_recipient() ) ) ) : array();
		$u      = 1 === count( $to ) ? get_user_by( 'email', reset( $to ) ) : null;
		$locale = \YallaLMS\Core\Emails::person_locale( $u ? $u->ID : 0 );
		if ( ! switch_to_locale( $locale ) ) {
			return false;
		}
		// As wc_switch_to_site_locale() does: WooCommerce's strings follow the switched language.
		add_filter( 'plugin_locale', 'get_locale' );
		self::reload_wc_strings();
		return true;
	}

	/** WooCommerce loads its own strings once: reloaded for the language just switched to. */
	private static function reload_wc_strings() {
		if ( function_exists( 'WC' ) && is_callable( array( WC(), 'load_plugin_textdomain' ) ) ) {
			WC()->load_plugin_textdomain();
		}
	}

	/**
	 * WooCommerce keeps customers out of wp-admin and hides their toolbar; instructors
	 * (who build courses in Yalla Admin) are let in.
	 *
	 * @param bool $prevent WooCommerce's decision.
	 * @return bool
	 */
	public function let_instructors_in( $prevent ) {
		return $prevent && ! current_user_can( 'teach_yalla_lms' );
	}

	/** WooCommerce is installed and active. */
	public static function active() {
		return class_exists( '\WooCommerce' ) && function_exists( 'wc_get_product' );
	}

	/** Courses are on sale: WooCommerce active, monetization on and the licence writable. */
	public static function selling() {
		if ( ! self::active() || 'Disable Monetization' === yalla_lms()->settings()->get( 'monetization.select_ecommerce_engine' ) ) {
			return false;
		}
		return ! yalla_lms()->gate() || yalla_lms()->gate()->can_write();
	}

	/* ------------------------------------------------------------- pure parts */

	/**
	 * The app's order status for a WooCommerce status.
	 *
	 * @param string $status WooCommerce status, with or without "wc-".
	 * @return string pending | processing | on_hold | completed | cancelled | refunded | failed.
	 */
	public static function app_status( $status ) {
		$status = 0 === strpos( (string) $status, 'wc-' ) ? substr( (string) $status, 3 ) : (string) $status;
		$map    = array(
			'pending'    => 'pending',
			'processing' => 'processing',
			'on-hold'    => 'on_hold',
			'completed'  => 'completed',
			'cancelled'  => 'cancelled',
			'refunded'   => 'refunded',
			'failed'     => 'failed',
		);
		return isset( $map[ $status ] ) ? $map[ $status ] : 'pending';
	}

	/**
	 * Courses an order's lines give, from a product → courses map.
	 *
	 * @param array $lines Each: product_id, variation_id.
	 * @param array $map   product id => course ids.
	 * @return int[]
	 */
	public static function courses_in( array $lines, array $map ) {
		$out = array();
		foreach ( $lines as $l ) {
			foreach ( array( 'variation_id', 'product_id' ) as $k ) {
				$pid = isset( $l[ $k ] ) ? (int) $l[ $k ] : 0;
				if ( $pid && ! empty( $map[ $pid ] ) ) {
					$out = array_merge( $out, array_map( 'intval', (array) $map[ $pid ] ) );
					break;
				}
			}
		}
		return array_values( array_unique( $out ) );
	}

	/* --------------------------------------------------------------- products */

	/** The product that sells a course, or 0. */
	public static function product_of( $course_id ) {
		$pid = (int) Course::get( $course_id, 'wc_product_id' );
		return $pid && self::active() && wc_get_product( $pid ) ? $pid : 0;
	}

	/** Courses whose course page sells this product. */
	public static function courses_selling( $product_id ) {
		$product_id = (int) $product_id;
		if ( ! $product_id ) {
			return array();
		}
		$ids = get_posts(
			array(
				'post_type'      => Post_Types::COURSE,
				'post_status'    => array( 'publish', 'private', 'draft', 'pending', 'future' ),
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
				'meta_key'       => self::COURSE_PRODUCT, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- indexed meta key, one row per course.
				'meta_value'     => $product_id, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			)
		);
		return array_map( 'intval', $ids );
	}

	/** Every course a product gives access to: the courses it sells plus its bundle list. */
	public static function courses_of_product( $product_id ) {
		$product_id = (int) $product_id;
		if ( ! $product_id ) {
			return array();
		}
		$extra = (array) get_post_meta( $product_id, self::PRODUCT_COURSES, true );
		$extra = array_values( array_filter( array_map( 'intval', $extra ), array( Course::class, 'is_course' ) ) );
		return array_values( array_unique( array_merge( self::courses_selling( $product_id ), $extra ) ) );
	}

	/** Product id => course ids for the products of some order lines. */
	private static function map_for( array $lines ) {
		$map = array();
		foreach ( $lines as $l ) {
			foreach ( array( 'variation_id', 'product_id' ) as $k ) {
				if ( ! empty( $l[ $k ] ) && ! isset( $map[ (int) $l[ $k ] ] ) ) {
					$map[ (int) $l[ $k ] ] = self::courses_of_product( (int) $l[ $k ] );
				}
			}
		}
		return $map;
	}

	/** Writes the product link into the course's settings and its flat copy. */
	private static function link( $course_id, $product_id ) {
		$s                  = get_post_meta( $course_id, Course::META, true );
		$s                  = is_array( $s ) ? $s : array();
		$s['wc_product_id'] = (int) $product_id;
		self::$syncing      = true;
		update_post_meta( $course_id, Course::META, $s );
		self::$syncing = false;
		if ( $product_id ) {
			update_post_meta( $course_id, self::COURSE_PRODUCT, (int) $product_id );
		} else {
			delete_post_meta( $course_id, self::COURSE_PRODUCT );
		}
	}

	/**
	 * Course saved: a paid course gets its own virtual product, kept in step
	 * with the title, prices, image and status. A product the admin linked by
	 * hand keeps its own price and settings.
	 *
	 * @param int   $course_id Course.
	 * @param array $s         Its settings.
	 */
	public function sync_product( $course_id, $s ) {
		if ( self::$syncing || ! self::active() || ! Course::is_course( $course_id ) ) {
			return;
		}
		$course_id = (int) $course_id;
		$pid       = (int) $s['wc_product_id'];
		$old       = (int) get_post_meta( $course_id, self::COURSE_PRODUCT, true );
		$product   = $pid ? wc_get_product( $pid ) : null;
		$owner     = $product ? (int) $product->get_meta( self::AUTO_COURSE ) : 0;
		// A copied course still points at the original's product: it gets its own.
		if ( $product && $owner && $owner !== $course_id ) {
			$product = null;
			$pid     = 0;
		}
		// The admin moved the course to another product: retire the one made for it.
		if ( $old && $old !== $pid ) {
			self::retire( $course_id, $old );
		}
		$paid = 'paid' === $s['price_type'] && (float) $s['price'] > 0;
		if ( ! $product && ! $paid ) {
			self::link( $course_id, 0 );
			return;
		}
		if ( $product && ! $owner ) {
			self::link( $course_id, $pid ); // Linked by hand: WooCommerce owns its price.
			return;
		}
		if ( ! $product ) {
			$product = self::made_for( $course_id );
		}
		if ( ! $product ) {
			$product = new \WC_Product_Simple();
			$product->update_meta_data( self::AUTO_COURSE, $course_id );
		}
		$this->fill( $product, $course_id, $s );
		$pid = (int) $product->save();
		self::link( $course_id, $pid );
	}

	/** The product made for a course earlier (it was linked to another one since), or null. */
	private static function made_for( $course_id ) {
		$ids     = get_posts(
			array(
				'post_type'      => 'product',
				'post_status'    => array( 'publish', 'draft', 'private', 'pending' ),
				'posts_per_page' => 1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
				'meta_key'       => self::AUTO_COURSE, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one product per course.
				'meta_value'     => (int) $course_id, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			)
		);
		$product = $ids ? wc_get_product( (int) $ids[0] ) : null;
		return $product && $product->is_type( 'simple' ) ? $product : null;
	}

	/** Copies a course into its product. */
	private function fill( $product, $course_id, array $s ) {
		$paid = 'paid' === $s['price_type'] && (float) $s['price'] > 0;
		$sale = '' !== (string) $s['sale_price'] && (float) $s['sale_price'] < (float) $s['price'] ? (string) $s['sale_price'] : '';
		$product->set_name( get_the_title( $course_id ) );
		$product->set_virtual( true );
		$product->set_sold_individually( true );
		$product->set_regular_price( $paid ? (string) $s['price'] : '' );
		$product->set_sale_price( $paid ? $sale : '' );
		$product->set_status( $paid && 'publish' === get_post_status( $course_id ) ? 'publish' : 'draft' );
		$product->set_catalog_visibility( yalla_lms()->settings()->enabled( 'monetization.hide_course_products_on_shop_page' ) ? 'hidden' : 'visible' );
		$product->set_short_description( (string) get_the_excerpt( $course_id ) );
		$product->set_image_id( (int) get_post_thumbnail_id( $course_id ) );
	}

	/** A course published, drafted or trashed: its own product follows. */
	public function course_status_changed( $new_status, $old_status, $post ) {
		if ( $new_status === $old_status || ! $post || Post_Types::COURSE !== $post->post_type ) {
			return;
		}
		$pid     = (int) Course::get( $post->ID, 'wc_product_id' );
		$product = $pid ? wc_get_product( $pid ) : null;
		if ( ! $product || (int) $product->get_meta( self::AUTO_COURSE ) !== (int) $post->ID ) {
			return;
		}
		$this->fill( $product, (int) $post->ID, Course::settings( $post->ID ) );
		if ( 'publish' !== $new_status ) {
			$product->set_status( 'draft' );
		}
		$product->save();
	}

	/** Once per version: paid courses saved before WooCommerce was active get their products. */
	public function maybe_backfill() {
		$flag = 'yalla_lms_wc_products';
		if ( get_option( $flag ) === YALLA_LMS_VERSION || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		update_option( $flag, YALLA_LMS_VERSION, false );
		$ids = get_posts(
			array(
				'post_type'      => Post_Types::COURSE,
				'post_status'    => array( 'publish', 'private', 'draft', 'pending', 'future' ),
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);
		foreach ( $ids as $id ) {
			$this->sync_product( (int) $id, Course::settings( $id ) );
		}
	}

	/** Product screen › General: the courses this product gives access to. */
	public function product_field() {
		global $post;
		$pid     = $post ? (int) $post->ID : 0;
		$linked  = $pid ? self::courses_of_product( $pid ) : array();
		$owner   = $pid ? (int) get_post_meta( $pid, self::AUTO_COURSE, true ) : 0;
		$sells   = $pid && ! $owner && self::courses_selling( $pid );
		$courses = get_posts(
			array(
				'post_type'      => Post_Types::COURSE,
				'post_status'    => array( 'publish', 'private', 'draft', 'pending', 'future' ),
				'posts_per_page' => -1,
				'orderby'        => 'title',
				'order'          => 'ASC',
			)
		);
		echo '<div class="options_group"><p class="form-field"><label for="yl_courses">' . esc_html__( 'Yalla LMS courses', 'yalla-lms' ) . '</label>';
		echo '<select id="yl_courses" name="yl_courses[]" multiple="multiple" style="width:50%;min-height:7em">';
		foreach ( $courses as $c ) {
			echo '<option value="' . (int) $c->ID . '"' . selected( in_array( (int) $c->ID, $linked, true ), true, false ) . '>' . esc_html( get_the_title( $c ) ) . '</option>';
		}
		echo '</select> <span class="description">' . esc_html__( 'Buying this product enrols the buyer in these courses. Pick several to sell them as a bundle.', 'yalla-lms' ) . '</span></p>';
		if ( $owner ) {
			/* translators: %s: course title */
			echo '<p class="form-field"><span class="description">' . esc_html( sprintf( __( 'Made for the course “%s”: its title, prices and status follow the course.', 'yalla-lms' ), get_the_title( $owner ) ) ) . '</span></p>';
		} else {
			echo '<p class="form-field"><label for="yl_sell_on_course">' . esc_html__( 'Course page', 'yalla-lms' ) . '</label><input type="checkbox" id="yl_sell_on_course" name="yl_sell_on_course" value="1"' . checked( $sells, true, false ) . '> <span class="description">' . esc_html__( 'The Buy button on these courses’ pages sells this product, with its own price.', 'yalla-lms' ) . '</span></p>';
		}
		echo '</div>';
	}

	/**
	 * Saves the product's courses. WooCommerce checked its nonce and the edit
	 * capability before this action; the nonce is checked again and each course too.
	 *
	 * @param \WC_Product $product Product being saved.
	 */
	public function save_product_field( $product ) {
		$pid = (int) $product->get_id();
		if ( ! $pid || ! isset( $_POST['woocommerce_meta_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['woocommerce_meta_nonce'] ) ), 'woocommerce_save_data' ) ) {
			return;
		}
		$want  = isset( $_POST['yl_courses'] ) ? array_map( 'absint', (array) wp_unslash( $_POST['yl_courses'] ) ) : array();
		$want  = array_values( array_filter( $want, array( Course::class, 'is_course' ) ) );
		$owner = (int) $product->get_meta( self::AUTO_COURSE );
		$sell  = ! $owner && ! empty( $_POST['yl_sell_on_course'] );
		$product->update_meta_data( self::PRODUCT_COURSES, array_values( array_diff( $want, $owner ? array( $owner ) : array() ) ) );
		foreach ( self::courses_selling( $pid ) as $cid ) {
			// No longer sold here: the course goes back to a product of its own.
			if ( Course::can_edit( $cid ) && $cid !== $owner && ( ! $sell || ! in_array( $cid, $want, true ) ) ) {
				self::link( $cid, 0 );
				$this->sync_product( $cid, Course::settings( $cid ) );
			}
		}
		if ( $sell ) {
			foreach ( $want as $cid ) {
				if ( Course::can_edit( $cid ) && (int) Course::get( $cid, 'wc_product_id' ) !== $pid ) {
					self::retire( $cid, (int) Course::get( $cid, 'wc_product_id' ) );
					self::link( $cid, $pid );
				}
			}
		}
	}

	/** Drafts the product Yalla LMS made for a course, once the course is sold by another. */
	private static function retire( $course_id, $product_id ) {
		$previous = $product_id ? wc_get_product( $product_id ) : null;
		if ( $previous && (int) $course_id === (int) $previous->get_meta( self::AUTO_COURSE ) ) {
			$previous->set_status( 'draft' );
			$previous->save();
		}
	}

	/* ----------------------------------------------------------------- buying */

	/** Where the course is bought: the buy link (adds the product, opens the checkout). */
	public static function buy_url( $course_id ) {
		$pid = self::product_of( $course_id );
		return $pid ? add_query_arg( self::BUY, $pid, wc_get_checkout_url() ) : '';
	}

	public function checkout_url( $url, $course_id ) {
		$buy = self::selling() ? self::buy_url( (int) $course_id ) : '';
		return '' !== $buy ? $buy : $url;
	}

	/** Course page button for a paid course. */
	public function buy_button( $html, $course_id ) {
		$uid = get_current_user_id();
		if ( $uid && Enrolments::is_enrolled( $uid, $course_id ) ) {
			return '<a class="yl-cbtn pri" href="' . esc_url( Learning::resume_url( $uid, $course_id ) ) . '">' . esc_html__( 'Continue course', 'yalla-lms' ) . '</a>';
		}
		$off = '<button class="yl-cbtn pri" type="button" disabled>' . esc_html__( 'Not on sale yet', 'yalla-lms' ) . '</button>';
		if ( ! self::selling() ) {
			return $off;
		}
		$pid     = self::product_of( $course_id );
		$product = $pid ? wc_get_product( $pid ) : null;
		if ( ! $product || ! $product->is_purchasable() || ! $product->is_in_stock() ) {
			return $off;
		}
		$in_cart = function_exists( 'WC' ) && WC()->cart && WC()->cart->find_product_in_cart( WC()->cart->generate_cart_id( $pid ) );
		return '<a class="yl-cbtn pri" href="' . esc_url( self::buy_url( $course_id ) ) . '">' . ( $in_cart ? esc_html__( 'Go to checkout', 'yalla-lms' ) : esc_html__( 'Buy now', 'yalla-lms' ) ) . '</a>';
	}

	/**
	 * The buy link: puts the course's product in the cart (once) and opens
	 * the checkout. "coupon" is applied too (the Yallapp app's checkout link).
	 */
	public function handle_buy() {
		// phpcs:disable WordPress.Security.NonceVerification -- adds a product to the visitor's own cart, like WooCommerce's ?add-to-cart.
		if ( empty( $_GET[ self::BUY ] ) || is_admin() || wp_doing_ajax() ) {
			return;
		}
		$pid    = absint( $_GET[ self::BUY ] );
		$coupon = isset( $_GET['coupon'] ) ? wc_format_coupon_code( sanitize_text_field( wp_unslash( $_GET['coupon'] ) ) ) : '';
		// phpcs:enable
		$courses = self::courses_of_product( $pid );
		$product = $pid ? wc_get_product( $pid ) : null;
		$back    = $courses ? get_permalink( $courses[0] ) : home_url( '/' );
		if ( ! $courses || ! $product || ! self::selling() || ! $product->is_purchasable() || self::closed( $courses ) ) {
			wp_safe_redirect( $back );
			exit;
		}
		$uid = get_current_user_id();
		if ( $uid && self::owns_all( $uid, $courses ) ) {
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
		if ( $cart && '' !== $coupon && ! $cart->has_discount( $coupon ) ) {
			$cart->apply_coupon( $coupon );
		}
		wp_safe_redirect( wc_get_checkout_url() );
		exit;
	}

	private static function owns_all( $user_id, array $courses ) {
		foreach ( $courses as $cid ) {
			// A course joined through a membership can still be bought, to keep it after the plan ends.
			$row = Enrolments::is_enrolled( $user_id, $cid ) ? Enrolments::get( $user_id, $cid ) : null;
			if ( ! $row || 'membership' === $row['source'] ) {
				return false;
			}
		}
		return (bool) $courses;
	}

	/** Why a product's courses can't be sold now (closed, full, paused), or null. */
	private static function closed( array $courses ) {
		foreach ( $courses as $cid ) {
			$open = Course::enrolment_open( $cid );
			if ( is_wp_error( $open ) ) {
				return $open;
			}
		}
		return null;
	}

	/** A student can't buy a course they already have, or one that is closed or full. */
	public function refuse_owned( $passed, $product_id ) {
		$uid     = get_current_user_id();
		$courses = self::courses_of_product( $product_id );
		if ( ! $passed || ! $courses ) {
			return $passed;
		}
		if ( $uid && self::owns_all( $uid, $courses ) ) {
			wc_add_notice( __( 'You’re already enrolled in this course.', 'yalla-lms' ), 'error' );
			return false;
		}
		$closed = self::closed( $courses );
		if ( $closed ) {
			wc_add_notice( $closed->get_error_message(), 'error' );
			return false;
		}
		return $passed;
	}

	/** Guest checkout for courses only when Settings › Monetization › Enable Guest Mode is on. */
	public function registration_required( $required ) {
		if ( $required || yalla_lms()->settings()->enabled( 'monetization.enable_guest_mode' ) || ! WC()->cart ) {
			return $required;
		}
		foreach ( WC()->cart->get_cart() as $item ) {
			if ( self::courses_of_product( ! empty( $item['variation_id'] ) ? $item['variation_id'] : $item['product_id'] ) || self::courses_of_product( $item['product_id'] ) ) {
				return true;
			}
		}
		return $required;
	}

	/**
	 * Cash on delivery: WooCommerce puts the order in "processing" before any
	 * money is taken, which would open the courses. An order with courses or a
	 * membership plan waits "on hold" instead, until the admin marks it
	 * completed once it's paid.
	 *
	 * @param string    $status Status WooCommerce would use.
	 * @param \WC_Order $order  Order.
	 * @return string
	 */
	public function cod_waits( $status, $order = null ) {
		if ( ! $order instanceof \WC_Order ) {
			return $status;
		}
		if ( self::order_courses( $order ) ) {
			return 'on-hold';
		}
		foreach ( $order->get_items() as $item ) {
			if ( is_callable( array( $item, 'get_product_id' ) ) && Memberships::plan_of_product( $item->get_product_id() ) ) {
				return 'on-hold';
			}
		}
		return $status;
	}

	/** Paid orders of course products only go straight to completed (Settings › Monetization). */
	public function auto_complete( $status, $order_id, $order = null ) {
		if ( 'processing' !== $status || ! yalla_lms()->settings()->enabled( 'monetization.automatically_complete_woocommerce_orders' ) ) {
			return $status;
		}
		$order = $order ? $order : wc_get_order( $order_id );
		$lines = $order ? self::lines( $order ) : array();
		if ( ! $lines ) {
			return $status;
		}
		$map = self::map_for( $lines );
		foreach ( $order->get_items() as $item ) {
			$product = $item->get_product();
			if ( ! $product || ! $product->is_virtual() || ! self::courses_in( array( self::line( $item ) ), $map ) ) {
				return $status;
			}
		}
		return 'completed';
	}

	/** Course products stay out of the shop when Settings › Monetization says so. */
	public function hide_from_shop( $meta_query ) {
		if ( yalla_lms()->settings()->enabled( 'monetization.hide_course_products_on_shop_page' ) ) {
			$meta_query[] = array(
				'key'     => self::AUTO_COURSE,
				'compare' => 'NOT EXISTS',
			);
		}
		return $meta_query;
	}

	/**
	 * Settings › Monetization › Auto Redirect to Courses: once an order with courses
	 * is completed (access given), its "order received" page opens the student's courses.
	 */
	public function redirect_to_courses() {
		if ( ! yalla_lms()->settings()->enabled( 'monetization.auto_redirect_to_courses' ) || ! function_exists( 'is_order_received_page' ) || ! is_order_received_page() ) {
			return;
		}
		$order = wc_get_order( absint( get_query_var( 'order-received' ) ) );
		$key   = isset( $_GET['key'] ) ? sanitize_text_field( wp_unslash( $_GET['key'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- WooCommerce's own order key check.
		if ( ! $order || ! $order->key_is_valid( $key ) || ! $order->has_status( 'completed' ) ) {
			return;
		}
		$uid = get_current_user_id();
		if ( ! $uid || (int) $order->get_customer_id() !== $uid ) {
			return;
		}
		$courses = array_values( array_filter( self::order_courses( $order ), array( Course::class, 'is_course' ) ) );
		if ( ! $courses ) {
			return;
		}
		$to = 1 === count( $courses ) && Enrolments::is_enrolled( $uid, $courses[0] ) ? Learning::resume_url( $uid, $courses[0] ) : \YallaLMS\Courses\Dashboard::url( 'courses' );
		wp_safe_redirect( $to );
		exit;
	}

	/* ----------------------------------------------------------------- access */

	private static function line( $item ) {
		return array(
			'product_id'   => (int) $item->get_product_id(),
			'variation_id' => (int) $item->get_variation_id(),
		);
	}

	private static function lines( $order ) {
		$out = array();
		foreach ( $order->get_items() as $item ) {
			if ( is_callable( array( $item, 'get_product_id' ) ) ) {
				$out[] = self::line( $item );
			}
		}
		return $out;
	}

	/** Course ids an order gives. */
	public static function order_courses( $order ) {
		$lines = self::lines( $order );
		return $lines ? self::courses_in( $lines, self::map_for( $lines ) ) : array();
	}

	/**
	 * The buyer's account: the order's customer, else the account with the
	 * billing email, else a new one (guest checkout). A phone alone never
	 * attaches an order to someone else's account.
	 *
	 * @param \WC_Order $order Order.
	 * @return int User id or 0.
	 */
	private function buyer( $order ) {
		$uid = (int) $order->get_customer_id();
		if ( $uid && get_userdata( $uid ) ) {
			return $uid;
		}
		$email = sanitize_email( (string) $order->get_billing_email() );
		$user  = $email ? get_user_by( 'email', $email ) : false;
		$phone = Phone::normalize( (string) $order->get_billing_phone(), (string) yalla_lms()->settings()->get( 'login.default_country_code', '+20 Egypt' ) );
		if ( ! $user && is_email( $email ) ) {
			$login = sanitize_user( strtok( $email, '@' ), true );
			$login = '' !== $login ? $login : 'student';
			$base  = $login;
			$i     = 1;
			while ( username_exists( $login ) ) {
				$login = $base . ( ++$i );
			}
			$new = wp_insert_user(
				array(
					'user_login'   => $login,
					'user_email'   => $email,
					'user_pass'    => wp_generate_password( 24 ),
					'first_name'   => sanitize_text_field( (string) $order->get_billing_first_name() ),
					'last_name'    => sanitize_text_field( (string) $order->get_billing_last_name() ),
					'display_name' => trim( sanitize_text_field( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() ) ),
				)
			);
			if ( is_wp_error( $new ) ) {
				return 0;
			}
			// The phone is saved only when no other account uses it (it signs in with WhatsApp).
			if ( '' !== $phone && ! Phone::user_by_phone( $phone ) ) {
				update_user_meta( $new, Phone::META, $phone );
			}
			wp_new_user_notification( $new, null, 'user' ); // A link to set a password.
			$user = get_userdata( $new );
		}
		if ( ! $user ) {
			return 0;
		}
		$order->set_customer_id( $user->ID );
		$order->save();
		return (int) $user->ID;
	}

	/**
	 * Order processing or completed: enrols the buyer in its courses. Runs
	 * again harmlessly (an active enrolment is kept as it is).
	 *
	 * @param int $order_id Order.
	 */
	public function grant( $order_id ) {
		$order   = wc_get_order( $order_id );
		$courses = $order ? self::order_courses( $order ) : array();
		if ( ! $courses ) {
			return;
		}
		$uid = $this->buyer( $order );
		if ( ! $uid ) {
			$order->add_order_note( __( 'Yalla LMS couldn’t enrol the buyer: the order has no customer account or email.', 'yalla-lms' ) );
			return;
		}
		$given = array();
		foreach ( $courses as $cid ) {
			if ( Enrolments::is_enrolled( $uid, $cid ) ) {
				continue;
			}
			$row = Enrolments::enrol( $uid, $cid, 'order', (int) $order->get_id(), true );
			if ( ! is_wp_error( $row ) ) {
				$given[] = get_the_title( $cid );
			}
		}
		$order->update_meta_data(
			self::ORDER_ACCESS,
			array(
				'user'    => $uid,
				'courses' => $courses,
			)
		);
		$order->save();
		if ( $given ) {
			/* translators: %s: course titles */
			$order->add_order_note( sprintf( __( 'Yalla LMS enrolled the student in: %s', 'yalla-lms' ), implode( ', ', $given ) ) );
		}
	}

	public function revoke_refunded( $order_id ) {
		$this->revoke( $order_id, 'refunded' );
	}

	/**
	 * Refunded, cancelled or failed: ends the access this order gave. Access
	 * that came from elsewhere (another order, an admin) stays.
	 *
	 * @param int    $order_id Order.
	 * @param string $status   Enrolment status to set.
	 */
	public function revoke( $order_id, $status = 'cancelled' ) {
		$order  = wc_get_order( $order_id );
		$access = $order ? $order->get_meta( self::ORDER_ACCESS ) : null;
		if ( ! is_array( $access ) || empty( $access['user'] ) ) {
			return;
		}
		$ended = array();
		foreach ( (array) $access['courses'] as $cid ) {
			$row = Enrolments::get( (int) $access['user'], (int) $cid );
			if ( $row && 'order' === $row['source'] && (int) $row['order_id'] === (int) $order->get_id() && in_array( $row['status'], Enrolments::ACTIVE, true ) ) {
				Enrolments::cancel( (int) $access['user'], (int) $cid, 'refunded' === $status ? 'refunded' : 'cancelled' );
				$ended[] = get_the_title( (int) $cid );
			}
		}
		if ( $ended ) {
			/* translators: %s: course titles */
			$order->add_order_note( sprintf( __( 'Yalla LMS removed access to: %s', 'yalla-lms' ), implode( ', ', $ended ) ) );
		}
	}

	/* ----------------------------------------------------------------- orders */

	/** Money as plain text in the shop's format ("E£1,250.00"). */
	private static function money( $amount, $currency ) {
		$text = wp_strip_all_tags( wc_price( (float) $amount, array( 'currency' => $currency ) ) );
		return trim( str_replace( "\xC2\xA0", ' ', html_entity_decode( $text, ENT_QUOTES, 'UTF-8' ) ) );
	}

	private static function decimal( $amount ) {
		return wc_format_decimal( (float) $amount, wc_get_price_decimals() );
	}

	/**
	 * The student's WooCommerce orders that contain courses, as the Yallapp
	 * app's Order shape (docs/api/openapi.yaml), newest first. view_url is
	 * WooCommerce's own My Account page for the order.
	 *
	 * @param array $orders  Orders so far.
	 * @param int   $user_id Student.
	 * @return array
	 */
	public function user_orders( $orders, $user_id ) {
		if ( ! self::active() || ! $user_id ) {
			return (array) $orders;
		}
		$out = array();
		foreach ( wc_get_orders(
			array(
				'customer_id' => (int) $user_id,
				'type'        => 'shop_order',
				'limit'       => 100,
				'orderby'     => 'date',
				'order'       => 'DESC',
			)
		) as $order ) {
			if ( 'checkout-draft' === $order->get_status() ) {
				continue; // An unfinished checkout, not an order the student placed.
			}
			$shape = self::order_shape( $order );
			if ( $shape ) {
				$out[] = $shape;
			}
		}
		return array_merge( (array) $orders, $out );
	}

	/** One order as the app's Order, or null when it holds no course. */
	public static function order_shape( $order ) {
		$lines = self::lines( $order );
		$map   = self::map_for( $lines );
		if ( ! self::courses_in( $lines, $map ) ) {
			return null;
		}
		$cur      = $order->get_currency();
		$included = 'incl' === get_option( 'woocommerce_tax_display_cart' );
		$items    = array();
		$subtotal = 0.0;
		foreach ( $order->get_items() as $item ) {
			$courses   = self::courses_in( array( self::line( $item ) ), $map );
			$product   = $item->get_product();
			$image     = $product && $product->get_image_id() ? wp_get_attachment_image_url( $product->get_image_id(), 'medium' ) : ( $courses ? get_the_post_thumbnail_url( $courses[0], 'medium' ) : '' );
			$total     = (float) $order->get_line_total( $item, $included );
			$subtotal += (float) $order->get_line_subtotal( $item, $included );
			$items[]   = array(
				'name'         => $item->get_name(),
				'course_id'    => $courses ? $courses[0] : null,
				'product_id'   => (int) $item->get_product_id(),
				'quantity'     => max( 1, (int) $item->get_quantity() ),
				'image_url'    => $image ? $image : null,
				'options'      => array(),
				'total'        => self::money( $total, $cur ),
				'currency'     => $cur,
				'total_amount' => self::decimal( $total ),
			);
		}
		$fees = array();
		foreach ( $order->get_fees() as $fee ) {
			$fees[] = array(
				'label'  => $fee->get_name(),
				'amount' => self::money( (float) $fee->get_total() + ( $included ? (float) $fee->get_total_tax() : 0 ), $cur ),
			);
		}
		$labels = array();
		foreach ( $order->get_tax_totals() as $t ) {
			$labels[] = $t->label;
		}
		$codes    = $order->get_coupon_codes();
		$refunded = (float) $order->get_total_refunded();
		$created  = $order->get_date_created();
		return array(
			'id'                    => (int) $order->get_id(),
			'number'                => (string) $order->get_order_number(),
			'status'                => self::app_status( $order->get_status() ),
			'status_label'          => wc_get_order_status_name( $order->get_status() ),
			'total'                 => self::money( $order->get_total(), $cur ),
			'currency'              => $cur,
			'total_amount'          => self::decimal( $order->get_total() ),
			'refunded_total'        => $refunded > 0 ? self::money( $refunded, $cur ) : null,
			'refunded_total_amount' => $refunded > 0 ? self::decimal( $refunded ) : null,
			'created_at'            => $created ? gmdate( 'Y-m-d\TH:i:s\Z', $created->getTimestamp() ) : gmdate( 'Y-m-d\TH:i:s\Z' ),
			'items'                 => $items,
			'amounts'               => array(
				'subtotal' => self::money( $subtotal, $cur ),
				'discount' => (float) $order->get_total_discount( ! $included ) > 0 ? array(
					'code'   => $codes ? implode( ', ', $codes ) : null,
					'amount' => self::money( $order->get_total_discount( ! $included ), $cur ),
				) : null,
				'points'   => null,
				'shipping' => (float) $order->get_shipping_total() > 0 ? array(
					'zone'   => $order->get_shipping_method() ? $order->get_shipping_method() : null,
					'amount' => self::money( (float) $order->get_shipping_total() + ( $included ? (float) $order->get_shipping_tax() : 0 ), $cur ),
				) : null,
				'slot_fee' => null,
				'fees'     => $fees,
				'tax'      => (float) $order->get_total_tax() > 0 ? array(
					'label'    => $labels ? implode( ', ', $labels ) : __( 'Tax', 'yalla-lms' ),
					'included' => $included,
					'amount'   => self::money( $order->get_total_tax(), $cur ),
				) : null,
				'total'    => self::money( $order->get_total(), $cur ),
			),
			'pay_outside'           => null,
			'receipt_url'           => null,
			'view_url'              => $order->get_view_order_url(),
		);
	}

	/* ------------------------------------------------------------ Yalla Admin */

	/**
	 * Store items of the Yalla Admin menu: with WooCommerce active, Orders,
	 * Products and Coupons open WooCommerce's own screens; the rest stay "Soon".
	 *
	 * @param array $items Menu items (view, icon, label, ready[, url]).
	 * @return array
	 */
	public static function store_nav( array $items ) {
		if ( ! self::active() ) {
			return $items;
		}
		$hpos = class_exists( '\Automattic\WooCommerce\Utilities\OrderUtil' ) && \Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
		$urls = array(
			'orders'   => $hpos ? admin_url( 'admin.php?page=wc-orders' ) : admin_url( 'edit.php?post_type=shop_order' ),
			'products' => admin_url( 'edit.php?post_type=product' ),
			'coupons'  => admin_url( 'edit.php?post_type=shop_coupon' ),
		);
		foreach ( $items as $i => $it ) {
			if ( isset( $urls[ $it[0] ] ) ) {
				$items[ $i ][4] = $urls[ $it[0] ];
			}
		}
		return $items;
	}
}
