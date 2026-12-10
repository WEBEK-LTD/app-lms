<?php
/**
 * Language routing: which language this request is in, the /fr/ and /ar/
 * prefixes, translated slugs in addresses, the locale, the cookie and the
 * optional first-visit redirect.
 *
 * How the prefix works: every internal link is built with home_url(), which
 * this file filters to add "/fr". WordPress strips the home path from the
 * request before matching rewrite rules, so /fr/product/rose/ is parsed as
 * product/rose with no rewrite rule of our own. Translated slugs
 * (/fr/produit/bouquet-rouge/) are turned back into the original slugs only
 * while WordPress parses the request (do_parse_request → parse_request), so
 * every rewrite rule, endpoint and pagination keeps working, and the
 * address WordPress sees afterwards (canonical redirects, WooCommerce) is
 * the real one.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------------ setup */

/**
 * Module defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_i18n_defaults( $d ) {
	return array_merge(
		$d,
		array(
			'i18n.languages'        => array( 'en', 'fr', 'ar' ),
			'i18n.default'          => 'en',
			'i18n.browser_redirect' => false,
			'i18n.switcher_style'   => 'dropdown',
			'i18n.switcher_label'   => 'code',
		)
	);
}
add_filter( 'yf_defaults', 'yf_i18n_defaults' );

/**
 * Codes of the switched-on languages, main language first.
 *
 * @return string[]
 */
function yf_i18n_codes() {
	return array_keys( yf_langs() );
}

/**
 * Codes that appear as a prefix in addresses (every language but the main one).
 *
 * @return string[]
 */
function yf_i18n_prefixed_codes() {
	return array_values( array_diff( yf_i18n_codes(), array( yf_default_lang() ) ) );
}

/**
 * Pretty permalinks on?
 *
 * @return bool
 */
function yf_i18n_pretty() {
	static $p = null;
	if ( null === $p ) {
		$p = '' !== (string) get_option( 'permalink_structure' );
	}
	return $p;
}

/**
 * The raw home address, without the language (never filtered).
 *
 * @return string e.g. https://shop.ma or https://shop.ma/sub
 */
function yf_i18n_home() {
	static $h = null;
	if ( null === $h ) {
		$h = untrailingslashit( (string) get_option( 'home' ) );
	}
	return $h;
}

/**
 * Path of the home address: '' at the domain root, '/sub' in a folder.
 *
 * @return string
 */
function yf_i18n_home_path() {
	static $p = null;
	if ( null === $p ) {
		$path = (string) wp_parse_url( yf_i18n_home(), PHP_URL_PATH );
		$path = trim( $path, '/' );
		$p    = '' === $path ? '' : '/' . $path;
	}
	return $p;
}

/**
 * Host of the home address.
 *
 * @return string
 */
function yf_i18n_home_host() {
	static $h = null;
	if ( null === $h ) {
		$h = strtolower( (string) wp_parse_url( yf_i18n_home(), PHP_URL_HOST ) );
	}
	return $h;
}

/**
 * The raw request URI.
 *
 * @return string
 */
function yf_i18n_request_uri() {
	return isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_unslash( $_SERVER['REQUEST_URI'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- only parsed and compared.
}

/**
 * Was the referer a wp-admin screen?
 *
 * @return bool
 */
function yf_i18n_referer_is_admin() {
	$ref = (string) wp_get_raw_referer();
	return '' !== $ref && 0 === strpos( $ref, admin_url() );
}

/**
 * Is this a REST API request? (Works before WordPress parses the request.)
 *
 * @return bool
 */
function yf_i18n_is_rest() {
	if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
		return true;
	}
	$uri = yf_i18n_request_uri();
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only checks the presence of a routing argument.
	return isset( $_GET['rest_route'] ) || false !== strpos( $uri, '/' . rest_get_url_prefix() . '/' );
}

/**
 * Does the visitor's language apply to this request? Front-end pages, the
 * shop's AJAX (wc-ajax, admin-ajax called from the front) and REST calls
 * made by the front do; wp-admin, cron and WP-CLI keep the site's language.
 *
 * @return bool
 */
function yf_i18n_scope() {
	static $s = null;
	if ( null !== $s ) {
		return $s;
	}
	if ( ( defined( 'WP_CLI' ) && WP_CLI ) || wp_doing_cron() || ( defined( 'XMLRPC_REQUEST' ) && XMLRPC_REQUEST ) ) {
		$s = false;
	} elseif ( wp_doing_ajax() ) {
		$s = ! yf_i18n_referer_is_admin();
	} elseif ( is_admin() ) {
		$s = false;
	} elseif ( yf_i18n_is_rest() ) {
		$s = ! yf_i18n_referer_is_admin();
	} else {
		$s = true;
	}
	return $s;
}

/**
 * A background request (AJAX, REST, wc-ajax): no address of its own, so the
 * language comes from the referer or the cookie.
 *
 * @return bool
 */
function yf_i18n_background() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- presence check only.
	return wp_doing_ajax() || yf_i18n_is_rest() || isset( $_GET['wc-ajax'] );
}

