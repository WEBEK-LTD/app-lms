<?php
/**
 * The site footer in the chosen layout: columns, editorial wordmark or
 * minimal.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$layout = (string) yf_opt( 'footer.layout', 'columns' );
$layout = isset( yf_layout_footer_layouts()[ $layout ] ) ? $layout : 'columns';
$about  = trim( (string) yf_opt_t( 'footer.about', '' ) );
$social = yf_on( 'footer.social' ) ? yf_layout_socials( array( 'size' => 18 ) ) : '';
$legal  = yf_on( 'footer.legal' ) ? yf_layout_menu_list( 'loc:legal', 'yf-legal' ) : '';
$pay    = yf_layout_payments();
$bottom = '<div class="yf-footer__bottom"><p class="yf-footer__copy">' . yf_layout_copyright() . '</p>' . $legal . $pay . '</div>';
?>
<footer class="yf-footer yf-footer--<?php echo esc_attr( $layout ); ?> yf-grain" role="contentinfo">
	<?php if ( 'minimal' === $layout ) : ?>
		<div class="yf-wrap yf-footer__min">
			<?php echo yf_layout_logo( 'footer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo yf_layout_menu_list( 'loc:footer', 'yf-links yf-links--inline' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo $social; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo $bottom; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	<?php else : ?>
		<?php echo yf_botanical( 'eucalyptus', array( 'class' => 'yf-footer__bot' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<div class="yf-wrap">
			<div class="yf-footer__grid">
				<div class="yf-fcol yf-fcol--brand">
					<?php
					if ( 'columns' === $layout ) {
						echo yf_layout_logo( 'footer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					}
					?>
					<?php if ( '' !== $about ) : ?>
						<p class="yf-footer__about"><?php echo esc_html( $about ); ?></p>
					<?php endif; ?>
					<?php echo $social; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
				<?php echo yf_layout_footer_columns(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
			<?php
			if ( 'editorial' === $layout ) :
				$mark = trim( (string) yf_opt_t( 'footer.wordmark', '' ) );
				$mark = '' !== $mark ? $mark : yf_layout_shop_name();
				?>
				<p class="yf-footer__mark" aria-hidden="true"><?php echo yf_layout_wordmark( $mark ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></p>
			<?php endif; ?>
			<?php echo $bottom; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
		</div>
	<?php endif; ?>
</footer>
