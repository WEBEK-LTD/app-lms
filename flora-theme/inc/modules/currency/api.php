<?php
/**
 * Currencies: the list, the visitor's choice, conversion and formatting.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Module defaults. Two common currencies for visitors to Marrakech, off until
 * the shop checks the rates.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_currency_defaults( $d ) {
	return array_merge(
		$d,
		array(
			'currency.list'            => array(
				array(
					'code'     => 'EUR',
					'symbol'   => '€',
					'rate'     => 0.092,
					'decimals' => '2',
					'rounding' => 'none',
					'position' => 'right_space',
					'enabled'  => false,
				),
				array(
					'code'     => 'USD',
					'symbol'   => '$',
					'rate'     => 0.1,
					'decimals' => '2',
					'rounding' => 'none',
					'position' => 'left',
					'enabled'  => false,
				),
			),
			'currency.pay_in'          => 'selected',
			'currency.geo'             => false,
			'currency.show_switcher'   => true,
			'currency.switcher_style'  => 'dropdown',
			'currency.lang_en'         => '',
			'currency.lang_fr'         => '',
			'currency.lang_ar'         => '',
		)
	);
}
add_filter( 'yf_defaults', 'yf_currency_defaults' );

/**
 * Rounding choices.
 *
 * @return array<string,string>
 */
function yf_currency_roundings() {
	return array(
		'none' => __( 'Exact', 'yalla-flora' ),
		'0.5'  => __( 'Up to the next .50', 'yalla-flora' ),
		'1'    => __( 'Up to a whole number', 'yalla-flora' ),
		'5'    => __( 'Up to the next 5', 'yalla-flora' ),
		'9'    => __( 'Ending in 9 (9.99 / 49)', 'yalla-flora' ),
	);
}

/**
 * Symbol positions (WooCommerce's names).
 *
 * @return array<string,string>
 */
function yf_currency_positions() {
	return array(
		'left'        => __( '€10', 'yalla-flora' ),
		'right'       => __( '10€', 'yalla-flora' ),
		'left_space'  => __( '€ 10', 'yalla-flora' ),
		'right_space' => __( '10 €', 'yalla-flora' ),
	);
}

/**
 * The shop's own currency (WooCommerce › Settings › Currency), never filtered.
 *
 * @return string
 */
function yf_currency_base() {
	static $b = null;
	if ( null === $b ) {
		$b = strtoupper( (string) get_option( 'woocommerce_currency', 'MAD' ) );
		$b = '' !== $b ? $b : 'MAD';
	}
	return $b;
}

/**
 * Every currency on offer, base first: code => {code, symbol, rate, decimals, position, rounding, base}.
 *
 * @return array<string,array>
 */
