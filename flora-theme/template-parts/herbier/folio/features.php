<?php
/**
 * Herbier section: short facts, as the cells of a specification sheet.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$items = isset( $s['items'] ) && is_array( $s['items'] ) ? $s['items'] : array();
if ( ! $items ) {
	return;
}
?>
<div class="hb-wrap">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<dl class="hb-spec hb-n-<?php echo (int) min( 4, count( $items ) ); ?>">
		<?php foreach ( $items as $k => $it ) : ?>
			<div class="hb-spec__cell" data-hb-reveal style="--i:<?php echo (int) $k; ?>">
				<dt>
					<span class="hb-mono hb-spec__no"><?php echo esc_html( chr( 65 + ( $k % 26 ) ) ); ?></span>
					<?php if ( ! empty( $it['icon'] ) ) : ?>
						<?php echo yf_hb_icon( (string) $it['icon'], 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php endif; ?>
					<span class="hb-spec__t"><?php echo esc_html( yf_hb_plain( $it['title'] ?? '' ) ); ?></span>
				</dt>
				<dd><?php echo yf_hb_html( $it['body'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned. ?></dd>
			</div>
		<?php endforeach; ?>
	</dl>
</div>
