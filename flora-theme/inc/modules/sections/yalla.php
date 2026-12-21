<?php
/**
 * Yalla Editor adapter: each section becomes the widget "flora-<id>" in the
 * "flora" group (named "Flower shop" in inc/yalla/compat.php), its controls
 * made from the section schema. The editor adds its own Advanced tab
 * (spacing, background, border, visibility…) to every widget.
 *
 * Elementor pages converted by the editor: its importer maps same-named
 * widgets only for "yalla-"/"yac-" names, so a "flora-" Elementor widget
 * would arrive as an HTML block. The `yalla_editor_import` filter below
 * turns those blocks back into "flora-" widgets with their Elementor
 * settings (same keys), so nothing is lost.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The editor's control for a schema control.
 *
 * @param array $c Schema control.
 * @return array|null
 */
function yf_sections_yalla_control( array $c ) {
	$types = array(
		'text'     => 'text',
		'textarea' => 'textarea',
		'richtext' => 'editor',
		'image'    => 'media',
		'gallery'  => 'gallery',
		'url'      => 'url',
		'select'   => 'select',
		'category' => 'select',
		'toggle'   => 'switch',
		'number'   => 'number',
		'color'    => 'color',
		'repeater' => 'repeater',
	);
	if ( ! isset( $types[ $c['type'] ] ) ) {
		return null;
	}
	$out = array(
		'type'    => $types[ $c['type'] ],
		'label'   => (string) $c['label'],
		'default' => yf_sections_yalla_default( $c, $c['default'] ),
	);
	if ( '' !== (string) ( $c['help'] ?? '' ) ) {
		$out['help'] = (string) $c['help'];
	}
	if ( 'select' === $c['type'] ) {
		$out['options'] = array_map( 'strval', (array) ( $c['options'] ?? array() ) );
	}
	if ( 'category' === $c['type'] ) {
		$out['options'] = yf_sections_category_options();
	}
	if ( 'number' === $c['type'] ) {
		foreach ( array( 'min', 'max' ) as $k ) {
			if ( isset( $c[ $k ] ) ) {
				$out[ $k ] = $c[ $k ];
			}
		}
	}
	if ( 'repeater' === $c['type'] ) {
		$out['fields'] = array();
		foreach ( (array) $c['fields'] as $fk => $f ) {
			$fc = yf_sections_yalla_control( $f );
			if ( $fc ) {
				$out['fields'][ $fk ] = $fc;
			}
		}
		if ( ! empty( $c['title_field'] ) ) {
			$out['title_field'] = (string) $c['title_field'];
		}
	}
	if ( ! empty( $c['show_if'] ) ) {
		$out['show_if'] = array();
		foreach ( (array) $c['show_if'] as $k => $v ) {
			$out['show_if'][ $k ] = array_map(
				function ( $x ) {
					return true === $x ? 'yes' : ( false === $x ? '' : (string) $x );
				},
				(array) $v
			);
		}
	}
	return $out;
}

/**
 * A schema default in the editor's value form.
 *
 * @param array $c Control.
 * @param mixed $v Default.
 * @return mixed
 */
function yf_sections_yalla_default( array $c, $v ) {
	switch ( $c['type'] ) {
		case 'toggle':
			return $v ? 'yes' : '';
		case 'number':
			return is_numeric( $v ) ? (string) $v : '';
		case 'image':
			$m = yf_sections_media( $v );
			return $m ? array(
				'id'  => $m['id'],
				'url' => $m['id'] ? (string) wp_get_attachment_url( $m['id'] ) : $m['url'],
			) : array();
		case 'gallery':
		case 'url':
			return is_array( $v ) ? $v : array();
		case 'repeater':
			$rows = array();
			foreach ( is_array( $v ) ? $v : array() as $i => $row ) {
				if ( ! is_array( $row ) ) {
					continue;
				}
				$r = array( '_id' => isset( $row['_id'] ) ? (string) $row['_id'] : 'r' . $i );
				foreach ( (array) $c['fields'] as $fk => $f ) {
					$r[ $fk ] = yf_sections_yalla_default( $f, array_key_exists( $fk, $row ) ? $row[ $fk ] : $f['default'] );
				}
				$rows[] = $r;
			}
			return $rows;
	}
	return is_scalar( $v ) ? (string) $v : '';
}

