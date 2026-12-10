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
