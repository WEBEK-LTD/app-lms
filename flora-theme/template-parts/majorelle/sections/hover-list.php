<?php
/**
 * A hover-reveal list (categories and occasions, layout "list"): names set
 * large, one per line; the photograph of the line under the pointer
 * follows it through an arch mask. On touch screens each line shows its
 * photograph beside the name.
 *
 * @package YallaFlora
 * @var array $args s, uid, class, rows (title, link, image, meta).
 */

defined( 'ABSPATH' ) || exit;

$rows = array_values( array_filter( (array) $args['rows'], function ( $r ) { return '' !== $r['title']; } ) ); // phpcs:ignore Generic.Functions.OpeningFunctionBraceKernighanRitchie
if ( ! $rows ) {
	return;
}
?>
<div class="mj-wrap <?php echo esc_attr( $args['class'] ); ?>">
	<?php echo yf_mj_head( $args['s'], $args['uid'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="mj-hover" data-mj-hover>
		<ol class="mj-hover__list">
			<?php foreach ( $rows as $i => $r ) : ?>
				<?php
				$id  = yf_mj_image_id( $r['image'] );
				$src = $id ? wp_get_attachment_image_url( $id, 'yf-arch' ) : '';
				?>
				<li class="mj-hover__row">
					<a href="<?php echo esc_url( '' !== $r['link'] ? $r['link'] : '#' ); ?>" data-mj-hover-img="<?php echo esc_url( (string) $src ); ?>" data-mj-hover-tone="<?php echo esc_attr( $id ? yf_mj_image_tone( $id ) : '' ); ?>">
						<span class="mj-hover__no" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span>
						<span class="mj-hover__t"><?php echo esc_html( $r['title'] ); ?></span>
						<?php if ( '' !== (string) $r['meta'] ) : ?>
							<span class="mj-hover__meta"><?php echo esc_html( $r['meta'] ); ?></span>
						<?php endif; ?>
						<span class="mj-obj mj-obj--arch mj-hover__thumb" aria-hidden="true"><?php echo $id ? wp_get_attachment_image( $id, 'yf-card', false, array( 'alt' => '', 'loading' => 'lazy', 'sizes' => '96px' ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
						<?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</a>
				</li>
			<?php endforeach; ?>
		</ol>
		<div class="mj-hover__fig mj-obj mj-obj--arch" aria-hidden="true"></div>
	</div>
</div>
