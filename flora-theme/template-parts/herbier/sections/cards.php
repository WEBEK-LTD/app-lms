<?php
/**
 * Herbier section: cards, set as catalogue entries.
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
$cols = max( 2, min( 4, (int) ( $s['columns'] ?? 3 ) ) );
?>
<div class="hb-wrap">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ol class="hb-cards hb-cols-<?php echo (int) $cols; ?>">
		<?php
		foreach ( $items as $k => $it ) :
			$url = yf_hb_link( $it['link'] ?? '' );
			$img = yf_hb_image_id( $it['image'] ?? '' );
			$tag = '' !== $url ? 'a' : 'div';
			?>
			<li class="hb-card" data-hb-reveal style="--i:<?php echo (int) $k; ?>">
				<<?php echo esc_html( $tag ); ?> class="hb-card__in"<?php echo '' !== $url ? ' href="' . esc_url( $url ) . '"' : ''; ?>>
					<span class="hb-card__no hb-mono"><?php echo esc_html( str_pad( (string) ( $k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
					<?php if ( $img ) : ?>
						<span class="hb-card__fig hb-petal"><?php echo wp_get_attachment_image( $img, 'medium_large', false, array( 'loading' => 'lazy', 'alt' => '' ) ); ?></span>
					<?php endif; ?>
					<span class="hb-card__t"><?php echo yf_hb_title( $it['title'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
					<span class="hb-card__b"><?php echo wp_kses( yf_hb_html( $it['body'] ?? '' ), array( 'p' => array(), 'strong' => array(), 'em' => array(), 'br' => array() ) ); ?></span>
					<?php if ( '' !== $url ) : ?>
						<span class="hb-card__go" aria-hidden="true">→</span>
					<?php endif; ?>
				</<?php echo esc_html( $tag ); ?>>
			</li>
		<?php endforeach; ?>
	</ol>
</div>
