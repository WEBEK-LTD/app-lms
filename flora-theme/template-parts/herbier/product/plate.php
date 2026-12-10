<?php
/**
 * Herbier: a specimen plate (the product card).
 *
 * Catalogue number and family on the top rule, the photograph in a
 * hairline frame with measuring ticks, then the name, the botanical name,
 * the stem count, the colours taken from the photograph and the price.
 *
 * @package YallaFlora
 *
 * @var array $args product (WC_Product), rec (yf_hb_record()), args (size, eager, index).
 */

defined( 'ABSPATH' ) || exit;

$hb_p = $args['product'];
$hb_r = $args['rec'];
$hb_a = $args['args'];
$hb_img = $hb_r['img'] ? wp_get_attachment_image(
	$hb_r['img'],
	'lg' === $hb_a['size'] ? 'large' : 'woocommerce_thumbnail',
	false,
	array(
		'class'    => 'hb-plate__img',
		'loading'  => $hb_a['eager'] ? 'eager' : 'lazy',
		'decoding' => 'async',
		'sizes'    => 'lg' === $hb_a['size'] ? '(min-width: 900px) 50vw, 100vw' : '(min-width: 1200px) 25vw, (min-width: 700px) 33vw, 50vw',
		'alt'      => $hb_r['name'],
	)
) : '';
$hb_sale = '';
if ( $hb_r['sale'] && $hb_p->is_type( 'simple' ) && (float) $hb_p->get_regular_price() > 0 ) {
	$hb_sale = '−' . round( ( 1 - (float) $hb_p->get_sale_price() / (float) $hb_p->get_regular_price() ) * 100 ) . '%';
}
?>
<article class="hb-plate hb-plate--<?php echo esc_attr( $hb_a['size'] ); ?><?php echo $hb_r['stock'] ? '' : ' is-out'; ?>" data-hb-reveal style="--i:<?php echo (int) ( $hb_a['index'] % 8 ); ?>" data-hb-plate="<?php echo (int) $hb_r['id']; ?>">
	<a class="hb-plate__link" href="<?php echo esc_url( $hb_r['url'] ); ?>" data-hb-morph="<?php echo (int) $hb_r['id']; ?>">
		<span class="hb-plate__top">
			<span class="hb-mono hb-plate__no"><abbr title="<?php esc_attr_e( 'Number', 'yalla-flora' ); ?>"><?php esc_html_e( 'No.', 'yalla-flora' ); ?></abbr> <?php echo esc_html( $hb_r['no'] ); ?></span>
			<?php if ( '' !== $hb_r['cat'] ) : ?>
				<span class="hb-plate__cat"><?php echo esc_html( $hb_r['cat'] ); ?></span>
			<?php endif; ?>
		</span>
		<span class="hb-plate__fig">
			<?php echo $hb_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core image markup. ?>
			<span class="hb-plate__ticks" aria-hidden="true"></span>
			<?php if ( '' !== $hb_sale ) : ?>
				<span class="hb-plate__flag hb-mono"><?php echo esc_html( $hb_sale ); ?></span>
			<?php elseif ( ! $hb_r['stock'] ) : ?>
				<span class="hb-plate__flag hb-mono"><?php esc_html_e( 'Out of season', 'yalla-flora' ); ?></span>
			<?php endif; ?>
			<?php if ( $hb_r['colours'] ) : ?>
				<?php echo yf_hb_swatches( $hb_r['colours'], 'bar' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<?php endif; ?>
		</span>
		<span class="hb-plate__body">
			<span class="hb-plate__name"><?php echo esc_html( $hb_r['name'] ); ?></span>
			<?php if ( '' !== $hb_r['bot'] ) : ?>
				<span class="hb-plate__bot"><?php echo esc_html( $hb_r['bot'] ); ?></span>
			<?php endif; ?>
			<span class="hb-plate__data">
				<span class="hb-plate__stems hb-mono"><?php echo $hb_r['stems'] ? esc_html( sprintf( /* translators: %d: number of stems */ _n( '%d stem', '%d stems', $hb_r['stems'], 'yalla-flora' ), $hb_r['stems'] ) ) : '—'; ?></span>
				<span class="hb-plate__price hb-mono"><?php echo wp_kses_post( $hb_p->get_price_html() ); ?></span>
			</span>
		</span>
	</a>
</article>