/**
 * The prefixed language of a path, or ''.
 *
 * @param string $path URL path (may include the home folder).
 * @return string
 */
function yf_i18n_lang_from_path( $path ) {
	$path = '/' . ltrim( (string) $path, '/' );
	$hp   = yf_i18n_home_path();
	if ( '' !== $hp ) {
		if ( 0 !== stripos( $path . '/', $hp . '/' ) ) {
			return '';
		}
		$path = substr( $path, strlen( $hp ) );
	}
	if ( preg_match( '#^/([a-z]{2})(?:/|$)#i', $path, $m ) ) {
		$code = strtolower( $m[1] );
		if ( in_array( $code, yf_i18n_prefixed_codes(), true ) ) {
			return $code;
		}
	}
	return '';
}

/**
 * The language of a full address on this site (prefix or ?lang=), or ''
 * when the address is not ours.
 *
 * @param string $url Address.
 * @return string Language code; the main language when there is no prefix.
 */
function yf_i18n_lang_of_url( $url ) {
	$parts = wp_parse_url( (string) $url );
	if ( ! is_array( $parts ) ) {
		return '';
	}
	if ( ! empty( $parts['host'] ) && strtolower( $parts['host'] ) !== yf_i18n_home_host() ) {
		return '';
	}
	if ( ! empty( $parts['query'] ) ) {
		parse_str( $parts['query'], $q );
		if ( ! empty( $q['lang'] ) && is_string( $q['lang'] ) && in_array( $q['lang'], yf_i18n_codes(), true ) ) {
			return $q['lang'];
		}
	}
	$l = yf_i18n_lang_from_path( isset( $parts['path'] ) ? $parts['path'] : '/' );
	return '' !== $l ? $l : yf_default_lang();
}

/**
 * Where this request's language came from: path, query, referer, cookie or default.
 *
 * @param string|null $set Internal: set the source.
 * @return string
 */
function yf_i18n_source( $set = null ) {
	static $src = 'default';
	if ( null !== $set ) {
		$src = (string) $set;
	}
	return $src;
}

/**
 * Decides the request's language. Called once while the theme loads.
 */
function yf_i18n_detect() {
	$lang = yf_default_lang();
	$src  = 'default';
	if ( yf_i18n_scope() && yf_i18n_prefixed_codes() ) {
		$path = (string) wp_parse_url( yf_i18n_request_uri(), PHP_URL_PATH );
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a language in a link, like Polylang's ?lang=.
		$q = isset( $_GET['lang'] ) && is_string( $_GET['lang'] ) ? sanitize_key( wp_unslash( $_GET['lang'] ) ) : '';
		// phpcs:enable WordPress.Security.NonceVerification.Recommended
		$from_path = yf_i18n_lang_from_path( $path );
		if ( '' !== $from_path ) {
			$lang = $from_path;
			$src  = 'path';
		} elseif ( '' !== $q && in_array( $q, yf_i18n_codes(), true ) ) {
			$lang = $q;
			$src  = 'query';
		} elseif ( yf_i18n_background() ) {
			$ref = (string) wp_get_raw_referer();
			$rl  = '' !== $ref ? yf_i18n_lang_of_url( $ref ) : '';
			$ck  = isset( $_COOKIE[ YF_I18N_COOKIE ] ) ? sanitize_key( wp_unslash( $_COOKIE[ YF_I18N_COOKIE ] ) ) : '';
			if ( '' !== $rl ) {
				$lang = $rl;
				$src  = 'referer';
			} elseif ( '' !== $ck && in_array( $ck, yf_i18n_codes(), true ) ) {
				$lang = $ck;
				$src  = 'cookie';
			}
		}
	}
	yf_set_lang( $lang );
	yf_i18n_source( $src );
}

