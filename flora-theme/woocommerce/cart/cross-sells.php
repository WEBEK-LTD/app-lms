<?php
/**
 * Cross-sells ("Add a little more"), when something calls WooCommerce's cross-sell display.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.6.0
 */

defined( 'ABSPATH' ) || exit;

if ( empty( $cross_sells ) ) {
	return;
}
$yf_ids  = array_map(
	function ( $p ) {
		return $p instanceof WC_Product ? $p->get_id() : (int) $p;
	},
	(array) $cross_sells
);
$yf_grid = yf_product_grid(
	$yf_ids,
	array(
		'carousel' => true,
		'columns'  => 3,
		'context'  => 'cart',
		'label'    => __( 'Add a little more', 'yalla-flora' ),
	)
);
if ( '' === $yf_grid ) {
	return;
}
?>
<section class="cross-sells yf-cart__more">
	<h2 class="yf-h3"><?php echo yf_accent( apply_filters( 'woocommerce_product_cross_sells_products_heading', __( 'Add a {little} more', 'yalla-flora' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- yf_accent() escapes; WooCommerce hook. ?></h2>
	<?php echo $yf_grid; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- card templates escape. ?>
</section>
