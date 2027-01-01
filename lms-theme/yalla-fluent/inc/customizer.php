<?php
/**
 * Customizer › Fluent: one part for each section of the look, built from
 * yalla_fl_fields().
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the settings.
 *
 * @param WP_Customize_Manager $wp Manager.
 */
function yalla_fl_customize( $wp ) {
	$active = function () {
		return yalla_fl_active();
	};
	$wp->add_panel(
		'yalla_fl',
		array(
			'title'           => __( 'Fluent', 'yalla' ),
			'description'     => __( 'The texts, lists and pictures of the Fluent look. A list is written one item to a line, with | between the parts of an item.', 'yalla' ),
			'priority'        => 31,
			'active_callback' => $active,
		)
	);
	$sections = array(
		'header' => __( 'Header', 'yalla' ),
		'hero'   => __( 'Top of the front page', 'yalla' ),
	) + yalla_fl_sections() + array( 'end' => __( 'Closing part and footer', 'yalla' ) );
	foreach ( $sections as $key => $label ) {
		$wp->add_section(
			'yalla_fl_' . $key,
			array(
				'title' => $label,
				'panel' => 'yalla_fl',
			)
		);
	}
	$i = 0;
	foreach ( array_keys( yalla_fl_sections() ) as $key ) {
		++$i;
		$wp->add_setting(
			'yalla_fl_' . $key . '_on',
			array(
				'default'           => true,
				'sanitize_callback' => 'yalla_theme_sanitize_bool',
			)
		);
		$wp->add_control(
			'yalla_fl_' . $key . '_on',
			array(
				'label'   => __( 'Show this section', 'yalla' ),
				'section' => 'yalla_fl_' . $key,
				'type'    => 'checkbox',
			)
		);
		$wp->add_setting(
			'yalla_fl_' . $key . '_order',
			array(
				'default'           => $i,
				'sanitize_callback' => 'absint',
			)
		);
		$wp->add_control(
			'yalla_fl_' . $key . '_order',
			array(
				'label'   => __( 'Its place on the page', 'yalla' ),
				'section' => 'yalla_fl_' . $key,
				'type'    => 'number',
			)
		);
	}
	$icons = array_keys( yalla_fl_icons() );
	foreach ( yalla_fl_fields() as $key => $f ) {
		$type  = $f[2];
		$clean = array(
			'checkbox' => 'yalla_theme_sanitize_bool',
			'url'      => 'esc_url_raw',
			'number'   => 'absint',
			'textarea' => 'sanitize_textarea_field',
			'icon'     => 'sanitize_key',
		);
		$wp->add_setting(
			'yalla_fl_' . $key,
			array(
				'default'           => yalla_fl_default( $key ),
				'sanitize_callback' => isset( $clean[ $type ] ) ? $clean[ $type ] : 'sanitize_text_field',
			)
		);
		$args = array(
			'label'   => $f[1],
			'section' => 'yalla_fl_' . $f[0],
			'type'    => 'icon' === $type ? 'select' : $type,
		);
		if ( 'icon' === $type ) {
			$args['choices'] = array_combine( $icons, $icons );
		}
		$wp->add_control( 'yalla_fl_' . $key, $args );
	}
}
add_action( 'customize_register', 'yalla_fl_customize', 20 );

/**
 * The look's saved texts, for Polylang and WPML.
 *
 * @param array<string,bool> $mods Theme mod => several lines.
 * @return array<string,bool>
 */
function yalla_fl_translatable( $mods ) {
	foreach ( yalla_fl_fields() as $key => $f ) {
		if ( in_array( $f[2], array( 'text', 'textarea' ), true ) ) {
			$mods[ 'yalla_fl_' . $key ] = 'textarea' === $f[2];
		}
	}
	return $mods;
}
add_filter( 'yalla_theme_translatable_mods', 'yalla_fl_translatable' );
