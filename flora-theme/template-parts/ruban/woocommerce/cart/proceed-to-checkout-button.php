<?php
/**
 * Ruban: the basket's ink "Checkout" pill.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 7.0.1
 */

defined( 'ABSPATH' ) || exit;
?>
<a href="<?php echo esc_url( wc_get_checkout_url() ); ?>" class="checkout-button button alt wc-forward rb-btn--mag"><span><?php esc_html_e( 'Checkout', 'yalla-flora' ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 22 ); ?></i></a>
