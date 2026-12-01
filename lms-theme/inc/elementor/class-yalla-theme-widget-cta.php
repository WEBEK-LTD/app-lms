<?php
/**
 * Elementor: call to action.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * A banner with a headline and two buttons.
 */
class Yalla_Theme_Widget_Cta extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-cta';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Call to action', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-call-to-action';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$d = yalla_theme_copy_defaults();
		$this->start_controls_section( 'content', array( 'label' => __( 'Call to action', 'yalla' ) ) );
		$this->text_controls(
			array(
				'eyebrow' => array( __( 'Eyebrow', 'yalla' ), __( 'Start learning', 'yalla' ) ),
				'title'   => array( __( 'Headline ({accent})', 'yalla' ), $d['cta_title'], \Elementor\Controls_Manager::TEXT, $this->accent_help() ),
				'text'    => array( __( 'Text', 'yalla' ), '', \Elementor\Controls_Manager::TEXTAREA ),
				'btn1'    => array( __( 'First button', 'yalla' ), $d['cta_btn1'] ),
			)
		);
		$this->select_control(
			'btn1_kind',
			__( 'First button opens', 'yalla' ),
			array(
				'link'     => __( 'The link below', 'yalla' ),
				'whatsapp' => __( 'WhatsApp (number from the Customizer)', 'yalla' ),
			),
			'link'
		);
		$this->add_control(
			'btn1_url',
			array(
				'label'       => __( 'Link', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::URL,
				'description' => __( 'Empty: the course catalogue.', 'yalla' ),
			)
		);
		$this->text_controls( array( 'btn2' => array( __( 'Second button', 'yalla' ), $d['cta_btn2'] ) ) );
		$this->add_control(
			'btn2_url',
			array(
				'label'       => __( 'Link', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::URL,
				'description' => __( 'Empty: the contact page.', 'yalla' ),
			)
		);
		$this->select_control(
			'background',
			__( 'Background', 'yalla' ),
			array(
				'panel' => __( 'Panel', 'yalla' ),
				'soft'  => __( 'Soft', 'yalla' ),
			),
			'panel'
		);
		$this->end_controls_section();
		$this->style_controls( false );
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s    = $this->get_settings_for_display();
		$soft = isset( $s['background'] ) && 'soft' === $s['background'];
		$u1   = $this->url( $s, 'btn1_url' );
		$u2   = $this->url( $s, 'btn2_url' );
		$u2   = $u2 ? $u2 : yalla_theme_template_url( 'page-templates/contact.php' );
		$btns = '';
		if ( isset( $s['btn1_kind'] ) && 'whatsapp' === $s['btn1_kind'] ) {
			$wa = preg_replace( '/[^0-9]/', '', (string) get_theme_mod( 'yalla_whatsapp', '' ) );
			if ( $wa && $s['btn1'] ) {
				$btns .= '<a class="yl-btn is-cta" href="' . esc_url( 'https://wa.me/' . $wa ) . '">' . yalla_theme_icon( 'chat', 17 ) . esc_html( $s['btn1'] ) . '</a>';
			}
		} else {
			$u1 = $u1 ? $u1 : yalla_theme_courses_url();
			if ( $s['btn1'] && $u1 ) {
				$btns .= yalla_theme_button( (string) $s['btn1'], $u1, 'is-cta', 'arrow' );
			}
		}
		if ( $s['btn2'] && $u2 ) {
			$btns .= yalla_theme_button( (string) $s['btn2'], $u2, $soft ? 'is-line' : 'is-ghost' );
		}
		$this->part(
			'template-parts/page/banner',
			array(
				'eyebrow' => (string) $s['eyebrow'],
				'title'   => $this->txt( $s, 'title' ),
				'text'    => (string) $s['text'],
				'buttons' => $btns,
				'tone'    => $soft ? 'soft' : 'panel',
			)
		);
	}
}
