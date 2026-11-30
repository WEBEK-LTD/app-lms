<?php
/**
 * Shared base for the Yalla Elementor widgets.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Base widget: the Yalla category, an icon, and a section heading control set.
 */
abstract class Yalla_Theme_Widget extends \Elementor\Widget_Base {

	/**
	 * Widget categories.
	 *
	 * @return string[]
	 */
	public function get_categories() {
		return array( 'yalla' );
	}

	/**
	 * Search keywords.
	 *
	 * @return string[]
	 */
	public function get_keywords() {
		return array( 'yalla', 'course', 'lms', 'academy' );
	}

	/**
	 * Eyebrow and title controls.
	 *
	 * @param string $eyebrow Default eyebrow.
	 * @param string $title   Default title.
	 */
	protected function heading_controls( $eyebrow, $title ) {
		$this->add_control(
			'eyebrow',
			array(
				'label'   => __( 'Eyebrow', 'yalla' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => $eyebrow,
			)
		);
		$this->add_control(
			'title',
			array(
				'label'       => __( 'Heading', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'default'     => $title,
				'description' => __( 'Wrap words in {braces} for the softer colour.', 'yalla' ),
			)
		);
	}

	/**
	 * Prints the section heading when one is set.
	 *
	 * @param array $s Settings.
	 */
	protected function heading( array $s ) {
		if ( empty( $s['title'] ) && empty( $s['eyebrow'] ) ) {
			return;
		}
		yalla_theme_section_head(
			array(
				'eyebrow' => isset( $s['eyebrow'] ) ? (string) $s['eyebrow'] : '',
				'title'   => isset( $s['title'] ) ? (string) $s['title'] : '',
			)
		);
	}

	/**
	 * Number control.
	 *
	 * @param string $id      Control id.
	 * @param string $label   Label.
	 * @param int    $fallback Default.
	 * @param int    $max     Maximum.
	 */
	protected function number_control( $id, $label, $fallback, $max = 12 ) {
		$this->add_control(
			$id,
			array(
				'label'   => $label,
				'type'    => \Elementor\Controls_Manager::NUMBER,
				'min'     => 1,
				'max'     => $max,
				'default' => $fallback,
			)
		);
	}

	/**
	 * Notice shown in the editor when Yalla LMS is off.
	 *
	 * @return bool True when the plugin is missing (and the notice was printed in the editor).
	 */
	protected function needs_lms() {
		if ( yalla_theme_lms() ) {
			return false;
		}
		if ( \Elementor\Plugin::$instance->editor->is_edit_mode() ) {
			echo '<p class="yl-empty yl-card">' . esc_html__( 'Activate Yalla LMS to show courses here.', 'yalla' ) . '</p>';
		}
		return true;
	}
}
