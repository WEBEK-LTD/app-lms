<?php
/**
 * Yalla Academy Call-to-action band.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;

/**
 * Navy rounded band with title and two buttons.
 */
class Yalla_AC_Widget_CTA extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-cta';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Call to action', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-call-to-action';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Content', 'yalla' ) ) );
		$this->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Ready to build', 'yalla' ),
			)
		);
		$this->add_control(
			'highlight',
			array(
				'label'   => __( 'Title (blue part)', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'your app?', 'yalla' ),
			)
		);
		$this->add_control(
			'text',
			array(
				'label'   => __( 'Text', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'default' => __( 'Start with a free course, or talk to us and we will help you choose.', 'yalla' ),
			)
		);
		$this->add_control(
			'btn1_text',
			array(
				'label'   => __( 'Red button', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Start a course', 'yalla' ),
			)
		);
		$this->add_control(
			'btn1_link',
			array(
				'label' => __( 'Red button link', 'yalla' ),
				'type'  => Controls_Manager::URL,
			)
		);
		$this->add_control(
			'btn2_text',
			array(
				'label'   => __( 'Outline button', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Talk to the team', 'yalla' ),
			)
		);
		$this->add_control(
			'btn2_link',
			array(
				'label' => __( 'Outline button link', 'yalla' ),
				'type'  => Controls_Manager::URL,
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		echo '<div class="yac-w"><div class="yac-cta"><div><h2 class="yac-cta__title">' . esc_html( $s['title'] ) . ( $s['highlight'] ? ' <span class="yac-hl">' . esc_html( $s['highlight'] ) . '</span>' : '' ) . '</h2>';
		if ( $s['text'] ) {
			echo '<p class="yac-cta__text">' . esc_html( $s['text'] ) . '</p>';
		}
		echo '</div><div class="yac-btnrow">';
		$this->button( $s['btn1_link'], $s['btn1_text'], 'yac-btn yac-btn--red yac-btn--lg' );
		$this->button( $s['btn2_link'], $s['btn2_text'], 'yac-btn yac-btn--ghost-light yac-btn--lg' );
		echo '</div></div></div>';
	}
}