function yf_currencies() {
	static $out = null, $building = false;
	if ( null !== $out ) {
		return $out;
	}
	if ( $building ) {
		return array();
	}
	$building = true;
	$base     = yf_currency_base();
	$symbols  = function_exists( 'get_woocommerce_currency_symbols' ) ? (array) get_woocommerce_currency_symbols() : array();
	$sym      = function ( $code ) use ( $symbols ) {
		return isset( $symbols[ $code ] ) ? html_entity_decode( (string) $symbols[ $code ], ENT_QUOTES, 'UTF-8' ) : $code;
	};
	$list     = array(
		$base => array(
			'code'     => $base,
			'symbol'   => $sym( $base ),
			'rate'     => 1.0,
			'decimals' => max( 0, (int) get_option( 'woocommerce_price_num_decimals', 2 ) ),
			'position' => (string) get_option( 'woocommerce_currency_pos', 'left' ),
			'rounding' => 'none',
			'base'     => true,
		),
	);
	foreach ( (array) yf_opt( 'currency.list', array() ) as $row ) {
		if ( ! is_array( $row ) || empty( $row['enabled'] ) ) {
			continue;
		}
		$code = strtoupper( preg_replace( '/[^A-Za-z]/', '', (string) ( isset( $row['code'] ) ? $row['code'] : '' ) ) );
		$rate = (float) str_replace( ',', '.', (string) ( isset( $row['rate'] ) ? $row['rate'] : 0 ) );
		if ( 3 !== strlen( $code ) || $code === $base || $rate <= 0 || isset( $list[ $code ] ) ) {
			continue;
		}
		$symbol        = trim( wp_strip_all_tags( (string) ( isset( $row['symbol'] ) ? $row['symbol'] : '' ) ) );
		$rounding      = isset( $row['rounding'] ) ? (string) $row['rounding'] : 'none';
		$position      = isset( $row['position'] ) ? (string) $row['position'] : 'left';
		$list[ $code ] = array(
			'code'     => $code,
			'symbol'   => '' !== $symbol ? $symbol : $sym( $code ),
			'rate'     => $rate,
			'decimals' => min( 4, max( 0, (int) ( isset( $row['decimals'] ) ? $row['decimals'] : 2 ) ) ),
			'position' => isset( yf_currency_positions()[ $position ] ) ? $position : 'left',
			'rounding' => isset( yf_currency_roundings()[ $rounding ] ) ? $rounding : 'none',
			'base'     => false,
		);
	}
	/**
	 * Filters the currencies on offer (base first).
	 *
	 * @param array $list code => definition.
	 */
	$out      = (array) apply_filters( 'yf_currencies', $list );
	$building = false;
	return $out;
}

/**
 * Do currencies apply to this request (front-end pages, the shop's AJAX and
 * REST calls made by the front)? wp-admin, cron and WP-CLI stay in the base currency.
 *
 * @return bool
 */
function yf_currency_scope() {
	if ( function_exists( 'yf_i18n_scope' ) ) {
		return yf_i18n_scope();
	}
	static $s = null;
	if ( null === $s ) {
		$ref_admin = 0 === strpos( (string) wp_get_raw_referer(), admin_url() );
		if ( ( defined( 'WP_CLI' ) && WP_CLI ) || wp_doing_cron() ) {
			$s = false;
		} elseif ( wp_doing_ajax() ) {
			$s = ! $ref_admin;
		} elseif ( is_admin() ) {
			$s = false;
		} else {
			$s = ! ( $ref_admin && ( defined( 'REST_REQUEST' ) || false !== strpos( isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '', '/' . rest_get_url_prefix() . '/' ) ) );
		}
	}
	return $s;
}

/**
 * Where the current currency came from: query, cookie, session, lang, geo, base.
 *
 * @param string|null $set Internal.
 * @return string
 */
function yf_currency_source( $set = null ) {
	static $src = 'base';
	if ( null !== $set ) {
		$src = (string) $set;
	}
	return $src;
}

/**
 * The visitor's currency code.
 *
 * @return string
 */
function yf_currency() {
	static $final = null;
	if ( null !== $final ) {
		return $final;
	}
	list( $code, $src ) = yf_currency_detect();
	yf_currency_source( $src );
	if ( did_action( 'wp_loaded' ) ) {
		$final = $code;
	}
	return $code;
}

/**
 * Works out the visitor's currency: ?currency=, then their saved choice
 * (cookie, WooCommerce session), then the language's currency, then their
 * country (when switched on), then the base.
 *
 * @return array{0:string,1:string} Code and source.
 */
