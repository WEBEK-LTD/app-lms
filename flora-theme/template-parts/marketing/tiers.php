<?php
/**
 * Product page: quantity tiers table.
 *
 * @package YallaFlora
 *
 * @var array $args offer, product.
 */

defined( 'ABSPATH' ) || exit;

$yf_o    = $args['offer'];
$yf_unit = (float) wc_get_price_to_display( $args['product'] );
if ( $yf_unit <= 0 || empty( $yf_o['tiers'] ) ) {
	return;
}
$yf_first = (int) $yf_o['tiers'][0]['qty'];
?>
<div class="yf-mk-tiers">
	<p class="yf-eyebrow"><?php echo esc_html( yf_offer_label( $yf_o ) ); ?></p>
	<table class="yf-mk-tiers__tbl">
		<thead>
			<tr>
				<th scope="col"><?php esc_html_e( 'Quantity', 'yalla-flora' ); ?></th>
				<th scope="col"><?php esc_html_e( 'Each', 'yalla-flora' ); ?></th>
				<th scope="col"><?php esc_html_e( 'You save', 'yalla-flora' ); ?></th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td><?php echo esc_html( $yf_first > 2 ? '1–' . ( $yf_first - 1 ) : '1' ); ?></td>
				<td class="yf-price"><?php echo wp_kses_post( yf_marketing_cart_money( $yf_unit ) ); ?></td>
				<td class="yf-mk-tiers__none">—</td>
			</tr>
			<?php foreach ( $yf_o['tiers'] as $yf_t ) : ?>
				<tr>
					<td><?php echo esc_html( yf_num( $yf_t['qty'] ) . '+' ); ?></td>
					<td class="yf-price"><?php echo wp_kses_post( yf_marketing_cart_money( $yf_unit * ( 100 - $yf_t['pct'] ) / 100 ) ); ?></td>
					<td><span class="yf-mk-tiers__off"><?php echo esc_html( yf_marketing_discount_text( 'percent', $yf_t['pct'] ) ); ?></span></td>
				</tr>
			<?php endforeach; ?>
		</tbody>
	</table>
	<p class="yf-mk-tiers__note"><?php esc_html_e( 'Applied in your basket.', 'yalla-flora' ); ?></p>
</div>
