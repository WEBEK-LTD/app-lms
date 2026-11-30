<?php
/**
 * WooCommerce: theme support, the shop/product/cart/checkout look, rating
 * stars, cart count, checkout fields and payment rules from Yalla LMS.
 * Loaded only when WooCommerce is active.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Should the theme's WooCommerce templates and styles be used?
 * (Yalla LMS › Theme & Store › Use Yalla Templates for WooCommerce.)
 *
 * @return bool
 */
function yalla_theme_woo_templates() {
	return (bool) yalla_theme_lms_setting( 'theme.use_yalla_templates_for_woocommerce', true ) && (bool) get_theme_mod( 'yalla_woo', true );
}

/**
 * Theme support.
 */
function yalla_theme_woo_setup() {
	add_theme_support(
		'woocommerce',
		array(
			'thumbnail_image_width' => 600,
			'single_image_width'    => 900,
			'product_grid'          => array(
				'default_rows'    => 3,
				'min_rows'        => 1,
				'default_columns' => 4,
				'min_columns'     => 2,
				'max_columns'     => 4,
			),
		)
	);
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
}
add_action( 'after_setup_theme', 'yalla_theme_woo_setup' );

/**
 * When the admin turns the theme's templates off, WooCommerce's own templates
 * and styles are used instead of the ones in yalla/woocommerce/.
 *
 * @param string $template      Located template.
 * @param string $template_name Template name.
 * @param string $template_path Path.
 * @return string
 */
function yalla_theme_woo_locate( $template, $template_name, $template_path ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the filter's arguments.
	if ( yalla_theme_woo_templates() || false === strpos( wp_normalize_path( $template ), wp_normalize_path( YALLA_THEME_DIR . 'woocommerce/' ) ) ) {
		return $template;
	}
	return WC()->plugin_path() . '/templates/' . $template_name;
}
add_filter( 'woocommerce_locate_template', 'yalla_theme_woo_locate', 10, 3 );

/**
 * Same for the template parts (content-product.php).
 *
 * @param string $template Located file.
 * @param string $slug     Slug.
 * @param string $name     Name.
 * @return string
 */
function yalla_theme_woo_part( $template, $slug, $name ) {
	if ( yalla_theme_woo_templates() || false === strpos( wp_normalize_path( (string) $template ), wp_normalize_path( YALLA_THEME_DIR . 'woocommerce/' ) ) ) {
		return $template;
	}
	$file = WC()->plugin_path() . '/templates/' . $slug . ( $name ? '-' . $name : '' ) . '.php';
	return file_exists( $file ) ? $file : $template;
}
add_filter( 'wc_get_template_part', 'yalla_theme_woo_part', 10, 3 );

/**
 * Root templates (archive-product.php, single-product.php) also fall back.
 *
 * @param string $template Template.
 * @return string
 */
function yalla_theme_woo_root_templates( $template ) {
	if ( yalla_theme_woo_templates() ) {
		return $template;
	}
	foreach ( array( 'archive-product.php', 'single-product.php', 'taxonomy-product_cat.php', 'taxonomy-product_tag.php' ) as $f ) {
		if ( wp_normalize_path( YALLA_THEME_DIR . 'woocommerce/' . $f ) === wp_normalize_path( $template ) ) {
			return WC()->plugin_path() . '/templates/' . $f;
		}
	}
	return $template;
}
add_filter( 'template_include', 'yalla_theme_woo_root_templates', 99 );

/**
 * The theme styles the store; WooCommerce's general sheets are left out.
 *
 * @param array $styles Styles.
 * @return array
 */
function yalla_theme_woo_styles( $styles ) {
	return yalla_theme_woo_templates() ? array() : $styles;
}
add_filter( 'woocommerce_enqueue_styles', 'yalla_theme_woo_styles' );

/**
 * Wrappers, breadcrumbs and sidebar come from the theme.
 */
function yalla_theme_woo_hooks() {
	if ( ! yalla_theme_woo_templates() ) {
		return;
	}
	remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
	remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
	remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
	remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );
	add_action( 'woocommerce_single_product_summary', 'yalla_theme_woo_promises', 35 );
	// Product cards draw their own image, title, rating, price and button (woocommerce/content-product.php).
	remove_action( 'woocommerce_before_shop_loop_item', 'woocommerce_template_loop_product_link_open', 10 );
	remove_action( 'woocommerce_after_shop_loop_item', 'woocommerce_template_loop_product_link_close', 5 );
	remove_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 10 );
	remove_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_template_loop_product_thumbnail', 10 );
	remove_action( 'woocommerce_shop_loop_item_title', 'woocommerce_template_loop_product_title', 10 );
	remove_action( 'woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_rating', 5 );
	remove_action( 'woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_price', 10 );
	remove_action( 'woocommerce_after_shop_loop_item', 'woocommerce_template_loop_add_to_cart', 10 );
	// Payment sits under the customer details; the summary stays on the side.
	remove_action( 'woocommerce_checkout_order_review', 'woocommerce_checkout_payment', 20 );
	add_action( 'woocommerce_checkout_after_customer_details', 'yalla_theme_woo_payment_box' );
	add_action( 'woocommerce_review_order_after_order_total', 'yalla_theme_woo_second_total' );
}
add_action( 'wp', 'yalla_theme_woo_hooks' );

