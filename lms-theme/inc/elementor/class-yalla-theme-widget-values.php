<?php
/**
 * Elementor: about, values.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Values as numbered cards.
 */
class Yalla_Theme_Widget_Values extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-values';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'About: values', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-number-field';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$d = yalla_theme_starter_values();
		$this->start_controls_section( 'content', array( 'label' => __( 'Values', 'yalla' ) ) );
		$this->heading_controls( '', $d['title'] );
		$rep = new \Elementor\Repeater();
		$rep->add_control(
			'title',
			array(
				'label'       => __( 'Title', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'label_block' => true,
			)
		);
		$rep->add_control(
			'text',
			array(
				'label' => __( 'Text', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::TEXTAREA,
			)
		);
		$items = array();
		foreach ( $d['items'] as $v ) {
			$items[] = array(
				'title' => $v[0],
				'text'  => $v[1],
			);
		}
		$this->add_control(
			'items',
			array(
				'label'       => __( 'Values', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $rep->get_controls(),
				'default'     => $items,
				'title_field' => '{{{ title }}}',
			)
		);
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$items = array();
		foreach ( (array) $s['items'] as $v ) {
			if ( '' !== trim( (string) $v['title'] ) ) {
				$items[] = array( (string) $v['title'], (string) $v['text'] );
			}
		}
		$this->part(
			'template-parts/page/values',
			array(
				'eyebrow' => (string) $s['eyebrow'],
				'title'   => $this->txt( $s, 'title' ),
				'items'   => $items,
				'hid'     => $this->hid(),
			),
			__( 'Add values in the panel.', 'yalla' )
		);
	}
}
