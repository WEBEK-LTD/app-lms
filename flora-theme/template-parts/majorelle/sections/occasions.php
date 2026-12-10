<?php
/**
 * Section "occasions": the head, then a line of occasions that runs slowly
 * across the page (still for visitors who prefer less motion), each name
 * set large in the display serif with its photograph in a small arch.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$items = array_values( array_filter( (array) ( $s['items'] ?? array() ), 'is_array' ) );
if ( ! $items ) {
	return;
}
if ( 'list' === ( $s['layout'] ?? '' ) ) {
	yf_part(
		'majorelle/sections/hover-list',
		array(
			's'     => $s,
			'uid'   => $uid,
			'class' => 'mj-occ mj-occ--list',
			'rows'  => array_map(
				function ( $it ) {
					return array(
						'title' => yf_mj_t( $it['title'] ?? '' ),
						'link'  => yf_mj_link( $it['link'] ?? '' ),
						'image' => $it['image'] ?? '',
						'meta'  => '',
					);
				},
				$items
			),
		)
	);
	return;
}
if ( 'tiles' === ( $s['layout'] ?? '' ) ) :
	?>
	<div class="mj-wrap mj-cats mj-cats--tiles mj-occ--tiles">
		<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<ul class="mj-cats__grid">
			<?php foreach ( $items as $i => $it ) : ?>
				<li class="mj-cats__item" data-mj-rise style="--mj-delay:<?php echo (int) ( $i % 4 ) * 80; ?>ms">
					<a class="mj-cats__in" href="<?php echo esc_url( yf_mj_link( $it['link'] ?? '' ) ); ?>">
						<span class="mj-obj mj-obj--arch mj-cats__media"><?php echo yf_mj_img( $it['image'] ?? '', 'yf-arch', array( 'alt' => '', 'sizes' => '(min-width: 900px) 24vw, 46vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
						<span class="mj-cats__meta"><span class="mj-cats__name"><?php echo esc_html( yf_mj_t( $it['title'] ?? '' ) ); ?></span><span class="mj-cats__count"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span></span>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
	<?php
	return;
endif;
?>
<div class="mj-occ">
	<div class="mj-wrap"><?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
	<div class="mj-marquee" data-mj-marquee>
		<ul class="mj-marquee__track">
			<?php foreach ( $items as $it ) : ?>
				<?php
				$url = yf_mj_link( $it['link'] ?? '' );
				$img = yf_mj_img( $it['image'] ?? '', 'yf-card', array( 'alt' => '', 'sizes' => '120px' ) );
				?>
				<li class="mj-marquee__item">
					<a href="<?php echo esc_url( '' !== $url ? $url : '#' ); ?>">
						<?php if ( '' !== $img ) : ?>
							<span class="mj-obj mj-obj--arch mj-marquee__img"><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
						<?php endif; ?>
						<span class="mj-marquee__word"><?php echo esc_html( yf_mj_t( $it['title'] ?? '' ) ); ?></span>
					</a>
					<?php echo yf_mj_ornament( 'star', 'mj-marquee__sep' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</div>
