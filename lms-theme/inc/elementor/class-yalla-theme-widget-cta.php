<?php
/**
 * Elementor: call to action.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Closing panel with a headline and two buttons.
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
		$this->add_control(
			'eyebrow',
			array(
				'label'   => __( 'Eyebrow', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Start learning', 'yalla' ),
			)
		);
		$this->add_control(
			'title',
			array(
				'label'   => __( 'Headline ({accent})', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => $d['cta_title'],
			)
		);
		$this->add_control(
			'text',
			array(
				'label' => __( 'Text', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::TEXTAREA,
			)
		);
		foreach ( array(
			'btn1' => $d['cta_btn1'],
			'btn2' => $d['cta_btn2'],
		) as $id => $label ) {
			$this->add_control(
				$id,
				array(
					/* translators: %s: button */
					'label'   => 'btn1' === $id ? __( 'First button', 'yalla' ) : __( 'Second button', 'yalla' ),
					'type'    => \Elementor\Controls_Manager::TEXT,
					'default' => $label,
				)
			);
			$this->add_control(
				$id . '_url',
				array(
					'label' => __( 'Link', 'yalla' ),
					'type'  => \Elementor\Controls_Manager::URL,
				)
			);
		}
		$this->end_controls_section();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s  = $this->get_settings_for_display();
		$u1 = ! empty( $s['btn1_url']['url'] ) ? $s['btn1_url']['url'] : yalla_theme_courses_url();
		$u2 = ! empty( $s['btn2_url']['url'] ) ? $s['btn2_url']['url'] : yalla_theme_template_url( 'page-templates/contact.php' );
		echo '<section class="yl-banner yl-panel-card yl-el-cta"><div>';
		if ( $s['eyebrow'] ) {
			echo '<p class="yl-eb is-hi">' . esc_html( $s['eyebrow'] ) . '</p>';
		}
		echo '<h2 class="yl-h2">' . yalla_theme_accent( (string) $s['title'], 'yl-hi' ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent().
		if ( $s['text'] ) {
			echo '<p class="yl-on-mut">' . esc_html( $s['text'] ) . '</p>';
		}
		echo '</div><div class="yl-row">';
		if ( $s['btn1'] && $u1 ) {
			echo yalla_theme_button( (string) $s['btn1'], $u1, 'is-cta', 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
		}
		if ( $s['btn2'] && $u2 ) {
			echo yalla_theme_button( (string) $s['btn2'], $u2, 'is-ghost' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
		}
		echo '</div></section>';
	}
}
