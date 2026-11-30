<?php
/**
 * Elementor: course categories.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Course category cards with counts.
 */
class Yalla_Theme_Widget_Categories extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-course-categories';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Course categories', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-gallery-grid';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Categories', 'yalla' ) ) );
		$this->heading_controls( '', __( 'Browse by subject', 'yalla' ) );
		$this->number_control( 'count', __( 'Number of categories', 'yalla' ), 6, 24 );
		$this->end_controls_section();
	}

	/**
	 * Output.
	 */
	protected function render() {
		if ( $this->needs_lms() ) {
			return;
		}
		$s = $this->get_settings_for_display();
		echo '<div class="yl-el">';
		$this->heading( $s );
		echo '<nav class="yl-catcards" aria-label="' . esc_attr__( 'Course categories', 'yalla' ) . '">';
		foreach ( yalla_theme_course_categories( max( 1, (int) $s['count'] ) ) as $t ) {
			$img = (int) get_term_meta( $t->term_id, 'thumbnail_id', true );
			echo '<a class="yl-catcard yl-tile" href="' . esc_url( get_term_link( $t ) ) . '">';
			echo $img ? '<span class="yl-media">' . wp_get_attachment_image( $img, 'yalla-card', false, array( 'alt' => '' ) ) . '</span>' : '<span class="yl-media yl-tone t' . (int) yalla_theme_tone( $t->term_id ) . '" aria-hidden="true"></span>';
			/* translators: %d: courses */
			echo '<b>' . esc_html( $t->name ) . '</b><span>' . esc_html( sprintf( _n( '%d course', '%d courses', $t->count, 'yalla' ), $t->count ) ) . '</span></a>';
		}
		echo '</nav></div>';
	}
}