/**
 * Registers the sections as Yalla Editor widgets.
 */
function yf_sections_yalla_widgets() {
	if ( ! function_exists( 'yalla_editor_register_widget' ) || ! function_exists( 'yalla_editor_section' ) ) {
		return;
	}
	// With the Yalla Editor off, nobody can open the editor; pages already
	// built with it keep showing on the site, so their widgets stay known there.
	if ( ! yf_builder_on( 'yalla' ) && is_admin() ) {
		return;
	}
	foreach ( yf_sections() as $id => $def ) {
		$groups = array();
		foreach ( $def['controls'] as $key => $c ) {
			$yc = yf_sections_yalla_control( $c );
			if ( ! $yc ) {
				continue;
			}
			$tab   = 'style' === $c['tab'] ? 'style' : 'content';
			$label = '' !== $c['group'] ? $c['group'] : ( 'style' === $tab ? __( 'Section', 'yalla-flora' ) : $def['title'] );
			$groups[ $tab . '|' . $label ][ $key ] = $yc;
		}
		$controls = array();
		foreach ( $groups as $gk => $list ) {
			list( $tab, $label ) = explode( '|', $gk, 2 );
			$controls           += yalla_editor_section( $tab, $label, $list );
		}
		yalla_editor_register_widget(
			'flora-' . $id,
			array(
				'title'    => $def['title'],
				'icon'     => $def['icon'],
				'group'    => 'flora',
				'keywords' => (array) $def['keywords'],
				'controls' => $controls,
				'script'   => false, // The sections load their own script (assets/js/sections.js).
				'render'   => function ( array $s, array $ctx ) use ( $id ) {
					$html = yf_get_section(
						$id,
						$s,
						array(
							'edit'    => ! empty( $ctx['edit'] ),
							'builder' => 'yalla',
							'el'      => isset( $ctx['id'] ) ? 'ye' . $ctx['id'] : '',
						)
					);
					if ( '' === $html && ! empty( $ctx['edit'] ) ) {
						$def = yf_section_def( $id );
						/* translators: %s: section name */
						return yf_sec_note( sprintf( __( '%s: nothing to show yet on this site. Visitors see nothing here until there is.', 'yalla-flora' ), $def ? $def['title'] : $id ), array( 'edit' => true ) );
					}
					return $html;
				},
			)
		);
	}
}
add_action( 'yalla_editor_register', 'yf_sections_yalla_widgets' );

/**
 * Turns the HTML blocks that came from "flora-" Elementor widgets back into
 * "flora-" Yalla Editor widgets with their settings.
 *
 * @param array   $found array( 'els' => elements, 'from' => source, … ).
 * @param WP_Post $post  The page.
 * @return array
 */
function yf_sections_yalla_import( $found, $post ) {
	if ( ! $post instanceof WP_Post ) {
		return $found;
	}
	// An empty home page opens with the home sections, ready to edit.
	if ( ( ! is_array( $found ) || empty( $found['els'] ) ) && (int) $post->ID === yf_sections_front_id() && '' === yf_sections_page_builder( $post->ID ) ) {
		$els = yf_sections_yalla_home_els();
		return $els ? array(
			'els'    => $els,
			'from'   => 'template',
			'layout' => 'full',
		) : $found;
	}
	if ( ! is_array( $found ) || empty( $found['els'] ) || ( isset( $found['from'] ) && 'elementor' !== $found['from'] ) ) {
		return $found;
	}
	$raw  = get_post_meta( $post->ID, '_elementor_data', true );
	$data = is_string( $raw ) ? json_decode( $raw, true ) : ( is_array( $raw ) ? $raw : null );
	if ( ! is_array( $data ) ) {
		return $found;
	}
	$ours = array();
	$walk = function ( array $els ) use ( &$walk, &$ours ) {
		foreach ( $els as $el ) {
			if ( ! is_array( $el ) ) {
				continue;
			}
			if ( isset( $el['widgetType'], $el['id'] ) && 0 === strpos( (string) $el['widgetType'], 'flora-' ) ) {
				$ours[ (string) $el['id'] ] = array( substr( (string) $el['widgetType'], 6 ), isset( $el['settings'] ) && is_array( $el['settings'] ) ? $el['settings'] : array() );
			}
			if ( ! empty( $el['elements'] ) && is_array( $el['elements'] ) ) {
				$walk( $el['elements'] );
			}
		}
	};
	$walk( $data );
	if ( ! $ours ) {
		return $found;
	}
	$found['els'] = yf_sections_yalla_import_els( $found['els'], $ours );
	return $found;
}
add_filter( 'yalla_editor_import', 'yf_sections_yalla_import', 10, 2 );

