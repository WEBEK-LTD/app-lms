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
		yf_i18n_direction( determine_locale() ); // In the admin that is the user's own language, not the site's.
	}
	return true;
}

/* ------------------------------------------------------------ dates */

/**
 * The language words are written in right now: the visitor's on the shop, the
 * reader's own in the admin, and the one yf_switch_lang() chose in between.
 * yf_lang() alone does not tell: in the admin it stays the shop's main language.
 *
 * @return string Two letters.
 */
function yf_i18n_reads() {
	return yf_i18n_scope() || yf_i18n_switched() ? yf_lang() : substr( (string) determine_locale(), 0, 2 );
}

/**
 * Month and weekday names in the theme's own translations.
 *
 * @return array{F:string[],M:string[],l:string[],D:string[],a:string[],A:string[]}
 */
function yf_i18n_date_names() {
	return array(
		'F' => array( __( 'January', 'yalla-flora' ), __( 'February', 'yalla-flora' ), __( 'March', 'yalla-flora' ), __( 'April', 'yalla-flora' ), __( 'May', 'yalla-flora' ), __( 'June', 'yalla-flora' ), __( 'July', 'yalla-flora' ), __( 'August', 'yalla-flora' ), __( 'September', 'yalla-flora' ), __( 'October', 'yalla-flora' ), __( 'November', 'yalla-flora' ), __( 'December', 'yalla-flora' ) ),
		'M' => array( __( 'Jan', 'yalla-flora' ), __( 'Feb', 'yalla-flora' ), __( 'Mar', 'yalla-flora' ), __( 'Apr', 'yalla-flora' ), __( 'May', 'yalla-flora' ), __( 'Jun', 'yalla-flora' ), __( 'Jul', 'yalla-flora' ), __( 'Aug', 'yalla-flora' ), __( 'Sep', 'yalla-flora' ), __( 'Oct', 'yalla-flora' ), __( 'Nov', 'yalla-flora' ), __( 'Dec', 'yalla-flora' ) ),
		'l' => array( __( 'Sunday', 'yalla-flora' ), __( 'Monday', 'yalla-flora' ), __( 'Tuesday', 'yalla-flora' ), __( 'Wednesday', 'yalla-flora' ), __( 'Thursday', 'yalla-flora' ), __( 'Friday', 'yalla-flora' ), __( 'Saturday', 'yalla-flora' ) ),
		'D' => array( __( 'Sun', 'yalla-flora' ), __( 'Mon', 'yalla-flora' ), __( 'Tue', 'yalla-flora' ), __( 'Wed', 'yalla-flora' ), __( 'Thu', 'yalla-flora' ), __( 'Fri', 'yalla-flora' ), __( 'Sat', 'yalla-flora' ) ),
		'a' => array( _x( 'am', 'before noon', 'yalla-flora' ), _x( 'pm', 'after noon', 'yalla-flora' ) ),
		'A' => array( _x( 'AM', 'before noon', 'yalla-flora' ), _x( 'PM', 'after noon', 'yalla-flora' ) ),
	);
}

/**
 * Dates in the reader's language without WordPress's language packs: when
 * a visitor or an admin reads French or Arabic and WordPress itself has no
 * translation of its month names, every wp_date() / date_i18n() (delivery
 * day, receipts, account, emails) spells months, weekdays and the halves of
 * the day with the theme's translations. With a language pack installed
 * WordPress's own names are kept. French reads the hours up to 24 and has
 * a "1er" of the month.
 *
 * @param string            $date   Formatted date.
 * @param string            $format Format.
 * @param int               $ts     Timestamp.
 * @param DateTimeZone|null $tz     Time zone.
 * @return string
 */
