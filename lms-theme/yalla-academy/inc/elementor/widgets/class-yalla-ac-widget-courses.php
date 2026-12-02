<?php
/**
 * Yalla Academy Course slider (Yalla LMS courses).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;

/**
 * Slider of course cards: image, category badge, title, short text, price (with the second currency line).
 */
class Yalla_AC_Widget_Courses extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-courses';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Course slider', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-posts-carousel';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'head', array( 'label' => __( 'Heading', 'yalla' ) ) );
		$this->heading_controls(
			array(
				'kicker' => __( 'COURSES', 'yalla' ),
				'title'  => __( 'Start with a single course.', 'yalla' ),
			)
		);
		$this->end_controls_section();

		$this->start_controls_section( 'query', array( 'label' => __( 'Courses', 'yalla' ) ) );
		$cats  = array( '' => __( 'All categories', 'yalla' ) );
		$terms = taxonomy_exists( 'yl_course_category' ) ? get_terms(
			array(
				'taxonomy'   => 'yl_course_category',
				'hide_empty' => false,
			)
		) : array();
		if ( $terms && ! is_wp_error( $terms ) ) {
			foreach ( $terms as $t ) {
				$cats[ $t->term_id ] = $t->name;
			}
		}
		$this->add_control(
			'cat',
			array(
				'label'    => __( 'Category', 'yalla' ),
				'type'     => Controls_Manager::SELECT2,
				'options'  => $cats,
				'multiple' => true,
			)
		);
		$this->add_control(
			'ids',
			array(
				'label' => __( 'Or pick course IDs (comma separated, keeps your order)', 'yalla' ),
				'type'  => Controls_Manager::TEXT,
			)
		);
		$this->add_control(
			'count',
			array(
				'label'   => __( 'How many', 'yalla' ),
				'type'    => Controls_Manager::NUMBER,
				'default' => 8,
				'min'     => 1,
				'max'     => 24,
			)
		);
		$this->add_control(
			'orderby',
			array(
				'label'   => __( 'Order', 'yalla' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'date',
				'options' => array(
					'date'       => __( 'Newest', 'yalla' ),
					'menu_order' => __( 'Menu order', 'yalla' ),
					'title'      => __( 'Title', 'yalla' ),
					'rand'       => __( 'Random', 'yalla' ),
				),
			)
		);
		$this->add_control(
			'layout',
			array(
				'label'   => __( 'Layout', 'yalla' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'slider',
				'options' => array(
					'slider' => __( 'Slider', 'yalla' ),
					'grid'   => __( 'Grid', 'yalla' ),
				),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		if ( ! function_exists( 'yalla_ac_course_card' ) ) {
			if ( \Elementor\Plugin::$instance->editor->is_edit_mode() ) {
				echo '<p>' . esc_html__( 'Activate Yalla LMS to show courses.', 'yalla' ) . '</p>';
			}
			return;
		}
		$args = array(
			'post_type'           => 'yl_course',
			'post_status'         => 'publish',
			'posts_per_page'      => max( 1, (int) $s['count'] ),
			'orderby'             => $s['orderby'],
			'order'               => 'title' === $s['orderby'] || 'menu_order' === $s['orderby'] ? 'ASC' : 'DESC',
			'ignore_sticky_posts' => true,
			'no_found_rows'       => true,
		);
		$ids  = array_filter( array_map( 'absint', explode( ',', (string) $s['ids'] ) ) );
		if ( $ids ) {
			$args['post__in'] = $ids;
			$args['orderby']  = 'post__in';
		} elseif ( ! empty( $s['cat'] ) ) {
			$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery -- one category, a short list.
				array(
					'taxonomy' => 'yl_course_category',
					'terms'    => array_map( 'absint', (array) $s['cat'] ),
				),
			); // phpcs:ignore WordPress.DB.SlowDBQuery
		}
		$q = new WP_Query( $args );
		if ( ! $q->have_posts() ) {
			return;
		}
		$slider = 'slider' === $s['layout'];
		echo '<div class="yac-w yac-slider"' . ( $slider ? ' data-yac-slider' : '' ) . '>';
		$this->heading( $s, $slider ? $this->arrows() : '' );
		echo $slider ? '<div class="yac-track">' : '<div class="yac-grid3">'; // phpcs:ignore WordPress.Security.EscapeOutput
		while ( $q->have_posts() ) {
			$q->the_post();
			yalla_ac_course_card( get_post() );
		}
		wp_reset_postdata();
		echo '</div></div>';
	}
}
