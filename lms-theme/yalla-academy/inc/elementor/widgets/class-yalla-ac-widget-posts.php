<?php
/**
 * Yalla Academy Latest articles.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;

/**
 * Article cards from the journal.
 */
class Yalla_AC_Widget_Posts extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-posts';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Latest articles', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-post-list';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'head', array( 'label' => __( 'Heading', 'yalla' ) ) );
		$this->heading_controls(
			array(
				'kicker' => __( 'THE JOURNAL', 'yalla' ),
				'title'  => __( 'Notes from the studio.', 'yalla' ),
			)
		);
		$this->add_control(
			'link_text',
			array(
				'label'   => __( 'Link text', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'All articles', 'yalla' ),
			)
		);
		$this->end_controls_section();

		$this->start_controls_section( 'query', array( 'label' => __( 'Articles', 'yalla' ) ) );
		$cats = array();
		foreach ( get_categories( array( 'hide_empty' => false ) ) as $c ) {
			$cats[ $c->term_id ] = $c->name;
		}
		$this->add_control(
			'cat',
			array(
				'label'    => __( 'Categories', 'yalla' ),
				'type'     => Controls_Manager::SELECT2,
				'options'  => $cats,
				'multiple' => true,
			)
		);
		$this->add_control(
			'count',
			array(
				'label'   => __( 'How many', 'yalla' ),
				'type'    => Controls_Manager::NUMBER,
				'default' => 3,
				'min'     => 1,
				'max'     => 12,
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		$q = new WP_Query(
			array(
				'posts_per_page'      => max( 1, (int) $s['count'] ),
				'category__in'        => array_map( 'absint', (array) $s['cat'] ),
				'ignore_sticky_posts' => true,
				'no_found_rows'       => true,
			)
		);
		if ( ! $q->have_posts() ) {
			return;
		}
		$right = '';
		if ( $s['link_text'] ) {
			$blog  = (int) get_option( 'page_for_posts' );
			$right = '<a class="yac-link" href="' . esc_url( $blog ? get_permalink( $blog ) : home_url( '/' ) ) . '">' . esc_html( $s['link_text'] ) . ' ' . yalla_ac_icon( 'arrow', 16 ) . '</a>';
		}
		echo '<div class="yac-w">';
		$this->heading( $s, $right );
		echo '<div class="yac-grid3">';
		while ( $q->have_posts() ) {
			$q->the_post();
			yalla_ac_part( 'template-parts/post-card' );
		}
		wp_reset_postdata();
		echo '</div></div>';
	}
}
