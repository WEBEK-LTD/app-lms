<?php
/**
 * The section registry: one neutral schema of controls per section, read by
 * both editors' adapters and by yf_section().
 *
 * A definition:
 *
 *     yf_register_section( 'occasions', array(
 *         'title'    => __( 'Occasions', 'yalla-flora' ),
 *         'desc'     => __( 'A row of occasions with arch thumbnails.', 'yalla-flora' ),
 *         'icon'     => 'tag',              // theme icon key (Yalla Editor panel)
 *         'eicon'    => 'eicon-tags',       // Elementor panel icon
 *         'keywords' => array( 'birthday', 'love' ),
 *         'script'   => true,               // needs assets/js/sections.js
 *         'tone'     => 'paper2',           // default background tone
 *         'controls' => array(
 *             'title' => array( 'type' => 'text', 'label' => …, 'default' => __( … ), 'i18n' => true ),
 *             'items' => array( 'type' => 'repeater', 'fields' => array( … ), 'default' => array( rows ) ),
 *             'q'     => array( 'type' => 'products' ), // expands to q_source, q_cat, q_tag, q_ids, q_limit
 *         ),
 *         'render'   => array( … ),         // hidden render defaults (not editable), or a callable( $args ) returning HTML
 *     ) );
 *
 * Control keys: type, label, default, help, options (select), min, max,
 * fields (repeater), title_field (repeater), show_if (key => value|values),
 * tab (content|style), group (panel section label), i18n (visitor text: the
 * admin edits it per language page, the default is a __() string).
 *
 * Types: text, textarea, richtext, image, gallery, url, select, toggle,
 * number, color, repeater, category (a product category select),
 * products (a product query: expands into five controls).
 *
 * Values handed to the templates are normalised whatever the builder:
 * image = array( id, url, alt ), gallery = list of images,
 * url = array( url, blank, nofollow ), toggle = bool, number = int|float,
 * repeater = list of rows (normalised the same way).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Stores or reads the raw definitions.
 *
 * @param string|null $id  Section id to add.
 * @param array|null  $def Definition.
 * @return array
 */
function yf_sections_store( $id = null, $def = null ) {
	static $all = array();
	if ( null !== $id && is_array( $def ) ) {
		$all[ $id ] = $def;
	}
	return $all;
}

/**
 * Registers a section.
 *
 * @param string $id  Section id (a-z, 0-9, -): its template is template-parts/sections/<id>.php.
 * @param array  $def Definition (see the top of this file).
 */
function yf_register_section( $id, array $def ) {
	$id = sanitize_key( $id );
	if ( '' === $id ) {
		return;
	}
	$def = wp_parse_args(
		$def,
		array(
			'title'    => $id,
			'desc'     => '',
			'icon'     => 'grid',
			'eicon'    => 'eicon-site-identity',
			'keywords' => array(),
			'controls' => array(),
			'render'   => array(),
			'script'   => false,
			'tone'     => '',
			'common'   => true,
			'home'     => true,
		)
	);
	$controls = yf_sections_expand( (array) $def['controls'] );
	if ( $def['common'] ) {
		$controls += yf_sections_common_controls( (string) $def['tone'] );
	}
	$def['controls'] = $controls;
	$def['id']       = $id;
	yf_sections_store( $id, $def );
}

/**
 * Every section, registered once (on first use, so __() defaults are in the
 * language of the request).
 *
 * @return array id => definition.
 */
function yf_sections() {
	static $done = false;
	if ( ! $done ) {
		$done = true;
		/**
		 * Register page sections here with yf_register_section().
		 */
		do_action( 'yf_sections_register' );
	}
	return yf_sections_store();
}

/**
 * One section's definition.
 *
 * @param string $id Section id.
 * @return array|null
 */
function yf_section_def( $id ) {
	$all = yf_sections();
	return isset( $all[ $id ] ) ? $all[ $id ] : null;
}

/**
 * Style controls every section has: background tone and spacing.
 *
 * @param string $tone Default tone.
 * @return array
 */
function yf_sections_common_controls( $tone = '' ) {
	$group = __( 'Section', 'yalla-flora' );
	return array(
		'tone'  => array(
			'type'    => 'select',
			'label'   => __( 'Background', 'yalla-flora' ),
			'default' => $tone,
			'options' => array(
				''       => __( 'Ivory paper', 'yalla-flora' ),
				'paper2' => __( 'Linen', 'yalla-flora' ),
				'blush'  => __( 'Blush', 'yalla-flora' ),
				'wine'   => __( 'Deep wine', 'yalla-flora' ),
				'moss'   => __( 'Moss green', 'yalla-flora' ),
			),
			'tab'     => 'style',
			'group'   => $group,
		),
		'space' => array(
			'type'    => 'select',
			'label'   => __( 'Space above and below', 'yalla-flora' ),
			'default' => '',
			'options' => array(
				''        => __( 'Generous (default)', 'yalla-flora' ),
				'compact' => __( 'Compact', 'yalla-flora' ),
				'flush'   => __( 'None', 'yalla-flora' ),
			),
			'tab'     => 'style',
			'group'   => $group,
		),
	);
}

