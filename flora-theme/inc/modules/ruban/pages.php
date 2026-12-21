<?php
/**
 * Ruban: every other page (docs/RUBAN.md §8) except the shop and its
 * categories. The product page, the basket, the checkout's wrapping, the
 * thank-you page, the account and sign-in, the journal, pages and
 * policies, the 404 and the marketing pieces.
 *
 * The templates live in template-parts/ruban/templates/ and
 * template-parts/ruban/woocommerce/ (inc/core/templates.php finds them);
 * the parts that replace a module's own markup in template-parts/ruban/
 * (marketing/addons.php). The checkout's fields and scripts stay the
 * delivery module's: Ruban wraps and styles them.
 *
 * Every number shown comes from the shop's data (docs/RUBAN.md §13).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/** The WooCommerce session key of the card written before the checkout. */
const YF_RB_CARD_SESSION = 'yf_rb_card';

/**
 * Stylesheet and script of the pages. Loaded on every Ruban request: the
 * marketing pieces (popups, banners) also show on the home page.
 */
function yf_rb_pg_assets() {
	wp_enqueue_style( 'yf-rb-pages', YF_URI . 'assets/ruban/css/rb-pages.css', array( 'yf-rb' ), YF_VERSION );
	wp_enqueue_script( 'yf-rb-pages', YF_URI . 'assets/ruban/js/rb-pages.js', array( 'yf-rb' ), YF_VERSION, true );
	wp_localize_script( 'yf-rb-pages', 'yfRbPg', yf_rb_pg_js_config() );
}
add_action( 'wp_enqueue_scripts', 'yf_rb_pg_assets', 32 );

/**
 * What the pages' script needs.
 *
 * @return array
 */
function yf_rb_pg_js_config() {
	$cfg = array(
		'rest'    => esc_url_raw( rest_url( 'yalla-flora/v1/ruban' ) ),
		'nonce'   => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
		'lang'    => yf_lang(),
		'product' => 0,
		'card'    => '',
		'cardMax' => function_exists( 'yf_delivery_card_max' ) ? (int) yf_delivery_card_max() : 250,
		'isCheckout' => function_exists( 'is_checkout' ) && is_checkout() && ! is_wc_endpoint_url(),
		't'       => array(
			/* translators: 1: characters typed, 2: the most allowed ("68 / 250") */
			'count'  => __( '%1$s / %2$s', 'yalla-flora' ),
			'saving' => __( 'Saving…', 'yalla-flora' ),
			'saved'  => __( 'Saved for the checkout', 'yalla-flora' ),
			'retry'  => __( 'Not saved. Type again to retry.', 'yalla-flora' ),
		),
	);
	if ( function_exists( 'is_product' ) && is_product() ) {
		$cfg['product'] = (int) get_queried_object_id();
	}
	if ( $cfg['isCheckout'] || ( function_exists( 'is_cart' ) && is_cart() ) ) {
		$cfg['card'] = yf_rb_pg_card_saved(); // Only what the visitor wrote; never the suggestion.
	}
	return $cfg;
}

/**
 * Body classes of the pages.
 *
 * @param string[] $c Classes.
 * @return string[]
 */
function yf_rb_pg_body_class( $c ) {
	if ( function_exists( 'is_product' ) && is_product() ) {
		$c[] = 'rb-has-buybar';
	}
	return $c;
}
add_filter( 'body_class', 'yf_rb_pg_body_class' );

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/**
 * A title whose last word is the italic key word, unless it already
 * carries one in {braces}.
 *
 * @param string $text Title.
 * @return string Safe HTML.
 */
function yf_rb_pg_title( $text ) {
	$text = trim( wp_strip_all_tags( html_entity_decode( (string) $text, ENT_QUOTES, 'UTF-8' ) ) );
	if ( false === strpos( $text, '{' ) ) {
		$words = preg_split( '/\s+/u', $text );
		if ( count( $words ) > 1 ) {
			$last = array_pop( $words );
			$text = implode( ' ', $words ) . ' {' . $last . '}';
		}
	}
	return yf_rb_two_tone( $text );
}

/**
 * A kicker: the apricot line and small caps.
 *
 * @param string $text Text.
 * @param string $cls  Extra class.
 * @return string Safe HTML.
 */
function yf_rb_pg_kick( $text, $cls = '' ) {
	return '<p class="rb-kick' . ( '' !== $cls ? ' ' . esc_attr( $cls ) : '' ) . '"><i aria-hidden="true"></i><span>' . esc_html( $text ) . '</span></p>';
}