function yf_currency_detect() {
	$base = yf_currency_base();
	$list = yf_currencies();
	if ( count( $list ) < 2 || ! yf_currency_scope() ) {
		return array( $base, 'base' );
	}
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a display choice in a link, validated against the list.
	if ( isset( $_GET['currency'] ) && is_string( $_GET['currency'] ) ) {
		$q = strtoupper( sanitize_key( wp_unslash( $_GET['currency'] ) ) );
		if ( isset( $list[ $q ] ) ) {
			return array( $q, 'query' );
		}
	}
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	if ( isset( $_COOKIE[ YF_CUR_COOKIE ] ) ) {
		$c = strtoupper( sanitize_key( wp_unslash( $_COOKIE[ YF_CUR_COOKIE ] ) ) );
		if ( isset( $list[ $c ] ) ) {
			return array( $c, 'cookie' );
		}
	}
	if ( did_action( 'woocommerce_init' ) && function_exists( 'WC' ) && isset( WC()->session ) && is_object( WC()->session ) ) {
		$s = strtoupper( (string) WC()->session->get( 'yf_cur_choice', '' ) );
		if ( '' !== $s && isset( $list[ $s ] ) ) {
			return array( $s, 'session' );
		}
	}
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : 'en';
	$l    = strtoupper( (string) yf_opt( 'currency.lang_' . $lang, '' ) );
	if ( '' !== $l && isset( $list[ $l ] ) ) {
		return array( $l, 'lang' );
	}
	if ( yf_on( 'currency.geo' ) ) {
		$g = yf_currency_from_country( yf_currency_country() );
		if ( '' !== $g && isset( $list[ $g ] ) ) {
			return array( $g, 'geo' );
		}
	}
	return array( $base, 'base' );
}

/**
 * The visitor's country without calling any outside service: a signed-in
 * customer's billing country, else what the server or CDN tells
 * (Cloudflare and similar headers, WooCommerce's MaxMind database when set up).
 *
 * @return string ISO code or ''.
 */
function yf_currency_country() {
	static $c = null;
	if ( null !== $c ) {
		return $c;
	}
	$c = '';
	if ( did_action( 'woocommerce_init' ) && function_exists( 'WC' ) && isset( WC()->customer ) && is_object( WC()->customer ) && is_user_logged_in() ) {
		$c = (string) WC()->customer->get_billing_country();
	}
	if ( '' === $c && class_exists( 'WC_Geolocation' ) ) {
		$geo = WC_Geolocation::geolocate_ip( '', false, false );
		$c   = is_array( $geo ) && ! empty( $geo['country'] ) ? (string) $geo['country'] : '';
	}
	$c = strtoupper( $c );
	return $c;
}

/**
 * The usual currency of a country.
 *
 * @param string $country ISO code.
 * @return string Currency code or ''.
 */
function yf_currency_from_country( $country ) {
	$map = array(
		'US' => 'USD',
		'GB' => 'GBP',
		'CA' => 'CAD',
		'CH' => 'CHF',
		'AE' => 'AED',
		'SA' => 'SAR',
		'QA' => 'QAR',
		'KW' => 'KWD',
		'AU' => 'AUD',
		'JP' => 'JPY',
		'CN' => 'CNY',
		'TR' => 'TRY',
		'DZ' => 'DZD',
		'TN' => 'TND',
		'EG' => 'EGP',
		'SE' => 'SEK',
		'NO' => 'NOK',
		'DK' => 'DKK',
	);
	foreach ( array( 'AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES', 'MC', 'AD', 'SM', 'VA', 'ME', 'XK', 'BG' ) as $eu ) {
		$map[ $eu ] = 'EUR';
	}
	/**
	 * Filters the country → currency map used by auto-detection.
	 *
	 * @param array $map ISO country => currency code.
	 */
	$map = (array) apply_filters( 'yf_currency_country_map', $map );
	return isset( $map[ $country ] ) ? (string) $map[ $country ] : '';
}

/**
 * Rounds a converted price the way the shop chose.
 *
 * @param float  $v        Amount.
 * @param string $mode     none|0.5|1|5|9.
 * @param int    $decimals Decimals.
 * @return float
 */
