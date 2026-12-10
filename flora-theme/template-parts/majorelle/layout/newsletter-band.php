<?php
/**
 * Majorelle letter band above the footer.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$title = (string) yf_opt_t( 'footer.nl_title', '' );
$text  = (string) yf_opt_t( 'footer.nl_text', '' );
?>
<section class="mj-letter" aria-labelledby="mj-letter-t">
	<div class="mj-wrap mj-letter__in">
		<div class="mj-letter__seal" aria-hidden="true"><?php echo yf_mj_ornament( 'khatam' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div>
		<div class="mj-letter__text">
			<p class="mj-eyebrow"><span><?php esc_html_e( 'The monthly letter', 'yalla-flora' ); ?></span></p>
			<h2 class="mj-h2" id="mj-letter-t"><?php echo yf_accent( '' !== $title ? $title : __( 'Letters from {Marrakech}', 'yalla-flora' ), 'mj-em' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h2>
			<?php if ( '' !== $text ) : ?>
				<p class="mj-lead"><?php echo esc_html( $text ); ?></p>
			<?php endif; ?>
		</div>
		<div class="mj-letter__form">
			<?php
			if ( function_exists( 'yf_newsletter_form' ) ) {
				echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
					array(
						'source' => 'footer',
						'layout' => 'band',
					)
				);
			}
			?>
		</div>
	</div>
</section>
