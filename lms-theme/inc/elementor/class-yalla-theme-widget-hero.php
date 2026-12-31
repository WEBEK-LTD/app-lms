<?php
/**
 * Elementor: hero.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The front page hero with numbers. As the first section of a page it joins
 * the site header, like the theme's own front page.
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
		$this->text_controls(
			array(
				'chip_tag' => array( __( 'Announcement tag', 'yalla' ), $d['hero_chip_tag'] ),
				'chip'     => array( __( 'Announcement', 'yalla' ), $d['hero_chip'] ),
				'title'    => array( __( 'Headline ({accent})', 'yalla' ), $d['hero_title'], \Elementor\Controls_Manager::TEXT, $this->accent_help() ),
				'lead'     => array( __( 'Intro', 'yalla' ), $d['hero_lead'], \Elementor\Controls_Manager::TEXTAREA ),
				'btn1'     => array( __( 'First button', 'yalla' ), $d['hero_btn1'] ),
			)
		);
		$this->add_control(
			'btn1_url',
			array(
				'label'       => __( 'First button link', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::URL,
				'description' => __( 'Empty: the course catalogue.', 'yalla' ),
			)
		);
		$this->text_controls( array( 'btn2' => array( __( 'Second button', 'yalla' ), $d['hero_btn2'] ) ) );
		$this->add_control(
			'btn2_url',
			array(
				'label'       => __( 'Second button link', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::URL,
				'description' => __( 'Empty: the free lessons page.', 'yalla' ),
			)
		);
		$this->add_control(
			'image',
			array(
				'label'       => __( 'Image', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::MEDIA,
				'description' => __( 'Empty: the hero image from the Customizer, or a course cover.', 'yalla' ),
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
		$this->add_control(
			'accent',
			array(
				'label'   => __( 'Accent colour in headings', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SWITCHER,
				'default' => 'yes',
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Output: the same markup as the header's front page hero.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$media = ! empty( $s['image']['id'] ) ? (int) $s['image']['id'] : yalla_theme_hero_media();
		$img   = $media && has_post_thumbnail( $media ) ? (int) get_post_thumbnail_id( $media ) : ( $media && wp_attachment_is_image( $media ) ? $media : 0 );
		$noir  = 'noir' === yalla_theme_base_style();
		echo '<div class="yl-top yl-top--home yl-el-top' . ( $img ? ' has-media' : '' ) . '">';
		if ( $img && $noir ) {
			echo '<div class="yl-top-media" aria-hidden="true">' . wp_get_attachment_image(
				$img,
				'yalla-wide',
				false,
				array(
					'alt'           => '',
					'loading'       => 'eager',
					'fetchpriority' => 'high',
				)
			) . '<span class="yl-scrim"></span></div>';
		}
		get_template_part(
			'template-parts/head/home',
			null,
			array(
				'media'    => $img,
				'chip_tag' => (string) $s['chip_tag'],
				'chip'     => (string) $s['chip'],
				'title'    => $this->txt( $s, 'title' ),
				'lead'     => (string) $s['lead'],
				'btn1'     => (string) $s['btn1'],
				'btn1_url' => $this->url( $s, 'btn1_url' ),
				'btn2'     => (string) $s['btn2'],
				'btn2_url' => $this->url( $s, 'btn2_url' ),
				'stats'    => 'yes' === $s['stats'],
			)
		);
		echo '</div>';
	}
}
