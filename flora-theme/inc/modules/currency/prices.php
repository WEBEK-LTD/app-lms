<?php
/**
 * Prices in the visitor's currency.
 *
 * "Customers pay in the selected currency" (currency.pay_in = selected):
 *   WooCommerce's currency is the visitor's for the request, and the amounts
 *   WooCommerce reads are converted ONCE, here, at the moment they are read:
 *   - product prices (simple, variable, variations, sale prices) through the
 *     "view" getters, priority 50, after modules that adjust the base price
 *     (flash sales) at the default priority; variation price caches vary by
 *     currency, rate and rounding;
 *   - shipping rates in woocommerce_package_rates at priority 9999 (packages
 *     carry the currency so WooCommerce's cached rates are per currency);
 *   - cart fees at the very end of woocommerce_cart_calculate_fees: every fee
 *     still in the base currency is converted and marked yf_converted. WooCommerce
 *     empties the fees before each calculation, so a fee is never converted
 *     twice. A module that adds a fee already in the visitor's currency
 *     passes 'yf_currency' => yf_currency() in add_fee()'s args (or sets
 *     $fee->yf_converted = true) and it is left alone. A fee computed from
 *     cart totals (already converted) must be turned back to the base first
 *     with yf_currency_to_base(), or marked as above;
 *   - fixed-amount coupons and coupon minimum/maximum spend.
 *   A module that changes a cart item's price calls set_price() with a BASE
 *   amount (start from get_price( 'edit' )); the view getter converts it.
 *
 * "Customers always pay in the base currency" (currency.pay_in = base):
 *   nothing WooCommerce calculates changes. Every price WooCommerce formats
 *   without naming a currency (wc_price() with no currency) is shown
 *   converted, as a guide, except on the checkout, order and account pages,
 *   which show what is charged; the cart and the checkout say so.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * selected | base.
 *
 * @return string
 */
function yf_currency_mode() {
	return 'base' === yf_opt( 'currency.pay_in', 'selected' ) ? 'base' : 'selected';
}

/**
 * Is the visitor on another currency than the base, in this request's scope?
 *
 * @return bool
 */
function yf_currency_foreign() {
	return yf_currency_scope() && yf_currency() !== yf_currency_base() && count( yf_currencies() ) > 1;
}

/**
 * Are WooCommerce's amounts converted now (customers pay in the selected currency)?
 *
 * @return bool
 */
function yf_currency_converting() {
	return 'selected' === yf_currency_mode() && yf_currency_foreign();
}

/**
 * Pages that show what the customer is charged (base mode shows them in the base currency).
 *
 * @return bool
 */
function yf_currency_charge_page() {
	if ( ! function_exists( 'is_checkout' ) ) {
		return false;
	}
	if ( is_checkout() ) {
		return true;
	}
	return did_action( 'wp' ) && ( is_account_page() || ( function_exists( 'is_order_received_page' ) && is_order_received_page() ) );
}

/**
 * Are formatted prices shown converted as a guide now (base mode)?
 *
 * @return bool
 */
function yf_currency_guiding() {
	return 'base' === yf_currency_mode() && yf_currency_foreign() && ! yf_currency_charge_page();
}

/* --------------------------------------------------- selected: product prices */

/**
 * Converts a product price read in "view" context.
 *
 * @param mixed $price Price in the base currency ('' when none).
 * @return mixed
 */
function yf_currency_product_price( $price ) {
	if ( '' === $price || null === $price || ! is_numeric( $price ) || ! yf_currency_converting() ) {
		return $price;
	}
	return yf_currency_price( (float) $price );
}

foreach ( array(
	'woocommerce_product_get_price',
	'woocommerce_product_get_regular_price',
	'woocommerce_product_get_sale_price',
	'woocommerce_product_variation_get_price',
	'woocommerce_product_variation_get_regular_price',
	'woocommerce_product_variation_get_sale_price',
	'woocommerce_variation_prices_price',
	'woocommerce_variation_prices_regular_price',
	'woocommerce_variation_prices_sale_price',
) as $yf_cur_hook ) {
	add_filter( $yf_cur_hook, 'yf_currency_product_price', 50, 1 );
}
unset( $yf_cur_hook );