/**
 * Replaces matching HTML widgets in a list of editor elements.
 *
 * @param array $els  Elements.
 * @param array $ours Elementor id => array( section id, settings ).
 * @return array
 */
function yf_sections_yalla_import_els( array $els, array $ours ) {
	$all = function_exists( 'yalla_editor_widgets' ) ? yalla_editor_widgets() : array();
	foreach ( $els as $i => $node ) {
		if ( ! is_array( $node ) ) {
			continue;
		}
		if ( ! empty( $node['c'] ) && is_array( $node['c'] ) ) {
			$els[ $i ]['c'] = yf_sections_yalla_import_els( $node['c'], $ours );
		}
		if ( ! isset( $node['w'] ) || 'html' !== $node['w'] || empty( $node['s']['code'] ) || ! is_string( $node['s']['code'] ) ) {
			continue;
		}
		if ( ! preg_match( '/data-yf-el="([A-Za-z0-9_-]+)"/', $node['s']['code'], $m ) || ! isset( $ours[ $m[1] ] ) ) {
			continue;
		}
		list( $sid, $es ) = $ours[ $m[1] ];
		$name             = 'flora-' . $sid;
		if ( ! isset( $all[ $name ] ) ) {
			continue;
		}
		$s = array();
		foreach ( (array) $node['s'] as $k => $v ) {
			if ( '_' === substr( (string) $k, 0, 1 ) ) {
				$s[ $k ] = $v; // Keep the box settings the importer read (spacing, background…).
			}
		}
		foreach ( $all[ $name ]['controls'] as $cid => $c ) {
			if ( '_' === substr( $cid, 0, 1 ) || ! array_key_exists( $cid, $es ) ) {
				continue;
			}
			$v = function_exists( 'yalla_editor_imp_el_value' ) ? yalla_editor_imp_el_value( $c, $es[ $cid ] ) : $es[ $cid ];
			if ( null !== $v ) {
				$s[ $cid ] = $v;
			}
		}
		$els[ $i ]['w'] = $name;
		$els[ $i ]['s'] = $s;
	}
	return $els;
}

/**
 * The home sections as Yalla Editor elements: one full-width container per
 * section, holding its widget with the default settings.
 *
 * @return array
 */
function yf_sections_yalla_home_els() {
	$all = function_exists( 'yalla_editor_widgets' ) ? yalla_editor_widgets() : array();
	$id  = function () {
		return function_exists( 'yalla_editor_imp_id' ) ? yalla_editor_imp_id() : strtolower( wp_generate_password( 7, false ) );
	};
	$els = array();
	foreach ( yf_sections_home_rows() as $r ) {
		if ( ! $r['on'] || ! isset( $all[ 'flora-' . $r['id'] ] ) ) {
			continue;
		}
		$els[] = array(
			'id' => $id(),
			't'  => 'c',
			's'  => array(
				'width_in' => 'full',
				'gap'      => '0px',
				'_padding' => array(
					't' => '0',
					'e' => '0',
					'b' => '0',
					's' => '0',
					'u' => 'px',
				),
			),
			'c'  => array(
				array(
					'id' => $id(),
					't'  => 'w',
					'w'  => 'flora-' . $r['id'],
					's'  => array(),
				),
			),
		);
	}
	return $els;
}
