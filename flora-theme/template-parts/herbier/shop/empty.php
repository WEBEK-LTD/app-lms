<?php
/**
 * Herbier: an empty listing.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_shop = yf_wc() ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
?>
<div class="hb-empty">
	<p class="hb-empty__no hb-mono">000</p>
	<h2 class="hb-h2"><?php echo yf_hb_title( __( 'No specimen is filed {here}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
	<p><?php esc_html_e( 'Nothing matches these filters. Remove one, try another colour, or open the whole herbarium.', 'yalla-flora' ); ?></p>
	<a class="hb-btn" href="<?php echo esc_url( $hb_shop ); ?>"><?php esc_html_e( 'Every specimen', 'yalla-flora' ); ?><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
</div>
