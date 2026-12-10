<?php
/**
 * Section "products": a grid, a rail, or an editorial spread (one piece
 * large with its story, the others beside it).
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

if ( ! yf_wc() ) {
	return;
}
$s      = $args['s'];
$uid    = $args['uid'];
$layout = in_array( $s['layout'] ?? 'grid', array( 'grid', 'carousel', 'editorial', 'index' ), true ) ? ( $s['layout'] ?? 'grid' ) : 'grid';
$limit  = (int) ( $s['limit'] ?? ( 'editorial' === $layout ? 5 : 8 ) );
$ids    = yf_mj_product_ids( $s['source'] ?? 'best', $limit ? $limit : 8 );
if ( ! $ids ) {
	return;
}
if ( 'index' === $layout ) {
	$rows = array();
	foreach ( $ids as $pid ) {
		$p = wc_get_product( $pid );
		if ( $p ) {
			$rows[] = array(
				'title' => $p->get_name(),
				'link'  => $p->get_permalink(),
				'image' => (int) $p->get_image_id(),
				'meta'  => html_entity_decode( wp_strip_all_tags( yf_mj_price( $p ) ), ENT_QUOTES, 'UTF-8' ),
			);
		}
	}
	yf_part(
		'majorelle/sections/hover-list',
		array(
			's'     => $s,
			'uid'   => $uid,
			'class' => 'mj-products mj-products--index',
			'rows'  => $rows,
		)
	);
	return;
}
$more = '';
$src  = $s['source'] ?? 'best';
if ( is_array( $src ) && ! empty( $src['cat'] ) ) {
	$more = yf_mj_link( 'cat:' . $src['cat'] );
} elseif ( is_array( $src ) && ! empty( $src['tag'] ) ) {
	$more = yf_mj_link( 'tag:' . $src['tag'] );
} elseif ( 'best' === $src ) {
	$more = yf_mj_link( 'cat:best-sellers' );
}
$more = '' !== $more ? $more : yf_mj_link( 'wc:shop' );
$link = '<a class="mj-link" href="' . esc_url( $more ) . '">' . esc_html__( 'See them all', 'yalla-flora' ) . yf_mj_arrow() . '</a>';
$nav  = '';
if ( 'carousel' === $layout ) {
	$nav = '<div class="mj-rail__nav"><button type="button" class="mj-rail__btn mj-rail__btn--prev" aria-label="' . esc_attr__( 'Previous', 'yalla-flora' ) . '">' . yf_mj_arrow() . '</button><button type="button" class="mj-rail__btn mj-rail__btn--next" aria-label="' . esc_attr__( 'Next', 'yalla-flora' ) . '">' . yf_mj_arrow() . '</button></div>';
}
?>
<div class="mj-wrap mj-products mj-products--<?php echo esc_attr( $layout ); ?>"<?php echo 'carousel' === $layout ? ' data-mj-rail' : ''; ?>>
	<?php echo yf_mj_head( $s, $uid, array( 'aside' => '<div class="mj-products__tools">' . $link . $nav . '</div>' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<?php if ( 'carousel' === $layout ) : ?>
		<ul class="mj-rail__track" tabindex="0" aria-label="<?php echo esc_attr( wp_strip_all_tags( yf_mj_t( $s['title'] ?? '' ) ) ); ?>"><?php echo str_replace( 'mj-grid__item', 'mj-rail__item', yf_mj_cards( $ids ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cards. ?></ul>
		<div class="mj-rail__progress" aria-hidden="true"><i></i></div>
	<?php elseif ( 'editorial' === $layout ) : ?>
		<?php
		$lead_id = array_shift( $ids );
		$lp      = wc_get_product( $lead_id );
		?>
		<div class="mj-products__spread">
			<?php if ( $lp ) : ?>
				<article class="mj-feature">
					<a class="mj-obj mj-feature__media" href="<?php echo esc_url( $lp->get_permalink() ); ?>" tabindex="-1" aria-hidden="true" data-mj-reveal><?php echo yf_mj_img( (int) $lp->get_image_id(), 'large', array( 'alt' => '', 'sizes' => '(min-width: 900px) 46vw, 92vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
					<div class="mj-feature__text">
						<p class="mj-eyebrow"><span><?php esc_html_e( 'The piece of the week', 'yalla-flora' ); ?></span></p>
						<h3 class="mj-h3"><a href="<?php echo esc_url( $lp->get_permalink() ); ?>"><?php echo esc_html( $lp->get_name() ); ?></a></h3>
						<p class="mj-feature__desc"><?php echo esc_html( wp_trim_words( wp_strip_all_tags( $lp->get_short_description() ? $lp->get_short_description() : $lp->get_description() ), 26 ) ); ?></p>
						<p class="mj-price yf-price"><?php echo wp_kses_post( yf_mj_price( $lp ) ); ?></p>
					</div>
				</article>
			<?php endif; ?>
			<ul class="mj-grid mj-products__rest" style="--mj-cols:2"><?php echo yf_mj_cards( array_slice( $ids, 0, 4 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cards. ?></ul>
		</div>
	<?php else : ?>
		<ul class="mj-grid"><?php echo yf_mj_cards( $ids ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cards. ?></ul>
	<?php endif; ?>
</div>
