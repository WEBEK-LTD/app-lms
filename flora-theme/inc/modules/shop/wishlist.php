<?php
/**
 * Wishlist without a plugin: a cookie for visitors, user meta once signed in
 * (the cookie is merged into the account at sign-in). Hearts toggle through
 * REST; the list is a My Account page (endpoint "wishlist") and the
 * [yf_wishlist] shortcode.
 *
 *   POST yalla-flora/v1/wishlist  { id }  →  { ids, on, count }
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_WISHLIST_COOKIE = 'yf_wishlist';
const YF_WISHLIST_META   = '_yf_wishlist';
const YF_WISHLIST_MAX    = 60;

/**
 * Ids saved in the visitor's cookie.
 *
 * @return int[]
 */
function yf_wishlist_cookie_ids() {
	$raw = isset( $_COOKIE[ YF_WISHLIST_COOKIE ] ) ? sanitize_text_field( wp_unslash( $_COOKIE[ YF_WISHLIST_COOKIE ] ) ) : '';
	return array_slice( array_values( array_unique( array_filter( array_map( 'absint', preg_split( '/[.,\s]+/', $raw ) ) ) ) ), 0, YF_WISHLIST_MAX );
}

/**
 * Writes the visitor's cookie (one year).
 *
 * @param int[] $ids Ids ('' clears).
 */
function yf_wishlist_set_cookie( array $ids ) {
	if ( headers_sent() ) {
		return;
	}
	$value  = implode( '.', array_map( 'absint', $ids ) );
	$expire = $ids ? time() + YEAR_IN_SECONDS : time() - HOUR_IN_SECONDS;
	setcookie(
		YF_WISHLIST_COOKIE,
		$value,
		array(
			'expires'  => $expire,
			'path'     => COOKIEPATH ? COOKIEPATH : '/',
			'domain'   => COOKIE_DOMAIN ? COOKIE_DOMAIN : '',
			'secure'   => is_ssl(),
			'httponly' => false, // shop.js reads it to draw hearts on cached pages.
			'samesite' => 'Lax',
		)
	);
	$_COOKIE[ YF_WISHLIST_COOKIE ] = $value;
}

/**
 * The visitor's wishlist (product ids, newest first).
 *
 * @param int $user_id User (0 = current visitor).
 * @return int[]
 */
function yf_wishlist_ids( $user_id = 0 ) {
	$user_id = $user_id ? (int) $user_id : get_current_user_id();
	if ( $user_id ) {
		$ids = get_user_meta( $user_id, YF_WISHLIST_META, true );
		$ids = is_array( $ids ) ? $ids : array();
	} else {
		$ids = yf_wishlist_cookie_ids();
	}
	return array_slice( array_values( array_unique( array_filter( array_map( 'absint', $ids ) ) ) ), 0, YF_WISHLIST_MAX );
}

/**
 * Saves a wishlist.
 *
 * @param int[] $ids     Ids.
 * @param int   $user_id User (0 = current visitor).
 */
function yf_wishlist_save( array $ids, $user_id = 0 ) {
	$ids     = array_slice( array_values( array_unique( array_filter( array_map( 'absint', $ids ) ) ) ), 0, YF_WISHLIST_MAX );
	$user_id = $user_id ? (int) $user_id : get_current_user_id();
	if ( $user_id ) {
		update_user_meta( $user_id, YF_WISHLIST_META, $ids );
	} else {
		yf_wishlist_set_cookie( $ids );
	}
}

/**
 * Is a product in the visitor's wishlist?
 *
 * @param int $product_id Product.
 * @return bool
 */
function yf_wishlist_has( $product_id ) {
	return in_array( (int) $product_id, yf_wishlist_ids(), true );
}

/**
 * Merges the visitor's cookie into the account at sign-in.
 *
 * @param string  $login Login.
 * @param WP_User $user  User.
 */
function yf_wishlist_merge_on_login( $login, $user ) {
	$guest = yf_wishlist_cookie_ids();
	if ( ! $guest || ! $user instanceof WP_User ) {
		return;
	}
	yf_wishlist_save( array_merge( $guest, yf_wishlist_ids( $user->ID ) ), $user->ID );
	yf_wishlist_set_cookie( array() );
}
add_action( 'wp_login', 'yf_wishlist_merge_on_login', 10, 2 );

/**
 * REST route.
 */