function yf_currency_round( $v, $mode, $decimals ) {
	$v = (float) $v;
	if ( $v <= 0 ) {
		return round( $v, $decimals );
	}
	$e = 1e-9;
	switch ( (string) $mode ) {
		case '0.5':
			$v = ceil( $v * 2 - $e ) / 2;
			break;
		case '1':
			$v = ceil( $v - $e );
			break;
		case '5':
			$v = ceil( $v / 5 - $e ) * 5;
			break;
		case '9':
			if ( $decimals > 0 ) {
				$v = ceil( $v - $e ) - 0.01; // 41.30 → 41.99.
			} else {
				$c = (int) ceil( $v - $e );
				$v = $c + ( ( 9 - $c % 10 ) + 10 ) % 10; // 412 → 419.
			}
			break;
	}
	return round( $v, $decimals );
}

/**
 * Base amount → another currency (rounded to that currency's decimals).
 *
 * @param float|string $amount_in_base Amount in the base currency.
 * @param string|null  $to             Currency; the visitor's when null.
 * @return float
 */
function yf_convert( $amount_in_base, $to = null ) {
	$to   = null === $to ? yf_currency() : strtoupper( (string) $to );
	$list = yf_currencies();
	if ( ! isset( $list[ $to ] ) ) {
		return (float) $amount_in_base;
	}
	return round( (float) $amount_in_base * $list[ $to ]['rate'], $list[ $to ]['decimals'] );
}

/**
 * A product price in a currency: converted, then rounded the shop's way.
 *
 * @param float|string $amount_in_base Price in the base currency.
 * @param string|null  $to             Currency; the visitor's when null.
 * @return float
 */
function yf_currency_price( $amount_in_base, $to = null ) {
	$to   = null === $to ? yf_currency() : strtoupper( (string) $to );
	$list = yf_currencies();
	if ( ! isset( $list[ $to ] ) || ! empty( $list[ $to ]['base'] ) ) {
		return (float) $amount_in_base;
	}
	$c = $list[ $to ];
	return yf_currency_round( (float) $amount_in_base * $c['rate'], $c['rounding'], $c['decimals'] );
}

/**
 * An amount in a currency back to the base currency (not rounded: for
 * comparisons such as "free delivery over 500 MAD" against a cart total).
 *
 * @param float|string $amount Amount.
 * @param string|null  $from   Its currency; the visitor's when null.
 * @return float
 */
function yf_currency_to_base( $amount, $from = null ) {
	$from = null === $from ? yf_currency() : strtoupper( (string) $from );
	$list = yf_currencies();
	if ( ! isset( $list[ $from ] ) || $list[ $from ]['rate'] <= 0 ) {
		return (float) $amount;
	}
	return round( (float) $amount / $list[ $from ]['rate'], 6 );
}

/**
 * WooCommerce price format for a symbol position.
 *
 * @param string $position left|right|left_space|right_space.
 * @return string
 */
function yf_currency_format( $position ) {
	switch ( $position ) {
		case 'right':
			return '%2$s%1$s';
		case 'left_space':
			return '%1$s&nbsp;%2$s';
		case 'right_space':
			return '%2$s&nbsp;%1$s';
		default:
			return '%1$s%2$s';
	}
}

/**
 * HTML price in the visitor's currency for an amount in the base currency.
 *
 * @param float|string $amount_in_base Amount in the base currency.
 * @param array        $args           wc_price() arguments (currency to force one).
 * @return string HTML.
 */
function yf_money( $amount_in_base, $args = array() ) {
	$args = (array) $args;
	$code = ! empty( $args['currency'] ) ? strtoupper( (string) $args['currency'] ) : yf_currency();
	$list = yf_currencies();
	$c    = isset( $list[ $code ] ) ? $list[ $code ] : reset( $list );
	$code = $c ? $c['code'] : yf_currency_base();
	$v    = yf_convert( $amount_in_base, $code );
	if ( function_exists( 'wc_price' ) ) {
		return wc_price(
			$v,
			array_merge(
				array(
					'currency'     => $code,
					'decimals'     => $c ? $c['decimals'] : 2,
					'price_format' => yf_currency_format( $c ? $c['position'] : 'left' ),
				),
				$args,
				array( 'currency' => $code )
			)
		);
	}
	$num = number_format_i18n( $v, $c ? $c['decimals'] : 2 );
	$sym = $c ? $c['symbol'] : $code;
	return '<span class="yf-price">' . esc_html( sprintf( str_replace( '&nbsp;', "\xc2\xa0", yf_currency_format( $c ? $c['position'] : 'left' ) ), $sym, $num ) ) . '</span>';
}

