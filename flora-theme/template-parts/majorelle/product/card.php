<?php
/**
 * Majorelle product card: the photograph set on paper like an object in a
 * catalogue raisonné (white grounds disappear into the paper, black ones
 * sit on ink), the second photograph on hover, its category in small caps,
 * the name in the display serif and the price. Quick add slides in on
 * hover; on touch screens it is a small round button.
 *
 * Same arguments and data attributes as the shop module's card, so quick
 * add, quick view and the wishlist keep working.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$p = isset( $args['product'] ) ? $args['product'] : null;
if ( ! $p instanceof WC_Product ) {
	return;
}
$pid     = $p->get_id();
$name    = $p->get_name();
$url     = $p->get_permalink();
$lazy    = ! empty( $args['lazy'] );
$heading = in_array( $args['heading'] ?? 'h3', array( 'h2', 'h3', 'h4', 'p' ), true ) ? $args['heading'] : 'h3';
$catalog = function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode();
$sizes   = 'lg' === ( $args['size'] ?? 'md' ) ? '(min-width: 960px) 40vw, 90vw' : '(min-width: 1200px) 22vw, (min-width: 760px) 30vw, 48vw';

$img_id = (int) $p->get_image_id();
$alt_id = 0;
$gal    = $p->get_gallery_image_ids();
if ( yf_opt( 'shop.card_second', true ) && $gal ) {
	$alt_id = (int) reset( $gal );
}
foreach ( array( $img_id, $alt_id ) as $aid ) {
	if ( $aid && '' === (string) get_post_meta( $aid, '_yf_mj_tone', true ) ) {
		yf_mj_image_tone( $aid );
	}
}
$attr = array(
	'class'    => 'mj-card__img',
	'alt'      => $name,
	'loading'  => $lazy ? 'lazy' : 'eager',
	'decoding' => 'async',
	'sizes'    => $sizes,
);
$img  = $img_id ? wp_get_attachment_image( $img_id, 'yf-card', false, $attr ) : wc_placeholder_img( 'yf-card', $attr );
$alt  = $alt_id ? wp_get_attachment_image(
	$alt_id,
	'yf-card',
	false,
	array_merge(
		$attr,
		array(
			'class'   => 'mj-card__img mj-card__img--alt',
			'alt'     => '',
			'loading' => 'lazy',
		)
	)
) : '';

$ribbons = function_exists( 'yf_shop_ribbons' ) ? yf_shop_ribbons( $p ) : array();
$today   = ! $catalog && function_exists( 'yf_shop_same_day' ) && yf_shop_same_day( $p );
$wish    = yf_opt( 'shop.wishlist', true ) && yf_opt( 'shop.card_wishlist', true );
$wish_on = $wish && function_exists( 'yf_wishlist_has' ) && yf_wishlist_has( $pid );
$stock   = $p->is_in_stock();

// The first category that says what the object is (not a promotion list).
$cat  = '';
$skip = array( 'best-sellers', 'same-day-delivery', 'all-products', 'seasonal-gifts', 'uncategorized' );
foreach ( wc_get_product_terms( $pid, 'product_cat', array( 'orderby' => 'parent' ) ) as $t ) {
	if ( ! in_array( $t->slug, $skip, true ) ) {
		$cat = $t->name;
		break;
	}
}

$add = '';
if ( ! empty( $args['show_quick_add'] ) && ! $catalog && $stock && $p->is_purchasable() ) {
	$plus = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><path d="M7 0v14M0 7h14" stroke="currentColor" stroke-width="1.2"/></svg>';
	if ( $p->is_type( 'simple' ) ) {
		/* translators: %s: product name */
		$add = '<a class="mj-card__add yf-card__add" href="' . esc_url( $p->add_to_cart_url() ) . '" rel="nofollow" data-yf-add="' . (int) $pid . '" aria-label="' . esc_attr( sprintf( __( 'Add %s to your basket', 'yalla-flora' ), $name ) ) . '">' . $plus . '<span>' . esc_html__( 'Add to basket', 'yalla-flora' ) . '</span></a>';
	} elseif ( $p->is_type( 'variable' ) ) {
		/* translators: %s: product name */
		$add = '<a class="mj-card__add yf-card__add" href="' . esc_url( $url ) . '" data-yf-quick="' . (int) $pid . '" aria-haspopup="dialog" aria-label="' . esc_attr( sprintf( __( 'Choose a size of %s', 'yalla-flora' ), $name ) ) . '">' . $plus . '<span>' . esc_html__( 'Choose a size', 'yalla-flora' ) . '</span></a>';
	}
}

