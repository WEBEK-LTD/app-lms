<?php
/**
 * Baskets left at checkout (optional, off by default): when a guest types
 * their email at checkout, the basket is kept; if no order follows, one
 * reminder is sent after N hours with a link that refills the basket and an
 * unsubscribe link. Also the unsubscribe list shared by marketing emails.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Carts table name.
 *
 * @return string
 */
function yf_mail_carts_table() {
	global $wpdb;
	return $wpdb->prefix . 'yf_mail_carts';
}

/* --------------------------------------------------------------- unsubscribe */

/**
 * Hash of an address for the unsubscribe list (the list never stores addresses).
 *
 * @param string $email Email.
 * @return string
 */
function yf_mail_email_hash( $email ) {
	return hash_hmac( 'sha256', strtolower( trim( (string) $email ) ), wp_salt( 'nonce' ) );
}

/**
 * Has this address unsubscribed from marketing emails?
 *
 * @param string $email Email.
 * @return bool
 */
function yf_mail_is_unsub( $email ) {
	$list = (array) yf_data( 'mail_unsub', array() );
	return isset( $list[ yf_mail_email_hash( $email ) ] );
}

/**
 * Unsubscribe link for an address.
 *
 * @param string $email Email.
 * @return string
 */
function yf_mail_unsub_url( $email ) {
	$email = strtolower( trim( (string) $email ) );
	return add_query_arg(
		array(
			'yf-unsub' => rawurlencode( $email ),
			'k'        => substr( hash_hmac( 'sha256', 'unsub|' . $email, wp_salt( 'auth' ) ), 0, 20 ),
		),
		home_url( '/' )
	);
}

/**
 * Handles unsubscribe links.
 */
