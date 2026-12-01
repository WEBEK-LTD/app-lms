<?php
/**
 * Customizer control: a list of checkboxes saved as comma-separated keys
 * (the same theme mod Yalla LMS › Settings › Theme & Store reads and writes).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Checkbox list control.
 */
class Yalla_Theme_Checks_Control extends WP_Customize_Control {

	/**
	 * Control type.
	 *
	 * @var string
	 */
	public $type = 'yalla-checks';

	/**
	 * Prints the checkboxes and the hidden field linked to the setting.
	 */
	public function render_content() {
		$value = yalla_theme_parse_list( $this->value(), array_keys( (array) $this->choices ) );
		echo '<span class="customize-control-title">' . esc_html( $this->label ) . '</span>';
		if ( $this->description ) {
			echo '<span class="description customize-control-description">' . esc_html( $this->description ) . '</span>';
		}
		echo '<div data-yalla-checks>';
		foreach ( (array) $this->choices as $key => $label ) {
			echo '<label style="display:block;margin:4px 0"><input type="checkbox" value="' . esc_attr( $key ) . '"' . checked( in_array( (string) $key, $value, true ), true, false ) . '> ' . esc_html( $label ) . '</label>';
		}
		echo '<input type="hidden" value="' . esc_attr( implode( ',', $value ) ) . '" ';
		$this->link();
		echo '></div>';
	}
}
