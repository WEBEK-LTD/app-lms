<?php
/**
 * Store options shared with Yalla LMS › Settings › Theme & Store:
 *
 * - Courses and products in one cart: when off, a course and a physical
 *   product never share a cart; the shopper picks which one to check out
 *   first and the rest waits in a saved cart that comes back after the order.
 * - Mini cart: a side drawer or a dropdown from the header cart icon, kept
 *   up to date with WooCommerce's cart fragments; or the cart page only.
 * - Checkout fields: the billing fields asked for, on the classic and the
 *   block checkout. Carts with physical products always keep the address.
 * - Cash on delivery only for carts with physical products.
 *
 * Loaded only when WooCommerce is active.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** Session key of the items set aside while another part of the cart is checked out. */
const YALLA_THEME_PARKED = 'yl_parked_cart';

/* ------------------------------------------------------------- item kinds */

/**
 * What a product is for the one-cart rule: course (it gives Yalla LMS
 * courses), physical (it ships) or other (a download, a gift card).
 *
 * @param WC_Product|int $product Product or id.
 * @return string course | physical | other.
 */
function yalla_theme_product_kind( $product ) {
	static $cache = array();
	$product      = is_numeric( $product ) ? wc_get_product( (int) $product ) : $product;
	if ( ! $product instanceof WC_Product ) {
		return 'other';
	}
	$id = $product->get_id();
	if ( isset( $cache[ $id ] ) ) {
		return $cache[ $id ];
	}
	$kind = 'other';
	if ( class_exists( '\YallaLMS\Payments\WooCommerce' ) && method_exists( '\YallaLMS\Payments\WooCommerce', 'courses_of_product' ) ) {
		$ids = array_filter( array( $id, $product->get_parent_id() ) );
		foreach ( $ids as $pid ) {
			if ( \YallaLMS\Payments\WooCommerce::courses_of_product( $pid ) ) {
				$kind = 'course';
				break;
			}
		}
	}
	if ( 'other' === $kind && $product->needs_shipping() ) {
		$kind = 'physical';
	}
	$cache[ $id ] = $kind;
	return $kind;
}

/**
 * Do two kinds clash under the one-cart rule?
 *
 * @param string $a Kind.
 * @param string $b Kind.
 * @return bool
 */
function yalla_theme_kinds_clash( $a, $b ) {
	return ( 'course' === $a && 'physical' === $b ) || ( 'physical' === $a && 'course' === $b );
}

/**
 * Kinds in the cart, each once.
 *
 * @return string[]
 */
function yalla_theme_cart_kinds() {
	$kinds = array();
	if ( WC()->cart ) {
		foreach ( WC()->cart->get_cart() as $item ) {
			if ( isset( $item['data'] ) && $item['data'] instanceof WC_Product ) {
				$kinds[] = yalla_theme_product_kind( $item['data'] );
			}
		}
	}
	return array_values( array_unique( $kinds ) );
}

/**
 * Does the cart mix courses and physical products?
 *
 * @return bool
 */
function yalla_theme_cart_is_mixed() {
	$k = yalla_theme_cart_kinds();
	return in_array( 'course', $k, true ) && in_array( 'physical', $k, true );
}

/* ------------------------------------------------------------ one cart rule */

/**
 * Links of the "check out separately" choice.
 *
 * @param string $first course | physical | a product id: what is checked out first.
 * @return string
 */
function yalla_theme_separate_url( $first ) {
	return wp_nonce_url( add_query_arg( 'yl_separate', rawurlencode( (string) $first ), wc_get_cart_url() ), 'yl_separate' );
}

/**
 * The message shown when a course and a physical product would share a cart.
 *
 * @param string $adding Kind being added (course | physical), or '' for a cart that already mixes them.
 * @param int    $pid    Product being added.
 * @param bool   $html   With the buttons (false for the block checkout's plain text).
 * @return string
 */
