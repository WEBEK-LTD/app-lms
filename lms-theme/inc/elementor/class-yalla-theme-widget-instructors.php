<?php
/**
 * Elementor: instructors.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Instructor portraits or profile cards.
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
		$this->heading_controls( __( 'Instructors', 'yalla' ), __( 'Learn from people {who build.}', 'yalla' ) );
		$this->number_control( 'count', __( 'Number of instructors', 'yalla' ), 4, 24 );
		$this->add_control(
			'variant',
			array(
				'label'   => __( 'Card', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'default' => 'photo',
				'options' => array(
					'photo'   => __( 'Portrait', 'yalla' ),
					'profile' => __( 'Profile with numbers', 'yalla' ),
				),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s   = $this->get_settings_for_display();
		$ids = array_slice( yalla_theme_instructor_ids(), 0, max( 1, (int) $s['count'] ) );
		echo '<div class="yl-el">';
		$this->heading( $s );
		echo '<div class="yl-grid ' . ( 'photo' === $s['variant'] ? 'g4' : 'g3' ) . '">';
		foreach ( $ids as $id ) {
			get_template_part(
				'template-parts/cards/instructor',
				null,
				array(
					'id'      => $id,
					'variant' => 'photo' === $s['variant'] ? 'photo' : 'profile',
				)
			);
		}
		echo '</div></div>';
	}
}
