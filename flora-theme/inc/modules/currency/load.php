<?php
/**
 * Module currency: prices in other currencies than the shop's (WooCommerce's
 * currency, MAD for Kech Flora), with rates typed by the shop. No rate is
 * fetched from the internet.
 *
 * Two ways to sell (Flora Admin › Currencies › Rules › "Customers pay in"):
 * - selected: the cart, the checkout and the order are in the visitor's
 *   currency (WooCommerce's currency is switched for the request, prices,
 *   shipping, fees and fixed coupons are converted once, here);
 * - base: the shop shows converted prices as a guide, the cart total at
 *   checkout and the payment stay in the base currency, with a notice.
 *
 * The one rule for other modules: store and add amounts in the BASE currency
 * (shipping rate costs, cart fees, product prices set with set_price());
 * this module converts them once. See prices.php for details.
 *
 * Public API: yf_currency(), yf_currencies(), yf_convert(), yf_money(),
 * yf_currency_switcher(), plus yf_currency_base(), yf_currency_to_base().
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/** Cookie holding the visitor's chosen currency. */
const YF_CUR_COOKIE = 'yf_cur';

require __DIR__ . '/api.php';
require __DIR__ . '/prices.php';
if ( ! function_exists( 'yf_switcher_html' ) && is_readable( YF_DIR . 'inc/modules/i18n/switcher-ui.php' ) ) {
	require_once YF_DIR . 'inc/modules/i18n/switcher-ui.php';
}
require __DIR__ . '/switcher.php';

if ( is_admin() ) {
	require __DIR__ . '/admin.php';
}