/**
 * A product's picture for a leaf: its cut-out, else its photograph (which
 * the leaf clips).
 *
 * @param int    $id   Product id.
 * @param string $size sm (lists) | big (stages).
 * @param array  $attr alt, class, loading, fetchpriority.
 * @return string Safe HTML.
 */
function yf_rb_pg_leaf_img( $id, $size = 'sm', array $attr = array() ) {
	$id  = (int) $id;
	$alt = isset( $attr['alt'] ) ? (string) $attr['alt'] : wp_strip_all_tags( get_the_title( $id ) );
	$lz  = $attr['loading'] ?? 'lazy';
	$cut = function_exists( 'yf_img_product_cutout' ) ? yf_img_product_cutout( $id ) : null;
	if ( is_array( $cut ) && ! empty( $cut['url'] ) ) {
		$url = 'big' === $size ? (string) $cut['url'] : (string) ( $cut['url_sm'] ?? $cut['url'] );
		$wh  = ! empty( $cut['w'] ) ? ' width="' . (int) $cut['w'] . '" height="' . (int) $cut['h'] . '"' : '';
		return '<img class="rb-cut ' . esc_attr( $attr['class'] ?? '' ) . '" src="' . esc_url( $url ) . '" alt="' . esc_attr( $alt ) . '"' . $wh . ' loading="' . esc_attr( $lz ) . '" decoding="async"' . ( ! empty( $attr['fetchpriority'] ) ? ' fetchpriority="high"' : '' ) . '>';
	}
	$tid = (int) get_post_thumbnail_id( $id );
	if ( ! $tid ) {
		return '<span class="rb-photo rb-photo--none" aria-hidden="true">' . yf_icon( 'local_florist', 40 ) . '</span>';
	}
	return wp_get_attachment_image(
		$tid,
		'big' === $size ? 'large' : 'woocommerce_thumbnail',
		false,
		array(
			'class'   => 'rb-photo ' . ( $attr['class'] ?? '' ),
			'alt'     => $alt,
			'loading' => $lz,
		)
	);
}

/**
 * The leaf's tint as a style attribute.
 *
 * @param int $id Product id.
 * @return string Safe attribute markup (may be '').
 */
function yf_rb_pg_tint_attr( $id ) {
	$t = yf_rb_tint( (int) $id );
	return $t ? ' style="' . esc_attr( '--t1:' . $t[0] . ';--t2:' . $t[1] ) . '"' : '';
}

/**
 * A row of leaf cards (pairs, "add a little more").
 *
 * @param int[] $ids Product ids.
 * @param int   $max Most cards.
 * @return string Safe HTML ('' when there is nothing to show).
 */
function yf_rb_pg_cards( array $ids, $max = 8 ) {
	$html = '';
	foreach ( array_slice( array_unique( array_map( 'absint', $ids ) ), 0, max( 1, (int) $max ) ) as $k => $id ) {
		$p = wc_get_product( $id );
		if ( ! $p || ! $p->is_visible() ) {
			continue;
		}
		$name  = function_exists( 'yf_tr_post' ) ? (string) yf_tr_post( $id, 'title' ) : '';
		$html .= yf_rb_card_html(
			array(
				'id'       => $id,
				'name'     => wp_strip_all_tags( html_entity_decode( '' !== $name ? $name : $p->get_name(), ENT_QUOTES, 'UTF-8' ) ),
				'url'      => (string) get_permalink( $id ),
				'image'    => array( 'url' => (string) wp_get_attachment_image_url( (int) $p->get_image_id(), 'woocommerce_thumbnail' ) ),
				'earliest' => yf_rb_pg_earliest( $p ),
			),
			array( 'lazy' => true )
		);
	}
	return $html;
}

/**
 * A product's earliest arrival in the visitor's area (their answer, else
 * the shop's main city), as the send API writes it.
 *
 * @param WC_Product $p Product.
 * @return array|null {date, label, slot}.
 */
function yf_rb_pg_earliest( $p ) {
	if ( ! function_exists( 'yf_send_day' ) || ! function_exists( 'yf_delivery_on' ) || ! yf_delivery_on() || ! $p instanceof WC_Product ) {
		return null;
	}
	$st   = yf_rb_state();
	$zone = '' !== $st['intent']['zone'] ? yf_delivery_zone( $st['intent']['zone'] ) : yf_delivery_promise_zone();
	$lead = function_exists( 'yf_delivery_product_lead' ) ? (int) yf_delivery_product_lead( $p ) : 0;
	$now  = yf_now();
	for ( $i = 0; $i < 7; $i++ ) {
		$day = yf_send_day( $now->modify( '+' . $i . ' days' )->format( 'Y-m-d' ), $zone, $lead );
		if ( ! empty( $day['open'] ) && ! empty( $day['first'] ) ) {
			return array(
				'date'  => $day['date'],
				'label' => yf_rb_day_in_text( $day['date'], yf_delivery_date_label( $day['date'] ) ),
				'slot'  => array(
					'start' => (string) $day['first']['start'],
					'end'   => (string) $day['first']['end'],
				),
			);
		}
	}
	return null;
}

