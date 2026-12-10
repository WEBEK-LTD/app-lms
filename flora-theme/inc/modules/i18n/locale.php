<?php
/**
 * The visitor's locale: WordPress, the theme and WooCommerce speak the
 * request's language; <html lang dir>; yf_switch_lang() / yf_restore_lang()
 * to write in another language for a moment (emails).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ----------------------------------------------------------------- locale */

/**
 * The WordPress locale of a language.
 *
 * @param string $lang Code.
 * @return string
 */
function yf_i18n_locale_of( $lang ) {
	$all = yf_all_langs();
	return isset( $all[ $lang ] ) ? $all[ $lang ]['locale'] : 'en_US';
}

/**
 * The language of a locale ('' when none matches).
 *
 * @param string $locale Locale.
 * @return string
 */
function yf_i18n_lang_of_locale( $locale ) {
	$locale = (string) $locale;
	foreach ( yf_all_langs() as $code => $l ) {
		if ( $locale === $l['locale'] || $locale === $code || 0 === strpos( $locale, $code . '_' ) ) {
			return $code;
		}
	}
	return '';
}

/**
 * Locale filter: the visitor's language, unless code switched the locale
 * on purpose for a moment (an email in the shop's language, for example).
 *
 * @param string $locale Locale.
 * @return string
 */
function yf_i18n_filter_locale( $locale ) {
	if ( function_exists( 'is_locale_switched' ) && is_locale_switched() ) {
		return $locale;
	}
	return yf_i18n_locale_of( yf_lang() );
}

/**
 * Switches WordPress to the visitor's locale. WordPress loaded its own
 * strings (and the plugins theirs) before the theme, so they are reloaded.
 */
function yf_i18n_apply_locale() {
	$loaded = get_locale();
	add_filter( 'locale', 'yf_i18n_filter_locale', 99 );
	add_filter( 'determine_locale', 'yf_i18n_filter_locale', 99 );
	$want = get_locale();
	if ( $want !== $loaded ) {
		// WordPress's switcher noted the old locale as "original": restart it from the visitor's.
		if ( isset( $GLOBALS['wp_locale_switcher'] ) && class_exists( 'WP_Locale_Switcher' ) && ! is_locale_switched() ) {
			remove_filter( 'locale', array( $GLOBALS['wp_locale_switcher'], 'filter_locale' ) );
			remove_filter( 'determine_locale', array( $GLOBALS['wp_locale_switcher'], 'filter_locale' ) );
			$GLOBALS['wp_locale_switcher'] = new WP_Locale_Switcher(); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WordPress's own switcher, restarted from the visitor's language.
			$GLOBALS['wp_locale_switcher']->init();
		}
		global $l10n;
		$domains = is_array( $l10n ) ? array_keys( $l10n ) : array();
		load_default_textdomain( $want );
		foreach ( $domains as $domain ) {
			if ( 'default' !== $domain ) {
				unload_textdomain( $domain, true );
			}
		}
		if ( class_exists( 'WP_Translation_Controller' ) ) {
			WP_Translation_Controller::get_instance()->set_locale( $want );
		}
		$GLOBALS['wp_locale'] = new WP_Locale(); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the locale object of the new language, as switch_to_locale() makes it.
	}
	yf_i18n_direction( $want );
}

/**
 * Text direction from the theme's language table (works even when the
 * WordPress language pack of that language is not installed).
 *
 * @param string $locale Locale now in use.
 */
function yf_i18n_direction( $locale = '' ) {
	if ( empty( $GLOBALS['wp_locale'] ) || ! is_object( $GLOBALS['wp_locale'] ) ) {
		return;
	}
	$lang = yf_i18n_lang_of_locale( '' !== (string) $locale ? $locale : get_locale() );
	if ( '' === $lang ) {
		return;
	}
	$all                                   = yf_all_langs();
	$GLOBALS['wp_locale']->text_direction = $all[ $lang ]['dir'];
}
add_action( 'change_locale', 'yf_i18n_direction' );

/**
 * <html lang dir> for the visitor's language.
 *
 * @param string $output  Attributes.
 * @param string $doctype html|xhtml.
 * @return string
 */