/**
 * Payment methods card on the checkout.
 */
function yalla_theme_woo_payment_box() {
	echo '<div class="yl-pay-box"><h3 class="yl-co-h"><span class="yl-co-n">2</span>' . esc_html__( 'Payment', 'yalla' ) . '</h3>';
	woocommerce_checkout_payment();
	echo '</div>';
}

/**
 * Second currency under the order total.
 */
function yalla_theme_woo_second_total() {
	$second = yalla_theme_second_currency( (float) WC()->cart->get_total( 'edit' ) );
	if ( $second ) {
		echo '<tr class="yl-second-row"><th></th><td>' . esc_html( $second ) . '</td></tr>';
	}
}

/**
 * Delivery, returns and payment notes under the add-to-cart button.
 */
function yalla_theme_woo_promises() {
	global $product;
	if ( ! $product instanceof WC_Product ) {
		return;
	}
	$rows = array();
	if ( $product->needs_shipping() ) {
		$rows[] = array( 'truck', __( 'Delivered to your door', 'yalla' ), __( 'Shipping is calculated at checkout.', 'yalla' ) );
		$rows[] = array( 'refresh', __( 'Easy returns', 'yalla' ), __( 'Unopened items can be returned.', 'yalla' ) );
	} else {
		$rows[] = array( 'download', __( 'Instant access', 'yalla' ), __( 'Available in your account right after payment.', 'yalla' ) );
	}
	$rows[] = array( 'card', __( 'Pay your way', 'yalla' ), __( 'Cards, wallets and the other methods shown at checkout.', 'yalla' ) );
	/**
	 * Notes shown under the add-to-cart button: [icon, title, text].
	 *
	 * @param array      $rows    Rows.
	 * @param WC_Product $product Product.
	 */
	$rows = (array) apply_filters( 'yalla_theme_product_promises', $rows, $product );
	echo '<ul class="yl-promises">';
	foreach ( $rows as $r ) {
		echo '<li><span class="yl-ib">' . yalla_theme_icon( $r[0], 17 ) . '</span><span><b>' . esc_html( $r[1] ) . '</b><span>' . esc_html( $r[2] ) . '</span></span></li>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	echo '</ul>';
}

/**
 * Star ratings drawn with the theme's icons.
 *
 * @param string $html   HTML.
 * @param float  $rating Rating.
 * @param int    $count  Count.
 * @return string
 */
function yalla_theme_woo_rating( $html, $rating, $count ) {
	if ( ! yalla_theme_woo_templates() || $rating <= 0 ) {
		return $html;
	}
	return '<span class="yl-wrating">' . yalla_theme_stars( $rating, 14 ) . '<b>' . esc_html( yalla_theme_num( $rating, 1 ) ) . '</b>' . ( $count ? '<span>(' . esc_html( yalla_theme_num( $count ) ) . ')</span>' : '' ) . '</span>';
}
add_filter( 'woocommerce_product_get_rating_html', 'yalla_theme_woo_rating', 10, 3 );

/**
 * Round icon button for adding to the cart in product cards.
 *
 * @param string     $html    Link.
 * @param WC_Product $product Product.
 * @param array      $args    Args.
 * @return string
 */
function yalla_theme_woo_loop_button( $html, $product, $args ) {
	if ( ! yalla_theme_woo_templates() ) {
		return $html;
	}
	$attrs = isset( $args['attributes'] ) ? (array) $args['attributes'] : array();
	$attr  = '';
	foreach ( $attrs as $k => $v ) {
		$attr .= ' ' . esc_attr( $k ) . '="' . esc_attr( $v ) . '"';
	}
	return sprintf(
		'<a href="%s" data-quantity="%s" class="%s yl-cartbtn"%s><span class="screen-reader-text">%s</span>%s</a>',
		esc_url( $product->add_to_cart_url() ),
		esc_attr( isset( $args['quantity'] ) ? $args['quantity'] : 1 ),
		esc_attr( isset( $args['class'] ) ? $args['class'] : 'button' ),
		$attr,
		esc_html( $product->add_to_cart_text() ),
		yalla_theme_icon( $product->is_purchasable() && $product->is_in_stock() && $product->is_type( 'simple' ) ? 'cart-add' : 'arrow-right', 18, 'yl-flip' )
	);
}
add_filter( 'woocommerce_loop_add_to_cart_link', 'yalla_theme_woo_loop_button', 10, 3 );

/**
 * Header cart count refreshes with WooCommerce's add-to-cart fragments.
 *
 * @param array $fragments Fragments.
 * @return array
 */
function yalla_theme_woo_fragments( $fragments ) {
	$n                                     = yalla_theme_cart_count();
	$fragments['span[data-yl-cart-count]'] = '<span class="yl-count" data-yl-cart-count' . ( $n ? '' : ' hidden' ) . '>' . (int) $n . '</span>';
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'yalla_theme_woo_fragments' );

/**
 * Checkout fields chosen in Yalla LMS › Theme & Store › Checkout Fields.
 *
 * @param array $fields Fields.
 * @return array
 */
function yalla_theme_woo_fields( $fields ) {
	if ( ! yalla_theme_lms() ) {
		return $fields;
	}
	$keep           = (array) yalla_theme_lms_setting( 'theme.checkout_fields', array( 'Name', 'Email', 'Phone', 'Country', 'Address', 'City' ) );
	$map            = array(
		'Postcode' => array( 'billing_postcode' ),
		'Company'  => array( 'billing_company' ),
		'Phone'    => array( 'billing_phone' ),
		'Address'  => array( 'billing_address_1', 'billing_address_2' ),
		'City'     => array( 'billing_city' ),
	);
	$needs_shipping = WC()->cart && WC()->cart->needs_shipping();
	foreach ( $map as $label => $keys ) {
		if ( in_array( $label, $keep, true ) ) {
			continue;
		}
		// Addresses stay when something has to be delivered.
		if ( $needs_shipping && in_array( $label, array( 'Address', 'City', 'Postcode' ), true ) ) {
			continue;
		}
		foreach ( $keys as $k ) {
			unset( $fields['billing'][ $k ] );
		}
	}
	return $fields;
}
add_filter( 'woocommerce_checkout_fields', 'yalla_theme_woo_fields', 20 );

/**
 * Cash on delivery only for carts with something to deliver (Yalla LMS ›
 * Theme & Store › Cash on Delivery for Physical Products).
 *
 * @param array $gateways Gateways.
 * @return array
 */
function yalla_theme_woo_cod( $gateways ) {
	if ( is_admin() || ! isset( $gateways['cod'] ) || ! WC()->cart || ! yalla_theme_lms_setting( 'theme.cash_on_delivery_for_physical_products', true ) ) {
		return $gateways;
	}
	if ( ! WC()->cart->needs_shipping() ) {
		unset( $gateways['cod'] );
	}
	return $gateways;
}
add_filter( 'woocommerce_available_payment_gateways', 'yalla_theme_woo_cod' );

/**
 * Products per page and columns follow the theme grid.
 *
 * @return int
 */
function yalla_theme_woo_per_page() {
	return 12;
}
add_filter( 'loop_shop_per_page', 'yalla_theme_woo_per_page' );

/**
 * Courses (Yalla LMS) a WooCommerce order unlocks.
 *
 * @param WC_Order $order Order.
 * @return int[]
 */
function yalla_theme_order_courses( $order ) {
	if ( ! yalla_theme_lms() || ! $order instanceof WC_Order ) {
		return array();
	}
	$products = array();
	foreach ( $order->get_items() as $item ) {
		$products[] = (int) $item->get_product_id();
	}
	$out = array();
	foreach ( yalla_theme_course_ids( array( 'posts_per_page' => 500 ) ) as $cid ) {
		$pid = (int) \YallaLMS\Courses\Course::get( $cid, 'wc_product_id' );
		if ( $pid && in_array( $pid, $products, true ) ) {
			$out[] = $cid;
		}
	}
	return $out;
}

/**
 * Page head for the store's own pages (cart, checkout, order received, account).
 *
 * @return array|null get_header() args, or null for a normal page.
 */
function yalla_theme_woo_head() {
	if ( ! yalla_theme_woo_templates() ) {
		return null;
	}
	if ( is_wc_endpoint_url( 'order-received' ) ) {
		global $wp;
		$order_id = absint( $wp->query_vars['order-received'] );
		$order    = $order_id ? wc_get_order( $order_id ) : false;
		$key      = isset( $_GET['key'] ) ? sanitize_text_field( wp_unslash( $_GET['key'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- WooCommerce's order key.
		if ( $order && ! hash_equals( $order->get_order_key(), (string) $key ) ) {
			$order = false;
		}
		return array(
			'head'  => 'thanks',
			'order' => $order ? $order->get_id() : 0,
			'step'  => 3,
		);
	}
	if ( is_cart() ) {
		return array(
			'head'  => 'steps',
			'title' => get_the_title(),
			'step'  => 1,
		);
	}
	if ( is_checkout() ) {
		return array(
			'head'  => 'steps',
			'title' => get_the_title(),
			'step'  => 2,
		);
	}
	if ( is_account_page() ) {
		return array(
			'head'   => 'page',
			'crumbs' => array( array( get_the_title(), '' ) ),
			'title'  => is_user_logged_in() ? sprintf( /* translators: %s: name */ __( 'Hello, {%s.}', 'yalla' ), wp_get_current_user()->first_name ? wp_get_current_user()->first_name : wp_get_current_user()->display_name ) : get_the_title(),
			'size'   => 'md',
		);
	}
	return null;
}
