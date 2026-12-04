<?php
/**
 * The look of the student-facing pages: brand colour, fonts, light or dark.
 *
 * With Yalla LMS: its Settings › Design (brand colour, fonts, theme). On its
 * own: this plugin's general settings › Styles (brand_color, secondary_color,
 * default_theme). Fonts are the system stacks: no font is loaded from
 * another site.
 *
 * CSS custom properties printed by head(): --yl-brand, --yl-brand-ink,
 * --yl-accent, --yl-font, --yl-font-ar, --yl-k (corner multiplier).
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

defined( 'ABSPATH' ) || exit;

final class Design {

	const STACK    = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
	const STACK_AR = "'Segoe UI', Tahoma, 'Noto Sans Arabic', sans-serif";

	private static function lms() {
		return Lms::active() && class_exists( '\\YallaLMS\\Core\\Design' );
	}

	/** @return string Hex brand colour. */
	public static function brand() {
		if ( self::lms() ) {
			return \YallaLMS\Core\Design::brand();
		}
		$c = sanitize_hex_color( (string) Settings::get( 'brand_color', '#3DDC97' ) );
		return $c ? $c : '#3DDC97';
	}

	/** @return string Hex secondary colour. */
	public static function accent() {
		if ( self::lms() ) {
			return \YallaLMS\Core\Design::accent();
		}
		$c = sanitize_hex_color( (string) Settings::get( 'secondary_color', '#FACC15' ) );
		return $c ? $c : '#FACC15';
	}

	/** light | dark | auto. */
	public static function mode() {
		if ( self::lms() ) {
			return \YallaLMS\Core\Design::mode();
		}
		$t = strtolower( (string) Settings::get( 'default_theme', 'auto' ) );
		return in_array( $t, array( 'light', 'dark', 'auto' ), true ) ? $t : 'auto';
	}

	/** Text colour that reads on a background colour. */
	public static function ink( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		if ( 6 !== strlen( $hex ) || ! ctype_xdigit( $hex ) ) {
			return '#0a0a0a';
		}
		$l = array();
		foreach ( array( 0, 2, 4 ) as $i ) {
			$c   = hexdec( substr( $hex, $i, 2 ) ) / 255;
			$l[] = $c <= 0.03928 ? $c / 12.92 : pow( ( $c + 0.055 ) / 1.055, 2.4 );
		}
		$lum = 0.2126 * $l[0] + 0.7152 * $l[1] + 0.0722 * $l[2];
		return ( 1.05 / ( $lum + 0.05 ) ) >= ( ( $lum + 0.05 ) / 0.0532 ) ? '#ffffff' : '#0a0a0a';
	}

	/** The custom properties. */
	public static function css() {
		return ':root{--yl-brand:' . self::brand() . ';--yl-brand-ink:' . self::ink( self::brand() ) . ';--yl-accent:' . self::accent() . ';--yl-font:' . self::STACK . ';--yl-font-ar:' . self::STACK_AR . ';--yl-k:1}';
	}

	/** Yalla LMS's fonts when it runs (its own choice); nothing otherwise. */
	public static function enqueue_fonts() {
		if ( self::lms() ) {
			\YallaLMS\Core\Design::enqueue_fonts();
		}
	}

	/** Printed in <head>: the colours, and the visitor's light/dark choice before the page paints. */
	public static function head() {
		if ( self::lms() ) {
			\YallaLMS\Core\Design::head();
			return;
		}
		echo '<style id="yalla-exams-design">' . wp_strip_all_tags( self::css() ) . '</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- sanitised hex colours and fixed font stacks.
		echo '<script>(function(d){try{var m=localStorage.getItem("yl-mode");if(m==="light"||m==="dark")d.setAttribute("data-yl-theme",m);}catch(e){}})(document.documentElement);</script>' . "\n";
	}
}