/**
 * Fills each control's keys and expands composite types (products).
 *
 * @param array $controls key => control, or a list of controls with 'key'.
 * @return array key => control.
 */
function yf_sections_expand( array $controls ) {
	$out = array();
	foreach ( $controls as $key => $c ) {
		if ( ! is_array( $c ) ) {
			continue;
		}
		if ( is_int( $key ) ) {
			if ( empty( $c['key'] ) ) {
				continue;
			}
			$key = (string) $c['key'];
		}
		$c = wp_parse_args(
			$c,
			array(
				'type'    => 'text',
				'label'   => $key,
				'default' => null,
				'tab'     => 'content',
				'group'   => '',
				'help'    => '',
			)
		);
		if ( 'products' === $c['type'] ) {
			$out += yf_sections_products_controls( $key, $c );
			continue;
		}
		if ( null === $c['default'] ) {
			$c['default'] = yf_sections_empty_value( $c['type'] );
		}
		if ( 'repeater' === $c['type'] ) {
			$c['fields'] = yf_sections_expand( isset( $c['fields'] ) ? (array) $c['fields'] : array() );
			if ( empty( $c['title_field'] ) ) {
				foreach ( $c['fields'] as $fk => $f ) {
					if ( 'text' === $f['type'] ) {
						$c['title_field'] = $fk;
						break;
					}
				}
			}
		}
		$out[ $key ] = $c;
	}
	return $out;
}

/**
 * The empty value of a type.
 *
 * @param string $type Type.
 * @return mixed
 */
function yf_sections_empty_value( $type ) {
	switch ( $type ) {
		case 'toggle':
			return false;
		case 'number':
			return 0;
		case 'image':
		case 'url':
		case 'gallery':
		case 'repeater':
			return array();
	}
	return '';
}

/**
 * The five controls of a product query.
 *
 * @param string $key Base key.
 * @param array  $c   Composite control (default: array( source, cat, tag, ids, limit )).
 * @return array
 */
function yf_sections_products_controls( $key, array $c ) {
	$d     = wp_parse_args(
		is_array( $c['default'] ) ? $c['default'] : array(),
		array(
			'source' => 'featured',
			'cat'    => '',
			'tag'    => '',
			'ids'    => '',
			'limit'  => 8,
		)
	);
	$group = '' !== $c['group'] ? $c['group'] : __( 'Products', 'yalla-flora' );
	return array(
		$key . '_source' => array(
			'type'    => 'select',
			'label'   => __( 'Which products', 'yalla-flora' ),
			'default' => $d['source'],
			'options' => yf_sections_product_sources(),
			'tab'     => 'content',
			'group'   => $group,
			'help'    => '',
		),
		$key . '_cat'    => array(
			'type'    => 'category',
			'label'   => __( 'Category', 'yalla-flora' ),
			'default' => $d['cat'],
			'show_if' => array( $key . '_source' => 'category' ),
			'tab'     => 'content',
			'group'   => $group,
			'help'    => '',
		),
		$key . '_tag'    => array(
			'type'    => 'text',
			'label'   => __( 'Tag (slug)', 'yalla-flora' ),
			'default' => $d['tag'],
			'show_if' => array( $key . '_source' => 'tag' ),
			'tab'     => 'content',
			'group'   => $group,
			'help'    => __( 'For example: birthday', 'yalla-flora' ),
		),
		$key . '_ids'    => array(
			'type'    => 'text',
			'label'   => __( 'Product IDs', 'yalla-flora' ),
			'default' => $d['ids'],
			'show_if' => array( $key . '_source' => 'ids' ),
			'tab'     => 'content',
			'group'   => $group,
			'help'    => __( 'Separated by commas, in the order to show them.', 'yalla-flora' ),
		),
		$key . '_limit'  => array(
			'type'    => 'number',
			'label'   => __( 'How many', 'yalla-flora' ),
			'default' => (int) $d['limit'],
			'min'     => 1,
			'max'     => 24,
			'tab'     => 'content',
			'group'   => $group,
			'help'    => '',
		),
	);
}

/**
 * Product sources of a query.
 *
 * @return array<string,string>
 */
