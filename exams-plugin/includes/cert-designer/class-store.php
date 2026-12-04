<?php
/**
 * Template store: the site's own certificate templates and the ready designs.
 *
 * Own templates live in the option yalla_cert_templates (id => template),
 * the site default in yalla_cert_default (id). Ready designs are read-only
 * JSON files in designs/; "use" makes an editable copy.
 *
 * Template references used by courses and exams:
 * "custom-{id}" (stored) and "design-{slug}" (ready design).
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner;

defined( 'ABSPATH' ) || exit;

final class Store {

	const OPTION  = 'yalla_cert_templates';
	const DEFAULT = 'yalla_cert_default';
	const MAX     = 300;

	/** Largest size of all templates together, as stored (bytes). */
	const MAX_BYTES = 4194304;

	/** @var array Ready designs per language, read once per request. */
	private static $designs = array();

	/* ------------------------------------------------------------- own */

	/**
	 * Every own template (id => template), oldest first. Copies v1 templates in on first use.
	 *
	 * @return array<string,array>
	 */
	public static function all() {
		static $migrated = false;
		if ( ! $migrated ) {
			$migrated = true;
			Migrate::maybe_run();
		}
		$all = get_option( self::OPTION, array() );
		$out = array();
		foreach ( is_array( $all ) ? $all : array() as $id => $t ) {
			$id = Schema::id( (string) $id );
			if ( '' !== $id && is_array( $t ) ) {
				$t['id']    = $id;
				$out[ $id ] = $t;
			}
		}
		return $out;
	}

	/**
	 * One own template, or null.
	 *
	 * @param string $id Template id.
	 * @return array|null
	 */
	public static function get( $id ) {
		$id  = Schema::id( $id );
		$all = '' !== $id ? self::all() : array();
		return isset( $all[ $id ] ) ? $all[ $id ] : null;
	}

	/** A new template id. */
	public static function new_id() {
		$all = get_option( self::OPTION, array() );
		$all = is_array( $all ) ? $all : array();
		do {
			$raw = function_exists( 'wp_generate_password' ) ? wp_generate_password( 12, false ) : bin2hex( random_bytes( 6 ) );
			$id  = 't_' . substr( strtolower( (string) preg_replace( '/[^A-Za-z0-9]/', '', $raw ) ) . '00000000', 0, 8 );
		} while ( isset( $all[ $id ] ) );
		return $id;
	}

	/**
	 * Saves a template (a new one when $id is empty or unknown).
	 *
	 * @param string $id Template id or ''.
	 * @param mixed  $in Template.
	 * @return array|\WP_Error The saved template.
	 */
	public static function save( $id, $in ) {
		$all = self::all();
		$id  = Schema::id( $id );
		if ( '' === $id || ! isset( $all[ $id ] ) ) {
			if ( count( $all ) >= self::MAX ) {
				return new \WP_Error( 'too_many', __( 'You have reached the most templates a site can keep. Delete one first.', 'yalla-cert' ), array( 'status' => 400 ) );
			}
			$id = self::new_id();
		}
		$t = Schema::clean( $in );
		if ( '' === $t['name'] ) {
			$t['name'] = __( 'Untitled certificate', 'yalla-cert' );
		}
		$t['id']      = $id;
		$t['updated'] = gmdate( 'c' );
		$all[ $id ]   = $t;
		if ( strlen( maybe_serialize( $all ) ) > self::MAX_BYTES ) {
			return new \WP_Error( 'too_big', __( 'Your templates have reached the most space a site can keep. Delete one you don’t use first.', 'yalla-cert' ), array( 'status' => 413 ) );
		}
		update_option( self::OPTION, $all, false );
		if ( ! self::get_default_raw() ) {
			update_option( self::DEFAULT, $id, false );
		}
		/**
		 * Fires after a certificate template is saved.
		 *
		 * @param array $t The template.
		 */
		do_action( 'yalla_cert_template_saved', $t );
		return $t;
	}

	/**
	 * Removes a template.
	 *
	 * @param string $id Template id.
	 * @return bool Whether it existed.
	 */
	public static function delete( $id ) {
		$all = self::all();
		$id  = Schema::id( $id );
		if ( '' === $id || ! isset( $all[ $id ] ) ) {
			return false;
		}
		unset( $all[ $id ] );
		update_option( self::OPTION, $all, false );
		if ( self::get_default_raw() === $id ) {
			update_option( self::DEFAULT, $all ? (string) array_key_first( $all ) : '', false );
		}
		do_action( 'yalla_cert_template_deleted', $id );
		return true;
	}

	/**
	 * A copy of a template, saved.
	 *
	 * @param string $id Template id.
	 * @return array|\WP_Error|null The copy, or null when not found.
	 */
	public static function duplicate( $id ) {
		$t = self::get( $id );
		if ( ! $t ) {
			return null;
		}
		/* translators: %s: template name */
		$t['name'] = sprintf( __( '%s (copy)', 'yalla-cert' ), $t['name'] );
		return self::save( '', $t );
	}

	/** The stored default id, unchecked. */
	private static function get_default_raw() {
		return Schema::id( get_option( self::DEFAULT, '' ) );
	}

	/**
	 * The site's default own template id ('' when there is none).
	 *
	 * @return string
	 */
	public static function default_id() {
		$all = self::all();
		$id  = self::get_default_raw();
		if ( '' !== $id && isset( $all[ $id ] ) ) {
			return $id;
		}
		return $all ? (string) array_key_first( $all ) : '';
	}

	/**
	 * Makes a template the default.
	 *
	 * @param string $id Template id.
	 * @return bool
	 */
	public static function set_default( $id ) {
		if ( ! self::get( $id ) ) {
			return false;
		}
		update_option( self::DEFAULT, Schema::id( $id ), false );
		return true;
	}

	/* ----------------------------------------------------------- designs */

	/**
	 * The language ready designs are shown in: "ar" for Arabic users or sites, else "en".
	 *
	 * @param string|null $lang Wanted language, or null for the current user's.
	 * @return string
	 */
	public static function lang( $lang = null ) {
		if ( is_string( $lang ) && in_array( $lang, array( 'ar', 'en' ), true ) ) {
			return $lang;
		}
		$loc = function_exists( 'determine_locale' ) ? determine_locale() : ( function_exists( 'get_locale' ) ? get_locale() : 'en_US' );
		return 0 === strpos( (string) $loc, 'ar' ) ? 'ar' : 'en';
	}

	/**
	 * A design file's template in one language: its i18n[lang] overrides (element id => props)
	 * replace the elements' own values, then "_mirror" mirrors the layout (x → 100 − x − w,
	 * rot → −rot, left ↔ right alignment). Runs before Schema::clean(), which drops i18n.
	 *
	 * @param array  $raw  Design as read from its file.
	 * @param string $lang "ar" or "en".
	 * @return array
	 */
	public static function localize( array $raw, $lang ) {
		$all = isset( $raw['i18n'] ) && is_array( $raw['i18n'] ) ? $raw['i18n'] : array();
		unset( $raw['i18n'] );
		$tr = isset( $all[ $lang ] ) && is_array( $all[ $lang ] ) ? $all[ $lang ] : array();
		if ( ! $tr || ! isset( $raw['elements'] ) || ! is_array( $raw['elements'] ) ) {
			return $raw;
		}
		$mirror = ! empty( $tr['_mirror'] );
		foreach ( $raw['elements'] as &$e ) {
			if ( ! is_array( $e ) ) {
				continue;
			}
			$id = isset( $e['id'] ) && is_scalar( $e['id'] ) ? (string) $e['id'] : '';
			if ( '' !== $id && '_' !== $id[0] && isset( $tr[ $id ] ) && is_array( $tr[ $id ] ) ) {
				foreach ( $tr[ $id ] as $k => $v ) {
					if ( is_string( $k ) && ! in_array( $k, array( 'id', 'type' ), true ) ) {
						$e[ $k ] = $v;
					}
				}
			}
			if ( $mirror ) {
				$x        = is_numeric( $e['x'] ?? null ) ? (float) $e['x'] : 0.0;
				$w        = is_numeric( $e['w'] ?? null ) ? (float) $e['w'] : 20.0;
				$e['x']   = round( 100 - $x - $w, 2 );
				$e['rot'] = is_numeric( $e['rot'] ?? null ) ? - (float) $e['rot'] : 0;
				$align    = $e['align'] ?? '';
				if ( 'left' === $align || 'right' === $align ) {
					$e['align'] = 'left' === $align ? 'right' : 'left';
				}
			}
		}
		unset( $e );
		$raw['lang'] = $lang;
		return $raw;
	}

	/**
	 * Ready designs (slug => template with name, description, tags), read-only, in one language.
	 *
	 * @param string|null $lang "ar", "en", or null for the current user's language.
	 * @return array<string,array>
	 */
	public static function designs( $lang = null ) {
		$lang = self::lang( $lang );
		if ( isset( self::$designs[ $lang ] ) ) {
			return self::$designs[ $lang ];
		}
		$out   = array();
		$files = glob( __DIR__ . '/designs/*.json' );
		$files = is_array( $files ) ? $files : array();
		sort( $files );
		foreach ( $files as $file ) {
			$slug = Schema::slug( basename( $file, '.json' ) );
			$raw  = '' !== $slug ? json_decode( (string) file_get_contents( $file ), true ) : null; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
			if ( ! is_array( $raw ) ) {
				continue;
			}
			$langs            = array_values( array_intersect( array( 'en', 'ar' ), array_keys( isset( $raw['i18n'] ) && is_array( $raw['i18n'] ) ? $raw['i18n'] : array() ) ) );
			$t                = Schema::clean( self::localize( $raw, $lang ) );
			$t['id']          = 'design-' . $slug;
			$t['design']      = $slug;
			$t['lang']        = $lang;
			$t['langs']       = $langs;
			$t['description'] = Schema::text( $raw['description'] ?? '', 300 );
			$t['tags']        = array_values( array_filter( array_map( 'sanitize_key', array_slice( (array) ( $raw['tags'] ?? array() ), 0, 12 ) ) ) );
			$t['order']       = (int) ( $raw['order'] ?? 100 );
			if ( '' === $t['name'] ) {
				$t['name'] = ucwords( str_replace( '-', ' ', $slug ) );
			}
			$out[ $slug ] = $t;
		}
		uasort(
			$out,
			function ( $a, $b ) {
				return $a['order'] <=> $b['order'];
			}
		);
		self::$designs[ $lang ] = $out;
		return $out;
	}

	/**
	 * One ready design, or null.
	 *
	 * @param string      $slug Design slug.
	 * @param string|null $lang "ar", "en", or null for the current user's language.
	 * @return array|null
	 */
	public static function design( $slug, $lang = null ) {
		$all = self::designs( $lang );
		$s   = Schema::slug( $slug );
		return '' !== $s && isset( $all[ $s ] ) ? $all[ $s ] : null;
	}

	/**
	 * An editable copy of a ready design, in one language.
	 *
	 * @param string      $slug Design slug.
	 * @param string|null $lang "ar", "en", or null for the current user's language.
	 * @return array|\WP_Error|null The new template, or null when not found.
	 */
	public static function use_design( $slug, $lang = null ) {
		$d = self::design( $slug, $lang );
		if ( ! $d ) {
			return null;
		}
		return self::save( '', $d );
	}

	/* ------------------------------------------------------- references */

	/**
	 * The template a reference names: "custom-{id}" or "design-{slug}".
	 *
	 * @param string      $ref  Reference.
	 * @param string|null $lang Language of a ready design ("ar"/"en"; null: the current user's).
	 * @return array|null
	 */
	public static function resolve( $ref, $lang = null ) {
		$ref = (string) $ref;
		if ( 0 === strpos( $ref, 'custom-' ) ) {
			return self::get( substr( $ref, 7 ) );
		}
		if ( 0 === strpos( $ref, 'design-' ) ) {
			return self::design( substr( $ref, 7 ), $lang );
		}
		return null;
	}

	/**
	 * Every template for pickers: reference => name (own templates, then ready designs).
	 *
	 * @return array<string,string>
	 */
	public static function choices() {
		$out = array();
		foreach ( self::all() as $id => $t ) {
			$out[ 'custom-' . $id ] = (string) $t['name'];
		}
		foreach ( self::designs() as $slug => $t ) {
			$out[ 'design-' . $slug ] = (string) $t['name'];
		}
		return $out;
	}

	/**
	 * Page size in mm: [ width, height ].
	 *
	 * @param array $t Template.
	 * @return float[]
	 */
	public static function size( array $t ) {
		$wh = 'letter' === ( $t['size'] ?? '' ) ? array( 215.9, 279.4 ) : array( 210, 297 );
		return 'portrait' === ( $t['orient'] ?? '' ) ? $wh : array( $wh[1], $wh[0] );
	}

	/* ------------------------------------------------------------ editor */

	/**
	 * A template with the picture addresses the editor shows: bg.image_url, element url.
	 *
	 * @param array $t Template.
	 * @return array
	 */
	public static function for_editor( array $t ) {
		$img                  = function ( $id, $asset ) {
			if ( $id ) {
				return (string) wp_get_attachment_image_url( (int) $id, 'large' );
			}
			return '' !== (string) $asset ? self::asset_url( (string) $asset ) : '';
		};
		$t['bg']['image_url'] = $img( $t['bg']['image'] ?? 0, $t['bg']['asset'] ?? '' );
		foreach ( $t['elements'] as &$e ) {
			if ( in_array( $e['type'], array( 'image', 'signature' ), true ) ) {
				$e['url'] = $img( $e['attachment'] ?? 0, $e['asset'] ?? '' );
			}
		}
		unset( $e );
		return $t;
	}

	/**
	 * The address of a ready design's picture.
	 *
	 * @param string $file File name in designs/assets/.
	 * @return string
	 */
	public static function asset_url( $file ) {
		return preg_match( '/^[a-z0-9][a-z0-9_-]{0,60}\.(svg|png|jpe?g|webp)$/', $file ) ? plugins_url( 'designs/assets/' . $file, __FILE__ ) : '';
	}
}
