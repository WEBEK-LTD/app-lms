<?php
/**
 * Majorelle footer (Light Stage §6.12): the warm footer band, the letter in
 * a glass field, the link columns of Flora Admin › Footer, the giant
 * wordmark with a light sweep that follows the scroll, then the legal row.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$cols   = function_exists( 'yf_layout_footer_columns' ) ? yf_layout_footer_columns() : '';
$legal  = function_exists( 'yf_layout_menu_list' ) ? yf_layout_menu_list( 'loc:legal', 'mj-legal' ) : '';
$letter = apply_filters( 'yf_footer_newsletter', yf_on( 'footer.newsletter' ) && ! is_404() && ! yf_layout_is_wc_page() ) && function_exists( 'yf_newsletter_form' );
$title  = trim( (string) yf_opt_t( 'footer.nl_title', '' ) );
$about  = trim( (string) yf_opt_t( 'footer.about', '' ) );
$langs  = function_exists( 'yf_layout_switchers' ) ? yf_layout_switchers( 'drawer' ) : '';
?>
<footer class="mj-footer" role="contentinfo">
	<div class="mj-wrap">
		<div class="mj-footer__top">
			<div class="mj-footer__letter">
				<?php if ( $letter ) : ?>
					<p class="mj-kick mj-mono"><?php esc_html_e( 'The letter', 'yalla-flora' ); ?></p>
					<p class="mj-footer__lede"><?php echo esc_html( '' !== $title ? wp_strip_all_tags( str_replace( array( '{', '}' ), '', $title ) ) : __( 'New arrivals and occasion reminders, once a month.', 'yalla-flora' ) ); ?></p>
					<div class="mj-footer__form">
						<?php
						echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
							array(
								'source' => 'footer',
								'layout' => 'band',
							)
						);
						?>
					</div>
				<?php elseif ( '' !== $about ) : ?>
					<p class="mj-footer__lede"><?php echo esc_html( $about ); ?></p>
				<?php endif; ?>
				<?php echo function_exists( 'yf_layout_socials' ) ? yf_layout_socials( array( 'size' => 18 ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
			<div class="mj-footer__cols"><?php echo $cols; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
		</div>
	</div>
	<p class="mj-footer__word" aria-hidden="true" data-mj-sweep><?php echo yf_mj_wordmark( 'footer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></p>
	<div class="mj-wrap">
		<div class="mj-footer__bottom mj-mono">
			<p class="mj-footer__copy"><?php echo esc_html( function_exists( 'yf_layout_copyright' ) ? wp_strip_all_tags( yf_layout_copyright() ) : '© ' . gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?></p>
			<?php echo $legal; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?>
			<div class="mj-footer__langs"><?php echo $langs; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n module. ?></div>
		</div>
	</div>
</footer>