function yf_i18n_language_attributes( $output, $doctype = 'html' ) {
	if ( ! yf_i18n_scope() ) {
		return $output;
	}
	$l    = yf_all_langs()[ yf_lang() ];
	$lang = str_replace( '_', '-', $l['locale'] );
	$out  = array();
	if ( 'rtl' === $l['dir'] ) {
		$out[] = 'dir="rtl"';
	}
	if ( 'xhtml' === $doctype ) {
		$out[] = 'xml:lang="' . esc_attr( $lang ) . '"';
	} else {
		$out[] = 'lang="' . esc_attr( $lang ) . '"';
	}
	return implode( ' ', $out );
}
add_filter( 'language_attributes', 'yf_i18n_language_attributes', 20, 2 );

/**
 * Body classes: yf-lang-fr, yf-rtl.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_i18n_body_class( $classes ) {
	$classes[] = 'yf-lang-' . yf_lang();
	if ( yf_rtl() ) {
		$classes[] = 'yf-rtl';
	}
	return $classes;
}
add_filter( 'body_class', 'yf_i18n_body_class' );

/* ----------------------------------------- writing in another language */

/**
 * Stack of languages switched to with yf_switch_lang().
 *
 * @param array|null|false $push Entry to push; false pops.
 * @return array Stack.
 */
function yf_i18n_switch_stack( $push = null ) {
	static $stack = array();
	if ( false === $push ) {
		array_pop( $stack );
	} elseif ( is_array( $push ) ) {
		$stack[] = $push;
	}
	return $stack;
}

/**
 * Is code writing in a language on purpose (an email to a customer)?
 *
 * @return bool
 */
function yf_i18n_switched() {
	return (bool) yf_i18n_switch_stack();
}

/**
 * The locale forced while switched.
 *
 * @param string $locale Locale.
 * @return string
 */
function yf_i18n_forced_locale( $locale ) {
	$stack = yf_i18n_switch_stack();
	if ( ! $stack ) {
		return $locale;
	}
	$top = end( $stack );
	return yf_i18n_locale_of( $top['lang'] );
}

/**
 * Reloads the theme's and WooCommerce's strings in the locale now in force.
 */
function yf_i18n_reload_domains() {
	unload_textdomain( 'yalla-flora', true );
	load_theme_textdomain( 'yalla-flora', YF_DIR . 'languages' );
	if ( function_exists( 'WC' ) && is_object( WC() ) && method_exists( WC(), 'load_plugin_textdomain' ) ) {
		unload_textdomain( 'woocommerce', true );
		WC()->load_plugin_textdomain();
	}
}

/**
 * Writes in a language until yf_restore_lang(): switches yf_lang(), the
 * WordPress locale and the theme's and WooCommerce's strings. Calls nest.
 *
 * @param string $lang Language code.
 * @return bool True when switched (always pair with yf_restore_lang()).
 */
function yf_switch_lang( $lang ) {
	$lang = (string) $lang;
	if ( ! isset( yf_all_langs()[ $lang ] ) ) {
		$lang = yf_default_lang();
	}
	$prev   = yf_lang();
	$locale = yf_i18n_locale_of( $lang );
	$same   = $lang === $prev && determine_locale() === $locale;
	$wp     = false;
	if ( ! $same ) {
		$wp = function_exists( 'switch_to_locale' ) && switch_to_locale( $locale );
	}
	$first = ! yf_i18n_switched();
	yf_i18n_switch_stack(
		array(
			'lang'   => $lang,
			'prev'   => $prev,
			'wp'     => $wp,
			'reload' => ! $same,
		)
	);
	yf_set_lang( $lang );
	if ( $first ) {
		foreach ( array( 'locale', 'determine_locale', 'plugin_locale', 'theme_locale' ) as $f ) {
			add_filter( $f, 'yf_i18n_forced_locale', PHP_INT_MAX );
		}
	}
	if ( ! $same ) {
		yf_i18n_reload_domains();
		yf_i18n_direction( $locale );
	}
	return true;
}

/**
 * Ends the last yf_switch_lang().
 *
 * @return bool
 */
function yf_restore_lang() {
	$stack = yf_i18n_switch_stack();
	if ( ! $stack ) {
		return false;
	}
	$top = end( $stack );
	yf_i18n_switch_stack( false );
	if ( ! yf_i18n_switched() ) {
		foreach ( array( 'locale', 'determine_locale', 'plugin_locale', 'theme_locale' ) as $f ) {
			remove_filter( $f, 'yf_i18n_forced_locale', PHP_INT_MAX );
		}
	}
	if ( $top['wp'] && function_exists( 'restore_previous_locale' ) ) {
		restore_previous_locale();
	}
	yf_set_lang( $top['prev'] );
	if ( $top['reload'] ) {
		yf_i18n_reload_domains();
		yf_i18n_direction( get_locale() );
	}
	return true;
}