function yalla_theme_separate_message( $adding, $pid = 0, $html = true ) {
	if ( 'course' === $adding ) {
		$text = __( 'Courses are checked out on their own, and your cart has shop products. Check out one of them first: the other waits in your cart.', 'yalla' );
	} elseif ( 'physical' === $adding ) {
		$text = __( 'Shop products are checked out on their own, and your cart has a course. Check out one of them first: the other waits in your cart.', 'yalla' );
	} else {
		$text = __( 'Courses and shop products are checked out separately. Choose what to check out first: the rest waits in your cart and comes back after the order.', 'yalla' );
	}
	if ( ! $html ) {
		return $text;
	}
	$links = array();
	if ( $pid ) {
		$links[] = array( wc_get_checkout_url(), __( 'Check out your cart first', 'yalla' ) );
		$links[] = array( yalla_theme_separate_url( (string) $pid ), 'course' === $adding ? __( 'Check out this course first', 'yalla' ) : __( 'Check out this product first', 'yalla' ) );
	} else {
		$links[] = array( yalla_theme_separate_url( 'course' ), __( 'Check out the courses first', 'yalla' ) );
		$links[] = array( yalla_theme_separate_url( 'physical' ), __( 'Check out the shop products first', 'yalla' ) );
	}
	$out = '<span class="yl-sep-msg">' . esc_html( $text ) . '</span><span class="yl-sep-acts">';
	foreach ( $links as $l ) {
		$out .= '<a class="button wc-forward" href="' . esc_url( $l[0] ) . '">' . esc_html( $l[1] ) . '</a>';
	}
	return $out . '</span>';
}

/**
 * Adding a course to a cart with physical products (or the reverse) stops
 * with the choice of what to check out first.
 *
 * @param bool $passed     Valid so far.
 * @param int  $product_id Product.
 * @param int  $quantity   Quantity.
 * @param int  $variation  Variation.
 * @return bool
 */
function yalla_theme_one_cart_validate( $passed, $product_id, $quantity = 1, $variation = 0 ) {
	if ( ! $passed || yalla_theme_one_cart() || ! WC()->cart ) {
		return $passed;
	}
	$kind = yalla_theme_product_kind( $variation ? $variation : $product_id );
	foreach ( yalla_theme_cart_kinds() as $have ) {
		if ( yalla_theme_kinds_clash( $kind, $have ) ) {
			wc_add_notice( yalla_theme_separate_message( $kind, (int) $product_id ), 'error' );
			return false;
		}
	}
	return $passed;
}
add_filter( 'woocommerce_add_to_cart_validation', 'yalla_theme_one_cart_validate', 20, 4 );

/**
 * A cart that already mixes them (filled before the option was turned off,
 * or by code) can't be checked out until the shopper chooses.
 */
function yalla_theme_one_cart_check() {
	if ( yalla_theme_one_cart() || ! yalla_theme_cart_is_mixed() ) {
		return;
	}
	$rest = defined( 'REST_REQUEST' ) && REST_REQUEST;
	if ( ! $rest && ! empty( $GLOBALS['yalla_theme_wc_block'] ) ) {
		return; // The block cart or checkout being drawn shows the choice above itself (yalla_theme_one_cart_block_notice()).
	}
	wc_add_notice( yalla_theme_separate_message( '', 0, ! $rest ), 'error' );
}
add_action( 'woocommerce_check_cart_items', 'yalla_theme_one_cart_check' );

/**
 * Notes when the block cart or checkout is being drawn (its data is loaded
 * through the Store API inside the page request).
 *
 * @param string|null $pre   Pre-rendered HTML.
 * @param array       $block Block.
 * @return string|null
 */
function yalla_theme_flag_wc_block( $pre, $block ) {
	if ( isset( $block['blockName'] ) && in_array( $block['blockName'], array( 'woocommerce/cart', 'woocommerce/checkout' ), true ) ) {
		$GLOBALS['yalla_theme_wc_block'] = true;
	}
	return $pre;
}
add_filter( 'pre_render_block', 'yalla_theme_flag_wc_block', 10, 2 );

/**
 * The block cart and checkout show the same choice, with its buttons, above the form.
 *
 * @param string $html Block HTML.
 * @return string
 */
function yalla_theme_one_cart_block_notice( $html ) {
	if ( yalla_theme_one_cart() || is_admin() || ! WC()->cart ) {
		return $html;
	}
	$out = '';
	if ( yalla_theme_cart_is_mixed() ) {
		$out .= '<div class="yl-sep woocommerce-error" role="alert">' . yalla_theme_separate_message( '' ) . '</div>';
	}
	return $out . yalla_theme_parked_notice() . $html;
}
add_filter( 'render_block_woocommerce/cart', 'yalla_theme_one_cart_block_notice' );
add_filter( 'render_block_woocommerce/checkout', 'yalla_theme_one_cart_block_notice' );

