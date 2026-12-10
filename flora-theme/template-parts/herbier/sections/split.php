<?php
/**
 * Herbier section: split. A figure between rulers beside the text.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$img  = yf_hb_image_id( $s['image'] ?? '' );
$flip = ! empty( $s['flip'] );
$head = yf_hb_sec_head( $s, array( 'lead' => true ) );
$body = yf_hb_html( $s['body'] ?? '' );
$hb_fig_no = yf_hb_fig_no();
?>
<div class="hb-wrap hb-split<?php echo $flip ? ' is-flip' : ''; ?><?php echo $img ? '' : ' no-fig'; ?>">
	<?php if ( $img ) : ?>
		<figure class="hb-split__fig" data-hb-reveal>
			<span class="hb-fig__ruler hb-fig__ruler--x" aria-hidden="true"></span>
			<span class="hb-fig__ruler hb-fig__ruler--y" aria-hidden="true"></span>
			<span class="hb-split__frame hb-petal"><?php echo wp_get_attachment_image( $img, 'large', false, array( 'loading' => 'lazy', 'sizes' => '(min-width: 1000px) 45vw, 100vw' ) ); ?></span>
			<figcaption class="hb-fig__cap"><span class="hb-mono">Fig. <?php echo (int) $hb_fig_no; ?></span><span><?php echo esc_html( yf_hb_plain( $s['title'] ?? '' ) ); ?></span></figcaption>
		</figure>
	<?php endif; ?>
	<div class="hb-split__text">
		<?php echo $head; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( '' !== trim( $body ) ) : ?>
			<div class="hb-prose"><?php echo $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned. ?></div>
		<?php endif; ?>
		<?php echo yf_hb_ctas( $s['cta'] ?? array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
</div>
