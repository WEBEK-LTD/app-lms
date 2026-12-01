<?php
/**
 * Elementor: testimonials.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Approved course reviews.
 */
class Yalla_Theme_Widget_Testimonials extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-testimonials';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Testimonials', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-testimonial';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Testimonials', 'yalla' ) ) );
		$this->heading_controls( yalla_theme_copy( 'testimonials_eyebrow' ), yalla_theme_copy( 'testimonials_title' ) );
		$this->number_control( 'count', __( 'Number of reviews', 'yalla' ), 3, 12 );
		$this->number_control( 'min', __( 'Minimum stars', 'yalla' ), 4, 5 );
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		if ( $this->needs_lms() ) {
			return;
		}
		$s = $this->get_settings_for_display();
		$this->part(
			'template-parts/home/testimonials',
			array(
				'count'   => max( 1, (int) $s['count'] ),
				'min'     => max( 1, min( 5, (int) $s['min'] ) ),
				'eyebrow' => (string) $s['eyebrow'],
				'title'   => $this->txt( $s, 'title' ),
				'hid'     => $this->hid(),
			),
			__( 'No approved reviews yet.', 'yalla' )
		);
	}
}
