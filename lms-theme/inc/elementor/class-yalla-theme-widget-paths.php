<?php
/**
 * Elementor: learning paths.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The front page's learning paths: tabs with one path at a time, or cards.
 */
class Yalla_Theme_Widget_Paths extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-paths';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Learning paths', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-tabs';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Learning paths', 'yalla' ) ) );
		$this->heading_controls( yalla_theme_copy( 'paths_eyebrow' ), yalla_theme_copy( 'paths_title' ) );
		$this->text_controls( array( 'lead' => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'paths_lead' ), \Elementor\Controls_Manager::TEXTAREA ) ) );
		$this->select_control(
			'layout',
			__( 'Layout', 'yalla' ),
			array(
				''      => __( 'As the theme style', 'yalla' ),
				'tabs'  => __( 'Tabs, one path at a time', 'yalla' ),
				'cards' => __( 'Cards', 'yalla' ),
			)
		);
		$this->number_control( 'count', __( 'Number of paths', 'yalla' ), 4, 12 );
		$this->text_controls( array( 'button' => array( __( 'Button (cards)', 'yalla' ), __( 'All paths', 'yalla' ) ) ) );
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		$this->part(
			'template-parts/home/paths',
			array(
				'layout'  => (string) $s['layout'],
				'count'   => max( 1, (int) $s['count'] ),
				'eyebrow' => (string) $s['eyebrow'],
				'title'   => $this->txt( $s, 'title' ),
				'lead'    => (string) $s['lead'],
				'button'  => (string) $s['button'],
				'hid'     => $this->hid(),
				'uid'     => $this->get_id() . '-',
			),
			__( 'No learning paths yet. Add one in Paths › Add New.', 'yalla' )
		);
	}
}