/**
 * The breadcrumbs, when the SEO module draws them.
 *
 * @return string Safe HTML.
 */
function yf_rb_pg_crumbs() {
	if ( ! function_exists( 'yf_breadcrumbs' ) ) {
		return '';
	}
	ob_start();
	yf_breadcrumbs();
	$out = (string) ob_get_clean();
	return '' !== trim( $out ) ? '<div class="rb-crumbs">' . $out . '</div>' : '';
}

/* ------------------------------------------------------------------ */
/* "This gift for Nadia": the product's answer to the send sentence     */
/* ------------------------------------------------------------------ */

/**
 * How a product answers the sentence: when it can arrive for the
 * visitor's answers (or the earliest day), in which area, for whom.
 *
 * @param WC_Product $p      Product.
 * @param array|null $intent Intent {name, zone, date, slot}; null: the visitor's.
 * @return array{state:string,name:string,area:string,day:string,hours:string,line:string,fee:string}
 */
function yf_rb_pg_for( $p, $intent = null ) {
	$intent = is_array( $intent ) ? wp_parse_args( $intent, yf_send_empty_intent() ) : yf_rb_state()['intent'];
	$out    = array(
		'state' => 'ask',
		'name'  => (string) $intent['name'],
		'area'  => '',
		'day'   => '',
		'hours' => '',
		'line'  => '',
		'fee'   => '',
	);
	if ( ! $p instanceof WC_Product || ! function_exists( 'yf_send_day' ) || ! function_exists( 'yf_delivery_on' ) || ! yf_delivery_on() || ( ! $p->is_type( 'variable' ) && ! $p->needs_shipping() ) ) {
		$out['state'] = 'none';
		return $out;
	}
	$zone = '' !== $intent['zone'] ? yf_delivery_zone( (string) $intent['zone'] ) : null;
	$zone = $zone && ! empty( $zone['enabled'] ) ? $zone : null;
	if ( ! $zone && '' === $intent['date'] && '' === $intent['name'] ) {
		return $out; // No answers yet: the card asks the sentence's questions.
	}
	$area = $zone ? yf_rb_zone_name( $zone ) : yf_rb_zone_name( yf_delivery_promise_zone() );
	$z    = $zone ? $zone : yf_delivery_promise_zone();
	$lead = function_exists( 'yf_delivery_product_lead' ) ? (int) yf_delivery_product_lead( $p ) : 0;
	$now  = yf_now();
	$want = '' !== $intent['date'] ? (string) $intent['date'] : '';
	$day  = null;
	if ( '' !== $want ) {
		$d = yf_send_day( $want, $z, $lead );
		if ( ! empty( $d['open'] ) ) {
			$day = $d;
		}
	}
	$late = false;
	if ( ! $day ) {
		$late = '' !== $want;
		for ( $i = 0; $i < 14 && ! $day; $i++ ) {
			$d = yf_send_day( $now->modify( '+' . $i . ' days' )->format( 'Y-m-d' ), $z, $lead );
			if ( ! empty( $d['open'] ) && $d['date'] >= $want ) {
				$day = $d;
			}
		}
	}
	$out['area'] = $area;
	if ( ! $day ) {
		$out['state'] = 'closed';
		return $out;
	}
	$slot = null;
	if ( ! $late && '' !== $intent['slot'] ) {
		foreach ( (array) $day['slots'] as $s ) {
			if ( $s['id'] === $intent['slot'] && ! empty( $s['available'] ) ) {
				$slot = $s;
			}
		}
	}
	$slot         = $slot ? $slot : $day['first'];
	$out['state'] = $late ? 'later' : 'ok';
	$out['day']   = yf_rb_day_in_text( $day['date'], yf_delivery_date_label( $day['date'] ) );
	$out['hours'] = is_array( $slot ) ? yf_rb_hours( $slot['start'], $slot['end'] ) : '';
	$out['fee'] = yf_rb_pg_fee_text(
		array(
			'zone' => $z ? (string) $z['path'] : '',
			'date' => (string) $day['date'],
			'slot' => is_array( $slot ) ? (string) $slot['id'] : '',
		),
		(float) wc_get_price_to_display( $p )
	);
	$when = '' !== $out['hours'] ? sprintf( /* translators: 1: day ("today"), 2: hours ("13–16 h") */ __( '%1$s, %2$s', 'yalla-flora' ), $out['day'], $out['hours'] ) : $out['day'];
	if ( $late ) {
		/* translators: 1: day and hours ("tomorrow, 10–13 h"), 2: area */
		$out['line'] = sprintf( __( 'The earliest it can arrive is %1$s in %2$s', 'yalla-flora' ), $when, $area );
	} else {
		/* translators: 1: day and hours ("today, 13–16 h"), 2: area */
		$out['line'] = sprintf( __( 'Arrives %1$s in %2$s', 'yalla-flora' ), $when, $area );
	}
	return $out;
}

