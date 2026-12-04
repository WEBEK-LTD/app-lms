<?php
/**
 * View helpers: icons, asset addresses, templates (with theme overrides).
 *
 * Icons: Material Symbols Rounded paths in includes/core/icons.php, by name
 * (filter yalla_exams_icons adds more). Templates: a theme may copy
 * templates/{name}.php to {theme}/yalla-exams/{name}.php to change it.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

defined( 'ABSPATH' ) || exit;

final class UI {

	/** @var array<string,string>|null */
	private static $icons = null;

	/** Every icon: name => SVG paths (viewBox 0 -960 960 960). */
	public static function icons() {
		if ( null === self::$icons ) {
			$base = require YALLA_EXAMS_DIR . 'includes/core/icons.php';
			/**
			 * Adds icons: name => SVG inner markup for viewBox 0 -960 960 960.
			 *
			 * @param array $icons Icons.
			 */
			self::$icons = (array) apply_filters( 'yalla_exams_icons', is_array( $base ) ? $base : array() );
		}
		return self::$icons;
	}

	/**
	 * An icon as inline SVG.
	 *
	 * @param string $name      Icon name.
	 * @param int    $size      Pixels.
	 * @param string $css_class Extra classes.
	 * @return string
	 */
	public static function icon( $name, $size = 18, $css_class = '' ) {
		$all   = self::icons();
		$inner = isset( $all[ $name ] ) ? $all[ $name ] : '';
		return '<svg class="yl-ic ' . esc_attr( $css_class ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">' . $inner . '</svg>';
	}

	public static function e_icon( $name, $size = 18, $css_class = '' ) {
		echo self::icon( $name, $size, $css_class ); // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG paths.
	}

	/** Address of a file in assets/. */
	public static function asset( $path ) {
		return YALLA_EXAMS_URL . 'assets/' . ltrim( $path, '/' );
	}

	/**
	 * The file for a template: the theme's (child first) yalla-exams/{name}.php, else this plugin's.
	 *
	 * @param string $name Template name without .php, e.g. exam/page.
	 * @return string Path ('' when none).
	 */
	public static function locate( $name ) {
		$name  = trim( str_replace( '..', '', (string) $name ), '/' );
		$theme = locate_template( array( 'yalla-exams/' . $name . '.php' ) );
		$file  = $theme ? $theme : YALLA_EXAMS_DIR . 'templates/' . $name . '.php';
		/**
		 * The file used for a template.
		 *
		 * @param string $file Path.
		 * @param string $name Template name.
		 */
		$file = (string) apply_filters( 'yalla_exams_template', $file, $name );
		return is_readable( $file ) ? $file : '';
	}

	/**
	 * Prints a template with variables.
	 *
	 * @param string $name Template name without .php.
	 * @param array  $vars Variables.
	 */
	public static function template( $name, array $vars = array() ) {
		$file = self::locate( $name );
		if ( '' === $file ) {
			return;
		}
		extract( $vars, EXTR_SKIP ); // phpcs:ignore WordPress.PHP.DontExtract
		include $file;
	}

	/** A template's output as a string. */
	public static function render( $name, array $vars = array() ) {
		ob_start();
		self::template( $name, $vars );
		return (string) ob_get_clean();
	}

	/** ' lang="ar"' for Arabic text shown on a page in another language; '' otherwise. */
	public static function lang_attr( $text ) {
		if ( ! preg_match( '/\p{Arabic}/u', (string) $text ) || 'ar' === substr( (string) determine_locale(), 0, 2 ) ) {
			return '';
		}
		return ' lang="ar"';
	}

	/** A person's full name, else their display name. */
	public static function user_name( \WP_User $u ) {
		$n = trim( $u->first_name . ' ' . $u->last_name );
		return '' !== $n ? $n : $u->display_name;
	}

	/** Up to two initials of a name. */
	public static function initials( $name ) {
		$w = preg_split( '/\s+/u', trim( (string) $name ) );
		return mb_strtoupper( mb_substr( (string) ( $w[0] ?? '' ), 0, 1 ) . ( isset( $w[1] ) ? mb_substr( $w[1], 0, 1 ) : '' ) );
	}

	/**
	 * Keeps a number and its unit on one line: the space after a digit or a
	 * %d / %s placeholder becomes a no-break space.
	 *
	 * @param string $text Translated text.
	 * @return string
	 */
	public static function keep_units( $text ) {
		if ( ! is_string( $text ) || false === strpos( $text, ' ' ) ) {
			return $text;
		}
		$out = preg_replace( '/(?<=\d|%d|\$d|%s|\$s) (?=\p{L})/u', "\xC2\xA0", $text );
		return is_string( $out ) ? $out : $text;
	}

	/** Registers keep_units() on this plugin's translations. */
	public static function keep_units_for( $domain ) {
		$cb = array( __CLASS__, 'keep_units' );
		add_filter( 'gettext_' . $domain, $cb, 20 );
		add_filter( 'ngettext_' . $domain, $cb, 20 );
		add_filter( 'gettext_with_context_' . $domain, $cb, 20 );
		add_filter( 'ngettext_with_context_' . $domain, $cb, 20 );
	}

	/**
	 * Hidden fields for the query string of a GET form's action.
	 *
	 * @param string   $url  The form's action.
	 * @param string[] $skip Fields the form sets itself.
	 * @return string Escaped HTML.
	 */
	public static function query_fields( $url, array $skip = array() ) {
		$query = (string) wp_parse_url( (string) $url, PHP_URL_QUERY );
		if ( '' === $query ) {
			return '';
		}
		wp_parse_str( $query, $vars );
		$out = '';
		foreach ( $vars as $k => $v ) {
			if ( is_scalar( $v ) && ! in_array( (string) $k, $skip, true ) ) {
				$out .= '<input type="hidden" name="' . esc_attr( (string) $k ) . '" value="' . esc_attr( (string) $v ) . '">';
			}
		}
		return $out;
	}
}
