<?php
/**
 * Send: what can arrive where and when, for any template.
 *
 * A visitor says who the flowers are for, where, on which day and for which
 * occasion; the shop answers with the products that can be delivered then,
 * each with its earliest time slot (REST yalla-flora/v1/send). The answers
 * are kept as a "send intent" in the WooCommerce session and carried into
 * the checkout steps (recipient's name, zone, day and time, a first line
 * for the card).
 *
 *   search.php    yf_send_search(), GET /send, the cache.
 *   intent.php    yf_send_intent(), yf_send_set_intent(), yf_send_clear_intent(), /send/intent.
 *   checkout.php  The intent pre-fills the checkout.
 *
 * Everything relies on the delivery module's rules (zones, lead time,
 * cutoff, same/next day, closed and special days, slot capacity).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_SEND_DIR', __DIR__ . '/' );

require YF_SEND_DIR . 'search.php';
require YF_SEND_DIR . 'intent.php';
require YF_SEND_DIR . 'checkout.php';

/**
 * Is the send search available (WooCommerce and delivery on)?
 *
 * @return bool
 */
function yf_send_on() {
	return yf_wc() && function_exists( 'yf_delivery_on' ) && yf_delivery_on();
}

/**
 * What a template's script needs: REST root, nonce (logged-in visitors)
 * and the current intent. Templates localize it themselves.
 *
 * @return array
 */
function yf_send_js_config() {
	/**
	 * Filters the send configuration handed to a template's script.
	 *
	 * @param array $config Config.
	 */
	return (array) apply_filters(
		'yf_send_js_config',
		array(
			'rest'   => esc_url_raw( rest_url( 'yalla-flora/v1/send' ) ),
			'nonce'  => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
			'lang'   => yf_lang(),
			'intent' => yf_send_on() ? yf_send_intent() : array(),
		)
	);
}
