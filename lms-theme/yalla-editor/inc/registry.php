<?php
/**
 * Yalla Editor elements: the container and every widget, with their
 * controls (Content, Style and Advanced tabs) and how each is drawn.
 *
 * A widget is registered on `yalla_editor_register` with
 * yalla_editor_register_widget( $name, array(
 *   'title'    => label,
 *   'icon'     => a theme icon key,
 *   'group'    => basic | general | yalla,
 *   'keywords' => search words,
 *   'controls' => yalla_editor_section( 'content', __( 'Heading' ), array( id => control ) ) + …,
 *   'render'   => function ( array $s, array $ctx ) { return escaped HTML; },
 *   'script'   => true when it needs the small front-end script,
 * ) );
 * Every widget also gets the Advanced tab (spacing, size, background,
 * border, visibility per device, CSS id and classes).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Controls in one panel section of a tab.
 *
 * @param string $tab      content | style | advanced.
 * @param string $label    Section label.
 * @param array  $controls id => control.
 * @return array
 */
function yalla_editor_section( $tab, $label, array $controls ) {
	$out = array();
	foreach ( yalla_editor_expand( $controls ) as $id => $c ) {
		$c['tab']     = $tab;
		$c['section'] = $label;
		$out[ $id ]   = $c;
	}
	return $out;
}

/**
 * The widgets, by name (filled on first use).
 *
 * @param array|null $add A widget to add: array( name, definition ).
 * @return array
 */
function yalla_editor_registry( $add = null ) {
	static $all = array();
	if ( null !== $add ) {
		$all[ $add[0] ] = $add[1];
	}
	return $all;
}

/**
 * Registers a widget.
 *
 * @param string $name Widget name (a-z, 0-9, -).
 * @param array  $def  Definition.
 */
function yalla_editor_register_widget( $name, array $def ) {
	$name = sanitize_key( $name );
	if ( '' === $name || empty( $def['render'] ) || ! is_callable( $def['render'] ) ) {
		return;
	}
	$def = wp_parse_args(
		$def,
		array(
			'title'    => $name,
			'icon'     => 'grid',
			'group'    => 'general',
			'keywords' => array(),
			'controls' => array(),
			'script'   => false,
		)
	);

	$def['controls'] += yalla_editor_advanced_controls( false );
	yalla_editor_registry( array( $name, $def ) );
}

/**
 * Every widget, registered once (`yalla_editor_register`).
 *
 * @return array name => definition.
 */
function yalla_editor_widgets() {
	static $done = false;
	if ( ! $done ) {
		$done = true;
		/**
		 * Register Yalla Editor widgets here with yalla_editor_register_widget().
		 */
		do_action( 'yalla_editor_register' );
	}
	return yalla_editor_registry();
}

/**
 * The definition of an element: a widget by name, or the container.
 *
 * @param array $node Element.
 * @return array|null
 */
function yalla_editor_def( array $node ) {
	if ( isset( $node['t'] ) && 'c' === $node['t'] ) {
		return yalla_editor_container_def();
	}
	$all = yalla_editor_widgets();
	return isset( $node['w'], $all[ $node['w'] ] ) ? $all[ $node['w'] ] : null;
}

/**
 * The Advanced tab every element has.
 *
 * @param bool $container For the container (its own background and border
 *                        are on the Style tab).
 * @return array
 */
