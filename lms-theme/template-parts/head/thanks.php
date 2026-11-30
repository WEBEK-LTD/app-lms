<?php
/**
 * Order received head: thanks, the next step and the order facts.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_order = ! empty( $args['order'] ) ? wc_get_order( (int) $args['order'] ) : false;
$yalla_name  = $yalla_order ? $yalla_order->get_billing_first_name() : '';
$yalla_fail  = $yalla_order && $yalla_order->has_status( 'failed' );
$yalla_paid  = $yalla_order && $yalla_order->is_paid();
$yalla_cour  = $yalla_order ? yalla_theme_order_courses( $yalla_order ) : array();
?>
<div class="yl-wrap yl-phead yl-thanks">
	<div class="yl-row yl-between"><span></span><?php yalla_theme_steps( 3 ); ?></div>
	<span class="yl-thanks-ok<?php echo $yalla_fail ? ' is-bad' : ''; ?>" aria-hidden="true"><?php yalla_theme_e_icon( $yalla_fail ? 'error' : 'check', 26 ); ?></span>
	<div class="yl-row yl-between yl-thanks-r">
		<div>
			<h1 class="yl-h1">
			<?php
			if ( $yalla_fail ) {
				esc_html_e( 'Your payment didn’t go through.', 'yalla' );
			} elseif ( $yalla_name ) {
				/* translators: %s: first name */
				echo yalla_theme_accent( sprintf( __( 'Thank you, {%s.}', 'yalla' ), $yalla_name ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent().
			} else {
				echo yalla_theme_accent( __( 'Thank you. {Your order is in.}', 'yalla' ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent().
			}
			?>
			</h1>
			<p class="yl-lead">
			<?php
			if ( $yalla_fail ) {
				esc_html_e( 'The bank or payment provider declined it. You can try again with the same or another method.', 'yalla' );
			} elseif ( $yalla_cour && $yalla_paid ) {
				esc_html_e( 'Your order is confirmed and your courses are already unlocked in your dashboard.', 'yalla' );
			} elseif ( $yalla_paid ) {
				esc_html_e( 'Your order is confirmed. We’ve sent the details to your email.', 'yalla' );
			} else {
				esc_html_e( 'We’ve received your order. It unlocks as soon as the payment is confirmed.', 'yalla' );
			}
			?>
			</p>
		</div>
		<div class="yl-row">
			<?php
			if ( $yalla_fail && $yalla_order ) {
				echo yalla_theme_button( __( 'Pay again', 'yalla' ), $yalla_order->get_checkout_payment_url(), 'is-cta' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			} elseif ( $yalla_cour && yalla_theme_lms() ) {
				echo yalla_theme_button( __( 'Start learning', 'yalla' ), yalla_theme_account_url(), 'is-cta', 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			}
			?>
		</div>
	</div>
	<?php if ( $yalla_order ) : ?>
	<dl class="yl-ostrip">
		<div><dt><?php esc_html_e( 'Order number', 'yalla' ); ?></dt><dd>#<?php echo esc_html( $yalla_order->get_order_number() ); ?></dd></div>
		<div><dt><?php esc_html_e( 'Date', 'yalla' ); ?></dt><dd><?php echo esc_html( wc_format_datetime( $yalla_order->get_date_created() ) ); ?></dd></div>
		<?php if ( $yalla_order->get_payment_method_title() ) : ?>
		<div><dt><?php esc_html_e( 'Payment', 'yalla' ); ?></dt><dd><?php echo esc_html( $yalla_order->get_payment_method_title() ); ?></dd></div>
		<?php endif; ?>
		<div><dt><?php esc_html_e( 'Total', 'yalla' ); ?></dt><dd><?php echo wp_kses_post( $yalla_order->get_formatted_order_total() ); ?></dd></div>
	</dl>
	<?php endif; ?>
</div>
