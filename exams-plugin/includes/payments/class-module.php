<?php
/**
 * WP6 payments: single exams sold through PayPal, Stripe, Razorpay,
 * WooCommerce or Easy Digital Downloads, with the orders screen.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

defined( 'ABSPATH' ) || exit;

final class Module {

	public function register() {
		add_filter( 'yalla_exams_exam_settings', array( Fields::class, 'exam' ), 20 );
		add_filter( 'yalla_exams_general_settings', array( Fields::class, 'general' ), 20 );
		add_filter( 'yalla_exams_can_start', array( Paywall::class, 'can_start' ), 30, 4 );
		add_action( 'yalla_exams_started', array( Paywall::class, 'started' ), 20 );
		add_filter( 'yalla_exams_result_locked', array( Paywall::class, 'result_locked' ), 10, 2 );
		add_filter( 'yalla_exams_save_settings', array( Woo::class, 'on_save' ), 30, 2 );
		add_filter( 'yalla_exams_variable_values', array( Woo::class, 'recommended' ), 10, 2 );
		add_filter( 'yalla_exams_message_variables', array( $this, 'variables' ) );
		add_action( 'yalla_exams_order_paid', array( $this, 'notify' ) );
		( new Checkout() )->register();
		( new Woo() )->register();
		( new Orders_Screen() )->register();
	}

	/** Settings › Message variables: the one this package adds. */
	public function variables( $vars ) {
		$vars                         = (array) $vars;
		$vars['recommended_products'] = __( 'WooCommerce products for the score range (Integrations › WooCommerce)', 'yalla-exams' );
		return $vars;
	}

	/**
	 * A paid order goes to the webhook too (event exam.paid), when one is set.
	 *
	 * @param array $order Order.
	 */
	public function notify( $order ) {
		if ( ! is_array( $order ) || '' === \YallaExams\Integrations\Automation::webhook_url() || 'manual' === $order['provider'] ) {
			return;
		}
		wp_schedule_single_event(
			time(),
			\YallaExams\Integrations\Dispatcher::JOB,
			array(
				array(
					'kind'  => 'paid',
					'order' => (int) $order['id'],
				),
			)
		);
	}
}
