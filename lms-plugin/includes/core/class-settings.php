<?php
/**
 * Settings store. The schema (includes/settings/schema.json) is the approved
 * settings list: tabs › sections › fields, each with a stable key.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

defined( 'ABSPATH' ) || exit;

final class Settings {

	const OPTION = 'yalla_lms_settings';

	/** @var array|null */
	private $schema = null;

	/** @var array<string,mixed>|null */
	private $defaults = null;

	/** @var array<string,mixed>|null */
	private $values = null;

	/** Field types that hold a value. */
	const VALUE_TYPES = array( 'toggle', 'select', 'text', 'secret', 'number', 'textarea', 'seg', 'checks', 'cards', 'color', 'page', 'image' );

	public function schema() {
		if ( null === $this->schema ) {
			$raw          = file_get_contents( YALLA_LMS_DIR . 'includes/settings/schema.json' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
			$this->schema = json_decode( (string) $raw, true );
			if ( ! is_array( $this->schema ) ) {
				$this->schema = array();
			}
		}
		return $this->schema;
	}

	/**
	 * The schema with its visible text translated, for the settings screen. Values stay
	 * as they are: an option's stored value is `options[ i ]`, its text `option_labels[ i ]`.
	 * The strings are listed for translators in includes/settings/schema-strings.php.
	 *
	 * @return array
	 */
	public function display_schema() {
		$walk = function ( $node ) use ( &$walk ) {
			if ( ! is_array( $node ) ) {
				return $node;
			}
			foreach ( $node as $k => $v ) {
				if ( is_string( $v ) && '' !== $v && in_array( $k, array( 'title', 'group', 'label', 'desc', 'unit', 'name', 'en', 'h', 'text' ), true ) ) {
					$node[ $k ] = self::t( $v );
				} elseif ( is_array( $v ) ) {
					$node[ $k ] = $walk( $v );
				}
			}
			if ( isset( $node['cols'] ) && is_array( $node['cols'] ) ) {
				$node['cols'] = array_map( array( __CLASS__, 't' ), $node['cols'] );
			}
			if ( isset( $node['options'] ) && is_array( $node['options'] ) ) {
				$node['option_labels'] = array_map( array( __CLASS__, 't' ), $node['options'] );
			}
			return $node;
		};
		return $walk( $this->schema() );
	}

	/**
	 * A schema string in the site's language.
	 *
	 * @param string $text English text from schema.json.
	 * @return string
	 */
	public static function t( $text ) {
		return is_string( $text ) ? translate( $text, 'yalla-lms' ) : $text; // phpcs:ignore WordPress.WP.I18n.LowLevelTranslationFunction,WordPress.WP.I18n.NonSingularStringLiteralText -- strings from schema.json, listed in includes/settings/schema-strings.php.
	}

	public function defaults() {
		if ( null !== $this->defaults ) {
			return $this->defaults;
		}
		$d = array();
		foreach ( $this->schema() as $tab ) {
			foreach ( $tab['sections'] as $section ) {
				foreach ( $section['fields'] as $f ) {
					if ( 'grid' === $f['type'] ) {
						foreach ( $f['items'] as $item ) {
							$d[ $item['key'] ] = (bool) $item['default'];
						}
					} elseif ( 'pair' === $f['type'] ) {
						$d[ $f['a']['key'] ] = (string) $f['a']['default'];
						$d[ $f['b']['key'] ] = (string) $f['b']['default'];
					} elseif ( 'gateways' === $f['type'] ) {
						foreach ( $f['items'] as $g ) {
							$d[ $g['key'] . '.enabled' ] = (bool) $g['enabled'];
							foreach ( $g['fields'] as $gf ) {
								$d[ $gf['key'] ] = '';
							}
						}
					} elseif ( 'table' === $f['type'] && ! empty( $f['key'] ) ) {
						$d[ $f['key'] ] = isset( $f['rows'] ) ? (array) $f['rows'] : array();
					} elseif ( in_array( $f['type'], self::VALUE_TYPES, true ) ) {
						// Secrets never ship with a value; the schema's sample text is for the preview only.
						$d[ $f['key'] ] = 'secret' === $f['type'] ? '' : $f['default'];
					}
				}
			}
		}
		$this->defaults = $d;
		return $d;
	}

	public function all() {
		if ( null === $this->values ) {
			$stored       = get_option( self::OPTION, array() );
			$this->values = array_merge( $this->defaults(), is_array( $stored ) ? $stored : array() );
		}
		return $this->values;
	}

	/**
	 * @param string $key     e.g. "login.resend_wait".
	 * @param mixed  $fallback Used when the key is unknown.
	 * @return mixed
	 */
	public function get( $key, $fallback = null ) {
		$all = $this->all();
		return array_key_exists( $key, $all ) ? $all[ $key ] : $fallback;
	}

	public function enabled( $key ) {
		return (bool) $this->get( $key, false );
	}

	/** Checkbox-group helper: is $option ticked in $key? */
	public function has( $key, $option ) {
		$v = $this->get( $key, array() );
		return is_array( $v ) && in_array( $option, $v, true );
	}

	public function update( array $values ) {
		$stored = get_option( self::OPTION, array() );
		$stored = array_merge( is_array( $stored ) ? $stored : array(), $values );
		update_option( self::OPTION, $stored, false );
		$this->values = null;
	}

	/**
	 * Sanitises posted values for one tab against the schema.
	 *
	 * @param string $tab_id Tab.
	 * @param array  $input  Raw input keyed by setting key.
	 * @return array Clean values.
	 */
	public function sanitize_tab( $tab_id, array $input ) {
		$out = array();
		foreach ( $this->schema() as $tab ) {
			if ( $tab['id'] !== $tab_id ) {
				continue;
			}
			foreach ( $tab['sections'] as $section ) {
				foreach ( $section['fields'] as $f ) {
					$this->sanitize_field( $f, $input, $out );
				}
			}
		}
		return $out;
	}

	private function sanitize_field( array $f, array $input, array &$out ) {
		switch ( $f['type'] ) {
			case 'grid':
				foreach ( $f['items'] as $item ) {
					$out[ $item['key'] ] = ! empty( $input[ $item['key'] ] );
				}
				return;
			case 'pair':
				foreach ( array( 'a', 'b' ) as $side ) {
					$k = $f[ $side ]['key'];
					if ( isset( $input[ $k ] ) ) {
						$out[ $k ] = sanitize_text_field( wp_unslash( $input[ $k ] ) );
					}
				}
				return;
			case 'gateways':
				foreach ( $f['items'] as $g ) {
					$out[ $g['key'] . '.enabled' ] = ! empty( $input[ $g['key'] . '.enabled' ] );
					foreach ( $g['fields'] as $gf ) {
						$this->keep_or_replace_secret( $gf['key'], $input, $out );
					}
				}
				return;
			case 'table':
				if ( ! empty( $f['key'] ) && isset( $input[ $f['key'] ] ) ) {
					$out[ $f['key'] ] = self::clean_rows( (array) wp_unslash( $input[ $f['key'] ] ), count( (array) $f['cols'] ) );
				}
				return;
		}
		if ( empty( $f['key'] ) || ! in_array( $f['type'], self::VALUE_TYPES, true ) ) {
			return;
		}
		$k = $f['key'];
		switch ( $f['type'] ) {
			case 'toggle':
				$out[ $k ] = ! empty( $input[ $k ] );
				break;
			case 'number':
				$out[ $k ] = isset( $input[ $k ] ) && is_numeric( $input[ $k ] ) ? self::clamp( 0 + $input[ $k ], $f ) : $this->defaults()[ $k ];
				break;
			case 'page':
				$id        = isset( $input[ $k ] ) ? absint( $input[ $k ] ) : 0;
				$out[ $k ] = $id && 'page' === get_post_type( $id ) && 'publish' === get_post_status( $id ) ? $id : 0;
				break;
			case 'checks':
				$allowed   = isset( $f['options'] ) ? $f['options'] : array();
				$given     = isset( $input[ $k ] ) ? (array) wp_unslash( $input[ $k ] ) : array();
				$out[ $k ] = array_values( array_intersect( $allowed, $given ) );
				break;
			case 'select':
			case 'seg':
			case 'cards':
				$v         = isset( $input[ $k ] ) ? wp_unslash( $input[ $k ] ) : '';
				$out[ $k ] = isset( $f['options'] ) && in_array( $v, $f['options'], true ) ? $v : $this->defaults()[ $k ];
				break;
			case 'color':
				$v         = isset( $input[ $k ] ) ? sanitize_hex_color( wp_unslash( $input[ $k ] ) ) : '';
				$out[ $k ] = $v ? $v : $this->defaults()[ $k ];
				break;
			case 'secret':
				$this->keep_or_replace_secret( $k, $input, $out );
				break;
			case 'image':
				$id        = isset( $input[ $k ] ) ? absint( $input[ $k ] ) : 0;
				$out[ $k ] = $id && wp_attachment_is_image( $id ) ? $id : 0;
				break;
			case 'textarea':
				$out[ $k ] = isset( $input[ $k ] ) ? sanitize_textarea_field( wp_unslash( $input[ $k ] ) ) : '';
				break;
			default:
				$out[ $k ] = isset( $input[ $k ] ) ? sanitize_text_field( wp_unslash( $input[ $k ] ) ) : '';
				if ( ! empty( $f['slug'] ) ) {
					$slug      = sanitize_title( $out[ $k ] );
					$out[ $k ] = '' !== $slug ? $slug : $this->defaults()[ $k ];
				}
		}
	}

	/**
	 * A number kept inside the field's min and max from the schema.
	 *
	 * @param int|float $value Number.
	 * @param array     $f     Schema field.
	 * @return int|float
	 */
	public static function clamp( $value, array $f ) {
		if ( isset( $f['min'] ) && $value < $f['min'] ) {
			$value = $f['min'];
		}
		if ( isset( $f['max'] ) && $value > $f['max'] ) {
			$value = $f['max'];
		}
		return $value;
	}

	/**
	 * The schema field for a key, or null.
	 *
	 * @param string $key Setting key.
	 * @return array|null
	 */
	public function field( $key ) {
		foreach ( $this->schema() as $tab ) {
			foreach ( $tab['sections'] as $section ) {
				foreach ( $section['fields'] as $f ) {
					if ( isset( $f['key'] ) && $f['key'] === $key ) {
						return $f;
					}
				}
			}
		}
		return null;
	}

	/**
	 * Puts one tab back to its defaults. Secrets (keys, codes) are kept.
	 *
	 * @param string $tab_id Tab.
	 * @return string[] Keys reset.
	 */
	public function reset_tab( $tab_id ) {
		$defaults = $this->defaults();
		$values   = array();
		foreach ( $this->schema() as $tab ) {
			if ( $tab['id'] !== $tab_id ) {
				continue;
			}
			foreach ( $tab['sections'] as $section ) {
				foreach ( $section['fields'] as $f ) {
					$keys = array();
					if ( 'grid' === $f['type'] ) {
						$keys = wp_list_pluck( $f['items'], 'key' );
					} elseif ( 'pair' === $f['type'] ) {
						$keys = array( $f['a']['key'], $f['b']['key'] );
					} elseif ( 'table' === $f['type'] && ! empty( $f['key'] ) ) {
						$keys = array( $f['key'] );
					} elseif ( ! empty( $f['key'] ) && in_array( $f['type'], self::VALUE_TYPES, true ) && 'secret' !== $f['type'] ) {
						$keys = array( $f['key'] );
					}
					foreach ( $keys as $k ) {
						if ( array_key_exists( $k, $defaults ) ) {
							$values[ $k ] = $defaults[ $k ];
						}
					}
				}
			}
		}
		if ( $values ) {
			$this->update( $values );
		}
		return array_keys( $values );
	}

	/**
	 * Rows of an editable table: plain text cells, as many as the table has
	 * columns; rows left empty are dropped.
	 *
	 * @param array $rows Posted rows.
	 * @param int   $cols Number of columns.
	 * @return array
	 */
	public static function clean_rows( array $rows, $cols ) {
		$out = array();
		foreach ( $rows as $r ) {
			if ( ! is_array( $r ) ) {
				continue;
			}
			$r    = array_values( $r );
			$cell = array();
			for ( $i = 0; $i < $cols; $i++ ) {
				$cell[] = isset( $r[ $i ] ) && is_scalar( $r[ $i ] ) ? sanitize_text_field( (string) $r[ $i ] ) : '';
			}
			if ( '' !== implode( '', $cell ) ) {
				$out[] = $cell;
			}
		}
		return $out;
	}

	/** A secret field left as its masked placeholder keeps the stored value. */
	private function keep_or_replace_secret( $k, array $input, array &$out ) {
		if ( ! isset( $input[ $k ] ) ) {
			return;
		}
		$v = trim( sanitize_text_field( wp_unslash( $input[ $k ] ) ) );
		if ( '' !== $v && false === strpos( $v, '•' ) ) {
			$out[ $k ] = $v;
		} elseif ( '' === $v ) {
			$out[ $k ] = '';
		}
	}

	/** Masks a secret for display: last 4 characters only. */
	public static function mask( $secret ) {
		$secret = (string) $secret;
		return '' === $secret ? '' : str_repeat( '•', 12 ) . substr( $secret, -4 );
	}
}
