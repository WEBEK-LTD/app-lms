<?php
/**
 * Section: newsletter — a blush band, the heading at the start, the form at
 * the end, a light peony drawing in the corner and the small print.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s = $args['s'];

echo yf_sec_open( $args, 'yf-s-nl', array( 'id' => empty( $GLOBALS['yf_sections_nl_anchor'] ) ? 'yf-nl' : null ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
$GLOBALS['yf_sections_nl_anchor'] = true; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the module's own flag.
?>
<?php echo yf_sec_art( 'peony', 'yf-s-nl__art' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
<div class="yf-wrap yf-s-nl__grid">
	<div class="yf-s-nl__text">
		<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php echo yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php if ( '' !== trim( $s['lead'] ) ) : ?>
			<p class="yf-lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
	</div>
	<div class="yf-s-nl__form-wrap">
		<?php
		echo yf_sections_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			array(
				'button'      => $s['button'],
				'placeholder' => $s['placeholder'],
				'uid'         => $args['uid'],
			)
		);
		?>
		<?php if ( '' !== trim( $s['note'] ) ) : ?>
			<p class="yf-s-nl__note"><?php echo esc_html( $s['note'] ); ?></p>
		<?php endif; ?>
	</div>
</div>
</section>
