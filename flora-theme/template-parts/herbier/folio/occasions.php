<?php
/**
 * Herbier section: occasions as an index of words set large; the
 * photograph of each one is revealed beside it when it is pointed at.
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
<div class="hb-wrap hb-occ">
	<?php echo yf_hb_sec_head( $s, array( 'class' => 'hb-occ__head' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ol class="hb-occ__list" data-hb-hover-figs>
		<?php
		foreach ( $items as $k => $it ) :
			$url = yf_hb_link( $it['link'] ?? '' );
			$img = yf_hb_image_id( $it['image'] ?? '' );
			?>
			<li class="hb-occ__item" data-hb-reveal style="--i:<?php echo (int) $k; ?>">
				<a href="<?php echo esc_url( '' !== $url ? $url : '#' ); ?>">
					<span class="hb-mono hb-occ__no"><?php echo esc_html( str_pad( (string) ( $k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
					<span class="hb-occ__t"><?php echo esc_html( yf_hb_plain( $it['title'] ?? '' ) ); ?></span>
					<?php if ( $img ) : ?>
						<span class="hb-occ__fig" aria-hidden="true"><?php echo wp_get_attachment_image( $img, 'medium_large', false, array( 'loading' => 'lazy', 'alt' => '' ) ); ?></span>
					<?php endif; ?>
				</a>
			</li>
		<?php endforeach; ?>
	</ol>
</div>