/**
 * The delivery price as the delivery module quotes it (its free-over
 * threshold, the slot's and the special day's fees), as text.
 *
 * @param array $sel      zone, date, slot.
 * @param float $contents Contents total in the visitor's currency.
 * @return string '' when there is no quote.
 */
function yf_rb_pg_fee_text( array $sel, $contents ) {
	if ( ! function_exists( 'yf_delivery_quote' ) || '' === (string) ( $sel['zone'] ?? '' ) ) {
		return '';
	}
	$q = yf_delivery_quote( $sel, (float) $contents );
	if ( empty( $q['ok'] ) ) {
		return '';
	}
	if ( (float) $q['cost'] <= 0 ) {
		return __( 'Free', 'yalla-flora' );
	}
	return function_exists( 'yf_delivery_money_text' ) ? (string) yf_delivery_money_text( (float) $q['cost'] ) : '';
}

/**
 * The "This gift for Nadia" paper card on the product page.
 */
function yf_rb_pg_for_card() {
	global $product;
	if ( ! $product instanceof WC_Product || ! yf_rb_state()['on'] ) {
		return;
	}
	yf_part( 'ruban/pages/product-for', array( 'product' => $product ) );
}

/* ------------------------------------------------------------------ */
/* The card written before the checkout                                 */
/* ------------------------------------------------------------------ */

/**
 * The first suggested line for the visitor's moment (Delivery › card
 * suggestions), or ''.
 *
 * @return string
 */
function yf_rb_pg_card_suggestion() {
	$occ = yf_rb_state()['intent']['occasion'];
	if ( '' === $occ || ! function_exists( 'yf_send_suggestion_group' ) || ! function_exists( 'yf_delivery_suggestions' ) ) {
		return '';
	}
	$g = yf_send_suggestion_group( $occ );
	$s = yf_delivery_suggestions();
	return $g >= 0 && ! empty( $s[ $g ]['messages'][0] ) ? (string) $s[ $g ]['messages'][0] : '';
}

/**
 * The card the visitor has written so far (product page, basket).
 *
 * @return string
 */
function yf_rb_pg_card_saved() {
	if ( ! function_exists( 'WC' ) || ! WC()->session ) {
		return '';
	}
	return (string) WC()->session->get( YF_RB_CARD_SESSION, '' );
}

/**
 * Cleans a card.
 *
 * @param string $text Raw.
 * @return string
 */
function yf_rb_pg_card_clean( $text ) {
	$max  = function_exists( 'yf_delivery_card_max' ) ? (int) yf_delivery_card_max() : 250;
	$text = sanitize_textarea_field( (string) $text );
	return mb_substr( trim( str_replace( array( "\r\n", "\r" ), "\n", $text ) ), 0, max( 1, $max ) );
}

/**
 * Keeps a card for the checkout.
 *
 * @param string $text Card.
 * @return string Saved.
 */
function yf_rb_pg_card_save( $text ) {
	if ( ! function_exists( 'WC' ) || ! WC()->session ) {
		return '';
	}
	$text = yf_rb_pg_card_clean( $text );
	if ( ! WC()->session->has_session() && method_exists( WC()->session, 'set_customer_session_cookie' ) ) {
		WC()->session->set_customer_session_cookie( true );
	}
	WC()->session->set( YF_RB_CARD_SESSION, '' !== $text ? $text : null );
	return $text;
}

/**
 * The product page's card field posts with the basket form.
 */