/**
 * Boots the module: language, locale, cookie.
 */
function yf_i18n_boot() {
	yf_i18n_detect();
	if ( ! yf_i18n_scope() ) {
		return;
	}
	yf_i18n_apply_locale();

	// Remember the language of the page being read (not of background calls).
	if ( ! yf_i18n_background() && ! is_admin() && count( yf_i18n_codes() ) > 1 && ( ! isset( $GLOBALS['pagenow'] ) || 'wp-login.php' !== $GLOBALS['pagenow'] ) ) {
		if ( ! isset( $_COOKIE[ YF_I18N_COOKIE ] ) ) {
			$GLOBALS['yf_i18n_cookie_new'] = true; // First visit: the browser-language redirect may run.
		}
		$ck = isset( $_COOKIE[ YF_I18N_COOKIE ] ) ? sanitize_key( wp_unslash( $_COOKIE[ YF_I18N_COOKIE ] ) ) : '';
		if ( $ck !== yf_lang() && ! yf_i18n_is_bot() ) {
			yf_i18n_set_cookie( YF_I18N_COOKIE, yf_lang() );
		}
	}
}

/**
 * Sets a front-end cookie (one year, Lax).
 *
 * @param string $name  Cookie.
 * @param string $value Value.
 */
function yf_i18n_set_cookie( $name, $value ) {
	if ( headers_sent() ) {
		return;
	}
	setcookie(
		$name,
		$value,
		array(
			'expires'  => time() + YEAR_IN_SECONDS,
			'path'     => defined( 'COOKIEPATH' ) && COOKIEPATH ? COOKIEPATH : '/',
			'domain'   => defined( 'COOKIE_DOMAIN' ) && COOKIE_DOMAIN ? COOKIE_DOMAIN : '',
			'secure'   => is_ssl(),
			'httponly' => true,
			'samesite' => 'Lax',
		)
	);
	$_COOKIE[ $name ] = $value;
}

/**
 * A crawler? (Never redirected by browser language.)
 *
 * @return bool
 */
function yf_i18n_is_bot() {
	$ua = isset( $_SERVER['HTTP_USER_AGENT'] ) ? strtolower( sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) ) : '';
	return '' === $ua || (bool) preg_match( '/bot|crawl|spider|slurp|archiver|facebookexternalhit|embedly|whatsapp|telegram|preview|lighthouse|pingdom|monitor|curl|wget|python|headless/', $ua );
}

/* ------------------------------------------------------------- redirects */

/**
 * Redirects that tidy the address: /en/… (main language with a prefix) to
 * /…, and ?lang=fr to /fr/… when pretty permalinks are on. Never on cart,
 * checkout or account pages, never for POST.
 */
function yf_i18n_tidy_redirects() {
	if ( ! yf_i18n_scope() || yf_i18n_background() || is_admin() || ! yf_i18n_pretty() || 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_key( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : '' ) ) {
		return;
	}
	if ( is_customize_preview() || is_preview() || yf_i18n_no_redirect_page() ) {
		return;
	}
	$current = yf_i18n_current_url();
	$path    = (string) wp_parse_url( $current, PHP_URL_PATH );
	$main    = yf_default_lang();
	$hp      = yf_i18n_home_path();
	$rest    = (string) substr( $path, strlen( $hp ) );
	if ( preg_match( '#^/' . preg_quote( $main, '#' ) . '(/.*|)$#i', $rest, $m ) && is_404() ) {
		wp_safe_redirect( yf_i18n_home() . ( '' === $m[1] ? '/' : $m[1] ) . ( false !== strpos( $current, '?' ) ? substr( $current, strpos( $current, '?' ) ) : '' ), 301 );
		exit;
	}
	if ( 'query' === yf_i18n_source() ) {
		$urls = yf_lang_urls();
		if ( ! empty( $urls[ yf_lang() ] ) ) {
			wp_safe_redirect( $urls[ yf_lang() ], 302 );
			exit;
		}
	}
}
add_action( 'template_redirect', 'yf_i18n_tidy_redirects', 1 );

