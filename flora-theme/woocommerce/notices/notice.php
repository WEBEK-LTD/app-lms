<?php
/**
 * Information notices.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

if ( ! $notices ) {
	return;
}
foreach ( $notices as $notice ) :
	?>
	<div class="woocommerce-info yf-notice yf-notice--info"<?php echo wc_get_notice_data_attr( $notice ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce escapes. ?> role="status">
		<?php yf_e_icon( 'info', 20, 'yf-notice__icon' ); ?>
		<div class="yf-notice__text"><?php echo wc_kses_notice( $notice['notice'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wc_kses_notice() escapes. ?></div>
	</div>
	<?php
endforeach;