function yf_rb_pg_card_from_form() {
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked right here.
	if ( ! isset( $_POST['yf_rb_card'], $_POST['yf_rb_card_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yf_rb_card_nonce'] ) ), 'yf_rb_card' ) ) {
		return;
	}
	// A guest's nonce is the same for every guest: the post must also come from the shop's own pages.
	if ( ! is_user_logged_in() && ! ( function_exists( 'yf_send_same_origin' ) && yf_send_same_origin() ) ) {
		return;
	}
	yf_rb_pg_card_save( wp_unslash( $_POST['yf_rb_card'] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- yf_rb_pg_card_clean().
}
add_action( 'woocommerce_add_to_cart', 'yf_rb_pg_card_from_form', 20, 0 );

/**
 * Once an order is placed, the card has gone with it.
 */
function yf_rb_pg_card_forget() {
	if ( function_exists( 'WC' ) && WC()->session ) {
		WC()->session->set( YF_RB_CARD_SESSION, null );
	}
}
add_action( 'woocommerce_checkout_order_created', 'yf_rb_pg_card_forget', 25 );

/* ------------------------------------------------------------------ */
/* REST                                                                */
/* ------------------------------------------------------------------ */

/**
 * Routes: ruban/for (a product's answer for given answers; no session)
 * and ruban/card (the card, kept in the WooCommerce session).
 */
function yf_rb_pg_routes() {
	register_rest_route(
		'yalla-flora/v1',
		'/ruban/for',
		array(
			'methods'             => 'GET',
			'callback'            => 'yf_rb_pg_rest_for',
			'permission_callback' => '__return_true',
			'args'                => array(
				'product' => array(
					'type'     => 'integer',
					'required' => true,
				),
				'name'    => array( 'type' => 'string' ),
				'zone'    => array( 'type' => 'string' ),
				'date'    => array( 'type' => 'string' ),
				'slot'    => array( 'type' => 'string' ),
				'lang'    => array( 'type' => 'string' ),
			),
		)
	);
	register_rest_route(
		'yalla-flora/v1',
		'/ruban/card',
		array(
			'methods'             => 'POST',
			'callback'            => 'yf_rb_pg_rest_card',
			'permission_callback' => function_exists( 'yf_send_rest_intent_write' ) ? 'yf_send_rest_intent_write' : 'is_user_logged_in',
			'args'                => array(
				'text' => array(
					'type'     => 'string',
					'required' => true,
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_rb_pg_routes' );

/**
 * GET ruban/for.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_rb_pg_rest_for( $req ) {
	if ( function_exists( 'yf_delivery_rest_lang' ) ) {
		yf_delivery_rest_lang( $req );
	}
	$p = yf_wc() ? wc_get_product( (int) $req->get_param( 'product' ) ) : null;
	if ( ! $p || 'publish' !== get_post_status( $p->get_id() ) ) {
		return new WP_Error( 'yf_rb_product', __( 'Product not found.', 'yalla-flora' ), array( 'status' => 404 ) );
	}
	$in  = yf_send_clean_intent(
		array(
			'name' => (string) $req->get_param( 'name' ),
			'zone' => (string) $req->get_param( 'zone' ),
			'date' => (string) $req->get_param( 'date' ),
			'slot' => (string) $req->get_param( 'slot' ),
		)
	);
	$res = rest_ensure_response( yf_rb_pg_for_json( yf_rb_pg_for( $p, $in ) ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * The words of the "for" card for the browser.
 *
 * @param array $f yf_rb_pg_for().
 * @return array
 */
function yf_rb_pg_for_json( array $f ) {
	return array(
		'state' => $f['state'],
		/* translators: %s: first name */
		'title' => '' !== $f['name'] ? sprintf( __( 'This gift for %s', 'yalla-flora' ), $f['name'] ) : __( 'This gift', 'yalla-flora' ),
		'line'  => 'closed' === $f['state'] ? __( 'We can’t deliver it in the next two weeks there. Try another area.', 'yalla-flora' ) : $f['line'],
		'fee'   => '' !== $f['fee'] ? sprintf( /* translators: %s: delivery fee */ __( 'Delivery %s', 'yalla-flora' ), $f['fee'] ) : '',
	);
}

/**
 * POST ruban/card.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_rb_pg_rest_card( $req ) {
	if ( ! function_exists( 'yf_wc_session_safe' ) || ! yf_wc_session_safe() ) {
		return new WP_Error( 'yf_rb_session', __( 'Please reload the page and try again.', 'yalla-flora' ), array( 'status' => 409 ) );
	}
	if ( ! WC()->session && function_exists( 'wc_load_cart' ) ) {
		wc_load_cart();
	}
	if ( ! WC()->session ) {
		return new WP_Error( 'yf_rb_session', __( 'Please reload the page and try again.', 'yalla-flora' ), array( 'status' => 409 ) );
	}
	$res = rest_ensure_response( array( 'text' => yf_rb_pg_card_save( (string) $req->get_param( 'text' ) ) ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/* ------------------------------------------------------------------ */
/* Product page                                                        */
/* ------------------------------------------------------------------ */

/**
 * Rearranges the product page's hooks for Ruban's own template: its
 * title, the "for" card, the card field, and leaf cards for the pairs.
 * Every module's hook keeps running.
 */
function yf_rb_pg_product_hooks() {
	if ( ! function_exists( 'is_product' ) || ! is_product() ) {
		return;
	}
	remove_action( 'woocommerce_single_product_summary', 'yf_shop_single_eyebrow', 3 );
	remove_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_title', 5 );
	remove_action( 'woocommerce_after_single_product_summary', 'yf_shop_single_pairs', 15 );
	remove_action( 'woocommerce_after_single_product_summary', 'yf_shop_single_recent', 30 );
	remove_action( 'wp_footer', 'yf_shop_sticky_bar', 5 );
	add_action( 'woocommerce_single_product_summary', 'yf_rb_pg_product_title', 5 );
	add_action( 'woocommerce_single_product_summary', 'yf_rb_pg_for_card', 25 );
	add_action( 'woocommerce_before_add_to_cart_button', 'yf_rb_pg_card_field', 8 );
	add_action( 'woocommerce_after_single_product_summary', 'yf_rb_pg_pairs', 15 );
	add_action( 'wp_footer', 'yf_rb_pg_buybar', 5 );
}
add_action( 'wp', 'yf_rb_pg_product_hooks', 30 );

/**
 * The product's name: the kicker (its category), then the two-tone title.
 */
function yf_rb_pg_product_title() {
	global $product;
	if ( ! $product instanceof WC_Product ) {
		return;
	}
	$cats = wc_get_product_terms( $product->get_id(), 'product_cat', array( 'orderby' => 'parent', 'order' => 'DESC' ) );
	$cats = array_values(
		array_filter(
			$cats,
			static function ( $t ) {
				return 'all-products' !== $t->slug && 'uncategorized' !== $t->slug;
			}
		)
	);
	if ( $cats ) {
		$link = get_term_link( $cats[0] );
		echo '<p class="rb-kick rb-pd__kick"><i aria-hidden="true"></i>' . ( is_wp_error( $link ) ? '<span>' . esc_html( $cats[0]->name ) . '</span>' : '<a href="' . esc_url( $link ) . '">' . esc_html( $cats[0]->name ) . '</a>' ) . '</p>';
	}
	echo '<h1 class="rb-pd__t product_title entry-title">' . yf_rb_pg_title( $product->get_name() ) . '</h1>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
}

/**
 * The card's message, on paper, inside the basket form: filled from the
 * visitor's moment, kept for the checkout.
 */
function yf_rb_pg_card_field() {
	global $product;
	if ( ! $product instanceof WC_Product || ! function_exists( 'yf_on' ) || ! yf_on( 'delivery.card' ) || ! is_product() ) {
		return;
	}
	static $done = false;
	if ( $done ) {
		return;
	}
	$done = true;
	yf_part( 'ruban/pages/card-field', array( 'product' => $product ) );
}

/**
 * Pairs well with: leaf cards (cross-sells, then related products).
 */
function yf_rb_pg_pairs() {
	global $product;
	if ( ! $product instanceof WC_Product ) {
		return;
	}
	$ids = $product->get_cross_sell_ids();
	if ( count( $ids ) < 4 ) {
		$ids = array_merge( $ids, wc_get_related_products( $product->get_id(), 8 ) );
	}
	$cards = yf_rb_pg_cards( $ids );
	if ( '' === $cards ) {
		return;
	}
	?>
	<section class="rb-pg__sec rb-pairs" aria-labelledby="rb-pairs-t">
		<span class="rb-anchor rb-pairs__a" data-rb-anchor="pd:5" aria-hidden="true"></span>
		<div class="rb-sh">
			<div>
				<?php echo yf_rb_pg_kick( __( 'Tied in the same ribbon', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<h2 class="rb-h2" id="rb-pairs-t"><?php echo yf_rb_two_tone( __( 'Pairs well {with it}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			</div>
			<div class="rb-cd">
				<button type="button" class="rb-arr" data-rb-pg-prev aria-label="<?php esc_attr_e( 'Previous', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_forward' : 'arrow_back', 22 ); ?></button>
				<button type="button" class="rb-arr rb-arr--ink" data-rb-pg-next aria-label="<?php esc_attr_e( 'Next', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 22 ); ?></button>
			</div>
		</div>
		<div class="rb-rail" data-rb-pg-rail tabindex="0" aria-label="<?php esc_attr_e( 'Gifts that pair well', 'yalla-flora' ); ?>">
			<?php echo $cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
	</section>
	<?php
}

/**
 * Phones: the sticky "Add with a card · price" bar (the form's own button
 * does the work).
 */
function yf_rb_pg_buybar() {
	if ( ! function_exists( 'is_product' ) || ! is_product() ) {
		return;
	}
	$p = wc_get_product( get_queried_object_id() );
	if ( ! $p || ! $p->is_purchasable() || ! $p->is_in_stock() || ( function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode() ) ) {
		return;
	}
	$amount = $p->is_type( 'variable' ) ? $p->get_variation_price( 'min', true ) : wc_get_price_to_display( $p );
	$price  = trim( html_entity_decode( wp_strip_all_tags( wc_price( (float) $amount ) ), ENT_QUOTES, 'UTF-8' ) );
	$card   = function_exists( 'yf_on' ) && yf_on( 'delivery.card' );
	?>
	<div class="rb-buybar" data-rb-buybar hidden>
		<button type="button" class="rb-btn rb-btn--ink rb-btn--wide" data-rb-buy>
			<?php yf_e_icon( 'redeem', 20 ); ?>
			<span>
				<?php
				echo esc_html(
					$card
						/* translators: %s: price */
						? sprintf( __( 'Add with a card · %s', 'yalla-flora' ), $price )
						/* translators: %s: price */
						: sprintf( __( 'Add to the bag · %s', 'yalla-flora' ), $price )
				);
				?>
			</span>
		</button>
	</div>
	<?php
}

/* ------------------------------------------------------------------ */
/* Basket and checkout                                                 */
/* ------------------------------------------------------------------ */

/**
 * Basket, sheet and checkout lines: the product in a small leaf.
 *
 * @param string $html Thumbnail.
 * @param array  $item Cart item.
 * @return string
 */
function yf_rb_pg_cart_thumb( $html, $item ) {
	if ( empty( $item['data'] ) || ! $item['data'] instanceof WC_Product ) {
		return $html;
	}
	$p   = $item['data'];
	$pid = $p->get_parent_id() ? $p->get_parent_id() : $p->get_id();
	return '<span class="rb-leafthumb"' . yf_rb_pg_tint_attr( $pid ) . '>' . yf_rb_pg_leaf_img( $pid, 'sm', array( 'alt' => '' ) ) . '</span>';
}
add_filter( 'woocommerce_cart_item_thumbnail', 'yf_rb_pg_cart_thumb', 30, 2 );

/**
 * The delivery line of the basket: the visitor's area, day and hours (from
 * their answers), with the fee; else Delivery's own promise.
 *
 * @return array{area:string,when:string,fee:string,text:string}
 */
function yf_rb_pg_delivery_line() {
	$st  = yf_rb_state();
	$out = array(
		'area' => (string) $st['area'],
		'when' => (string) $st['when'],
		'fee'  => '',
		'text' => '',
	);
	if ( '' !== $st['intent']['zone'] && function_exists( 'WC' ) && WC()->cart ) {
		$out['fee'] = yf_rb_pg_fee_text(
			array(
				'zone' => (string) $st['intent']['zone'],
				'date' => (string) $st['date'],
				'slot' => (string) $st['intent']['slot'],
			),
			(float) WC()->cart->get_cart_contents_total() + (float) WC()->cart->get_cart_contents_tax()
		);
	}
	if ( '' === $out['area'] && '' === $out['when'] && function_exists( 'yf_delivery_promise' ) ) {
		$out['text'] = (string) yf_delivery_promise();
	}
	return $out;
}

/**
 * The basket's offer banners, without the offers its meters already show
 * (the free-delivery and spend-and-save goals).
 */
function yf_rb_pg_cart_banners() {
	if ( ! function_exists( 'yf_offers_live' ) || ! function_exists( 'yf_marketing_offer_banner' ) ) {
		return;
	}
	$metered = function_exists( 'yf_marketing_progress_items' ) ? wp_list_pluck( yf_marketing_progress_items(), 'id' ) : array();
	$shown   = 0;
	foreach ( yf_offers_live() as $o ) {
		if ( $shown >= 2 || ! in_array( 'banner', (array) $o['show'], true ) || 'coupons' === $o['kind'] || in_array( $o['id'], $metered, true ) ) {
			continue;
		}
		if ( 'first' === $o['kind'] && function_exists( 'yf_offers_may_be_first' ) && ! yf_offers_may_be_first() ) {
			continue;
		}
		echo yf_marketing_offer_banner( array( 'id' => $o['id'], 'context' => 'cart' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the template.
		++$shown;
	}
}

/**
 * On the basket, Ruban's banners replace the marketing module's.
 */
function yf_rb_pg_cart_hooks() {
	if ( function_exists( 'is_cart' ) && is_cart() && has_action( 'yf_cart_before_items', 'yf_offers_cart_banners' ) ) {
		remove_action( 'yf_cart_before_items', 'yf_offers_cart_banners', 10 );
		add_action( 'yf_cart_before_items', 'yf_rb_pg_cart_banners', 10 );
	}
}
add_action( 'wp', 'yf_rb_pg_cart_hooks', 30 );

/* ------------------------------------------------------------------ */
/* Pages and posts                                                     */
/* ------------------------------------------------------------------ */

/**
 * Gives every h2/h3 of a page an id and lists them, for the table of
 * contents on its ribbon line.
 *
 * @param string $html Content.
 * @return array{html:string,toc:array<int,array{0:string,1:string,2:int}>}
 */
function yf_rb_pg_toc( $html ) {
	$toc  = array();
	$seen = array();
	$html = (string) preg_replace_callback(
		'/<h([23])([^>]*)>(.*?)<\/h\1>/is',
		static function ( $m ) use ( &$toc, &$seen ) {
			$text = trim( wp_strip_all_tags( $m[3] ) );
			if ( '' === $text ) {
				return $m[0];
			}
			$attrs = $m[2];
			if ( preg_match( '/\sid=["\']([^"\']+)["\']/', $attrs, $idm ) ) {
				$id = $idm[1];
			} else {
				$id = sanitize_title( $text );
				$id = '' !== $id && ! preg_match( '/^%/', $id ) ? $id : 'part';
				$id = 'rb-' . substr( $id, 0, 48 );
				$n  = 2;
				$b  = $id;
				while ( isset( $seen[ $id ] ) ) {
					$id = $b . '-' . $n++;
				}
				$attrs .= ' id="' . esc_attr( $id ) . '"';
			}
			$seen[ $id ] = true;
			// The list numbers its entries: a heading's own number ("1. Who is responsible") is not repeated.
			$label = (string) preg_replace( '/^\s*[0-9\x{0660}-\x{0669}\x{06F0}-\x{06F9}]+(?:\.[0-9]+)*\s*[.)\-–]\s*/u', '', html_entity_decode( $text, ENT_QUOTES, 'UTF-8' ) );
			$toc[]       = array( $id, '' !== $label ? $label : html_entity_decode( $text, ENT_QUOTES, 'UTF-8' ), (int) $m[1] );
			return '<h' . $m[1] . $attrs . '>' . $m[3] . '</h' . $m[1] . '>';
		},
		$html
	);
	return array(
		'html' => $html,
		'toc'  => $toc,
	);
}

/**
 * Minutes to read a post.
 *
 * @param int $id Post id.
 * @return int
 */
function yf_rb_pg_read_minutes( $id ) {
	$text  = wp_strip_all_tags( (string) get_post_field( 'post_content', (int) $id ) );
	$words = count( preg_split( '/\s+/u', trim( $text ), -1, PREG_SPLIT_NO_EMPTY ) );
	return max( 1, (int) round( $words / 220 ) );
}

/**
 * Is this page one of WooCommerce's own (basket, checkout, account)?
 *
 * @return bool
 */
function yf_rb_pg_is_wc_page() {
	return function_exists( 'yf_layout_is_wc_page' ) ? (bool) yf_layout_is_wc_page() : ( function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() ) );
}

/* ------------------------------------------------------------------ */
/* Marketing pieces                                                    */
/* ------------------------------------------------------------------ */

/**
 * A timed popup never shows on the first screen: it waits at least 25
 * seconds, or half of the page scrolled (docs/RUBAN.md §8).
 *
 * @param array $cfg     Browser settings.
 * @param array $p       Popup.
 * @param bool  $preview Admin preview.
 * @return array
 */
function yf_rb_pg_popup_config( $cfg, $p, $preview ) {
	if ( $preview ) {
		return $cfg;
	}
	if ( 'delay' === ( $cfg['trigger'] ?? '' ) ) {
		$cfg['delay'] = max( 25, (int) $cfg['delay'] );
	} elseif ( 'scroll' === ( $cfg['trigger'] ?? '' ) ) {
		$cfg['scroll'] = max( 50, (int) $cfg['scroll'] );
	} elseif ( 'now' === ( $cfg['trigger'] ?? '' ) ) {
		$cfg['trigger'] = 'delay';
		$cfg['delay']   = 25;
	}
	return $cfg;
}
add_filter( 'yf_popup_config', 'yf_rb_pg_popup_config', 20, 3 );

/**
 * Body class for popups: Ruban's paper and satin.
 *
 * @param string[] $c Classes.
 * @return string[]
 */
function yf_rb_pg_popup_class( $c ) {
	$c[] = 'rb-mk';
	return $c;
}
add_filter( 'body_class', 'yf_rb_pg_popup_class' );
