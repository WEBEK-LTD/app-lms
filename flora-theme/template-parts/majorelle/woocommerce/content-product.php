<?php
/**
 * Majorelle product in a loop.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 3.6.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( ! is_a( $product, WC_Product::class ) || ! $product->is_visible() ) {
	return;
}
$GLOBALS['yf_shop_loop_n'] = isset( $GLOBALS['yf_shop_loop_n'] ) ? $GLOBALS['yf_shop_loop_n'] + 1 : 1;
?>
<li <?php wc_product_class( 'mj-grid__item yf-grid__item', $product ); ?>>
	<?php
	echo yf_product_card( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the card template escapes.
		$product,
		array(
			'context' => 'loop',
			'heading' => 'h2',
			'lazy'    => $GLOBALS['yf_shop_loop_n'] > 4,
		)
	);
	?>
</li>
