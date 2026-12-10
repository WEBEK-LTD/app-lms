<?php
/**
 * Yalla Editor controls: the kinds of setting an element has, how each value
 * is cleaned before it is stored, and how it becomes CSS.
 *
 * Values in the page data:
 * - text, textarea, editor, code, select, choose, switch, icon, font: strings;
 * - number: a number as a string; slider: a size with its unit ("24px", "1.4");
 * - dims: {t, e, b, s, u} (top, end, bottom, start, unit; logical sides, so a
 *   page reads the same in Arabic and English);
 * - color: "#rrggbb", "#rrggbbaa", "rgba(…)" or "g:<key>" (a global colour);
 * - media: {id, url}; gallery: a list of media; url: {url, blank, nofollow};
 * - shadow: {x, y, b, s, c, i}; repeater: a list of rows of the above.
 * A responsive setting also has "<id>__t" (tablet) and "<id>__m" (mobile).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** Tablet and mobile widths (the CSS for each applies at and below). */
const YALLA_EDITOR_TABLET = 1024;
const YALLA_EDITOR_MOBILE = 767;

/**
 * Units a size may have.
 *
 * @return string[]
 */
function yalla_editor_units() {
	return array( 'px', 'em', 'rem', '%', 'vw', 'vh' );
}

/**
 * Inline tags allowed in a one-line text (headings, buttons, labels).
 *
 * @return array
 */
function yalla_editor_inline_tags() {
	$a = array(
		'class' => true,
		'dir'   => true,
		'lang'  => true,
	);
	return array(
		'b'      => $a,
		'strong' => $a,
		'i'      => $a,
		'em'     => $a,
		'u'      => $a,
		's'      => $a,
		'mark'   => $a,
		'small'  => $a,
		'sub'    => $a,
		'sup'    => $a,
		'span'   => $a,
		'br'     => array(),
		'a'      => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
			'class'  => true,
		),
	);
}

/**
 * Font families offered: key => [label, CSS stack].
 *
 * @return array<string,array{0:string,1:string}>
 */