function yf_sections_product_sources() {
	return array(
		'featured' => __( 'Featured', 'yalla-flora' ),
		'sale'     => __( 'On sale', 'yalla-flora' ),
		'new'      => __( 'Newest', 'yalla-flora' ),
		'best'     => __( 'Best sellers', 'yalla-flora' ),
		'category' => __( 'From a category', 'yalla-flora' ),
		'tag'      => __( 'With a tag', 'yalla-flora' ),
		'ids'      => __( 'Chosen by ID', 'yalla-flora' ),
	);
}

/**
 * Product categories for a select: slug => name (slugs travel between sites).
 *
 * @param string $none Label of the empty choice ('' for "Any").
 * @return array<string,string>
 */
function yf_sections_category_options( $none = '' ) {
	static $terms = null;
	if ( null === $terms ) {
		$terms = array();
		if ( taxonomy_exists( 'product_cat' ) ) {
			$list = get_terms(
				array(
					'taxonomy'   => 'product_cat',
					'hide_empty' => false,
					'number'     => 300,
					'orderby'    => 'name',
				)
			);
			if ( is_array( $list ) ) {
				foreach ( $list as $t ) {
					$terms[ $t->slug ] = $t->name;
				}
			}
		}
	}
	return array( '' => '' !== $none ? $none : __( '— Any —', 'yalla-flora' ) ) + $terms;
}

/**
 * Settings normalised against a section's controls, defaults filled in.
 *
 * @param array $def Definition.
 * @param array $raw Settings from a builder (Yalla Editor, Elementor) or code.
 * @return array
 */
function yf_sections_normalize( array $def, array $raw ) {
	$out = array();
	foreach ( $def['controls'] as $key => $c ) {
		$has         = array_key_exists( $key, $raw ) && null !== $raw[ $key ];
		$out[ $key ] = yf_sections_value( $c, $has ? $raw[ $key ] : $c['default'] );
	}
	if ( is_array( $def['render'] ) ) {
		foreach ( $def['render'] as $k => $v ) {
			if ( ! array_key_exists( $k, $out ) ) {
				$out[ $k ] = array_key_exists( $k, $raw ) ? $raw[ $k ] : $v;
			}
		}
	}
	return $out;
}

/**
 * One value made into its control's canonical form.
 *
 * @param array $c Control.
 * @param mixed $v Raw value.
 * @return mixed
 */
function yf_sections_value( array $c, $v ) {
	switch ( $c['type'] ) {
		case 'toggle':
			return true === $v || 1 === $v || in_array( $v, array( 'yes', '1', 'on', 'true' ), true );
		case 'number':
			if ( is_array( $v ) ) {
				$v = isset( $v['size'] ) ? $v['size'] : '';
			}
			if ( ! is_numeric( $v ) ) {
				$v = is_numeric( $c['default'] ) ? $c['default'] : 0;
			}
			$n = 0 + $v;
			if ( isset( $c['min'] ) ) {
				$n = max( $c['min'], $n );
			}
			if ( isset( $c['max'] ) ) {
				$n = min( $c['max'], $n );
			}
			return $n;
		case 'image':
			return yf_sections_media( $v );
		case 'gallery':
			$list = array();
			foreach ( is_array( $v ) ? $v : array() as $one ) {
				$m = yf_sections_media( $one );
				if ( $m ) {
					$list[] = $m;
				}
			}
			return $list;
		case 'url':
			if ( is_string( $v ) ) {
				$v = array( 'url' => $v );
			}
			if ( ! is_array( $v ) || empty( $v['url'] ) || ! is_string( $v['url'] ) ) {
				return array();
			}
			return array(
				'url'      => trim( $v['url'] ),
				'blank'    => ( ! empty( $v['blank'] ) && 'no' !== $v['blank'] ) || ( ! empty( $v['is_external'] ) && 'no' !== $v['is_external'] ),
				'nofollow' => ! empty( $v['nofollow'] ) && 'no' !== $v['nofollow'],
			);
		case 'color':
			return yf_sections_color( $v );
		case 'repeater':
			$rows = array();
			foreach ( is_array( $v ) ? array_values( $v ) : array() as $row ) {
				if ( ! is_array( $row ) ) {
					continue;
				}
				$clean = array( '_id' => isset( $row['_id'] ) && is_scalar( $row['_id'] ) ? (string) $row['_id'] : '' );
				foreach ( (array) $c['fields'] as $fk => $f ) {
					$clean[ $fk ] = yf_sections_value( $f, array_key_exists( $fk, $row ) ? $row[ $fk ] : $f['default'] );
				}
				$rows[] = $clean;
			}
			return $rows;
		case 'select':
		case 'category':
			$v = is_scalar( $v ) ? (string) $v : '';
			if ( 'select' === $c['type'] && isset( $c['options'] ) && ! array_key_exists( $v, (array) $c['options'] ) ) {
				return is_scalar( $c['default'] ) ? (string) $c['default'] : '';
			}
			return $v;
	}
	return is_scalar( $v ) ? (string) $v : '';
}

