<?php
/**
 * Herbier: the glass tab bar on phones: Home, Bloom, Index, Saved and the
 * poppy bag with its count. It hides on the checkout.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

if ( ! yf_wc() || ( function_exists( 'is_checkout' ) && is_checkout() ) ) {
	return;
}
$hb_home  = home_url( '/' );
$hb_front = is_front_page();
$hb_saved = function_exists( 'yf_wishlist_url' ) ? (string) yf_wishlist_url() : '';
$hb_shop  = function_exists( 'is_shop' ) && ( is_shop() || is_product_taxonomy() );
?>
<nav class="hb-tabbar hb-glass" aria-label="<?php esc_attr_e( 'Shortcuts', 'yalla-flora' ); ?>" data-hb-tabbar>
	<a href="<?php echo esc_url( $hb_home ); ?>"<?php echo $hb_front ? ' aria-current="page"' : ''; ?>><?php esc_html_e( 'Home', 'yalla-flora' ); ?></a>
	<a href="<?php echo esc_url( $hb_home . '#hb-bloom' ); ?>"><?php esc_html_e( 'Bloom', 'yalla-flora' ); ?></a>
	<a href="<?php echo esc_url( $hb_front ? $hb_home . '#hb-index' : wc_get_page_permalink( 'shop' ) ); ?>"<?php echo $hb_shop ? ' aria-current="page"' : ''; ?>><?php esc_html_e( 'Index', 'yalla-flora' ); ?></a>
	<?php if ( '' !== $hb_saved ) : ?>
		<a href="<?php echo esc_url( $hb_saved ); ?>"><?php esc_html_e( 'Saved', 'yalla-flora' ); ?></a>
	<?php endif; ?>
	<?php if ( ! ( function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode() ) ) : ?>
		<a class="hb-tabbar__bag" href="<?php echo esc_url( wc_get_cart_url() ); ?>" data-yf-cart-open data-hb-bag><span class="hb-vh"><?php esc_html_e( 'Basket', 'yalla-flora' ); ?></span><?php echo yf_hb_cart_count_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></a>
	<?php endif; ?>
</nav>
