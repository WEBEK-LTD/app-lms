<?php
/**
 * Majorelle product page: the gallery and the sticky summary (WooCommerce's
 * summary hooks, so delivery, gift add-ons, offers and the flash sale keep
 * their places), then the story of the piece, and what goes with it.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 3.6.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

echo '<div class="mj-wrap mj-product__notices">';
do_action( 'woocommerce_before_single_product' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
echo '</div>';

if ( post_password_required() ) {
	echo '<div class="mj-wrap mj-wrap--narrow">' . get_the_password_form() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core form.
	return;
}
?>
<div id="product-<?php the_ID(); ?>" <?php wc_product_class( 'mj-product yf-product', $product ); ?> data-yf-product="<?php echo (int) $product->get_id(); ?>">
	<div class="mj-wrap">
		<div class="mj-product__crumbs"><?php yf_shop_breadcrumbs(); ?></div>
		<div class="mj-product__grid">
			<div class="mj-product__gallery">
				<?php do_action( 'woocommerce_before_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			</div>
			<div class="summary entry-summary mj-product__summary yf-product__summary">
				<div class="mj-product__stick">
					<?php do_action( 'woocommerce_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
				</div>
			</div>
		</div>
	</div>
	<?php yf_part( 'majorelle/product/story', array( 'product' => $product ) ); ?>
	<div class="mj-product__after">
		<?php do_action( 'woocommerce_after_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	</div>
</div>
<div class="yf-modal mj-lightbox" id="mj-lightbox" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Photograph', 'yalla-flora' ); ?>" data-mj-lightbox data-yf-layer hidden>
	<div class="yf-modal__panel mj-lightbox__panel">
		<button type="button" class="mj-tool mj-close yf-modal__close" data-yf-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-close-line', 22 ); ?></button>
		<img class="mj-lightbox__img" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="">
	</div>
</div>
<?php
do_action( 'woocommerce_after_single_product' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
