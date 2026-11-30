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
	const VALUE_TYPES = array( 'toggle', 'select', 'text', 'secret', 'number', 'textarea', 'seg', 'checks', 'cards', 'color' );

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
				$out[ $k ] = isset( $input[ $k ] ) && is_numeric( $input[ $k ] ) ? 0 + $input[ $k ] : $this->defaults()[ $k ];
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
			case 'textarea':
				$out[ $k ] = isset( $input[ $k ] ) ? sanitize_textarea_field( wp_unslash( $input[ $k ] ) ) : '';
				break;
			default:
				$out[ $k ] = isset( $input[ $k ] ) ? sanitize_text_field( wp_unslash( $input[ $k ] ) ) : '';
		}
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