function yf_i18n_wp_date( $date, $format, $ts, $tz ) {
	static $busy = false;
	if ( $busy || ! preg_match( '/(?<!\\\\)[FMlDaA]/', (string) $format ) ) {
		return $date;
	}
	$lang = yf_i18n_reads();
	if ( 'fr' !== $lang && 'ar' !== $lang ) {
		return $date;
	}
	// "December 11, 2026" is English word order: French and Arabic put the day
	// first, also inside a longer format ("F j, Y · H:i"); the English ordinal
	// suffix (S) goes. strtr() tries the longest pattern first.
	$order  = array(
		'F jS, Y' => 'j F Y',
		'F j, Y'  => 'j F Y',
		'M jS, Y' => 'j M Y',
		'M j, Y'  => 'j M Y',
		'F jS'    => 'j F',
		'F j'     => 'j F',
		'M jS'    => 'j M',
		'M j'     => 'j M',
	);
	if ( 'fr' === $lang ) {
		$order += array(
			'g:i a' => 'H:i',
			'g:i A' => 'H:i',
			'h:i a' => 'H:i',
			'h:i A' => 'H:i',
			'g:ia'  => 'H:i',
			'g:iA'  => 'H:i',
		);
	}
	$format = strtr( (string) $format, $order );
	try {
		$dt = ( new DateTimeImmutable( '@' . (int) $ts ) )->setTimezone( $tz instanceof DateTimeZone ? $tz : wp_timezone() );
	} catch ( Exception $e ) {
		return $date;
	}
	if ( 'fr' === $lang && '1' === $dt->format( 'j' ) ) {
		$format = (string) preg_replace( '/(?<!\\\\)j(?= [FM])/', 'j\\\\e\\\\r', $format ); // Le 1er janvier.
	}
	if ( 'January' !== __( 'January' ) ) { // phpcs:ignore WordPress.WP.I18n.MissingArgDomain -- WordPress's own string: is its language pack loaded?
		$busy = true;
		$date = wp_date( $format, (int) $ts, $tz instanceof DateTimeZone ? $tz : null );
		$busy = false;
		return $date;
	}
	$names = yf_i18n_date_names();
	$out = '';
	$len = strlen( (string) $format );
	for ( $i = 0; $i < $len; $i++ ) {
		$c = $format[ $i ];
		if ( '\\' === $c && $i + 1 < $len ) {
			$out .= $c . $format[ ++$i ];
			continue;
		}
		if ( 'F' === $c || 'M' === $c ) {
			$out .= addcslashes( $names[ $c ][ (int) $dt->format( 'n' ) - 1 ], '\\A..Za..z' );
		} elseif ( 'l' === $c || 'D' === $c ) {
			$out .= addcslashes( $names[ $c ][ (int) $dt->format( 'w' ) ], '\\A..Za..z' );
		} elseif ( 'a' === $c || 'A' === $c ) {
			$out .= addcslashes( $names[ $c ][ (int) $dt->format( 'G' ) < 12 ? 0 : 1 ], '\\A..Za..z' );
		} else {
			$out .= $c;
		}
	}
	$busy = true;
	$date = wp_date( $out, (int) $ts, $tz instanceof DateTimeZone ? $tz : null );
	$busy = false;
	return $date;
}
add_filter( 'wp_date', 'yf_i18n_wp_date', 10, 4 );

/**
 * "5 minutes", "2 days": how long, in the reader's language, where WordPress
 * has no language pack of its own to say it.
 *
 * @param string $since What WordPress says.
 * @param int    $diff  Seconds.
 * @return string
 */
function yf_i18n_time_diff( $since, $diff ) {
	$lang = yf_i18n_reads();
	if ( ( 'fr' !== $lang && 'ar' !== $lang ) || 'January' !== __( 'January' ) ) { // phpcs:ignore WordPress.WP.I18n.MissingArgDomain -- WordPress's own string: is its language pack loaded?
		return $since;
	}
	$diff = max( 1, (int) $diff );
	foreach ( array( YEAR_IN_SECONDS, MONTH_IN_SECONDS, WEEK_IN_SECONDS, DAY_IN_SECONDS, HOUR_IN_SECONDS, MINUTE_IN_SECONDS, 1 ) as $i => $unit ) {
		if ( $diff >= $unit ) {
			break;
		}
	}
	$n = max( 1, (int) round( $diff / $unit ) );
	switch ( $i ) {
		case 0:
			/* translators: %s: number */
			$says = _n( '%s year', '%s years', $n, 'yalla-flora' );
			break;
		case 1:
			/* translators: %s: number */
			$says = _n( '%s month', '%s months', $n, 'yalla-flora' );
			break;
		case 2:
			/* translators: %s: number */
			$says = _n( '%s week', '%s weeks', $n, 'yalla-flora' );
			break;
		case 3:
			/* translators: %s: number */
			$says = _n( '%s day', '%s days', $n, 'yalla-flora' );
			break;
		case 4:
			/* translators: %s: number */
			$says = _n( '%s hour', '%s hours', $n, 'yalla-flora' );
			break;
		case 5:
			/* translators: %s: number */
			$says = _n( '%s minute', '%s minutes', $n, 'yalla-flora' );
			break;
		default:
			/* translators: %s: number */
			$says = _n( '%s second', '%s seconds', $n, 'yalla-flora' );
	}
	return sprintf( $says, $n );
}
add_filter( 'human_time_diff', 'yf_i18n_time_diff', 10, 2 );

