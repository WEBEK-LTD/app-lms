<?php
/**
 * Herbier: the index view of a listing, a dense table for fast browsing.
 *
 * @package YallaFlora
 *
 * @var array $args products (WC_Product[]).
 */

defined( 'ABSPATH' ) || exit;

$hb_products = isset( $args['products'] ) ? (array) $args['products'] : array();
if ( ! $hb_products ) {
	return;
}
?>
<div class="hb-index" role="region" aria-label="<?php esc_attr_e( 'Index of the specimens', 'yalla-flora' ); ?>" tabindex="0">
	<table class="hb-index__table">
		<thead>
			<tr>
				<th scope="col" class="hb-index__no"><?php esc_html_e( 'No.', 'yalla-flora' ); ?></th>
				<th scope="col" class="hb-index__img"><span class="screen-reader-text"><?php esc_html_e( 'Photograph', 'yalla-flora' ); ?></span></th>
				<th scope="col"><?php esc_html_e( 'Specimen', 'yalla-flora' ); ?></th>
				<th scope="col" class="hb-index__stems"><?php esc_html_e( 'Stems', 'yalla-flora' ); ?></th>
				<th scope="col" class="hb-index__col"><?php esc_html_e( 'Colours', 'yalla-flora' ); ?></th>
				<th scope="col" class="hb-index__cat"><?php esc_html_e( 'Family', 'yalla-flora' ); ?></th>
				<th scope="col" class="hb-index__price"><?php esc_html_e( 'Price', 'yalla-flora' ); ?></th>
			</tr>
		</thead>
		<tbody>
			<?php
			foreach ( $hb_products as $hb_p ) :
				if ( ! $hb_p instanceof WC_Product ) {
					continue;
				}
				$hb_r = yf_hb_record( $hb_p );
				?>
				<tr class="hb-index__row<?php echo $hb_r['stock'] ? '' : ' is-out'; ?>">
					<td class="hb-index__no hb-mono"><?php echo esc_html( $hb_r['no'] ); ?></td>
					<td class="hb-index__img"><?php echo $hb_r['img'] ? wp_get_attachment_image( $hb_r['img'], 'thumbnail', false, array( 'loading' => 'lazy', 'alt' => '' ) ) : ''; ?></td>
					<th scope="row" class="hb-index__name">
						<a href="<?php echo esc_url( $hb_r['url'] ); ?>" data-hb-morph="<?php echo (int) $hb_r['id']; ?>"><?php echo esc_html( $hb_r['name'] ); ?></a>
						<?php if ( '' !== $hb_r['bot'] ) : ?>
							<span class="hb-index__bot"><?php echo esc_html( $hb_r['bot'] ); ?></span>
						<?php endif; ?>
					</th>
					<td class="hb-index__stems hb-mono"><?php echo $hb_r['stems'] ? esc_html( (string) $hb_r['stems'] ) : '—'; ?></td>
					<td class="hb-index__col"><?php echo yf_hb_swatches( $hb_r['colours'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></td>
					<td class="hb-index__cat"><?php echo esc_html( $hb_r['cat'] ); ?></td>
					<td class="hb-index__price hb-mono"><?php echo wp_kses_post( $hb_p->get_price_html() ); ?></td>
				</tr>
			<?php endforeach; ?>
		</tbody>
	</table>
</div>
