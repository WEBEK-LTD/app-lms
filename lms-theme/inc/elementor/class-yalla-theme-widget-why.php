<?php
/**
 * Elementor: why us.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Features: a photo with two tiles (Academy) or a bento of five (Noir).
 */
class Yalla_Theme_Widget_Why extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-why';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Why us (features)', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-gallery-grid';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$bento = 'noir' === yalla_theme_base_style();
		$this->start_controls_section( 'content', array( 'label' => __( 'Why us', 'yalla' ) ) );
		$this->heading_controls( yalla_theme_copy( 'why_eyebrow' ), yalla_theme_copy( 'why_title' ) );
		$this->text_controls( array( 'lead' => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'why_lead' ), \Elementor\Controls_Manager::TEXTAREA ) ) );
		$this->select_control(
			'layout',
			__( 'Layout', 'yalla' ),
			array(
				''      => __( 'As the theme style', 'yalla' ),
				'photo' => __( 'Photo and two tiles', 'yalla' ),
				'bento' => __( 'Five tiles', 'yalla' ),
			)
		);
		$rep = new \Elementor\Repeater();
		$rep->add_control(
			'icon',
			array(
				'label'   => __( 'Icon', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'default' => 'check',
				'options' => $this->icon_options(),
			)
		);
		$rep->add_control(
			'title',
			array(
				'label'       => __( 'Title', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'label_block' => true,
			)
		);
		$rep->add_control(
			'text',
			array(
				'label' => __( 'Text', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::TEXTAREA,
			)
		);
		$items = array();
		foreach ( yalla_theme_why_items( $bento ) as $it ) {
			$items[] = array(
				'icon'  => $it[0],
				'title' => $it[1],
				'text'  => $it[2],
			);
		}
		$this->add_control(
			'items',
			array(
				'label'       => __( 'Tiles (two with a photo, five as tiles; the first is the large one)', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $rep->get_controls(),
				'default'     => $items,
				'title_field' => '{{{ title }}}',
			)
		);
		$this->add_control(
			'image',
			array(
				'label'       => __( 'Photo', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::MEDIA,
				'description' => __( 'Empty: the image from the Customizer, or a course cover.', 'yalla' ),
			)
		);
		$this->text_controls(
			array(
				'note_title' => array( __( 'Note on the photo', 'yalla' ), __( 'Real projects, real feedback', 'yalla' ) ),
				'note_text'  => array( __( 'Note text', 'yalla' ), __( 'Every course ends with something you make, reviewed by your instructor.', 'yalla' ), \Elementor\Controls_Manager::TEXTAREA ),
			)
		);
		$this->add_control(
			'quiz',
			array(
				'label'   => __( 'Sample question in the large tile', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SWITCHER,
				'default' => 'yes',
			)
		);
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$items = array();
		foreach ( (array) $s['items'] as $it ) {
			$items[] = array( (string) $it['icon'], (string) $it['title'], (string) $it['text'] );
		}
		$this->part(
			'template-parts/home/why',
			array(
				'layout'     => (string) $s['layout'],
				'eyebrow'    => (string) $s['eyebrow'],
				'title'      => $this->txt( $s, 'title' ),
				'lead'       => (string) $s['lead'],
				'image'      => ! empty( $s['image']['id'] ) ? (int) $s['image']['id'] : 0,
				'note_title' => (string) $s['note_title'],
				'note_text'  => (string) $s['note_text'],
				'items'      => $items,
				'quiz'       => 'yes' === $s['quiz'],
				'hid'        => $this->hid(),
			)
		);
	}
}
