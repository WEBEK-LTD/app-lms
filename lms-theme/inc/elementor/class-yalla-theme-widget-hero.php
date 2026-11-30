<?php
/**
 * Elementor: hero.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The front page hero with numbers.
 */
class Yalla_Theme_Widget_Hero extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-hero';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Hero with numbers', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-header';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$d = yalla_theme_copy_defaults();
		$this->start_controls_section( 'content', array( 'label' => __( 'Hero', 'yalla' ) ) );
		$fields = array(
			'chip_tag' => array( __( 'Announcement tag', 'yalla' ), $d['hero_chip_tag'] ),
			'chip'     => array( __( 'Announcement', 'yalla' ), $d['hero_chip'] ),
			'title'    => array( __( 'Headline ({accent})', 'yalla' ), $d['hero_title'] ),
			'btn1'     => array( __( 'First button', 'yalla' ), $d['hero_btn1'] ),
			'btn2'     => array( __( 'Second button', 'yalla' ), $d['hero_btn2'] ),
		);
		foreach ( $fields as $id => $f ) {
			$this->add_control(
				$id,
				array(
					'label'   => $f[0],
					'type'    => \Elementor\Controls_Manager::TEXT,
					'default' => $f[1],
				)
			);
		}
		$this->add_control(
			'lead',
			array(
				'label'   => __( 'Intro', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::TEXTAREA,
				'default' => $d['hero_lead'],
			)
		);
		foreach ( array(
			'btn1_url' => __( 'First button link', 'yalla' ),
			'btn2_url' => __( 'Second button link', 'yalla' ),
		) as $id => $label ) {
			$this->add_control(
				$id,
				array(
					'label' => $label,
					'type'  => \Elementor\Controls_Manager::URL,
				)
			);
		}
		$this->add_control(
			'image',
			array(
				'label' => __( 'Image', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::MEDIA,
			)
		);
		$this->add_control(
			'stats',
			array(
				'label'   => __( 'Show numbers', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SWITCHER,
				'default' => 'yes',
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$media = ! empty( $s['image']['id'] ) ? (int) $s['image']['id'] : 0;
		$noir  = 'noir' === yalla_theme_style();
		echo '<div class="yl-top yl-top--home yl-el-top' . ( $media && $noir ? ' has-media' : '' ) . '">';
		if ( $media && $noir ) {
			echo '<div class="yl-top-media" aria-hidden="true">' . wp_get_attachment_image( $media, 'yalla-wide', false, array( 'alt' => '' ) ) . '<span class="yl-scrim"></span></div>';
		}
		get_template_part(
			'template-parts/head/home',
			null,
			array(
				'media'    => $media,
				'chip_tag' => (string) $s['chip_tag'],
				'chip'     => (string) $s['chip'],
				'title'    => (string) $s['title'],
				'lead'     => (string) $s['lead'],
				'btn1'     => (string) $s['btn1'],
				'btn1_url' => ! empty( $s['btn1_url']['url'] ) ? (string) $s['btn1_url']['url'] : '',
				'btn2'     => (string) $s['btn2'],
				'btn2_url' => ! empty( $s['btn2_url']['url'] ) ? (string) $s['btn2_url']['url'] : '',
				'stats'    => 'yes' === $s['stats'],
			)
		);
		echo '</div>';
	}
}
