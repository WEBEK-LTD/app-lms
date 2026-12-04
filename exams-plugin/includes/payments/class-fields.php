<?php
/**
 * Settings fields of payments that the generated registry files don't have
 * (or have with a type or options that don't fit), added through
 * yalla_exams_exam_settings and yalla_exams_general_settings. Only WP6 keys.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

defined( 'ABSPATH' ) || exit;

final class Fields {

	/** The four ways access can last. */
	public static function terms( $with_default = false ) {
		$t = array(
			'lifetime' => __( 'For good', 'yalla-exams' ),
			'onetime'  => __( 'One attempt', 'yalla-exams' ),
			'period'   => __( 'For a period', 'yalla-exams' ),
			'count'    => __( 'A number of attempts', 'yalla-exams' ),
		);
		return $with_default ? array( 'default' => __( 'As each payment method is set', 'yalla-exams' ) ) + $t : $t;
	}

	public static function units() {
		return array(
			'day'   => __( 'Days', 'yalla-exams' ),
			'week'  => __( 'Weeks', 'yalla-exams' ),
			'month' => __( 'Months', 'yalla-exams' ),
			'year'  => __( 'Years', 'yalla-exams' ),
		);
	}

	/**
	 * yalla_exams_exam_settings.
	 *
	 * @param array $f key => field.
	 * @return array
	 */
	public static function exam( $f ) {
		$pay  = __( 'Payments', 'yalla-exams' );
		$base = array(
			'tab'   => 'integrations',
			'group' => $pay,
			'owner' => 'WP6',
		);
		$same = __( 'Same as the exam', 'yalla-exams' );

		$f['price']               = array_merge(
			(array) ( $f['price'] ?? array() ),
			$base,
			array(
				'type'  => 'number',
				'min'   => 0,
				'step'  => 0.01,
				'label' => __( 'Price', 'yalla-exams' ),
				'help'  => __( 'Used by every payment method that has no amount of its own.', 'yalla-exams' ),
				'addon' => 'payments',
			)
		);
		$f['currency']            = array_merge(
			(array) ( $f['currency'] ?? array() ),
			$base,
			array(
				'type'    => 'select',
				'default' => '',
				'label'   => __( 'Currency', 'yalla-exams' ),
				/* translators: %s: currency code */
				'options' => Money::options( sprintf( __( 'Site currency (%s)', 'yalla-exams' ), Money::site_currency() ) ),
				'addon'   => 'payments',
			)
		);
		$f['payment_terms']       = array_merge(
			(array) ( $f['payment_terms'] ?? array() ),
			$base,
			array(
				'type'    => 'select',
				'default' => 'default',
				'label'   => __( 'Access after paying', 'yalla-exams' ),
				'options' => self::terms( true ),
				'addon'   => 'payments',
			)
		);
		$f['payment_period']      = $base + array(
			'type'    => 'number',
			'default' => 1,
			'min'     => 1,
			'max'     => 1000,
			'label'   => __( 'Period length', 'yalla-exams' ),
			'show_if' => array( 'payment_terms' => 'period' ),
			'addon'   => 'payments',
		);
		$f['payment_period_unit'] = $base + array(
			'type'    => 'seg',
			'default' => 'month',
			'label'   => __( 'Period unit', 'yalla-exams' ),
			'options' => self::units(),
			'show_if' => array( 'payment_terms' => 'period' ),
			'addon'   => 'payments',
		);
		$f['payment_attempts']    = $base + array(
			'type'    => 'number',
			'default' => 1,
			'min'     => 1,
			'max'     => 1000,
			'label'   => __( 'Attempts per payment', 'yalla-exams' ),
			'show_if' => array( 'payment_terms' => 'count' ),
			'addon'   => 'payments',
		);
		// The three gateways: an amount (0 = the exam price) and a currency ('' = the exam's).
		foreach ( array(
			'paypal'   => 'PayPal',
			'stripe'   => 'Stripe',
			'razorpay' => 'Razorpay',
		) as $g => $name ) {
			$cur_opts = Money::options( $same );
			if ( 'paypal' === $g ) {
				$cur_opts = array_intersect_key( $cur_opts, array_flip( array_merge( array( '' ), Gateway_Paypal::CURRENCIES ) ) );
			}
			$f[ $g . '_on' ]                 = array_merge(
				(array) ( $f[ $g . '_on' ] ?? array() ),
				$base,
				array(
					'type'    => 'toggle',
					'default' => false,
					/* translators: %s: PayPal, Stripe or Razorpay */
					'label'   => sprintf( __( 'Take payment with %s', 'yalla-exams' ), $name ),
					'addon'   => $g,
				)
			);
			$f[ 'exam_' . $g . '_amount' ]   = array_merge(
				(array) ( $f[ 'exam_' . $g . '_amount' ] ?? array() ),
				$base,
				array(
					'type'    => 'number',
					'default' => 0,
					'min'     => 0,
					'step'    => 0.01,
					/* translators: %s: PayPal, Stripe or Razorpay */
					'label'   => sprintf( __( '%s amount', 'yalla-exams' ), $name ),
					'help'    => __( '0 uses the exam price.', 'yalla-exams' ),
					'show_if' => array( $g . '_on' => true ),
					'addon'   => $g,
				)
			);
			$f[ 'exam_' . $g . '_currency' ] = array_merge(
				(array) ( $f[ 'exam_' . $g . '_currency' ] ?? array() ),
				$base,
				array(
					'type'    => 'select',
					'default' => '',
					/* translators: %s: PayPal, Stripe or Razorpay */
					'label'   => sprintf( __( '%s currency', 'yalla-exams' ), $name ),
					'options' => $cur_opts,
					'show_if' => array( $g . '_on' => true ),
					'addon'   => $g,
				)
			);
			$f[ 'exam_' . $g . '_message' ]  = array_merge(
				(array) ( $f[ 'exam_' . $g . '_message' ] ?? array() ),
				$base,
				array(
					'type'    => 'textarea',
					'default' => '',
					/* translators: %s: PayPal, Stripe or Razorpay */
					'label'   => sprintf( __( 'Note next to the %s button', 'yalla-exams' ), $name ),
					'show_if' => array( $g . '_on' => true ),
					'addon'   => $g,
				)
			);
		}
		// WooCommerce: the product, and products to suggest by score.
		$f['exam_woocommerce_list'] = array_merge(
			(array) ( $f['exam_woocommerce_list'] ?? array() ),
			$base,
			array(
				'type'   => 'list',
				'fields' => array(
					'min'     => 'number',
					'max'     => 'number',
					'product' => 'number',
				),
				'help'   => __( 'Shown with the variable {recommended_products} in the result messages.', 'yalla-exams' ),
			)
		);
		$f['edd_purchased_access']  = array_merge(
			(array) ( $f['edd_purchased_access'] ?? array() ),
			$base,
			array(
				'type'  => 'number',
				'min'   => 0,
				'label' => __( 'Easy Digital Downloads download', 'yalla-exams' ),
				'help'  => __( 'People who bought this download can take the exam.', 'yalla-exams' ),
			)
		);
		foreach ( array( 'exam_woocommerce_message', 'exam_woocommerce_processing_message' ) as $k ) {
			if ( isset( $f[ $k ] ) ) {
				$f[ $k ]['type'] = 'textarea';
			}
		}
		return $f;
	}

	/**
	 * yalla_exams_general_settings.
	 *
	 * @param array $f key => field.
	 * @return array
	 */
	public static function general( $f ) {
		$base                  = array(
			'tab'   => 'integrations',
			'owner' => 'WP6',
		);
		$f['payment_currency'] = $base + array(
			'type'    => 'select',
			'default' => '',
			'group'   => __( 'Payments', 'yalla-exams' ),
			'label'   => __( 'Currency for exam prices', 'yalla-exams' ),
			'options' => Money::options( __( 'The shop’s currency', 'yalla-exams' ) ),
		);
		// PayPal.
		$f['paypal_secret']     = $base + array(
			'type'    => 'secret',
			'secret'  => true,
			'default' => '',
			'group'   => 'PayPal',
			'label'   => __( 'Secret', 'yalla-exams' ),
		);
		$f['paypal_mode']       = $base + array(
			'type'    => 'seg',
			'default' => 'live',
			'group'   => 'PayPal',
			'label'   => __( 'Mode', 'yalla-exams' ),
			'options' => array(
				'live'    => __( 'Live', 'yalla-exams' ),
				'sandbox' => __( 'Sandbox', 'yalla-exams' ),
			),
		);
		$f['paypal_webhook_id'] = $base + array(
			'type'    => 'text',
			'default' => '',
			'group'   => 'PayPal',
			'label'   => __( 'Webhook ID', 'yalla-exams' ),
			'help'    => __( 'From the webhook you add in your PayPal app. Refunds and late payments arrive through it.', 'yalla-exams' ),
		);
		// Stripe.
		$f['stripe_webhook_secret'] = $base + array(
			'type'    => 'secret',
			'secret'  => true,
			'default' => '',
			'group'   => 'Stripe',
			'label'   => __( 'Webhook signing secret', 'yalla-exams' ),
		);
		// Razorpay.
		$f['razorpay_webhook_secret'] = $base + array(
			'type'    => 'secret',
			'secret'  => true,
			'default' => '',
			'group'   => 'Razorpay',
			'label'   => __( 'Webhook secret', 'yalla-exams' ),
		);
		// Every gateway (and WooCommerce) gets the four terms.
		foreach ( array(
			'paypal'      => 'PayPal',
			'stripe'      => 'Stripe',
			'razorpay'    => 'Razorpay',
			'woocommerce' => 'WooCommerce',
		) as $g => $name ) {
			$f[ $g . '_terms' ]       = array_merge(
				(array) ( $f[ $g . '_terms' ] ?? array() ),
				$base,
				array(
					'type'    => 'select',
					'default' => 'lifetime',
					'group'   => $name,
					'label'   => __( 'Access after paying', 'yalla-exams' ),
					'help'    => __( 'Used by exams set to “As each payment method is set”.', 'yalla-exams' ),
					'options' => self::terms(),
				)
			);
			$f[ $g . '_period' ]      = array_merge(
				(array) ( $f[ $g . '_period' ] ?? array() ),
				$base,
				array(
					'type'    => 'number',
					'default' => 1,
					'min'     => 1,
					'group'   => $name,
					'label'   => __( 'Period length', 'yalla-exams' ),
					'show_if' => array( $g . '_terms' => 'period' ),
				)
			);
			$f[ $g . '_period_unit' ] = array_merge(
				(array) ( $f[ $g . '_period_unit' ] ?? array() ),
				$base,
				array(
					'type'    => 'seg',
					'default' => 'month',
					'group'   => $name,
					'label'   => __( 'Period unit', 'yalla-exams' ),
					'options' => self::units(),
					'show_if' => array( $g . '_terms' => 'period' ),
				)
			);
			$f[ $g . '_attempts' ]    = array_merge(
				(array) ( $f[ $g . '_attempts' ] ?? array() ),
				$base,
				array(
					'type'    => 'number',
					'default' => 1,
					'min'     => 1,
					'group'   => $name,
					'label'   => __( 'Attempts per payment', 'yalla-exams' ),
					'show_if' => array( $g . '_terms' => 'count' ),
				)
			);
		}
		// Stripe Checkout needs no publishable key (no script on our pages).
		unset( $f['stripe_publishable_key'] );
		return $f;
	}
}
