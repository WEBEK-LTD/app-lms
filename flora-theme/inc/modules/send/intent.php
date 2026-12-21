<?php
/**
 * The send intent: who the flowers are for, where, when and why, kept in
 * the WooCommerce session (guests included, through WooCommerce's session
 * cookie) and carried into the checkout.
 *
 *   yf_send_intent()                → {name, zone, date, slot, occasion}
 *   yf_send_set_intent( $fields )   merges fields ('' clears one); also sets the delivery selection.
 *   yf_send_clear_intent()          forgets it.
 *
 * REST yalla-flora/v1/send/intent: GET reads it, POST merges fields, DELETE
 * clears it. Logged-in visitors send the wp_rest nonce (X-WP-Nonce);
 * guests' writes must come from the site's own pages (Origin or Referer)
 * and are rate-limited.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_SEND_SESSION = 'yf_send_intent';

/**
 * An empty intent.
 *
 * @return array{name:string,zone:string,date:string,slot:string,occasion:string,card:string}
 */
function yf_send_empty_intent() {
	return array(
		'name'     => '',
		'zone'     => '',
		'date'     => '',
		'slot'     => '',
		'occasion' => '',
		'card'     => '', // The card's message chosen before checkout (Ruban's "Use this card").
	);
}

/**
 * Makes sure the WooCommerce session exists (REST requests don't load it).
 *
 * @return bool
 */
function yf_send_session() {
	if ( ! function_exists( 'WC' ) ) {
		return false;
	}
	// Never start a guest session over a signed-in customer's cookie (yf_wc_session_safe()): WooCommerce would destroy it.
	if ( ! WC()->session && function_exists( 'wc_load_cart' ) && did_action( 'woocommerce_init' ) && yf_wc_session_safe() ) {
		wc_load_cart();
	}
	return (bool) WC()->session;
}

/**
 * Cleans intent fields (only the ones given).
 *
 * @param array $in Raw fields.
 * @return array
 */
function yf_send_clean_intent( array $in ) {
	$out = array();
	if ( array_key_exists( 'name', $in ) ) {
		$out['name'] = mb_substr( trim( sanitize_text_field( (string) $in['name'] ) ), 0, 40 );
	}
	if ( array_key_exists( 'zone', $in ) ) {
		$z           = yf_delivery_clean_path( (string) $in['zone'] );
		$zone        = '' !== $z ? yf_delivery_zone( $z ) : null;
		$out['zone'] = $zone && $zone['enabled'] ? $zone['path'] : '';
	}
	if ( array_key_exists( 'date', $in ) ) {
		$d = strtolower( trim( (string) $in['date'] ) );
		if ( 'today' === $d ) {
			$d = yf_now()->format( 'Y-m-d' );
		} elseif ( 'tomorrow' === $d ) {
			$d = yf_now()->modify( '+1 day' )->format( 'Y-m-d' );
		}
		$out['date'] = preg_match( '/^\d{4}-\d{2}-\d{2}$/', $d ) && yf_delivery_date_obj( $d ) && $d >= yf_now()->format( 'Y-m-d' ) ? $d : '';
	}
	if ( array_key_exists( 'slot', $in ) ) {
		$out['slot'] = substr( sanitize_text_field( (string) $in['slot'] ), 0, 20 );
	}
	if ( array_key_exists( 'occasion', $in ) ) {
		$out['occasion'] = substr( sanitize_title( (string) $in['occasion'] ), 0, 60 );
	}
	// The card's message: plain text, the checkout's own limit.
	if ( array_key_exists( 'card', $in ) ) {
		$card        = str_replace( array( "\r\n", "\r" ), "\n", (string) $in['card'] );
		$card        = trim( (string) preg_replace( "/\n{3,}/", "\n\n", sanitize_textarea_field( $card ) ) );
		$max         = function_exists( 'yf_delivery_card_max' ) ? yf_delivery_card_max() : 250;
		$out['card'] = mb_substr( $card, 0, $max );
	}
	return $out;
}

/**
 * The visitor's send intent.
 *
 * @return array{name:string,zone:string,date:string,slot:string,occasion:string,card:string}
 */
function yf_send_intent() {
	$out = yf_send_empty_intent();
	if ( ! yf_send_session() ) {
		return $out;
	}
	$s = WC()->session->get( YF_SEND_SESSION, array() );
	if ( is_array( $s ) ) {
		$out = array_merge( $out, array_intersect_key( $s, $out ) );
	}
	// A day that has passed is no longer an intent.
	if ( '' !== $out['date'] && $out['date'] < yf_now()->format( 'Y-m-d' ) ) {
		$out['date'] = '';
		$out['slot'] = '';
	}
	return $out;
}

/**
 * Merges fields into the intent ('' clears a field) and makes the delivery
 * selection (zone, day, time) follow, so the shipping quote does.
 *
 * @param array $fields name, zone, date (today|tomorrow|Y-m-d), slot, occasion.
 * @return array The intent saved.
 */