/**
 * Variation price caches differ per currency, rate and rounding.
 *
 * @param array $hash Hash parts.
 * @return array
 */
function yf_currency_variation_hash( $hash ) {
	if ( yf_currency_converting() ) {
		$c      = yf_currencies()[ yf_currency() ];
		$hash   = (array) $hash;
		$hash[] = 'yf:' . $c['code'] . ':' . $c['rate'] . ':' . $c['rounding'] . ':' . $c['decimals'];
	}
	return $hash;
}
add_filter( 'woocommerce_get_variation_prices_hash', 'yf_currency_variation_hash', 50 );

/* ---------------------------------------------- selected: shipping, fees, coupons */

/**
 * Multiplies by the rate without rounding (WooCommerce rounds totals itself).
 *
 * @param mixed $amount Base amount.
 * @return float
 */
function yf_currency_raw( $amount ) {
	$c = yf_currencies()[ yf_currency() ];
	return round( (float) $amount * $c['rate'], wc_get_rounding_precision() );
}

/**
 * Shipping packages carry the currency so WooCommerce's cached rates differ per currency.
 *
 * @param array $packages Packages.
 * @return array
 */
function yf_currency_shipping_packages( $packages ) {
	if ( yf_currency_converting() && is_array( $packages ) ) {
		$c = yf_currencies()[ yf_currency() ];
		foreach ( $packages as $k => $p ) {
			if ( is_array( $p ) ) {
				$packages[ $k ]['yf_currency'] = $c['code'] . ':' . $c['rate'];
			}
		}
	}
	return $packages;
}
add_filter( 'woocommerce_cart_shipping_packages', 'yf_currency_shipping_packages', 50 );

/**
 * Shipping rates (costs and their taxes) from the base currency.
 *
 * @param WC_Shipping_Rate[] $rates Rates.
 * @return array
 */
function yf_currency_package_rates( $rates ) {
	if ( ! yf_currency_converting() || ! is_array( $rates ) ) {
		return $rates;
	}
	foreach ( $rates as $rate ) {
		if ( ! $rate instanceof WC_Shipping_Rate ) {
			continue;
		}
		$rate->set_cost( yf_currency_raw( $rate->get_cost() ) );
		$taxes = $rate->get_taxes();
		if ( is_array( $taxes ) && $taxes ) {
			$rate->set_taxes( array_map( 'yf_currency_raw', $taxes ) );
		}
	}
	return $rates;
}
add_filter( 'woocommerce_package_rates', 'yf_currency_package_rates', 9999 );

/**
 * Cart fees added in the base currency, converted once at the end.
 *
 * @param WC_Cart $cart Cart.
 */
function yf_currency_cart_fees( $cart ) {
	if ( ! yf_currency_converting() || ! is_object( $cart ) || ! is_callable( array( $cart, 'fees_api' ) ) ) {
		return;
	}
	$code = yf_currency();
	foreach ( (array) $cart->fees_api()->get_fees() as $fee ) {
		if ( ! is_object( $fee ) || ! empty( $fee->yf_converted ) ) {
			continue;
		}
		if ( isset( $fee->yf_currency ) && strtoupper( (string) $fee->yf_currency ) === $code ) {
			$fee->yf_converted = true; // Added in the visitor's currency already.
			continue;
		}
		$fee->amount       = yf_currency_raw( $fee->amount );
		$fee->yf_converted = true;
	}
}
add_action( 'woocommerce_cart_calculate_fees', 'yf_currency_cart_fees', PHP_INT_MAX - 100 );

/**
 * Fixed-amount coupons.
 *
 * @param mixed     $amount Amount.
 * @param WC_Coupon $coupon Coupon.
 * @return mixed
 */
function yf_currency_coupon_amount( $amount, $coupon ) {
	if ( ! yf_currency_converting() || ! is_object( $coupon ) || ! is_numeric( $amount ) || ! $coupon->is_type( array( 'fixed_cart', 'fixed_product' ) ) ) {
		return $amount;
	}
	return yf_convert( (float) $amount );
}
add_filter( 'woocommerce_coupon_get_amount', 'yf_currency_coupon_amount', 50, 2 );

/**
 * Coupon minimum and maximum spend.
 *
 * @param mixed $amount Amount.
 * @return mixed
 */
