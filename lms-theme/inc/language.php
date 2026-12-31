<?php
/**
 * Site languages: a light built-in language switcher (English, Arabic,
 * Turkish, French) for the interface language, chosen with ?lang= and kept in
 * a cookie. When Yalla LMS translates the site's content (Yalla Admin ›
 * Translations), it owns the language: addresses per language, the switcher's
 * links and the theme's texts; WPML, Polylang and TranslatePress take over
 * when they run. Also
 * the "Arabic uses right-to-left" option, Customizer texts registered with
 * the translation plugins, and a main, footer and legal menu per language.
 *
 * The theme loads after WordPress has loaded its own strings, so a visitor's
 * choice reloads them (and every text domain loaded so far) in that language.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** Cookie that keeps the visitor's language. */
const YALLA_THEME_LANG_COOKIE = 'yl_lang';

/**
 * Translation plugins that are running and turned on in "Translation plugins".
 *
 * @return string[] wpml, polylang, translatepress.
 */
function yalla_theme_running_translation_plugins() {
	$running = array();
	if ( defined( 'ICL_SITEPRESS_VERSION' ) ) {
		$running[] = 'wpml';
	}
	if ( function_exists( 'pll_current_language' ) ) {
		$running[] = 'polylang';
	}
	if ( class_exists( 'TRP_Translate_Press' ) ) {
		$running[] = 'translatepress';
	}
	return array_values( array_intersect( $running, yalla_theme_translation_plugins() ) );
}

/**
 * Is any translation plugin running (turned on here or not)? The built-in
 * switcher then steps aside so two systems never fight over the language.
 *
 * @return bool
 */
function yalla_theme_translation_plugin_present() {
	return yalla_theme_lms_languages() || defined( 'ICL_SITEPRESS_VERSION' ) || function_exists( 'pll_current_language' ) || class_exists( 'TRP_Translate_Press' );
}

/**
 * Does Yalla LMS translate the site's content (and so own the language)?
 *
 * @return bool
 */
function yalla_theme_lms_languages() {
	return function_exists( 'yalla_lms_languages_active' ) && yalla_lms_languages_active();
}

/**
 * Extra languages that get their own menus: key => name.
 *
 * @return array<string,string>
 */
function yalla_theme_menu_languages() {
	$out = array();
	if ( yalla_theme_lms_languages() && function_exists( 'yalla_lms_languages' ) ) {
		foreach ( (array) yalla_lms_languages() as $l ) {
			if ( empty( $l['default'] ) ) {
				$out[ (string) $l['slug'] ] = (string) $l['name'];
			}
		}
		return $out;
	}
	if ( ! yalla_theme_builtin_languages() ) {
		return $out;
	}
	$table   = yalla_theme_language_table();
	$default = yalla_theme_default_language();
	foreach ( yalla_theme_site_languages() as $key ) {
		if ( $key !== $default ) {
			$out[ $key ] = $table[ $key ][1];
		}
	}
	return $out;
}

/**
 * Key of the extra language read now ('' for the site's own).
 *
 * @return string
 */
function yalla_theme_other_language() {
	if ( yalla_theme_lms_languages() && function_exists( 'yalla_lms_current_locale' ) && function_exists( 'yalla_lms_languages' ) ) {
		$all = (array) yalla_lms_languages();
		$cur = (string) yalla_lms_current_locale();
		return isset( $all[ $cur ] ) && empty( $all[ $cur ]['default'] ) ? (string) $all[ $cur ]['slug'] : '';
	}
	return yalla_theme_visitor_language();
}

/**
 * Does the built-in switcher run? Two or more site languages and no translation plugin.
 *
 * @return bool
 */
function yalla_theme_builtin_languages() {
	return ! yalla_theme_translation_plugin_present() && count( yalla_theme_site_languages() ) > 1;
}

/**
 * Language key (en, ar, tr, fr) of a locale, or ''.
 *
 * @param string $locale Locale, e.g. ar or tr_TR.
 * @return string
 */
function yalla_theme_lang_of_locale( $locale ) {
	$locale = (string) $locale;
	foreach ( yalla_theme_language_table() as $key => $l ) {
		if ( $locale === $l[0] || $locale === $key || 0 === strpos( $locale, $key . '_' ) ) {
			return $key;
		}
	}
	return '';
}

/**
 * The site's own language key (Settings › General › Site Language).
 *
 * @return string
 */