/**
 * Items waiting in the saved cart, as a short note ('' when none).
 *
 * @return string
 */
function yalla_theme_parked_notice() {
	$parked = WC()->session ? (array) WC()->session->get( YALLA_THEME_PARKED, array() ) : array();
	if ( ! $parked ) {
		return '';
	}
	$n = 0;
	foreach ( $parked as $p ) {
		$n += (int) $p['quantity'];
	}
	/* translators: %d: number of items */
	return '<div class="yl-sep is-info woocommerce-info">' . esc_html( sprintf( _n( '%d item waits in your saved cart. It comes back to your cart after this order.', '%d items wait in your saved cart. They come back to your cart after this order.', $n, 'yalla' ), $n ) ) . '</div>';
}

/**
 * Classic cart and checkout: the saved-cart note.
 */
function yalla_theme_parked_classic() {
	echo yalla_theme_parked_notice(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
}
add_action( 'woocommerce_before_cart', 'yalla_theme_parked_classic' );
add_action( 'woocommerce_before_checkout_form', 'yalla_theme_parked_classic', 5 );

/**
 * Sets cart items aside in the session.
 *
 * @param callable $keep Gets the cart item; true keeps it in the cart.
 * @return int Items set aside.
 */
function yalla_theme_park_items( $keep ) {
	$parked = (array) WC()->session->get( YALLA_THEME_PARKED, array() );
	$moved  = 0;
	foreach ( WC()->cart->get_cart() as $key => $item ) {
		if ( $keep( $item ) ) {
			continue;
		}
		$parked[] = array(
			'product_id'   => (int) $item['product_id'],
			'variation_id' => (int) $item['variation_id'],
			'variation'    => isset( $item['variation'] ) ? (array) $item['variation'] : array(),
			'quantity'     => (int) $item['quantity'],
		);
		WC()->cart->remove_cart_item( $key );
		++$moved;
	}
	WC()->session->set( YALLA_THEME_PARKED, $parked );
	return $moved;
}

/**
 * "Check out … first": keeps one part of the cart, sets the rest aside and
 * opens the checkout.
 */
function yalla_theme_separate_handle() {
	if ( empty( $_GET['yl_separate'] ) || ! WC()->cart || ! WC()->session ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- checked below.
		return;
	}
	check_admin_referer( 'yl_separate' );
	$first = sanitize_key( wp_unslash( $_GET['yl_separate'] ) );
	if ( ctype_digit( $first ) ) {
		$pid     = (int) $first;
		$product = wc_get_product( $pid );
		yalla_theme_park_items( '__return_false' );
		if ( $product && $product->is_purchasable() ) {
			WC()->cart->add_to_cart( $product->get_parent_id() ? $product->get_parent_id() : $pid, 1, $product->get_parent_id() ? $pid : 0 );
		}
	} elseif ( in_array( $first, array( 'course', 'physical' ), true ) ) {
		yalla_theme_park_items(
			function ( $item ) use ( $first ) {
				$kind = yalla_theme_product_kind( $item['data'] );
				return ! yalla_theme_kinds_clash( $kind, $first );
			}
		);
	}
	wc_add_notice( __( 'We saved the rest of your cart. It comes back after this order.', 'yalla' ), 'notice' );
	wp_safe_redirect( wc_get_checkout_url() );
	exit;
}
add_action( 'wp_loaded', 'yalla_theme_separate_handle', 20 );

/**
 * Yalla LMS's "Buy now" on a course page opens the checkout with the course:
 * with the one-cart rule on, physical products in the cart wait in the saved cart.
 */
function yalla_theme_buy_now_alone() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- the plugin's buy link, which adds the course to the visitor's own cart.
	if ( empty( $_GET['yl_buy'] ) || is_admin() || wp_doing_ajax() || yalla_theme_one_cart() ) {
		return;
	}
	$kind = yalla_theme_product_kind( absint( $_GET['yl_buy'] ) );
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	if ( ! WC()->cart && function_exists( 'wc_load_cart' ) ) {
		wc_load_cart();
	}
	if ( ! WC()->cart || ! WC()->session || ! in_array( 'physical', yalla_theme_cart_kinds(), true ) || 'course' !== $kind ) {
		return;
	}
	$moved = yalla_theme_park_items(
		function ( $item ) {
			return 'physical' !== yalla_theme_product_kind( $item['data'] );
		}
	);
	if ( $moved ) {
		wc_add_notice( __( 'Courses are checked out on their own. Your shop products are saved and come back to your cart after this order.', 'yalla' ), 'notice' );
	}
}
add_action( 'wp_loaded', 'yalla_theme_buy_now_alone', 24 );

