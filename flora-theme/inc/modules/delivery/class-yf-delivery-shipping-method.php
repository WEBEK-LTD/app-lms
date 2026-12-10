<?php
/**
 * The "Flora delivery" shipping method.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Prices delivery from the theme's zones, slots and special days.
 */
class YF_Delivery_Shipping_Method extends WC_Shipping_Method {

	/**
	 * Constructor.
	 *
	 * @param int $instance_id Instance id.
	 */
	public function __construct( $instance_id = 0 ) {
		$this->id                 = 'yf_delivery';
		$this->instance_id        = absint( $instance_id );
		$this->method_title       = __( 'Flora delivery', 'yalla-flora' );
		$this->method_description = __( 'Prices delivery from Flora Admin › Delivery: the zone’s price (free over its threshold), the time slot’s fee and the special day’s fee.', 'yalla-flora' );
		$this->supports           = array( 'shipping-zones', 'instance-settings', 'instance-settings-modal' );
		$this->init();
	}

	/**
	 * Settings.
	 */
	public function init() {
		$this->instance_form_fields = array(
			'title'      => array(
				'title'   => __( 'Title', 'yalla-flora' ),
				'type'    => 'text',
				'default' => __( 'Delivery', 'yalla-flora' ),
			),
			'tax_status' => array(
				'title'   => __( 'Tax status', 'yalla-flora' ),
				'type'    => 'select',
				'class'   => 'wc-enhanced-select',
				'default' => 'none',
				'options' => array(
					'taxable' => __( 'Taxable', 'yalla-flora' ),
					'none'    => _x( 'None', 'Tax status', 'yalla-flora' ),
				),
			),
		);
		$this->title      = $this->get_option( 'title', __( 'Delivery', 'yalla-flora' ) );
		$this->tax_status = $this->get_option( 'tax_status', 'none' );
		add_action( 'woocommerce_update_options_shipping_' . $this->id, array( $this, 'process_admin_options' ) );
	}

	/**
	 * Is this method available? Only while the theme's delivery is on.
	 *
	 * @param array $package Package.
	 * @return bool
	 */
	public function is_available( $package ) {
		return yf_delivery_on() && parent::is_available( $package );
	}

	/**
	 * Calculates the rate.
	 *
	 * @param array $package Package.
	 */
	public function calculate_shipping( $package = array() ) {
		$rate = yf_delivery_build_rate( (array) $package, $this->get_rate_id(), $this->title, $this->instance_id );
		$meta = array();
		foreach ( $rate->get_meta_data() as $k => $v ) {
			$meta[ $k ] = $v;
		}
		$this->add_rate(
			array(
				'id'        => $this->get_rate_id(),
				'label'     => $rate->get_label(),
				'cost'      => $rate->get_cost(),
				'meta_data' => $meta,
				'package'   => $package,
			)
		);
	}
}
