<?php
/**
 * Elementor: numbers.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The academy in numbers (About).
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
		$this->add_control(
			'instructors',
			array(
				'label'   => __( 'Add the number of instructors', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SWITCHER,
				'default' => 'yes',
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
		foreach ( (array) $s['items'] as $it ) {
			if ( '' !== trim( (string) $it['value'] ) ) {
				$items[] = array( (string) $it['value'], (string) $it['label'] );
			}
		}
		$this->part(
			'template-parts/page/numbers',
			array(
				'items'       => $items,
				'instructors' => isset( $s['instructors'] ) && 'yes' === $s['instructors'],
				'eyebrow'     => (string) $s['eyebrow'],
				'title'       => $this->txt( $s, 'title' ),
				'hid'         => $this->hid(),
			),
			__( 'Add your own numbers, or activate Yalla LMS to count your courses.', 'yalla' )
		);
	}
}
