<?php
/**
 * Resolved design options: the Customizer first, then the Yalla LMS settings
 * (design.* and theme.*), then the style's own defaults.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Active style: academy (light editorial), noir (cinematic dark), or a complete
 * look of its own: yalla-academy (in yalla-academy/) and fluent (in yalla-fluent/).
 *
 * @return string
 */
function yalla_theme_style() {
	$style = get_theme_mod( 'yalla_style', 'academy' );
	$style = in_array( $style, array( 'academy', 'noir', 'yalla-academy', 'fluent' ), true ) ? $style : 'academy';
	/**
	 * Active theme style.
	 *
	 * @param string $style academy | noir | yalla-academy | fluent.
	 */
	return (string) apply_filters( 'yalla_theme_style', $style );
}

/**
 * The style whose markup and base styles a screen uses: fluent dresses the
 * noir ones.
 *
 * @return string
 */
function yalla_theme_base_style() {
	$style = yalla_theme_style();
	return 'fluent' === $style ? 'noir' : $style;
}

/**
 * Colour mode: light, dark or auto (follows the device).
 *
 * @return string
 */
function yalla_theme_mode() {
	// Fluent is a light look.
	if ( 'fluent' === yalla_theme_style() ) {
		return 'light';
	}
	$mode = (string) get_theme_mod( 'yalla_mode', '' );
	if ( '' === $mode ) {
		$saved = yalla_theme_lms_saved( 'design.default_theme' );
		if ( $saved ) {
			$mode = strtolower( (string) $saved );
		}
	}
	if ( ! in_array( $mode, array( 'light', 'dark', 'auto' ), true ) ) {
		$mode = 'noir' === yalla_theme_style() ? 'dark' : 'light';
	}
	return $mode;
}

/**
 * May visitors switch between light and dark?
 *
 * @return bool
 */
function yalla_theme_mode_switch() {
	return 'fluent' !== yalla_theme_style() && (bool) get_theme_mod( 'yalla_mode_toggle', true ) && (bool) yalla_theme_lms_setting( 'design.let_learners_switch_theme', true );
}

/**
 * Default brand colour of a style.
 *
 * @param string $style Style.
 * @return string
 */
function yalla_theme_default_brand( $style ) {
	if ( 'fluent' === $style ) {
		return '#2b3de0';
	}
	return 'noir' === $style ? '#3ddc97' : '#c2561c';
}

/**
 * Brand colour (buttons, links, highlights).
 *
 * @return string Hex colour.
 */
function yalla_theme_brand() {
	$c = sanitize_hex_color( (string) get_theme_mod( 'yalla_brand', '' ) );
	if ( ! $c ) {
		$c = sanitize_hex_color( (string) yalla_theme_lms_saved( 'design.brand_color' ) );
	}
	return $c ? $c : yalla_theme_default_brand( yalla_theme_style() );
}

/**
 * Academy panel colour (header panel and footer).
 *
 * @return string
 */
function yalla_theme_panel() {
	$c = sanitize_hex_color( (string) get_theme_mod( 'yalla_panel', '' ) );
	return $c ? $c : '#0f3a32';
}

/**
 * Latin and Arabic font families.
 *
 * @return array{latin:string,arabic:string}
 */
function yalla_theme_fonts() {
	$latin_ok  = array( 'Schibsted Grotesk', 'Alexandria', 'Hanken Grotesk', 'Readex Pro', 'Plus Jakarta Sans' );
	$arabic_ok = array( 'IBM Plex Sans Arabic', 'Alexandria', 'Noto Kufi Arabic', 'Readex Pro' );
	$latin     = (string) get_theme_mod( 'yalla_font_latin', '' );
	$arabic    = (string) get_theme_mod( 'yalla_font_arabic', '' );
	if ( '' === $latin ) {
		$latin = (string) yalla_theme_lms_setting( 'design.latin_font', 'Schibsted Grotesk' );
	}
	if ( '' === $arabic ) {
		$arabic = (string) yalla_theme_lms_setting( 'design.arabic_font', 'IBM Plex Sans Arabic' );
	}
	return array(
		'latin'  => in_array( $latin, $latin_ok, true ) ? $latin : 'Schibsted Grotesk',
		'arabic' => in_array( $arabic, $arabic_ok, true ) ? $arabic : 'IBM Plex Sans Arabic',
	);
}

/**
 * Corner style from Yalla LMS (Sharp, Soft, Round) as a multiplier.
 *
 * @return float
 */
