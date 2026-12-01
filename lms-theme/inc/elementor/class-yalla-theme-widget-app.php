<?php
/**
 * Elementor: app download.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The app banner with the store links.
 */
class Yalla_Theme_Widget_App extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-app';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'App download', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-device-mobile';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'App download', 'yalla' ) ) );
		$this->text_controls(
			array(
				'title'   => array( __( 'Heading', 'yalla' ), yalla_theme_copy( 'app_title' ), \Elementor\Controls_Manager::TEXT, $this->accent_help() ),
				'lead'    => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'app_lead' ), \Elementor\Controls_Manager::TEXTAREA ),
				'ios'     => array( __( 'App Store link', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, __( 'Empty: the link from the Customizer.', 'yalla' ) ),
				'android' => array( __( 'Google Play link', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, __( 'Empty: the link from the Customizer.', 'yalla' ) ),
			)
		);
		$this->end_controls_section();
		$this->style_controls( false );
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		$this->part(
			'template-parts/home/app',
			array(
				'title'   => $this->txt( $s, 'title' ),
				'lead'    => (string) $s['lead'],
				'ios'     => esc_url_raw( (string) $s['ios'] ),
				'android' => esc_url_raw( (string) $s['android'] ),
			),
			__( 'Add an App Store or Google Play link here or in the Customizer.', 'yalla' )
		);
	}
}
