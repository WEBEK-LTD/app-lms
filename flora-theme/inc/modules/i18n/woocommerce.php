<?php
/**
 * Languages × WooCommerce: the order remembers its language (_yf_lang),
 * order lines keep the shop's main-language names (what the shop and the
 * Yallapp apps read) and are shown to the customer in their language, and
 * customer emails are written in the order's language.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The language of an order (main language for older orders).
 *
 * @param WC_Order|int $order Order.
 * @return string
 */
function yf_i18n_order_lang( $order ) {
	$order = is_object( $order ) ? $order : ( function_exists( 'wc_get_order' ) ? wc_get_order( $order ) : null );
	if ( ! $order || ! is_callable( array( $order, 'get_meta' ) ) ) {
		return yf_default_lang();
	}
	if ( is_a( $order, 'WC_Order_Refund' ) && is_callable( array( $order, 'get_parent_id' ) ) ) {
		return yf_i18n_order_lang( (int) $order->get_parent_id() );
	}
	$l = (string) $order->get_meta( '_yf_lang' );
	return isset( yf_all_langs()[ $l ] ) ? $l : yf_default_lang();
}

/**
 * Classic checkout: remember the language.
 *
 * @param WC_Order $order Order.
 */
function yf_i18n_checkout_order_lang( $order ) {
	if ( is_object( $order ) && is_callable( array( $order, 'update_meta_data' ) ) && yf_i18n_scope() ) {
		$order->update_meta_data( '_yf_lang', yf_lang() );
	}
}
add_action( 'woocommerce_checkout_create_order', 'yf_i18n_checkout_order_lang', 5 );

/**
 * Block checkout (Store API): remember the language.
 *
 * @param WC_Order $order Order.
 */
function yf_i18n_store_api_order_lang( $order ) {
	yf_i18n_checkout_order_lang( $order );
	if ( is_object( $order ) && $order->get_id() ) {
		$order->save_meta_data();
	}
}
add_action( 'woocommerce_store_api_checkout_update_order_meta', 'yf_i18n_store_api_order_lang', 5 );

/**
 * Order lines are saved with the main-language product name.
 *
 * @param WC_Order_Item_Product $item          Line.
 * @param string                $cart_item_key Cart key.
 * @param array                 $values        Cart item.
 */
function yf_i18n_order_line_name( $item, $cart_item_key, $values ) {
	if ( ! yf_i18n_translating() || empty( $values['data'] ) || ! is_object( $values['data'] ) ) {
		return;
	}
	$product = $values['data'];
	yf_i18n_raw( true );
	$name = $product->get_name( 'edit' );
	if ( '' === (string) $name ) {
		$name = $product->get_name();
	}
	yf_i18n_raw( false );
	if ( '' !== (string) $name ) {
		$item->set_name( $name );
	}
}
add_action( 'woocommerce_checkout_create_order_line_item', 'yf_i18n_order_line_name', 5, 3 );

/**
 * Order line names shown to the customer (order details, emails) in their language.
 *
 * @param string        $name Name (may be a link).
 * @param WC_Order_Item $item Line.
 * @return string
 */
function yf_i18n_order_item_name( $name, $item ) {
	if ( ! yf_i18n_translating() || ! is_object( $item ) || ! is_callable( array( $item, 'get_product_id' ) ) ) {
		return $name;
	}
	$pid  = (int) $item->get_product_id();
	$tr   = $pid ? (string) yf_tr_post( $pid, 'title', null, false ) : '';
	$orig = $pid ? (string) get_post_field( 'post_title', $pid, 'raw' ) : '';
	if ( '' === $tr || '' === $orig ) {
		return $name;
	}
	return str_replace( array( $orig, esc_html( $orig ) ), array( $tr, esc_html( $tr ) ), (string) $name );
}
add_filter( 'woocommerce_order_item_name', 'yf_i18n_order_item_name', 5, 2 );

/* ------------------------------------------------------------- emails */

/**
 * The order whose emails are being sent, or null.
 *
 * @param mixed $set Internal: an order, an id, an array with order_id; false clears.
 * @return WC_Order|null
 */
