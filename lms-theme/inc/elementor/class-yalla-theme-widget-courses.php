<?php
/**
 * Elementor: course grid.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Course cards from Yalla LMS.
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
		$this->heading_controls( __( 'Courses', 'yalla' ), __( 'Start with a {single course.}', 'yalla' ) );
		$this->number_control( 'count', __( 'Number of courses', 'yalla' ), 3, 24 );
		$this->add_control(
			'columns',
			array(
				'label'   => __( 'Columns', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'default' => '3',
				'options' => array(
					'2' => '2',
					'3' => '3',
					'4' => '4',
				),
			)
		);
		$cats = array( '' => __( 'All categories', 'yalla' ) );
		foreach ( yalla_theme_course_categories( 50 ) as $t ) {
			$cats[ $t->slug ] = $t->name;
		}
		$this->add_control(
			'category',
			array(
				'label'   => __( 'Category', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'default' => '',
				'options' => $cats,
			)
		);
		$this->add_control(
			'order',
			array(
				'label'   => __( 'Order', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'default' => 'popular',
				'options' => array(
					'popular' => __( 'Most enrolled', 'yalla' ),
					'newest'  => __( 'Newest', 'yalla' ),
					'title'   => __( 'Name', 'yalla' ),
				),
			)
		);
		$this->end_controls_section();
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
		echo '<div class="yl-el">';
		$this->heading( $s );
		echo '<div class="yl-grid g' . (int) min( 4, max( 2, (int) $s['columns'] ) ) . '">';
		foreach ( $ids as $id ) {
			get_template_part(
				'template-parts/cards/course',
				null,
				array(
					'id'      => $id,
					'excerpt' => true,
				)
			);
		}
		echo '</div></div>';
	}
}
