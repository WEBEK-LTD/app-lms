<?php
/**
 * Majorelle footer: deep ink, the wordmark set large across the page, the
 * columns of Flora Admin › Footer, a zellige line, and the legal row.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$about  = trim( (string) yf_opt_t( 'footer.about', '' ) );
$word   = trim( (string) yf_opt_t( 'footer.wordmark', '' ) );
$word   = '' !== $word ? $word : ( function_exists( 'yf_layout_shop_name' ) ? yf_layout_shop_name() : get_bloginfo( 'name' ) );
$cols   = function_exists( 'yf_layout_footer_columns' ) ? yf_layout_footer_columns() : '';
$legal  = function_exists( 'yf_layout_menu_list' ) ? yf_layout_menu_list( 'loc:legal', 'mj-legal' ) : '';
$cities = function_exists( 'yf_layout_delivery_cities' ) ? array_slice( yf_layout_delivery_cities(), 0, 8 ) : array();
?>
<footer class="mj-footer mj-dark" role="contentinfo">
	<div class="mj-wrap">
		<div class="mj-footer__top">
			<div class="mj-footer__about">
				<?php echo yf_mj_ornament( 'khatam', 'mj-footer__orn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				<?php if ( '' !== $about ) : ?>
					<p class="mj-footer__lede"><?php echo esc_html( $about ); ?></p>
				<?php endif; ?>
				<?php echo function_exists( 'yf_layout_socials' ) ? yf_layout_socials( array( 'size' => 18 ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
			<div class="mj-footer__cols"><?php echo $cols; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
		</div>
		<?php if ( $cities ) : ?>
			<p class="mj-footer__cities"><span class="mj-footer__cities-k"><?php esc_html_e( 'Delivered by hand in', 'yalla-flora' ); ?></span> <?php echo esc_html( implode( ' · ', $cities ) ); ?></p>
		<?php endif; ?>
		<p class="mj-footer__word" aria-hidden="true"><?php echo yf_accent( false !== strpos( $word, '{' ) ? $word : preg_replace( '/(\S+)$/u', '{$1}', $word ), 'mj-em' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></p>
		<div class="mj-footer__bottom">
			<p class="mj-footer__copy"><?php echo esc_html( function_exists( 'yf_layout_copyright' ) ? wp_strip_all_tags( yf_layout_copyright() ) : '© ' . gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?></p>
			<?php echo $legal; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?>
			<?php echo function_exists( 'yf_layout_payments' ) ? yf_layout_payments() : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		</div>
	</div>
</footer>
