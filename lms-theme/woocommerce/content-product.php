<?php
/**
 * Product card in the shop loop.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package Yalla
 * @version 9.4.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( ! is_a( $product, WC_Product::class ) || ! $product->is_visible() ) {
	return;
}
$yalla_cats  = wc_get_product_terms( $product->get_id(), 'product_cat', array( 'number' => 1 ) );
$yalla_badge = '';
if ( $product->is_on_sale() ) {
	$yalla_reg = (float) $product->get_regular_price();
	$yalla_now = (float) $product->get_sale_price();
	/* translators: %d: discount percent */
	$yalla_badge = $yalla_reg > 0 && $yalla_now > 0 ? sprintf( __( '-%d%%', 'yalla' ), (int) round( 100 - $yalla_now * 100 / $yalla_reg ) ) : __( 'Sale', 'yalla' );
} elseif ( $product->is_featured() ) {
	$yalla_badge = __( 'Bestseller', 'yalla' );
} elseif ( strtotime( (string) $product->get_date_created() ) > time() - 30 * DAY_IN_SECONDS ) {
	$yalla_badge = __( 'New', 'yalla' );
}
?>
<li <?php wc_product_class( 'yl-prod yl-card', $product ); ?>>
	<?php do_action( 'woocommerce_before_shop_loop_item' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<?php yalla_theme_media( $product->get_id(), 'woocommerce_thumbnail', 'yl-prod-media', $yalla_badge ? '<span class="yl-tag' . ( $product->is_on_sale() ? ' is-brand' : '' ) . '">' . esc_html( $yalla_badge ) . '</span>' : '' ); ?>
	<?php do_action( 'woocommerce_before_shop_loop_item_title' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<div class="yl-prod-body">
		<?php if ( $yalla_cats ) : ?>
		<p class="yl-prod-cat"><?php echo esc_html( $yalla_cats[0]->name ); ?></p>
		<?php endif; ?>
		<h2 class="yl-prod-t woocommerce-loop-product__title"><a class="yl-stretch" href="<?php echo esc_url( $product->get_permalink() ); ?>"><?php echo esc_html( $product->get_name() ); ?></a></h2>
		<?php do_action( 'woocommerce_shop_loop_item_title' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
		<?php echo wc_get_rating_html( $product->get_average_rating(), $product->get_rating_count() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup. ?>
		<?php do_action( 'woocommerce_after_shop_loop_item_title' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
		<div class="yl-prod-ft">
			<p class="yl-price"><b class="price"><?php echo wp_kses_post( $product->get_price_html() ); ?></b>
			<?php
			$yalla_second = yalla_theme_second_currency( (float) wc_get_price_to_display( $product ) );
			if ( $yalla_second ) :
				?>
				<small class="yl-second"><?php echo esc_html( $yalla_second ); ?></small>
			<?php endif; ?>
			</p>
			<?php woocommerce_template_loop_add_to_cart(); ?>
		</div>
		<?php do_action( 'woocommerce_after_shop_loop_item' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	</div>
</li>
