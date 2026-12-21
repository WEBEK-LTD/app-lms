<?php
/**
 * The send intent pre-fills the checkout: the recipient's first name, the
 * zone and the day and time (through the delivery selection the steps
 * already read), and opens the card's first-line suggestions for the
 * occasion. Nothing here overrides what the customer has typed.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * On the checkout page, brings back into the delivery selection whatever
 * the intent holds and the selection lost (e.g. after another order).
 */
function yf_send_checkout_sync() {
	if ( ! yf_send_on() || ! function_exists( 'is_checkout' ) || ! is_checkout() || is_wc_endpoint_url() ) {
		return;
	}
	$i = yf_send_intent();
	if ( '' === $i['zone'] && '' === $i['date'] ) {
		return;
	}
	$sel     = yf_delivery_selection();
	$changed = false;
	if ( '' === $sel['zone'] && '' !== $i['zone'] ) {
		$sel['zone'] = $i['zone'];
		$changed     = true;
	}
	if ( '' === $sel['date'] && '' !== $i['date'] ) {
		$sel['date'] = $i['date'];
		$sel['slot'] = $i['slot'];
		$changed     = true;
	}
	if ( $changed ) {
		yf_delivery_set_selection( $sel );
	}
}
add_action( 'template_redirect', 'yf_send_checkout_sync', 20 );

/**
 * The recipient's first name as the default of "Their full name".
 *
 * @param mixed  $value Value (null: WooCommerce's own default).
 * @param string $input Field.
 * @return mixed
 */
function yf_send_checkout_value( $value, $input ) {
	if ( 'shipping_first_name' !== $input || null !== $value || ! yf_send_on() || ! yf_delivery_gift_mode() ) {
		return $value;
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- read-only: a posted value wins.
	if ( ! empty( $_POST['shipping_first_name'] ) ) {
		return $value;
	}
	$name = yf_send_intent()['name'];
	return '' !== $name ? $name : $value;
}
add_filter( 'woocommerce_checkout_get_value', 'yf_send_checkout_value', 10, 2 );

/**
 * The card suggestion group (index in yf_delivery_suggestions()) that fits
 * an occasion: its name in any language matches the occasion's slug, or the
 * occasion's category/tag name in the visitor's language.
 *
 * @param string $slug Occasion slug.
 * @return int -1 when none.
 */
function yf_send_suggestion_group( $slug ) {
	$slug = sanitize_title( (string) $slug );
	if ( '' === $slug || ! function_exists( 'yf_delivery_suggestions' ) ) {
		return -1;
	}
	$names = array( $slug );
	foreach ( array( 'product_tag', 'product_cat' ) as $tax ) {
		$t = get_term_by( 'slug', $slug, $tax );
		if ( $t ) {
			$names[] = sanitize_title( $t->name );
			if ( function_exists( 'yf_tr_term' ) ) {
				$names[] = sanitize_title( (string) yf_tr_term( $t->term_id, 'name' ) );
			}
		}
	}
	$names = array_filter( array_unique( $names ) );
	$want  = '';
	foreach ( (array) yf_opt( 'delivery.suggestions', array() ) as $row ) {
		if ( ! is_array( $row ) ) {
			continue;
		}
		$occ = is_array( $row['occasion'] ?? null ) ? $row['occasion'] : array( 'en' => (string) ( $row['occasion'] ?? '' ) );
		foreach ( $occ as $v ) {
			if ( '' !== (string) $v && in_array( sanitize_title( (string) $v ), $names, true ) ) {
				$want = yf_pick( $occ );
				break 2;
			}
		}
	}
	if ( '' === $want ) {
		return -1;
	}
	foreach ( yf_delivery_suggestions() as $i => $g ) {
		if ( $g['name'] === $want ) {
			return (int) $i;
		}
	}
	return -1;
}

/**
 * Opens the occasion's first lines in the card step (the chip a customer
 * would press), unless they have already chosen one or written something.
 */
function yf_send_checkout_script() {
	if ( ! yf_send_on() || ! function_exists( 'yf_delivery_is_checkout_form' ) || ! yf_delivery_is_checkout_form() || ! wp_script_is( 'yf-delivery', 'enqueued' ) ) {
		return;
	}
	$group = yf_send_suggestion_group( yf_send_intent()['occasion'] );
	if ( $group < 0 ) {
		return;
	}
	$js = '(function(g){function go(){var w=document.querySelector("[data-yf-cardw]");if(!w)return;var m=w.querySelector("[data-yf-msg]");if(m&&m.value)return;if(w.querySelector("[data-yf-occ][aria-pressed=\"true\"]"))return;var b=w.querySelector("[data-yf-occ=\""+g+"\"]");if(b)b.click();}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",go);}else{go();}})(' . (int) $group . ');';
	wp_add_inline_script( 'yf-delivery', $js, 'after' );
}
add_action( 'wp_enqueue_scripts', 'yf_send_checkout_script', 40 );

/**
 * The card chosen before checkout (the send intent's "card") fills the
 * card step's message when the customer hasn't written one; the step's
 * own script then draws the preview and the counter.
 */
function yf_send_checkout_card_script() {
	if ( ! yf_send_on() || ! function_exists( 'yf_delivery_is_checkout_form' ) || ! yf_delivery_is_checkout_form() || ! wp_script_is( 'yf-delivery', 'enqueued' ) ) {
		return;
	}
	$card = (string) ( yf_send_intent()['card'] ?? '' );
	if ( '' === $card ) {
		return;
	}
	$js = '(function(t){function go(){var m=document.querySelector("[data-yf-cardw] [data-yf-msg]")||document.querySelector("[name=yf_gift_message]");if(!m||m.value)return;m.value=t;m.dispatchEvent(new Event("input",{bubbles:true}));}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",go);}else{go();}})(' . wp_json_encode( $card ) . ');';
	wp_add_inline_script( 'yf-delivery', $js, 'after' );
}
add_action( 'wp_enqueue_scripts', 'yf_send_checkout_card_script', 39 ); // Before the occasion chips (40), which then stay closed.

