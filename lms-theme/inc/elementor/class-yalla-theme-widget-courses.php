<?php
/**
 * Elementor: courses.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Course cards from Yalla LMS: the front page's scrolling row, or a grid.
 */
class Yalla_Theme_Widget_Courses extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-courses';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Course grid', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-posts-grid';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Courses', 'yalla' ) ) );
		$this->heading_controls( yalla_theme_copy( 'courses_eyebrow' ), yalla_theme_copy( 'courses_title' ) );
		$this->select_control(
			'layout',
			__( 'Layout', 'yalla' ),
			array(
				''         => __( 'As the theme style', 'yalla' ),
				'scroller' => __( 'Row with arrows', 'yalla' ),
				'grid'     => __( 'Grid', 'yalla' ),
			)
		);
		$this->number_control( 'count', __( 'Number of courses', 'yalla' ), 8, 24 );
		$this->select_control(
			'columns',
			__( 'Columns (grid)', 'yalla' ),
			array(
				'2' => '2',
				'3' => '3',
				'4' => '4',
			),
			'4'
		);
		$cats = array( '' => __( 'All categories', 'yalla' ) );
		foreach ( yalla_theme_course_categories( 50 ) as $t ) {
			$cats[ $t->slug ] = $t->name;
		}
		$this->select_control( 'category', __( 'Category', 'yalla' ), $cats );
		$this->select_control(
			'order',
			__( 'Order', 'yalla' ),
			array(
				'popular' => __( 'Most enrolled', 'yalla' ),
				'newest'  => __( 'Newest', 'yalla' ),
				'title'   => __( 'Name', 'yalla' ),
			),
			'popular'
		);
		$this->text_controls( array( 'button' => array( __( 'Button (grid)', 'yalla' ), __( 'All courses', 'yalla' ) ) ) );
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
		$s     = $this->get_settings_for_display();
		$count = max( 1, (int) $s['count'] );
		if ( 'popular' === $s['order'] && empty( $s['category'] ) ) {
			$ids = yalla_theme_popular_courses( $count );
		} else {
			$args = array(
				'posts_per_page' => $count,
				'orderby'        => 'title' === $s['order'] ? 'title' : 'date',
				'order'          => 'title' === $s['order'] ? 'ASC' : 'DESC',
			);
			if ( ! empty( $s['category'] ) ) {
				$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- one category filter.
					array(
						'taxonomy' => 'yl_course_category',
						'field'    => 'slug',
						'terms'    => sanitize_key( $s['category'] ),
					),
				);
			}
			$ids = yalla_theme_course_ids( $args );
		}
		$args = array(
			'layout'  => isset( $s['layout'] ) ? (string) $s['layout'] : '',
			'ids'     => $ids,
			'columns' => (int) $s['columns'],
			'eyebrow' => (string) $s['eyebrow'],
			'title'   => $this->txt( $s, 'title' ),
			'button'  => (string) $s['button'],
			'hid'     => $this->hid(),
		);
		if ( ! empty( $s['tone'] ) ) {
			$args['band'] = false;
		}
		$this->part( 'template-parts/home/courses', $args, __( 'No courses to show yet.', 'yalla' ) );
	}
}
