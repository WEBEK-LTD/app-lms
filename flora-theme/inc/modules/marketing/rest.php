<?php
/**
 * Marketing REST routes (yalla-flora/v1/marketing/…):
 *   GET  search  admin product/coupon/page search for the pickers
 *   POST event   popup view/click/conversion beacon (guests, rate-limited)
 *   POST lead    popup email/WhatsApp capture (guests, rate-limited, honeypot)
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the routes.
 */
function yf_marketing_rest_routes() {
	register_rest_route(
		'yalla-flora/v1',
		'/marketing/search',
		array(
			'methods'             => 'GET',
			'callback'            => 'yf_marketing_rest_search',
			'permission_callback' => function () {
				return current_user_can( 'manage_options' );
			},
			'args'                => array(
				'type' => array(
					'type'    => 'string',
					'enum'    => array( 'product', 'coupon', 'page' ),
					'default' => 'product',
				),
				'q'    => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_text_field',
				),
				'ids'  => array(
					'type'    => 'string',
					'default' => '',
				),
			),
		)
	);
	register_rest_route(
		'yalla-flora/v1',
		'/marketing/event',
		array(
			'methods'             => 'POST',
			'callback'            => 'yf_marketing_rest_event',
			'permission_callback' => '__return_true',
			'args'                => array(
				'id'   => array(
					'type'              => 'string',
					'required'          => true,
					'sanitize_callback' => 'sanitize_key',
				),
				'type' => array(
					'type'     => 'string',
					'required' => true,
					'enum'     => array( 'view', 'click', 'conversion' ),
				),
			),
		)
	);
	register_rest_route(
		'yalla-flora/v1',
		'/marketing/lead',
		array(
			'methods'             => 'POST',
			'callback'            => 'yf_marketing_rest_lead',
			'permission_callback' => '__return_true',
			'args'                => array(
				'id'      => array(
					'type'              => 'string',
					'required'          => true,
					'sanitize_callback' => 'sanitize_key',
				),
				'email'   => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_email',
				),
				'phone'   => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_text_field',
				),
				'consent' => array(
					'type'    => 'boolean',
					'default' => false,
				),
				'website' => array( // Honeypot: people never fill it.
					'type'    => 'string',
					'default' => '',
				),
				'source'  => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'esc_url_raw',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_marketing_rest_routes' );

/**
 * Picker search: products (with price and thumbnail), coupons or pages.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_marketing_rest_search( WP_REST_Request $req ) {
	$type = (string) $req['type'];
	$q    = (string) $req['q'];
	$ids  = array_values( array_filter( array_map( 'absint', explode( ',', (string) $req['ids'] ) ) ) );
	$args = array(
		'post_type'      => 'coupon' === $type ? 'shop_coupon' : $type,
		'post_status'    => 'page' === $type ? array( 'publish' ) : array( 'publish', 'private' ),
		'posts_per_page' => 20,
		'no_found_rows'  => true,
		'orderby'        => 'title',
		'order'          => 'ASC',
	);
	if ( $ids ) {
		$args['post__in']       = array_slice( $ids, 0, 50 );
		$args['posts_per_page'] = 50;
		$args['orderby']        = 'post__in';
	} elseif ( '' !== $q ) {
		if ( ctype_digit( $q ) ) {
			$args['post__in'] = array( (int) $q );
		} else {
			$args['s'] = $q;
		}
	}
	$out = array();
	foreach ( get_posts( $args ) as $post ) {
		$row = array(
			'id'    => (int) $post->ID,
			'name'  => html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' ),
			'meta'  => '',
			'image' => '',
		);
		if ( 'product' === $type && function_exists( 'wc_get_product' ) ) {
			$p = wc_get_product( $post->ID );
			if ( ! $p ) {
				continue;
			}
			$row['meta']  = trim( yf_marketing_plain( $p->get_price_html() ) . ( 'variable' === $p->get_type() ? ' · ' . __( 'variable', 'yalla-flora' ) : '' ) . ( yf_marketing_is_gift_only( $post->ID ) ? ' · ' . __( 'gift only', 'yalla-flora' ) : '' ), ' ·' );
			$img          = get_the_post_thumbnail_url( $post->ID, 'thumbnail' );
			$row['image'] = $img ? esc_url_raw( $img ) : '';
		} elseif ( 'coupon' === $type && class_exists( 'WC_Coupon' ) ) {
			$c           = new WC_Coupon( $post->ID );
			$row['name'] = strtoupper( $c->get_code() );
			$row['meta'] = 'percent' === $c->get_discount_type() ? yf_num( (float) $c->get_amount() ) . '%' : yf_marketing_plain( wc_price( (float) $c->get_amount() ) );
		}
		$out[] = $row;
	}
	return rest_ensure_response( $out );
}

/**
 * Popup stats beacon.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_marketing_rest_event( WP_REST_Request $req ) {
	$id   = (string) $req['id'];
	$type = (string) $req['type'];
	$p    = yf_marketing_item( 'popups', $id );
	if ( ! $p || current_user_can( 'manage_options' ) ) {
		return rest_ensure_response( array( 'ok' => false ) );
	}
	if ( ! yf_rate_ok( 'mkev:' . yf_ip() . ':' . $id . ':' . $type, 6, HOUR_IN_SECONDS ) || ! yf_rate_ok( 'mkev:' . yf_ip(), 60, HOUR_IN_SECONDS ) ) {
		return rest_ensure_response( array( 'ok' => false ) );
	}
	yf_popups_bump( $id, $type );
	return rest_ensure_response( array( 'ok' => true ) );
}

/**
 * Popup lead: stores it and answers with the coupon to show.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_marketing_rest_lead( WP_REST_Request $req ) {
	$id = (string) $req['id'];
	$p  = yf_marketing_item( 'popups', $id );
	$p  = $p ? yf_popup_normalize( $p ) : null;
	if ( ! $p || ! yf_marketing_live( $p ) || ! yf_popup_captures( $p ) ) {
		return new WP_Error( 'yf_gone', __( 'This offer has ended.', 'yalla-flora' ), array( 'status' => 410 ) );
	}
	if ( '' !== trim( (string) $req['website'] ) ) {
		return rest_ensure_response( array( 'ok' => true ) ); // A bot: say yes, keep nothing.
	}
	if ( ! yf_rate_ok( 'mklead:' . yf_ip(), 6, 10 * MINUTE_IN_SECONDS ) ) {
		return new WP_Error( 'yf_slow', __( 'Too many tries. Please wait a few minutes.', 'yalla-flora' ), array( 'status' => 429 ) );
	}
	$email = is_email( (string) $req['email'] ) ? strtolower( (string) $req['email'] ) : '';
	$phone = '' !== (string) $req['phone'] ? yf_phone( (string) $req['phone'] ) : '';
	$mode  = 'newsletter' === $p['type'] ? 'email' : $p['capture'];
	if ( ( 'email' === $mode && '' === $email ) || ( 'whatsapp' === $mode && '' === $phone ) || ( 'either' === $mode && '' === $email && '' === $phone ) ) {
		return new WP_Error( 'yf_contact', 'whatsapp' === $mode ? __( 'Please enter a valid WhatsApp number.', 'yalla-flora' ) : __( 'Please enter a valid email address.', 'yalla-flora' ), array( 'status' => 400 ) );
	}
	$consent_text = yf_popup_consent_text( $p );
	if ( ! $req['consent'] ) {
		return new WP_Error( 'yf_consent', __( 'Please tick the box to continue.', 'yalla-flora' ), array( 'status' => 400 ) );
	}
	$coupon = 'coupon' === $p['type'] ? yf_popup_coupon_for( $p, $email, $phone ) : '';
	yf_leads_insert(
		array(
			'popup_id'     => $id,
			'email'        => $email,
			'phone'        => $phone,
			'consent'      => (bool) $req['consent'],
			'consent_text' => $consent_text,
			'coupon'       => $coupon,
			'source'       => (string) $req['source'],
		)
	);
	if ( ! current_user_can( 'manage_options' ) ) {
		yf_popups_bump( $id, 'conversion' );
	}
	return rest_ensure_response(
		array(
			'ok'      => true,
			'coupon'  => $coupon,
			'heading' => yf_marketing_t( $p['success'], 'coupon' === $p['type'] ? __( 'Your code is ready', 'yalla-flora' ) : __( 'Thank you — you’re on the list', 'yalla-flora' ) ),
			'text'    => yf_marketing_t( $p['success_text'], 'coupon' === $p['type'] ? __( 'Copy it now and use it at checkout.', 'yalla-flora' ) : __( 'Expect a short letter when the peonies arrive.', 'yalla-flora' ) ),
		)
	);
}

/**
 * The consent sentence shown beside the checkbox (empty: no checkbox).
 *
 * @param array $p Popup.
 * @return string
 */
function yf_popup_consent_text( array $p ) {
	$text = trim( yf_pick( $p['consent'] ) );
	if ( '' === $text ) {
		$shop = (string) yf_opt_t( 'store.name', get_bloginfo( 'name' ) );
		$text = ( 'whatsapp' === $p['capture'] && 'newsletter' !== $p['type'] )
			/* translators: %s: shop name */
			? sprintf( __( 'I agree to receive news and offers from %s on WhatsApp. I can stop them at any time.', 'yalla-flora' ), $shop )
			/* translators: %s: shop name */
			: sprintf( __( 'I agree to receive news and offers from %s. I can unsubscribe at any time.', 'yalla-flora' ), $shop );
	}
	return $text;
}
