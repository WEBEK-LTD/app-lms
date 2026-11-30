<?php
/**
 * Elementor: numbers.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Site numbers (courses, students, rating) or your own.
 */
class Yalla_Theme_Widget_Stats extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-stats';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Numbers', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-counter';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Numbers', 'yalla' ) ) );
		$this->heading_controls( __( 'In numbers', 'yalla' ), __( 'The academy {today.}', 'yalla' ) );
		$rep = new \Elementor\Repeater();
		$rep->add_control(
			'value',
			array(
				'label' => __( 'Number', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::TEXT,
			)
		);
		$rep->add_control(
			'label',
			array(
				'label' => __( 'Label', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::TEXT,
			)
		);
		$this->add_control(
			'items',
			array(
				'label'       => __( 'Your own numbers (empty: from your courses)', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $rep->get_controls(),
				'default'     => array(),
				'title_field' => '{{{ value }}} {{{ label }}}',
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$items = array();
		foreach ( (array) $s['items'] as $it ) {
			if ( '' !== trim( (string) $it['value'] ) ) {
				$items[] = array( (string) $it['value'], (string) $it['label'] );
			}
		}
		if ( ! $items && yalla_theme_lms() ) {
			$items = yalla_theme_hero_stats();
		}
		if ( ! $items ) {
			return;
		}
		echo '<div class="yl-el">';
		$this->heading( $s );
		echo '<dl class="yl-numbers yl-panel-card">';
		foreach ( $items as $it ) {
			echo '<div><dt>' . esc_html( $it[1] ) . '</dt><dd>' . esc_html( $it[0] ) . '</dd></div>';
		}
		echo '</dl></div>';
	}
}