/**
 * Pages where the language is never changed by a redirect (cart, checkout,
 * account, feeds): the visitor's cart and forms must not jump.
 *
 * @return bool
 */
function yf_i18n_no_redirect_page() {
	if ( is_feed() || is_robots() || is_trackback() ) {
		return true;
	}
	if ( function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() ) ) {
		return true;
	}
	return false;
}

/**
 * The language a browser asks for first, among the switched-on languages ('' when none).
 *
 * @return string
 */
function yf_i18n_browser_lang() {
	$h = isset( $_SERVER['HTTP_ACCEPT_LANGUAGE'] ) ? strtolower( sanitize_text_field( wp_unslash( $_SERVER['HTTP_ACCEPT_LANGUAGE'] ) ) ) : '';
	if ( '' === $h ) {
		return '';
	}
	$best = array();
	foreach ( explode( ',', $h ) as $i => $part ) {
		$bits = explode( ';', trim( $part ) );
		$code = substr( trim( $bits[0] ), 0, 2 );
		$q    = 1.0;
		if ( isset( $bits[1] ) && preg_match( '/q=([0-9.]+)/', $bits[1], $m ) ) {
			$q = (float) $m[1];
		}
		if ( $q > 0 && in_array( $code, yf_i18n_codes(), true ) && ! isset( $best[ $code ] ) ) {
			$best[ $code ] = $q - $i / 1000; // Keep the browser's order on ties.
		}
	}
	if ( ! $best ) {
		return '';
	}
	arsort( $best );
	return (string) key( $best );
}

/**
 * First visit (no language cookie yet) on a main-language address: send the
 * visitor to their browser's language when the setting is on. Never bots,
 * never cart/checkout/account, never POST.
 */
function yf_i18n_browser_redirect() {
	if ( ! yf_on( 'i18n.browser_redirect' ) || ! yf_i18n_scope() || yf_i18n_background() || 'default' !== yf_i18n_source() ) {
		return;
	}
	if ( ! headers_sent() ) {
		header( 'Vary: Accept-Language', false );
	}
	if ( 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_key( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : '' ) || yf_i18n_is_bot() || is_customize_preview() || is_preview() || yf_i18n_no_redirect_page() ) {
		return;
	}
	if ( isset( $_COOKIE[ YF_I18N_COOKIE ] ) && ! isset( $GLOBALS['yf_i18n_cookie_new'] ) ) {
		return;
	}
	if ( ! empty( $_SERVER['HTTP_REFERER'] ) && '' !== yf_i18n_lang_of_url( esc_url_raw( wp_unslash( $_SERVER['HTTP_REFERER'] ) ) ) ) {
		return; // Came from inside the shop: a choice, not a landing.
	}
	$want = yf_i18n_browser_lang();
	if ( '' === $want || $want === yf_lang() ) {
		return;
	}
	$urls = yf_lang_urls();
	if ( empty( $urls[ $want ] ) ) {
		return;
	}
	yf_i18n_set_cookie( YF_I18N_COOKIE, $want );
	wp_safe_redirect( $urls[ $want ], 302 );
	exit;
}
add_action( 'template_redirect', 'yf_i18n_browser_redirect', 2 );

/**
 * Page caches (WP Rocket and friends that read this filter) keep one copy per language cookie.
 *
 * @param string[] $cookies Cookie names.
 * @return string[]
 */
function yf_i18n_cache_cookies( $cookies ) {
	$cookies   = (array) $cookies;
	$cookies[] = YF_I18N_COOKIE;
	return array_values( array_unique( $cookies ) );
}
add_filter( 'rocket_cache_dynamic_cookies', 'yf_i18n_cache_cookies' );