function yalla_editor_advanced_controls( $container ) {
	$out = yalla_editor_section(
		'advanced',
		__( 'Layout', 'yalla' ),
		array(
			'_margin'  => array(
				'type'       => 'dims',
				'label'      => __( 'Margin', 'yalla' ),
				'default'    => array(),
				'units'      => array( 'px', 'em', 'rem', '%' ),
				'prop'       => 'margin',
				'allow_neg'  => true,
				'responsive' => true,
			),
			'_padding' => array(
				'type'       => 'dims',
				'label'      => __( 'Padding', 'yalla' ),
				'default'    => $container ? array(
					't' => '10',
					'e' => '10',
					'b' => '10',
					's' => '10',
					'u' => 'px',
				) : array(),
				'units'      => array( 'px', 'em', 'rem', '%' ),
				'prop'       => 'padding',
				'responsive' => true,
			),
		)
	);
	if ( ! $container ) {
		$out += yalla_editor_section(
			'advanced',
			__( 'Layout', 'yalla' ),
			array(
				'_w'     => array(
					'type'       => 'select',
					'label'      => __( 'Width', 'yalla' ),
					'default'    => '',
					'responsive' => true,
					'options'    => array(
						''       => __( 'Default', 'yalla' ),
						'full'   => __( 'Full width (100%)', 'yalla' ),
						'inline' => __( 'Inline (as wide as its content)', 'yalla' ),
						'custom' => __( 'Custom', 'yalla' ),
					),
					'css'        => array( '{{SELF}}' => 'width:{{V}}' ),
					'map'        => array(
						'full'   => 'width:100%;max-width:100%',
						'inline' => 'width:auto;max-width:fit-content',
						'custom' => '',
					),
				),
				'_wc'    => array(
					'type'       => 'slider',
					'label'      => __( 'Custom width', 'yalla' ),
					'default'    => '',
					'units'      => array( 'px', '%', 'vw' ),
					'max'        => 2000,
					'responsive' => true,
					'show_if'    => array( '_w' => 'custom' ),
					'css'        => array( '{{SELF}}' => 'width:{{V}};max-width:100%' ),
				),
				'_aself' => array(
					'type'       => 'choose',
					'label'      => __( 'Align self', 'yalla' ),
					'default'    => '',
					'responsive' => true,
					'options'    => array(
						'flex-start' => array( __( 'Start', 'yalla' ), 'arrow-left' ),
						'center'     => array( __( 'Centre', 'yalla' ), 'minus' ),
						'flex-end'   => array( __( 'End', 'yalla' ), 'arrow-right' ),
						'stretch'    => array( __( 'Stretch', 'yalla' ), 'grid' ),
					),
					'css'        => array( '{{SELF}}' => 'align-self:{{V}}' ),
				),
				'_order' => array(
					'type'       => 'select',
					'label'      => __( 'Order', 'yalla' ),
					'default'    => '',
					'responsive' => true,
					'options'    => array(
						''   => __( 'Default', 'yalla' ),
						'-1' => __( 'First', 'yalla' ),
						'99' => __( 'Last', 'yalla' ),
					),
					'css'        => array( '{{SELF}}' => 'order:{{V}}' ),
				),
				'_z'     => yalla_editor_z_control(),
			)
		);
	} else {
		$out += yalla_editor_section( 'advanced', __( 'Layout', 'yalla' ), array( '_z' => yalla_editor_z_control() ) );
	}
	$out += yalla_editor_position_controls();
	if ( ! $container ) {
		$out += yalla_editor_section(
			'advanced',
			__( 'Background', 'yalla' ),
			array(
				'_bg' => array(
					'type'  => 'background',
					'label' => __( 'Background', 'yalla' ),
				),
			)
		);
		$out += yalla_editor_section(
			'advanced',
			__( 'Border', 'yalla' ),
			array(
				'_bd'     => array(
					'type'  => 'border',
					'label' => __( 'Border', 'yalla' ),
				),
				'_radius' => array(
					'type'       => 'dims',
					'label'      => __( 'Corner radius', 'yalla' ),
					'default'    => array(),
					'units'      => array( 'px', '%', 'em' ),
					'prop'       => 'border-radius',
					'corners'    => true,
					'responsive' => true,
				),
				'_shadow' => array(
					'type'    => 'shadow',
					'label'   => __( 'Shadow', 'yalla' ),
					'default' => array(),
					'css'     => array( '{{SELF}}' => 'box-shadow:{{V}}' ),
				),
			)
		);
	}
	$out += yalla_editor_section(
		'advanced',
		__( 'Visibility', 'yalla' ),
		array(
			'_hide_d' => array(
				'type'    => 'switch',
				'label'   => __( 'Hide on desktop', 'yalla' ),
				'default' => '',
			),
			'_hide_t' => array(
				'type'    => 'switch',
				'label'   => __( 'Hide on tablet', 'yalla' ),
				'default' => '',
			),
			'_hide_m' => array(
				'type'    => 'switch',
				'label'   => __( 'Hide on mobile', 'yalla' ),
				'default' => '',
			),
		)
	);
	$out += yalla_editor_section(
		'advanced',
		__( 'Attributes', 'yalla' ),
		array(
			'_cssid' => array(
				'type'    => 'hidden',
				'label'   => __( 'CSS ID (for links to this part: #id)', 'yalla' ),
				'default' => '',
				'input'   => 'text',
			),
			'_class' => array(
				'type'    => 'hidden',
				'label'   => __( 'CSS classes', 'yalla' ),
				'default' => '',
				'input'   => 'text',
			),
			'_title' => array(
				'type'    => 'hidden',
				'label'   => __( 'Name in the navigator', 'yalla' ),
				'default' => '',
				'input'   => 'text',
			),
		)
	);
	return $out;
}

