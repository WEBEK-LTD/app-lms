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
		return '<svg class="yl-ic ' . esc_attr( $css_class ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $inner . '</svg>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG paths.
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