function yf_currency_coupon_limit( $amount ) {
	if ( ! yf_currency_converting() || ! is_numeric( $amount ) || (float) $amount <= 0 ) {
		return $amount;
	}
	return yf_convert( (float) $amount );
}
add_filter( 'woocommerce_coupon_get_minimum_amount', 'yf_currency_coupon_limit', 50 );
add_filter( 'woocommerce_coupon_get_maximum_amount', 'yf_currency_coupon_limit', 50 );

/* ------------------------------------------- currency code, symbol and format */

/**
 * WooCommerce's currency is the visitor's when they pay in it (the order is
 * created in it).
 *
 * @param string $currency Code.
 * @return string
 */
function yf_currency_wc_currency( $currency ) {
	return yf_currency_converting() ? yf_currency() : $currency;
}
add_filter( 'woocommerce_currency', 'yf_currency_wc_currency', 50 );

/**
 * The shop's own symbols for its extra currencies (also in order screens).
 *
 * @param string $symbol   Symbol.
 * @param string $currency Code.
 * @return string
 */
function yf_currency_symbol( $symbol, $currency ) {
	$list = yf_currencies();
	if ( isset( $list[ $currency ] ) && empty( $list[ $currency ]['base'] ) ) {
		return esc_html( $list[ $currency ]['symbol'] );
	}
	// WooCommerce's symbols for Arab currencies are in Arabic script; English and French pages read them in Latin.
	if ( function_exists( 'yf_rtl' ) && ! yf_rtl() && preg_match( '/[\x{0600}-\x{06FF}\x{FDF0}-\x{FDFF}]/u', html_entity_decode( (string) $symbol, ENT_QUOTES, 'UTF-8' ) ) ) {
		/**
		 * The Latin symbol shown for a currency whose WooCommerce symbol is in Arabic script.
		 *
		 * @param string $latin    Default: the currency code ("MAD").
		 * @param string $currency Code.
		 */
		return esc_html( (string) apply_filters( 'yf_currency_latin_symbol', $currency, $currency ) );
	}
	return $symbol;
}
add_filter( 'woocommerce_currency_symbol', 'yf_currency_symbol', 50, 2 );

/**
 * A symbol written in Arabic script (د.م., د.إ, ر.س) reads backwards inside
 * an English or French price: Latin pages show the currency code instead.
 *
 * @param string $symbol   Symbol.
 * @param string $currency Code.
 * @return string
 */
function yf_currency_symbol_script( $symbol, $currency ) {
	if ( is_admin() && ! wp_doing_ajax() ) {
		return $symbol;
	}
	if ( function_exists( 'yf_rtl' ) && ! yf_rtl() && preg_match( '/\p{Arabic}/u', html_entity_decode( (string) $symbol, ENT_QUOTES, 'UTF-8' ) ) ) {
		return esc_html( (string) $currency );
	}
	return $symbol;
}
add_filter( 'woocommerce_currency_symbol', 'yf_currency_symbol_script', 60, 2 );

/**
 * Decimals of the currency WooCommerce is rounding for: the order being
 * loaded, calculated or shown when there is one (yf_currency_order_ctx()),
 * otherwise the visitor's currency while amounts are converted.
 *
 * WooCommerce rounds an order's totals with wc_get_price_decimals() when it
 * loads them (WC_Abstract_Order::set_total() and the other setters) and when
 * it shows them (get_subtotal()). Without the order's own currency a USD
 * order read outside the visitor's USD scope (a receipt opened later, the
 * admin, an email, WP-CLI) lost its cents to the base currency's 0 decimals.
 *
 * @param int $decimals Decimals.
 * @return int
 */
function yf_currency_decimals( $decimals ) {
	$ctx = yf_currency_order_ctx();
	if ( '' !== $ctx ) {
		return yf_currency_decimals_of( $ctx, $decimals );
	}
	return yf_currency_converting() ? (int) yf_currencies()[ yf_currency() ]['decimals'] : $decimals;
}
add_filter( 'wc_get_price_decimals', 'yf_currency_decimals', 50 );

/**
 * Decimals of a currency code: the enabled list first, then the saved list
 * (an order can outlive the currency being switched off), then 2.
 *
 * @param string $code     Currency code.
 * @param int    $fallback Decimals of the base currency.
 * @return int
 */