function yf_i18n_mail_order( $set = null ) {
	static $stack = array();
	if ( false === $set ) {
		array_pop( $stack );
	} elseif ( null !== $set ) {
		$order = null;
		if ( is_array( $set ) && isset( $set['order_id'] ) ) {
			$set = $set['order_id'];
		}
		if ( is_object( $set ) && is_a( $set, 'WC_Abstract_Order' ) ) {
			$order = $set;
		} elseif ( is_numeric( $set ) && function_exists( 'wc_get_order' ) ) {
			$o     = wc_get_order( (int) $set );
			$order = $o ? $o : null;
		}
		$stack[] = $order;
	}
	return $stack ? end( $stack ) : null;
}

/**
 * The WooCommerce actions that send emails (their "_notification" twins run the emails).
 *
 * @return string[]
 */
function yf_i18n_email_actions() {
	return (array) apply_filters(
		'woocommerce_email_actions',
		array(
			'woocommerce_low_stock',
			'woocommerce_no_stock',
			'woocommerce_product_on_backorder',
			'woocommerce_order_status_pending_to_processing',
			'woocommerce_order_status_pending_to_completed',
			'woocommerce_order_status_processing_to_cancelled',
			'woocommerce_order_status_pending_to_failed',
			'woocommerce_order_status_pending_to_on-hold',
			'woocommerce_order_status_failed_to_processing',
			'woocommerce_order_status_failed_to_completed',
			'woocommerce_order_status_failed_to_on-hold',
			'woocommerce_order_status_cancelled_to_processing',
			'woocommerce_order_status_cancelled_to_completed',
			'woocommerce_order_status_cancelled_to_on-hold',
			'woocommerce_order_status_on-hold_to_processing',
			'woocommerce_order_status_on-hold_to_cancelled',
			'woocommerce_order_status_on-hold_to_failed',
			'woocommerce_order_status_completed',
			'woocommerce_order_status_failed',
			'woocommerce_order_fully_refunded',
			'woocommerce_order_partially_refunded',
			'woocommerce_new_customer_note',
			'woocommerce_created_customer',
		)
	);
}

/**
 * Notes which order the coming emails are about.
 *
 * @param mixed ...$args Action arguments (order id, order, or array with order_id first).
 */
function yf_i18n_mail_capture( ...$args ) {
	if ( 'woocommerce_created_customer_notification' === current_action() ) {
		yf_i18n_mail_order( 0 ); // A user id, not an order.
		return;
	}
	yf_i18n_mail_order( isset( $args[0] ) && ( is_numeric( $args[0] ) || is_object( $args[0] ) || is_array( $args[0] ) ) ? $args[0] : 0 );
}

/**
 * Forgets it after the emails.
 */
function yf_i18n_mail_release() {
	yf_i18n_mail_order( false );
	if ( function_exists( 'yf_i18n_admin_email_done' ) ) {
		yf_i18n_admin_email_done(); // A shop email that was never sent.
	}
}

/**
 * Hooks every email action.
 */
function yf_i18n_mail_hooks() {
	if ( ! yf_wc() || count( yf_i18n_codes() ) < 2 ) {
		return;
	}
	foreach ( array_unique( yf_i18n_email_actions() ) as $action ) {
		if ( ! is_string( $action ) || '' === $action ) {
			continue;
		}
		add_action( $action . '_notification', 'yf_i18n_mail_capture', -1000, 3 );
		add_action( $action . '_notification', 'yf_i18n_mail_release', PHP_INT_MAX );
	}
	// "Resend order emails" in the order screen.
	add_action( 'woocommerce_before_resend_order_emails', 'yf_i18n_mail_capture', -1000, 1 );
	add_action( 'woocommerce_after_resend_order_email', 'yf_i18n_mail_release', PHP_INT_MAX );
}
add_action( 'init', 'yf_i18n_mail_hooks', 20 );

/**
 * WooCommerce asks to switch a customer email to the shop's locale: write
 * it in the order's language instead.
 *
 * @param bool $switch Let WooCommerce switch.
 * @return bool
 */
