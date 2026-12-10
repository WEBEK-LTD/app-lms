<?php
/**
 * Product page: the flash sale block (seal, countdown, units left).
 *
 * @package YallaFlora
 *
 * @var array $args campaign, product.
 */

defined( 'ABSPATH' ) || exit;

$yf_c = $args['campaign'];
if ( empty( $yf_c ) ) {
	return;
}
$yf_name  = yf_marketing_t( $yf_c['name'], __( 'Flash sale', 'yalla-flora' ) );
$yf_badge = yf_marketing_t( $yf_c['badge'], __( 'Flash sale', 'yalla-flora' ) );
$yf_off   = 'price' === $yf_c['discount'] ? __( 'Sale', 'yalla-flora' ) : yf_marketing_discount_text( $yf_c['discount'], $yf_c['amount'] );
$yf_limit = (int) $yf_c['limit'];
$yf_left  = null === $yf_c['remaining'] ? null : (int) $yf_c['remaining'];
?>
<div class="yf-mk-flash" data-yf-flash="<?php echo esc_attr( $yf_c['id'] ); ?>">
	<?php echo yf_marketing_seal( $yf_badge, $yf_off, 'rose' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="yf-mk-flash__body">
		<p class="yf-eyebrow yf-mk-flash__eyebrow"><?php echo esc_html( $yf_name ); ?></p>
		<?php
		if ( ! empty( $yf_c['countdown_product'] ) && $yf_c['end_ts'] ) {
			yf_part(
				'marketing/countdown',
				array(
					'end'   => $yf_c['end_ts'],
					'size'  => 'lg',
					'label' => __( 'This price ends in', 'yalla-flora' ),
				)
			);
		}
		?>
		<?php if ( $yf_limit && null !== $yf_left && ! empty( $yf_c['meter'] ) ) : ?>
			<div class="yf-mk-meter">
				<p class="yf-mk-meter__text">
					<?php
					/* translators: %s: number of units left */
					echo wp_kses( sprintf( _n( 'Only %s left at this price', 'Only %s left at this price', $yf_left, 'yalla-flora' ), '<b>' . esc_html( yf_num( $yf_left ) ) . '</b>' ), array( 'b' => array() ) );
					?>
				</p>
				<span class="yf-mk-meter__bar" role="progressbar" aria-valuemin="0" aria-valuemax="<?php echo esc_attr( $yf_limit ); ?>" aria-valuenow="<?php echo esc_attr( $yf_left ); ?>" aria-label="<?php esc_attr_e( 'Units left at this price', 'yalla-flora' ); ?>"><span style="inline-size:<?php echo esc_attr( (string) round( 100 * $yf_left / max( 1, $yf_limit ), 1 ) ); ?>%"></span></span>
			</div>
		<?php endif; ?>
	</div>
</div>