/* ------------------------------------------------ WooCommerce's own words */

/**
 * The theme carries French and Arabic for the WooCommerce strings customers
 * read (emails, receipt totals, basket, coupon and checkout notices, the
 * product review form) in its own domain, yalla-flora-wc
 * (languages/woocommerce-{locale}.mo). It follows the theme's domain:
 * loaded with it in the same locale, dropped in English.
 *
 * @param string $domain Text domain being loaded.
 * @param string $mofile File.
 */
function yf_i18n_wc_domain_load( $domain, $mofile ) {
	static $busy = false;
	if ( 'yalla-flora' !== $domain || $busy ) {
		return;
	}
	$locale = basename( (string) $mofile, '.mo' );
	if ( preg_match( '/^(herbier|ruban)-/', $locale ) ) {
		return; // A template's own strings (languages/<template>-<locale>.mo).
	}
	$locale = (string) preg_replace( '/^yalla-flora-/', '', $locale );
	$busy   = true;
	unload_textdomain( 'yalla-flora-wc' );
	$file = YF_DIR . 'languages/woocommerce-' . $locale . '.mo';
	if ( is_readable( $file ) ) {
		load_textdomain( 'yalla-flora-wc', $file );
	}
	$busy = false;
}
add_action( 'load_textdomain', 'yf_i18n_wc_domain_load', 10, 2 );

/**
 * Is a WooCommerce string still in English where the visitor reads another language?
 *
 * @param string $translation Translation.
 * @param string $text        Original.
 * @return bool
 */
function yf_i18n_wc_needs( $translation, $text ) {
	return $translation === $text && is_textdomain_loaded( 'yalla-flora-wc' ) && 'en' !== yf_lang();
}

/**
 * WooCommerce string with no translation from its own language pack.
 *
 * @param string $translation Translation.
 * @param string $text        Original.
 * @return string
 */
function yf_i18n_wc_gettext( $translation, $text ) {
	return yf_i18n_wc_needs( $translation, $text ) ? translate( $text, 'yalla-flora-wc' ) : $translation; // phpcs:ignore WordPress.WP.I18n -- the theme's translation of WooCommerce's own string.
}
add_filter( 'gettext_woocommerce', 'yf_i18n_wc_gettext', 20, 2 );

/**
 * Same, with a context.
 *
 * @param string $translation Translation.
 * @param string $text        Original.
 * @param string $context     Context.
 * @return string
 */
function yf_i18n_wc_gettext_ctx( $translation, $text, $context ) {
	return yf_i18n_wc_needs( $translation, $text ) ? translate_with_gettext_context( $text, $context, 'yalla-flora-wc' ) : $translation; // phpcs:ignore WordPress.WP.I18n
}
add_filter( 'gettext_with_context_woocommerce', 'yf_i18n_wc_gettext_ctx', 20, 3 );

/**
 * Same, singular/plural.
 *
 * @param string $translation Translation.
 * @param string $single      Singular.
 * @param string $plural      Plural.
 * @param int    $number      Number.
 * @return string
 */
function yf_i18n_wc_ngettext( $translation, $single, $plural, $number ) {
	if ( ( $translation !== $single && $translation !== $plural ) || ! is_textdomain_loaded( 'yalla-flora-wc' ) || 'en' === yf_lang() ) {
		return $translation;
	}
	return _n( $single, $plural, $number, 'yalla-flora-wc' ); // phpcs:ignore WordPress.WP.I18n
}
add_filter( 'ngettext_woocommerce', 'yf_i18n_wc_ngettext', 20, 4 );

/**
 * WordPress's own words that customers read in WooCommerce's review form
 * (the email note, the required-fields note, the cookies consent, "Cancel
 * reply"), from the same catalogue while WordPress's language pack for the
 * visitor's language is missing. Only these few strings are looked up.
 *
 * @param string $translation Translation.
 * @param string $text        Original.
 * @return string
 */
