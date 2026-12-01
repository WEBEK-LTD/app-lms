<?php
/**
 * WPML, Polylang and Weglot.
 *
 * - Courses, lessons, assignments, exams, live classes, announcements and their
 *   categories and tags are translatable post types (wpml-config.xml at the
 *   plugin's root for WPML; pll_get_post_types / pll_get_taxonomies for Polylang).
 * - The settings people read (email sender name and footer, the WhatsApp code
 *   message, the custom payment method…) are registered as strings, and shown
 *   in the visitor's language.
 * - Weglot translates the pages as they are sent, so it needs nothing more.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class Translation {

	const CONTEXT = 'Yalla LMS';

	public static function post_types() {
		return array( Post_Types::COURSE, Post_Types::LESSON, Post_Types::ASSIGNMENT, 'yl_exam', 'yl_live', 'yl_announcement' );
	}

	public static function taxonomies() {
		return array( Post_Types::CATEGORY, Post_Types::TAG );
	}

	/** Settings that hold words people read: text fields that aren't addresses, numbers or slugs. */
	public static function text_keys() {
		$keys = array();
		foreach ( yalla_lms()->settings()->schema() as $tab ) {
			foreach ( $tab['sections'] as $sec ) {
				foreach ( $sec['fields'] as $f ) {
					if ( in_array( $f['type'], array( 'text', 'textarea' ), true ) && empty( $f['slug'] ) && empty( $f['mono'] ) && ! preg_match( '/address|number|url|_id$/', $f['key'] ) ) {
						$keys[] = $f['key'];
					}
				}
			}
		}
		/**
		 * Filters the settings registered as translatable strings.
		 *
		 * @param string[] $keys Setting keys.
		 */
		return (array) apply_filters( 'yalla_lms_translatable_settings', $keys );
	}

	public static function wpml() {
		return defined( 'ICL_SITEPRESS_VERSION' ) || has_action( 'wpml_register_single_string' );
	}

	public static function polylang() {
		return function_exists( 'pll_register_string' ) && function_exists( 'pll__' );
	}

	public function register() {
		add_filter( 'pll_get_post_types', array( $this, 'pll_types' ), 10, 2 );
		add_filter( 'pll_get_taxonomies', array( $this, 'pll_taxonomies' ), 10, 2 );
		add_action( 'admin_init', array( $this, 'register_strings' ) );
		add_action( 'yalla_lms_settings_saved', array( $this, 'register_strings' ) );
		if ( ! is_admin() ) {
			add_filter( 'option_' . \YallaLMS\Core\Settings::OPTION, array( $this, 'translate' ) );
			// Settings may be read before the language is known: read them again after it.
			add_action( 'wp', array( $this, 'reload' ), 1 );
		}
	}

	public function pll_types( $types, $is_settings = false ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the filter's arguments.
		foreach ( self::post_types() as $t ) {
			$types[ $t ] = $t;
		}
		return $types;
	}

	public function pll_taxonomies( $taxes, $is_settings = false ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the filter's arguments.
		foreach ( self::taxonomies() as $t ) {
			$taxes[ $t ] = $t;
		}
		return $taxes;
	}

	/** Registers each text setting as a string to translate. */
	public function register_strings() {
		$s = yalla_lms()->settings();
		foreach ( self::text_keys() as $key ) {
			$v = (string) $s->get( $key, '' );
			if ( '' === trim( $v ) ) {
				continue;
			}
			if ( self::polylang() ) {
				pll_register_string( $key, $v, self::CONTEXT, false !== strpos( $v, "\n" ) ); // phpcs:ignore WordPress.PHP.YodaConditions -- a function argument.
			}
			if ( self::wpml() ) {
				do_action( 'wpml_register_single_string', self::CONTEXT, $key, $v ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- WPML's hook.
			}
		}
	}

	/**
	 * The stored settings with their words in the visitor's language.
	 *
	 * @param mixed $values Stored settings.
	 * @return mixed
	 */
	public function translate( $values ) {
		if ( ! is_array( $values ) || ( ! self::polylang() && ! self::wpml() ) ) {
			return $values;
		}
		foreach ( self::text_keys() as $key ) {
			if ( empty( $values[ $key ] ) || ! is_string( $values[ $key ] ) ) {
				continue;
			}
			if ( self::wpml() ) {
				$values[ $key ] = apply_filters( 'wpml_translate_single_string', $values[ $key ], self::CONTEXT, $key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- WPML's hook.
			} elseif ( self::polylang() ) {
				$values[ $key ] = pll__( $values[ $key ] );
			}
		}
		return $values;
	}

	public function reload() {
		if ( self::polylang() || self::wpml() ) {
			yalla_lms()->settings()->flush();
		}
	}
}
