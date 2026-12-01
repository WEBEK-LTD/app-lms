<?php
/**
 * Elementor: instructors.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Instructor cards (the front page and About team section).
 */
class Yalla_Theme_Widget_Instructors extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-instructors';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Instructors', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-person';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Instructors', 'yalla' ) ) );
		$this->heading_controls( yalla_theme_copy( 'instructors_eyebrow' ), yalla_theme_copy( 'instructors_title' ) );
		$this->number_control( 'count', __( 'Number of instructors', 'yalla' ), 4, 24 );
		$this->select_control(
			'variant',
			__( 'Card', 'yalla' ),
			array(
				'photo'   => __( 'Portrait', 'yalla' ),
				'profile' => __( 'Profile with numbers', 'yalla' ),
			),
			'photo'
		);
		$this->text_controls( array( 'button' => array( __( 'Button', 'yalla' ), __( 'Meet all instructors', 'yalla' ) ) ) );
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		$this->part(
			'template-parts/home/instructors',
			array(
				'count'   => max( 1, (int) $s['count'] ),
				'variant' => (string) $s['variant'],
				'eyebrow' => (string) $s['eyebrow'],
				'title'   => $this->txt( $s, 'title' ),
				'button'  => isset( $s['button'] ) ? (string) $s['button'] : '',
				'hid'     => $this->hid(),
			),
			__( 'No instructors yet. Give a user the Instructor role in Yalla LMS.', 'yalla' )
		);
	}
}
