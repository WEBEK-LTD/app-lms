<?php
/**
 * Checkout form: the gift checkout on one page, in steps.
 * 1 From (sender = billing) · 2 For (recipient = shipping) · 3 Where (zone,
 * street, landmark) · 4 When (day and time) · 5 The card · then the order
 * review and payment, untouched (WooCommerce's #order_review). With
 * JavaScript the steps show one at a time (assets/js/checkout.js); every
 * field stays in the one form, so WooCommerce sends them all together.
 *
 * Overrides woocommerce/templates/checkout/form-checkout.php.
 *
 * @package YallaFlora
 * @version 9.4.0
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_delivery_on' ) || ! yf_delivery_on() ) {
	// The delivery checkout is off: WooCommerce's own layout.
	do_action( 'woocommerce_before_checkout_form', $checkout );
	if ( ! $checkout->is_registration_enabled() && $checkout->is_registration_required() && ! is_user_logged_in() ) {
		echo esc_html( apply_filters( 'woocommerce_checkout_must_be_logged_in_message', __( 'You must be logged in to checkout.', 'woocommerce' ) ) );
		return;
	}
	?>
	<form name="checkout" method="post" class="checkout woocommerce-checkout" action="<?php echo esc_url( wc_get_checkout_url() ); ?>" enctype="multipart/form-data" aria-label="<?php echo esc_attr__( 'Checkout', 'woocommerce' ); ?>">
		<?php if ( $checkout->get_checkout_fields() ) : ?>
			<?php do_action( 'woocommerce_checkout_before_customer_details' ); ?>
			<div class="col2-set" id="customer_details">
				<div class="col-1"><?php do_action( 'woocommerce_checkout_billing' ); ?></div>
				<div class="col-2"><?php do_action( 'woocommerce_checkout_shipping' ); ?></div>
			</div>
			<?php do_action( 'woocommerce_checkout_after_customer_details' ); ?>
		<?php endif; ?>
		<?php do_action( 'woocommerce_checkout_before_order_review_heading' ); ?>
		<h3 id="order_review_heading"><?php esc_html_e( 'Your order', 'woocommerce' ); ?></h3>
		<?php do_action( 'woocommerce_checkout_before_order_review' ); ?>
		<div id="order_review" class="woocommerce-checkout-review-order">
			<?php do_action( 'woocommerce_checkout_order_review' ); ?>
		</div>
		<?php do_action( 'woocommerce_checkout_after_order_review' ); ?>
	</form>
	<?php
	do_action( 'woocommerce_after_checkout_form', $checkout );
	return;
}

$yf_gift  = yf_delivery_gift_mode();
$yf_needs = yf_delivery_cart_needs();
$yf_card  = yf_on( 'delivery.card' );
$yf_steps = array( 'from' );
if ( $yf_needs ) {
	if ( $yf_gift ) {
		$yf_steps[] = 'to';
	}
	$yf_steps[] = 'where';
	$yf_steps[] = 'when';
}
if ( $yf_card && ( $yf_gift || $yf_needs ) ) {
	$yf_steps[] = 'card';
}
$yf_titles = array(
	'from'  => $yf_gift ? __( 'Who is it from?', 'yalla-flora' ) : __( 'Your details', 'yalla-flora' ),
	'to'    => __( 'Who is it for?', 'yalla-flora' ),
	'where' => __( 'Where shall we deliver?', 'yalla-flora' ),
	'when'  => __( 'When?', 'yalla-flora' ),
	'card'  => __( 'Write the card', 'yalla-flora' ),
	'pay'   => __( 'Review and pay', 'yalla-flora' ),
);
// Short names: the rail on a phone, and the review list at the top of the last step.
$yf_short = array(
	'from'  => $yf_gift ? __( 'From', 'yalla-flora' ) : __( 'Your details', 'yalla-flora' ),
	'to'    => __( 'For', 'yalla-flora' ),
	'where' => __( 'Where', 'yalla-flora' ),
	'when'  => __( 'When', 'yalla-flora' ),
	'card'  => __( 'The card', 'yalla-flora' ),
	'pay'   => __( 'Payment', 'yalla-flora' ),
);

do_action( 'woocommerce_before_checkout_form', $checkout );

// If checkout registration is disabled and not logged in, the user cannot checkout.
if ( ! $checkout->is_registration_enabled() && $checkout->is_registration_required() && ! is_user_logged_in() ) {
	echo '<p class="yf-notice yf-notice--info">' . esc_html( apply_filters( 'woocommerce_checkout_must_be_logged_in_message', __( 'You must be logged in to checkout.', 'woocommerce' ) ) ) . '</p>';
	return;
}
?>
<div class="yf-co" data-yf-checkout>
	<header class="yf-co__intro">
		<p class="yf-eyebrow"><?php esc_html_e( 'Checkout', 'yalla-flora' ); ?></p>
		<h1 class="yf-h2 yf-co__title"><?php echo wp_kses_post( yf_accent( $yf_gift ? __( 'A few details, then we {wrap} it', 'yalla-flora' ) : __( 'Almost {there}', 'yalla-flora' ) ) ); ?></h1>
		<ol class="yf-co__rail" aria-label="<?php esc_attr_e( 'Checkout steps', 'yalla-flora' ); ?>">
			<?php foreach ( array_merge( $yf_steps, array( 'pay' ) ) as $yf_i => $yf_s ) : ?>
				<li data-yf-rail="<?php echo esc_attr( $yf_s ); ?>"><a href="#yf-step-<?php echo esc_attr( $yf_s ); ?>"><span class="yf-co__rail-no" aria-hidden="true"><?php echo esc_html( yf_num( $yf_i + 1 ) ); ?></span><span class="yf-co__rail-t"><?php echo esc_html( $yf_titles[ $yf_s ] ); ?></span><span class="yf-co__rail-s" aria-hidden="true"><?php echo esc_html( $yf_short[ $yf_s ] ); ?></span></a></li>
			<?php endforeach; ?>
		</ol>
	</header>

	<form name="checkout" method="post" class="checkout woocommerce-checkout yf-co__form" action="<?php echo esc_url( wc_get_checkout_url() ); ?>" enctype="multipart/form-data" aria-label="<?php echo esc_attr__( 'Checkout', 'woocommerce' ); ?>">
		<div class="yf-co__grid">
			<div class="yf-co__main">
				<?php do_action( 'woocommerce_checkout_before_customer_details' ); ?>
				<div id="customer_details" class="yf-co__steps">
					<?php
					foreach ( $yf_steps as $yf_i => $yf_s ) {
						yf_part(
							'delivery/checkout/step-' . $yf_s,
							array(
								'checkout' => $checkout,
								'no'       => $yf_i + 1,
								'title'    => $yf_titles[ $yf_s ],
								'gift'     => $yf_gift,
							)
						);
					}
					?>
					<?php if ( $yf_needs ) : ?>
						<div id="ship-to-different-address" hidden>
							<input id="ship-to-different-address-checkbox" type="checkbox" name="ship_to_different_address" value="1" checked>
						</div>
					<?php endif; ?>
				</div>
				<?php do_action( 'woocommerce_checkout_after_customer_details' ); ?>

				<section class="yf-step yf-step--pay" id="yf-step-pay" data-yf-step="pay" aria-labelledby="yf-step-pay-t">
					<header class="yf-step__head">
						<span class="yf-step__no" aria-hidden="true"><?php echo esc_html( yf_num( count( $yf_steps ) + 1 ) ); ?></span>
						<div class="yf-step__titles">
							<?php do_action( 'woocommerce_checkout_before_order_review_heading' ); ?>
							<h2 class="yf-step__title" id="yf-step-pay-t"><?php echo esc_html( $yf_titles['pay'] ); ?></h2>
							<p class="yf-step__lead"><?php esc_html_e( 'Check the bouquet and the delivery, then choose how to pay.', 'yalla-flora' ); ?></p>
						</div>
					</header>
					<div class="yf-step__body" id="order_review_heading">
						<div class="yf-co__review" data-yf-review hidden>
							<?php foreach ( $yf_steps as $yf_s ) : ?>
								<div class="yf-co__review-row" data-yf-review-row="<?php echo esc_attr( $yf_s ); ?>">
									<span class="yf-co__review-k" id="yf-review-<?php echo esc_attr( $yf_s ); ?>"><?php echo esc_html( $yf_short[ $yf_s ] ); ?></span>
									<span class="yf-co__review-v" data-yf-review-v>—</span>
									<button type="button" class="yf-co__review-edit" data-yf-goto="<?php echo esc_attr( $yf_s ); ?>" aria-describedby="yf-review-<?php echo esc_attr( $yf_s ); ?>"><?php esc_html_e( 'Edit', 'yalla-flora' ); ?></button>
								</div>
							<?php endforeach; ?>
						</div>
						<?php if ( yf_on( 'delivery.consent' ) ) : ?>
							<p class="yf-co__consent">
								<label class="yf-check">
									<input type="checkbox" name="yf_marketing_consent" value="1" <?php checked( ! empty( $_POST['yf_marketing_consent'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing ?>>
									<span><?php echo esc_html( (string) yf_opt_t( 'delivery.consent_text' ) ); ?></span>
								</label>
							</p>
						<?php endif; ?>
						<?php do_action( 'woocommerce_checkout_before_order_review' ); ?>
						<div id="order_review" class="woocommerce-checkout-review-order">
							<?php do_action( 'woocommerce_checkout_order_review' ); ?>
						</div>
						<?php do_action( 'woocommerce_checkout_after_order_review' ); ?>
						<div class="yf-step__foot yf-step__foot--pay" data-yf-pay-foot hidden>
							<button type="button" class="yf-step__back" data-yf-back><?php yf_e_icon( 'arrow-left', 18, 'yf-step__back-i' ); ?><span><?php esc_html_e( 'Back', 'yalla-flora' ); ?></span></button>
						</div>
					</div>
				</section>
			</div>

			<?php yf_part( 'delivery/checkout/aside', array( 'gift' => $yf_gift ) ); ?>
		</div>
	</form>
</div>
<?php do_action( 'woocommerce_after_checkout_form', $checkout ); ?>
