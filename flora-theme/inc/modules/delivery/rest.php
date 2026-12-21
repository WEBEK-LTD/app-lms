<?php
/**
 * Public, read-only REST routes for the checkout and the area checker:
 *   GET yalla-flora/v1/delivery/days?zone=&lead=&lang=          open days of a zone
 *   GET yalla-flora/v1/delivery/slots?zone=&date=&lead=&lang=   one day's slots with what is left
 *   GET yalla-flora/v1/delivery/quote?zone=&lang=               price and earliest delivery
 * Guests may call them; each visitor is rate limited.
 *
 * "lead" is the extra preparation time of the basket, in minutes, as the
 * checkout page was given it (yfCheckout.lead). It can only take days and
 * times away, and the checkout's own validation counts the basket itself, so
 * these routes never need to open WooCommerce's session.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the routes.
 */
function yf_delivery_rest_routes() {
	$common = array(
		'zone' => array(
			'type'              => 'string',
			'required'          => true,
			'sanitize_callback' => 'yf_delivery_clean_path',
		),
		'lang' => array(
			'type'              => 'string',
			'required'          => false,
			'sanitize_callback' => 'sanitize_key',
		),
	);
	$lead   = array(
		'lead' => array(
			'type'              => 'integer',
			'required'          => false,
			'default'           => 0,
			'sanitize_callback' => 'yf_delivery_clean_lead',
		),
	);
	register_rest_route(
		'yalla-flora/v1',
		'/delivery/days',
		array(
			'methods'             => 'GET',
			'callback'            => 'yf_delivery_rest_days',
			'permission_callback' => 'yf_delivery_rest_allowed',
			'args'                => $common + $lead,
		)
	);
	register_rest_route(
		'yalla-flora/v1',
		'/delivery/slots',
		array(
			'methods'             => 'GET',
			'callback'            => 'yf_delivery_rest_slots',
			'permission_callback' => 'yf_delivery_rest_allowed',
			'args'                => $common + $lead + array(
				'date' => array(
					'type'     => 'string',
					'required' => true,
					'pattern'  => '^\d{4}-\d{2}-\d{2}$',
				),
			),
		)
	);
	register_rest_route(
		'yalla-flora/v1',
		'/delivery/quote',
		array(
			'methods'             => 'GET',
			'callback'            => 'yf_delivery_rest_quote',
			'permission_callback' => 'yf_delivery_rest_allowed',
			'args'                => $common,
		)
	);
}
add_action( 'rest_api_init', 'yf_delivery_rest_routes' );

/**
 * Open to everyone, within a per-visitor rate limit.
 *
 * @return true|WP_Error
 */
function yf_delivery_rest_allowed() {
	if ( ! yf_delivery_on() ) {
		return new WP_Error( 'yf_delivery_off', __( 'Delivery is not available.', 'yalla-flora' ), array( 'status' => 404 ) );
	}
	if ( ! yf_rate_ok( 'dlv:' . yf_ip(), 240, 10 * MINUTE_IN_SECONDS ) ) {
		return new WP_Error( 'yf_rate_limited', __( 'Too many requests. Please wait a moment.', 'yalla-flora' ), array( 'status' => 429 ) );
	}
	return true;
}

/**
 * A basket's extra preparation time from the browser: whole minutes, at most
 * a year (anything longer closes every day the same way).
 *
 * @param mixed $value Raw value.
 * @return int
 */
function yf_delivery_clean_lead( $value ) {
	return is_numeric( $value ) ? min( max( 0, (int) $value ), 366 * DAY_IN_SECONDS / MINUTE_IN_SECONDS ) : 0;
}

/**
 * Speaks the visitor's language in this request.
 *
 * @param WP_REST_Request $req Request.
 */
function yf_delivery_rest_lang( $req ) {
	$lang = (string) $req->get_param( 'lang' );
	$all  = yf_all_langs();
	if ( '' !== $lang && isset( $all[ $lang ] ) ) {
		yf_set_lang( $lang );
		if ( function_exists( 'switch_to_locale' ) ) {
			switch_to_locale( $all[ $lang ]['locale'] );
		}
	}
}

/**
 * The zone of a request, or an error.
 *
 * @param WP_REST_Request $req Request.
 * @return array|WP_Error
 */
function yf_delivery_rest_zone( $req ) {
	$zone = yf_delivery_zone( (string) $req->get_param( 'zone' ) );
	if ( ! $zone || ! $zone['enabled'] ) {
		return new WP_Error( 'yf_zone', __( 'We don’t deliver to this area yet.', 'yalla-flora' ), array( 'status' => 404 ) );
	}
	return $zone;
}

