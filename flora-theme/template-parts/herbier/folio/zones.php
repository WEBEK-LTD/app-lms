<?php
/**
 * Herbier section: delivery areas, prices and times, read from
 * Flora Admin › Delivery (nothing here is typed by hand).
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$table = yf_hb_zone_table();
$clock = yf_hb_clock();
$slots = function_exists( 'yf_delivery_rules' ) ? yf_delivery_rules() : array();
$times = array();
if ( ! empty( $slots['weekly'] ) ) {
	$day = isset( $slots['weekly']['*'] ) ? $slots['weekly']['*'] : reset( $slots['weekly'] );
	foreach ( (array) $day as $sl ) {
		$times[] = $sl['start'] . '–' . $sl['end'];
	}
}
?>
<div class="hb-wrap hb-zones">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<dl class="hb-zones__facts">
		<?php if ( ! empty( $slots['cutoff'] ) && ! empty( $slots['same_day'] ) ) : ?>
			<div><dt><?php esc_html_e( 'Same-day cut-off', 'yalla-flora' ); ?></dt><dd class="hb-mono"><?php echo esc_html( $slots['cutoff'] ); ?></dd></div>
		<?php endif; ?>
		<?php if ( $times ) : ?>
			<div><dt><?php esc_html_e( 'Delivery times', 'yalla-flora' ); ?></dt><dd class="hb-mono"><?php echo esc_html( implode( ' · ', $times ) ); ?></dd></div>
		<?php endif; ?>
		<?php if ( '' !== $clock['next'] || $clock['deadline'] ) : ?>
			<div><dt><?php esc_html_e( 'Right now', 'yalla-flora' ); ?></dt><dd><?php echo yf_hb_clock_html( 'zones' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></dd></div>
		<?php endif; ?>
	</dl>
	<?php if ( $table ) : ?>
		<div class="hb-table-wrap" role="region" tabindex="0" aria-label="<?php esc_attr_e( 'Delivery areas', 'yalla-flora' ); ?>">
			<table class="hb-table hb-zones__table">
				<thead><tr>
					<th scope="col"><?php esc_html_e( 'Area', 'yalla-flora' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Delivery', 'yalla-flora' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Free over', 'yalla-flora' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Same day', 'yalla-flora' ); ?></th>
				</tr></thead>
				<?php foreach ( $table as $city ) : ?>
					<tbody>
						<tr class="hb-zones__city"><th scope="rowgroup" colspan="4"><?php echo esc_html( $city['city'] ); ?> <span class="hb-mono hb-dim"><?php echo esc_html( (string) count( $city['areas'] ) ); ?></span></th></tr>
						<?php foreach ( $city['areas'] as $a ) : ?>
							<tr>
								<th scope="row"><?php echo esc_html( $a['name'] ); ?></th>
								<td class="hb-mono"><?php echo null === $a['price'] ? '—' : ( $a['price'] > 0 ? esc_html( yf_hb_money_text( $a['price'] ) ) : esc_html__( 'Free', 'yalla-flora' ) ); ?></td>
								<td class="hb-mono"><?php echo $a['free_over'] > 0 ? esc_html( yf_hb_money_text( $a['free_over'] ) ) : '—'; ?></td>
								<td><?php echo $a['same_day'] ? '<span class="hb-yes">' . esc_html__( 'Yes', 'yalla-flora' ) . '</span>' : '<span class="hb-dim">' . esc_html__( 'Next day', 'yalla-flora' ) . '</span>'; ?></td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				<?php endforeach; ?>
			</table>
		</div>
	<?php endif; ?>
</div>