/**
 * A picture value: array( id, url, alt ) or array() (an Elementor
 * placeholder counts as none).
 *
 * @param mixed $v Raw: attachment id, URL, or array( id, url ).
 * @return array
 */
function yf_sections_media( $v ) {
	if ( is_numeric( $v ) ) {
		$v = array( 'id' => (int) $v );
	} elseif ( is_string( $v ) ) {
		$v = array( 'url' => $v );
	}
	if ( ! is_array( $v ) ) {
		return array();
	}
	$id  = isset( $v['id'] ) ? absint( $v['id'] ) : 0;
	$url = isset( $v['url'] ) && is_string( $v['url'] ) ? $v['url'] : '';
	if ( $id && ! wp_attachment_is_image( $id ) ) {
		$id = 0;
	}
	if ( ! $id && ( '' === $url || false !== strpos( $url, 'placeholder.png' ) ) ) {
		return array();
	}
	return array(
		'id'  => $id,
		'url' => $id ? '' : esc_url_raw( $url, array( 'http', 'https' ) ),
		'alt' => isset( $v['alt'] ) && is_string( $v['alt'] ) ? $v['alt'] : '',
	);
}

/**
 * A colour as CSS, or ''.
 *
 * @param mixed $v Value.
 * @return string
 */
function yf_sections_color( $v ) {
	if ( ! is_string( $v ) || '' === trim( $v ) ) {
		return '';
	}
	$v = strtolower( trim( $v ) );
	if ( preg_match( '/^g:[a-z0-9_-]{1,32}$/', $v ) ) {
		return 'var(--ye-g-' . substr( $v, 2 ) . ')';
	}
	if ( preg_match( '/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/', $v ) ) {
		return $v;
	}
	if ( preg_match( '/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d{1,3})\s*)?\)$/', $v ) ) {
		return preg_replace( '/\s+/', '', $v );
	}
	if ( preg_match( '/^var\(--(?:yf|ye-g)-[a-z0-9-]{1,40}\)$/', $v ) ) {
		return $v;
	}
	return '';
}

/**
 * Draws a section and returns its HTML.
 *
 * @param string $id       Section id.
 * @param array  $settings Settings (any builder's form; missing keys take the defaults).
 * @param array  $ctx      Context: edit (bool, in a builder's preview), el (builder element id), builder (yalla|elementor|home|code).
 * @return string
 */
function yf_get_section( $id, array $settings = array(), array $ctx = array() ) {
	$def = yf_section_def( (string) $id );
	if ( ! $def ) {
		return '';
	}
	static $n = 0;
	++$n;
	$ctx = wp_parse_args(
		$ctx,
		array(
			'edit'    => false,
			'el'      => '',
			'builder' => 'code',
		)
	);
	$s   = yf_sections_normalize( $def, $settings );
	/**
	 * A section's settings just before it is drawn.
	 *
	 * @param array  $s   Normalised settings.
	 * @param string $id  Section id.
	 * @param array  $ctx Context.
	 */
	$s    = (array) apply_filters( 'yf_section_settings', $s, $def['id'], $ctx );
	$uid  = 'yf-s-' . $def['id'] . '-' . ( '' !== $ctx['el'] ? sanitize_html_class( $ctx['el'] ) : $n );
	$args = array(
		'id'  => $def['id'],
		's'   => $s,
		'ctx' => $ctx,
		'uid' => $uid,
		'def' => $def,
	);
	yf_sections_enqueue( ! empty( $def['script'] ) );
	if ( is_callable( $def['render'] ) ) {
		return (string) call_user_func( $def['render'], $args );
	}
	return trim( yf_get_part( 'sections/' . $def['id'], $args ) );
}

/**
 * Echoes a section (defaults merged).
 *
 * @param string $id       Section id.
 * @param array  $settings Settings.
 * @param array  $ctx      Context.
 */
function yf_section( $id, array $settings = array(), array $ctx = array() ) {
	echo yf_get_section( $id, $settings, $ctx ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template markup, escaped inside.
}

/**
 * Default settings of a section in the builders' common form (for demo
 * content and the home page).
 *
 * @param string $id Section id.
 * @return array
 */
function yf_section_defaults( $id ) {
	$def = yf_section_def( $id );
	if ( ! $def ) {
		return array();
	}
	$out = array();
	foreach ( $def['controls'] as $k => $c ) {
		$out[ $k ] = $c['default'];
	}
	return $out;
}