function yf_send_set_intent( array $fields ) {
	if ( ! yf_send_session() ) {
		return yf_send_empty_intent();
	}
	$clean = yf_send_clean_intent( $fields );
	$cur   = yf_send_intent();
	if ( isset( $clean['date'] ) && $clean['date'] !== $cur['date'] && ! isset( $clean['slot'] ) ) {
		$clean['slot'] = ''; // Another day: the time slot no longer holds.
	}
	$intent = array_merge( $cur, $clean );
	if ( ! WC()->session->has_session() && method_exists( WC()->session, 'set_customer_session_cookie' ) ) {
		WC()->session->set_customer_session_cookie( true );
	}
	WC()->session->set( YF_SEND_SESSION, $intent );
	if ( function_exists( 'yf_delivery_set_selection' ) ) {
		$sel = yf_delivery_selection();
		foreach ( array( 'zone', 'date', 'slot' ) as $k ) {
			if ( isset( $clean[ $k ] ) ) {
				$sel[ $k ] = $intent[ $k ];
			}
		}
		yf_delivery_set_selection( $sel );
	}
	/**
	 * The send intent changed.
	 *
	 * @param array $intent Saved intent.
	 */
	do_action( 'yf_send_intent_saved', $intent );
	return $intent;
}

/**
 * Forgets the intent (the delivery selection keeps the zone).
 */
function yf_send_clear_intent() {
	if ( yf_send_session() ) {
		WC()->session->set( YF_SEND_SESSION, null );
	}
	/**
	 * The send intent was cleared.
	 */
	do_action( 'yf_send_intent_cleared' );
}

/**
 * Once an order is placed, the intent has done its job.
 */
function yf_send_order_created() {
	yf_send_clear_intent();
}
add_action( 'woocommerce_checkout_order_created', 'yf_send_order_created', 20 );

/**
 * Routes.
 */
function yf_send_intent_routes() {
	$fields = array();
	foreach ( array( 'name', 'zone', 'date', 'slot', 'occasion', 'card' ) as $k ) {
		$fields[ $k ] = array( 'type' => 'string' );
	}
	register_rest_route(
		'yalla-flora/v1',
		'/send/intent',
		array(
			array(
				'methods'             => 'GET',
				'callback'            => 'yf_send_rest_intent_get',
				'permission_callback' => 'yf_send_rest_allowed',
			),
			array(
				'methods'             => 'POST',
				'callback'            => 'yf_send_rest_intent_post',
				'permission_callback' => 'yf_send_rest_intent_write',
				'args'                => $fields,
			),
			array(
				'methods'             => 'DELETE',
				'callback'            => 'yf_send_rest_intent_delete',
				'permission_callback' => 'yf_send_rest_intent_write',
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_send_intent_routes' );

/**
 * Does a request come from the site's own pages?
 *
 * @return bool
 */
function yf_send_same_origin() {
	$home = wp_parse_url( home_url() );
	foreach ( array( 'HTTP_ORIGIN', 'HTTP_REFERER' ) as $h ) {
		if ( empty( $_SERVER[ $h ] ) ) {
			continue;
		}
		$u = wp_parse_url( esc_url_raw( wp_unslash( $_SERVER[ $h ] ) ) );
		if ( ! $u || empty( $u['host'] ) ) {
			return false;
		}
		$port_a = $u['port'] ?? null;
		$port_b = $home['port'] ?? null;
		return strtolower( $u['host'] ) === strtolower( (string) ( $home['host'] ?? '' ) ) && $port_a === $port_b;
	}
	return false;
}

/**
 * Who may change the intent: a signed-in visitor with the wp_rest nonce
 * (WordPress has checked it by now), or a guest on the site's own pages.
 *
 * @return true|WP_Error
 */
function yf_send_rest_intent_write() {
	$ok = yf_send_rest_allowed();
	if ( true !== $ok ) {
		return $ok;
	}
	if ( is_user_logged_in() || yf_send_same_origin() ) {
		return true;
	}
	return new WP_Error( 'yf_send_origin', __( 'Please try again from the shop’s page.', 'yalla-flora' ), array( 'status' => 403 ) );
}

/**
 * The intent for the browser, with readable labels.
 *
 * @param array $i Intent.
 * @return array
 */
function yf_send_intent_json( array $i ) {
	$i['labels'] = array(
		'zone' => '' !== $i['zone'] ? yf_delivery_zone_label( $i['zone'] ) : '',
		'date' => '' !== $i['date'] ? yf_delivery_date_label( $i['date'] ) : '',
	);
	return $i;
}

/**
 * GET send/intent.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_send_rest_intent_get( $req ) {
	yf_delivery_rest_lang( $req );
	$res = rest_ensure_response( yf_send_intent_json( yf_send_intent() ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * POST send/intent: merges the fields sent.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_send_rest_intent_post( $req ) {
	yf_delivery_rest_lang( $req );
	$in = array();
	foreach ( array( 'name', 'zone', 'date', 'slot', 'occasion', 'card' ) as $k ) {
		if ( null !== $req->get_param( $k ) ) {
			$in[ $k ] = (string) $req->get_param( $k );
		}
	}
	$res = rest_ensure_response( yf_send_intent_json( yf_send_set_intent( $in ) ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * DELETE send/intent.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_send_rest_intent_delete( $req ) {
	yf_send_clear_intent();
	$res = rest_ensure_response( yf_send_intent_json( yf_send_empty_intent() ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}
