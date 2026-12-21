<?php
/**
 * Language basics every module may call. The i18n module (inc/modules/i18n)
 * decides the visitor's language from the address (/fr/…, /ar/…), switches
 * the WordPress locale, and translates content; these functions only answer
 * "which languages" and "which one now".
 *
 * English is the theme's main language; French and Arabic are the others.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Every language the theme knows.
 *
 * @return array<string,array{name:string,native:string,locale:string,dir:string,hreflang:string,og:string}>
 */
function yf_all_langs() {
	return array(
		'en' => array(
			'name'     => 'English',
			'native'   => 'English',
			'locale'   => 'en_US',
			'dir'      => 'ltr',
			'hreflang' => 'en',
			'og'       => 'en_US',
		),
		'fr' => array(
			'name'     => 'French',
			'native'   => 'Français',
			'locale'   => 'fr_FR',
			'dir'      => 'ltr',
			'hreflang' => 'fr',
			'og'       => 'fr_FR',
		),
		'ar' => array(
			'name'     => 'Arabic',
			'native'   => 'العربية',
			'locale'   => 'ar',
			'dir'      => 'rtl',
			'hreflang' => 'ar',
			'og'       => 'ar_AR',
		),
	);
}

/**
 * The languages switched on (Settings › Languages), main language first.
 *
 * @return array<string,array>
 */
function yf_langs() {
	$all  = yf_all_langs();
	$on   = (array) yf_opt( 'i18n.languages', array_keys( $all ) );
	$main = yf_default_lang();
	$out  = array( $main => $all[ $main ] );
	foreach ( $all as $code => $l ) {
		if ( $code !== $main && in_array( $code, $on, true ) ) {
			$out[ $code ] = $l;
		}
	}
	return $out;
}

/**
 * The main language (no prefix in addresses).
 *
 * @return string
 */
function yf_default_lang() {
	$d = (string) yf_opt( 'i18n.default', 'en' );
	return isset( yf_all_langs()[ $d ] ) ? $d : 'en';
}

/**
 * Sets the language of this request (the i18n module calls it once, early).
 *
 * @param string|null $code Language code; null reads it back.
 * @return string
 */
function yf_set_lang( $code = null ) {
	static $current = null;
	if ( null !== $code && isset( yf_all_langs()[ $code ] ) ) {
		$current = $code;
	}
	return null === $current ? yf_default_lang() : $current;
}

/**
 * The visitor's language now.
 *
 * @return string
 */
function yf_lang() {
	return yf_set_lang();
}

/**
 * Is the current language right-to-left?
 *
 * @return bool
 */
function yf_rtl() {
	$l = yf_all_langs();
	return 'rtl' === $l[ yf_lang() ]['dir'];
}

/**
 * What separates the items of a list in the current language, spaces
 * included: ", " in English and French, "، " in Arabic.
 *
 * @return string
 */
function yf_list_sep() {
	return _x( ', ', 'list separator', 'yalla-flora' );
}

/**
 * Picks the text for the current language from a per-language map,
 * falling back to the main language, then English, then the first value.
 *
 * @param array<string,string>|string $map  ['en' => …, 'fr' => …, 'ar' => …] or a plain string.
 * @param string|null                 $lang Language; current when null.
 * @return string
 */
function yf_pick( $map, $lang = null ) {
	if ( ! is_array( $map ) ) {
		return (string) $map;
	}
	$lang = null === $lang ? yf_lang() : $lang;
	foreach ( array( $lang, yf_default_lang(), 'en' ) as $c ) {
		if ( isset( $map[ $c ] ) && '' !== (string) $map[ $c ] ) {
			return (string) $map[ $c ];
		}
	}
	foreach ( $map as $v ) {
		if ( '' !== (string) $v ) {
			return (string) $v;
		}
	}
	return '';
}
