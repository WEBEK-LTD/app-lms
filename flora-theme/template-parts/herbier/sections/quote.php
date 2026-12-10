<?php
/**
 * Herbier section: quote.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$text = yf_hb_t( $s['text'] ?? '' );
if ( '' === trim( wp_strip_all_tags( $text ) ) ) {
	return;
}
$by  = yf_hb_t( $s['by'] ?? '' );
$img = yf_hb_image_id( $s['image'] ?? '' );
$no  = yf_hb_section_no();
?>
<div class="hb-wrap hb-quote<?php echo $img ? ' has-fig' : ''; ?>">
	<p class="hb-label"><span class="hb-mono">§ <?php echo esc_html( $no ); ?></span></p>
	<figure class="hb-quote__in" data-hb-reveal>
		<blockquote class="hb-quote__t"><?php echo wp_kses( wpautop( $text ), array( 'p' => array(), 'em' => array(), 'strong' => array(), 'br' => array() ) ); ?></blockquote>
		<?php if ( '' !== $by ) : ?>
			<figcaption class="hb-quote__by"><span aria-hidden="true">— </span><?php echo esc_html( $by ); ?></figcaption>
		<?php endif; ?>
	</figure>
	<?php if ( $img ) : ?>
		<span class="hb-quote__fig hb-petal" data-hb-reveal><?php echo wp_get_attachment_image( $img, 'medium_large', false, array( 'loading' => 'lazy', 'alt' => '' ) ); ?></span>
	<?php endif; ?>
</div>
