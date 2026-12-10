<?php
/**
 * The product: gallery and summary side by side, then pairs, reviews and
 * recently viewed (woocommerce_after_single_product_summary).
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 3.6.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

echo '<div class="yf-wrap yf-product__notices">';
do_action( 'woocommerce_before_single_product' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
echo '</div>';

if ( post_password_required() ) {
	echo '<div class="yf-wrap yf-wrap--narrow">' . get_the_password_form() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core form.
	return;
}
?>
<div id="product-<?php the_ID(); ?>" <?php wc_product_class( 'yf-product', $product ); ?> data-yf-product="<?php echo (int) $product->get_id(); ?>">
	<div class="yf-wrap">
		<?php yf_shop_breadcrumbs(); ?>
		<div class="yf-product__grid">
			<div class="yf-product__gallery">
				<?php do_action( 'woocommerce_before_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			</div>
			<div class="summary entry-summary yf-product__summary">
				<?php do_action( 'woocommerce_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			</div>
		</div>
	</div>
	<?php do_action( 'woocommerce_after_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
</div>
<?php
do_action( 'woocommerce_after_single_product' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