function yf_i18n_email_setup_locale( $switch ) {
	$order = yf_i18n_mail_order();
	if ( ! $order ) {
		return $switch;
	}
	yf_switch_lang( yf_i18n_order_lang( $order ) );
	$GLOBALS['yf_i18n_mail_depth'] = isset( $GLOBALS['yf_i18n_mail_depth'] ) ? (int) $GLOBALS['yf_i18n_mail_depth'] + 1 : 1;
	return false;
}
add_filter( 'woocommerce_email_setup_locale', 'yf_i18n_email_setup_locale', 20 );

/**
 * …and switch back after it.
 *
 * @param bool $restore Let WooCommerce restore.
 * @return bool
 */
function yf_i18n_email_restore_locale( $restore ) {
	if ( empty( $GLOBALS['yf_i18n_mail_depth'] ) ) {
		return $restore;
	}
	--$GLOBALS['yf_i18n_mail_depth'];
	yf_restore_lang();
	return false;
}
add_filter( 'woocommerce_email_restore_locale', 'yf_i18n_email_restore_locale', 20 );

/**
 * The shop's own emails (new order, cancelled, failed...) are written in
 * the shop's language, whoever's visit sends them. WooCommerce only
 * switches customer emails: this switches the others from just before
 * their subject is built (the recipient is read first) until they are sent.
 *
 * @param string|mixed $recipient Recipient(s).
 * @param mixed        $object    Email object (order...).
 * @param WC_Email     $email     Email.
 * @return string|mixed
 */
function yf_i18n_admin_email_lang( $recipient, $object = null, $email = null ) {
	if ( ! $email instanceof WC_Email || $email->is_customer_email() || '' === (string) $recipient || ! empty( $GLOBALS['yf_i18n_admin_mail'] ) || yf_lang() === yf_default_lang() ) {
		return $recipient;
	}
	yf_switch_lang( yf_default_lang() );
	$GLOBALS['yf_i18n_admin_mail'] = 1;
	return $recipient;
}

/**
 * …and back to the visitor's language once it is sent.
 */
function yf_i18n_admin_email_done() {
	if ( empty( $GLOBALS['yf_i18n_admin_mail'] ) ) {
		return;
	}
	$GLOBALS['yf_i18n_admin_mail'] = 0;
	yf_restore_lang();
}
add_action( 'woocommerce_email_sent', 'yf_i18n_admin_email_done', 1 );
add_action( 'woocommerce_after_resend_order_email', 'yf_i18n_admin_email_done', 1 );

/**
 * Hooks it on each of WooCommerce's emails.
 *
 * @param WC_Emails $mailer Mailer.
 */
function yf_i18n_admin_email_hooks( $mailer ) {
	if ( ! is_object( $mailer ) || empty( $mailer->emails ) || count( yf_i18n_codes() ) < 2 ) {
		return;
	}
	foreach ( (array) $mailer->emails as $email ) {
		if ( $email instanceof WC_Email && ! $email->is_customer_email() ) {
			add_filter( 'woocommerce_email_recipient_' . $email->id, 'yf_i18n_admin_email_lang', 1000, 3 );
		}
	}
}
add_action( 'woocommerce_email', 'yf_i18n_admin_email_hooks' );

/* -------------------------------------------------------- cart fragments */

/**
 * The cart hash changes with the language, so cached mini-cart fragments are
 * refreshed when the visitor switches.
 *
 * @param string $hash Hash.
 * @return string
 */
function yf_i18n_cart_hash( $hash ) {
	return '' !== (string) $hash && yf_lang() !== yf_default_lang() ? md5( $hash . '|' . yf_lang() ) : $hash;
}
add_filter( 'woocommerce_cart_hash', 'yf_i18n_cart_hash', 20 );

/**
 * One fragment store per language in the browser.
 *
 * @param string $name Storage key.
 * @return string
 */
function yf_i18n_fragment_name( $name ) {
	return $name . '_' . yf_lang();
}
add_filter( 'woocommerce_cart_fragment_name', 'yf_i18n_fragment_name', 20 );
