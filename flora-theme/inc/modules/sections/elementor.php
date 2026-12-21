<?php
/**
 * Elementor adapter: each section becomes the Elementor widget
 * "flora-<id>" in the "Flower shop" category, its controls made from the
 * section schema (same keys and defaults as the Yalla Editor widget).
 * Nothing loads unless Elementor is active and switched on in
 * Flora Admin › General › Page builders.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether the Elementor widgets are on.
 *
 * @return bool
 */
function yf_sections_elementor_on() {
	return did_action( 'elementor/loaded' ) && yf_builder_on( 'elementor' );
}

/**
 * The "Flower shop" category.
 *
 * @param \Elementor\Elements_Manager $manager Elements manager.
 */
function yf_sections_elementor_category( $manager ) {
	if ( ! yf_sections_elementor_on() ) {
		return;
	}
	$manager->add_category(
		'yf-flora',
		array(
			'title' => __( 'Flower shop', 'yalla-flora' ),
			'icon'  => 'eicon-folder',
		)
	);
}
add_action( 'elementor/elements/categories_registered', 'yf_sections_elementor_category' );

/**
 * Registers one widget per section.
 *
 * @param \Elementor\Widgets_Manager $manager Widgets manager.
 */
function yf_sections_elementor_widgets( $manager ) {
	if ( ! yf_sections_elementor_on() || ! class_exists( '\Elementor\Widget_Base' ) ) {
		return;
	}
	require_once YF_DIR . 'inc/modules/sections/class-yf-sections-elementor-widget.php';
	foreach ( array_keys( yf_sections() ) as $id ) {
		$manager->register( new YF_Sections_Elementor_Widget( array(), array( 'yf_section' => $id ) ) );
	}
}
add_action( 'elementor/widgets/register', 'yf_sections_elementor_widgets' );

/**
 * Elementor's control for a schema control.
 *
 * @param array $c Schema control.
 * @return array|null array( args ) for add_control().
 */
function yf_sections_elementor_control( array $c ) {
	$types = array(
		'text'     => 'text',
		'textarea' => 'textarea',
		'richtext' => 'wysiwyg',
		'image'    => 'media',
		'gallery'  => 'gallery',
		'url'      => 'url',
		'select'   => 'select',
		'category' => 'select',
		'toggle'   => 'switcher',
		'number'   => 'number',
		'color'    => 'color',
		'repeater' => 'repeater',
	);
	if ( ! isset( $types[ $c['type'] ] ) ) {
		return null;
	}
	$args = array(
		'label'   => (string) $c['label'],
		'type'    => $types[ $c['type'] ],
		'default' => yf_sections_elementor_default( $c, $c['default'] ),
	);
	if ( in_array( $c['type'], array( 'text', 'textarea', 'richtext', 'url', 'gallery', 'image' ), true ) ) {
		$args['label_block'] = true;
	}
	if ( in_array( $c['type'], array( 'text', 'textarea', 'richtext' ), true ) ) {
		$args['dynamic'] = array( 'active' => true );
	}
	if ( 'textarea' === $c['type'] ) {
		$args['rows'] = 4;
	}
	if ( '' !== (string) ( $c['help'] ?? '' ) ) {
		$args['description'] = (string) $c['help'];
	}
	if ( 'select' === $c['type'] ) {
		$args['options'] = array_map( 'strval', (array) ( $c['options'] ?? array() ) );
	}
	if ( 'category' === $c['type'] ) {
		$args['options'] = yf_sections_category_options();
	}
	if ( 'toggle' === $c['type'] ) {
		$args['return_value'] = 'yes';
		$args['label_on']     = __( 'On', 'yalla-flora' );
		$args['label_off']    = __( 'Off', 'yalla-flora' );
	}
	if ( 'number' === $c['type'] ) {
		foreach ( array( 'min', 'max' ) as $k ) {
			if ( isset( $c[ $k ] ) ) {
				$args[ $k ] = $c[ $k ];
			}
		}
	}
	if ( 'url' === $c['type'] ) {
		$args['placeholder'] = 'https://';
	}
	if ( 'repeater' === $c['type'] ) {
		$rep = new \Elementor\Repeater();
		foreach ( (array) $c['fields'] as $fk => $f ) {
			$fa = yf_sections_elementor_control( $f );
			if ( $fa ) {
				$rep->add_control( $fk, $fa );
			}
		}
		$args['fields'] = $rep->get_controls();
		if ( ! empty( $c['title_field'] ) ) {
			$args['title_field'] = '{{{ ' . sanitize_key( $c['title_field'] ) . ' }}}';
		}
	}
	if ( ! empty( $c['show_if'] ) ) {
		$args['condition'] = array();
		foreach ( (array) $c['show_if'] as $k => $v ) {
			$vals                    = array_map(
				function ( $x ) {
					return true === $x ? 'yes' : ( false === $x ? '' : (string) $x );
				},
				(array) $v
			);
			$args['condition'][ $k ] = 1 === count( $vals ) ? $vals[0] : $vals;
		}
	}
	return $args;
}

/**
 * A schema default in Elementor's value form.
 *
 * @param array $c Control.
 * @param mixed $v Default.
 * @return mixed
 */
function yf_sections_elementor_default( array $c, $v ) {
	switch ( $c['type'] ) {
		case 'toggle':
			return $v ? 'yes' : '';
		case 'number':
			return is_numeric( $v ) ? $v : '';
		case 'image':
			$m = yf_sections_media( $v );
			return $m ? array(
				'id'  => $m['id'],
				'url' => $m['id'] ? (string) wp_get_attachment_url( $m['id'] ) : $m['url'],
			) : array(
				'id'  => '',
				'url' => '',
			);
		case 'gallery':
			return is_array( $v ) ? $v : array();
		case 'url':
			$u = is_array( $v ) && ! empty( $v['url'] ) ? (string) $v['url'] : '';
			return array(
				'url'         => $u,
				'is_external' => '',
				'nofollow'    => '',
			);
		case 'repeater':
			$rows = array();
			foreach ( is_array( $v ) ? $v : array() as $i => $row ) {
				if ( ! is_array( $row ) ) {
					continue;
				}
				$r = array( '_id' => isset( $row['_id'] ) ? (string) $row['_id'] : 'r' . $i );
				foreach ( (array) $c['fields'] as $fk => $f ) {
					$r[ $fk ] = yf_sections_elementor_default( $f, array_key_exists( $fk, $row ) ? $row[ $fk ] : $f['default'] );
				}
				$rows[] = $r;
			}
			return $rows;
	}
	return is_scalar( $v ) ? (string) $v : '';
}