/**
 * A slot for the browser.
 *
 * @param array $s Slot from yf_delivery_day().
 * @return array
 */
function yf_delivery_slot_json( array $s ) {
	return array(
		'id'        => $s['id'],
		'label'     => $s['label'],
		'start'     => $s['start'],
		'end'       => $s['end'],
		'fee'       => (float) $s['total_fee'],
		'feeText'   => $s['total_fee'] > 0 ? '+ ' . yf_delivery_money_text( $s['total_fee'] ) : '',
		'remaining' => $s['remaining'],
		'available' => (bool) $s['available'],
		'full'      => (bool) $s['full'],
	);
}

/**
 * A day for the browser.
 *
 * @param array $day yf_delivery_day().
 * @param bool  $with_slots Include the slots.
 * @return array
 */
function yf_delivery_day_json( array $day, $with_slots = false ) {
	$out = array(
		'date'       => $day['date'],
		'open'       => $day['open'],
		'reason'     => $day['reason'],
		'when'       => $day['when'],
		'label'      => yf_delivery_date_label( $day['date'] ),
		'special'    => $day['special'],
		'specialFee' => $day['special_fee'] > 0 ? '+ ' . yf_delivery_money_text( $day['special_fee'] ) : '',
		'first'      => $day['first'] ? $day['first']['label'] : '',
		'firstFee'   => $day['first'] && $day['first']['total_fee'] > 0 ? '+ ' . yf_delivery_money_text( $day['first']['total_fee'] ) : '',
	);
	if ( ! $day['open'] ) {
		$out['message'] = yf_delivery_reason_text( $day['reason'] );
	}
	if ( $with_slots ) {
		$out['slots'] = array_map( 'yf_delivery_slot_json', $day['slots'] );
	}
	return $out;
}

/**
 * GET delivery/days.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_delivery_rest_days( $req ) {
	yf_delivery_rest_lang( $req );
	$zone = yf_delivery_rest_zone( $req );
	if ( is_wp_error( $zone ) ) {
		return $zone;
	}
	$r    = yf_delivery_rules();
	$now  = yf_now();
	$lead = (int) $req->get_param( 'lead' );
	$days = array();
	for ( $i = 0; $i <= $r['days_ahead']; $i++ ) {
		$date   = $now->modify( '+' . $i . ' day' )->format( 'Y-m-d' );
		$days[] = yf_delivery_day_json( yf_delivery_day( $date, $zone, $now, $i < 2, false, $lead ), $i < 2 );
	}
	$res = rest_ensure_response(
		array(
			'zone'  => yf_delivery_zone_json( $zone ),
			'today' => $now->format( 'Y-m-d' ),
			'days'  => $days,
		)
	);
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * GET delivery/slots.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_delivery_rest_slots( $req ) {
	yf_delivery_rest_lang( $req );
	$zone = yf_delivery_rest_zone( $req );
	if ( is_wp_error( $zone ) ) {
		return $zone;
	}
	$day = yf_delivery_day( (string) $req->get_param( 'date' ), $zone, yf_now(), true, false, (int) $req->get_param( 'lead' ) );
	$res = rest_ensure_response( yf_delivery_day_json( $day, true ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * A zone's price and notes for the browser.
 *
 * @param array $zone Resolved zone.
 * @return array
 */
function yf_delivery_zone_json( array $zone ) {
	return array(
		'path'     => $zone['path'],
		'label'    => $zone['label'],
		'complete' => $zone['complete'],
		'price'    => $zone['price'],
		'priceText'=> $zone['price'] > 0 ? yf_delivery_money_text( $zone['price'] ) : __( 'Free', 'yalla-flora' ),
		'freeOver' => $zone['free_over'] > 0 ? yf_delivery_money_text( $zone['free_over'] ) : '',
		'minOrder' => $zone['min_order'] > 0 ? yf_delivery_money_text( $zone['min_order'] ) : '',
		'note'     => $zone['note_text'],
		'sameDay'  => $zone['same_day'],
		'nextDay'  => $zone['next_day'],
	);
}

/**
 * GET delivery/quote: what the area checker shows.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_delivery_rest_quote( $req ) {
	yf_delivery_rest_lang( $req );
	$zone = yf_delivery_rest_zone( $req );
	if ( is_wp_error( $zone ) ) {
		return $zone;
	}
	$day   = yf_delivery_earliest( $zone );
	$place = '' !== $zone['name'] ? $zone['name'] : $zone['city'];
	$out   = yf_delivery_zone_json( $zone );
	$out['earliest'] = $day ? yf_delivery_promise_words( $day, $place ) : __( 'No delivery day is open for this area at the moment.', 'yalla-flora' );
	$res             = rest_ensure_response( $out );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}