function yalla_editor_fonts() {
	return array(
		'theme' => array( __( 'Theme font', 'yalla' ), 'var(--font)' ),
		'sans'  => array( __( 'System sans-serif', 'yalla' ), "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif" ),
		'serif' => array( __( 'Serif', 'yalla' ), "Georgia,'Times New Roman',serif" ),
		'mono'  => array( __( 'Monospace', 'yalla' ), 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace' ),
	);
}

/**
 * A size with its unit ("24px", "1.5em", or a plain number when allowed), or ''.
 *
 * @param mixed    $v     Value.
 * @param string[] $units Units allowed ('' allows a plain number).
 * @return string
 */
function yalla_editor_clean_size( $v, array $units ) {
	if ( is_int( $v ) || is_float( $v ) ) {
		$v = (string) $v;
	}
	if ( ! is_string( $v ) ) {
		return '';
	}
	$v = strtolower( trim( $v ) );
	if ( ! preg_match( '/^(-?\d{1,5}(?:\.\d{1,3})?)(px|em|rem|%|vw|vh)?$/', $v, $m ) ) {
		return '';
	}
	$unit = isset( $m[2] ) ? $m[2] : '';
	if ( ! in_array( $unit, $units, true ) ) {
		if ( '' !== $unit || ! $units ) {
			return '';
		}
		// A plain number where a unit is needed takes the first unit.
		$unit = in_array( '', $units, true ) ? '' : $units[0];
	}
	return $m[1] . $unit;
}

/**
 * A colour, or ''.
 *
 * @param mixed $v Value.
 * @return string
 */
function yalla_editor_clean_color( $v ) {
	if ( ! is_string( $v ) ) {
		return '';
	}
	$v = strtolower( trim( $v ) );
	if ( preg_match( '/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/', $v ) ) {
		return $v;
	}
	if ( preg_match( '/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d{1,3})\s*)?\)$/', $v ) ) {
		return preg_replace( '/\s+/', '', $v );
	}
	if ( 'transparent' === $v ) {
		return $v;
	}
	if ( preg_match( '/^g:[a-z0-9_-]{1,32}$/', $v ) ) {
		return $v;
	}
	return '';
}

/**
 * A colour as CSS.
 *
 * @param string $v Clean colour.
 * @return string
 */
function yalla_editor_color_css( $v ) {
	if ( 0 === strpos( $v, 'g:' ) ) {
		return 'var(--ye-g-' . substr( $v, 2 ) . ')';
	}
	return $v;
}

/**
 * A URL that is safe inside url("…") in CSS, or ''.
 *
 * @param string $url URL.
 * @return string
 */
function yalla_editor_css_url( $url ) {
	$url = esc_url_raw( (string) $url, array( 'http', 'https' ) );
	return str_replace( array( '"', "'", '(', ')', ' ', '\\', "\n", "\r" ), array( '%22', '%27', '%28', '%29', '%20', '%5C', '', '' ), $url );
}

/**
 * Whether values are being cleaned to safe markup whoever is signed in.
 *
 * @param bool|null $set Turns it on or off (null: only reads it).
 * @return bool
 */
function yalla_editor_filtered( $set = null ) {
	static $on = false;
	if ( null !== $set ) {
		$on = (bool) $set;
	}
	return $on;
}

/**
 * Cleans one value of a control.
 *
 * @param array $c Control.
 * @param mixed $v Value.
 * @return mixed Clean value ('' or array() when nothing).
 */
function yalla_editor_clean_value( array $c, $v ) {
	// Any markup only for someone who may add it, and only in what they save now.
	$html = ! yalla_editor_filtered() && current_user_can( 'unfiltered_html' );
	switch ( $c['type'] ) {
		case 'text':
			return is_scalar( $v ) ? trim( wp_kses( substr( (string) $v, 0, 5000 ), yalla_editor_inline_tags() ) ) : '';
		case 'textarea':
			return is_scalar( $v ) ? sanitize_textarea_field( substr( (string) $v, 0, 20000 ) ) : '';
		case 'editor':
		case 'code':
			if ( ! is_scalar( $v ) ) {
				return '';
			}
			$v = substr( (string) $v, 0, YALLA_EDITOR_MAX_TEXT );
			return $html ? $v : wp_kses_post( $v );
		case 'number':
			if ( ! is_numeric( $v ) ) {
				return '';
			}
			$n = (float) $v;
			if ( isset( $c['min'] ) ) {
				$n = max( (float) $c['min'], $n );
			}
			if ( isset( $c['max'] ) ) {
				$n = min( (float) $c['max'], $n );
			}
			return (string) ( floor( $n ) === $n ? (int) $n : round( $n, 3 ) );
		case 'slider':
			return yalla_editor_clean_size( $v, isset( $c['units'] ) ? (array) $c['units'] : array( 'px' ) );
		case 'dims':
			if ( ! is_array( $v ) ) {
				return array();
			}
			$units = isset( $c['units'] ) ? (array) $c['units'] : array( 'px', 'em', 'rem', '%' );
			$out   = array();
			foreach ( array( 't', 'e', 'b', 's' ) as $side ) {
				if ( isset( $v[ $side ] ) && is_numeric( $v[ $side ] ) ) {
					$out[ $side ] = (string) ( 0 + round( (float) $v[ $side ], 2 ) );
				}
			}
			if ( ! $out ) {
				return array();
			}
			$out['u'] = isset( $v['u'] ) && in_array( $v['u'], $units, true ) ? $v['u'] : $units[0];
			return $out;
		case 'select':
		case 'choose':
			$v = is_scalar( $v ) ? (string) $v : '';
			return array_key_exists( $v, (array) $c['options'] ) ? $v : '';
		case 'switch':
			return 'yes' === $v || true === $v || '1' === $v ? 'yes' : '';
		case 'color':
			return yalla_editor_clean_color( $v );
		case 'icon':
			$v = is_scalar( $v ) ? (string) $v : '';
			return isset( yalla_theme_icons()[ $v ] ) ? $v : '';
		case 'font':
			$v = is_scalar( $v ) ? (string) $v : '';
			return isset( yalla_editor_fonts()[ $v ] ) ? $v : '';
		case 'media':
			return yalla_editor_clean_media( $v );
		case 'gallery':
			$out = array();
			foreach ( is_array( $v ) ? array_slice( $v, 0, 60 ) : array() as $one ) {
				$m = yalla_editor_clean_media( $one );
				if ( $m ) {
					$out[] = $m;
				}
			}
			return $out;
		case 'url':
			if ( ! is_array( $v ) ) {
				$v = array( 'url' => is_scalar( $v ) ? (string) $v : '' );
			}
			$url = isset( $v['url'] ) && is_scalar( $v['url'] ) ? trim( (string) $v['url'] ) : '';
			// An anchor on the page, or an address.
			$url = preg_match( '/^#[A-Za-z][\w-]{0,63}$/', $url ) ? $url : esc_url_raw( $url, array( 'http', 'https', 'mailto', 'tel' ) );
			if ( '' === $url ) {
				return array();
			}
			return array(
				'url'      => $url,
				'blank'    => ! empty( $v['blank'] ) ? 'yes' : '',
				'nofollow' => ! empty( $v['nofollow'] ) ? 'yes' : '',
			);
		case 'shadow':
			if ( ! is_array( $v ) ) {
				return array();
			}
			$out = array();
			foreach ( array( 'x', 'y', 'b', 's' ) as $k ) {
				$out[ $k ] = isset( $v[ $k ] ) && is_numeric( $v[ $k ] ) ? (string) ( 0 + round( max( -200, min( 200, (float) $v[ $k ] ) ), 1 ) ) : '0';
			}
			$out['c'] = isset( $v['c'] ) ? yalla_editor_clean_color( $v['c'] ) : '';
			$out['i'] = ! empty( $v['i'] ) ? 'yes' : '';
			return '' === $out['c'] ? array() : $out;
		case 'repeater':
			$rows = array();
			foreach ( is_array( $v ) ? array_slice( array_values( $v ), 0, 100 ) : array() as $row ) {
				if ( ! is_array( $row ) ) {
					continue;
				}
				$clean = array( '_id' => isset( $row['_id'] ) && is_string( $row['_id'] ) ? substr( preg_replace( '/[^a-z0-9]/', '', strtolower( $row['_id'] ) ), 0, 16 ) : '' );
				if ( '' === $clean['_id'] ) {
					$clean['_id'] = strtolower( wp_generate_password( 7, false ) );
				}
				foreach ( (array) $c['fields'] as $fid => $f ) {
					if ( isset( $row[ $fid ] ) ) {
						$clean[ $fid ] = yalla_editor_clean_value( $f, $row[ $fid ] );
					}
				}
				$rows[] = $clean;
			}
			return $rows;
		case 'hidden':
			return is_scalar( $v ) ? sanitize_text_field( (string) $v ) : '';
	}
	return '';
}

/**
 * A picture: its attachment id and address (from the media library when it
 * has an id). A library file is kept only when the person signed in may see
 * it, or anyone may (its post is public): never the address of a file on
 * someone else's private or draft post.
 *
 * @param mixed $v Value.
 * @return array
 */
function yalla_editor_clean_media( $v ) {
	if ( ! is_array( $v ) ) {
		return array();
	}
	$id  = isset( $v['id'] ) ? absint( $v['id'] ) : 0;
	$url = $id ? yalla_editor_media_url( $id ) : null;
	if ( null === $url ) {
		// Not in this site's library (an address, or a page from another site).
		$id  = 0;
		$url = isset( $v['url'] ) && is_string( $v['url'] ) ? esc_url_raw( $v['url'], array( 'http', 'https' ) ) : '';
	}
	if ( '' === $url ) {
		return array();
	}
	$out = array(
		'id'  => $id,
		'url' => $url,
	);
	if ( isset( $v['alt'] ) && is_string( $v['alt'] ) && '' !== trim( $v['alt'] ) ) {
		$out['alt'] = sanitize_text_field( $v['alt'] );
	}
	return $out;
}

/**
 * A library file's address, when the person signed in may see it (or anyone
 * may). Each file is looked up once a request, and only so many files in all.
 *
 * @param int $id Attachment.
 * @return string|null Address; '' when it may not be used; null when it is
 *                     not a file in the library.
 */
function yalla_editor_media_url( $id ) {
	static $seen = array();
	$key         = get_current_user_id() . ':' . (int) $id;
	if ( array_key_exists( $key, $seen ) ) {
		return $seen[ $key ];
	}
	if ( count( $seen ) >= YALLA_EDITOR_MAX_MEDIA ) {
		return '';
	}
	$url = null;
	if ( 'attachment' === get_post_type( $id ) ) {
		$url = current_user_can( 'read_post', $id ) || is_post_status_viewable( get_post_status( $id ) ) ? (string) wp_get_attachment_url( $id ) : '';
	}
	$seen[ $key ] = $url;
	return $url;
}

/**
 * Whether a value is empty (nothing set).
 *
 * @param mixed $v Value.
 * @return bool
 */
function yalla_editor_blank( $v ) {
	return null === $v || '' === $v || array() === $v;
}

/**
 * A control's value as CSS text ('' for none).
 *
 * @param array $c Control.
 * @param mixed $v Clean value.
 * @return string
 */
function yalla_editor_css_value( array $c, $v ) {
	if ( yalla_editor_blank( $v ) ) {
		return '';
	}
	switch ( $c['type'] ) {
		case 'color':
			return yalla_editor_color_css( (string) $v );
		case 'media':
			return isset( $v['url'] ) ? 'url("' . yalla_editor_css_url( $v['url'] ) . '")' : '';
		case 'font':
			$f = yalla_editor_fonts();
			return isset( $f[ $v ] ) ? $f[ $v ][1] : '';
		case 'shadow':
			return ( 'yes' === $v['i'] ? 'inset ' : '' ) . $v['x'] . 'px ' . $v['y'] . 'px ' . $v['b'] . 'px ' . $v['s'] . 'px ' . yalla_editor_color_css( $v['c'] );
		case 'number':
		case 'slider':
		case 'select':
		case 'choose':
		case 'switch':
		case 'hidden':
			return is_scalar( $v ) ? (string) $v : '';
	}
	return '';
}

/**
 * CSS declarations of a dims value for a property (logical sides).
 *
 * @param string $prop padding | margin | border-width | border-radius.
 * @param array  $v    Clean dims.
 * @return string
 */
function yalla_editor_dims_css( $prop, array $v ) {
	if ( ! $v ) {
		return '';
	}
	$u     = isset( $v['u'] ) ? $v['u'] : 'px';
	$names = 'border-radius' === $prop
		? array(
			't' => 'border-start-start-radius',
			'e' => 'border-start-end-radius',
			'b' => 'border-end-end-radius',
			's' => 'border-end-start-radius',
		)
		: array(
			't' => $prop . '-block-start',
			'e' => $prop . '-inline-end',
			'b' => $prop . '-block-end',
			's' => $prop . '-inline-start',
		);
	if ( 'border-width' === $prop ) {
		$names = array(
			't' => 'border-block-start-width',
			'e' => 'border-inline-end-width',
			'b' => 'border-block-end-width',
			's' => 'border-inline-start-width',
		);
	}
	$out = '';
	foreach ( $names as $side => $name ) {
		if ( isset( $v[ $side ] ) && '' !== $v[ $side ] ) {
			$out .= $name . ':' . $v[ $side ] . ( '0' === $v[ $side ] ? '' : $u ) . ';';
		}
	}
	return $out;
}

/**
 * Expands group controls (typography, border, background) into plain ones,
 * each with its own CSS, and fills in every control's defaults.
 *
 * @param array $controls id => control (possibly a group).
 * @return array id => control.
 */
function yalla_editor_expand( array $controls ) {
	$out = array();
	foreach ( $controls as $id => $c ) {
		$c = wp_parse_args(
			$c,
			array(
				'type'    => 'text',
				'label'   => '',
				'default' => '',
			)
		);
		switch ( $c['type'] ) {
			case 'typography':
				$out += yalla_editor_group_typography( $id, $c );
				break;
			case 'border':
				$out += yalla_editor_group_border( $id, $c );
				break;
			case 'background':
				$out += yalla_editor_group_background( $id, $c );
				break;
			default:
				$out[ $id ] = $c;
		}
	}
	return $out;
}

/**
 * Typography: family, size, weight, line height, letter spacing, case, style
 * and decoration.
 *
 * @param string $id Group id.
 * @param array  $c  Group: label, sel (selector).
 * @return array
 */
function yalla_editor_group_typography( $id, array $c ) {
	$sel = isset( $c['sel'] ) ? $c['sel'] : '{{SELF}}';
	$g   = array(
		'group'      => $id,
		'group_kind' => 'typography',
		'group_lbl'  => $c['label'] ? $c['label'] : __( 'Typography', 'yalla' ),
	);
	if ( isset( $c['show_if'] ) ) {
		$g['show_if'] = $c['show_if'];
	}
	return array(
		$id . '_f'  => $g + array(
			'type'    => 'font',
			'label'   => __( 'Font', 'yalla' ),
			'default' => '',
			'css'     => array( $sel => 'font-family:{{V}}' ),
		),
		$id . '_s'  => $g + array(
			'type'       => 'slider',
			'label'      => __( 'Size', 'yalla' ),
			'default'    => '',
			'units'      => array( 'px', 'em', 'rem', 'vw' ),
			'max'        => 200,
			'responsive' => true,
			'css'        => array( $sel => 'font-size:{{V}}' ),
		),
		$id . '_w'  => $g + array(
			'type'    => 'select',
			'label'   => __( 'Weight', 'yalla' ),
			'default' => '',
			'options' => array(
				''    => __( 'Default', 'yalla' ),
				'300' => '300',
				'400' => '400',
				'500' => '500',
				'600' => '600',
				'700' => '700',
				'800' => '800',
			),
			'css'     => array( $sel => 'font-weight:{{V}}' ),
		),
		$id . '_lh' => $g + array(
			'type'       => 'slider',
			'label'      => __( 'Line height', 'yalla' ),
			'default'    => '',
			'units'      => array( '', 'px', 'em' ),
			'max'        => 4,
			'step'       => 0.05,
			'responsive' => true,
			'css'        => array( $sel => 'line-height:{{V}}' ),
		),
		$id . '_ls' => $g + array(
			'type'    => 'slider',
			'label'   => __( 'Letter spacing', 'yalla' ),
			'default' => '',
			'units'   => array( 'px', 'em' ),
			'min'     => -5,
			'max'     => 10,
			'step'    => 0.1,
			'css'     => array( $sel => 'letter-spacing:{{V}}' ),
		),
		$id . '_tt' => $g + array(
			'type'    => 'select',
			'label'   => __( 'Letter case', 'yalla' ),
			'default' => '',
			'options' => array(
				''           => __( 'Default', 'yalla' ),
				'uppercase'  => __( 'Uppercase', 'yalla' ),
				'lowercase'  => __( 'Lowercase', 'yalla' ),
				'capitalize' => __( 'Capitalize', 'yalla' ),
				'none'       => __( 'Normal', 'yalla' ),
			),
			'css'     => array( $sel => 'text-transform:{{V}}' ),
		),
		$id . '_st' => $g + array(
			'type'    => 'select',
			'label'   => __( 'Style', 'yalla' ),
			'default' => '',
			'options' => array(
				''       => __( 'Default', 'yalla' ),
				'normal' => __( 'Normal', 'yalla' ),
				'italic' => __( 'Italic', 'yalla' ),
			),
			'css'     => array( $sel => 'font-style:{{V}}' ),
		),
		$id . '_td' => $g + array(
			'type'    => 'select',
			'label'   => __( 'Decoration', 'yalla' ),
			'default' => '',
			'options' => array(
				''             => __( 'Default', 'yalla' ),
				'none'         => __( 'None', 'yalla' ),
				'underline'    => __( 'Underline', 'yalla' ),
				'line-through' => __( 'Line through', 'yalla' ),
			),
			'css'     => array( $sel => 'text-decoration:{{V}}' ),
		),
	);
}

/**
 * Border: style, width, colour.
 *
 * @param string $id Group id.
 * @param array  $c  Group: label, sel.
 * @return array
 */
function yalla_editor_group_border( $id, array $c ) {
	$sel = isset( $c['sel'] ) ? $c['sel'] : '{{SELF}}';
	$g   = array(
		'group'      => $id,
		'group_kind' => 'border',
		'group_lbl'  => $c['label'] ? $c['label'] : __( 'Border', 'yalla' ),
	);
	return array(
		$id . '_style' => $g + array(
			'type'    => 'select',
			'label'   => __( 'Border type', 'yalla' ),
			'default' => '',
			'options' => array(
				''       => __( 'Default', 'yalla' ),
				'none'   => __( 'None', 'yalla' ),
				'solid'  => __( 'Solid', 'yalla' ),
				'dashed' => __( 'Dashed', 'yalla' ),
				'dotted' => __( 'Dotted', 'yalla' ),
				'double' => __( 'Double', 'yalla' ),
			),
			'css'     => array( $sel => 'border-style:{{V}}' ),
		),
		$id . '_width' => $g + array(
			'type'       => 'dims',
			'label'      => __( 'Width', 'yalla' ),
			'default'    => array(),
			'units'      => array( 'px' ),
			'prop'       => 'border-width',
			'sel'        => $sel,
			'responsive' => true,
			'show_if'    => array( $id . '_style' => array( 'solid', 'dashed', 'dotted', 'double' ) ),
		),
		$id . '_color' => $g + array(
			'type'    => 'color',
			'label'   => __( 'Colour', 'yalla' ),
			'default' => '',
			'css'     => array( $sel => 'border-color:{{V}}' ),
			'show_if' => array( $id . '_style' => array( 'solid', 'dashed', 'dotted', 'double' ) ),
		),
	);
}

/**
 * Background: a colour, or a picture with its position, size and repeat.
 *
 * @param string $id Group id.
 * @param array  $c  Group: label, sel.
 * @return array
 */
function yalla_editor_group_background( $id, array $c ) {
	$sel   = isset( $c['sel'] ) ? $c['sel'] : '{{SELF}}';
	$g     = array(
		'group'      => $id,
		'group_kind' => 'background',
		'group_lbl'  => $c['label'] ? $c['label'] : __( 'Background', 'yalla' ),
	);
	$image = array( $id . '_type' => 'image' );
	return array(
		$id . '_type'    => $g + array(
			'type'    => 'choose',
			'label'   => __( 'Background type', 'yalla' ),
			'default' => '',
			'options' => array(
				''      => array( __( 'None', 'yalla' ), 'close' ),
				'color' => array( __( 'Colour', 'yalla' ), 'design' ),
				'image' => array( __( 'Picture', 'yalla' ), 'grid' ),
			),
		),
		$id . '_color'   => $g + array(
			'type'    => 'color',
			'label'   => __( 'Colour', 'yalla' ),
			'default' => '',
			'css'     => array( $sel => 'background-color:{{V}}' ),
			'show_if' => array( $id . '_type' => array( 'color', 'image' ) ),
		),
		$id . '_image'   => $g + array(
			'type'       => 'media',
			'label'      => __( 'Picture', 'yalla' ),
			'default'    => array(),
			'responsive' => true,
			'css'        => array( $sel => 'background-image:{{V}}' ),
			'show_if'    => $image,
		),
		$id . '_pos'     => $g + array(
			'type'       => 'select',
			'label'      => __( 'Position', 'yalla' ),
			'default'    => 'center center',
			'responsive' => true,
			'options'    => array(
				'center center' => __( 'Centre', 'yalla' ),
				'top center'    => __( 'Top', 'yalla' ),
				'bottom center' => __( 'Bottom', 'yalla' ),
				'center left'   => __( 'Left', 'yalla' ),
				'center right'  => __( 'Right', 'yalla' ),
				'top left'      => __( 'Top left', 'yalla' ),
				'top right'     => __( 'Top right', 'yalla' ),
				'bottom left'   => __( 'Bottom left', 'yalla' ),
				'bottom right'  => __( 'Bottom right', 'yalla' ),
			),
			'css'        => array( $sel => 'background-position:{{V}}' ),
			'show_if'    => $image,
		),
		$id . '_size'    => $g + array(
			'type'       => 'select',
			'label'      => __( 'Size', 'yalla' ),
			'default'    => 'cover',
			'responsive' => true,
			'options'    => array(
				'cover'   => __( 'Cover', 'yalla' ),
				'contain' => __( 'Contain', 'yalla' ),
				'auto'    => __( 'Original size', 'yalla' ),
			),
			'css'        => array( $sel => 'background-size:{{V}}' ),
			'show_if'    => $image,
		),
		$id . '_repeat'  => $g + array(
			'type'    => 'select',
			'label'   => __( 'Repeat', 'yalla' ),
			'default' => 'no-repeat',
			'options' => array(
				'no-repeat' => __( 'No repeat', 'yalla' ),
				'repeat'    => __( 'Repeat', 'yalla' ),
				'repeat-x'  => __( 'Repeat across', 'yalla' ),
				'repeat-y'  => __( 'Repeat down', 'yalla' ),
			),
			'css'     => array( $sel => 'background-repeat:{{V}}' ),
			'show_if' => $image,
		),
		$id . '_attach'  => $g + array(
			'type'    => 'select',
			'label'   => __( 'Scrolling', 'yalla' ),
			'default' => '',
			'options' => array(
				''      => __( 'With the page', 'yalla' ),
				'fixed' => __( 'Fixed', 'yalla' ),
			),
			'css'     => array( $sel => 'background-attachment:{{V}}' ),
			'show_if' => $image,
		),
		$id . '_overlay' => $g + array(
			'type'    => 'color',
			'label'   => __( 'Overlay colour', 'yalla' ),
			'default' => '',
			'css'     => array(
				$sel              => 'position:relative',
				$sel . '::before' => 'content:"";position:absolute;inset:0;background:{{V}};pointer-events:none;border-radius:inherit',
				$sel . ' > *'     => 'position:relative;z-index:1',
			),
			'show_if' => $image,
		),
	);
}

/**
 * Whether a control applies with these settings (its show_if conditions).
 *
 * @param array $c Control.
 * @param array $s Settings.
 * @return bool
 */
function yalla_editor_applies( array $c, array $s ) {
	if ( empty( $c['show_if'] ) ) {
		return true;
	}
	foreach ( (array) $c['show_if'] as $key => $want ) {
		$have = isset( $s[ $key ] ) ? $s[ $key ] : '';
		if ( is_array( $have ) ) {
			$have = $have ? 'set' : '';
		}
		$want = (array) $want;
		if ( ! in_array( (string) $have, array_map( 'strval', $want ), true ) ) {
			return false;
		}
	}
	return true;
}

/**
 * The CSS rules of one element: [ media => [ selector => declarations ] ],
 * media being '' (all), 't' (tablet and below) or 'm' (mobile).
 *
 * @param array  $controls Expanded controls.
 * @param array  $s        Settings (with defaults).
 * @param string $selector The element's selector.
 * @return array
 */
function yalla_editor_element_css( array $controls, array $s, $selector ) {
	$rules = array(
		''  => array(),
		't' => array(),
		'm' => array(),
	);
	foreach ( $controls as $id => $c ) {
		if ( empty( $c['css'] ) && empty( $c['prop'] ) ) {
			continue;
		}
		if ( ! yalla_editor_applies( $c, $s ) ) {
			continue;
		}
		$devices = array( '' => $id );
		if ( ! empty( $c['responsive'] ) ) {
			$devices['t'] = $id . '__t';
			$devices['m'] = $id . '__m';
		}
		foreach ( $devices as $media => $key ) {
			if ( ! isset( $s[ $key ] ) || yalla_editor_blank( $s[ $key ] ) ) {
				continue;
			}
			$v = $s[ $key ];
			if ( ! empty( $c['prop'] ) ) {
				$sel  = str_replace( '{{SELF}}', $selector, isset( $c['sel'] ) ? $c['sel'] : '{{SELF}}' );
				$decl = is_array( $v ) ? yalla_editor_dims_css( $c['prop'], $v ) : '';
				if ( '' !== $decl ) {
					$rules[ $media ][ $sel ] = ( isset( $rules[ $media ][ $sel ] ) ? $rules[ $media ][ $sel ] : '' ) . $decl;
				}
				continue;
			}
			$css = yalla_editor_css_value( $c, $v );
			if ( '' === $css ) {
				continue;
			}
			foreach ( (array) $c['css'] as $sel_tpl => $decl_tpl ) {
				$sel  = str_replace( '{{SELF}}', $selector, $sel_tpl );
				$decl = str_replace( '{{V}}', $css, $decl_tpl );
				if ( isset( $c['map'][ $css ] ) ) {
					$decl = $c['map'][ $css ];
				}
				$rules[ $media ][ $sel ] = ( isset( $rules[ $media ][ $sel ] ) ? $rules[ $media ][ $sel ] : '' ) . rtrim( $decl, ';' ) . ';';
			}
		}
	}
	return $rules;
}

/**
 * CSS rules joined into a stylesheet.
 *
 * @param array $rules [ media => [ selector => declarations ] ] (several elements merged).
 * @return string
 */
function yalla_editor_css_text( array $rules ) {
	$out = '';
	$at  = array(
		''  => '',
		't' => '@media (max-width:' . YALLA_EDITOR_TABLET . 'px)',
		'm' => '@media (max-width:' . YALLA_EDITOR_MOBILE . 'px)',
	);
	foreach ( $at as $media => $query ) {
		if ( empty( $rules[ $media ] ) ) {
			continue;
		}
		$body = '';
		foreach ( $rules[ $media ] as $sel => $decl ) {
			$body .= $sel . '{' . $decl . '}';
		}
		$out .= $query ? $query . '{' . $body . '}' : $body;
	}
	// Nothing from a value can close the style element or start a tag: "<"
	// is written as its CSS escape.
	return str_replace( '<', '\\3C ', $out );
}
