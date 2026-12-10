<?php
/**
 * Product price ("From" for products with sizes; the chosen size's price replaces it).
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 3.0.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( yf_shop_catalog_mode() ) {
	return;
}
?>
<p class="<?php echo esc_attr( apply_filters( 'woocommerce_product_price_class', 'price' ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?> yf-price yf-price--lg" data-yf-price><?php echo wp_kses_post( yf_shop_price_html( $product ) ); ?></p>
