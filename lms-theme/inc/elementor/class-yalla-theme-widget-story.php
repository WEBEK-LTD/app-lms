<?php
/**
 * Elementor: about, our story.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The story: heading and an optional timeline beside the text and a quote.
 */
class Yalla_Theme_Widget_Story extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-story';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'About: our story', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-text';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$d = yalla_theme_starter_story();
		$this->start_controls_section( 'content', array( 'label' => __( 'Our story', 'yalla' ) ) );
		$this->heading_controls( '', $d['title'] );
		$this->text_controls(
			array(
				'text'  => array( __( 'Text', 'yalla' ), '<p>' . implode( '</p><p>', array_map( 'esc_html', $d['paragraphs'] ) ) . '</p>', \Elementor\Controls_Manager::WYSIWYG ),
				'quote' => array( __( 'Quote', 'yalla' ), $d['quote'], \Elementor\Controls_Manager::TEXTAREA ),
				'cite'  => array( __( 'Quote by', 'yalla' ), $d['cite'] ),
			)
		);
		$rep = new \Elementor\Repeater();
		$rep->add_control(
			'year',
			array(
				'label' => __( 'Year', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::TEXT,
			)
		);
		$rep->add_control(
			'text',
			array(
				'label'       => __( 'What happened', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'label_block' => true,
			)
		);
		$this->add_control(
			'timeline',
			array(
				'label'       => __( 'Timeline (optional)', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $rep->get_controls(),
				'default'     => array(),
				'title_field' => '{{{ year }}} {{{ text }}}',
			)
		);
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s    = $this->get_settings_for_display();
		$line = array();
		foreach ( (array) $s['timeline'] as $t ) {
			if ( '' !== trim( (string) $t['year'] . (string) $t['text'] ) ) {
				$line[] = array( (string) $t['year'], (string) $t['text'] );
			}
		}
		$this->part(
			'template-parts/page/story',
			array(
				'eyebrow'  => (string) $s['eyebrow'],
				'title'    => $this->txt( $s, 'title' ),
				'text'     => (string) $s['text'],
				'quote'    => (string) $s['quote'],
				'cite'     => (string) $s['cite'],
				'timeline' => $line,
				'hid'      => $this->hid(),
			),
			__( 'Write the story in the panel.', 'yalla' )
		);
	}
}
