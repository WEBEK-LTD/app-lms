<?php
/**
 * Herbier section: products as specimen plates. "carousel" becomes the
 * pinned horizontal rail (the page stops while the plates pass), "grid"
 * a grid, "editorial" one large plate and its neighbours.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s      = $args['s'];
$layout = isset( $s['layout'] ) ? (string) $s['layout'] : 'grid';
$ids    = yf_hb_products( $s['source'] ?? 'best', (int) ( $s['limit'] ?? 8 ) );
if ( ! $ids ) {
	return;
}
$more = '';
if ( is_array( $s['source'] ?? null ) && ! empty( $s['source']['cat'] ) ) {
	$more = yf_hb_link( 'cat:' . $s['source']['cat'] );
} elseif ( is_array( $s['source'] ?? null ) && ! empty( $s['source']['tag'] ) ) {
	$more = yf_hb_link( 'tag:' . $s['source']['tag'] );
} elseif ( yf_wc() ) {
	$more = (string) wc_get_page_permalink( 'shop' );
}
$extra = '' !== $more ? '<a class="hb-link hb-sec-head__more" href="' . esc_url( $more ) . '">' . esc_html__( 'Open the whole family', 'yalla-flora' ) . ' <span aria-hidden="true">' . yf_hb_arrow() . '</span></a>' : '';
if ( 'carousel' === $layout || 'rail' === $layout ) :
	?>
	<div class="hb-pin" data-hb-pin>
		<div class="hb-pin__sticky">
			<div class="hb-wrap"><?php echo yf_hb_sec_head( $s, array( 'extra' => $extra ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<div class="hb-pin__track" data-hb-pin-track>
				<?php echo yf_hb_plates( $ids, array( 'layout' => 'track' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
			<div class="hb-wrap hb-pin__meter" aria-hidden="true"><span class="hb-mono">01</span><i><b data-hb-pin-meter></b></i><span class="hb-mono"><?php echo esc_html( str_pad( (string) count( $ids ), 2, '0', STR_PAD_LEFT ) ); ?></span></div>
		</div>
	</div>
	<?php
else :
	?>
	<div class="hb-wrap">
		<?php echo yf_hb_sec_head( $s, array( 'extra' => $extra ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php echo yf_hb_plates( $ids, array( 'layout' => 'editorial' === $layout ? 'editorial' : 'grid' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
	<?php
endif;