$classes = array( 'mj-card', 'yf-card' );
if ( ! $stock ) {
	$classes[] = 'is-oos';
}
if ( $alt ) {
	$classes[] = 'has-alt';
}
?>
<article class="<?php echo esc_attr( implode( ' ', $classes ) ); ?>" data-product-id="<?php echo (int) $pid; ?>">
	<div class="mj-card__media">
		<a class="mj-card__photo" href="<?php echo esc_url( $url ); ?>" tabindex="-1" aria-hidden="true">
			<?php
			echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image().
			echo $alt; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image().
			?>
		</a>
		<?php
		// One quiet label (two at most): a sale first, "New" only when nothing else is said.
		ob_start();
		do_action( 'yf_product_card_badges', $p );
		$extra = trim( (string) ob_get_clean() );
		$marks = array();
		if ( '' !== $extra && preg_match_all( '#<span class="yf-ribbon[^"]*".*?</span>#s', $extra, $mm ) ) {
			foreach ( $mm[0] as $span ) {
				$marks[ false !== strpos( $span, 'yf-ribbon--sale' ) || false !== strpos( $span, 'flash' ) ? 0 : 3 ][] = $span;
			}
		}
		foreach ( $ribbons as $r ) {
			$rank             = array(
				'oos'    => 0,
				'sale'   => 1,
				'best'   => 2,
				'season' => 2,
				'gift'   => 4,
				'new'    => 5,
			);
			$marks[ $rank[ $r[0] ] ?? 4 ][] = '<span class="yf-ribbon yf-ribbon--' . esc_attr( $r[0] ) . '">' . esc_html( $r[1] ) . '</span>';
		}
		ksort( $marks );
		$marks = array_slice( array_merge( ...array_values( $marks ? $marks : array( array() ) ) ), 0, 2 );
		if ( count( $marks ) > 1 && false !== strpos( $marks[1], 'yf-ribbon--new' ) ) {
			array_pop( $marks );
		}
		?>
		<?php if ( $marks ) : ?>
			<div class="mj-card__badges yf-card__badges"><?php echo implode( '', $marks ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above or by the modules. ?></div>
		<?php endif; ?>
		<?php if ( $wish ) : ?>
			<button type="button" class="mj-card__wish yf-wish yf-card__wish" data-yf-wish="<?php echo (int) $pid; ?>" aria-pressed="<?php echo $wish_on ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Save %s to your wishlist', 'yalla-flora' ), $name ) ); ?>">
				<?php
				yf_e_icon( 'heart', 20, 'yf-wish__off' );
				yf_e_icon( 'heart-fill', 20, 'yf-wish__on' );
				?>
			</button>
		<?php endif; ?>
		<?php if ( $today ) : ?>
			<span class="mj-card__today"><?php esc_html_e( 'Delivered today', 'yalla-flora' ); ?></span>
		<?php endif; ?>
		<?php echo $add; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
	</div>
	<div class="mj-card__body">
		<?php if ( '' !== $cat ) : ?>
			<p class="mj-card__cat"><?php echo esc_html( $cat ); ?></p>
		<?php endif; ?>
		<<?php echo esc_html( $heading ); ?> class="mj-card__title"><a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $name ); ?></a></<?php echo esc_html( $heading ); ?>>
		<div class="mj-card__foot">
			<?php if ( ! $catalog ) : ?>
				<span class="yf-price mj-price"><?php echo wp_kses_post( function_exists( 'yf_shop_price_html' ) ? yf_shop_price_html( $p ) : $p->get_price_html() ); ?></span>
			<?php endif; ?>
		</div>
		<?php do_action( 'yf_product_card_after_price', $p ); ?>
	</div>
</article>
