<?php
/**
 * Majorelle product card (LIGHT-STAGE §6.9): a tile tinted with the colour
 * read from the product's photo, its catalogue number, the cut-out standing
 * in it (or the photo in a rounded window), a bud-heart to save it, the
 * name, a mono line (stems and price per stem, or its kinds), the price
 * and a round add button. On hover a glass panel offers a quick add with
 * the add-ons of Marketing › Gifts.
 *
 * Same arguments and data attributes as the shop module's card, so quick
 * add, quick view and the wishlist keep working. The REST catalogue builds
 * the same markup from yf_mj_card_json() (assets/majorelle/js/mj-stage.js).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$p = isset( $args['product'] ) ? $args['product'] : null;
if ( ! $p instanceof WC_Product ) {
	return;
}
$d = yf_mj_pdata( $p );
if ( ! $d ) {
	return;
}
$lazy    = ! empty( $args['lazy'] );
$heading = $args['heading'] ?? 'h3';
$heading = in_array( $heading, array( 'h2', 'h3', 'h4', 'p' ), true ) ? $heading : 'h3';
$catalog = function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode();
$wish    = yf_opt( 'shop.wishlist', true ) && yf_opt( 'shop.card_wishlist', true );
$wish_on = $wish && function_exists( 'yf_wishlist_has' ) && yf_wishlist_has( $d['id'] );
$stock   = $p->is_in_stock();
$badge   = yf_mj_card_badge( $d, $p );
$meta    = yf_mj_card_meta( $d );
$extras  = $catalog || ! $d['simple'] ? array() : yf_mj_card_extras();
$classes = array( 'mj-card', 'yf-card' );
if ( ! $stock ) {
	$classes[] = 'is-oos';
}
?>
<article class="<?php echo esc_attr( implode( ' ', $classes ) ); ?>" data-product-id="<?php echo (int) $d['id']; ?>" style="<?php echo esc_attr( yf_mj_tint( $d['rgb'] ) ); ?>">
	<p class="mj-card__no mj-mono">No. <span class="mj-num"><?php echo esc_html( $d['no'] ); ?></span></p>
	<?php if ( $badge ) : ?>
		<p class="mj-card__badge mj-mono<?php echo 'sale' === $badge[0] ? ' is-sale' : ''; ?>"><?php echo esc_html( $badge[1] ); ?></p>
	<?php endif; ?>
	<?php if ( $wish ) : ?>
		<button type="button" class="mj-card__wish yf-wish yf-card__wish" data-yf-wish="<?php echo (int) $d['id']; ?>" aria-pressed="<?php echo $wish_on ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Save %s to your wishlist', 'yalla-flora' ), $d['name'] ) ); ?>">
			<?php echo yf_mj_bud(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		</button>
	<?php endif; ?>
	<a class="mj-card__obj" href="<?php echo esc_url( $d['link'] ); ?>" tabindex="-1" aria-hidden="true"><?php echo yf_mj_obj( $d, 'mj-card__img', array( 'alt' => '', 'sizes' => '(min-width: 1200px) 300px, (min-width: 760px) 30vw, 46vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></a>
	<<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- whitelisted. ?> class="mj-card__title"><a href="<?php echo esc_url( $d['link'] ); ?>"><?php echo esc_html( $d['name'] ); ?></a></<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<?php if ( '' !== $meta ) : ?>
		<p class="mj-card__meta mj-mono"><?php echo esc_html( $meta ); ?></p>
	<?php endif; ?>
	<div class="mj-card__foot">
		<p class="mj-card__price mj-num"><?php echo '' !== $d['was'] ? '<s>' . esc_html( $d['was'] ) . '</s> ' : ''; ?><span><?php echo esc_html( $d['price'] ); ?></span></p>
		<?php echo $catalog || ! $stock ? '' : yf_mj_add( $d, 'mj-round mj-card__add yf-card__add' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
	<?php if ( $extras ) : ?>
		<div class="mj-quick mj-glass" data-mj-quick>
			<p class="mj-mono mj-quick__k"><?php esc_html_e( 'Quick add · with a little extra', 'yalla-flora' ); ?></p>
			<div class="mj-quick__chips">
				<?php foreach ( $extras as $x ) : ?>
					<button type="button" class="mj-quick__chip" aria-pressed="false" data-mj-extra="<?php echo (int) $x['id']; ?>" data-price="<?php echo esc_attr( (string) $x['now'] ); ?>"><?php echo esc_html( $x['short'] ); ?> <span class="mj-num">+<?php echo esc_html( $x['price'] ); ?></span></button>
				<?php endforeach; ?>
			</div>
			<button type="button" class="mj-btn mj-btn--rose mj-btn--block mj-quick__go" data-mj-quick-add="<?php echo (int) $d['id']; ?>" data-base="<?php echo esc_attr( (string) $d['now'] ); ?>"><span><?php esc_html_e( 'Add to basket', 'yalla-flora' ); ?></span><span class="mj-num" data-mj-quick-total><?php echo esc_html( $d['price'] ); ?></span></button>
		</div>
	<?php endif; ?>
</article>