function yalla_theme_corners() {
	$c = (string) get_theme_mod( 'yalla_corners', '' );
	if ( '' === $c ) {
		// "Follow Yalla LMS": Settings › Design › Corner Style (the plugin keeps the two in sync).
		$c = (string) yalla_theme_lms_setting( 'design.corner_style', 'Soft' );
	}
	$map = array(
		'Sharp' => 0.35,
		'Soft'  => 1,
		'Round' => 1.25,
	);
	return isset( $map[ $c ] ) ? $map[ $c ] : 1;
}

/* ------------------------------------------------------------ colour maths */

/**
 * Hex to RGB.
 *
 * @param string $hex Colour.
 * @return int[]
 */
function yalla_theme_rgb( $hex ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( 3 === strlen( $hex ) ) {
		$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
	}
	return array( hexdec( substr( $hex, 0, 2 ) ), hexdec( substr( $hex, 2, 2 ) ), hexdec( substr( $hex, 4, 2 ) ) );
}

/**
 * Relative luminance (WCAG).
 *
 * @param int[] $rgb Colour.
 * @return float
 */
function yalla_theme_luminance( $rgb ) {
	$l = array();
	foreach ( $rgb as $c ) {
		$c   = $c / 255;
		$l[] = $c <= 0.03928 ? $c / 12.92 : pow( ( $c + 0.055 ) / 1.055, 2.4 );
	}
	return 0.2126 * $l[0] + 0.7152 * $l[1] + 0.0722 * $l[2];
}

/**
 * Contrast ratio of two colours.
 *
 * @param int[] $a Colour.
 * @param int[] $b Colour.
 * @return float
 */
function yalla_theme_contrast( $a, $b ) {
	$x = yalla_theme_luminance( $a );
	$y = yalla_theme_luminance( $b );
	return ( max( $x, $y ) + 0.05 ) / ( min( $x, $y ) + 0.05 );
}

/**
 * Mixes a colour toward another until it reaches a contrast ratio against $bg.
 *
 * @param string $hex    Colour.
 * @param string $bg     Background.
 * @param float  $ratio  Target ratio.
 * @param string $toward Colour to mix toward.
 * @return string Hex.
 */
function yalla_theme_legible( $hex, $bg, $ratio, $toward ) {
	$c  = yalla_theme_rgb( $hex );
	$b  = yalla_theme_rgb( $bg );
	$t  = yalla_theme_rgb( $toward );
	$px = $c;
	for ( $i = 0; $i <= 20; $i++ ) {
		$k  = $i / 20;
		$px = array(
			(int) round( $c[0] + ( $t[0] - $c[0] ) * $k ),
			(int) round( $c[1] + ( $t[1] - $c[1] ) * $k ),
			(int) round( $c[2] + ( $t[2] - $c[2] ) * $k ),
		);
		if ( yalla_theme_contrast( $px, $b ) >= $ratio ) {
			break;
		}
	}
	return sprintf( '#%02x%02x%02x', $px[0], $px[1], $px[2] );
}

/**
 * Text colour for a brand-coloured button.
 *
 * @param string $hex Brand.
 * @return string
 */
function yalla_theme_on( $hex ) {
	$rgb = yalla_theme_rgb( $hex );
	return yalla_theme_contrast( $rgb, array( 255, 255, 255 ) ) >= 4.5 ? '#ffffff' : '#0a0f0d';
}

/**
 * The colour tokens printed in <head> (only the values an admin changes;
 * the rest lives in theme.css).
 *
 * @return string CSS.
 */
function yalla_theme_tokens_css() {
	$style  = yalla_theme_style();
	$brand  = yalla_theme_brand();
	$fonts  = yalla_theme_fonts();
	$corner = yalla_theme_corners();
	$light  = 'noir' === $style ? '#f6f6f3' : '#ffffff';
	$dark   = 'noir' === $style ? '#09090b' : '#0b1311';
	$panel  = yalla_theme_panel();

	$vars = array(
		'--yl-brand'        => $brand,
		'--yl-brand-ink'    => yalla_theme_on( $brand ),
		'--yl-brand-text-l' => yalla_theme_legible( $brand, $light, 4.5, '#000000' ),
		'--yl-brand-text-d' => yalla_theme_legible( $brand, $dark, 4.5, '#ffffff' ),
		'--yl-panel'        => $panel,
		'--yl-on-panel-cta' => yalla_theme_legible( $brand, $panel, 3, '#ffffff' ),
		'--yl-font'         => "'" . $fonts['latin'] . "', '" . $fonts['arabic'] . "', system-ui, -apple-system, 'Segoe UI', sans-serif",
		'--yl-font-ar'      => "'" . $fonts['arabic'] . "', '" . $fonts['latin'] . "', Tahoma, sans-serif",
		'--yl-k'            => (string) $corner,
	);
	$css  = ':root{';
	foreach ( $vars as $k => $v ) {
		$css .= $k . ':' . $v . ';';
	}
	return $css . '}';
}
