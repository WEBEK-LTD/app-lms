<?php
/**
 * Shared base for the Yalla Elementor widgets: the Yalla category, text and
 * style controls that map to the theme's tokens, and a renderer that prints a
 * theme template part (the same markup and CSS as the theme's own sections).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Base widget.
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
		return array( 'yalla', 'course', 'lms', 'academy', 'section' );
	}

	/**
	 * The output depends on the site's content (courses, posts, settings), so
	 * Elementor must not cache it.
	 *
	 * @return bool
	 */
	protected function is_dynamic_content(): bool {
		return true;
	}

	/**
	 * Help under heading fields.
	 *
	 * @return string
	 */
	protected function accent_help() {
		return __( 'Wrap words in {braces} for the softer colour.', 'yalla' );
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
				'label'       => __( 'Eyebrow', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'default'     => $eyebrow,
				'label_block' => true,
			)
		);
		$this->add_control(
			'title',
			array(
				'label'       => __( 'Heading', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'default'     => $title,
				'label_block' => true,
				'description' => $this->accent_help(),
			)
		);
	}

	/**
	 * Text controls in one go.
	 *
	 * @param array $fields id => array( label, default, type = TEXT, description = '' ).
	 */
	protected function text_controls( array $fields ) {
		foreach ( $fields as $id => $f ) {
			$args = array(
				'label'       => $f[0],
				'type'        => isset( $f[2] ) ? $f[2] : \Elementor\Controls_Manager::TEXT,
				'default'     => $f[1],
				'label_block' => true,
			);
			if ( ! empty( $f[3] ) ) {
				$args['description'] = $f[3];
			}
			$this->add_control( $id, $args );
		}
	}

	/**
	 * Number control.
	 *
	 * @param string $id       Control id.
	 * @param string $label    Label.
	 * @param int    $fallback Default.
	 * @param int    $max      Maximum.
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
	 * Select control.
	 *
	 * @param string $id       Control id.
	 * @param string $label    Label.
	 * @param array  $options  Value => label.
	 * @param string $fallback Default.
	 */
	protected function select_control( $id, $label, array $options, $fallback = '' ) {
		$this->add_control(
			$id,
			array(
				'label'   => $label,
				'type'    => \Elementor\Controls_Manager::SELECT,
				'default' => $fallback,
				'options' => $options,
			)
		);
	}

	/**
	 * Theme icons for a select control (Material Symbols Rounded).
	 *
	 * @return array<string,string>
	 */
	protected function icon_options() {
		$keys = array_keys( yalla_theme_icons() );
		return array_combine( $keys, $keys );
	}

	/**
	 * Style tab: accent colour, background tone and space above. Each maps to
	 * the theme's tokens, so the section follows the Academy or Noir style.
	 *
	 * @param bool $tone Offer the background tone.
	 */
	protected function style_controls( $tone = true ) {
		$this->start_controls_section(
			'yl_style',
			array(
				'label' => __( 'Section', 'yalla' ),
				'tab'   => \Elementor\Controls_Manager::TAB_STYLE,
			)
		);
		$this->add_control(
			'accent',
			array(
				'label'       => __( 'Accent colour in headings', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::SWITCHER,
				'default'     => 'yes',
				'description' => __( 'Off: the words in {braces} take the heading colour.', 'yalla' ),
			)
		);
		if ( $tone ) {
			$this->select_control(
				'tone',
				__( 'Background', 'yalla' ),
				array(
					''      => __( 'Default', 'yalla' ),
					'soft'  => __( 'Soft', 'yalla' ),
					'panel' => __( 'Panel', 'yalla' ),
					'brand' => __( 'Brand colour', 'yalla' ),
				)
			);
		}
		$this->select_control(
			'space',
			__( 'Space above', 'yalla' ),
			array(
				''     => __( 'Default', 'yalla' ),
				'sm'   => __( 'Small', 'yalla' ),
				'none' => __( 'None', 'yalla' ),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * A text setting, with the {accent} braces removed when the accent is off.
	 *
	 * @param array  $s   Settings.
	 * @param string $key Setting.
	 * @return string
	 */
	protected function txt( array $s, $key ) {
		$v = isset( $s[ $key ] ) ? (string) $s[ $key ] : '';
		if ( isset( $s['accent'] ) && 'yes' !== $s['accent'] ) {
			$v = str_replace( array( '{', '}' ), '', $v );
		}
		return $v;
	}

	/**
	 * A URL setting.
	 *
	 * @param array  $s   Settings.
	 * @param string $key Setting.
	 * @return string
	 */
	protected function url( array $s, $key ) {
		return ! empty( $s[ $key ]['url'] ) ? (string) $s[ $key ]['url'] : '';
	}

	/**
	 * A unique heading id for this widget.
	 *
	 * @return string
	 */
	protected function hid() {
		return 'yl-h-' . $this->get_id();
	}

	/**
	 * Are we in the Elementor editor?
	 *
	 * @return bool
	 */
	protected function editing() {
		$el = \Elementor\Plugin::$instance;
		return ( $el->editor && $el->editor->is_edit_mode() ) || ( $el->preview && $el->preview->is_preview_mode() );
	}

	/**
	 * A note for the editor only (visitors see nothing).
	 *
	 * @param string $text Note.
	 */
	protected function note( $text ) {
		if ( $this->editing() ) {
			echo '<div class="yl-wrap yl-sec-sm"><p class="yl-empty yl-card yl-el-note">' . esc_html( $text ) . '</p></div>';
		}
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
		$this->note( __( 'Activate Yalla LMS to show courses here.', 'yalla' ) );
		return true;
	}

	/**
	 * Prints a theme template part inside the widget's tone and spacing.
	 *
	 * @param string $slug  Template part.
	 * @param array  $args  Arguments for the part.
	 * @param string $note_text Editor note when the part has nothing to show.
	 */
	protected function part( $slug, array $args, $note_text = '' ) {
		ob_start();
		get_template_part( $slug, null, $args );
		$this->wrap( (string) ob_get_clean(), $note_text );
	}

	/**
	 * Prints section markup inside the widget's tone and spacing.
	 *
	 * @param string $html  Escaped section markup.
	 * @param string $note_text Editor note when there is nothing to show.
	 */
	protected function wrap( $html, $note_text = '' ) {
		$html = trim( $html );
		if ( '' === $html ) {
			if ( $note_text ) {
				$this->note( $note_text );
			}
			return;
		}
		$s     = $this->get_settings_for_display();
		$tone  = isset( $s['tone'] ) && in_array( $s['tone'], array( 'soft', 'panel', 'brand' ), true ) ? $s['tone'] : '';
		$space = isset( $s['space'] ) && in_array( $s['space'], array( 'sm', 'none' ), true ) ? $s['space'] : '';
		echo '<div class="yl-elw' . ( $space ? ' yl-sp-' . esc_attr( $space ) : '' ) . '">';
		if ( $tone ) {
			echo '<div class="yl-band is-' . esc_attr( $tone ) . '">';
		}
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- theme template markup, escaped inside.
		if ( $tone ) {
			echo '</div>';
		}
		echo '</div>';
	}
}
