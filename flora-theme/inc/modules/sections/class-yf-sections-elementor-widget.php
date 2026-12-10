<?php
/**
 * One Elementor widget class for every section: the section id comes from
 * the widget's arguments when it is registered, and from the element's
 * widgetType ("flora-<id>") when Elementor draws a saved element.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A section as an Elementor widget.
 */
class YF_Sections_Elementor_Widget extends \Elementor\Widget_Base {

	/**
	 * Section id.
	 *
	 * @var string
	 */
	protected $yf_section = '';

	/**
	 * Constructor.
	 *
	 * @param array      $data Element data.
	 * @param array|null $args Widget arguments (yf_section on registration).
	 */
	public function __construct( $data = array(), $args = null ) {
		if ( is_array( $args ) && ! empty( $args['yf_section'] ) ) {
			$this->yf_section = sanitize_key( $args['yf_section'] );
		} elseif ( is_array( $data ) && ! empty( $data['widgetType'] ) && 0 === strpos( (string) $data['widgetType'], 'flora-' ) ) {
			$this->yf_section = sanitize_key( substr( (string) $data['widgetType'], 6 ) );
		}
		parent::__construct( $data, $args );
	}

	/**
	 * The section's definition.
	 *
	 * @return array
	 */
	protected function yf_def() {
		$def = yf_section_def( $this->yf_section );
		return $def ? $def : array(
			'title'    => $this->yf_section,
			'eicon'    => 'eicon-site-identity',
			'keywords' => array(),
			'controls' => array(),
		);
	}

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'flora-' . $this->yf_section;
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return (string) $this->yf_def()['title'];
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return (string) $this->yf_def()['eicon'];
	}

	/**
	 * Categories.
	 *
	 * @return string[]
	 */
	public function get_categories() {
		return array( 'yf-flora' );
	}

	/**
	 * Keywords.
	 *
	 * @return string[]
	 */
	public function get_keywords() {
		return array_values( (array) $this->yf_def()['keywords'] );
	}

	/**
	 * Styles the widget needs.
	 *
	 * @return string[]
	 */
	public function get_style_depends() {
		return array( 'yf-sections' );
	}

	/**
	 * Scripts the widget needs.
	 *
	 * @return string[]
	 */
	public function get_script_depends() {
		$def = $this->yf_def();
		return ! empty( $def['script'] ) ? array( 'yf-sections' ) : array();
	}

	/**
	 * The output depends on the shop's content: no caching.
	 *
	 * @return bool
	 */
	protected function is_dynamic_content(): bool {
		return true;
	}

	/**
	 * Controls, from the section schema.
	 */
	protected function register_controls() {
		$def    = $this->yf_def();
		$groups = array();
		foreach ( (array) $def['controls'] as $key => $c ) {
			$tab   = 'style' === $c['tab'] ? 'style' : 'content';
			$label = '' !== $c['group'] ? $c['group'] : ( 'style' === $tab ? __( 'Section', 'yalla-flora' ) : (string) $def['title'] );
			$groups[ $tab . '|' . $label ][ $key ] = $c;
		}
		$n = 0;
		foreach ( $groups as $gk => $list ) {
			list( $tab, $label ) = explode( '|', $gk, 2 );
			$this->start_controls_section(
				'yf_sec_' . ( ++$n ),
				array(
					'label' => $label,
					'tab'   => 'style' === $tab ? \Elementor\Controls_Manager::TAB_STYLE : \Elementor\Controls_Manager::TAB_CONTENT,
				)
			);
			foreach ( $list as $key => $c ) {
				$args = yf_sections_elementor_control( $c );
				if ( $args ) {
					$this->add_control( $key, $args );
				}
			}
			$this->end_controls_section();
		}
	}

	/**
	 * Whether Elementor's editor or preview is drawing.
	 *
	 * @return bool
	 */
	protected function yf_editing() {
		$el = \Elementor\Plugin::$instance;
		return ( $el->editor && $el->editor->is_edit_mode() ) || ( $el->preview && $el->preview->is_preview_mode() );
	}

	/**
	 * Draws the section.
	 */
	protected function render() {
		$edit = $this->yf_editing();
		$html = yf_get_section(
			$this->yf_section,
			(array) $this->get_settings_for_display(),
			array(
				'edit'    => $edit,
				'builder' => 'elementor',
				'el'      => (string) $this->get_id(),
			)
		);
		if ( '' === $html && $edit ) {
			/* translators: %s: section name */
			$html = yf_sec_note( sprintf( __( '%s: nothing to show yet on this site. Visitors see nothing here until there is.', 'yalla-flora' ), $this->get_title() ), array( 'edit' => true ) );
		}
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template markup, escaped inside.
	}
}
