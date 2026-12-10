<?php
/**
 * Product gallery: one swipeable track of large photos (scroll snap) with a
 * thumbnail rail. WooCommerce's zoom and lightbox work on the same markup
 * (.woocommerce-product-gallery__image).
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.7.0
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'wc_get_gallery_image_html' ) ) {
	return;
}

global $product;

$yf_main    = (int) $product->get_image_id();
$yf_ids     = array_values( array_unique( array_filter( array_merge( array( $yf_main ), array_map( 'absint', $product->get_gallery_image_ids() ) ) ) ) );
$yf_columns = apply_filters( 'woocommerce_product_thumbnails_columns', 4 ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
$yf_classes = apply_filters( // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	'woocommerce_single_product_image_gallery_classes',
	array(
		'woocommerce-product-gallery',
		'woocommerce-product-gallery--' . ( $yf_main ? 'with-images' : 'without-images' ),
		'woocommerce-product-gallery--columns-' . absint( $yf_columns ),
		'images',
		'yf-gallery',
	)
);
$yf_ribbons = yf_shop_ribbons( $product );
$yf_count   = count( $yf_ids );
?>
<div class="<?php echo esc_attr( implode( ' ', array_map( 'sanitize_html_class', $yf_classes ) ) ); ?>" data-columns="<?php echo esc_attr( $yf_columns ); ?>" data-yf-gallery>
	<?php if ( $yf_count > 1 ) : ?>
		<div class="yf-gallery__thumbs" role="tablist" aria-label="<?php esc_attr_e( 'Photos', 'yalla-flora' ); ?>">
			<?php foreach ( $yf_ids as $yf_i => $yf_id ) : ?>
				<button type="button" class="yf-gallery__thumb<?php echo 0 === $yf_i ? ' is-on' : ''; ?>" role="tab" aria-selected="<?php echo 0 === $yf_i ? 'true' : 'false'; ?>" data-yf-thumb="<?php echo (int) $yf_i; ?>">
					<?php
					echo wp_get_attachment_image( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
						$yf_id,
						'woocommerce_gallery_thumbnail',
						false,
						array(
							/* translators: 1: photo number, 2: product name */
							'alt'     => sprintf( __( 'Photo %1$s of %2$s', 'yalla-flora' ), yf_num( $yf_i + 1 ), $product->get_name() ),
							'loading' => 'lazy',
						)
					);
					?>
				</button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>

	<div class="yf-gallery__stage">
		<div class="woocommerce-product-gallery__wrapper yf-gallery__track" data-yf-track tabindex="0" aria-label="<?php esc_attr_e( 'Product photos', 'yalla-flora' ); ?>">
			<?php
			if ( $yf_ids ) {
				foreach ( $yf_ids as $yf_i => $yf_id ) {
					$yf_html = wc_get_gallery_image_html( $yf_id, true, $yf_i );
					if ( $yf_i > 0 ) {
						$yf_html = (string) preg_replace( '/\bwp-post-image\b/', '', $yf_html );
					}
					echo apply_filters( 'woocommerce_single_product_image_thumbnail_html', $yf_html, $yf_id ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook.
				}
			} else {
				$yf_wrap = $product->is_type( 'variable' ) && ! empty( $product->get_available_variations( 'image' ) ) ? 'woocommerce-product-gallery__image woocommerce-product-gallery__image--placeholder' : 'woocommerce-product-gallery__image--placeholder';
				$yf_html = sprintf( '<div class="%s">', esc_attr( $yf_wrap ) );
				$yf_html .= sprintf( '<img src="%s" alt="%s" class="wp-post-image" />', esc_url( wc_placeholder_img_src( 'woocommerce_single' ) ), esc_attr__( 'Awaiting product image', 'yalla-flora' ) );
				$yf_html .= '</div>';
				echo apply_filters( 'woocommerce_single_product_image_thumbnail_html', $yf_html, $yf_main ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook.
			}
			do_action( 'woocommerce_product_thumbnails' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			?>
		</div>

		<?php if ( $yf_ribbons ) : ?>
			<div class="yf-gallery__badges">
				<?php foreach ( $yf_ribbons as $yf_r ) : ?>
					<span class="yf-ribbon yf-ribbon--<?php echo esc_attr( $yf_r[0] ); ?>"><?php echo esc_html( $yf_r[1] ); ?></span>
				<?php endforeach; ?>
			</div>
		<?php endif; ?>

		<?php if ( yf_opt( 'shop.wishlist', true ) ) : ?>
			<button type="button" class="yf-wish yf-gallery__wish" data-yf-wish="<?php echo (int) $product->get_id(); ?>" aria-pressed="<?php echo function_exists( 'yf_wishlist_has' ) && yf_wishlist_has( $product->get_id() ) ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Save %s to your wishlist', 'yalla-flora' ), $product->get_name() ) ); ?>">
				<?php
				yf_e_icon( 'heart', 22, 'yf-wish__off' );
				yf_e_icon( 'heart-fill', 22, 'yf-wish__on' );
				?>
			</button>
		<?php endif; ?>

		<?php if ( $yf_count > 1 ) : ?>
			<p class="yf-gallery__count" aria-hidden="true"><span data-yf-gallery-n>1</span> / <?php echo esc_html( yf_num( $yf_count ) ); ?></p>
		<?php endif; ?>
	</div>
</div>