function yf_currency_decimals_of( $code, $fallback ) {
	$code = strtoupper( (string) $code );
	if ( $code === yf_currency_base() ) {
		return (int) $fallback;
	}
	$list = yf_currencies();
	if ( isset( $list[ $code ] ) ) {
		return (int) $list[ $code ]['decimals'];
	}
	foreach ( (array) yf_opt( 'currency.list', array() ) as $c ) {
		if ( is_array( $c ) && isset( $c['code'] ) && strtoupper( (string) $c['code'] ) === $code ) {
			return max( 0, (int) ( $c['decimals'] ?? 2 ) );
		}
	}
	return 2;
}

/**
 * The currency of the order WooCommerce is working on, as a small stack:
 * push a code to set it, push '' to read it, push false to drop the last.
 *
 * @param string|false|null $push Code to push, false to pop, null to read.
 * @return string Current order currency ('' when none).
 */
function yf_currency_order_ctx( $push = null ) {
	static $stack = array();
	if ( is_string( $push ) && '' !== $push ) {
		$stack[] = strtoupper( $push );
	} elseif ( false === $push ) {
		array_pop( $stack );
	}
	return $stack ? (string) end( $stack ) : '';
}

/**
 * An order's currency read straight from the database, without loading the
 * order (loading it is what rounds its totals).
 *
 * @param int $order_id Order.
 * @return string Currency code or ''.
 */