/**
 * The z-index (stacking order) control.
 *
 * @return array
 */
function yalla_editor_z_control() {
	return array(
		'type'    => 'number',
		'label'   => __( 'Z-index (stacking)', 'yalla' ),
		'default' => '',
		'min'     => -10,
		'max'     => 9999,
		'css'     => array( '{{SELF}}' => 'position:relative;z-index:{{V}}' ),
	);
}

/**
 * The Position section: where an element sits in a container whose
 * arrangement is Free (shown only there). Each value is a CSS variable the
 * free container reads (front.css), so the element keeps its own layout
 * anywhere else. The horizontal place counts from the start side (the left
 * in English, the right in Arabic), as the spacing controls do.
 *
 * @return array
 */
function yalla_editor_position_controls() {
	$free = array(
		'default'    => '',
		'max'        => 3000,
		'responsive' => true,
		'free'       => true,
	);
	return yalla_editor_section(
		'advanced',
		_x( 'Position', 'where an element is placed in its container', 'yalla' ),
		array(
			'_fx' => $free + array(
				'type'  => 'slider',
				'label' => __( 'From the start side', 'yalla' ),
				'units' => array( '%', 'px' ),
				'css'   => array( '{{SELF}}' => '--ye-fx:{{V}}' ),
			),
			'_fy' => $free + array(
				'type'  => 'slider',
				'label' => __( 'From the top', 'yalla' ),
				'units' => array( 'px', '%' ),
				'css'   => array( '{{SELF}}' => '--ye-fy:{{V}}' ),
			),
			'_fw' => $free + array(
				'type'  => 'slider',
				'label' => __( 'Width', 'yalla' ),
				'units' => array( '%', 'px' ),
				'css'   => array( '{{SELF}}' => '--ye-fw:{{V}}' ),
			),
			'_fh' => $free + array(
				'type'  => 'slider',
				'label' => __( 'Height (empty: as tall as its content)', 'yalla' ),
				'units' => array( 'px' ),
				'css'   => array( '{{SELF}}' => '--ye-fh:{{V}}' ),
			),
		)
	);
}

/**
 * The container: a flex or grid box that holds widgets and other containers.
 *
 * @return array
 */
