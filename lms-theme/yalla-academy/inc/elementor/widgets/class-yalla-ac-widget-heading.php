<?php
/**
 * Yalla Academy Section heading.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;

/**
 * Kicker + big title (+ grey part) + text + optional link.
 */
class Yalla_AC_Widget_Heading extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-heading';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Heading', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-heading';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Content', 'yalla' ) ) );
		$this->heading_controls(
			array(
				'kicker'    => __( 'WHY THE ACADEMY', 'yalla' ),
				'title'     => __( 'Learn it the way', 'yalla' ),
				'title_dim' => __( 'you will use it.', 'yalla' ),
			)
		);
		$this->add_control(
			'tag',
			array(
				'label'   => __( 'HTML tag', 'yalla' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'h2',
				'options' => array(
					'h1' => 'H1',
					'h2' => 'H2',
					'h3' => 'H3',
				),
			)
		);
		$this->add_control(
			'align',
			array(
				'label'   => __( 'Alignment', 'yalla' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'left',
				'options' => array(
					'left'   => __( 'Left', 'yalla' ),
					'center' => __( 'Centre', 'yalla' ),
				),
			)
		);
		$this->add_control(
			'link_text',
			array(
				'label'     => __( 'Link text (right side)', 'yalla' ),
				'type'      => Controls_Manager::TEXT,
				'separator' => 'before',
			)
		);
		$this->add_control(
			'link',
			array(
				'label' => __( 'Link', 'yalla' ),
				'type'  => Controls_Manager::URL,
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$right = '';
		if ( $s['link_text'] ) {
			ob_start();
			$this->button( $s['link'], $s['link_text'], 'yac-btn yac-btn--outline' );
			$right = ob_get_clean();
		}
		echo '<div class="yac-w' . ( 'center' === $s['align'] ? ' yac-w--center' : '' ) . '">';
		if ( 'center' === $s['align'] ) {
			echo '<style>.yac-w--center .yac-heading{flex-direction:column;align-items:center;text-align:center}</style>';
		}
		$this->heading( $s, $right, $s['tag'] );
		echo '</div>';
	}
}
