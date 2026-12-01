<?php
/**
 * Elementor: contact details and form.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The Contact page's blocks: ways to reach you, the form, address and hours.
 */
class Yalla_Theme_Widget_Contact extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-contact';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Contact details and form', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-form-horizontal';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Form', 'yalla' ) ) );
		$this->text_controls(
			array(
				'form_eyebrow' => array( __( 'Eyebrow', 'yalla' ), __( 'Send a message', 'yalla' ) ),
				'form_title'   => array( __( 'Heading', 'yalla' ), __( 'Write to {us.}', 'yalla' ), \Elementor\Controls_Manager::TEXT, $this->accent_help() ),
				'form'         => array( __( 'Form shortcode', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, __( 'Your form plugin’s shortcode. Empty: the form from the Customizer.', 'yalla' ) ),
				'text'         => array( __( 'Text above the form', 'yalla' ), '', \Elementor\Controls_Manager::WYSIWYG ),
			)
		);
		$this->end_controls_section();
		$this->start_controls_section( 'details', array( 'label' => __( 'Contact details', 'yalla' ) ) );
		foreach ( array(
			'ways' => __( 'WhatsApp, phone and email cards', 'yalla' ),
			'side' => __( 'Address and opening hours', 'yalla' ),
		) as $id => $label ) {
			$this->add_control(
				$id,
				array(
					'label'   => $label,
					'type'    => \Elementor\Controls_Manager::SWITCHER,
					'default' => 'yes',
				)
			);
		}
		$help = __( 'Empty: from Appearance › Customize › Yalla theme › Contact details.', 'yalla' );
		$this->text_controls(
			array(
				'whatsapp' => array( __( 'WhatsApp number', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, $help ),
				'phone'    => array( __( 'Phone', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, $help ),
				'email'    => array( __( 'Email', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, $help ),
				'address'  => array( __( 'Address', 'yalla' ), '', \Elementor\Controls_Manager::TEXTAREA, $help ),
				'map'      => array( __( 'Map link', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, $help ),
				'hours'    => array( __( 'Opening hours, one per line (Day: hours)', 'yalla' ), '', \Elementor\Controls_Manager::TEXTAREA, $help ),
			)
		);
		$this->end_controls_section();
		$this->style_controls( false );
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s    = $this->get_settings_for_display();
		$args = array(
			'ways'         => 'yes' === $s['ways'],
			'side'         => 'yes' === $s['side'],
			'form_eyebrow' => (string) $s['form_eyebrow'],
			'form_title'   => $this->txt( $s, 'form_title' ),
			'content'      => wp_kses_post( wpautop( (string) $s['text'] ) ),
		);
		foreach ( array( 'whatsapp', 'phone', 'email', 'address', 'map', 'hours', 'form' ) as $key ) {
			if ( '' !== trim( (string) $s[ $key ] ) ) {
				$args[ $key ] = (string) $s[ $key ];
			}
		}
		$this->part( 'template-parts/page/contact', $args );
	}
}
