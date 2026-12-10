<?php
/**
 * Quick view: the photo, the name, the price, the add-to-cart form (sizes as
 * buttons) and a link to the full page. Rendered by the REST route
 * yalla-flora/v1/quick-view/<id> with the global $product set.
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
$yf_img_id = (int) $yf_p->get_image_id();
$yf_ids    = array_slice( array_values( array_unique( array_filter( array_merge( array( $yf_img_id ), $yf_p->get_gallery_image_ids() ) ) ) ), 0, 5 );
$yf_stems  = yf_shop_stems( $yf_p );
?>
<div class="yf-qv__grid product" data-yf-product="<?php echo (int) $yf_p->get_id(); ?>">
	<div class="yf-qv__media">
		<div class="yf-qv__track yf-gallery__track" data-yf-track tabindex="0" aria-label="<?php esc_attr_e( 'Product photos', 'yalla-flora' ); ?>">
			<?php if ( $yf_ids ) : ?>
				<?php foreach ( $yf_ids as $yf_i => $yf_id ) : ?>
					<div class="yf-qv__slide woocommerce-product-gallery__image">
						<?php
						echo wp_get_attachment_image( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
							$yf_id,
							'yf-card',
							false,
							array(
								'class'   => 0 === $yf_i ? 'wp-post-image' : '',
								'alt'     => 0 === $yf_i ? $yf_p->get_name() : '',
								'loading' => 0 === $yf_i ? 'eager' : 'lazy',
								'sizes'   => '(min-width: 800px) 420px, 90vw',
							)
						);
						?>
					</div>
				<?php endforeach; ?>
			<?php else : ?>
				<div class="yf-qv__slide woocommerce-product-gallery__image"><?php echo wc_placeholder_img( 'yf-card' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup. ?></div>
			<?php endif; ?>
		</div>
		<?php if ( count( $yf_ids ) > 1 ) : ?>
			<p class="yf-gallery__count" aria-hidden="true"><span data-yf-gallery-n>1</span> / <?php echo esc_html( yf_num( count( $yf_ids ) ) ); ?></p>
		<?php endif; ?>
	</div>
	<div class="yf-qv__summary summary">
		<h2 class="yf-h2 yf-qv__title"><?php echo esc_html( $yf_p->get_name() ); ?></h2>
		<?php
		/** This action is documented in inc/modules/shop/single.php */
		do_action( 'yf_product_after_title', $yf_p );
		?>
		<?php if ( ! yf_shop_catalog_mode() ) : ?>
			<p class="price yf-price yf-price--lg" data-yf-price><?php echo wp_kses_post( yf_shop_price_html( $yf_p ) ); ?></p>
		<?php endif; ?>
		<?php
		/** This action is documented in inc/modules/shop/single.php */
		do_action( 'yf_product_after_price', $yf_p );
		?>
		<?php if ( '' !== $yf_stems ) : ?>
			<p class="yf-product__stems"><?php echo yf_shop_icon( 'flower', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup. ?><span><?php echo esc_html( $yf_stems ); ?></span></p>
		<?php endif; ?>
		<div class="yf-qv__form">
			<?php
			if ( yf_shop_catalog_mode() ) {
				$yf_wa = yf_shop_whatsapp_url( $yf_p );
				if ( $yf_wa ) {
					echo '<a class="yf-btn yf-btn--primary yf-btn--block" href="' . esc_url( $yf_wa ) . '" target="_blank" rel="noopener">' . esc_html__( 'Order on WhatsApp', 'yalla-flora' ) . '</a>';
				}
			} else {
				woocommerce_template_single_add_to_cart();
			}
			?>
		</div>
		<a class="yf-btn yf-btn--link yf-qv__more" href="<?php echo esc_url( $yf_p->get_permalink() ); ?>"><?php esc_html_e( 'See the full details', 'yalla-flora' ); ?> <?php yf_e_icon( 'arrow-right', 16, 'yf-flip' ); ?></a>
	</div>
</div>