function yalla_theme_default_language() {
	$wplang = (string) get_option( 'WPLANG', '' );
	$key    = yalla_theme_lang_of_locale( '' === $wplang ? 'en_US' : $wplang );
	return '' !== $key ? $key : 'en';
}

/**
 * The language a visitor asked for: ?lang= first, then the cookie. Only
 * languages in the list count.
 *
 * @param string   $from_query  ?lang= value.
 * @param string   $from_cookie Cookie value.
 * @param string[] $langs       Site languages.
 * @return string Key, or '' for the site's own language.
 */
function yalla_theme_pick_language( $from_query, $from_cookie, array $langs ) {
	foreach ( array( $from_query, $from_cookie ) as $want ) {
		$want = strtolower( trim( (string) $want ) );
		if ( '' !== $want ) {
			return in_array( $want, $langs, true ) ? $want : '';
		}
	}
	return '';
}

/**
 * Does the visitor's language apply to this request? The site's pages, the
 * store's AJAX calls and the REST API do; wp-admin keeps each user's own
 * language.
 *
 * @return bool
 */
function yalla_theme_language_scope() {
	if ( defined( 'WP_CLI' ) && WP_CLI ) {
		return false;
	}
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_unslash( $_SERVER['REQUEST_URI'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- only compared.
	$ref = (string) wp_get_raw_referer();
	if ( ! is_admin() ) {
		// REST calls made by wp-admin screens (the block editor) keep the user's own language.
		$rest = false !== strpos( $uri, '/' . rest_get_url_prefix() . '/' ) || false !== strpos( $uri, 'rest_route=' );
		return ! ( $rest && '' !== $ref && 0 === strpos( $ref, admin_url() ) );
	}
	if ( wp_doing_ajax() ) {
		return '' === $ref || 0 !== strpos( $ref, admin_url() );
	}
	return false;
}

/**
 * The visitor's language key ('' when it is the site's own).
 *
 * @return string
 */
function yalla_theme_visitor_language() {
	static $key = null;
	if ( null === $key ) {
		$key = '';
		if ( yalla_theme_builtin_languages() && yalla_theme_language_scope() ) {
			// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a language choice in a link, like ?lang= in Polylang.
			$q = isset( $_GET['lang'] ) ? sanitize_key( wp_unslash( $_GET['lang'] ) ) : '';
			$c = isset( $_COOKIE[ YALLA_THEME_LANG_COOKIE ] ) ? sanitize_key( wp_unslash( $_COOKIE[ YALLA_THEME_LANG_COOKIE ] ) ) : '';
			if ( '' === $q && '' === $c && is_user_logged_in() && ! current_user_can( 'manage_options' ) ) {
				// Signed in on a new device: the language they chose before (saved below).
				$c = yalla_theme_lang_of_locale( (string) get_user_meta( get_current_user_id(), 'locale', true ) );
			}
			$key = yalla_theme_pick_language( $q, $c, yalla_theme_site_languages() );
			// phpcs:enable WordPress.Security.NonceVerification.Recommended
		}
	}
	return $key;
}

/**
 * The language the visitor reads now (their choice, else the site's).
 *
 * @return string
 */
function yalla_theme_current_language() {
	if ( yalla_theme_lms_languages() && function_exists( 'yalla_lms_current_locale' ) ) {
		$lms = yalla_theme_lang_of_locale( (string) yalla_lms_current_locale() );
		if ( '' !== $lms ) {
			return $lms;
		}
	}
	if ( function_exists( 'pll_current_language' ) ) {
		$pll = yalla_theme_lang_of_locale( (string) pll_current_language( 'locale' ) );
		if ( '' !== $pll ) {
			return $pll;
		}
	}
	$key = yalla_theme_visitor_language();
	return '' !== $key ? $key : yalla_theme_lang_of_locale( get_locale() );
}

/**
 * Locale filter: the visitor's language, unless code switched the locale on
 * purpose for a moment (an email in a customer's language, for example).
 *
 * @param string $locale Locale.
 * @return string
 */
function yalla_theme_filter_locale( $locale ) {
	$key = yalla_theme_visitor_language();
	if ( '' === $key || ( function_exists( 'is_locale_switched' ) && is_locale_switched() ) ) {
		return $locale;
	}
	$table = yalla_theme_language_table();
	return $table[ $key ][0];
}

/**
 * Starts the built-in switcher: saves ?lang= in the cookie and reloads the
 * strings WordPress, the plugins and the theme already loaded.
 */
function yalla_theme_language_boot() {
	$key = yalla_theme_visitor_language();
	if ( '' !== $key && isset( $_GET['lang'] ) && ! headers_sent() ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- see yalla_theme_visitor_language().
		setcookie( YALLA_THEME_LANG_COOKIE, $key, time() + YEAR_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), false );
	}
	if ( '' !== $key ) {
		$loaded = get_locale();
		add_filter( 'locale', 'yalla_theme_filter_locale', 99 );
		add_filter( 'determine_locale', 'yalla_theme_filter_locale', 99 );
		$want = get_locale();
		// WordPress's locale switcher noted the site's language before this filter: after code switches
		// for a moment (an email to the shop in the admin's language) it would come back to the site's
		// language instead of the visitor's. A fresh switcher starts from the visitor's language.
		if ( $want !== $loaded && isset( $GLOBALS['wp_locale_switcher'] ) && class_exists( 'WP_Locale_Switcher' ) && ! is_locale_switched() ) {
			remove_filter( 'locale', array( $GLOBALS['wp_locale_switcher'], 'filter_locale' ) );
			remove_filter( 'determine_locale', array( $GLOBALS['wp_locale_switcher'], 'filter_locale' ) );
			$GLOBALS['wp_locale_switcher'] = new WP_Locale_Switcher(); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- WordPress's own switcher, restarted from the visitor's language.
			$GLOBALS['wp_locale_switcher']->init();
		}
		if ( $want !== $loaded ) {
			global $l10n;
			$domains = is_array( $l10n ) ? array_keys( $l10n ) : array();
			load_default_textdomain( $want );
			foreach ( $domains as $domain ) {
				if ( 'default' !== $domain ) {
					unload_textdomain( $domain, true );
				}
			}
			$GLOBALS['wp_locale'] = new WP_Locale(); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the locale object of the new language, as switch_to_locale() makes it.
		}
	}
	yalla_theme_language_direction();
}
yalla_theme_language_boot();

/**
 * Keeps a signed-in learner's language choice on their account (the user's
 * own locale), so WhatsApp messages and emails sent later, from wp-admin or
 * a scheduled task, are written in it. Administrators keep their own
 * wp-admin language.
 */
function yalla_theme_language_remember() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- see yalla_theme_visitor_language().
	if ( ! yalla_theme_builtin_languages() || ! yalla_theme_language_scope() || ! is_user_logged_in() || current_user_can( 'manage_options' ) || ( ! isset( $_GET['lang'] ) && ! isset( $_COOKIE[ YALLA_THEME_LANG_COOKIE ] ) ) ) {
		return;
	}
	$key   = yalla_theme_visitor_language();
	$table = yalla_theme_language_table();
	$want  = '' !== $key && isset( $table[ $key ] ) ? $table[ $key ][0] : '';
	if ( yalla_theme_default_language() === $key ) {
		$want = ''; // The site's own language: follow the site.
	}
	$uid = get_current_user_id();
	if ( (string) get_user_meta( $uid, 'locale', true ) !== $want ) {
		update_user_meta( $uid, 'locale', $want );
	}
}
add_action( 'init', 'yalla_theme_language_remember' );

