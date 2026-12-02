<?php
/**
 * Yalla Academy App badges.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * App Store / Google Play badges (links come from Customizer → Yalla Academy → Mobile app links).
 */
class Yalla_AC_Widget_Apps extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-apps';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy App badges', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-apps';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Content', 'yalla' ) ) );
		$this->add_control(
			'note',
			array(
				'type' => \Elementor\Controls_Manager::RAW_HTML,
				'raw'  => esc_html__( 'Set the store links in Appearance → Customize → Yalla Academy → Mobile app links.', 'yalla' ),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		echo '<div class="yac-w yac-apps-widget">';
		yalla_ac_part( 'template-parts/app-badges' );
		echo '</div>';
	}
}
