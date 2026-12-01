<?php
/**
 * Elementor: shop products.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Products from WooCommerce, as on the front page.
 */
class Yalla_Theme_Widget_Shop extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-shop';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Shop products', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-products';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Shop', 'yalla' ) ) );
		$this->heading_controls( yalla_theme_copy( 'shop_eyebrow' ), yalla_theme_copy( 'shop_title' ) );
		$this->text_controls( array( 'lead' => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'shop_lead' ), \Elementor\Controls_Manager::TEXTAREA ) ) );
		$this->number_control( 'count', __( 'Number of products', 'yalla' ), 4, 12 );
		$this->select_control(
			'orderby',
			__( 'Order', 'yalla' ),
			array(
				'popularity' => __( 'Best selling', 'yalla' ),
				'date'       => __( 'Newest', 'yalla' ),
				'rating'     => __( 'Top rated', 'yalla' ),
				'price'      => __( 'Price, low to high', 'yalla' ),
			),
			'popularity'
		);
		$cats = array( '' => __( 'All categories', 'yalla' ) );
		if ( taxonomy_exists( 'product_cat' ) ) {
			$terms = get_terms(
				array(
					'taxonomy' => 'product_cat',
					'number'   => 50,
				)
			);
			foreach ( is_array( $terms ) ? $terms : array() as $t ) {
				$cats[ $t->slug ] = $t->name;
			}
		}
		$this->select_control( 'category', __( 'Category', 'yalla' ), $cats );
		$this->text_controls( array( 'button' => array( __( 'Button', 'yalla' ), __( 'Visit the shop', 'yalla' ) ) ) );
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		if ( ! function_exists( 'wc_get_products' ) ) {
			$this->note( __( 'Activate WooCommerce to show products here.', 'yalla' ) );
			return;
		}
		$s = $this->get_settings_for_display();
		$this->part(
			'template-parts/home/shop',
			array(
				'count'    => max( 1, (int) $s['count'] ),
				'orderby'  => (string) $s['orderby'],
				'category' => (string) $s['category'],
				'eyebrow'  => (string) $s['eyebrow'],
				'title'    => $this->txt( $s, 'title' ),
				'lead'     => (string) $s['lead'],
				'button'   => (string) $s['button'],
				'hid'      => $this->hid(),
			),
			__( 'No products in the shop yet.', 'yalla' )
		);
	}
}