function yf_mail_unsub_handle() {
	if ( empty( $_GET['yf-unsub'] ) || empty( $_GET['k'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return;
	}
	$email = strtolower( sanitize_email( rawurldecode( wp_unslash( $_GET['yf-unsub'] ) ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended,WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
	$key   = sanitize_text_field( wp_unslash( $_GET['k'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$good  = substr( hash_hmac( 'sha256', 'unsub|' . $email, wp_salt( 'auth' ) ), 0, 20 );
	if ( ! is_email( $email ) || ! hash_equals( $good, $key ) ) {
		wp_die( esc_html__( 'This unsubscribe link is not valid. Reply to any of our emails and we will remove you by hand.', 'yalla-flora' ), esc_html__( 'Unsubscribe', 'yalla-flora' ), array( 'response' => 400 ) );
	}
	$list                              = (array) yf_data( 'mail_unsub', array() );
	$list[ yf_mail_email_hash( $email ) ] = time();
	yf_set_data( 'mail_unsub', $list );
	global $wpdb;
	$wpdb->update( yf_mail_carts_table(), array( 'status' => 'unsub' ), array( 'email' => $email, 'status' => 'open' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	/**
	 * After someone unsubscribed from the shop's marketing emails.
	 *
	 * @param string $email Email.
	 */
	do_action( 'yf_mail_unsubscribed', $email );
	wp_die(
		esc_html__( 'You are unsubscribed. We will not send you reminders or review requests again; order and delivery emails still reach you.', 'yalla-flora' ),
		esc_html__( 'Unsubscribed', 'yalla-flora' ),
		array(
			'response'  => 200,
			'link_url'  => esc_url( home_url( '/' ) ),
			'link_text' => esc_html__( 'Back to the shop', 'yalla-flora' ),
		)
	);
}
add_action( 'template_redirect', 'yf_mail_unsub_handle', 1 );

/* ------------------------------------------------------------------- capture */

/**
 * The small capture script on the checkout page (guests only).
 */
function yf_mail_cart_script() {
	if ( ! yf_on( 'mail.cart' ) || is_user_logged_in() || ! function_exists( 'is_checkout' ) || ! is_checkout() || is_order_received_page() ) {
		return;
	}
	wp_register_script( 'yf-mail-cart', false, array(), YF_VERSION, true );
	wp_enqueue_script( 'yf-mail-cart' );
	$cfg = wp_json_encode(
		array(
			'url'   => admin_url( 'admin-ajax.php' ),
			'nonce' => wp_create_nonce( 'yf_mail_cart' ),
		)
	);
	wp_add_inline_script(
		'yf-mail-cart',
		'(function(c){var last="";function send(v){v=(v||"").trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)||v===last)return;last=v;var f=new FormData();f.append("action","yf_mail_cart_capture");f.append("nonce",c.nonce);f.append("email",v);var n=document.querySelector("[name=billing_first_name],#billing-first_name,#shipping-first_name");if(n)f.append("first_name",n.value||"");try{fetch(c.url,{method:"POST",body:f,credentials:"same-origin",keepalive:true});}catch(e){}}document.addEventListener("change",function(e){var t=e.target;if(t&&t.matches&&t.matches("input[name=billing_email],input#email,input[type=email][autocomplete=email]"))send(t.value);},true);})(' . $cfg . ');'
	);
}
add_action( 'wp_enqueue_scripts', 'yf_mail_cart_script', 30 );

/**
 * Keeps the basket of a guest who typed their email at checkout.
 */
function yf_mail_cart_capture() {
	check_ajax_referer( 'yf_mail_cart', 'nonce' );
	if ( ! yf_on( 'mail.cart' ) || is_user_logged_in() || ! function_exists( 'WC' ) || ! WC()->cart || ! WC()->session ) {
		wp_send_json_success();
	}
	if ( ! yf_rate_ok( 'yfcart:' . yf_ip(), 20, HOUR_IN_SECONDS ) ) {
		wp_send_json_error( null, 429 );
	}
	$email = isset( $_POST['email'] ) ? strtolower( sanitize_email( wp_unslash( $_POST['email'] ) ) ) : '';
	if ( ! is_email( $email ) || WC()->cart->is_empty() || yf_mail_is_unsub( $email ) ) {
		wp_send_json_success();
	}
	$items = array();
	foreach ( WC()->cart->get_cart() as $item ) {
		$items[] = array(
			'p' => (int) $item['product_id'],
			'v' => (int) $item['variation_id'],
			'q' => max( 1, (int) $item['quantity'] ),
			'a' => isset( $item['variation'] ) && is_array( $item['variation'] ) ? array_map( 'sanitize_text_field', $item['variation'] ) : array(),
		);
	}
	global $wpdb;
	$table = yf_mail_carts_table();
	$now   = current_time( 'mysql', true );
	$token = (string) WC()->session->get( 'yf_cart_token' );
	$row   = ctype_xdigit( $token ) ? $wpdb->get_row( $wpdb->prepare( "SELECT id, status FROM {$table} WHERE token = %s", $token ) ) : null; // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$data  = array(
		'email'      => mb_substr( $email, 0, 190 ),
		'first_name' => isset( $_POST['first_name'] ) ? mb_substr( sanitize_text_field( wp_unslash( $_POST['first_name'] ) ), 0, 100 ) : '',
		'lang'       => yf_lang(),
		'items'      => wp_json_encode( $items ),
		'updated_at' => $now,
	);
	if ( $row && 'open' === $row->status ) {
		$wpdb->update( $table, $data, array( 'id' => (int) $row->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	} elseif ( ! $row ) {
		$token = bin2hex( random_bytes( 16 ) );
		$wpdb->insert( $table, array_merge( $data, array( 'token' => $token, 'status' => 'open', 'created_at' => $now ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		WC()->session->set( 'yf_cart_token', $token );
	}
	wp_send_json_success();
}
add_action( 'wp_ajax_yf_mail_cart_capture', 'yf_mail_cart_capture' );
add_action( 'wp_ajax_nopriv_yf_mail_cart_capture', 'yf_mail_cart_capture' );

/**
 * An order closes the baskets of its email address.
 *
 * @param int|WC_Order $order Order or id.
 */
function yf_mail_cart_recovered( $order ) {
	$order = $order instanceof WC_Order ? $order : wc_get_order( $order );
	if ( ! $order ) {
		return;
	}
	global $wpdb;
	$email = strtolower( (string) $order->get_billing_email() );
	if ( is_email( $email ) ) {
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_mail_carts_table() . " SET status = 'recovered' WHERE email = %s AND status IN ('open','reminded')", $email ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared
	}
	if ( function_exists( 'WC' ) && WC()->session ) {
		WC()->session->set( 'yf_cart_token', null );
	}
}
add_action( 'woocommerce_checkout_order_processed', 'yf_mail_cart_recovered', 20 );
add_action( 'woocommerce_store_api_checkout_order_processed', 'yf_mail_cart_recovered', 20 );

/* ------------------------------------------------------------------ reminder */

/**
 * Sends due reminders (hourly).
 */
function yf_mail_cart_reminders() {
	if ( ! yf_on( 'mail.cart' ) || ! yf_wc() || get_option( 'yf_db_version_mail' ) !== YF_MAIL_DB_VERSION ) {
		return;
	}
	global $wpdb;
	$table = yf_mail_carts_table();
	$hours = max( 1, (int) yf_opt( 'mail.cart_hours', 3 ) );
	$rows  = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->prepare(
			"SELECT * FROM {$table} WHERE status = 'open' AND reminded_at IS NULL AND updated_at < %s AND updated_at > %s ORDER BY id ASC LIMIT 25", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			gmdate( 'Y-m-d H:i:s', time() - $hours * HOUR_IN_SECONDS ),
			gmdate( 'Y-m-d H:i:s', time() - 7 * DAY_IN_SECONDS )
		)
	);
	foreach ( (array) $rows as $r ) {
		$status = 'reminded';
		if ( yf_mail_is_unsub( $r->email ) ) {
			$status = 'unsub';
		} else {
			$orders = wc_get_orders(
				array(
					'billing_email' => $r->email,
					'date_created'  => '>' . strtotime( $r->created_at . ' UTC' ),
					'limit'         => 1,
					'return'        => 'ids',
				)
			);
			if ( $orders ) {
				$status = 'recovered';
			} else {
				yf_mail(
					$r->email,
					'abandoned_cart',
					array(
						'customer_name' => $r->first_name,
						'link'          => add_query_arg( 'yf-cart', $r->token, function_exists( 'yf_url' ) ? yf_url( home_url( '/' ), $r->lang ) : home_url( '/' ) ),
						'unsubscribe'   => yf_mail_unsub_url( $r->email ),
					),
					$r->lang
				);
			}
		}
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$table,
			array(
				'status'      => $status,
				'reminded_at' => current_time( 'mysql', true ),
			),
			array( 'id' => (int) $r->id )
		);
	}
}
add_action( 'yf_mail_hourly', 'yf_mail_cart_reminders' );

/**
 * Refills the basket from a reminder link and opens checkout.
 */
function yf_mail_cart_restore() {
	if ( empty( $_GET['yf-cart'] ) || ! function_exists( 'WC' ) || ! WC()->cart ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return;
	}
	$token = sanitize_key( wp_unslash( $_GET['yf-cart'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( 32 !== strlen( $token ) || ! ctype_xdigit( $token ) ) {
		return;
	}
	global $wpdb;
	$table = yf_mail_carts_table();
	$row   = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE token = %s", $token ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	if ( $row && in_array( $row->status, array( 'open', 'reminded' ), true ) ) {
		$items = json_decode( (string) $row->items, true );
		if ( is_array( $items ) && $items ) {
			WC()->cart->empty_cart();
			foreach ( $items as $i ) {
				if ( ! empty( $i['p'] ) ) {
					WC()->cart->add_to_cart( (int) $i['p'], max( 1, (int) $i['q'] ), (int) ( $i['v'] ?? 0 ), isset( $i['a'] ) && is_array( $i['a'] ) ? $i['a'] : array() );
				}
			}
		}
		if ( WC()->customer && is_email( $row->email ) ) {
			WC()->customer->set_billing_email( $row->email );
			if ( '' !== $row->first_name ) {
				WC()->customer->set_billing_first_name( $row->first_name );
			}
		}
		if ( WC()->session ) {
			WC()->session->set( 'yf_cart_token', $token );
		}
	}
	wp_safe_redirect( wc_get_checkout_url() );
	exit;
}
add_action( 'wp_loaded', 'yf_mail_cart_restore', 30 );

/**
 * Forgets baskets older than 30 days.
 */
function yf_mail_cart_purge() {
	global $wpdb;
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . yf_mail_carts_table() . ' WHERE updated_at < %s', gmdate( 'Y-m-d H:i:s', time() - 30 * DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared
}
add_action( 'yf_mail_daily', 'yf_mail_cart_purge' );
