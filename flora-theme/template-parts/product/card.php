<?php
/**
 * Product card: a 4:5 photo (the second photo fades in on hover), ribbons,
 * the wishlist heart, quick add, the "Delivered today" tag, the name in the
 * display serif, a stems line and the price.
 *
 * Called by yf_product_card(); $args holds the product and the card options.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_p = isset( $args['product'] ) ? $args['product'] : null;
if ( ! $yf_p instanceof WC_Product ) {
	return;
}
$yf_id      = $yf_p->get_id();
$yf_name    = $yf_p->get_name();
$yf_url     = $yf_p->get_permalink();
$yf_size    = 'lg' === $args['size'] ? 'lg' : 'md';
$yf_lazy    = ! empty( $args['lazy'] );
$yf_heading = $args['heading'];
$yf_catalog = yf_shop_catalog_mode();

// Photos.
$yf_img_id  = (int) $yf_p->get_image_id();
$yf_alt_id  = 0;
$yf_gallery = $yf_p->get_gallery_image_ids();
if ( yf_opt( 'shop.card_second', true ) && $yf_gallery ) {
	$yf_alt_id = (int) reset( $yf_gallery );
}
$yf_img_attr = array(
	'class'    => 'yf-card__img',
	'alt'      => $yf_name,
	'loading'  => $yf_lazy ? 'lazy' : 'eager',
	'decoding' => 'async',
	'sizes'    => 'lg' === $yf_size ? '(min-width: 960px) 40vw, 90vw' : '(min-width: 1200px) 22vw, (min-width: 720px) 30vw, 48vw',
);
$yf_img      = $yf_img_id ? wp_get_attachment_image( $yf_img_id, 'yf-card', false, $yf_img_attr ) : wc_placeholder_img( 'yf-card', $yf_img_attr );
$yf_alt      = $yf_alt_id ? wp_get_attachment_image(
	$yf_alt_id,
	'yf-card',
	false,
	array_merge(
		$yf_img_attr,
		array(
			'class'   => 'yf-card__img yf-card__img--alt',
			'alt'     => '',
			'loading' => 'lazy',
		)
	)
) : '';

// What the card says.
$yf_ribbons  = yf_shop_ribbons( $yf_p );
$yf_stems    = yf_opt( 'shop.card_stems', true ) ? yf_shop_stems( $yf_p ) : '';
$yf_today    = ! $yf_catalog && yf_shop_same_day( $yf_p );
$yf_wish     = yf_opt( 'shop.wishlist', true ) && yf_opt( 'shop.card_wishlist', true );
$yf_wish_on  = $yf_wish && function_exists( 'yf_wishlist_has' ) && yf_wishlist_has( $yf_id );
$yf_in_stock = $yf_p->is_in_stock();

// Quick add: simple products go to the basket, products with options open the quick view.
$yf_add = '';
if ( ! empty( $args['show_quick_add'] ) && ! $yf_catalog && $yf_in_stock && $yf_p->is_purchasable() ) {
	if ( $yf_p->is_type( 'simple' ) ) {
		/* translators: %s: product name */
		$yf_add = '<a class="yf-card__add" href="' . esc_url( $yf_p->add_to_cart_url() ) . '" rel="nofollow" data-yf-add="' . (int) $yf_id . '" aria-label="' . esc_attr( sprintf( __( 'Add %s to your basket', 'yalla-flora' ), $yf_name ) ) . '">' . yf_icon( 'plus', 18 ) . '<span>' . esc_html__( 'Add to basket', 'yalla-flora' ) . '</span></a>';
	} elseif ( $yf_p->is_type( 'variable' ) ) {
		/* translators: %s: product name */
		$yf_add = '<a class="yf-card__add" href="' . esc_url( $yf_url ) . '" data-yf-quick="' . (int) $yf_id . '" aria-haspopup="dialog" aria-label="' . esc_attr( sprintf( __( 'Choose a size of %s', 'yalla-flora' ), $yf_name ) ) . '">' . yf_icon( 'plus', 18 ) . '<span>' . esc_html__( 'Choose a size', 'yalla-flora' ) . '</span></a>';
	}
}

$yf_classes = array( 'yf-card', 'yf-card--' . $yf_size );
if ( ! $yf_in_stock ) {
	$yf_classes[] = 'is-oos';
}
if ( $yf_alt ) {
	$yf_classes[] = 'has-alt';
}
?>
<article class="<?php echo esc_attr( implode( ' ', $yf_classes ) ); ?>" data-product-id="<?php echo (int) $yf_id; ?>">
	<div class="yf-card__media">
		<a class="yf-card__photo" href="<?php echo esc_url( $yf_url ); ?>" tabindex="-1" aria-hidden="true">
			<?php
			echo $yf_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image().
			echo $yf_alt; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image().
			?>
		</a>
		<?php if ( $yf_ribbons || has_action( 'yf_product_card_badges' ) ) : ?>
			<div class="yf-card__badges">
				<?php foreach ( $yf_ribbons as $yf_r ) : ?>
					<span class="yf-ribbon yf-ribbon--<?php echo esc_attr( $yf_r[0] ); ?>"><?php echo esc_html( $yf_r[1] ); ?></span>
				<?php endforeach; ?>
				<?php
				/**
				 * Extra badges on a product card (flash sale, offers…).
				 *
				 * @param WC_Product $product Product.
				 */
				do_action( 'yf_product_card_badges', $yf_p );
				?>
			</div>
		<?php endif; ?>
		<?php if ( $yf_wish ) : ?>
			<button type="button" class="yf-wish yf-card__wish" data-yf-wish="<?php echo (int) $yf_id; ?>" aria-pressed="<?php echo $yf_wish_on ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Save %s to your wishlist', 'yalla-flora' ), $yf_name ) ); ?>">
				<?php
				yf_e_icon( 'heart', 20, 'yf-wish__off' );
				yf_e_icon( 'heart-fill', 20, 'yf-wish__on' );
				?>
			</button>
		<?php endif; ?>
		<?php if ( $yf_today ) : ?>
			<span class="yf-card__today"><span class="yf-card__hole" aria-hidden="true"></span><?php esc_html_e( 'Delivered today', 'yalla-flora' ); ?></span>
		<?php endif; ?>
		<?php echo $yf_add; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
	</div>
	<div class="yf-card__body">
		<<?php echo esc_html( $yf_heading ); ?> class="yf-card__title"><a href="<?php echo esc_url( $yf_url ); ?>"><?php echo esc_html( $yf_name ); ?></a></<?php echo esc_html( $yf_heading ); ?>>
		<?php if ( '' !== $yf_stems ) : ?>
			<p class="yf-card__stems"><?php echo esc_html( $yf_stems ); ?></p>
		<?php endif; ?>
		<div class="yf-card__foot">
			<?php if ( ! $yf_catalog ) : ?>
				<span class="yf-price"><?php echo wp_kses_post( yf_shop_price_html( $yf_p ) ); ?></span>
			<?php endif; ?>
			<?php
			if ( yf_opt( 'shop.card_rating', false ) && $yf_p->get_rating_count() ) {
				echo wc_get_rating_html( $yf_p->get_average_rating(), $yf_p->get_rating_count() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup, escaped in yf_shop_rating_html().
			}
			?>
		</div>
		<?php
		/**
		 * After the price of a product card (flash sale countdown, offers…).
		 *
		 * @param WC_Product $product Product.
		 */
		do_action( 'yf_product_card_after_price', $yf_p );
		?>
	</div>
</article>