/**
 * Saves the visitor's choice and keeps WooCommerce's session and cart in step.
 */
function yf_currency_persist() {
	if ( count( yf_currencies() ) < 2 || ! yf_currency_scope() ) {
		return;
	}
	$code = yf_currency();
	if ( 'query' === yf_currency_source() ) {
		$ck = isset( $_COOKIE[ YF_CUR_COOKIE ] ) ? strtoupper( sanitize_key( wp_unslash( $_COOKIE[ YF_CUR_COOKIE ] ) ) ) : '';
		if ( $ck !== $code && ! headers_sent() ) {
			setcookie(
				YF_CUR_COOKIE,
				$code,
				array(
					'expires'  => time() + YEAR_IN_SECONDS,
					'path'     => defined( 'COOKIEPATH' ) && COOKIEPATH ? COOKIEPATH : '/',
					'domain'   => defined( 'COOKIE_DOMAIN' ) && COOKIE_DOMAIN ? COOKIE_DOMAIN : '',
					'secure'   => is_ssl(),
					'httponly' => true,
					'samesite' => 'Lax',
				)
			);
			$_COOKIE[ YF_CUR_COOKIE ] = $code;
		}
	}
	if ( function_exists( 'WC' ) && isset( WC()->session ) && is_object( WC()->session ) ) {
		if ( in_array( yf_currency_source(), array( 'query', 'cookie' ), true ) && WC()->session->get( 'yf_cur_choice' ) !== $code ) {
			WC()->session->set( 'yf_cur_choice', $code );
		}
		if ( WC()->session->get( 'yf_cur' ) !== $code ) {
			WC()->session->set( 'yf_cur', $code );
			$GLOBALS['yf_currency_changed'] = true;
		}
	}
}
add_action( 'wp_loaded', 'yf_currency_persist', 1 );

/**
 * After a change of currency, the cart totals stored in the session are
 * recalculated in the new one (mini cart, fragments, checkout).
 */
function yf_currency_recalc_cart() {
	if ( empty( $GLOBALS['yf_currency_changed'] ) || ! function_exists( 'WC' ) || ! isset( WC()->cart ) || ! is_object( WC()->cart ) ) {
		return;
	}
	if ( ! WC()->cart->is_empty() ) {
		WC()->cart->calculate_totals();
	}
}
add_action( 'wp_loaded', 'yf_currency_recalc_cart', 30 );

/**
 * Page caches: a page drawn in a currency chosen by cookie, session or
 * country must not be stored for everyone.
 */
function yf_currency_cache_guard() {
	if ( count( yf_currencies() ) < 2 || ! yf_currency_scope() ) {
		return;
	}
	if ( ! headers_sent() ) {
		header( 'Vary: Cookie', false );
	}
	if ( in_array( yf_currency_source(), array( 'cookie', 'session', 'geo' ), true ) || yf_on( 'currency.geo' ) ) {
		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true );
		}
	}
}
add_action( 'template_redirect', 'yf_currency_cache_guard', 0 );

/**
 * WP Rocket (and caches reading this filter) keep one copy per currency cookie.
 *
 * @param string[] $cookies Cookie names.
 * @return string[]
 */
function yf_currency_cache_cookies( $cookies ) {
	$cookies   = (array) $cookies;
	$cookies[] = YF_CUR_COOKIE;
	return array_values( array_unique( $cookies ) );
}
add_filter( 'rocket_cache_dynamic_cookies', 'yf_currency_cache_cookies' );