function yf_i18n_core_gettext( $translation, $text ) {
	static $words = array(
		'Your email address will not be published.' => true,
		'Required fields are marked %s'             => true,
		'Save my name, email, and website in this browser for the next time I comment.' => true,
		'Cancel reply'                              => true,
	);
	if ( ! isset( $words[ $text ] ) || ! yf_i18n_wc_needs( $translation, $text ) ) {
		return $translation;
	}
	return translate( $text, 'yalla-flora-wc' ); // phpcs:ignore WordPress.WP.I18n -- the theme's translation of WordPress's own string.
}
add_filter( 'gettext_default', 'yf_i18n_core_gettext', 20, 2 );

/* ------------------------------------------------------ payment methods */

/**
 * An order keeps its payment method's title as the shop wrote it (not in
 * the language of the visitor who placed it), so the admin and later
 * emails read it in their own language.
 *
 * @param WC_Order $order Order being created.
 */
function yf_i18n_order_gateway_title( $order ) {
	if ( ! $order instanceof WC_Order || ! function_exists( 'WC' ) || ! WC()->payment_gateways() ) {
		return;
	}
	$all = WC()->payment_gateways()->payment_gateways();
	$id  = $order->get_payment_method();
	if ( isset( $all[ $id ] ) && is_object( $all[ $id ] ) && '' !== (string) $all[ $id ]->title ) {
		$order->set_payment_method_title( (string) $all[ $id ]->title );
	}
}
add_action( 'woocommerce_checkout_create_order', 'yf_i18n_order_gateway_title', 1 );

/**
 * A payment method's title or description still as WooCommerce or the demo
 * wrote it, in the reader's language. Text the shop wrote itself stays.
 *
 * @param string $text Title or description.
 * @return string
 */
function yf_i18n_gateway_text( $text ) {
	if ( 'en' === yf_lang() || ! is_string( $text ) || '' === $text ) {
		return $text;
	}
	$theme = array(
		'Cash on delivery'                                 => __( 'Cash on delivery', 'yalla-flora' ),
		'Pay the courier in cash when the flowers arrive.' => __( 'Pay the courier in cash when the flowers arrive.', 'yalla-flora' ),
	);
	if ( isset( $theme[ $text ] ) ) {
		return $theme[ $text ];
	}
	if ( in_array( $text, array( 'Cash on Delivery', 'Pay with cash upon delivery.', 'Direct bank transfer' ), true ) ) {
		$t = translate( 'Cash on Delivery' === $text ? 'Cash on delivery' : $text, 'woocommerce' ); // phpcs:ignore WordPress.WP.I18n -- WooCommerce's own default text.
		return $t;
	}
	return $text;
}
add_filter( 'woocommerce_gateway_title', 'yf_i18n_gateway_text', 20 );
add_filter( 'woocommerce_gateway_description', 'yf_i18n_gateway_text', 20 );
add_filter( 'woocommerce_order_get_payment_method_title', 'yf_i18n_gateway_text', 20 );

/**
 * A payment method's instructions (printed on the receipt and in the
 * customer email, with no filter of their own) in the reader's language,
 * as the title and description are. Set just before they print; English
 * gets the shop's text back, so the admin email that follows reads it.
 */
function yf_i18n_gateway_instructions() {
	static $orig = array();
	if ( ! function_exists( 'WC' ) || ! WC()->payment_gateways() ) {
		return;
	}
	foreach ( (array) WC()->payment_gateways()->payment_gateways() as $id => $g ) {
		if ( ! is_object( $g ) || ! isset( $g->instructions ) || ! is_string( $g->instructions ) ) {
			continue;
		}
		if ( ! isset( $orig[ $id ] ) ) {
			$orig[ $id ] = $g->instructions;
		}
		$g->instructions = (string) yf_i18n_gateway_text( $orig[ $id ] );
	}
}
add_action( 'woocommerce_email_before_order_table', 'yf_i18n_gateway_instructions', 1 );

/**
 * Hooks the same just before each payment method's receipt text.
 */
function yf_i18n_gateway_instructions_hooks() {
	if ( ! function_exists( 'WC' ) || ! WC()->payment_gateways() ) {
		return;
	}
	foreach ( array_keys( (array) WC()->payment_gateways()->payment_gateways() ) as $id ) {
		add_action( 'woocommerce_thankyou_' . $id, 'yf_i18n_gateway_instructions', 1 );
	}
}
add_action( 'wp', 'yf_i18n_gateway_instructions_hooks' );
