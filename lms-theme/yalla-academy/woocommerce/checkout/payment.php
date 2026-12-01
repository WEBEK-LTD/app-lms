<?php
/**
 * Checkout payment methods (theme override).
 *
 * Prints only the list of payment methods. The terms, the Place order button and the checkout nonce
 * are printed by yalla_ac_checkout_place_order() inside the order summary (see inc/woocommerce.php),
 * so the design can show the methods in their own card and the button in the summary.
 * The wrapper keeps id="payment" / .woocommerce-checkout-payment, which WooCommerce refreshes by AJAX.
 *
 * @package Yalla
 * @version 10.9.0
 */

defined( 'ABSPATH' ) || exit;

if ( ! wp_doing_ajax() ) {
	do_action( 'woocommerce_review_order_before_payment' ); // phpcs:ignore WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook.
}
?>
<div id="payment" class="woocommerce-checkout-payment">
	<?php if ( WC()->cart && WC()->cart->needs_payment() ) : ?>
		<ul class="wc_payment_methods payment_methods methods" aria-label="<?php esc_attr_e( 'Payment methods', 'woocommerce' ); ?>">
			<?php
			if ( ! empty( $available_gateways ) ) {
				foreach ( $available_gateways as $gateway ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- WooCommerce's template variable.
					wc_get_template( 'checkout/payment-method.php', array( 'gateway' => $gateway ) );
				}
			} else {
				echo '<li class="yac-no-gateways">';
				wc_print_notice( apply_filters( 'woocommerce_no_available_payment_methods_message', WC()->customer->get_billing_country() ? esc_html__( 'Sorry, it seems that there are no available payment methods. Please contact us if you require assistance or wish to make alternate arrangements.', 'woocommerce' ) : esc_html__( 'Please fill in your details above to see available payment methods.', 'woocommerce' ) ), 'notice' ); // phpcs:ignore WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook.
				echo '</li>';
			}
			?>
		</ul>
	<?php endif; ?>
</div>
<?php
if ( ! wp_doing_ajax() ) {
	do_action( 'woocommerce_review_order_after_payment' ); // phpcs:ignore WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook.
}
