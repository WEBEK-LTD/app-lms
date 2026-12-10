<?php
/**
 * Majorelle product gallery: on wide screens the photographs stand one
 * under the other beside the sticky summary, with their thumbnails in a
 * column; the photo zooms where the pointer is and opens full screen. On
 * phones they slide sideways with a counter.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.7.0
 */

defined( 'ABSPATH' ) || exit;

global $product;
if ( ! $product instanceof WC_Product ) {
	return;
}
$ids = array_values( array_filter( array_merge( array( (int) $product->get_image_id() ), array_map( 'intval', $product->get_gallery_image_ids() ) ) ) );
$n   = count( $ids );
$nm  = $product->get_name();
?>
<div class="mj-gal<?php echo $n > 1 ? ' has-thumbs' : ''; ?>" data-mj-gallery>
	<?php if ( $n > 1 ) : ?>
		<div class="mj-gal__thumbs" role="group" aria-label="<?php esc_attr_e( 'Photographs', 'yalla-flora' ); ?>">
			<?php foreach ( $ids as $i => $id ) : ?>
				<button type="button" class="mj-gal__thumb mj-obj" data-mj-thumb aria-current="<?php echo 0 === $i ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: 1: number, 2: count */ __( 'Photograph %1$d of %2$d', 'yalla-flora' ), $i + 1, $n ) ); ?>"><?php echo wp_get_attachment_image( $id, 'thumbnail', false, array( 'alt' => '' ) ); ?></button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
	<div class="mj-gal__stage" tabindex="0" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Photographs of %s', 'yalla-flora' ), $nm ) ); ?>">
		<?php if ( ! $ids ) : ?>
			<figure class="mj-gal__shot mj-obj is-on" data-mj-shot><?php echo wc_placeholder_img( 'large' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></figure>
		<?php endif; ?>
		<?php foreach ( $ids as $i => $id ) : ?>
			<?php
			yf_mj_image_tone( $id );
			$full = wp_get_attachment_image_url( $id, 'full' );
			?>
			<figure class="mj-gal__shot mj-obj<?php echo 0 === $i ? ' is-on' : ''; ?>" data-mj-shot>
				<a href="<?php echo esc_url( $full ); ?>" data-mj-full aria-label="<?php esc_attr_e( 'See the photograph full screen', 'yalla-flora' ); ?>">
					<?php
					echo wp_get_attachment_image( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						$id,
						'large',
						false,
						array(
							'alt'           => 0 === $i ? $nm : '',
							'loading'       => 0 === $i ? 'eager' : 'lazy',
							'fetchpriority' => 0 === $i ? 'high' : 'auto',
							'sizes'         => '(min-width: 900px) 52vw, 100vw',
						)
					);
					?>
				</a>
			</figure>
		<?php endforeach; ?>
	</div>
	<?php if ( $n > 1 ) : ?>
		<p class="mj-gal__count" dir="ltr"><span data-mj-gcount>1</span> / <?php echo (int) $n; ?></p>
	<?php endif; ?>
</div>
