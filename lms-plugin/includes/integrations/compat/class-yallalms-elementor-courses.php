<?php
/**
 * Elementor widget: a grid of courses (loaded only when Elementor is active).
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

// phpcs:disable Generic.Files.OneObjectStructurePerFile,WordPress.NamingConventions.ValidClassName,Squiz.Commenting -- Elementor's widget API.

/**
 * A grid of courses.
 */
class YallaLMS_Elementor_Courses extends \Elementor\Widget_Base {

	public function get_name() {
		return 'yalla-courses';
	}

	public function get_title() {
		return __( 'Yalla courses', 'yalla-lms' );
	}

	public function get_icon() {
		return 'eicon-gallery-grid';
	}

	public function get_categories() {
		return array( 'yalla-lms' );
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Courses', 'yalla-lms' ) ) );
		$this->add_control(
			'count',
			array(
				'label'   => __( 'Number of courses', 'yalla-lms' ),
				'type'    => \Elementor\Controls_Manager::NUMBER,
				'min'     => 1,
				'max'     => 24,
				'default' => 6,
			)
		);
		$this->add_control(
			'columns',
			array(
				'label'   => __( 'Columns', 'yalla-lms' ),
				'type'    => \Elementor\Controls_Manager::NUMBER,
				'min'     => 1,
				'max'     => 4,
				'default' => 3,
			)
		);
		$cats = array( '' => __( 'All categories', 'yalla-lms' ) );
		foreach ( get_terms(
			array(
				'taxonomy'   => \YallaLMS\Courses\Post_Types::CATEGORY,
				'hide_empty' => false,
			)
		) as $t ) {
			if ( is_object( $t ) ) {
				$cats[ $t->slug ] = $t->name;
			}
		}
		$this->add_control(
			'category',
			array(
				'label'   => __( 'Category', 'yalla-lms' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'options' => $cats,
				'default' => '',
			)
		);
		$this->add_control(
			'order',
			array(
				'label'   => __( 'Order', 'yalla-lms' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'options' => array(
					'newest'  => __( 'Newest', 'yalla-lms' ),
					'popular' => __( 'Most students', 'yalla-lms' ),
					'title'   => __( 'Title', 'yalla-lms' ),
				),
				'default' => 'newest',
			)
		);
		$this->end_controls_section();
	}

	protected function render() {
		echo \YallaLMS\Integrations\Compat\Course_Grid::html( (array) $this->get_settings_for_display() ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in html().
	}
}
