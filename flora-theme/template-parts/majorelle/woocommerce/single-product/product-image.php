<?php
/**
 * Majorelle product page, left side (LIGHT-STAGE §7 "Product page"): the
 * product standing in its own scene — cut-out on a lit floor inside the
 * orbits, its facts in glass tags (stems, price per stem, arrival, colours
 * read from the photo) — then its other photographs, which open full
 * screen. A variation with its own photo takes the scene's place.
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
$d   = yf_mj_pdata( $product );
$ids = array_values( array_filter( array_merge( array( (int) $product->get_image_id() ), array_map( 'intval', $product->get_gallery_image_ids() ) ) ) );
$nm  = $product->get_name();
?>
<div class="mj-pscene" data-mj-pscene>
	<?php if ( $d ) : ?>
		<?php // Phones: the name and price above the scene, so they are on the first screen (the title proper follows the scene). ?>
		<p class="mj-pscene__head" aria-hidden="true"><b><?php echo esc_html( $nm ); ?></b><span class="mj-num"><?php echo '' !== $d['was'] ? '<s>' . esc_html( $d['was'] ) . '</s> ' : ''; ?><?php echo esc_html( $d['price'] ); ?></span></p>
	<?php endif; ?>
	<?php
	if ( $d && ( $d['cut'] || $d['att'] ) ) {
		yf_part(
			'majorelle/product/scene',
			array(
				'd'     => $d,
				'eager' => true,
				'class' => 'mj-scene--product',
			)
		);
	} else {
		echo '<figure class="mj-pscene__none">' . wc_placeholder_img( 'large' ) . '</figure>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup.
	}
	?>
	<?php if ( $ids ) : ?>
		<ul class="mj-pscene__photos" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Photographs of %s', 'yalla-flora' ), $nm ) ); ?>">
			<?php foreach ( $ids as $i => $id ) : ?>
				<li>
					<a class="mj-pscene__ph" href="<?php echo esc_url( (string) wp_get_attachment_image_url( $id, 'full' ) ); ?>" data-mj-full aria-label="<?php echo esc_attr( sprintf( /* translators: 1: number, 2: count */ __( 'Photograph %1$d of %2$d, full screen', 'yalla-flora' ), $i + 1, count( $ids ) ) ); ?>">
						<?php echo wp_get_attachment_image( $id, 'woocommerce_thumbnail', false, array( 'alt' => '', 'loading' => 'lazy' ) ); ?>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
</div>