function yalla_editor_container_def() {
	static $def = null;
	if ( null !== $def ) {
		return $def;
	}
	$in       = '{{SELF}} > .ye-con-in';
	$controls = yalla_editor_section(
		'content',
		__( 'Container', 'yalla' ),
		array(
			'arrange'  => array(
				'type'    => 'choose',
				'label'   => __( 'Arrangement', 'yalla' ),
				'default' => '',
				'help'    => __( 'Free: drag each element to an exact place, overlapping others if you like.', 'yalla' ),
				'options' => array(
					''     => __( 'Automatic', 'yalla' ),
					'free' => _x( 'Free', 'arrangement of a container: elements placed anywhere', 'yalla' ),
				),
			),
			'free_m'   => array(
				'type'    => 'switch',
				'label'   => __( 'Keep free positions on mobile', 'yalla' ),
				'default' => '',
				'help'    => __( 'Off: on mobile the elements stand one under the other.', 'yalla' ),
				'show_if' => array( 'arrange' => 'free' ),
			),
			// The height the elements need, measured by the editor when they move.
			'free_h'   => array(
				'type'       => 'slider',
				'label'      => __( 'Height of the free area', 'yalla' ),
				'default'    => '',
				'units'      => array( 'px' ),
				'max'        => 20000,
				'responsive' => true,
				'auto'       => true,
				'show_if'    => array( 'arrange' => 'free' ),
				'css'        => array( $in => '--ye-free-h:{{V}}' ),
			),
			'layout'   => array(
				'type'    => 'choose',
				'label'   => __( 'Layout', 'yalla' ),
				'default' => 'flex',
				'show_if' => array( 'arrange' => '' ),
				'options' => array(
					'flex' => array( __( 'Flexbox', 'yalla' ), 'list' ),
					'grid' => array( __( 'Grid', 'yalla' ), 'grid' ),
				),
			),
			'width_in' => array(
				'type'    => 'choose',
				'label'   => __( 'Content width', 'yalla' ),
				'default' => 'boxed',
				'options' => array(
					'boxed' => array( __( 'Boxed', 'yalla' ), 'box' ),
					'full'  => array( __( 'Full width', 'yalla' ), 'arrow-right' ),
				),
			),
			'boxed'    => array(
				'type'       => 'slider',
				'label'      => __( 'Content width (boxed)', 'yalla' ),
				'default'    => '',
				'units'      => array( 'px', '%', 'vw' ),
				'max'        => 2000,
				'responsive' => true,
				'show_if'    => array( 'width_in' => 'boxed' ),
				'css'        => array( $in => 'max-width:{{V}}' ),
			),
			'width'    => array(
				'type'       => 'slider',
				'label'      => __( 'Width', 'yalla' ),
				'default'    => '',
				'units'      => array( '%', 'px', 'vw' ),
				'max'        => 2000,
				'responsive' => true,
				'css'        => array( '{{SELF}}' => 'width:{{V}};max-width:100%' ),
			),
			'min_h'    => array(
				'type'       => 'slider',
				'label'      => __( 'Minimum height', 'yalla' ),
				'default'    => '',
				'units'      => array( 'px', 'vh', 'em' ),
				'max'        => 1400,
				'responsive' => true,
				'css'        => array( $in => '--ye-min-h:{{V}};min-height:{{V}}' ),
			),
			'tag'      => array(
				'type'    => 'select',
				'label'   => __( 'HTML tag', 'yalla' ),
				'default' => 'div',
				'options' => array(
					'div'     => 'div',
					'section' => 'section',
					'header'  => 'header',
					'footer'  => 'footer',
					'article' => 'article',
					'aside'   => 'aside',
					'nav'     => 'nav',
				),
			),
			'link'     => array(
				'type'    => 'url',
				'label'   => __( 'Link (the whole container)', 'yalla' ),
				'default' => array(),
			),
		)
	);
	$controls += yalla_editor_section(
		'content',
		__( 'Items', 'yalla' ),
		array(
			'dir'     => array(
				'type'       => 'choose',
				'label'      => __( 'Direction', 'yalla' ),
				'default'    => 'column',
				'responsive' => true,
				'show_if'    => array(
					'layout'  => 'flex',
					'arrange' => '',
				),
				'options'    => array(
					'row'            => array( __( 'Row', 'yalla' ), 'arrow-right' ),
					'column'         => array( __( 'Column', 'yalla' ), 'chevron-down' ),
					'row-reverse'    => array( __( 'Row, reversed', 'yalla' ), 'arrow-left' ),
					'column-reverse' => array( __( 'Column, reversed', 'yalla' ), 'chevron-up' ),
				),
				'css'        => array( $in => 'flex-direction:{{V}}' ),
			),
			'cols'    => array(
				'type'       => 'number',
				'label'      => __( 'Columns', 'yalla' ),
				'default'    => '3',
				'min'        => 1,
				'max'        => 12,
				'responsive' => true,
				'show_if'    => array(
					'layout'  => 'grid',
					'arrange' => '',
				),
				'css'        => array( $in => 'grid-template-columns:repeat({{V}},minmax(0,1fr))' ),
			),
			'justify' => array(
				'type'       => 'choose',
				'label'      => __( 'Justify content', 'yalla' ),
				'default'    => '',
				'responsive' => true,
				'show_if'    => array( 'arrange' => '' ),
				'options'    => array(
					'flex-start'    => array( __( 'Start', 'yalla' ), 'arrow-left' ),
					'center'        => array( __( 'Centre', 'yalla' ), 'minus' ),
					'flex-end'      => array( __( 'End', 'yalla' ), 'arrow-right' ),
					'space-between' => array( __( 'Space between', 'yalla' ), 'menu' ),
					'space-around'  => array( __( 'Space around', 'yalla' ), 'list' ),
					'space-evenly'  => array( __( 'Space evenly', 'yalla' ), 'grid' ),
				),
				'css'        => array( $in => 'justify-content:{{V}}' ),
			),
			'align'   => array(
				'type'       => 'choose',
				'label'      => __( 'Align items', 'yalla' ),
				'default'    => '',
				'responsive' => true,
				'show_if'    => array( 'arrange' => '' ),
				'options'    => array(
					'flex-start' => array( __( 'Start', 'yalla' ), 'chevron-up' ),
					'center'     => array( __( 'Centre', 'yalla' ), 'minus' ),
					'flex-end'   => array( __( 'End', 'yalla' ), 'chevron-down' ),
					'stretch'    => array( __( 'Stretch', 'yalla' ), 'grid' ),
				),
				'css'        => array( $in => 'align-items:{{V}}' ),
			),
			'gap'     => array(
				'type'       => 'slider',
				'label'      => __( 'Gap between items', 'yalla' ),
				'default'    => '20px',
				'units'      => array( 'px', 'em', 'rem', '%' ),
				'max'        => 200,
				'responsive' => true,
				'css'        => array( $in => 'gap:{{V}}' ),
			),
			'wrap'    => array(
				'type'       => 'choose',
				'label'      => __( 'Wrap', 'yalla' ),
				'default'    => '',
				'responsive' => true,
				'show_if'    => array(
					'layout'  => 'flex',
					'arrange' => '',
				),
				'options'    => array(
					'nowrap' => array( __( 'No wrap', 'yalla' ), 'arrow-right' ),
					'wrap'   => array( __( 'Wrap', 'yalla' ), 'refresh' ),
				),
				'css'        => array( $in => 'flex-wrap:{{V}}' ),
			),
		)
	);
	$controls += yalla_editor_section(
		'style',
		__( 'Background', 'yalla' ),
		array(
			'bg' => array(
				'type'  => 'background',
				'label' => __( 'Background', 'yalla' ),
			),
		)
	);
	$controls += yalla_editor_section(
		'style',
		__( 'Border', 'yalla' ),
		array(
			'bd'     => array(
				'type'  => 'border',
				'label' => __( 'Border', 'yalla' ),
			),
			'radius' => array(
				'type'       => 'dims',
				'label'      => __( 'Corner radius', 'yalla' ),
				'default'    => array(),
				'units'      => array( 'px', '%', 'em' ),
				'prop'       => 'border-radius',
				'corners'    => true,
				'responsive' => true,
			),
			'shadow' => array(
				'type'    => 'shadow',
				'label'   => __( 'Shadow', 'yalla' ),
				'default' => array(),
				'css'     => array( '{{SELF}}' => 'box-shadow:{{V}}' ),
			),
		)
	);
	$controls += yalla_editor_section(
		'style',
		__( 'Text', 'yalla' ),
		array(
			'color' => array(
				'type'    => 'color',
				'label'   => __( 'Text colour', 'yalla' ),
				'default' => '',
				'css'     => array( '{{SELF}}' => 'color:{{V}}' ),
			),
		)
	);
	$controls += yalla_editor_advanced_controls( true );
	$def       = array(
		'title'    => __( 'Container', 'yalla' ),
		'icon'     => 'grid',
		'group'    => 'layout',
		'keywords' => array( 'section', 'column', 'row', 'flex', 'grid' ),
		'controls' => $controls,
		'render'   => null,
	);
	return $def;
}

