<?php
/**
 * Yalla Academy Product slider (WooCommerce).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;

/**
 * Product cards in a slider or grid.
 */
class Yalla_AC_Widget_Products extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-products';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Product slider', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-products';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'head', array( 'label' => __( 'Heading', 'yalla' ) ) );
		$this->heading_controls(
			array(
				'kicker'    => __( 'ACADEMY STORE', 'yalla' ),
				'title'     => __( 'Courses &', 'yalla' ),
				'title_dim' => __( 'bundles.', 'yalla' ),
			)
		);
		$this->end_controls_section();

		$this->start_controls_section( 'query', array( 'label' => __( 'Products', 'yalla' ) ) );
		$cats  = array();
		$terms = taxonomy_exists( 'product_cat' ) ? get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'hide_empty' => false,
			)
		) : array();
		if ( $terms && ! is_wp_error( $terms ) ) {
			foreach ( $terms as $t ) {
				$cats[ $t->slug ] = $t->name;
			}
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
					'popularity' => __( 'Best selling', 'yalla' ),
					'menu_order' => __( 'Menu order', 'yalla' ),
					'price'      => __( 'Price', 'yalla' ),
					'rand'       => __( 'Random', 'yalla' ),
				),
			)
		);
		$this->add_control(
			'featured',
			array(
				'label' => __( 'Featured products only', 'yalla' ),
				'type'  => Controls_Manager::SWITCHER,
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
		$this->add_control(
			'link_text',
			array(
				'label'   => __( 'Store link text', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Visit the store', 'yalla' ),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		if ( ! function_exists( 'wc_get_products' ) || ! function_exists( 'yalla_ac_product_card' ) ) {
			return;
		}
		$s    = $this->get_settings_for_display();
		$args = array(
			'status'     => 'publish',
			'limit'      => max( 1, (int) $s['count'] ),
			'orderby'    => 'popularity' === $s['orderby'] ? 'popularity' : $s['orderby'],
			'order'      => 'price' === $s['orderby'] || 'menu_order' === $s['orderby'] ? 'ASC' : 'DESC',
			'visibility' => 'catalog',
		);
		if ( 'popularity' === $s['orderby'] ) {
			$args['orderby']  = 'meta_value_num';
			$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery
		}
		if ( ! empty( $s['cat'] ) ) {
			$args['category'] = (array) $s['cat'];
		}
		if ( 'yes' === $s['featured'] ) {
			$args['featured'] = true;
		}
		$products = wc_get_products( $args );
		if ( ! $products ) {
			return;
		}
		$slider = 'slider' === $s['layout'];
		$right  = '';
		if ( $s['link_text'] || $slider ) {
			$right = '<div class="yac-btnrow">';
			if ( $s['link_text'] ) {
				$right .= '<a class="yac-link" href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '">' . esc_html( $s['link_text'] ) . ' ' . yalla_ac_icon( 'arrow', 16 ) . '</a>';
			}
			$right .= $slider ? $this->arrows() : '';
			$right .= '</div>';
		}
		echo '<div class="yac-w yac-slider"' . ( $slider ? ' data-yac-slider' : '' ) . '>';
		$this->heading( $s, $right );
		echo $slider ? '<div class="yac-track yac-track--4">' : '<div class="yac-grid4">'; // phpcs:ignore WordPress.Security.EscapeOutput
		foreach ( $products as $product ) {
			yalla_ac_product_card( $product );
		}
		echo '</div></div>';
	}
}
