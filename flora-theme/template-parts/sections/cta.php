<?php
/**
 * Section: call to action — on a coloured band, the heading at the start
 * and the buttons at the end, a botanical drawing drifting off the edge.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$dark = in_array( $s['tone'], array( 'wine', 'moss' ), true );
$btns = yf_sec_btn( $s['btn1'], $s['btn1_url'], yf_sections_whatsapp_url(), $dark ? 'light' : 'primary', 'yf-btn--lg' )
	. yf_sec_btn( $s['btn2'], $s['btn2_url'], '', 'ghost', 'yf-btn--lg' );

echo yf_sec_open( $args, 'yf-s-cta' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<?php echo '' !== $s['art'] ? yf_sec_art( $s['art'], 'yf-s-cta__art' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
<div class="yf-wrap yf-s-cta__grid">
	<div class="yf-s-cta__text">
		<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php
		$heading = yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2 yf-s-cta__title' );
		echo '' !== $heading ? $heading : '<h2 id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</div>
	<div class="yf-s-cta__side">
		<?php if ( '' !== trim( $s['lead'] ) ) : ?>
			<p class="yf-s-cta__lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $btns ) : ?>
			<div class="yf-s-cta__actions"><?php echo $btns; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
		<?php endif; ?>
	</div>
</div>
</section>
