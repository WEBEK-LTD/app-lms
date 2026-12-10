<?php
/**
 * Herbier section: a call to action, set as a cut-out slip across the
 * grid: the figure, the words and the link.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$img  = yf_hb_image_id( $s['image'] ?? '' );
$body = yf_hb_html( $s['body'] ?? '' );
$no   = yf_hb_section_no();
?>
<div class="hb-wrap hb-cta<?php echo $img ? ' has-fig' : ''; ?>">
	<div class="hb-cta__text">
		<p class="hb-label"><span class="hb-mono">§ <?php echo esc_html( $no ); ?></span><?php echo ! empty( $s['eyebrow'] ) ? ' <span class="hb-label__t">' . esc_html( yf_hb_clean_eyebrow( yf_hb_t( $s['eyebrow'] ) ) ) . '</span>' : ''; ?></p>
		<h2 class="hb-cta__t"><?php echo yf_hb_title( $s['title'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
		<?php if ( '' !== trim( $body ) ) : ?>
			<div class="hb-cta__b"><?php echo wpautop( $body ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned. ?></div>
		<?php endif; ?>
		<?php echo yf_hb_ctas( $s['cta'] ?? array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
	<?php if ( $img ) : ?>
		<figure class="hb-cta__fig hb-petal" data-hb-reveal><?php echo wp_get_attachment_image( $img, 'large', false, array( 'loading' => 'lazy', 'alt' => '' ) ); ?></figure>
	<?php endif; ?>
</div>