/**
 * "Arabic uses right-to-left layout" off: Arabic pages read left to right.
 */
function yalla_theme_language_direction() {
	if ( yalla_theme_arabic_rtl() || ! yalla_theme_language_scope() || empty( $GLOBALS['wp_locale'] ) ) {
		return;
	}
	if ( 'ar' === yalla_theme_lang_of_locale( get_locale() ) ) {
		$GLOBALS['wp_locale']->text_direction = 'ltr';
	}
}
add_action( 'change_locale', 'yalla_theme_language_direction' );
add_action( 'init', 'yalla_theme_language_direction', 0 );

/**
 * Languages of the built-in switcher (or TranslatePress's) for the header.
 *
 * @param array $out Languages found so far.
 * @return array
 */
function yalla_theme_builtin_language_list( $out ) {
	if ( $out ) {
		return $out;
	}
	if ( in_array( 'translatepress', yalla_theme_running_translation_plugins(), true ) && function_exists( 'trp_custom_language_switcher' ) ) {
		foreach ( (array) trp_custom_language_switcher() as $code => $l ) {
			$out[] = array(
				'code'   => strtoupper( substr( (string) ( isset( $l['short_language_name'] ) ? $l['short_language_name'] : $code ), 0, 2 ) ),
				'name'   => (string) ( isset( $l['language_name'] ) ? $l['language_name'] : $code ),
				'url'    => (string) ( isset( $l['current_page_url'] ) ? $l['current_page_url'] : '' ),
				'active' => get_locale() === $code,
			);
		}
		return $out;
	}
	if ( ! yalla_theme_builtin_languages() ) {
		return $out;
	}
	$table = yalla_theme_language_table();
	$cur   = yalla_theme_current_language();
	foreach ( yalla_theme_site_languages() as $key ) {
		$out[] = array(
			'code'   => $table[ $key ][2],
			'name'   => $table[ $key ][1],
			'url'    => remove_query_arg( array( 'add-to-cart', 'removed_item', 'yl_bundle', 'yl_separate', '_wpnonce' ), add_query_arg( 'lang', $key ) ),
			'active' => $key === $cur,
			'lang'   => $key,
		);
	}
	return $out;
}
add_filter( 'yalla_theme_languages', 'yalla_theme_builtin_language_list', 5 );

