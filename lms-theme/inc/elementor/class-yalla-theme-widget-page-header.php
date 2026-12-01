<?php
/**
 * Elementor: page header.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The theme's page head: breadcrumbs, eyebrow, title and intro, with an
 * optional search box or buttons at the side and images below. As the first
 * section of a page it joins the site header.
 */
class Yalla_Theme_Widget_Page_Header extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-page-header';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Page header', 'yalla' );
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
		$this->start_controls_section( 'content', array( 'label' => __( 'Page header', 'yalla' ) ) );
		$this->add_control(
			'crumbs',
			array(
				'label'   => __( 'Breadcrumbs', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SWITCHER,
				'default' => 'yes',
			)
		);
		$this->text_controls(
			array(
				'eyebrow' => array( __( 'Eyebrow', 'yalla' ), '' ),
				'title'   => array( __( 'Title', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, __( 'Empty: the page title. Wrap words in {braces} for the accent colour.', 'yalla' ) ),
				'lead'    => array( __( 'Intro', 'yalla' ), '', \Elementor\Controls_Manager::TEXTAREA ),
			)
		);
		$this->select_control(
			'size',
			__( 'Title size', 'yalla' ),
			array(
				'lg' => __( 'Large', 'yalla' ),
				'md' => __( 'Medium', 'yalla' ),
			),
			'lg'
		);
		$this->select_control(
			'aside',
			__( 'At the side', 'yalla' ),
			array(
				''        => __( 'Nothing', 'yalla' ),
				'search'  => __( 'Search box', 'yalla' ),
				'buttons' => __( 'Intro and buttons', 'yalla' ),
			)
		);
		$this->text_controls(
			array(
				'placeholder' => array( __( 'Search placeholder', 'yalla' ), __( 'Search the help centre', 'yalla' ) ),
				'side_lead'   => array( __( 'Side intro', 'yalla' ), '', \Elementor\Controls_Manager::TEXTAREA ),
				'btn1'        => array( __( 'First button', 'yalla' ), __( 'Explore courses', 'yalla' ) ),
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
		$this->text_controls( array( 'btn2' => array( __( 'Second button', 'yalla' ), __( 'Get in touch', 'yalla' ) ) ) );
		$this->add_control(
			'btn2_url',
			array(
				'label'       => __( 'Second button link', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::URL,
				'description' => __( 'Empty: the contact page.', 'yalla' ),
			)
		);
		$this->select_control(
			'below',
			__( 'Below', 'yalla' ),
			array(
				''       => __( 'Nothing', 'yalla' ),
				'mosaic' => __( 'Three images', 'yalla' ),
			)
		);
		$this->add_control(
			'images',
			array(
				'label'       => __( 'Images', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::GALLERY,
				'description' => __( 'Up to three. Empty: the page’s featured image and the images attached to it.', 'yalla' ),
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
	 * Output: the same markup as the header's page head.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$id    = (int) get_the_ID();
		$title = '' !== trim( (string) $s['title'] ) ? $this->txt( $s, 'title' ) : get_the_title( $id );
		$aside = '';
		if ( 'search' === $s['aside'] ) {
			$aside = (string) get_search_form(
				array(
					'placeholder' => (string) $s['placeholder'],
					'echo'        => false,
				)
			);
		} elseif ( 'buttons' === $s['aside'] ) {
			$u1    = $this->url( $s, 'btn1_url' );
			$u2    = $this->url( $s, 'btn2_url' );
			$aside = yalla_theme_head_aside(
				(string) $s['side_lead'],
				array(
					array( (string) $s['btn1'], $u1 ? $u1 : yalla_theme_courses_url(), 'is-cta', 'arrow' ),
					array( (string) $s['btn2'], $u2 ? $u2 : yalla_theme_template_url( 'page-templates/contact.php' ), 'is-ghost', '' ),
				)
			);
		}
		$below = '';
		if ( 'mosaic' === $s['below'] ) {
			$imgs = array_slice( array_filter( array_map( 'intval', wp_list_pluck( (array) $s['images'], 'id' ) ) ), 0, 3 );
			if ( ! $imgs && $id ) {
				if ( has_post_thumbnail( $id ) ) {
					$imgs[] = (int) get_post_thumbnail_id( $id );
				}
				foreach ( get_attached_media( 'image', $id ) as $att ) {
					if ( count( $imgs ) < 3 && ! in_array( $att->ID, $imgs, true ) ) {
						$imgs[] = (int) $att->ID;
					}
				}
			}
			$below = yalla_theme_mosaic( $imgs );
		}
		echo '<div class="yl-top yl-top--page yl-el-top">';
		get_template_part(
			'template-parts/head/page',
			null,
			array(
				'crumbs'  => 'yes' === $s['crumbs'] ? array( array( get_the_title( $id ), '' ) ) : array(),
				'eyebrow' => (string) $s['eyebrow'],
				'title'   => $title,
				'lead'    => (string) $s['lead'],
				'aside'   => $aside,
				'below'   => $below,
				'size'    => 'md' === $s['size'] ? 'md' : 'lg',
			)
		);
		echo '</div>';
	}
}
