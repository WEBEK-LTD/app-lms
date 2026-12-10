<?php
/**
 * Sticky add-to-basket bar on phones, shown once the main button scrolls away.
 *
 * $args: product.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_p = isset( $args['product'] ) ? $args['product'] : null;
if ( ! $yf_p instanceof WC_Product ) {
	return;
}
?>
<div class="yf-stickybar" data-yf-sticky hidden>
	<div class="yf-stickybar__in">
		<span class="yf-stickybar__img"><?php echo $yf_p->get_image( 'woocommerce_gallery_thumbnail', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup. ?></span>
		<span class="yf-stickybar__text">
			<span class="yf-stickybar__name"><?php echo esc_html( $yf_p->get_name() ); ?></span>
			<span class="yf-price yf-stickybar__price" data-yf-sticky-price><?php echo wp_kses_post( yf_shop_price_html( $yf_p ) ); ?></span>
		</span>
		<button type="button" class="yf-btn yf-btn--primary yf-stickybar__btn" data-yf-sticky-add>
			<?php echo $yf_p->is_type( 'variable' ) ? esc_html__( 'Choose a size', 'yalla-flora' ) : esc_html__( 'Add to basket', 'yalla-flora' ); ?>
		</button>
	</div>
</div>
