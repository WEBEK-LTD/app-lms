<?php
/**
 * Multilingual front end: language switcher data, current language, per-language fonts.
 *
 * The languages come from the Yalla theme (its built-in languages, Polylang or WPML),
 * through yalla_ac_lang_current() and yalla_ac_lang_switcher_items() in bridge.php. With one
 * language the switcher is not shown, and the language follows the site locale.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Built-in language table (used for fonts/labels when the plugin is not active).
 *
 * @return array<string, array{native:string,english:string,dir:string,hreflang:string}>
 */
function yalla_ac_lang_table() {
	return array(
		'en'  => array(
			'native'   => 'English',
			'english'  => 'English',
			'dir'      => 'ltr',
			'hreflang' => 'en',
		),
		'ar'  => array(
			'native'   => 'العربية',
			'english'  => 'Arabic',
			'dir'      => 'rtl',
			'hreflang' => 'ar',
		),
		'hi'  => array(
			'native'   => 'हिन्दी',
			'english'  => 'Hindi',
			'dir'      => 'ltr',
			'hreflang' => 'hi',
		),
		'ur'  => array(
			'native'   => 'اردو',
			'english'  => 'Urdu',
			'dir'      => 'rtl',
			'hreflang' => 'ur',
		),
		'fr'  => array(
			'native'   => 'Français',
			'english'  => 'French',
			'dir'      => 'ltr',
			'hreflang' => 'fr',
		),
		'tr'  => array(
			'native'   => 'Türkçe',
			'english'  => 'Turkish',
			'dir'      => 'ltr',
			'hreflang' => 'tr',
		),
		'fil' => array(
			'native'   => 'Filipino',
			'english'  => 'Filipino',
			'dir'      => 'ltr',
			'hreflang' => 'fil',
		),
		'ru'  => array(
			'native'   => 'Русский',
			'english'  => 'Russian',
			'dir'      => 'ltr',
			'hreflang' => 'ru',
		),
	);
}

/**
 * Language code for a WordPress locale (ar, hi_IN → hi, tl → fil, en_AU → en).
 *
 * @param string $locale Locale.
 * @return string
 */
function yalla_ac_lang_from_locale( $locale ) {
	$base = strtolower( strtok( (string) $locale, '_-' ) );
	if ( 'tl' === $base ) {
		$base = 'fil';
	}
	return array_key_exists( $base, yalla_ac_lang_table() ) ? $base : 'en';
}

/**
 * Current front-end language code.
 *
 * @return string
 */
function yalla_ac_lang() {
	if ( function_exists( 'yalla_ac_lang_current' ) ) {
		$code = (string) yalla_ac_lang_current();
		if ( '' !== $code ) {
			return sanitize_key( $code );
		}
	}
	return yalla_ac_lang_from_locale( determine_locale() );
}

/**
 * Short code shown on the switcher button: EN, AR, FIL…
 *
 * @param string $code Language code.
 * @return string
 */
function yalla_ac_lang_badge( $code ) {
	return strtoupper( (string) $code );
}

/**
 * Switcher items for the current request, normalised. Empty unless the plugin API
 * exists and returns at least two languages.
 *
 * @return array<int, array{code:string,native:string,english:string,dir:string,url:string,current:bool,hreflang:string}>
 */
function yalla_ac_switcher_items() {
	static $items = null;
	if ( null !== $items ) {
		return $items;
	}
	$items = array();
	if ( ! function_exists( 'yalla_ac_lang_switcher_items' ) ) {
		return $items;
	}
	$raw = yalla_ac_lang_switcher_items();
	if ( ! is_array( $raw ) || count( $raw ) < 2 ) {
		return $items;
	}
	$list  = function_exists( 'yac_lang_list' ) ? (array) yac_lang_list() : array();
	$table = yalla_ac_lang_table();
	foreach ( $raw as $it ) {
		if ( ! is_array( $it ) ) {
			continue;
		}
		if ( ! isset( $it['code'] ) ) {
			$v  = array_values( $it );
			$it = array(
				'code'    => isset( $v[0] ) ? $v[0] : '',
				'native'  => isset( $v[1] ) ? $v[1] : '',
				'english' => isset( $v[2] ) ? $v[2] : '',
				'dir'     => isset( $v[3] ) ? $v[3] : 'ltr',
				'url'     => isset( $v[4] ) ? $v[4] : '',
				'current' => ! empty( $v[5] ),
			);
		}
		$code = sanitize_key( (string) $it['code'] );
		if ( '' === $code || empty( $it['url'] ) ) {
			continue;
		}
		$known    = isset( $table[ $code ] ) ? $table[ $code ] : array(
			'native'   => $code,
			'english'  => $code,
			'dir'      => 'ltr',
			'hreflang' => $code,
		);
		$hreflang = $code;
		if ( ! empty( $it['hreflang'] ) ) {
			$hreflang = sanitize_text_field( (string) $it['hreflang'] );
		} elseif ( isset( $list[ $code ] ) && is_array( $list[ $code ] ) ) {
			$hreflang = isset( $list[ $code ]['hreflang'] ) ? $list[ $code ]['hreflang'] : ( isset( $list[ $code ][4] ) ? $list[ $code ][4] : $code );
		} elseif ( isset( $known['hreflang'] ) ) {
			$hreflang = $known['hreflang'];
		}
		$items[] = array(
			'code'     => $code,
			'native'   => ! empty( $it['native'] ) ? (string) $it['native'] : $known['native'],
			'english'  => ! empty( $it['english'] ) ? (string) $it['english'] : $known['english'],
			'dir'      => ( isset( $it['dir'] ) && 'rtl' === $it['dir'] ) ? 'rtl' : 'ltr',
			'url'      => (string) $it['url'],
			'current'  => ! empty( $it['current'] ),
			'hreflang' => (string) $hreflang,
		);
	}
	if ( count( $items ) < 2 ) {
		$items = array();
	}
	return $items;
}

