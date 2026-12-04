<?php
/**
 * Cleans a value for a registry field, by the field's type.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Sanitizer {

	/** Field types the registry knows. */
	const TYPES = array(
		'toggle',
		'number',
		'text',
		'textarea',
		'html',
		'code',
		'color',
		'url',
		'email',
		'emails',
		'password',
		'secret',
		'select',
		'seg',
		'checks',
		'roles',
		'users',
		'order',
		'table',
		'list',
		'json',
		'tags',
		'category',
		'qcat',
		'page',
		'image',
		'media',
		'audio',
		'date',
		'datetime',
		'note',
	);

	/**
	 * @param array $f     Field (see Core\Registry).
	 * @param mixed $value What was sent.
	 * @return mixed|WP_Error Clean value.
	 */
	public static function field( array $f, $value ) {
		$type    = isset( $f['type'] ) ? (string) $f['type'] : 'text';
		$default = $f['default'] ?? '';
		$label   = isset( $f['label'] ) ? (string) $f['label'] : '';
		switch ( $type ) {
			case 'toggle':
				return is_string( $value ) ? in_array( strtolower( $value ), array( '1', 'on', 'true', 'yes' ), true ) : (bool) $value;
			case 'number':
				$float = ( isset( $f['step'] ) && floor( (float) $f['step'] ) !== (float) $f['step'] ) || is_float( $default );
				$n     = $float ? (float) $value : (int) round( (float) $value );
				if ( isset( $f['min'] ) && $n < $f['min'] ) {
					$n = $float ? (float) $f['min'] : (int) $f['min'];
				}
				if ( isset( $f['max'] ) && $n > $f['max'] ) {
					$n = $float ? (float) $f['max'] : (int) $f['max'];
				}
				return $n;
			case 'textarea':
				return sanitize_textarea_field( (string) $value );
			case 'html':
				return wp_kses_post( (string) $value );
			case 'code':
				return wp_strip_all_tags( (string) $value );
			case 'color':
				$c = sanitize_hex_color( (string) $value );
				return $c ? $c : '';
			case 'url':
				$v = trim( (string) $value );
				if ( '' === $v ) {
					return '';
				}
				$u = esc_url_raw( $v, array( 'http', 'https' ) );
				/* translators: %s: setting name */
				return $u ? $u : new WP_Error( 'bad_url', sprintf( __( '%s: write a full address that starts with https://.', 'yalla-exams' ), $label ) );
			case 'email':
				$v = trim( (string) $value );
				if ( '' === $v ) {
					return '';
				}
				/* translators: %s: setting name */
				return is_email( $v ) ? sanitize_email( $v ) : new WP_Error( 'bad_email', sprintf( __( '%s: this email address isn’t valid.', 'yalla-exams' ), $label ) );
			case 'emails':
				$list = is_array( $value ) ? $value : preg_split( '/[\s,;]+/', (string) $value );
				return implode( ', ', array_values( array_filter( array_map( 'sanitize_email', (array) $list ), 'is_email' ) ) );
			case 'password':
			case 'secret':
				return trim( sanitize_text_field( (string) $value ) );
			case 'select':
			case 'seg':
				$opts = self::option_values( $f );
				$v    = is_scalar( $value ) ? (string) $value : '';
				if ( ! $opts ) {
					return sanitize_text_field( $v );
				}
				return in_array( $v, $opts, true ) ? $v : $default;
			case 'checks':
			case 'order':
				$opts = self::option_values( $f );
				$in   = array_values( array_map( 'strval', array_filter( (array) $value, 'is_scalar' ) ) );
				$in   = $opts ? array_values( array_intersect( $in, $opts ) ) : array_map( 'sanitize_text_field', $in );
				return array_values( array_unique( $in ) );
			case 'roles':
				return array_values( array_unique( array_filter( array_map( 'sanitize_key', (array) $value ) ) ) );
			case 'users':
			case 'tags':
				return array_values( array_unique( array_filter( array_map( 'absint', (array) $value ) ) ) );
			case 'category':
			case 'qcat':
			case 'page':
			case 'image':
			case 'media':
				return absint( is_scalar( $value ) ? $value : 0 );
			case 'audio':
				// An attachment id, 0 for the built-in sound, -1 for none.
				return max( -1, (int) ( is_scalar( $value ) ? $value : 0 ) );
			case 'date':
			case 'datetime':
				$v = trim( str_replace( 'T', ' ', (string) $value ) );
				$t = '' === $v ? false : strtotime( $v );
				if ( ! $t ) {
					return '';
				}
				return gmdate( 'date' === $type ? 'Y-m-d' : 'Y-m-d H:i', $t );
			case 'table':
				$out = array();
				foreach ( (array) $value as $row ) {
					$out[] = array_map(
						function ( $c ) {
							return sanitize_text_field( is_scalar( $c ) ? (string) $c : '' );
						},
						array_values( (array) $row )
					);
				}
				return $out;
			case 'list':
				return self::rows( (array) $value, isset( $f['fields'] ) ? (array) $f['fields'] : array() );
			case 'json':
				if ( is_string( $value ) ) {
					$value = json_decode( wp_unslash( $value ), true );
				}
				return self::deep( is_array( $value ) ? $value : array() );
			case 'note':
				return null;
			default:
				return sanitize_text_field( is_scalar( $value ) ? (string) $value : '' );
		}
	}

	/** The values a select field allows. */
	public static function option_values( array $f ) {
		$o = isset( $f['options'] ) ? (array) $f['options'] : array();
		if ( ! $o ) {
			return array();
		}
		return array_map( 'strval', array_keys( $o ) === range( 0, count( $o ) - 1 ) ? array_values( $o ) : array_keys( $o ) );
	}

	/** Rows of a list field, each column cleaned by its type. */
	private static function rows( array $rows, array $cols ) {
		$out = array();
		foreach ( $rows as $row ) {
			if ( ! is_array( $row ) ) {
				if ( is_scalar( $row ) && '' !== trim( (string) $row ) ) {
					$out[] = sanitize_text_field( (string) $row );
				}
				continue;
			}
			if ( ! $cols ) {
				$out[] = self::deep( $row );
				continue;
			}
			$r = array();
			foreach ( $cols as $c => $t ) {
				$v       = $row[ $c ] ?? '';
				$r[ $c ] = 'number' === $t ? (float) $v : ( 'toggle' === $t ? ! empty( $v ) : ( 'textarea' === $t ? sanitize_textarea_field( (string) $v ) : sanitize_text_field( is_scalar( $v ) ? (string) $v : '' ) ) );
			}
			$out[] = $r;
		}
		return $out;
	}

	/** Every scalar of a nested array as plain text; keys as keys. */
	public static function deep( array $a ) {
		$out = array();
		foreach ( $a as $k => $v ) {
			$k = is_int( $k ) ? $k : sanitize_key( $k );
			if ( is_array( $v ) ) {
				$out[ $k ] = self::deep( $v );
			} elseif ( is_bool( $v ) || is_int( $v ) || is_float( $v ) || null === $v ) {
				$out[ $k ] = $v;
			} else {
				$out[ $k ] = sanitize_text_field( (string) $v );
			}
		}
		return $out;
	}
}