/**
 * The settings of an element with its controls' defaults filled in.
 *
 * @param array $def  Definition.
 * @param array $node Element.
 * @return array
 */
function yalla_editor_settings( array $def, array $node ) {
	$s = isset( $node['s'] ) && is_array( $node['s'] ) ? $node['s'] : array();
	foreach ( $def['controls'] as $id => $c ) {
		if ( ! array_key_exists( $id, $s ) ) {
			$s[ $id ] = $c['default'];
		}
	}
	return $s;
}

/**
 * The definitions handed to the editor (no render callbacks).
 *
 * @return array
 */
function yalla_editor_defs_for_js() {
	$out = array( '__container' => yalla_editor_def_for_js( yalla_editor_container_def() ) );
	// The Yalla Academy look has its own sections: the classic ones (styled
	// for the classic looks) are not offered there, though pages that hold
	// them still open and show.
	$academy = function_exists( 'yalla_ac_active' ) && yalla_ac_active();
	foreach ( yalla_editor_widgets() as $name => $def ) {
		$out[ $name ] = yalla_editor_def_for_js( $def );
		if ( $academy && 0 === strpos( $name, 'yalla-' ) ) {
			$out[ $name ]['hidden'] = true;
		}
	}
	return $out;
}

/**
 * One definition for the editor.
 *
 * @param array $def Definition.
 * @return array
 */
