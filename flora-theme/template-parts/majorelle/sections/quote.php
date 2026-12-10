<?php
/**
 * Section "quote": a few words set large in italics, with who said them,
 * beside a photograph in an arch.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$text = yf_mj_t( $s['text'] ?? '' );
if ( '' === $text ) {
	return;
}
$by  = yf_mj_t( $s['by'] ?? '' );
$img = yf_mj_img( $s['image'] ?? '', 'yf-arch', array( 'alt' => '', 'sizes' => '(min-width: 900px) 26vw, 60vw' ) );
?>
<div class="mj-wrap mj-quote<?php echo '' === $img ? ' mj-quote--solo' : ''; ?>">
	<?php if ( '' !== $img ) : ?>
		<span class="mj-obj mj-obj--arch mj-quote__media" data-mj-reveal><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
	<?php endif; ?>
	<figure class="mj-quote__fig">
		<?php echo yf_mj_ornament( 'khatam', 'mj-quote__mark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		<blockquote class="mj-quote__text" data-mj-rise><p><?php echo esc_html( wp_strip_all_tags( $text ) ); ?></p></blockquote>
		<?php if ( '' !== $by ) : ?>
			<figcaption class="mj-quote__by"><?php echo esc_html( $by ); ?></figcaption>
		<?php endif; ?>
	</figure>
</div>