function yf_wishlist_routes() {
	register_rest_route(
		'yalla-flora/v1',
		'/wishlist',
		array(
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => 'yf_wishlist_rest_toggle',
				'permission_callback' => 'yf_wishlist_rest_allowed',
				'args'                => array(
					'id' => array(
						'required'          => true,
						'sanitize_callback' => 'absint',
					),
				),
			),
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => 'yf_wishlist_rest_list',
				'permission_callback' => '__return_true',
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_wishlist_routes' );

/**
 * Who may write: signed-in customers (REST cookie auth with the wp_rest nonce),
 * and visitors within a rate limit (their list is only their own cookie).
 *
 * @return bool|WP_Error
 */
function yf_wishlist_rest_allowed() {
	if ( ! yf_opt( 'shop.wishlist', true ) ) {
		return new WP_Error( 'yf_off', __( 'The wishlist is turned off.', 'yalla-flora' ), array( 'status' => 403 ) );
	}
	if ( ! yf_rate_ok( 'wish:' . ( is_user_logged_in() ? 'u' . get_current_user_id() : yf_ip() ), 60, 10 * MINUTE_IN_SECONDS ) ) {
		return new WP_Error( 'yf_slow_down', __( 'Too many changes at once. Please wait a moment.', 'yalla-flora' ), array( 'status' => 429 ) );
	}
	return true;
}

/**
 * Toggles a product.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_wishlist_rest_toggle( $req ) {
	$id = (int) $req['id'];
	$p  = $id ? wc_get_product( $id ) : null;
	if ( ! $p || 'publish' !== $p->get_status() || ! $p->is_visible() ) {
		return new WP_Error( 'yf_not_found', __( 'This bouquet is no longer available.', 'yalla-flora' ), array( 'status' => 404 ) );
	}
	$ids = yf_wishlist_ids();
	$at  = array_search( $id, $ids, true );
	if ( false === $at ) {
		array_unshift( $ids, $id );
		$on = true;
	} else {
		unset( $ids[ $at ] );
		$on = false;
	}
	yf_wishlist_save( $ids );
	$ids = yf_wishlist_ids();
	/**
	 * After a product is added to or removed from a wishlist.
	 *
	 * @param int  $id      Product.
	 * @param bool $on      Added.
	 * @param int  $user_id User (0 for a visitor).
	 */
	do_action( 'yf_wishlist_changed', $id, $on, get_current_user_id() );
	$res = new WP_REST_Response(
		array(
			'ids'   => $ids,
			'on'    => $on,
			'count' => count( $ids ),
		)
	);
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * The visitor's ids.
 *
 * @return WP_REST_Response
 */
function yf_wishlist_rest_list() {
	$res = new WP_REST_Response( array( 'ids' => yf_wishlist_ids() ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * The wishlist grid (or its empty state).
 *
 * @return string
 */
function yf_wishlist_html() {
	if ( ! yf_opt( 'shop.wishlist', true ) ) {
		return '';
	}
	$ids  = yf_shop_visible_ids( yf_wishlist_ids() );
	$grid = $ids ? yf_product_grid(
		$ids,
		array(
			'context' => 'wishlist',
			'columns' => is_account_page() ? 3 : yf_shop_columns(),
		)
	) : '';
	if ( '' !== $grid ) {
		return '<div class="yf-wishlist" data-yf-wishlist>' . $grid . '</div>';
	}
	return '<div class="yf-wishlist" data-yf-wishlist>' . yf_get_part(
		'product/empty',
		array(
			'title'   => __( 'Nothing {saved} yet', 'yalla-flora' ),
			'text'    => __( 'Tap the heart on a bouquet to keep it here for later, or to send the list to someone who wants to surprise you.', 'yalla-flora' ),
			'url'     => wc_get_page_permalink( 'shop' ),
			'label'   => __( 'See the bouquets', 'yalla-flora' ),
			'drawing' => 'peony',
		)
	) . '</div>';
}

/**
 * [yf_wishlist] shortcode.
 *
 * @return string
 */
function yf_wishlist_shortcode() {
	// The page shows a visitor's own cookie: keep it out of page caches.
	if ( ! is_user_logged_in() && ! defined( 'DONOTCACHEPAGE' ) ) {
		define( 'DONOTCACHEPAGE', true );
	}
	return yf_wishlist_html();
}
add_shortcode( 'yf_wishlist', 'yf_wishlist_shortcode' );

/* -------------------------------------------------------- My Account page */

/**
 * The "wishlist" endpoint.
 *
 * @param array $vars Query vars.
 * @return array
 */
function yf_wishlist_query_vars( $vars ) {
	if ( yf_opt( 'shop.wishlist', true ) ) {
		$vars['wishlist'] = 'wishlist';
	}
	return $vars;
}
add_filter( 'woocommerce_get_query_vars', 'yf_wishlist_query_vars' );

/**
 * Rewrite rules are flushed once when the endpoint first appears.
 */
function yf_wishlist_flush() {
	if ( yf_opt( 'shop.wishlist', true ) && 'v1' !== get_option( 'yf_shop_rewrite' ) ) {
		add_rewrite_endpoint( 'wishlist', EP_ROOT | EP_PAGES );
		flush_rewrite_rules( false );
		update_option( 'yf_shop_rewrite', 'v1', true );
	}
}
add_action( 'init', 'yf_wishlist_flush', 99 );

/**
 * Rules are rebuilt after a theme switch.
 */
function yf_wishlist_reset_flush() {
	delete_option( 'yf_shop_rewrite' );
}
add_action( 'after_switch_theme', 'yf_wishlist_reset_flush' );

/**
 * The endpoint's title.
 *
 * @return string
 */
function yf_wishlist_endpoint_title() {
	return __( 'Wishlist', 'yalla-flora' );
}
add_filter( 'woocommerce_endpoint_wishlist_title', 'yf_wishlist_endpoint_title' );

/**
 * The endpoint's content.
 */
function yf_wishlist_endpoint() {
	echo '<h2 class="yf-h3 yf-account__h">' . yf_accent( __( 'Your {wishlist}', 'yalla-flora' ) ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes.
	echo yf_wishlist_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- templates escape.
}
add_action( 'woocommerce_account_wishlist_endpoint', 'yf_wishlist_endpoint' );

/**
 * Where the wishlist is: My Account › Wishlist for customers, the page with
 * the shortcode (Flora Admin › Shop) for visitors.
 *
 * @return string
 */
function yf_wishlist_url() {
	$page = (int) yf_opt( 'shop.wishlist_page', 0 );
	if ( ! is_user_logged_in() && $page && 'publish' === get_post_status( $page ) ) {
		return (string) get_permalink( $page );
	}
	return wc_get_account_endpoint_url( 'wishlist' );
}
