<?php
/**
 * Section "cards": photographs with a title and a line, linked. Set as an
 * editorial grid: the first card stands taller, the others step down.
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
$cols = max( 2, min( 4, (int) ( $s['columns'] ?? 3 ) ) );
?>
<div class="mj-wrap mj-cards mj-cards--c<?php echo (int) $cols; ?>">
	<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ul class="mj-cards__list">
		<?php foreach ( $items as $i => $it ) : ?>
			<?php
			$url   = yf_mj_link( $it['link'] ?? '' );
			$img   = yf_mj_img( $it['image'] ?? '', 'yf-arch', array( 'alt' => '', 'sizes' => '(min-width: 900px) 30vw, 90vw' ) );
			$title = yf_mj_title( $it['title'] ?? '' );
			$tag   = '' !== $url ? 'a' : 'div';
			?>
			<li class="mj-cards__item" data-mj-rise style="--mj-delay:<?php echo (int) ( $i % 4 ) * 90; ?>ms">
				<<?php echo esc_html( $tag ); ?> class="mj-cards__in"<?php echo '' !== $url ? ' href="' . esc_url( $url ) . '"' : ''; ?>>
					<?php if ( '' !== $img ) : ?>
						<span class="mj-obj mj-cards__media"><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
					<?php endif; ?>
					<span class="mj-cards__no" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span>
					<span class="mj-cards__title mj-h3"><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></span>
					<?php if ( '' !== yf_mj_t( $it['body'] ?? '' ) ) : ?>
						<span class="mj-cards__body"><?php echo esc_html( wp_strip_all_tags( yf_mj_t( $it['body'] ) ) ); ?></span>
					<?php endif; ?>
					<?php if ( '' !== $url ) : ?>
						<span class="mj-cards__more"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
					<?php endif; ?>
				</<?php echo esc_html( $tag ); ?>>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
