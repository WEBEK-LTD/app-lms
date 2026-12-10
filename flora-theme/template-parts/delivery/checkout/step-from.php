<?php
/**
 * Checkout step: who it is from (WooCommerce billing fields).
 *
 * @package YallaFlora
 *
 * @var array $args checkout (WC_Checkout), no, title, gift.
 */

defined( 'ABSPATH' ) || exit;

$checkout = $args['checkout'];
yf_delivery_step_open( 'from', (int) $args['no'], $args['title'], $args['gift'] ? __( 'So we can tell you when the flowers arrive.', 'yalla-flora' ) : __( 'Where we send the confirmation and delivery news.', 'yalla-flora' ) );
?>
<div class="woocommerce-billing-fields yf-co__set">
	<?php do_action( 'woocommerce_before_checkout_billing_form', $checkout ); ?>
	<div class="yf-co__fields">
		<?php yf_delivery_fields( $checkout, 'billing' ); ?>
	</div>
	<input type="hidden" name="billing_country" id="billing_country" value="<?php echo esc_attr( strtoupper( (string) yf_opt( 'store.country', 'MA' ) ) ); ?>" data-yf-billing-country>
	<?php do_action( 'woocommerce_after_checkout_billing_form', $checkout ); ?>
</div>
<?php if ( ! is_user_logged_in() && $checkout->is_registration_enabled() ) : ?>
	<div class="woocommerce-account-fields yf-co__account">
		<?php if ( ! $checkout->is_registration_required() ) : ?>
			<p class="form-row form-row-wide create-account">
				<label class="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox yf-check">
					<input class="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" id="createaccount" <?php checked( ( true === $checkout->get_value( 'createaccount' ) || ( true === apply_filters( 'woocommerce_create_account_default_checked', false ) ) ), true ); ?> type="checkbox" name="createaccount" value="1">
					<span><?php esc_html_e( 'Create an account to follow your orders', 'yalla-flora' ); ?></span>
				</label>
			</p>
		<?php endif; ?>
		<?php do_action( 'woocommerce_before_checkout_registration_form', $checkout ); ?>
		<?php if ( $checkout->get_checkout_fields( 'account' ) ) : ?>
			<div class="create-account yf-co__fields">
				<?php yf_delivery_fields( $checkout, 'account' ); ?>
			</div>
		<?php endif; ?>
		<?php do_action( 'woocommerce_after_checkout_registration_form', $checkout ); ?>
	</div>
<?php endif; ?>
<?php
yf_delivery_step_close();