/* ------------------------------------------------------ menus per language */

/**
 * With the built-in switcher, each extra language gets its own main, footer
 * and legal menu locations (Appearance › Menus). Empty ones use the main menu.
 */
function yalla_theme_language_menus() {
	$langs = yalla_theme_menu_languages();
	if ( ! $langs ) {
		return;
	}
	$names = array(
		'primary' => __( 'Main menu', 'yalla' ),
		'footer'  => __( 'Footer columns', 'yalla' ),
		'legal'   => __( 'Footer legal links', 'yalla' ),
	);
	$extra = array();
	foreach ( $langs as $key => $lang_name ) {
		foreach ( $names as $loc => $label ) {
			/* translators: 1: menu location, 2: language name */
			$extra[ $loc . '__' . $key ] = sprintf( __( '%1$s (%2$s)', 'yalla' ), $label, $lang_name );
		}
	}
	if ( $extra ) {
		register_nav_menus( $extra );
	}
}
add_action( 'after_setup_theme', 'yalla_theme_language_menus', 20 );

/**
 * Uses the visitor's language's menus where they are set.
 *
 * @param array|false $locations Location => menu id.
 * @return array|false
 */
function yalla_theme_language_menu_locations( $locations ) {
	$key = yalla_theme_other_language();
	if ( '' === $key || ! is_array( $locations ) || is_admin() || is_customize_preview() ) {
		return $locations;
	}
	foreach ( array( 'primary', 'footer', 'legal' ) as $loc ) {
		if ( ! empty( $locations[ $loc . '__' . $key ] ) ) {
			$locations[ $loc ] = $locations[ $loc . '__' . $key ];
		}
	}
	return $locations;
}
add_filter( 'theme_mod_nav_menu_locations', 'yalla_theme_language_menu_locations' );

/* ------------------------------------------ Customizer texts in WPML/Polylang */

/**
 * Customizer texts that translation plugins should offer: theme mod => multiline.
 *
 * @return array<string,bool>
 */
function yalla_theme_translatable_mods() {
	$out = array();
	foreach ( array_keys( yalla_theme_copy_defaults() ) as $key ) {
		if ( '_url' !== substr( $key, -4 ) ) {
			$out[ 'yalla_' . $key ] = 'lead' === substr( $key, -4 ) || 'footer_about' === $key;
		}
	}
	foreach ( array( 'courses_lead', 'about_title', 'contact_title', 'copyright', 'address', 'hours' ) as $key ) {
		$out[ 'yalla_' . $key ] = in_array( $key, array( 'courses_lead', 'address', 'hours' ), true );
	}
	for ( $i = 1; $i <= 4; $i++ ) {
		$out[ 'yalla_stat' . $i . '_label' ] = false;
	}
	/**
	 * Customizer texts for translation plugins.
	 *
	 * @param array<string,bool> $out Theme mod => several lines.
	 */
	return (array) apply_filters( 'yalla_theme_translatable_mods', $out );
}

/**
 * Registers the saved Customizer texts with Polylang (Languages › Translations)
 * and WPML (String Translation, "Yalla theme").
 */
