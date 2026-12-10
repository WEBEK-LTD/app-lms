<?php
/**
 * Empty cart.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 7.0.1
 */

defined( 'ABSPATH' ) || exit;

do_action( 'woocommerce_cart_is_empty' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

$yf_shop = wc_get_page_id( 'shop' ) > 0 ? apply_filters( 'woocommerce_return_to_shop_redirect', wc_get_page_permalink( 'shop' ) ) : ''; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

yf_shop_empty(
	array(
		'title'   => __( 'Your basket is {empty}', 'yalla-flora' ),
		'text'    => __( 'Nothing tied yet. This week: garden roses, ranunculus and eucalyptus from the Ourika valley.', 'yalla-flora' ),
		'url'     => $yf_shop,
		'label'   => __( 'Choose a bouquet', 'yalla-flora' ),
		'drawing' => 'rose',
		'class'   => 'cart-empty yf-empty--page',
		'tag'     => 'h2',
	)
);

if ( function_exists( 'yf_wishlist_ids' ) && yf_wishlist_ids() ) {
	$yf_wish = yf_product_grid( array_slice( yf_wishlist_ids(), 0, 4 ), array( 'context' => 'cart-empty' ) );
	if ( $yf_wish ) {
		echo '<section class="yf-cart__wish"><h2 class="yf-h3">' . yf_accent( __( 'From your {wishlist}', 'yalla-flora' ) ) . '</h2>' . $yf_wish . '</section>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent() and the card template.
	}
}