function yalla_editor_def_for_js( array $def ) {
	$controls = array();
	foreach ( $def['controls'] as $id => $c ) {
		$controls[] = yalla_editor_control_for_js( $id, $c );
	}
	return array(
		'title'    => (string) $def['title'],
		'icon'     => (string) $def['icon'],
		'group'    => (string) $def['group'],
		'keywords' => array_values( (array) $def['keywords'] ),
		'controls' => $controls,
	);
}

/**
 * One control for the editor: options and repeater fields as ordered lists
 * (JavaScript objects would reorder number-like keys).
 *
 * @param string $id Control id.
 * @param array  $c  Control.
 * @return array
 */
function yalla_editor_control_for_js( $id, array $c ) {
	unset( $c['css'], $c['map'] );
	if ( 'code' === $c['type'] && ! current_user_can( 'unfiltered_html' ) ) {
		$c['help'] = __( 'Scripts and some HTML are removed when you save: your account can’t add unfiltered HTML.', 'yalla' );
	}
	if ( isset( $c['options'] ) && is_array( $c['options'] ) ) {
		$list = array();
		foreach ( $c['options'] as $value => $label ) {
			$list[] = is_array( $label ) ? array( (string) $value, (string) $label[0], isset( $label[1] ) ? (string) $label[1] : '' ) : array( (string) $value, (string) $label );
		}
		$c['options'] = $list;
	}
	if ( isset( $c['fields'] ) && is_array( $c['fields'] ) ) {
		$fields = array();
		foreach ( $c['fields'] as $fid => $f ) {
			$fields[] = yalla_editor_control_for_js( $fid, wp_parse_args( $f, array( 'default' => '' ) ) );
		}
		$c['fields'] = $fields;
	}
	if ( isset( $c['show_if'] ) ) {
		$c['show_if'] = array_map(
			function ( $v ) {
				return array_map( 'strval', (array) $v );
			},
			(array) $c['show_if']
		);
	}
	return array( 'id' => (string) $id ) + $c;
}