function yf_currency_order_code( $order_id ) {
	$order_id = (int) $order_id;
	if ( $order_id <= 0 ) {
		return '';
	}
	global $wpdb;
	$hpos = class_exists( '\Automattic\WooCommerce\Utilities\OrderUtil' ) && \Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
	if ( $hpos ) {
		$code = (string) $wpdb->get_var( $wpdb->prepare( "SELECT currency FROM {$wpdb->prefix}wc_orders WHERE id = %d", $order_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	} else {
		$code = (string) get_post_meta( $order_id, '_order_currency', true );
	}
	return preg_match( '/^[A-Z]{3}$/', strtoupper( $code ) ) ? strtoupper( $code ) : '';
}

/**
 * Pages that load one order by its id (the receipt, the account's order, the
 * admin order screen): set its currency before WooCommerce loads it.
 */
function yf_currency_order_page_ctx() {
	static $done = false;
	if ( $done || count( (array) yf_opt( 'currency.list', array() ) ) < 1 ) {
		return;
	}
	$id = 0;
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- reading which order a screen shows.
	if ( is_admin() ) {
		$page   = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';
		$action = isset( $_GET['action'] ) ? sanitize_key( wp_unslash( $_GET['action'] ) ) : '';
		if ( 'wc-orders' === $page && 'edit' === $action && isset( $_GET['id'] ) ) {
			$id = absint( $_GET['id'] );
		} elseif ( 'edit' === $action && isset( $_GET['post'] ) && 'shop_order' === get_post_type( absint( $_GET['post'] ) ) ) {
			$id = absint( $_GET['post'] );
		}
	} else {
		global $wp;
		$vars = isset( $wp->query_vars ) ? (array) $wp->query_vars : array();
		if ( ! empty( $vars['order-received'] ) ) {
			$id = absint( $vars['order-received'] );
		} elseif ( ! empty( $vars['view-order'] ) ) {
			$id = absint( $vars['view-order'] );
		}
	}
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	$code = yf_currency_order_code( $id );
	if ( '' !== $code ) {
		$done = true;
		yf_currency_order_ctx( $code );
	}
}
add_action( 'wp', 'yf_currency_order_page_ctx', 1 );
add_action( 'current_screen', 'yf_currency_order_page_ctx', 1 );

/**
 * Recalculating an order (checkout, admin "Recalculate", a gateway or a
 * status hook): round in the order's own currency.
 *
 * @param bool     $and_taxes Taxes too.
 * @param WC_Order $order     Order.
 */
function yf_currency_calc_ctx_in( $and_taxes, $order ) {
	yf_currency_order_ctx( $order instanceof WC_Order && '' !== (string) $order->get_currency() ? $order->get_currency() : yf_currency_base() );
}
add_action( 'woocommerce_order_before_calculate_totals', 'yf_currency_calc_ctx_in', 1, 2 );

/**
 * Ends the recalculation's currency.
 */
function yf_currency_calc_ctx_out() {
	yf_currency_order_ctx( false );
}
add_action( 'woocommerce_order_after_calculate_totals', 'yf_currency_calc_ctx_out', 999 );

/**
 * Emails: an order's details are shown in its own currency.
 *
 * @param WC_Order $order Order.
 */
function yf_currency_email_ctx_in( $order ) {
	yf_currency_order_ctx( $order instanceof WC_Order && '' !== (string) $order->get_currency() ? $order->get_currency() : yf_currency_base() );
}
add_action( 'woocommerce_email_before_order_table', 'yf_currency_email_ctx_in', 1 );

/**
 * Ends the email's currency.
 */
function yf_currency_email_ctx_out() {
	yf_currency_order_ctx( false );
}
add_action( 'woocommerce_email_after_order_table', 'yf_currency_email_ctx_out', 999 );

/**
 * Symbol position of the visitor's currency.
 *
 * @param string $format Format.
 * @return string
 */
function yf_currency_price_format( $format ) {
	return yf_currency_converting() ? yf_currency_format( yf_currencies()[ yf_currency() ]['position'] ) : $format;
}
add_filter( 'woocommerce_price_format', 'yf_currency_price_format', 50 );

/**
 * wc_price() arguments: an extra currency named explicitly gets its own
 * decimals and position; in "guide" mode a price with no currency is shown
 * converted (see yf_currency_guide_amount()).
 *
 * @param array $args Arguments.
 * @return array
 */
function yf_currency_price_args( $args ) {
	$list = yf_currencies();
	$cur  = isset( $args['currency'] ) ? strtoupper( (string) $args['currency'] ) : '';
	if ( '' === $cur && yf_currency_guiding() ) {
		$c                       = $list[ yf_currency() ];
		$args['currency']        = $c['code'];
		$args['decimals']        = $c['decimals'];
		$args['price_format']    = yf_currency_format( $c['position'] );
		$GLOBALS['yf_cur_guide'] = true;
		return $args;
	}
	unset( $GLOBALS['yf_cur_guide'] );
	if ( '' !== $cur && isset( $list[ $cur ] ) && ( empty( $list[ $cur ]['base'] ) || yf_currency_converting() ) ) {
		// An extra currency, or the base named explicitly while the request runs in another one.
		$args['decimals']     = $list[ $cur ]['decimals'];
		$args['price_format'] = yf_currency_format( $list[ $cur ]['position'] );
	}
	return $args;
}
add_filter( 'wc_price_args', 'yf_currency_price_args', 50 );

/**
 * The amount of a wc_price() call flagged just before by yf_currency_price_args().
 *
 * @param float $price Amount (base).
 * @return float
 */
function yf_currency_guide_amount( $price ) {
	if ( empty( $GLOBALS['yf_cur_guide'] ) ) {
		return $price;
	}
	unset( $GLOBALS['yf_cur_guide'] );
	$c = yf_currencies()[ yf_currency() ];
	return (float) $price * $c['rate'];
}
add_filter( 'raw_woocommerce_price', 'yf_currency_guide_amount', 50 );

/* --------------------------------------------------------- notices, order */

/**
 * Guide mode: the cart says what will be charged.
 */
function yf_currency_cart_charge_row() {
	if ( 'base' !== yf_currency_mode() || ! yf_currency_foreign() || ! function_exists( 'WC' ) || ! WC()->cart ) {
		return;
	}
	$base = yf_currency_base();
	?>
	<tr class="yf-cur-charge">
		<th>
			<?php
			/* translators: %s: currency code, e.g. MAD */
			printf( esc_html__( 'You pay (%s)', 'yalla-flora' ), esc_html( $base ) );
			?>
		</th>
		<td data-title="<?php echo esc_attr( $base ); ?>"><?php echo wp_kses_post( wc_price( (float) WC()->cart->get_total( 'edit' ), array( 'currency' => $base ) ) ); ?></td>
	</tr>
	<?php
}
add_action( 'woocommerce_cart_totals_after_order_total', 'yf_currency_cart_charge_row' );

/**
 * Guide mode: the checkout explains the currency of the payment.
 */
function yf_currency_checkout_notice() {
	if ( 'base' !== yf_currency_mode() || ! yf_currency_scope() || yf_currency() === yf_currency_base() ) {
		return;
	}
	$c = yf_currencies()[ yf_currency() ];
	echo '<div class="yf-notice yf-notice--info yf-cur-notice" role="note">' . esc_html(
		sprintf(
			/* translators: 1: base currency code (MAD), 2: visitor's currency code (EUR) */
			__( 'Your order is charged in %1$s. Prices in %2$s elsewhere in the shop are a guide at today’s rate; your bank sets the final exchange.', 'yalla-flora' ),
			yf_currency_base(),
			$c['code']
		)
	) . '</div>';
}
add_action( 'woocommerce_review_order_before_payment', 'yf_currency_checkout_notice' );

/**
 * The order keeps the rate it was placed at.
 *
 * @param WC_Order $order Order.
 */
function yf_currency_order_meta( $order ) {
	if ( ! is_object( $order ) || ! is_callable( array( $order, 'update_meta_data' ) ) || ! yf_currency_scope() || count( yf_currencies() ) < 2 ) {
		return;
	}
	$c = yf_currencies()[ yf_currency() ];
	$order->update_meta_data( '_yf_base_currency', yf_currency_base() );
	$order->update_meta_data( '_yf_currency_shown', $c['code'] );
	$order->update_meta_data( '_yf_currency_rate', (string) $c['rate'] );
	$order->update_meta_data( '_yf_currency_mode', yf_currency_mode() );
}
add_action( 'woocommerce_checkout_create_order', 'yf_currency_order_meta', 5 );

/**
 * Same for the block checkout.
 *
 * @param WC_Order $order Order.
 */
function yf_currency_store_api_order_meta( $order ) {
	yf_currency_order_meta( $order );
	if ( is_object( $order ) && $order->get_id() ) {
		$order->save_meta_data();
	}
}
add_action( 'woocommerce_store_api_checkout_update_order_meta', 'yf_currency_store_api_order_meta', 5 );

/* -------------------------------------------------------- cart fragments */

/**
 * The cart hash changes with the currency, so cached mini carts refresh.
 *
 * @param string $hash Hash.
 * @return string
 */
function yf_currency_cart_hash( $hash ) {
	return '' !== (string) $hash && yf_currency_foreign() ? md5( $hash . '|' . yf_currency() ) : $hash;
}
add_filter( 'woocommerce_cart_hash', 'yf_currency_cart_hash', 30 );

/**
 * One fragment store per currency in the browser.
 *
 * @param string $name Storage key.
 * @return string
 */
function yf_currency_fragment_name( $name ) {
	return count( yf_currencies() ) > 1 ? $name . '_' . strtolower( yf_currency() ) : $name;
}
add_filter( 'woocommerce_cart_fragment_name', 'yf_currency_fragment_name', 30 );

/**
 * Admin lists load many orders at once, outside any one order's currency:
 * where an order's currency has more decimals than the ones in use, its
 * total is read back from the database instead of the rounded copy.
 *
 * @param string   $total Total.
 * @param WC_Order $order Order.
 * @return string
 */
function yf_currency_admin_order_total( $total, $order ) {
	if ( ! is_admin() || ! $order instanceof WC_Order || '' !== yf_currency_order_ctx() ) {
		return $total;
	}
	$code = (string) $order->get_currency( 'edit' );
	if ( '' === $code || $code === yf_currency_base() || yf_currency_decimals_of( $code, wc_get_price_decimals() ) <= wc_get_price_decimals() ) {
		return $total;
	}
	global $wpdb;
	$hpos = class_exists( '\Automattic\WooCommerce\Utilities\OrderUtil' ) && \Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
	$raw  = $hpos
		? $wpdb->get_var( $wpdb->prepare( "SELECT total_amount FROM {$wpdb->prefix}wc_orders WHERE id = %d", $order->get_id() ) ) // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		: get_post_meta( $order->get_id(), '_order_total', true );
	return null === $raw || '' === $raw ? $total : (string) wc_format_decimal( $raw, yf_currency_decimals_of( $code, 2 ) );
}
add_filter( 'woocommerce_order_get_total', 'yf_currency_admin_order_total', 20, 2 );
