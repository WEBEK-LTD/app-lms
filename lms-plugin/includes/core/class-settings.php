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

	/** Defaults and linked fields worked out from the schema, so pages need not read the whole schema. */
	const INDEX = 'yalla_lms_settings_index';

	/** @var array|null */
	private $schema = null;

	/** @var array<string,mixed>|null */
	private $defaults = null;

	/** @var array<string,mixed>|null */
	private $values = null;

	/** @var array<string,array>|null */
	private $linked = null;

	/** Field types that hold a value. */
	const VALUE_TYPES = array( 'toggle', 'select', 'text', 'secret', 'number', 'textarea', 'seg', 'checks', 'cards', 'color', 'page', 'image', 'qcat', 'json' );

	public function schema() {
		if ( null === $this->schema ) {
			$raw          = file_get_contents( YALLA_LMS_DIR . 'includes/settings/schema.json' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
			$this->schema = json_decode( (string) $raw, true );
			if ( ! is_array( $this->schema ) ) {
				$this->schema = array();
			}
			/**
			 * The settings schema, for options known only at run time (for example
			 * WooCommerce's currencies in Monetization › Currency).
			 *
			 * @param array $schema Tabs › sections › fields.
			 */
			$this->schema = (array) apply_filters( 'yalla_lms_settings_schema', $this->schema );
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

	/**
	 * Loads defaults and linked fields from the stored index when it matches this
	 * schema.json, so a front-end page doesn't decode the whole schema (about 0.5 MB).
	 *
	 * @return bool Whether the index was used.
	 */
	private function from_index() {
		if ( ! function_exists( 'get_option' ) ) {
			return false;
		}
		$c = get_option( self::INDEX );
		if ( is_array( $c ) && isset( $c['v'], $c['defaults'], $c['linked'] ) && self::index_version() === $c['v'] && is_array( $c['defaults'] ) && is_array( $c['linked'] ) ) {
			$this->defaults = $c['defaults'];
			$this->linked   = $c['linked'];
			return true;
		}
		return false;
	}

	/**
	 * Changes with the plugin version and with any edit of schema.json. (The
	 * yalla_lms_settings_schema filter adds choices, such as currencies, not defaults.)
	 */
	private static function index_version() {
		$file = YALLA_LMS_DIR . 'includes/settings/schema.json';
		return YALLA_LMS_VERSION . '|' . (int) filemtime( $file ) . '|' . (int) filesize( $file );
	}

	/** Saves defaults and linked fields for the next requests. */
	private function save_index() {
		if ( function_exists( 'update_option' ) && null !== $this->defaults && null !== $this->linked ) {
			update_option(
				self::INDEX,
				array(
					'v'        => self::index_version(),
					'defaults' => $this->defaults,
					'linked'   => $this->linked,
				),
				true
			);
		}
	}

	public function defaults() {
		if ( null !== $this->defaults ) {
			return $this->defaults;
		}
		if ( $this->from_index() ) {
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
								$d[ $gf['key'] ] = isset( $gf['default'] ) ? $gf['default'] : ( isset( $gf['type'] ) && 'checks' === $gf['type'] ? array() : '' );
							}
						}
					} elseif ( 'table' === $f['type'] && ! empty( $f['key'] ) ) {
						$d[ $f['key'] ] = isset( $f['rows'] ) ? (array) $f['rows'] : array();
					} elseif ( 'audio' === $f['type'] ) {
						foreach ( $f['items'] as $item ) {
							$d[ $item['key'] ] = (int) $item['default'];
						}
					} elseif ( 'order' === $f['type'] && ! empty( $f['key'] ) ) {
						$d[ $f['key'] ] = (array) $f['rows'];
						if ( ! empty( $f['shown'] ) ) {
							// Rows switched on, for lists that can also hide rows.
							$d[ $f['shown'] ] = isset( $f['shown_default'] ) ? (array) $f['shown_default'] : (array) $f['rows'];
						}
					} elseif ( in_array( $f['type'], self::VALUE_TYPES, true ) ) {
						// Secrets never ship with a value; the schema's sample text is for the preview only.
						$d[ $f['key'] ] = in_array( $f['type'], array( 'secret', 'json' ), true ) ? '' : $f['default'];
					}
				}
			}
		}
		$this->defaults = $d;
		$this->linked();
		$this->save_index();
		return $d;
	}

	public function all() {
		if ( null === $this->values ) {
			$stored       = get_option( self::OPTION, array() );
			$this->values = array_merge( $this->defaults(), is_array( $stored ) ? $stored : array() );
			// Settings that are the same thing as a WordPress option, or as another setting, read from there.
			foreach ( $this->linked() as $key => $link ) {
				if ( isset( $link['wp_option'] ) ) {
					$this->values[ $key ] = self::cast( get_option( $link['wp_option'], $this->values[ $key ] ?? '' ), $link['type'] );
				} elseif ( isset( $link['mirror'] ) && array_key_exists( $link['mirror'], $this->values ) ) {
					$this->values[ $key ] = $this->values[ $link['mirror'] ];
				}
			}
		}
		return $this->values;
	}

	/**
	 * Fields whose value lives elsewhere: "wp_option" (a WordPress option, e.g.
	 * wp_page_for_privacy_policy) or "mirror" (another setting key).
	 *
	 * @return array<string,array{type:string,wp_option?:string,mirror?:string}>
	 */
	public function linked() {
		if ( null !== $this->linked ) {
			return $this->linked;
		}
		if ( null === $this->defaults && $this->from_index() ) {
			return $this->linked;
		}
		$out = array();
		foreach ( $this->schema() as $tab ) {
			foreach ( $tab['sections'] as $section ) {
				foreach ( $section['fields'] as $f ) {
					if ( empty( $f['key'] ) ) {
						continue;
					}
					if ( ! empty( $f['wp_option'] ) ) {
						$out[ $f['key'] ] = array(
							'type'      => $f['type'],
							'wp_option' => (string) $f['wp_option'],
						);
					} elseif ( ! empty( $f['mirror'] ) ) {
						$out[ $f['key'] ] = array(
							'type'   => $f['type'],
							'mirror' => (string) $f['mirror'],
						);
					}
				}
			}
		}
		$this->linked = $out;
		return $out;
	}

	/**
	 * A WordPress option's value as the field type expects it.
	 *
	 * @param mixed  $value Value.
	 * @param string $type  Field type.
	 * @return mixed
	 */
	public static function cast( $value, $type ) {
		if ( in_array( $type, array( 'page', 'image', 'number' ), true ) ) {
			return is_numeric( $value ) ? 0 + $value : 0;
		}
		if ( 'toggle' === $type ) {
			return (bool) $value;
		}
		return is_scalar( $value ) ? (string) $value : $value;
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

	/** Forgets the values read so far (they are read again on the next get). */
	public function flush() {
		$this->values = null;
	}

	public function update( array $values ) {
		foreach ( $this->linked() as $key => $link ) {
			if ( ! array_key_exists( $key, $values ) ) {
				continue;
			}
			if ( isset( $link['wp_option'] ) ) {
				update_option( $link['wp_option'], $values[ $key ] );
			} else {
				$values[ $link['mirror'] ] = $values[ $key ];
			}
			unset( $values[ $key ] );
		}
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
					if ( isset( $f['secret'] ) && $side === $f['secret'] ) {
						// A key pair's secret half (e.g. reCAPTCHA): masked on screen, kept when left masked.
						$this->keep_or_replace_secret( $k, $input, $out );
					} elseif ( isset( $input[ $k ] ) ) {
						$out[ $k ] = sanitize_text_field( wp_unslash( $input[ $k ] ) );
					}
				}
				return;
			case 'gateways':
				foreach ( $f['items'] as $g ) {
					$out[ $g['key'] . '.enabled' ] = ! empty( $input[ $g['key'] . '.enabled' ] );
					foreach ( $g['fields'] as $gf ) {
						$this->sanitize_gateway_field( $gf, $input, $out );
					}
				}
				return;
			case 'table':
				if ( ! empty( $f['key'] ) && isset( $input[ $f['key'] ] ) ) {
					$out[ $f['key'] ] = self::clean_rows( (array) wp_unslash( $input[ $f['key'] ] ), count( (array) $f['cols'] ), isset( $f['col_options'] ) ? (array) $f['col_options'] : array() );
					if ( ! empty( $f['fixed'] ) ) {
						$out[ $f['key'] ] = self::fixed_rows( $out[ $f['key'] ], (array) $f['rows'] );
					}
				}
				return;
			case 'audio':
				// Sound files from the media library: an attachment id, 0 for the built-in sound, -1 for none.
				foreach ( $f['items'] as $item ) {
					$k = $item['key'];
					if ( ! isset( $input[ $k ] ) ) {
						continue;
					}
					$id        = (int) $input[ $k ];
					$out[ $k ] = -1 === $id ? -1 : ( $id > 0 && 0 === strpos( (string) get_post_mime_type( $id ), 'audio/' ) ? $id : 0 );
				}
				return;
			case 'order':
				if ( ! empty( $f['key'] ) && isset( $input[ $f['key'] ] ) ) {
					$out[ $f['key'] ] = self::clean_order( (array) wp_unslash( $input[ $f['key'] ] ), (array) $f['rows'] );
				}
				if ( ! empty( $f['shown'] ) && isset( $input[ $f['shown'] ] ) ) {
					$out[ $f['shown'] ] = array_values( array_intersect( (array) $f['rows'], (array) wp_unslash( $input[ $f['shown'] ] ) ) );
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
				// A page shared with WordPress (e.g. the privacy page) may still be a draft there.
				$id        = isset( $input[ $k ] ) ? absint( $input[ $k ] ) : 0;
				$ok        = ! empty( $f['wp_option'] ) ? in_array( get_post_status( $id ), array( 'publish', 'draft', 'private' ), true ) : 'publish' === get_post_status( $id );
				$out[ $k ] = $id && 'page' === get_post_type( $id ) && $ok ? $id : 0;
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
				$this->keep_or_replace_secret( $k, $input, $out, ! empty( $f['multiline'] ) );
				break;
			case 'json':
				$this->keep_or_replace_json( $k, $input, $out );
				break;
			case 'image':
				$id        = isset( $input[ $k ] ) ? absint( $input[ $k ] ) : 0;
				$out[ $k ] = $id && wp_attachment_is_image( $id ) ? $id : 0;
				break;
			case 'qcat':
				// A question bank category id, or 0 for none.
				$id        = isset( $input[ $k ] ) ? absint( $input[ $k ] ) : 0;
				$ids       = class_exists( '\\YallaLMS\\Exams\\Questions' ) ? wp_list_pluck( \YallaLMS\Exams\Questions::categories(), 'id' ) : array();
				$out[ $k ] = in_array( $id, array_map( 'intval', $ids ), true ) ? $id : 0;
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
	/**
	 * Once, after an update from 1.1.0: stored values whose choices were renamed
	 * or whose field changed type (a page picked by name is now a page id) are
	 * turned into what the current fields hold, so the choice the admin made stays.
	 */
	public function maybe_migrate() {
		$done = (int) get_option( 'yalla_lms_settings_migrated', 0 );
		if ( 3 <= $done ) {
			return;
		}
		// 1.3.0 (owner's decision): instructors confirm every withdrawal with a code. Switched on once; an admin may turn it off later.
		$codes = get_option( self::OPTION, array() );
		if ( is_array( $codes ) && isset( $codes['login.also_ask_for_a_code_before'] ) && is_array( $codes['login.also_ask_for_a_code_before'] ) && ! in_array( 'Instructor withdrawals', $codes['login.also_ask_for_a_code_before'], true ) ) {
			$codes['login.also_ask_for_a_code_before'][] = 'Instructor withdrawals';
			update_option( self::OPTION, $codes );
			$this->values = null;
		}
		if ( 2 === $done ) {
			update_option( 'yalla_lms_settings_migrated', 3, true );
			return;
		}
		$stored = get_option( self::OPTION, array() );
		if ( is_array( $stored ) && $stored ) {
			$renamed = array(
				'theme.header_style'            => array( 'Floating glass' => 'Floating' ),
				'exams.start_and_end_dates_use' => array(
					'Server time'    => 'Site time zone',
					'Visitor’s time' => 'Student’s time zone',
				),
				'login.sending_number'          => array( 'Automatic' => '' ),
			);
			$changed = false;
			foreach ( $stored as $k => $v ) {
				if ( isset( $renamed[ $k ] ) && is_string( $v ) && array_key_exists( $v, $renamed[ $k ] ) ) {
					$stored[ $k ] = $renamed[ $k ][ $v ];
					$changed      = true;
					continue;
				}
				$f = $this->field( (string) $k );
				if ( ! $f ) {
					continue;
				}
				if ( in_array( $f['type'], array( 'page', 'image', 'qcat' ), true ) && ! is_int( $v ) && ! ( is_string( $v ) && ctype_digit( $v ) ) ) {
					// 1.1.0 stored the page's name ("Dashboard"); 0 means "the page Yalla LMS made".
					$stored[ $k ] = 0;
					$changed      = true;
				} elseif ( 'toggle' === $f['type'] && is_string( $v ) && ! in_array( $v, array( '', '0', '1' ), true ) ) {
					// A page picker became an on/off switch: a chosen page means on.
					$stored[ $k ] = true;
					$changed      = true;
				}
			}
			if ( $changed ) {
				update_option( self::OPTION, $stored );
				$this->values = null;
			}
		}
		update_option( 'yalla_lms_settings_migrated', 3, true );
	}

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
						if ( isset( $f['secret'], $f[ $f['secret'] ] ) ) {
							$keys = array_values( array_diff( $keys, array( $f[ $f['secret'] ]['key'] ) ) );
						}
					} elseif ( 'table' === $f['type'] && ! empty( $f['key'] ) ) {
						$keys = array( $f['key'] );
					} elseif ( 'audio' === $f['type'] ) {
						$keys = wp_list_pluck( $f['items'], 'key' );
					} elseif ( 'order' === $f['type'] && ! empty( $f['key'] ) ) {
						$keys = array_filter( array( $f['key'], isset( $f['shown'] ) ? $f['shown'] : '' ) );
					} elseif ( ! empty( $f['key'] ) && in_array( $f['type'], self::VALUE_TYPES, true ) && ! in_array( $f['type'], array( 'secret', 'json' ), true ) ) {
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
		/**
		 * Settings that "Reset to defaults" leaves as they are, for example values
		 * shared with another plugin (WooCommerce's store currency).
		 *
		 * @param string[] $keep   Setting keys.
		 * @param string   $tab_id Tab being reset.
		 */
		$keep = array();
		foreach ( $this->linked() as $k => $link ) {
			if ( isset( $link['wp_option'] ) ) {
				$keep[] = $k; // A WordPress setting (e.g. the Privacy Policy page): not this plugin's to reset.
			}
		}
		foreach ( (array) apply_filters( 'yalla_lms_settings_reset_keep', $keep, $tab_id ) as $k ) {
			unset( $values[ $k ] );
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
	 * @param array $rows    Posted rows.
	 * @param int   $cols    Number of columns.
	 * @param array $choices Per column: the allowed values (a list), or null for free text.
	 *                       A value outside the list becomes the first allowed value.
	 * @return array
	 */
	public static function clean_rows( array $rows, $cols, array $choices = array() ) {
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
			$free = '';
			foreach ( $cell as $i => $v ) {
				if ( ! empty( $choices[ $i ] ) && is_array( $choices[ $i ] ) ) {
					$cell[ $i ] = in_array( $v, $choices[ $i ], true ) ? $v : (string) reset( $choices[ $i ] );
				} else {
					$free .= $v;
				}
			}
			// A row is kept when any free-text cell has something in it (choices alone are not a row).
			if ( '' !== ( $choices ? $free : implode( '', $cell ) ) ) {
				$out[] = $cell;
			}
		}
		return $out;
	}

	/**
	 * Rows of a fixed table (Settings › Exams › Button texts): one row per row of the
	 * schema, in the schema's order, matched by the first cell. Unknown rows are dropped.
	 *
	 * @param array $rows   Clean rows.
	 * @param array $schema The schema's rows.
	 * @return array
	 */
	public static function fixed_rows( array $rows, array $schema ) {
		$by = array();
		foreach ( $rows as $r ) {
			$by[ (string) $r[0] ] = $r;
		}
		$out = array();
		foreach ( $schema as $r ) {
			$r     = array_values( (array) $r );
			$key   = (string) $r[0];
			$have  = isset( $by[ $key ] ) ? $by[ $key ] : array();
			$row   = array( $key );
			$count = count( $r );
			for ( $i = 1; $i < $count; $i++ ) {
				$row[] = isset( $have[ $i ] ) ? (string) $have[ $i ] : '';
			}
			$out[] = $row;
		}
		return $out;
	}

	/**
	 * A sortable list (type "order"): the posted order of the schema's rows; rows
	 * missing from the post keep their place at the end, unknown ones are dropped.
	 *
	 * @param array $given Posted rows, in order.
	 * @param array $rows  The schema's rows.
	 * @return string[]
	 */
	public static function clean_order( array $given, array $rows ) {
		$out = array();
		foreach ( $given as $g ) {
			if ( is_scalar( $g ) && in_array( (string) $g, $rows, true ) && ! in_array( (string) $g, $out, true ) ) {
				$out[] = (string) $g;
			}
		}
		foreach ( $rows as $r ) {
			if ( ! in_array( $r, $out, true ) ) {
				$out[] = $r;
			}
		}
		return $out;
	}

	/** A secret field left as its masked placeholder keeps the stored value. */
	/**
	 * One field of a connected-service card: a secret (the default), plain text,
	 * a list loaded from the service ("remote"), ticks ("checks") or a JSON key file.
	 *
	 * @param array $gf    Field.
	 * @param array $input Posted values.
	 * @param array $out   Clean values.
	 */
	private function sanitize_gateway_field( array $gf, array $input, array &$out ) {
		$k    = $gf['key'];
		$type = isset( $gf['type'] ) ? $gf['type'] : 'secret';
		if ( 'checks' === $type ) {
			$given     = isset( $input[ $k ] ) ? (array) wp_unslash( $input[ $k ] ) : array();
			$out[ $k ] = array_values( array_intersect( (array) $gf['options'], $given ) );
		} elseif ( 'json' === $type ) {
			$this->keep_or_replace_json( $k, $input, $out );
		} elseif ( in_array( $type, array( 'text', 'remote' ), true ) ) {
			if ( isset( $input[ $k ] ) ) {
				$out[ $k ] = trim( sanitize_text_field( wp_unslash( $input[ $k ] ) ) );
			}
		} else {
			$this->keep_or_replace_secret( $k, $input, $out );
		}
	}

	/**
	 * A secret JSON file (pasted or read from an uploaded file): kept when the box is
	 * left empty, removed when "remove" is posted, replaced only by valid JSON.
	 *
	 * @param string $k     Key.
	 * @param array  $input Posted values.
	 * @param array  $out   Clean values.
	 */
	private function keep_or_replace_json( $k, array $input, array &$out ) {
		if ( ! empty( $input[ $k . '__remove' ] ) ) {
			$out[ $k ] = '';
			return;
		}
		$raw = isset( $input[ $k ] ) && is_string( $input[ $k ] ) ? trim( wp_unslash( $input[ $k ] ) ) : '';
		// A key file is a few KB; the settings load on every page, so larger text is refused (as in the browser).
		if ( '' === $raw || strlen( $raw ) > 65536 ) {
			return;
		}
		$data = json_decode( $raw, true );
		if ( is_array( $data ) ) {
			$out[ $k ] = wp_json_encode( $data );
		}
	}

	/**
	 * A secret field left as its masked placeholder keeps the stored value.
	 *
	 * @param string $k         Key.
	 * @param array  $input     Posted values.
	 * @param array  $out       Clean values.
	 * @param bool   $multiline Keep line breaks (a private key file).
	 */
	private function keep_or_replace_secret( $k, array $input, array &$out, $multiline = false ) {
		if ( ! isset( $input[ $k ] ) ) {
			return;
		}
		$v = trim( $multiline ? sanitize_textarea_field( wp_unslash( $input[ $k ] ) ) : sanitize_text_field( wp_unslash( $input[ $k ] ) ) );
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
