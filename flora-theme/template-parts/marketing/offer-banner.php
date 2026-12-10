<?php
/**
 * An offer banner: a paper or blush band with a wax seal, a line of text,
 * an optional countdown and a button. Used in the cart and by page builders
 * (yf_marketing_offer_banner()).
 *
 * @package YallaFlora
 *
 * @var array $args offer, eyebrow, heading, text, seal, end, button, url, style, context.
 */

defined( 'ABSPATH' ) || exit;

$yf_end  = (int) $args['end'];
$yf_soon = $yf_end > time() && $yf_end - time() < 14 * DAY_IN_SECONDS;
?>
<aside class="yf-mk-banner yf-mk-banner--<?php echo esc_attr( $args['style'] ); ?> yf-mk-banner--<?php echo esc_attr( $args['context'] ); ?>" aria-label="<?php echo esc_attr( $args['eyebrow'] ); ?>">
	<?php if ( '' !== (string) $args['seal'] ) : ?>
		<?php echo yf_marketing_seal( $args['eyebrow'], $args['seal'], 'wine' === $args['style'] ? 'pollen' : 'rose' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<?php endif; ?>
	<div class="yf-mk-banner__body">
		<p class="yf-eyebrow"><?php echo esc_html( $args['eyebrow'] ); ?></p>
		<p class="yf-mk-banner__h"><?php echo yf_accent( $args['heading'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent escapes. ?></p>
		<?php if ( '' !== trim( (string) $args['text'] ) && $args['text'] !== $args['heading'] ) : ?>
			<p class="yf-mk-banner__t"><?php echo esc_html( $args['text'] ); ?></p>
		<?php endif; ?>
	</div>
	<?php if ( $yf_soon || '' !== $args['button'] ) : ?>
		<div class="yf-mk-banner__end">
			<?php
			if ( $yf_soon ) {
				yf_part(
					'marketing/countdown',
					array(
						'end'   => $yf_end,
						'size'  => 'sm',
						'label' => __( 'Ends in', 'yalla-flora' ),
					)
				);
			}
			?>
			<?php if ( '' !== $args['button'] ) : ?>
				<a class="yf-btn <?php echo 'wine' === $args['style'] || 'moss' === $args['style'] ? 'yf-btn--ghost' : 'yf-btn--dark'; ?> yf-btn--sm" href="<?php echo esc_url( $args['url'] ); ?>"><?php echo esc_html( $args['button'] ); ?></a>
			<?php endif; ?>
		</div>
	<?php endif; ?>
</aside>
