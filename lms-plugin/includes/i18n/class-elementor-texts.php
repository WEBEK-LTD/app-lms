<?php
/**
 * The words of an Elementor page: finds the texts in Elementor's data (the
 * settings of every widget, repeater rows included), puts translated texts
 * back, and gives a translated copy the original's element ids, so the
 * page's styles (Elementor writes them per element id) fit both languages.
 *
 * Pure functions on decoded Elementor data (arrays), so they can be tested
 * without WordPress.
 *
 * @package YallaLMS
 */

namespace YallaLMS\I18n;

defined( 'ABSPATH' ) || exit;

final class Elementor_Texts {

	/** Setting names that never hold words (parts of a name are enough). */
	const NOT_TEXT = array( 'css', 'class', 'html_tag', 'icon', 'svg', 'selector', 'custom_attributes', 'font_family', 'animation', 'motion_fx', 'sticky', 'color', 'colour', 'image', 'background', 'url', 'link', 'video', 'audio', 'shape', 'mask', 'ratio', 'lightbox', 'anchor', 'size', 'width', 'height', 'align', 'position', 'direction', 'layout', 'template', 'query', 'orderby', 'date_format', 'taxonomy', 'breakpoint', 'z_index', 'transform', 'blend', 'filter', 'shadow', 'border', 'padding', 'margin', 'gap', 'view', 'skin', 'separator', 'entrance', 'duration', 'delay', 'speed', 'effect', 'element_id', 'form_id', 'map', 'address', 'lat', 'lng', 'email', 'phone', 'code' );

	/**
	 * Whether a setting value is words a visitor reads.
	 *
	 * @param string $key   Setting name.
	 * @param mixed  $value Value.
	 * @return bool
	 */
	public static function is_text( $key, $value ) {
		if ( ! is_string( $value ) || ! is_string( $key ) || '' === $key || '_' === $key[0] ) {
			return false;
		}
		foreach ( self::NOT_TEXT as $part ) {
			if ( false !== strpos( $key, $part ) ) {
				return false;
			}
		}
		$v = trim( $value );
		if ( '' === $v || ! preg_match( '/\p{L}/u', $v ) ) {
			return false;
		}
		// Settings, not words: identifiers (yes, center, h2, solid), addresses, colours, sizes, JSON.
		if ( preg_match( '/^[a-z0-9_\-]+$/', $v ) || preg_match( '#^(https?:|mailto:|tel:|/|\#[0-9a-f]{3,8}$|rgba?\(|var\(|\{|\[)#i', $v ) || preg_match( '/^-?[\d.]+\s*(px|em|rem|%|vh|vw|s|ms|deg)?$/', $v ) ) {
			return false;
		}
		return true;
	}

	/**
	 * Every text of the page, by its place: element id / setting / row.
	 *
	 * @param array $elements Elementor data (decoded).
	 * @return array<string, string> Place => text, in page order.
	 */
	public static function texts( array $elements ) {
		$out = array();
		self::walk(
			$elements,
			'',
			function ( $place, $value ) use ( &$out ) {
				$out[ $place ] = $value;
				return $value;
			}
		);
		return $out;
	}

	/**
	 * The page with texts replaced: place => new text. Places not given keep
	 * their text.
	 *
	 * @param array $elements Elementor data (decoded).
	 * @param array $by_place Place => text.
	 * @return array
	 */
	public static function apply( array $elements, array $by_place ) {
		return self::walk(
			$elements,
			'',
			function ( $place, $value ) use ( $by_place ) {
				return isset( $by_place[ $place ] ) && is_string( $by_place[ $place ] ) && '' !== trim( $by_place[ $place ] ) ? $by_place[ $place ] : $value;
			}
		);
	}

	/**
	 * Gives a translated copy the element ids of the original, element by
	 * element, when both have the same elements in the same order. A copy
	 * built another way keeps its own ids.
	 *
	 * @param array $original Original data.
	 * @param array $copy     Translated data.
	 * @return array The copy.
	 */
	public static function adopt_ids( array $original, array $copy ) {
		if ( self::shape( $original ) !== self::shape( $copy ) ) {
			return $copy;
		}
		return self::copy_ids( $original, $copy );
	}

