<?php
/**
 * The newsletter band above the footer.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$title = (string) yf_opt_t( 'footer.nl_title', '' );
$text  = (string) yf_opt_t( 'footer.nl_text', '' );
?>
<section class="yf-section yf-section--blush yf-nlband" aria-labelledby="yf-nlband-title">
	<?php echo yf_botanical( 'peony', array( 'class' => 'yf-nlband__bot' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<div class="yf-wrap yf-nlband__in">
		<div class="yf-nlband__text" data-yf-reveal>
			<p class="yf-eyebrow"><?php esc_html_e( 'The monthly letter', 'yalla-flora' ); ?></p>
			<h2 class="yf-h2" id="yf-nlband-title"><?php echo yf_accent( '' !== $title ? $title : __( 'Letters from the {atelier}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h2>
			<?php if ( '' !== $text ) : ?>
				<p class="yf-lead"><?php echo esc_html( $text ); ?></p>
			<?php endif; ?>
		</div>
		<div class="yf-nlband__form" data-yf-reveal>
			<?php
			echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				array(
					'source' => 'footer',
					'layout' => 'band',
				)
			);
			?>
		</div>
	</div>
</section>