/**
 * After an order, or when the cart is empty again, the saved items come back.
 */
function yalla_theme_unpark() {
	if ( ! WC()->session || ! WC()->cart ) {
		return;
	}
	$parked = (array) WC()->session->get( YALLA_THEME_PARKED, array() );
	if ( ! $parked ) {
		return;
	}
	$order_done = function_exists( 'is_order_received_page' ) && is_order_received_page();
	if ( ! $order_done && ! WC()->cart->is_empty() ) {
		return;
	}
	WC()->session->set( YALLA_THEME_PARKED, array() );
	$n = 0;
	foreach ( $parked as $p ) {
		if ( WC()->cart->add_to_cart( (int) $p['product_id'], max( 1, (int) $p['quantity'] ), (int) $p['variation_id'], (array) $p['variation'] ) ) {
			++$n;
		}
	}
	if ( $n && ! $order_done ) {
		wc_add_notice( __( 'The items you saved are back in your cart.', 'yalla' ), 'notice' );
	}
}
add_action( 'template_redirect', 'yalla_theme_unpark', 20 );

/**
 * The order-received page says the saved items are back.
 */
function yalla_theme_unpark_thanks() {
	if ( WC()->cart && ! WC()->cart->is_empty() && ! did_action( 'yalla_theme_unparked_note' ) ) {
		do_action( 'yalla_theme_unparked_note' );
		echo '<p class="yl-sep is-info woocommerce-info"><a href="' . esc_url( wc_get_cart_url() ) . '">' . esc_html__( 'The items you saved are back in your cart.', 'yalla' ) . '</a></p>';
	}
}
add_action( 'woocommerce_thankyou', 'yalla_theme_unpark_thanks', 1 );

/* ---------------------------------------------------------------- mini cart */

/**
 * The mini cart's contents (also sent as a cart fragment after each change).
 *
 * @return string HTML.
 */
function yalla_theme_minicart_body() {
	$cart = WC()->cart;
	$out  = '<div class="yl-mc-body" data-yl-minicart>';
	if ( ! $cart || $cart->is_empty() ) {
		$out .= '<div class="yl-mc-empty">' . yalla_theme_icon( 'bag', 28 ) . '<p>' . esc_html__( 'Your cart is empty.', 'yalla' ) . '</p><a class="yl-btn is-line is-sm" href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '">' . esc_html__( 'Browse the shop', 'yalla' ) . '</a></div>';
		return $out . '</div>';
	}
	if ( ! did_action( 'woocommerce_after_calculate_totals' ) ) {
		$cart->calculate_totals();
	}
	$out .= '<ul class="yl-mc-items">';
	foreach ( $cart->get_cart() as $key => $item ) {
		$product = $item['data'];
		if ( ! $product instanceof WC_Product || ! $product->exists() || $item['quantity'] <= 0 ) {
			continue;
		}
		$link  = $product->is_visible() ? $product->get_permalink( $item ) : '';
		$thumb = $product->get_image( 'woocommerce_thumbnail', array( 'class' => 'yl-mc-img' ) );
		$name  = $product->get_name();
		$price = $cart->get_product_subtotal( $product, $item['quantity'] );
		$out  .= '<li class="yl-mc-item">';
		$out  .= '<span class="yl-mc-thumb">' . wp_kses_post( $thumb ) . '</span>';
		$out  .= '<span class="yl-mc-t">' . ( $link ? '<a href="' . esc_url( $link ) . '">' . esc_html( $name ) . '</a>' : '<b>' . esc_html( $name ) . '</b>' );
		$out  .= '<span class="yl-mc-q">' . esc_html( yalla_theme_num( $item['quantity'] ) ) . ' × ' . wp_kses_post( $cart->get_product_price( $product ) ) . '</span></span>';
		$out  .= '<span class="yl-mc-p">' . wp_kses_post( $price ) . '</span>';
		/* translators: %s: product name */
		$out .= '<a class="yl-mc-rm remove remove_from_cart_button" href="' . esc_url( wc_get_cart_remove_url( $key ) ) . '" data-product_id="' . esc_attr( $product->get_id() ) . '" data-cart_item_key="' . esc_attr( $key ) . '" data-product_sku="' . esc_attr( $product->get_sku() ) . '" aria-label="' . esc_attr( sprintf( __( 'Remove %s from the cart', 'yalla' ), $name ) ) . '">' . yalla_theme_icon( 'close', 16 ) . '</a>';
		$out .= '</li>';
	}
	$out .= '</ul><dl class="yl-mc-sum"><div><dt>' . esc_html__( 'Subtotal', 'yalla' ) . '</dt><dd>' . wp_kses_post( $cart->get_cart_subtotal() ) . '</dd></div>';
	foreach ( $cart->get_fees() as $fee ) {
		$out .= '<div class="is-fee"><dt>' . esc_html( $fee->name ) . '</dt><dd>' . wp_kses_post( wc_price( $fee->total ) ) . '</dd></div>';
	}
	$out .= '</dl>';
	$out .= '<div class="yl-mc-acts"><a class="yl-btn is-line" href="' . esc_url( wc_get_cart_url() ) . '">' . esc_html__( 'View cart', 'yalla' ) . '</a><a class="yl-btn is-cta" href="' . esc_url( wc_get_checkout_url() ) . '">' . esc_html__( 'Checkout', 'yalla' ) . '</a></div>';
	return $out . '</div>';
}