	/**
	 * The element ids, in page order.
	 *
	 * @param array $elements Elementor data (decoded).
	 * @return string[]
	 */
	public static function ids( array $elements ) {
		$out = array();
		foreach ( $elements as $el ) {
			if ( ! is_array( $el ) ) {
				continue;
			}
			$out[] = isset( $el['id'] ) && is_scalar( $el['id'] ) ? (string) $el['id'] : '';
			if ( isset( $el['elements'] ) && is_array( $el['elements'] ) ) {
				$out = array_merge( $out, self::ids( $el['elements'] ) );
			}
		}
		return $out;
	}

	/**
	 * Applies a function to every text, keeping everything else.
	 *
	 * @param array    $elements Elements.
	 * @param string   $base     Place so far.
	 * @param callable $each     fn( place, text ) => text.
	 * @return array
	 */
	private static function walk( array $elements, $base, $each ) {
		foreach ( $elements as $i => $el ) {
			if ( ! is_array( $el ) ) {
				continue;
			}
			$id = isset( $el['id'] ) && is_scalar( $el['id'] ) ? (string) $el['id'] : $base . $i;
			if ( isset( $el['settings'] ) && is_array( $el['settings'] ) ) {
				$elements[ $i ]['settings'] = self::walk_settings( $el['settings'], $id, $each );
			}
			if ( isset( $el['elements'] ) && is_array( $el['elements'] ) ) {
				$elements[ $i ]['elements'] = self::walk( $el['elements'], $id . '.', $each );
			}
		}
		return $elements;
	}

	/**
	 * The texts of one element's settings, repeater rows included.
	 *
	 * @param array    $settings Settings.
	 * @param string   $place    Place so far.
	 * @param callable $each       Function.
	 * @return array
	 */
	private static function walk_settings( array $settings, $place, $each ) {
		foreach ( $settings as $key => $value ) {
			if ( is_array( $value ) ) {
				if ( is_string( $key ) && '' !== $key && '_' === $key[0] ) {
					continue;
				}
				// A repeater: a list of rows, each with its own settings.
				foreach ( $value as $row => $fields ) {
					if ( is_int( $row ) && is_array( $fields ) ) {
						$rid                      = isset( $fields['_id'] ) && is_scalar( $fields['_id'] ) ? (string) $fields['_id'] : (string) $row;
						$settings[ $key ][ $row ] = self::walk_settings( $fields, $place . '/' . $key . '#' . $rid, $each );
					}
				}
				continue;
			}
			if ( self::is_text( (string) $key, $value ) ) {
				$settings[ $key ] = (string) $each( $place . '/' . $key, $value );
			}
		}
		return $settings;
	}

	/**
	 * The kinds of elements in order (for comparing two copies).
	 *
	 * @param array $elements Elements.
	 * @return string
	 */
	private static function shape( array $elements ) {
		$out = '';
		foreach ( $elements as $el ) {
			if ( ! is_array( $el ) ) {
				continue;
			}
			$out .= ( $el['elType'] ?? '' ) . ':' . ( $el['widgetType'] ?? '' ) . '(' . ( isset( $el['elements'] ) && is_array( $el['elements'] ) ? self::shape( $el['elements'] ) : '' ) . ')';
		}
		return $out;
	}

	/**
	 * Copies ids from the original, element by element (same shape).
	 *
	 * @param array $original Original.
	 * @param array $copy     Copy.
	 * @return array
	 */
	private static function copy_ids( array $original, array $copy ) {
		$o = array_values( array_filter( $original, 'is_array' ) );
		$n = 0;
		foreach ( $copy as $i => $el ) {
			if ( ! is_array( $el ) || ! isset( $o[ $n ] ) ) {
				continue;
			}
			if ( isset( $o[ $n ]['id'] ) ) {
				$copy[ $i ]['id'] = $o[ $n ]['id'];
			}
			if ( isset( $el['elements'] ) && is_array( $el['elements'] ) && isset( $o[ $n ]['elements'] ) && is_array( $o[ $n ]['elements'] ) ) {
				$copy[ $i ]['elements'] = self::copy_ids( $o[ $n ]['elements'], $el['elements'] );
			}
			++$n;
		}
		return $copy;
	}
}
