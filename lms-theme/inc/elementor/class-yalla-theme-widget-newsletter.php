<?php
/**
 * Elementor: newsletter.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The newsletter banner with the sign-up form.
 */
class Yalla_Theme_Widget_Newsletter extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-newsletter';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Newsletter', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-email-field';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Newsletter', 'yalla' ) ) );
		$this->text_controls(
			array(
				'title' => array( __( 'Heading', 'yalla' ), yalla_theme_copy( 'newsletter_title' ), \Elementor\Controls_Manager::TEXT, $this->accent_help() ),
				'lead'  => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'newsletter_lead' ), \Elementor\Controls_Manager::TEXTAREA ),
				'form'  => array( __( 'Form shortcode', 'yalla' ), '', \Elementor\Controls_Manager::TEXT, __( 'Your email plugin’s shortcode. Empty: the form set in Appearance › Customize › Yalla theme.', 'yalla' ) ),
			)
		);
		$this->add_control(
			'icon',
			array(
				'label'   => __( 'Show the icon', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::SWITCHER,
				'default' => 'yes',
			)
		);
		$this->end_controls_section();
		$this->style_controls( false );
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		$this->part(
			'template-parts/home/newsletter',
			array(
				'title' => $this->txt( $s, 'title' ),
				'lead'  => (string) $s['lead'],
				'form'  => (string) $s['form'],
				'icon'  => 'yes' === $s['icon'],
			),
			__( 'Add a form shortcode here, or set the newsletter form in Appearance › Customize › Yalla theme.', 'yalla' )
		);
	}
}
