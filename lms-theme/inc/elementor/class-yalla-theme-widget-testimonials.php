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
		$this->heading_controls( __( 'Students', 'yalla' ), __( 'Our graduates {say it best.}', 'yalla' ) );
		$this->number_control( 'count', __( 'Number of reviews', 'yalla' ), 3, 12 );
		$this->number_control( 'min', __( 'Minimum stars', 'yalla' ), 4, 5 );
		$this->end_controls_section();
	}

	/**
	 * Output.
	 */
	protected function render() {
		if ( $this->needs_lms() ) {
			return;
		}
		$s       = $this->get_settings_for_display();
		$reviews = yalla_theme_reviews( max( 1, (int) $s['count'] ), max( 1, min( 5, (int) $s['min'] ) ) );
		echo '<div class="yl-el">';
		$this->heading( $s );
		echo '<div class="yl-grid g3">';
		foreach ( $reviews as $r ) {
			get_template_part( 'template-parts/cards/review', null, array( 'review' => $r ) );
		}
		echo '</div></div>';
	}
}