/**
 * The mini cart panel: a dropdown under the cart icon or a side drawer.
 *
 * @param string $mode dropdown | drawer.
 * @return string
 */
function yalla_theme_minicart_panel( $mode ) {
	$head = '<div class="yl-mc-hd"><b>' . esc_html__( 'Your cart', 'yalla' ) . '</b><button class="yl-act is-icon yl-mc-x" type="button" data-yl-minicart-close aria-label="' . esc_attr__( 'Close the cart', 'yalla' ) . '">' . yalla_theme_icon( 'close', 18 ) . '</button></div>';
	if ( 'drawer' === $mode ) {
		return '<div class="yl-mc is-drawer" id="yl-minicart" data-yl-minicart-panel hidden><div class="yl-mc-in" role="dialog" aria-modal="true" aria-label="' . esc_attr__( 'Your cart', 'yalla' ) . '" tabindex="-1">' . $head . yalla_theme_minicart_body() . '</div></div>';
	}
	return '<div class="yl-mc is-dropdown" id="yl-minicart" data-yl-minicart-panel role="dialog" aria-label="' . esc_attr__( 'Your cart', 'yalla' ) . '" tabindex="-1" hidden>' . $head . yalla_theme_minicart_body() . '</div>';
}

/**
 * The drawer sits at the end of the page.
 */
