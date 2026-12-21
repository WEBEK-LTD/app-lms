<?php
/**
 * Quick view (a modal with the product summary and its add-to-cart form) and
 * cards by id (recently viewed), through REST routes:
 *
 *   GET yalla-flora/v1/quick-view/<id>   { html }
 *   GET yalla-flora/v1/cards?ids=1,2,3   { html, ids }
 *
 * Both are public and read-only (published, visible products only).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Routes.
 */
function yf_shop_rest_routes() {
	register_rest_route(
		'yalla-flora/v1',
		'/quick-view/(?P<id>\d+)',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => 'yf_shop_rest_quick_view',
			'permission_callback' => '__return_true',
			'args'                => array(
				'id' => array(
					'sanitize_callback' => 'absint',
				),
			),
		)
	);
	register_rest_route(
		'yalla-flora/v1',
		'/cards',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => 'yf_shop_rest_cards',
			'permission_callback' => '__return_true',
			'args'                => array(
				'ids'     => array(
					'sanitize_callback' => 'sanitize_text_field',
				),
				'exclude' => array(
					'sanitize_callback' => 'absint',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_shop_rest_routes' );

/**
 * WooCommerce's front-end pieces (template hooks, cart, session) inside a
 * REST request, in the visitor's language (the "lang" parameter sent by shop.js).
 *
 * @param WP_REST_Request|null $req Request.
 */
function yf_shop_rest_frontend( $req = null ) {
	$lang = $req ? sanitize_key( (string) $req->get_param( 'lang' ) ) : '';
	$all  = yf_all_langs();
	if ( '' !== $lang && isset( $all[ $lang ] ) && array_key_exists( $lang, yf_langs() ) && yf_lang() !== $lang ) {
		yf_set_lang( $lang );
		switch_to_locale( $all[ $lang ]['locale'] );
	}
	if ( ! has_action( 'woocommerce_simple_add_to_cart' ) && method_exists( WC(), 'frontend_includes' ) ) {
		WC()->frontend_includes();
	}
	// Not when the call came signed out with a customer's session: starting it would destroy it (the parts check for a cart).
	if ( function_exists( 'wc_load_cart' ) && null === WC()->cart && yf_wc_session_safe() ) {
		wc_load_cart();
	}
}

/**
 * Quick view HTML.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_shop_rest_quick_view( $req ) {
	$id      = (int) $req['id'];
	$product = $id ? wc_get_product( $id ) : null;
	if ( ! $product || 'publish' !== $product->get_status() || ! $product->is_visible() || post_password_required( $id ) ) {
		return new WP_Error( 'yf_not_found', __( 'This bouquet is no longer available.', 'yalla-flora' ), array( 'status' => 404 ) );
	}
	yf_shop_rest_frontend( $req );

	global $post;
	$post = get_post( $id ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the product's templates read the global post.
	setup_postdata( $post );
	$GLOBALS['product'] = $product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the product's templates read the global product.

	$html = yf_get_part( 'product/quick-view', array( 'product' => $product ) );
	wp_reset_postdata();

	$res = new WP_REST_Response( array( 'html' => $html ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * Cards by id, in the given order.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_shop_rest_cards( $req ) {
	$ids = array_slice( array_filter( array_map( 'absint', explode( ',', (string) $req['ids'] ) ) ), 0, 12 );
	$ids = array_values( array_diff( $ids, array( (int) $req['exclude'] ) ) );
	yf_shop_rest_frontend( $req );
	$ids = yf_shop_visible_ids( $ids );
	$html = $ids ? yf_product_grid(
		$ids,
		array(
			'carousel' => true,
			'context'  => 'recent',
			'label'    => __( 'Recently viewed', 'yalla-flora' ),
		)
	) : '';
	return new WP_REST_Response(
		array(
			'html' => $html,
			'ids'  => $ids,
		)
	);
}

/**
 * The quick view modal, once per page (filled by shop.js).
 */
function yf_shop_quick_view_modal() {
	if ( yf_shop_catalog_mode() || is_checkout() ) {
		return;
	}
	?>
	<div class="yf-qv" id="yf-qv" data-yf-qv hidden>
		<div class="yf-qv__scrim" data-yf-qv-close></div>
		<div class="yf-qv__panel" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Quick view', 'yalla-flora' ); ?>" tabindex="-1">
			<button type="button" class="yf-icon-btn yf-qv__close" data-yf-qv-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 22 ); ?></button>
			<div class="yf-qv__content" data-yf-qv-content></div>
		</div>
	</div>
	<?php
}
add_action( 'wp_footer', 'yf_shop_quick_view_modal', 7 );
