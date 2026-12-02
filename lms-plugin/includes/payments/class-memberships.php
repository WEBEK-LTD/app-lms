<?php
/**
 * Memberships: admin-defined plans sold through WooCommerce.
 *
 * - A plan (post type yl_plan) gives access to all courses, chosen
 *   categories or chosen courses, for a period (days, months, a year or
 *   lifetime). Each plan is sold as a virtual WooCommerce product that Yalla
 *   LMS creates and keeps in step, like course products. Prices are the
 *   admin's; a plan without a price is not on sale.
 * - Paying starts the period; the membership ends at its expiry. Courses
 *   joined through it (enrolment source "membership", order_id = the
 *   membership id) end with it, unless the course was bought separately.
 * - Renewal: with WooCommerce Subscriptions active, the plan product is a
 *   subscription product and its hooks extend or end the membership.
 *   Otherwise, Settings › Monetization › Renewal Reminder days before the end
 *   a pending renewal order is created and the student is reminded on
 *   WhatsApp, then by email; paying it extends the membership.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Payments;

use WP_Error;
use YallaLMS\Core\Installer;
use YallaLMS\Core\Emails;
use YallaLMS\Core\Notifier;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Memberships {

	const PLAN     = 'yl_plan';
	const META     = '_yl_plan';
	const AUTO     = '_yl_plan_auto';
	const RENEWAL  = '_yl_renewal_of';
	const DONE     = '_yl_membership_done';
	const CRON     = 'yalla_lms_membership_tasks';
	const BUY      = 'yl_plan';
	const STATUSES = array( 'active', 'on_hold', 'expired', 'cancelled' );

	public function register() {
		add_action( 'init', array( $this, 'post_type' ) );
		add_action( 'init', array( $this, 'schedule' ) );
		add_action( self::CRON, array( $this, 'tasks' ) );
		add_action( 'admin_post_yalla_plan_save', array( $this, 'handle_plan_save' ) );
		add_action( 'admin_post_yalla_plan_trash', array( $this, 'handle_plan_trash' ) );
		add_action( 'admin_post_yalla_membership_admin', array( $this, 'handle_admin' ) );
		add_action( 'admin_post_yalla_membership_join', array( $this, 'handle_join' ) );
		add_action( 'admin_post_yalla_membership_renew', array( $this, 'handle_renew' ) );
		add_filter( 'yalla_lms_buy_button', array( $this, 'course_box' ), 20, 2 );
		if ( ! WooCommerce::active() ) {
			return;
		}
		add_action( 'wp_loaded', array( $this, 'handle_buy' ), 26 );
		add_filter( 'woocommerce_checkout_registration_required', array( $this, 'registration_required' ), 20 );
		add_action( 'woocommerce_order_status_processing', array( $this, 'bought_separately' ), 5 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'bought_separately' ), 5 );
		add_action( 'woocommerce_order_status_processing', array( $this, 'paid' ), 15 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'paid' ), 15 );
		add_action( 'woocommerce_order_status_refunded', array( $this, 'unpaid' ), 15 );
		add_action( 'woocommerce_order_status_cancelled', array( $this, 'unpaid' ), 15 );
		// WooCommerce Subscriptions.
		add_action( 'woocommerce_subscription_status_active', array( $this, 'wcs_active' ) );
		add_action( 'woocommerce_subscription_renewal_payment_complete', array( $this, 'wcs_active' ) );
		add_action( 'woocommerce_subscription_status_pending-cancel', array( $this, 'wcs_active' ) );
		add_action( 'woocommerce_subscription_status_on-hold', array( $this, 'wcs_hold' ) );
		add_action( 'woocommerce_subscription_status_cancelled', array( $this, 'wcs_end' ) );
		add_action( 'woocommerce_subscription_status_expired', array( $this, 'wcs_end' ) );
	}

	public function post_type() {
		register_post_type(
			self::PLAN,
			array(
				'label'           => __( 'Membership plans', 'yalla-lms' ),
				'public'          => false,
				'show_ui'         => false,
				'show_in_rest'    => false,
				'supports'        => array( 'title', 'editor' ),
				'capability_type' => 'post',
				'map_meta_cap'    => true,
			)
		);
	}

	public function schedule() {
		if ( ! wp_next_scheduled( self::CRON ) ) {
			wp_schedule_event( time() + 300, 'hourly', self::CRON );
		}
	}

	/** WooCommerce Subscriptions is active. */
	public static function wcs() {
		return class_exists( 'WC_Subscriptions' ) && function_exists( 'wcs_get_subscriptions_for_order' );
	}

	private static function t() {
		return Installer::table( 'memberships' );
	}

	/* ---------------------------------------------------------------- plans */

	public static function defaults() {
		return array(
			'scope'      => 'all',  // all | categories | courses.
			'categories' => array(),
			'courses'    => array(),
			'count'      => 1,
			'unit'       => 'months', // days | months | year | lifetime.
			'price'      => '',
			'sale_price' => '',
			'product_id' => 0,
		);
	}

	/** A plan with its settings, title and status, or null. */
	public static function plan( $id ) {
		$p = get_post( (int) $id );
		if ( ! $p || self::PLAN !== $p->post_type ) {
			return null;
		}
		$s = get_post_meta( $p->ID, self::META, true );
		return array_merge(
			self::defaults(),
			is_array( $s ) ? $s : array(),
			array(
				'id'          => (int) $p->ID,
				'title'       => $p->post_title,
				'description' => $p->post_content,
				'status'      => $p->post_status,
			)
		);
	}

	/** Plans (published only by default). */
	public static function plans( $all = false ) {
		$ids = get_posts(
			array(
				'post_type'      => self::PLAN,
				'post_status'    => $all ? array( 'publish', 'draft' ) : 'publish',
				'posts_per_page' => 100,
				'orderby'        => 'menu_order title',
				'order'          => 'ASC',
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);
		return array_values( array_filter( array_map( array( __CLASS__, 'plan' ), $ids ) ) );
	}

	/** "1 month", "3 days", "1 year", "Lifetime". */
	public static function period_label( array $plan ) {
		$n = max( 1, (int) $plan['count'] );
		switch ( $plan['unit'] ) {
			case 'days':
				/* translators: %d: days */
				return sprintf( _n( '%d day', '%d days', $n, 'yalla-lms' ), $n );
			case 'months':
				/* translators: %d: months */
				return sprintf( _n( '%d month', '%d months', $n, 'yalla-lms' ), $n );
			case 'year':
				/* translators: %d: years */
				return sprintf( _n( '%d year', '%d years', $n, 'yalla-lms' ), $n );
		}
		return __( 'Lifetime', 'yalla-lms' );
	}

	/** What a plan covers, in words. */
	public static function scope_label( array $plan ) {
		if ( 'all' === $plan['scope'] ) {
			return __( 'All courses', 'yalla-lms' );
		}
		if ( 'categories' === $plan['scope'] ) {
			$names = array();
			foreach ( (array) $plan['categories'] as $tid ) {
				$t = get_term( (int) $tid, Post_Types::CATEGORY );
				if ( $t && ! is_wp_error( $t ) ) {
					$names[] = $t->name;
				}
			}
			/* translators: %s: category names */
			return sprintf( __( 'Courses in: %s', 'yalla-lms' ), implode( ', ', $names ) );
		}
		/* translators: %d: number of courses */
		return sprintf( _n( '%d chosen course', '%d chosen courses', count( (array) $plan['courses'] ), 'yalla-lms' ), count( (array) $plan['courses'] ) );
	}

	/** The plan's price now (sale price when set), or null when it has none. */
	public static function price( array $plan ) {
		if ( '' === (string) $plan['price'] || (float) $plan['price'] <= 0 ) {
			return null;
		}
		return '' !== (string) $plan['sale_price'] && (float) $plan['sale_price'] < (float) $plan['price'] ? (float) $plan['sale_price'] : (float) $plan['price'];
	}

	public static function covers( array $plan, $course_id ) {
		$cats = wp_get_object_terms( (int) $course_id, Post_Types::CATEGORY, array( 'fields' => 'ids' ) );
		return Money_Math::covers( $plan, (int) $course_id, is_wp_error( $cats ) ? array() : $cats );
	}

	/** Published plans that cover a course. */
	public static function plans_for( $course_id ) {
		return array_values(
			array_filter(
				self::plans(),
				function ( $p ) use ( $course_id ) {
					return self::covers( $p, $course_id );
				}
			)
		);
	}

	/**
	 * Saves a plan from Yalla Admin.
	 *
	 * @param int   $id    Plan (0 = new).
	 * @param array $in    Posted values.
	 * @return int|WP_Error Plan id.
	 */
	public static function save_plan( $id, array $in ) {
		$title = isset( $in['title'] ) ? sanitize_text_field( $in['title'] ) : '';
		if ( '' === $title ) {
			return new WP_Error( 'title', __( 'Give the plan a name.', 'yalla-lms' ) );
		}
		$s               = self::defaults();
		$old             = $id ? self::plan( $id ) : null;
		$s['product_id'] = $old ? (int) $old['product_id'] : 0;
		$s['scope']      = isset( $in['scope'] ) && in_array( $in['scope'], array( 'all', 'categories', 'courses' ), true ) ? $in['scope'] : 'all';
		$s['categories'] = array_values( array_filter( array_map( 'absint', isset( $in['categories'] ) ? (array) $in['categories'] : array() ) ) );
		$s['courses']    = array_values( array_filter( array_map( 'absint', isset( $in['courses'] ) ? (array) $in['courses'] : array() ), array( Course::class, 'is_course' ) ) );
		$s['unit']       = isset( $in['unit'] ) && in_array( $in['unit'], Money_Math::UNITS, true ) ? $in['unit'] : 'months';
		$s['count']      = max( 1, min( 3650, isset( $in['count'] ) ? (int) $in['count'] : 1 ) );
		foreach ( array( 'price', 'sale_price' ) as $k ) {
			$v       = isset( $in[ $k ] ) ? trim( (string) $in[ $k ] ) : '';
			$s[ $k ] = '' === $v || ! is_numeric( $v ) ? '' : (string) round( max( 0, (float) $v ), 2 );
		}
		if ( 'categories' === $s['scope'] && ! $s['categories'] ) {
			return new WP_Error( 'categories', __( 'Pick at least one category, or choose another option for what the plan includes.', 'yalla-lms' ) );
		}
		if ( 'courses' === $s['scope'] && ! $s['courses'] ) {
			return new WP_Error( 'courses', __( 'Pick at least one course, or choose another option for what the plan includes.', 'yalla-lms' ) );
		}
		if ( '' !== $s['sale_price'] && '' !== $s['price'] && (float) $s['sale_price'] >= (float) $s['price'] ) {
			return new WP_Error( 'sale_price', __( 'The sale price has to be lower than the regular price.', 'yalla-lms' ) );
		}
		$status = isset( $in['status'] ) && 'draft' === $in['status'] ? 'draft' : 'publish';
		$post   = array(
			'post_type'    => self::PLAN,
			'post_title'   => $title,
			'post_content' => isset( $in['description'] ) ? sanitize_textarea_field( $in['description'] ) : '',
			'post_status'  => $status,
		);
		if ( $old ) {
			$post['ID'] = (int) $id;
			$id         = wp_update_post( $post, true );
		} else {
			$id = wp_insert_post( $post, true );
		}
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		update_post_meta( $id, self::META, $s );
		self::sync_product( (int) $id );
		return (int) $id;
	}

	/* ------------------------------------------------------------- products */

	/** The plan whose product this is, or 0. */
	public static function plan_of_product( $product_id ) {
		return (int) get_post_meta( (int) $product_id, self::AUTO, true );
	}

	/**
	 * The plan's product, kept in step: name, description, price, status; a
	 * subscription product when WooCommerce Subscriptions is active (lifetime
	 * plans stay one-time products).
	 *
	 * @param int $plan_id Plan.
	 */
	public static function sync_product( $plan_id ) {
		$plan = self::plan( $plan_id );
		if ( ! $plan || ! WooCommerce::active() ) {
			return;
		}
		$sub     = self::wcs() && class_exists( 'WC_Product_Subscription' ) && 'lifetime' !== $plan['unit'];
		$type    = $sub ? 'subscription' : 'simple';
		$product = $plan['product_id'] ? wc_get_product( (int) $plan['product_id'] ) : null;
		if ( $product && $product->get_type() !== $type ) {
			// Same product, new type: the object of the new class saves its type with it.
			$product = $sub ? new \WC_Product_Subscription( $product->get_id() ) : new \WC_Product_Simple( $product->get_id() );
		}
		if ( ! $product ) {
			$product = $sub ? new \WC_Product_Subscription() : new \WC_Product_Simple();
			$product->update_meta_data( self::AUTO, (int) $plan_id );
		}
		$price = self::price( $plan );
		$product->set_name( $plan['title'] );
		$product->set_virtual( true );
		$product->set_sold_individually( true );
		$product->set_regular_price( null === $price ? '' : (string) $plan['price'] );
		$product->set_sale_price( null === $price || (float) $plan['sale_price'] <= 0 ? '' : (string) $plan['sale_price'] );
		$product->set_short_description( wp_strip_all_tags( (string) $plan['description'] ) );
		$product->set_status( 'publish' === $plan['status'] && null !== $price ? 'publish' : 'draft' );
		if ( $sub ) {
			$period = array(
				'days'   => 'day',
				'months' => 'month',
				'year'   => 'year',
			);
			$product->update_meta_data( '_subscription_price', null === $price ? '' : (string) $price );
			$product->update_meta_data( '_subscription_period', $period[ $plan['unit'] ] );
			$product->update_meta_data( '_subscription_period_interval', (string) (int) $plan['count'] );
			$product->update_meta_data( '_subscription_length', '0' );
		}
		$pid = (int) $product->save();
		if ( $pid !== (int) $plan['product_id'] ) {
			$s               = get_post_meta( $plan_id, self::META, true );
			$s               = is_array( $s ) ? $s : array();
			$s['product_id'] = $pid;
			update_post_meta( $plan_id, self::META, $s );
		}
	}

	/** The plan's product id when it can be bought now, else 0. */
	public static function product_on_sale( array $plan ) {
		if ( ! WooCommerce::selling() || 'publish' !== $plan['status'] || null === self::price( $plan ) ) {
			return 0;
		}
		$product = $plan['product_id'] ? wc_get_product( (int) $plan['product_id'] ) : null;
		return $product && $product->is_purchasable() ? (int) $product->get_id() : 0;
	}

	/** The plan's join link (adds the product, opens the checkout), or ''. */
	public static function join_url( array $plan ) {
		return self::product_on_sale( $plan ) ? add_query_arg( self::BUY, $plan['id'], home_url( '/' ) ) : '';
	}

	public function handle_buy() {
		// phpcs:ignore WordPress.Security.NonceVerification -- adds a product to the visitor's own cart, like ?add-to-cart.
		$plan = ! empty( $_GET[ self::BUY ] ) && ! is_admin() ? self::plan( absint( $_GET[ self::BUY ] ) ) : null;
		if ( ! $plan ) {
			return;
		}
		$pid = self::product_on_sale( $plan );
		if ( ! $pid ) {
			wp_safe_redirect( Dashboard::url( 'membership' ) );
			exit;
		}
		if ( ! WC()->cart && function_exists( 'wc_load_cart' ) ) {
			wc_load_cart();
		}
		if ( WC()->cart && ! WC()->cart->find_product_in_cart( WC()->cart->generate_cart_id( $pid ) ) ) {
			WC()->cart->add_to_cart( $pid, 1 );
		}
		wp_safe_redirect( wc_get_checkout_url() );
		exit;
	}

	/** A membership belongs to an account: plans can't be bought as a guest. */
	public function registration_required( $required ) {
		if ( $required || ! function_exists( 'WC' ) || ! WC()->cart ) {
			return $required;
		}
		foreach ( WC()->cart->get_cart() as $item ) {
			if ( self::plan_of_product( $item['product_id'] ) ) {
				return true;
			}
		}
		return $required;
	}

	/* ---------------------------------------------------------- memberships */

	public static function get( $id ) {
		global $wpdb;
		$row = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE id = %d', $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return $row ? $row : null;
	}

	public static function find( $user_id, $plan_id ) {
		global $wpdb;
		$row = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE user_id = %d AND plan_id = %d', $user_id, $plan_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return $row ? $row : null;
	}

	/** A student's memberships, active first. */
	public static function of_user( $user_id ) {
		global $wpdb;
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::t() . " WHERE user_id = %d ORDER BY status = 'active' DESC, expires_at IS NULL DESC, expires_at DESC", $user_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	/** Is a membership row running now? */
	public static function is_active( $row ) {
		return $row && 'active' === $row['status'] && ( empty( $row['expires_at'] ) || strtotime( $row['expires_at'] . ' UTC' ) > time() );
	}

	/** The student's running membership that covers a course, or null. */
	public static function covering( $user_id, $course_id ) {
		foreach ( self::of_user( $user_id ) as $row ) {
			$plan = self::is_active( $row ) ? self::plan( (int) $row['plan_id'] ) : null;
			if ( $plan && self::covers( $plan, $course_id ) ) {
				return $row;
			}
		}
		return null;
	}

	/**
	 * Starts or extends a student's membership by one period of its plan.
	 *
	 * @param int $user_id  Student.
	 * @param int $plan_id  Plan.
	 * @param int $order_id Order that paid (0 for an admin grant).
	 * @return array|WP_Error The membership row.
	 */
	public static function activate( $user_id, $plan_id, $order_id = 0 ) {
		$plan = self::plan( $plan_id );
		if ( ! $plan || ! get_userdata( (int) $user_id ) ) {
			return new WP_Error( 'not_found', __( 'Plan or student not found.', 'yalla-lms' ) );
		}
		global $wpdb;
		$now     = time();
		$row     = self::find( $user_id, $plan_id );
		$current = $row && 'active' === $row['status'] && $row['expires_at'] ? strtotime( $row['expires_at'] . ' UTC' ) : null;
		$life    = $row && 'active' === $row['status'] && ! $row['expires_at'];
		$from    = Money_Math::renew_from( $current, $now );
		$end     = $life ? null : Money_Math::period_end( $from, (int) $plan['count'], $plan['unit'] );
		$data    = array(
			'status'           => 'active',
			'expires_at'       => null === $end ? null : gmdate( 'Y-m-d H:i:s', $end ),
			'last_order_id'    => (int) $order_id,
			'renewal_order_id' => 0,
			'reminded_at'      => null,
			'updated_at'       => gmdate( 'Y-m-d H:i:s', $now ),
		);
		if ( $row ) {
			if ( ! self::is_active( $row ) ) {
				$data['started_at'] = gmdate( 'Y-m-d H:i:s', $now );
			}
			$wpdb->update( self::t(), $data, array( 'id' => (int) $row['id'] ) ); // phpcs:ignore WordPress.DB
			$id = (int) $row['id'];
		} else {
			$data['user_id']    = (int) $user_id;
			$data['plan_id']    = (int) $plan_id;
			$data['started_at'] = gmdate( 'Y-m-d H:i:s', $now );
			$data['created_at'] = gmdate( 'Y-m-d H:i:s', $now );
			$wpdb->insert( self::t(), $data ); // phpcs:ignore WordPress.DB
			$id = (int) $wpdb->insert_id;
		}
		self::sync_enrolments( $id );
		if ( 'courses' === $plan['scope'] ) {
			foreach ( array_slice( (array) $plan['courses'], 0, 50 ) as $cid ) {
				self::join( (int) $user_id, (int) $cid, true );
			}
		}
		/**
		 * Fires when a membership starts or is extended.
		 *
		 * @param int $id       Membership.
		 * @param int $order_id Order.
		 */
		do_action( 'yalla_lms_membership_activated', $id, (int) $order_id );
		return self::get( $id );
	}

	/** Updates a membership by id. */
	private static function update( $id, array $data ) {
		global $wpdb;
		$data['updated_at'] = gmdate( 'Y-m-d H:i:s' );
		$wpdb->update( self::t(), $data, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * The courses joined through a membership follow it: active with its
	 * expiry while it runs, expired once it ends.
	 *
	 * @param int $id Membership.
	 */
	public static function sync_enrolments( $id ) {
		global $wpdb;
		$row = self::get( $id );
		if ( ! $row ) {
			return;
		}
		$t = Installer::table( 'enrolments' );
		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( self::is_active( $row ) ) {
			$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET status = IF(status = 'completed', 'completed', 'active'), expires_at = %s WHERE source = 'membership' AND order_id = %d AND user_id = %d AND status IN ('active','completed','expired')", $row['expires_at'], $id, $row['user_id'] ) );
			if ( ! $row['expires_at'] ) {
				$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET expires_at = NULL WHERE source = 'membership' AND order_id = %d AND user_id = %d", $id, $row['user_id'] ) );
			}
		} else {
			$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET status = 'expired' WHERE source = 'membership' AND order_id = %d AND user_id = %d AND status = 'active'", $id, $row['user_id'] ) );
		}
		// phpcs:enable
	}

	/**
	 * Enrols a member in a course through their membership.
	 *
	 * @param int  $user_id   Student.
	 * @param int  $course_id Course.
	 * @param bool $quiet     From activate(): skip courses that can't be joined.
	 * @return array|WP_Error Enrolment row.
	 */
	public static function join( $user_id, $course_id, $quiet = false ) {
		$m = self::covering( $user_id, $course_id );
		if ( ! $m ) {
			return new WP_Error( 'no_membership', __( 'Your membership doesn’t include this course.', 'yalla-lms' ) );
		}
		$row = Enrolments::get( $user_id, $course_id );
		if ( $row && in_array( $row['status'], Enrolments::ACTIVE, true ) ) {
			return $row; // Bought separately, or joined already.
		}
		if ( ! $quiet ) {
			$open = Course::enrolment_open( $course_id );
			if ( is_wp_error( $open ) ) {
				return $open;
			}
		} elseif ( 'publish' !== get_post_status( $course_id ) ) {
			return new WP_Error( 'closed', '' );
		}
		$row = Enrolments::enrol( (int) $user_id, (int) $course_id, 'membership', (int) $m['id'], true );
		if ( ! is_wp_error( $row ) ) {
			global $wpdb;
			$wpdb->update( Installer::table( 'enrolments' ), array( 'expires_at' => $m['expires_at'] ), array( 'id' => (int) $row['id'] ) ); // phpcs:ignore WordPress.DB
		}
		return $row;
	}

	/** Ends a membership now (status expired, cancelled or on_hold) and the courses joined through it. */
	public static function end( $id, $status = 'expired' ) {
		$row = self::get( $id );
		if ( ! $row ) {
			return;
		}
		$was = 'active' === $row['status'];
		self::update(
			$id,
			array(
				'status'     => in_array( $status, self::STATUSES, true ) ? $status : 'expired',
				'expires_at' => 'expired' === $status && $row['expires_at'] ? $row['expires_at'] : gmdate( 'Y-m-d H:i:s' ),
			)
		);
		self::sync_enrolments( $id );
		if ( $was ) {
			self::notify_ended( $id );
		}
		do_action( 'yalla_lms_membership_ended', (int) $id, $status );
	}

	/* --------------------------------------------------------------- orders */

	/** Orders that WooCommerce Subscriptions handles (its hooks extend the membership instead). */
	private static function wcs_order( $order ) {
		if ( ! self::wcs() ) {
			return false;
		}
		$sub = function_exists( 'wcs_order_contains_subscription' ) && wcs_order_contains_subscription( $order, array( 'parent', 'renewal', 'resubscribe', 'switch' ) );
		$ren = function_exists( 'wcs_order_contains_renewal' ) && wcs_order_contains_renewal( $order );
		return $sub || $ren;
	}

	/** Plan ids in an order. */
	private static function order_plans( $order ) {
		$out = array();
		foreach ( $order->get_items() as $item ) {
			if ( is_callable( array( $item, 'get_product_id' ) ) ) {
				$plan = self::plan_of_product( (int) $item->get_product_id() );
				if ( $plan ) {
					$out[] = $plan;
				}
			}
		}
		return array_values( array_unique( $out ) );
	}

	private static function buyer( $order ) {
		$uid = (int) $order->get_customer_id();
		if ( ! $uid && is_email( $order->get_billing_email() ) ) {
			$u   = get_user_by( 'email', $order->get_billing_email() );
			$uid = $u ? (int) $u->ID : 0;
		}
		return $uid;
	}

	/** A paid plan order (first purchase or renewal) starts or extends the membership, once. */
	public function paid( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order || $order->get_meta( self::DONE ) || self::wcs_order( $order ) ) {
			return;
		}
		$plans = self::order_plans( $order );
		if ( ! $plans ) {
			return;
		}
		$uid = self::buyer( $order );
		if ( ! $uid ) {
			$order->add_order_note( __( 'Yalla LMS couldn’t start the membership: the order has no customer account.', 'yalla-lms' ) );
			return;
		}
		$notes = array();
		foreach ( $plans as $pid ) {
			$m = self::activate( $uid, $pid, (int) $order->get_id() );
			if ( ! is_wp_error( $m ) ) {
				$plan    = self::plan( $pid );
				$notes[] = $plan['title'] . ' → ' . ( $m['expires_at'] ? wp_date( 'j M Y', strtotime( $m['expires_at'] . ' UTC' ) ) : __( 'Lifetime', 'yalla-lms' ) );
			}
		}
		$order->update_meta_data( self::DONE, time() );
		$order->save();
		if ( $notes ) {
			/* translators: %s: plans and their end dates */
			$order->add_order_note( sprintf( __( 'Yalla LMS membership active until: %s', 'yalla-lms' ), implode( ', ', $notes ) ) );
		}
	}

	/** Refunded or cancelled: a membership this order started ends. */
	public function unpaid( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order || ! $order->get_meta( self::DONE ) ) {
			return;
		}
		global $wpdb;
		$ids = $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . self::t() . " WHERE last_order_id = %d AND status = 'active'", $order_id ) ); // phpcs:ignore WordPress.DB
		foreach ( (array) $ids as $id ) {
			self::end( (int) $id, 'cancelled' );
		}
		if ( $ids ) {
			$order->add_order_note( __( 'Yalla LMS ended the membership this order paid for.', 'yalla-lms' ) );
		}
	}

	/**
	 * Before the course order gives access: a course the student had through a
	 * membership becomes theirs (source "order"), so it stays when the plan ends.
	 *
	 * @param int $order_id Order.
	 */
	public function bought_separately( $order_id ) {
		$order   = wc_get_order( $order_id );
		$courses = $order ? WooCommerce::order_courses( $order ) : array();
		$uid     = $order ? (int) $order->get_customer_id() : 0;
		if ( ! $courses || ! $uid ) {
			return;
		}
		global $wpdb;
		foreach ( $courses as $cid ) {
			$row = Enrolments::get( $uid, $cid );
			if ( $row && 'membership' === $row['source'] ) {
				$days = (int) Course::get( $cid, 'expiry_days' );
				$wpdb->update( // phpcs:ignore WordPress.DB
					Installer::table( 'enrolments' ),
					array(
						'source'     => 'order',
						'order_id'   => (int) $order_id,
						'status'     => 'completed' === $row['status'] ? 'completed' : 'active',
						'expires_at' => $days ? gmdate( 'Y-m-d H:i:s', time() + $days * DAY_IN_SECONDS ) : null,
					),
					array( 'id' => (int) $row['id'] )
				);
			}
		}
	}

	/* ------------------------------------------------- Subscriptions plugin */

	private static function wcs_targets( $sub ) {
		$out = array();
		if ( ! is_object( $sub ) || ! is_callable( array( $sub, 'get_items' ) ) ) {
			return $out;
		}
		foreach ( $sub->get_items() as $item ) {
			$plan = is_callable( array( $item, 'get_product_id' ) ) ? self::plan_of_product( (int) $item->get_product_id() ) : 0;
			if ( $plan ) {
				$out[] = $plan;
			}
		}
		return array_values( array_unique( $out ) );
	}

	/** Active, renewed or pending-cancel: the membership runs until the next payment (or the end), plus a day. */
	public function wcs_active( $sub ) {
		$uid = is_object( $sub ) && is_callable( array( $sub, 'get_user_id' ) ) ? (int) $sub->get_user_id() : 0;
		foreach ( self::wcs_targets( $sub ) as $plan_id ) {
			$m = self::activate( $uid, $plan_id, is_callable( array( $sub, 'get_parent_id' ) ) ? (int) $sub->get_parent_id() : 0 );
			if ( is_wp_error( $m ) ) {
				continue;
			}
			$next = (int) $sub->get_time( 'next_payment' );
			$end  = (int) $sub->get_time( 'end' );
			$to   = $next ? $next : $end;
			self::update(
				(int) $m['id'],
				array(
					'subscription_id' => (int) $sub->get_id(),
					'expires_at'      => $to ? gmdate( 'Y-m-d H:i:s', $to + DAY_IN_SECONDS ) : null,
				)
			);
			self::sync_enrolments( (int) $m['id'] );
		}
	}

	public function wcs_hold( $sub ) {
		$this->wcs_stop( $sub, 'on_hold' );
	}

	public function wcs_end( $sub ) {
		$this->wcs_stop( $sub, 'cancelled' );
	}

	private function wcs_stop( $sub, $status ) {
		$uid = is_object( $sub ) && is_callable( array( $sub, 'get_user_id' ) ) ? (int) $sub->get_user_id() : 0;
		foreach ( self::wcs_targets( $sub ) as $plan_id ) {
			$row = self::find( $uid, $plan_id );
			if ( $row ) {
				self::end( (int) $row['id'], $status );
			}
		}
	}

	/* -------------------------------------------------------------- renewal */

	/**
	 * The renewal order for a membership: the pending one already made, else a
	 * new pending order for the plan's product.
	 *
	 * @param int $id Membership.
	 * @return \WC_Order|WP_Error
	 */
	public static function renewal_order( $id ) {
		$row  = self::get( $id );
		$plan = $row ? self::plan( (int) $row['plan_id'] ) : null;
		if ( ! $row || ! $plan ) {
			return new WP_Error( 'not_found', __( 'Membership not found.', 'yalla-lms' ) );
		}
		$old = $row['renewal_order_id'] ? wc_get_order( (int) $row['renewal_order_id'] ) : null;
		if ( $old && $old->has_status( array( 'pending', 'failed', 'on-hold' ) ) ) {
			return $old;
		}
		$pid = self::product_on_sale( $plan );
		if ( ! $pid ) {
			return new WP_Error( 'not_on_sale', __( 'This plan is not on sale right now.', 'yalla-lms' ) );
		}
		$order = wc_create_order(
			array(
				'customer_id' => (int) $row['user_id'],
				'created_via' => 'yalla_lms_renewal',
			)
		);
		if ( is_wp_error( $order ) ) {
			return $order;
		}
		$order->add_product( wc_get_product( $pid ), 1 );
		$customer = new \WC_Customer( (int) $row['user_id'] );
		$u        = get_userdata( (int) $row['user_id'] );
		$order->set_billing_first_name( $customer->get_billing_first_name() ? $customer->get_billing_first_name() : (string) $u->first_name );
		$order->set_billing_last_name( $customer->get_billing_last_name() ? $customer->get_billing_last_name() : (string) $u->last_name );
		$order->set_billing_email( $customer->get_billing_email() ? $customer->get_billing_email() : (string) $u->user_email );
		$order->set_billing_phone( $customer->get_billing_phone() );
		$order->set_billing_country( $customer->get_billing_country() );
		$order->update_meta_data( self::RENEWAL, (int) $id );
		$order->calculate_totals();
		/* translators: %s: plan */
		$order->add_order_note( sprintf( __( 'Renewal order for the “%s” membership.', 'yalla-lms' ), $plan['title'] ) );
		$order->save();
		self::update( $id, array( 'renewal_order_id' => (int) $order->get_id() ) );
		return $order;
	}

	/** Hourly: ends memberships past their expiry, and makes renewal orders and reminders before it. */
	public function tasks() {
		global $wpdb;
		$now = gmdate( 'Y-m-d H:i:s' );
		foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . self::t() . " WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at <= %s LIMIT 200", $now ) ) as $id ) { // phpcs:ignore WordPress.DB
			self::end( (int) $id, 'expired' );
		}
		if ( ! WooCommerce::active() ) {
			return;
		}
		$days = max( 1, (int) yalla_lms()->settings()->get( 'monetization.renewal_reminder', 3 ) );
		$soon = gmdate( 'Y-m-d H:i:s', time() + $days * DAY_IN_SECONDS );
		foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . self::t() . " WHERE status = 'active' AND subscription_id = 0 AND reminded_at IS NULL AND expires_at IS NOT NULL AND expires_at > %s AND expires_at <= %s LIMIT 200", $now, $soon ) ) as $id ) { // phpcs:ignore WordPress.DB
			self::remind( (int) $id );
		}
	}

	/** Creates the renewal order and reminds the student: WhatsApp first, then email. */
	public static function remind( $id ) {
		$order = self::renewal_order( $id );
		self::update( $id, array( 'reminded_at' => gmdate( 'Y-m-d H:i:s' ) ) );
		if ( is_wp_error( $order ) ) {
			return $order;
		}
		$row  = self::get( $id );
		$plan = self::plan( (int) $row['plan_id'] );
		$when = wp_date( get_option( 'date_format' ), strtotime( $row['expires_at'] . ' UTC' ) );
		$url  = $order->get_checkout_payment_url();
		$sum  = Currency::format( (float) $order->get_total(), $order->get_currency() );
		/* translators: 1: plan 2: date 3: amount 4: link */
		Notifier::whatsapp( (int) $row['user_id'], 'subscription_renewal_reminder', sprintf( __( 'Your “%1$s” membership ends on %2$s. Renew it for %3$s to keep your courses: %4$s', 'yalla-lms' ), $plan['title'], $when, $sum, $url ) );
		$u = get_userdata( (int) $row['user_id'] );
		Emails::to_student(
			(int) $row['user_id'],
			'student_emails_subscription_renewal_reminder',
			/* translators: %s: plan */
			sprintf( __( 'Renew your “%s” membership', 'yalla-lms' ), $plan['title'] ),
			/* translators: 1: name 2: plan 3: date 4: amount 5: link */
			sprintf( __( "Hi %1\$s,\n\nYour “%2\$s” membership ends on %3\$s. Renew it for %4\$s to keep learning without a break:\n%5\$s\n\nCourses you bought separately stay yours either way.", 'yalla-lms' ), $u ? ( $u->first_name ? $u->first_name : $u->display_name ) : '', $plan['title'], $when, $sum, $url )
		);
		return $order;
	}

	private static function notify_ended( $id ) {
		$row  = self::get( $id );
		$plan = $row ? self::plan( (int) $row['plan_id'] ) : null;
		if ( ! $plan ) {
			return;
		}
		$u = get_userdata( (int) $row['user_id'] );
		Emails::to_student(
			(int) $row['user_id'],
			'student_emails_enrollment_expired',
			/* translators: %s: plan */
			sprintf( __( 'Your “%s” membership has ended', 'yalla-lms' ), $plan['title'] ),
			/* translators: 1: name 2: plan 3: link */
			sprintf( __( "Hi %1\$s,\n\nYour “%2\$s” membership has ended, and so has access to the courses you joined with it. Courses you bought separately stay yours. Renew it here:\n%3\$s", 'yalla-lms' ), $u ? ( $u->first_name ? $u->first_name : $u->display_name ) : '', $plan['title'], Dashboard::url( 'membership' ) )
		);
	}

	/* ------------------------------------------------------------- handlers */
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- every handler below checks its nonce first (the guard helpers or check_admin_referer()).


	private static function flash( $m ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), $m, 60 );
	}

	private static function admin_guard( $action ) {
		if ( ! \YallaLMS\Admin\Access::can( 'memberships' ) ) {
			wp_die( esc_html__( 'You do not have permission to do this.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( $action );
	}

	public function handle_plan_save() {
		self::admin_guard( 'yalla_plan_save' );
		$id  = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		$in  = isset( $_POST['plan'] ) && is_array( $_POST['plan'] ) ? wp_unslash( $_POST['plan'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- save_plan() sanitises each value.
		$res = self::save_plan( $id, $in );
		if ( is_wp_error( $res ) ) {
			self::flash( array( 'b', $res->get_error_message() ) );
			wp_safe_redirect(
				Yalla_Admin::url(
					'memberships',
					array(
						'tab'  => 'plans',
						'plan' => $id ? $id : 'new',
					)
				)
			);
			exit;
		}
		$plan = self::plan( $res );
		self::flash( array( 'ok', null === self::price( $plan ) ? __( 'Plan saved. Add a price to put it on sale.', 'yalla-lms' ) : __( 'Plan saved. Its WooCommerce product is up to date.', 'yalla-lms' ) ) );
		wp_safe_redirect( Yalla_Admin::url( 'memberships', array( 'tab' => 'plans' ) ) );
		exit;
	}

	public function handle_plan_trash() {
		self::admin_guard( 'yalla_plan_trash' );
		$plan = self::plan( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 );
		if ( $plan ) {
			wp_update_post(
				array(
					'ID'          => $plan['id'],
					'post_status' => 'draft',
				)
			);
			self::sync_product( $plan['id'] );
			wp_trash_post( $plan['id'] );
			self::flash( array( 'ok', __( 'Plan moved to the trash. Its product is no longer on sale; current members keep their access until it ends.', 'yalla-lms' ) ) );
		}
		wp_safe_redirect( Yalla_Admin::url( 'memberships', array( 'tab' => 'plans' ) ) );
		exit;
	}

	/** Yalla Admin › Memberships: end one now, or give one by hand. */
	public function handle_admin() {
		self::admin_guard( 'yalla_membership_admin' );
		$do = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : '';
		if ( 'end' === $do ) {
			self::end( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0, 'cancelled' );
			self::flash( array( 'ok', __( 'Membership ended. Courses joined with it are closed; bought courses stay.', 'yalla-lms' ) ) );
		} elseif ( 'grant' === $do ) {
			$email = isset( $_POST['email'] ) ? sanitize_text_field( wp_unslash( $_POST['email'] ) ) : '';
			$u     = is_email( $email ) ? get_user_by( 'email', $email ) : get_user_by( 'login', $email );
			$res   = $u ? self::activate( $u->ID, isset( $_POST['plan'] ) ? absint( $_POST['plan'] ) : 0 ) : new WP_Error( 'user', __( 'No account has that email or username.', 'yalla-lms' ) );
			self::flash( is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', __( 'Membership given. It runs for one period of the plan.', 'yalla-lms' ) ) );
		} elseif ( 'remind' === $do ) {
			$res = self::remind( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 );
			self::flash( is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', __( 'Renewal order created and the student reminded.', 'yalla-lms' ) ) );
		}
		wp_safe_redirect( Yalla_Admin::url( 'memberships' ) );
		exit;
	}

	/** Course page › "Start with your membership". */
	public function handle_join() {
		check_admin_referer( 'yalla_membership_join' );
		$cid = isset( $_POST['course'] ) ? absint( $_POST['course'] ) : 0;
		$uid = get_current_user_id();
		$res = $uid && Course::is_course( $cid ) ? self::join( $uid, $cid ) : new WP_Error( 'login', '' );
		if ( is_wp_error( $res ) ) {
			wp_safe_redirect( $cid ? get_permalink( $cid ) : home_url( '/' ) );
			exit;
		}
		wp_safe_redirect( Learning::resume_url( $uid, $cid ) );
		exit;
	}

	/** Dashboard › Membership › Renew: the renewal order's payment page. */
	public function handle_renew() {
		check_admin_referer( 'yalla_membership_renew' );
		$uid = get_current_user_id();
		$row = self::get( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 );
		if ( ! $uid || ! $row || (int) $row['user_id'] !== $uid || $row['subscription_id'] ) {
			wp_safe_redirect( Dashboard::url( 'membership' ) );
			exit;
		}
		$order = WooCommerce::active() ? self::renewal_order( (int) $row['id'] ) : new WP_Error( 'store', '' );
		if ( is_wp_error( $order ) ) {
			wp_safe_redirect( add_query_arg( 'yl_msg', 'renew_off', Dashboard::url( 'membership' ) ) );
			exit;
		}
		wp_safe_redirect( $order->get_checkout_payment_url() );
		exit;
	}

	// phpcs:enable

	/* ----------------------------------------------------------- front end */

	/**
	 * Course page: "Included in <plan>" with a join button, or for members a
	 * button that opens the course through their membership.
	 *
	 * @param string $html      Buy button.
	 * @param int    $course_id Course.
	 * @return string
	 */
	public function course_box( $html, $course_id ) {
		$uid = get_current_user_id();
		if ( $uid && Enrolments::is_enrolled( $uid, $course_id ) ) {
			$row = Enrolments::get( $uid, $course_id );
			$buy = 'membership' === $row['source'] && WooCommerce::selling() ? WooCommerce::buy_url( $course_id ) : '';
			return $html . ( $buy ? '<p class="yl-cfine">' . esc_html__( 'You have this course through your membership.', 'yalla-lms' ) . ' <a href="' . esc_url( $buy ) . '">' . esc_html__( 'Buy it to keep it after the membership ends', 'yalla-lms' ) . '</a></p>' : '' );
		}
		$plans = self::plans_for( $course_id );
		if ( ! $plans ) {
			return $html;
		}
		$member = $uid ? self::covering( $uid, $course_id ) : null;
		if ( $member ) {
			$plan = self::plan( (int) $member['plan_id'] );
			return '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="yl-plan-join"><input type="hidden" name="action" value="yalla_membership_join"><input type="hidden" name="course" value="' . esc_attr( (string) (int) $course_id ) . '">' . wp_nonce_field( 'yalla_membership_join', '_wpnonce', true, false ) . '<button class="yl-cbtn pri" type="submit">' . esc_html__( 'Start with your membership', 'yalla-lms' ) . '</button></form>'
				/* translators: %s: plan */
				. '<p class="yl-cfine">' . esc_html( sprintf( __( 'Included in your “%s” membership.', 'yalla-lms' ), $plan['title'] ) ) . '</p>'
				. ( false !== strpos( $html, 'href=' ) ? '<p class="yl-cfine">' . esc_html__( 'Or buy it to keep it after your membership ends:', 'yalla-lms' ) . '</p>' . $html : '' );
		}
		$out = '';
		foreach ( array_slice( $plans, 0, 2 ) as $plan ) {
			$url = self::join_url( $plan );
			if ( ! $url ) {
				continue;
			}
			$price = self::price( $plan );
			$out  .= '<div class="yl-plan-inc" style="margin-top:12px;padding:12px 14px;border:1px solid currentColor;border-color:rgba(127,127,127,.3);border-radius:12px">'
				/* translators: %s: plan */
				. '<p style="margin:0 0 8px;font-size:14px"><b>' . esc_html( sprintf( __( 'Included in %s', 'yalla-lms' ), $plan['title'] ) ) . '</b><br><span style="opacity:.75">' . esc_html( Currency::format( (float) $price ) . ' · ' . self::period_label( $plan ) ) . '</span></p>'
				/* translators: %s: plan */
				. '<a class="yl-cbtn" href="' . esc_url( $url ) . '">' . esc_html( sprintf( __( 'Join %s', 'yalla-lms' ), $plan['title'] ) ) . '</a></div>';
		}
		return $html . $out;
	}
}