function yalla_theme_register_strings() {
	$plugins = yalla_theme_running_translation_plugins();
	if ( ! $plugins ) {
		return;
	}
	foreach ( yalla_theme_translatable_mods() as $mod => $multi ) {
		$value = get_theme_mod( $mod, '' );
		if ( ! is_string( $value ) || '' === trim( $value ) ) {
			continue;
		}
		if ( in_array( 'polylang', $plugins, true ) && function_exists( 'pll_register_string' ) ) {
			pll_register_string( $mod, $value, 'Yalla theme', $multi );
		}
		if ( in_array( 'wpml', $plugins, true ) ) {
			do_action( 'wpml_register_single_string', 'Yalla theme', $mod, $value ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML's own action.
		}
	}
}
add_action( 'admin_init', 'yalla_theme_register_strings' );
add_action( 'customize_save_after', 'yalla_theme_register_strings' );

/**
 * Front end: the Customizer texts in the visitor's language.
 */
function yalla_theme_translate_mods() {
	$plugins = yalla_theme_running_translation_plugins();
	if ( ! $plugins || is_admin() ) {
		return;
	}
	foreach ( array_keys( yalla_theme_translatable_mods() ) as $mod ) {
		add_filter(
			'theme_mod_' . $mod,
			function ( $value ) use ( $mod, $plugins ) {
				if ( ! is_string( $value ) || '' === $value ) {
					return $value;
				}
				if ( in_array( 'polylang', $plugins, true ) && function_exists( 'pll__' ) ) {
					$value = pll__( $value );
				}
				if ( in_array( 'wpml', $plugins, true ) ) {
					$value = apply_filters( 'wpml_translate_single_string', $value, 'Yalla theme', $mod ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML's own filter.
				}
				return $value;
			},
			20
		);
	}
}
add_action( 'wp', 'yalla_theme_translate_mods' );

/**
 * Pages WooCommerce and Yalla LMS made for the site (Shop, Checkout, Sign in
 * and the like) keep the English title they were made with when the site's
 * own language is English. While a visitor reads the site in another of its
 * languages, those titles show in that language; a title the admin changed
 * stays as it is.
 *
 * @param string $title   Title.
 * @param int    $post_id Post.
 * @return string
 */
function yalla_theme_system_page_title( $title, $post_id = 0 ) {
	if ( is_admin() || ! $post_id || '' === yalla_theme_other_language() || 'page' !== get_post_type( $post_id ) ) {
		return $title;
	}
	$map = array(
		'Shop'                    => __( 'Shop', 'yalla' ),
		'Cart'                    => __( 'Cart', 'yalla' ),
		'Checkout'                => __( 'Checkout', 'yalla' ),
		'My account'              => __( 'My account', 'yalla' ),
		'Dashboard'               => __( 'Dashboard', 'yalla' ),
		'Sign in'                 => __( 'Sign in', 'yalla' ),
		'Instructors'             => __( 'Instructors', 'yalla' ),
		'Student Registration'    => __( 'Student registration', 'yalla' ),
		'Instructor Registration' => __( 'Instructor registration', 'yalla' ),
		'Delete your account'     => __( 'Delete your account', 'yalla' ),
	);
	$raw = (string) get_post_field( 'post_title', $post_id, 'raw' );
	if ( $title !== $raw || ! isset( $map[ $raw ] ) ) {
		return $title;
	}
	$content = (string) get_post_field( 'post_content', $post_id, 'raw' );
	$system  = false !== strpos( $content, '[yalla_' ) || false !== strpos( $content, 'wp:woocommerce/' ) || false !== strpos( $content, '[woocommerce_' );
	if ( ! $system && function_exists( 'wc_get_page_id' ) ) {
		$system = in_array( (int) $post_id, array( wc_get_page_id( 'shop' ), wc_get_page_id( 'cart' ), wc_get_page_id( 'checkout' ), wc_get_page_id( 'myaccount' ) ), true );
	}
	return $system ? $map[ $raw ] : $title;
}
add_filter( 'the_title', 'yalla_theme_system_page_title', 9, 2 );

/**
 * The same for the browser tab's title.
 *
 * @param string  $title Title.
 * @param WP_Post $post  Page.
 * @return string
 */
function yalla_theme_system_page_doc_title( $title, $post = null ) {
	return $post instanceof WP_Post ? yalla_theme_system_page_title( $title, $post->ID ) : $title;
}
add_filter( 'single_post_title', 'yalla_theme_system_page_doc_title', 9, 2 );