/**
 * The current item of the switcher (or a synthetic one for the current language).
 *
 * @return array
 */
function yalla_ac_switcher_current() {
	foreach ( yalla_ac_switcher_items() as $it ) {
		if ( $it['current'] ) {
			return $it;
		}
	}
	$code  = yalla_ac_lang();
	$table = yalla_ac_lang_table();
	$known = isset( $table[ $code ] ) ? $table[ $code ] : $table['en'];
	return array_merge(
		$known,
		array(
			'code'    => $code,
			'url'     => '',
			'current' => true,
		)
	);
}

/**
 * Whether the switcher shows in a place (header|footer).
 *
 * @param string $where header|footer.
 * @return bool
 */
function yalla_ac_switcher_enabled( $where ) {
	if ( ! yalla_ac_switcher_items() ) {
		return false;
	}
	return (bool) apply_filters( 'yalla_ac_lang_switcher_show', (bool) yalla_ac_opt( 'lang_' . $where ), $where );
}

/* Body class lang-{code} (the plugin adds it too; never twice). */
add_filter(
	'body_class',
	function ( $classes ) {
		$cls = 'lang-' . yalla_ac_lang();
		if ( ! in_array( $cls, $classes, true ) ) {
			$classes[] = $cls;
		}
		return $classes;
	}
);

/**
 * Web fonts for a language: the faces to declare and the family stack.
 *
 * Plus Jakarta Sans (latin + latin-ext) is always declared; unicode-range means
 * the latin-ext file only downloads when a page uses those letters (Turkish…).
 * Russian adds Manrope's Cyrillic inside the same family; Arabic, Urdu and Hindi
 * add their own script family after Plus Jakarta Sans, so Latin words, numbers
 * and prices keep the brand font.
 *
 * @param string $code Language code.
 * @return array{faces:array,stack:string,preload:array}
 */
function yalla_ac_lang_fonts( $code ) {
	$r_latin  = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
	$r_ext    = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
	$r_cyr    = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
	$r_arabic = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC';
	$r_deva   = 'U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF';
	$jakarta  = 'Plus Jakarta Sans';
	$sys      = "system-ui, -apple-system, 'Segoe UI', sans-serif";
	$all      = array( 400, 500, 600, 700, 800 );
	$faces    = array(
		array( $jakarta, 'plus-jakarta-sans-latin', $all, $r_latin ),
		array( $jakarta, 'plus-jakarta-sans-latin-ext', $all, $r_ext ),
	);
	$stack    = "'{$jakarta}', {$sys}";
	$preload  = array( 'plus-jakarta-sans-latin-700', 'plus-jakarta-sans-latin-500' );

	switch ( $code ) {
		case 'ru':
			$faces[] = array( $jakarta, 'manrope-cyrillic', $all, $r_cyr );
			$preload = array( 'manrope-cyrillic-700', 'manrope-cyrillic-500', 'plus-jakarta-sans-latin-700' );
			break;
		case 'ar':
			/* Arabic: Cairo. */
			$faces[] = array( 'Cairo', 'cairo-arabic', $all, $r_arabic );
			$stack   = "'{$jakarta}', 'Cairo', 'Segoe UI', Tahoma, 'Geeza Pro', sans-serif";
			$preload = array( 'cairo-arabic-700', 'cairo-arabic-500', 'plus-jakarta-sans-latin-700' );
			break;
		case 'ur':
			$faces[] = array( 'Noto Naskh Arabic', 'noto-naskh-arabic-arabic', array( 400, 500, 600, 700 ), $r_arabic );
			$stack   = "'{$jakarta}', 'Noto Naskh Arabic', 'Segoe UI', Tahoma, serif";
			$preload = array( 'noto-naskh-arabic-arabic-700', 'noto-naskh-arabic-arabic-500', 'plus-jakarta-sans-latin-700' );
			break;
		case 'hi':
			$faces[] = array( 'Noto Sans Devanagari', 'noto-sans-devanagari-devanagari', $all, $r_deva );
			$stack   = "'{$jakarta}', 'Noto Sans Devanagari', 'Nirmala UI', 'Kohinoor Devanagari', {$sys}";
			$preload = array( 'noto-sans-devanagari-devanagari-700', 'noto-sans-devanagari-devanagari-500', 'plus-jakarta-sans-latin-700' );
			break;
	}

	return array(
		'faces'   => $faces,
		'stack'   => $stack,
		'preload' => $preload,
	);
}

/**
 * The font-face CSS and the --yac-font stack for a language.
 *
 * @param string $code Language code.
 * @return string
 */
function yalla_ac_lang_font_css( $code ) {
	$f   = yalla_ac_lang_fonts( $code );
	$css = '';
	foreach ( $f['faces'] as $face ) {
		list( $family, $file, $weights, $range ) = $face;
		foreach ( $weights as $w ) {
			$css .= sprintf(
				"@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;src:url('%s') format('woff2');unicode-range:%s}",
				$family,
				$w,
				esc_url( YALLA_AC_URI . '/assets/fonts/' . $file . '-' . $w . '-normal.woff2' ),
				$range
			);
		}
	}
	$css .= ':root:root{--yac-font:' . $f['stack'] . '}';
	return $css;
}
