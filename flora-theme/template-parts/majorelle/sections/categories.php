<?php
/**
 * Section "categories": arched tiles set at different heights, or a rail
 * of arches with the name in the display serif and the number of pieces.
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
$layout = in_array( $s['layout'] ?? 'tiles', array( 'tiles', 'rail', 'list' ), true ) ? ( $s['layout'] ?? 'tiles' ) : 'tiles';
$terms  = array();
foreach ( (array) ( $s['slugs'] ?? array() ) as $slug ) {
	$t = yf_mj_term( (string) $slug );
	if ( $t ) {
		$terms[] = $t;
	}
}
if ( ! $terms && function_exists( 'yf_layout_popular_cats' ) ) {
	$terms = yf_layout_popular_cats( 6 );
}
if ( ! $terms ) {
	return;
}
$nav = 'rail' === $layout ? '<div class="mj-rail__nav"><button type="button" class="mj-rail__btn mj-rail__btn--prev" aria-label="' . esc_attr__( 'Previous', 'yalla-flora' ) . '">' . yf_mj_arrow() . '</button><button type="button" class="mj-rail__btn mj-rail__btn--next" aria-label="' . esc_attr__( 'Next', 'yalla-flora' ) . '">' . yf_mj_arrow() . '</button></div>' : '';
if ( 'list' === $layout ) {
	yf_part(
		'majorelle/sections/hover-list',
		array(
			's'     => $s,
			'uid'   => $uid,
			'class' => 'mj-cats mj-cats--list',
			'rows'  => array_map(
				function ( $t ) {
					$n = function_exists( 'yf_tr_term' ) ? (string) yf_tr_term( $t->term_id, 'name' ) : '';
					$l = get_term_link( $t );
					return array(
						'title' => '' !== $n ? $n : $t->name,
						'link'  => is_string( $l ) ? $l : '',
						'image' => 'cat:' . $t->slug,
						'meta'  => sprintf( '%02d', (int) $t->count ),
					);
				},
				$terms
			),
		)
	);
	return;
}
?>
<div class="mj-wrap mj-cats mj-cats--<?php echo esc_attr( $layout ); ?>"<?php echo 'rail' === $layout ? ' data-mj-rail' : ''; ?>>
	<?php echo yf_mj_head( $s, $uid, array( 'aside' => $nav ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ul class="<?php echo 'rail' === $layout ? 'mj-rail__track' : 'mj-cats__grid'; ?>"<?php echo 'rail' === $layout ? ' tabindex="0" aria-label="' . esc_attr( wp_strip_all_tags( yf_mj_t( $s['title'] ?? '' ) ) ) . '"' : ''; ?>>
		<?php foreach ( $terms as $i => $t ) : ?>
			<?php
			$name = function_exists( 'yf_tr_term' ) ? yf_tr_term( $t->term_id, 'name' ) : $t->name;
			$name = '' !== (string) $name ? $name : $t->name;
			$link = get_term_link( $t );
			$img  = yf_mj_img( 'cat:' . $t->slug, 'yf-arch', array( 'alt' => '', 'sizes' => '(min-width: 900px) 24vw, 60vw' ) );
			?>
			<li class="mj-cats__item" data-mj-rise style="--mj-delay:<?php echo (int) ( $i % 4 ) * 80; ?>ms">
				<a class="mj-cats__in" href="<?php echo esc_url( is_string( $link ) ? $link : '' ); ?>">
					<span class="mj-obj mj-obj--arch mj-cats__media"><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
					<span class="mj-cats__meta">
						<span class="mj-cats__name"><?php echo esc_html( $name ); ?></span>
						<span class="mj-cats__count"><?php echo esc_html( sprintf( '%02d', (int) $t->count ) ); ?></span>
					</span>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
	<?php if ( 'rail' === $layout ) : ?>
		<div class="mj-rail__progress" aria-hidden="true"><i></i></div>
	<?php endif; ?>
</div>
