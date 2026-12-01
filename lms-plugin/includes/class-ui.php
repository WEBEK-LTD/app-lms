<?php
/**
 * Small view helpers shared by admin and front-end templates.
 *
 * @package YallaLMS
 */

namespace YallaLMS;

defined( 'ABSPATH' ) || exit;

final class UI {

	/** @var array<string,string>|null */
	private static $icons = null;

	public static function icon( $name, $size = 18, $css_class = '' ) {
		if ( null === self::$icons ) {
			self::$icons = require YALLA_LMS_DIR . 'includes/icons.php';
		}
		$inner = isset( self::$icons[ $name ] ) ? self::$icons[ $name ] : '';
		return '<svg class="yl-ic ' . esc_attr( $css_class ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">' . $inner . '</svg>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG paths.
	}

	/**
	 * Keeps a number and its unit on one line ("24 h", "%d min", "30 days"): the space after a digit
	 * or a %d or %s placeholder becomes a no-break space. Hooked to this plugin's translated strings, so it
	 * also covers every translation.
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

	/**
	 * ' lang="ar"' for Arabic text shown on a page in another language, so it gets Arabic
	 * line height (the stylesheets give :lang(ar) headings taller lines); '' otherwise.
	 *
	 * @param string $text Text shown.
	 * @return string
	 */
	public static function lang_attr( $text ) {
		if ( ! preg_match( '/\p{Arabic}/u', (string) $text ) || 'ar' === substr( (string) determine_locale(), 0, 2 ) ) {
			return '';
		}
		return ' lang="ar"';
	}

	/** Registers keep_units() on a text domain's gettext filters. */
	public static function keep_units_for( $domain ) {
		$cb = array( __CLASS__, 'keep_units' );
		add_filter( 'gettext_' . $domain, $cb, 20 );
		add_filter( 'ngettext_' . $domain, $cb, 20 );
		add_filter( 'gettext_with_context_' . $domain, $cb, 20 );
		add_filter( 'ngettext_with_context_' . $domain, $cb, 20 );
	}

	public static function e_icon( $name, $size = 18, $css_class = '' ) {
		echo self::icon( $name, $size, $css_class ); // phpcs:ignore WordPress.Security.EscapeOutput
	}

	public static function asset( $path ) {
		return YALLA_LMS_URL . 'assets/' . ltrim( $path, '/' );
	}

	public static function template( $name, array $vars = array() ) {
		$file = YALLA_LMS_DIR . 'templates/' . $name . '.php';
		if ( ! is_readable( $file ) ) {
			return;
		}
		extract( $vars, EXTR_SKIP ); // phpcs:ignore WordPress.PHP.DontExtract
		include $file;
	}

	/**
	 * Hidden fields for the query string of a GET form's action, so the form
	 * keeps working with plain links (?page_id=12, ?post_type=yl_course),
	 * where the browser drops the action's own query on submit.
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

	/** Masks a phone like +20 10•••5678 or an email like ah•••@example.com. */
	public static function mask_target( $target ) {
		$target = (string) $target;
		if ( false !== strpos( $target, '@' ) ) {
			list( $u, $d ) = explode( '@', $target, 2 );
			return substr( $u, 0, 2 ) . '•••@' . $d;
		}
		$digits = preg_replace( '/\D/', '', $target );
		return strlen( $digits ) > 6 ? '+' . substr( $digits, 0, 4 ) . '•••' . substr( $digits, -4 ) : '•••';
	}
}
