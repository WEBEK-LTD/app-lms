<?php
/**
 * Herbier section: steps, as a measured sequence on one rule.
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
	<ol class="hb-steps hb-n-<?php echo (int) min( 6, count( $items ) ); ?>">
		<?php foreach ( $items as $k => $it ) : ?>
			<li class="hb-step" data-hb-reveal style="--i:<?php echo (int) $k; ?>">
				<span class="hb-step__no hb-mono"><?php echo esc_html( str_pad( (string) ( $k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
				<span class="hb-step__rule" aria-hidden="true"></span>
				<?php if ( ! empty( $it['icon'] ) ) : ?>
					<span class="hb-step__i"><?php echo yf_hb_icon( (string) $it['icon'], 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
				<?php endif; ?>
				<h3 class="hb-step__t"><?php echo esc_html( yf_hb_plain( $it['title'] ?? '' ) ); ?></h3>
				<div class="hb-step__b"><?php echo yf_hb_html( $it['body'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned. ?></div>
			</li>
		<?php endforeach; ?>
	</ol>
</div>
