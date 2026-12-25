<?php
/**
 * The button of a coupon in an email (?yf_coupon=CODE): the code goes into
 * the basket by itself. With nothing in the basket yet it waits, and comes
 * off the first flowers that are added.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Takes the code and goes on to the basket, or to the shop.
 */
function yf_cmp_coupon_route() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a link in an email; it only does what the visitor can do in the basket.
	if ( empty( $_GET['yf_coupon'] ) || ! is_string( $_GET['yf_coupon'] ) || is_admin() || wp_doing_ajax() || ! yf_wc() || ! WC()->cart || ! WC()->session ) {
		return;
	}
	$code = wc_format_coupon_code( substr( sanitize_text_field( wp_unslash( $_GET['yf_coupon'] ) ), 0, 60 ) );
	$keep = array();
	foreach ( $_GET as $k => $v ) { // Where the visit came from stays on the address.
		if ( is_string( $v ) && preg_match( '/^utm_[a-z]+$/', (string) $k ) ) {
			$keep[ $k ] = rawurlencode( sanitize_text_field( wp_unslash( $v ) ) );
		}
	}
	// phpcs:enable
	nocache_headers();
	if ( '' === $code || ! yf_rate_ok( 'yfcoupon:' . yf_ip(), 40, HOUR_IN_SECONDS ) ) {
		wp_safe_redirect( add_query_arg( $keep, wc_get_page_permalink( 'shop' ) ) );
		exit;
	}
	if ( ! WC()->cart->is_empty() ) {
		if ( ! WC()->cart->has_discount( $code ) ) {
			WC()->cart->apply_coupon( $code ); // Says in the basket whether it worked, and why not.
		}
		wp_safe_redirect( add_query_arg( $keep, wc_get_cart_url() ) );
		exit;
	}
	$c   = new WC_Coupon( $code );
	$end = $c->get_date_expires();
	$ok  = $c->get_id() && 'publish' === get_post_status( $c->get_id() ) && ( ! $end || $end->getTimestamp() > time() ) && ( ! $c->get_usage_limit() || $c->get_usage_count() < $c->get_usage_limit() );
	if ( $ok ) {
		WC()->session->set_customer_session_cookie( true );
		WC()->session->set( 'yf_coupon', $code );
	}
	$keep['yf_gift'] = $ok ? 'ready' : 'over';
	wp_safe_redirect( add_query_arg( $keep, wc_get_page_permalink( 'shop' ) ) );
	exit;
}
add_action( 'wp_loaded', 'yf_cmp_coupon_route', 25 ); // The basket is read at 10.

/**
 * A code that waits goes into the basket as soon as it is good there (some
 * need a certain amount first).
 */
function yf_cmp_coupon_waiting() {
	if ( ! function_exists( 'WC' ) || ! WC()->session || ! WC()->cart || WC()->cart->is_empty() ) {
		return;
	}
	$code = (string) WC()->session->get( 'yf_coupon', '' );
	if ( '' === $code ) {
		return;
	}
	if ( ! WC()->cart->has_discount( $code ) ) {
		$try = new WC_Discounts( WC()->cart );
		if ( true !== $try->is_coupon_valid( new WC_Coupon( $code ) ) ) {
			return;
		}
		WC()->cart->apply_coupon( $code );
	}
	WC()->session->set( 'yf_coupon', null );
}
add_action( 'woocommerce_add_to_cart', 'yf_cmp_coupon_waiting', 99, 0 ); // After the totals.
add_action( 'woocommerce_check_cart_items', 'yf_cmp_coupon_waiting', 5, 0 );

/**
 * Says so on the page the visitor lands on.
 */
function yf_cmp_coupon_says() {
	$how = isset( $_GET['yf_gift'] ) ? sanitize_key( wp_unslash( $_GET['yf_gift'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display only.
	if ( 'over' === $how ) {
		echo '<div class="yf-toast yf-toast--error is-on" role="status" data-yf-toast>' . esc_html__( 'This code has ended.', 'yalla-flora' ) . '</div>';
		return;
	}
	$code = 'ready' === $how && function_exists( 'WC' ) && WC()->session ? (string) WC()->session->get( 'yf_coupon', '' ) : '';
	if ( '' !== $code ) {
		/* translators: %s: coupon code */
		echo '<div class="yf-toast is-on" role="status" data-yf-toast>' . esc_html( sprintf( __( '%s is ready: it comes off by itself once you add flowers.', 'yalla-flora' ), strtoupper( $code ) ) ) . '</div>';
	}
}
add_action( 'wp_footer', 'yf_cmp_coupon_says', 6 );