function yalla_theme_minicart_drawer() {
	if ( 'drawer' === yalla_theme_minicart() && ! yalla_theme_is_plugin_screen() && ! is_cart() && ! is_checkout() ) {
		echo yalla_theme_minicart_panel( 'drawer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
}
add_action( 'wp_footer', 'yalla_theme_minicart_drawer', 5 );

/**
 * The mini cart's contents refresh with WooCommerce's cart fragments.
 *
 * @param array $fragments Fragments.
 * @return array
 */
function yalla_theme_minicart_fragment( $fragments ) {
	if ( 'page' !== yalla_theme_minicart() ) {
		$fragments['div[data-yl-minicart]'] = yalla_theme_minicart_body();
	}
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'yalla_theme_minicart_fragment' );

/**
 * Scripts of the mini cart: WooCommerce's fragments and AJAX add to cart, and
 * the theme's store script.
 */
function yalla_theme_store_assets() {
	if ( yalla_theme_is_plugin_screen() ) {
		return;
	}
	$mode = yalla_theme_minicart();
	$deps = array();
	if ( 'page' !== $mode ) {
		wp_enqueue_script( 'wc-cart-fragments' );
		wp_enqueue_script( 'wc-add-to-cart' );
		$deps = array( 'jquery', 'wc-add-to-cart', 'wc-cart-fragments' );
	}
	wp_enqueue_script( 'yalla-theme-store', YALLA_THEME_URI . 'assets/js/store.js', $deps, YALLA_THEME_VERSION, true );
	wp_localize_script(
		'yalla-theme-store',
		'yallaStore',
		array(
			'mode'    => $mode,
			'ajax'    => esc_url_raw( WC_AJAX::get_endpoint( '%%endpoint%%' ) ),
			'onCart'  => is_cart() || is_checkout(),
			'cartUrl' => esc_url_raw( wc_get_cart_url() ),
			'i18n'    => array(
				'added'   => __( 'Added to your cart', 'yalla' ),
				'network' => __( 'We couldn’t reach the site. Try again.', 'yalla' ),
			),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'yalla_theme_store_assets', 25 );

/* ----------------------------------------------------------- checkout fields */

/**
 * WooCommerce address keys of each checkout field.
 *
 * @return array<string,string[]>
 */
function yalla_theme_checkout_field_map() {
	return array(
		'name'     => array( 'first_name', 'last_name' ),
		'email'    => array( 'email' ),
		'phone'    => array( 'phone' ),
		'company'  => array( 'company' ),
		'country'  => array( 'country' ),
		'address'  => array( 'address_1', 'address_2' ),
		'city'     => array( 'city', 'state' ),
		'postcode' => array( 'postcode' ),
	);
}

/**
 * Address keys to hide: the fields not ticked, except that a cart with
 * physical products keeps the name and the full address, and a shopper who
 * isn't signed in keeps the email (it carries the receipt and the account).
 * Phone and Company follow WooCommerce's own setting, so they are left to it.
 *
 * @param string[] $ticked     Ticked fields.
 * @param bool     $ships      The cart has physical products.
 * @param bool     $have_email The shopper is signed in with an email address.
 * @return string[] WooCommerce address keys (first_name, city …).
 */
function yalla_theme_checkout_hidden_keys( array $ticked, $ships, $have_email ) {
	$keep = $ticked;
	if ( $ships ) {
		$keep = array_merge( $keep, array( 'name', 'country', 'address', 'city', 'postcode' ) );
	}
	if ( ! $have_email ) {
		$keep[] = 'email';
	}
	$hide = array();
	foreach ( yalla_theme_checkout_field_map() as $field => $keys ) {
		if ( in_array( $field, array( 'phone', 'company' ), true ) || in_array( $field, $keep, true ) ) {
			continue;
		}
		$hide = array_merge( $hide, $keys );
	}
	return $hide;
}

/**
 * Address keys hidden for the current cart and shopper.
 *
 * @return string[]
 */
function yalla_theme_checkout_hidden_now() {
	if ( ! WC()->cart ) {
		return array();
	}
	$user = wp_get_current_user();
	return yalla_theme_checkout_hidden_keys( yalla_theme_checkout_fields(), WC()->cart->needs_shipping(), $user->exists() && is_email( $user->user_email ) );
}

/**
 * Classic checkout: billing fields that are not asked for are left out.
 *
 * @param array $fields Billing fields.
 * @return array
 */
function yalla_theme_checkout_billing_fields( $fields ) {
	if ( is_admin() && ! wp_doing_ajax() ) {
		return $fields;
	}
	foreach ( yalla_theme_checkout_hidden_now() as $key ) {
		unset( $fields[ 'billing_' . $key ] );
	}
	return $fields;
}
add_filter( 'woocommerce_billing_fields', 'yalla_theme_checkout_billing_fields', 20 );

/**
 * Block checkout: the address form follows WooCommerce's country locale, so
 * the fields not asked for are hidden and optional there, for every country.
 *
 * @param array $locale Country => fields, or the default fields.
 * @param bool  $is_default The default locale (one level, field => settings).
 * @return array
 */
function yalla_theme_checkout_locale_apply( $locale, $is_default = false ) {
	if ( is_admin() && ! wp_doing_ajax() ) {
		return $locale;
	}
	// The block checkout empties hidden fields and needs a country to apply the
	// other address rules, so the country stays (filled with the store's own).
	$hide = array_diff( yalla_theme_checkout_hidden_now(), array( 'email', 'country' ) );
	if ( ! $hide ) {
		return $locale;
	}
	$set = function ( $fields ) use ( $hide ) {
		$fields = is_array( $fields ) ? $fields : array();
		foreach ( $hide as $key ) {
			$fields[ $key ] = array_merge(
				isset( $fields[ $key ] ) ? (array) $fields[ $key ] : array(),
				array(
					'hidden'   => true,
					'required' => false,
				)
			);
		}
		return $fields;
	};
	if ( $is_default ) {
		return $set( $locale );
	}
	foreach ( array_keys( WC()->countries->get_countries() ) as $code ) {
		$locale[ $code ] = $set( isset( $locale[ $code ] ) ? $locale[ $code ] : array() );
	}
	return $locale;
}

/**
 * Country locales (block and classic checkout).
 *
 * @param array $locale Locales.
 * @return array
 */
function yalla_theme_checkout_locale( $locale ) {
	return yalla_theme_checkout_locale_apply( $locale );
}
add_filter( 'woocommerce_get_country_locale', 'yalla_theme_checkout_locale', 20 );

/**
 * The default locale (countries without their own rules).
 *
 * @param array $locale Fields.
 * @return array
 */
function yalla_theme_checkout_locale_default( $locale ) {
	return yalla_theme_checkout_locale_apply( $locale, true );
}
add_filter( 'woocommerce_get_country_locale_default', 'yalla_theme_checkout_locale_default', 20 );

/**
 * Default address fields (classic checkout, My Account addresses): hidden
 * ones are optional so a missing value never blocks the order.
 *
 * @param array $fields Fields.
 * @return array
 */
function yalla_theme_checkout_default_fields( $fields ) {
	if ( ( is_admin() && ! wp_doing_ajax() ) || ! did_action( 'wp_loaded' ) ) {
		return $fields;
	}
	foreach ( yalla_theme_checkout_hidden_now() as $key ) {
		if ( isset( $fields[ $key ] ) ) {
			$fields[ $key ]['required'] = false;
		}
	}
	return $fields;
}
add_filter( 'woocommerce_default_address_fields', 'yalla_theme_checkout_default_fields', 20 );

/**
 * Fields left out are filled from the signed-in shopper's account.
 *
 * @param array $data Posted checkout data.
 * @return array
 */
function yalla_theme_checkout_fill( $data ) {
	$user = wp_get_current_user();
	if ( ! $user->exists() ) {
		return $data;
	}
	$fill = array(
		'billing_email'      => $user->user_email,
		'billing_first_name' => $user->first_name,
		'billing_last_name'  => $user->last_name,
	);
	foreach ( $fill as $k => $v ) {
		if ( empty( $data[ $k ] ) && '' !== (string) $v ) {
			$data[ $k ] = $v;
		}
	}
	return $data;
}
add_filter( 'woocommerce_checkout_posted_data', 'yalla_theme_checkout_fill' );

/* --------------------------------------------------------- cash on delivery */

/**
 * Cash on delivery for physical products: hidden for carts without them.
 * Off: WooCommerce's own Cash on delivery settings decide.
 *
 * @param array $gateways Available gateways.
 * @return array
 */
function yalla_theme_cod_gateways( $gateways ) {
	if ( ! yalla_theme_cod_physical() || ! isset( $gateways['cod'] ) || ( is_admin() && ! wp_doing_ajax() ) ) {
		return $gateways;
	}
	if ( is_wc_endpoint_url( 'order-pay' ) ) {
		$order = wc_get_order( absint( get_query_var( 'order-pay' ) ) );
		$ships = $order && count( $order->get_shipping_methods() );
		foreach ( $order ? $order->get_items() : array() as $item ) {
			$p     = $item->get_product();
			$ships = $ships || ( $p && $p->needs_shipping() );
		}
	} else {
		$ships = WC()->cart && in_array( 'physical', yalla_theme_cart_kinds(), true );
	}
	if ( ! $ships ) {
		unset( $gateways['cod'] );
	}
	return $gateways;
}
add_filter( 'woocommerce_available_payment_gateways', 'yalla_theme_cod_gateways', 20 );

/* ---------------------------------------------- settings WooCommerce shares */

/**
 * Keeps WooCommerce's own settings in step when these theme options change
 * (from the Customizer or Yalla LMS): Phone and Company in Checkout fields
 * are WooCommerce's checkout field settings, and Cash on delivery for
 * physical products turns WooCommerce's Cash on delivery on, for orders that ship.
 *
 * @param mixed $mods_old Old theme mods.
 * @param mixed $mods_new New theme mods.
 */
function yalla_theme_mods_to_woocommerce( $mods_old, $mods_new ) {
	$mods_old = is_array( $mods_old ) ? $mods_old : array();
	$mods_new = is_array( $mods_new ) ? $mods_new : array();
	if ( isset( $mods_new['yalla_checkout_fields'] ) && ( ! isset( $mods_old['yalla_checkout_fields'] ) || $mods_old['yalla_checkout_fields'] !== $mods_new['yalla_checkout_fields'] ) ) {
		$list  = yalla_theme_parse_list( $mods_new['yalla_checkout_fields'], yalla_theme_checkout_field_keys() );
		$phone = get_option( 'woocommerce_checkout_phone_field', 'optional' );
		if ( in_array( 'phone', $list, true ) && 'hidden' === $phone ) {
			update_option( 'woocommerce_checkout_phone_field', 'required' );
		} elseif ( ! in_array( 'phone', $list, true ) && 'hidden' !== $phone ) {
			update_option( 'woocommerce_checkout_phone_field', 'hidden' );
		}
		$company = get_option( 'woocommerce_checkout_company_field', 'hidden' );
		if ( in_array( 'company', $list, true ) && 'hidden' === $company ) {
			update_option( 'woocommerce_checkout_company_field', 'optional' );
		} elseif ( ! in_array( 'company', $list, true ) && 'hidden' !== $company ) {
			update_option( 'woocommerce_checkout_company_field', 'hidden' );
		}
	}
	$was = ! array_key_exists( 'yalla_cod_physical', $mods_old ) || ! empty( $mods_old['yalla_cod_physical'] );
	$now = ! array_key_exists( 'yalla_cod_physical', $mods_new ) || ! empty( $mods_new['yalla_cod_physical'] );
	if ( $now && ! $was ) {
		$cod                       = (array) get_option( 'woocommerce_cod_settings', array() );
		$cod['enabled']            = 'yes';
		$cod['enable_for_virtual'] = 'no';
		update_option( 'woocommerce_cod_settings', $cod );
	}
}
add_action( 'update_option_theme_mods_' . get_option( 'stylesheet' ), 'yalla_theme_mods_to_woocommerce', 10, 2 );

/**
 * Same when the theme mods are saved for the first time.
 *
 * @param string $option Option.
 * @param mixed  $value  Theme mods.
 */
function yalla_theme_mods_added( $option, $value ) {
	// "Cash on delivery for physical products" starts on: turn WooCommerce's Cash on delivery on with it.
	yalla_theme_mods_to_woocommerce( array( 'yalla_cod_physical' => 0 ), $value );
}
add_action( 'add_option_theme_mods_' . get_option( 'stylesheet' ), 'yalla_theme_mods_added', 10, 2 );

/**
 * When the country isn't asked for, the shopper's country is the store's own,
 * so the checkout knows which address rules apply (and hides the same fields).
 *
 * @param string $country Billing country.
 * @return string
 */
function yalla_theme_checkout_default_country( $country ) {
	if ( '' !== (string) $country || ( is_admin() && ! wp_doing_ajax() ) || ! did_action( 'wp_loaded' ) || ! function_exists( 'WC' ) || ! WC()->cart ) {
		return $country;
	}
	return in_array( 'country', yalla_theme_checkout_hidden_now(), true ) ? WC()->countries->get_base_country() : $country;
}
add_filter( 'woocommerce_customer_get_billing_country', 'yalla_theme_checkout_default_country' );

/**
 * The same for the whole billing address (the block checkout reads it at once).
 *
 * @param array $billing Billing address.
 * @return array
 */
function yalla_theme_checkout_default_billing( $billing ) {
	if ( is_array( $billing ) ) {
		$billing['country'] = yalla_theme_checkout_default_country( isset( $billing['country'] ) ? $billing['country'] : '' );
	}
	return $billing;
}
add_filter( 'woocommerce_customer_get_billing', 'yalla_theme_checkout_default_billing' );
add_filter( 'default_checkout_billing_country', 'yalla_theme_checkout_default_country' );
