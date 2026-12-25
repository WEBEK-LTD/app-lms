<?php
/**
 * Small helpers shared by every module.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Feature modules in load order (inc/modules/<name>/load.php).
 *
 * @return string[]
 */
function yf_module_order() {
	return array(
		'i18n',      // Languages: /fr/ and /ar/ addresses, translated content, hreflang data.
		'currency',  // Currencies and the switcher.
		'layout',    // Header and footer builder, global design, base templates.
		'shop',      // WooCommerce templates: shop, product, cart, account, product card.
		'delivery',  // Zones (country › city › area), delivery days and slots, checkout.
		'marketing', // Popups, flash sales, free gifts, offers.
		'sections',  // Page sections for the Yalla Editor and Elementor.
		'festive',   // Occasion decorations (Ramadan, Eid, New Year, Mother's Day…) and Flora Admin › Occasions.
		'majorelle', // The second template: its parts, sections, assets and demo.
		'seo',       // Meta, schema, sitemaps, robots, redirects.
		'auth',      // Sign-in with WhatsApp (Waabek) or email.
		'mail',      // SMTP, email templates, log.
		'campaigns', // Email marketing: audiences, lists, the email editor, scheduled sending, results.
		'demo',      // Demo content import (pages, products, zones) in three languages.
		'herbier',   // The Herbier template: its renderers, Spectrum colours, living clock, demo.
		'reviews',   // Reviews: WooCommerce product reviews and the shop's own (Flora Admin › Reviews), the Google rating.
		'app',       // The shop's phone app: store links, /app smart link, QR code, smart banner (Flora Admin › App).
		'send',      // "Send" search: what can arrive where and when (REST), and the send intent carried into checkout.
		'ruban',     // The Ruban template.
	);
}

/**
 * Is WooCommerce running?
 *
 * @return bool
 */
function yf_wc() {
	return class_exists( 'WooCommerce' );
}

/**
 * May WooCommerce's session (and cart) be started in this request?
 *
 * A REST call made without the wp_rest nonce runs signed out, even when the
 * browser is signed in. If WooCommerce's session were started then, with the
 * cookie of a signed-in customer, WooCommerce would take it for a stale
 * session and destroy it: the stored session (delivery choice, coupons, gift
 * details) deleted, the cookie expired, the cart emptied until the saved cart
 * comes back on the next page. In that case the session is left alone.
 *
 * @return bool
 */
function yf_wc_session_safe() {
	if ( ! function_exists( 'WC' ) || ! did_action( 'woocommerce_init' ) ) {
		return false;
	}
	if ( is_user_logged_in() ) {
		return true;
	}
	$name = (string) apply_filters( 'woocommerce_cookie', 'wp_woocommerce_session_' . COOKIEHASH ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce's own filter.
	if ( empty( $_COOKIE[ $name ] ) || ! is_string( $_COOKIE[ $name ] ) ) {
		return true;
	}
	$parts = explode( '||', wp_unslash( $_COOKIE[ $name ] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- only the id is read, and only compared.
	$id    = (string) $parts[0];
	// A guest's id is random ("t_…", or letters and digits in older stores); a customer's is their user id.
	return empty( $id ) || strval( (int) $id ) !== $id;
}

/**
 * The front-end icon set: Material Symbols Rounded paths (shared with the
 * Yalla theme) plus the theme's own botanical line icons.
 *
 * @return array<string,string> key => inner SVG markup for a 0 -960 960 960 viewBox.
 */
function yf_icons() {
	static $icons = null;
	if ( null === $icons ) {
		$icons = require YF_DIR . 'inc/yalla/icons.php';
		$own   = YF_DIR . 'inc/core/icons-flora.php';
		if ( is_readable( $own ) ) {
			$icons = array_merge( $icons, (array) require $own );
		}
		/**
		 * Filters the front-end icons.
		 *
		 * @param array $icons key => inner SVG markup (viewBox 0 -960 960 960).
		 */
		$icons = (array) apply_filters( 'yf_icons', $icons );
	}
	return $icons;
}

/**
 * Inline SVG icon.
 *
 * @param string $name      Icon key.
 * @param int    $size      Pixel size.
 * @param string $css_class Extra class.
 * @return string Safe HTML.
 */
function yf_icon( $name, $size = 20, $css_class = '' ) {
	$icons = yf_icons();
	if ( ! isset( $icons[ $name ] ) ) {
		return '';
	}
	return '<svg class="yf-i' . ( $css_class ? ' ' . esc_attr( $css_class ) : '' ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false">' . $icons[ $name ] . '</svg>';
}

/**
 * Echoes an icon.
 *
 * @param string $name      Icon key.
 * @param int    $size      Pixel size.
 * @param string $css_class Extra class.
 */
function yf_e_icon( $name, $size = 20, $css_class = '' ) {
	echo yf_icon( $name, $size, $css_class ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG from the icon files.
}

/**
 * Allowed tags for markup that carries icons, for wp_kses().
 *
 * @return array
 */
function yf_kses_icons() {
	$tags = wp_kses_allowed_html( 'post' );
	$tags['svg']  = array(
		'class'       => true,
		'width'       => true,
		'height'      => true,
		'viewbox'     => true,
		'fill'        => true,
		'stroke'      => true,
		'aria-hidden' => true,
		'focusable'   => true,
	);
	$tags['path'] = array(
		'd'               => true,
		'fill'            => true,
		'stroke'          => true,
		'stroke-width'    => true,
		'stroke-linecap'  => true,
		'stroke-linejoin' => true,
	);
	return $tags;
}

/**
 * Loads a template part with arguments (WordPress 5.5+ $args).
 *
 * @param string $slug Path under template-parts/, without .php.
 * @param array  $args Variables for the part ($args in the part).
 */
function yf_part( $slug, array $args = array() ) {
	/**
	 * Which part to load: the active template may replace a part with its
	 * own (see inc/modules/majorelle/).
	 *
	 * @param string $slug Path under template-parts/, without .php.
	 * @param array  $args Arguments.
	 */
	$slug = (string) apply_filters( 'yf_part_slug', $slug, $args );
	get_template_part( 'template-parts/' . $slug, null, $args );
}

/**
 * Returns a template part's output.
 *
 * @param string $slug Path under template-parts/.
 * @param array  $args Arguments.
 * @return string
 */
function yf_get_part( $slug, array $args = array() ) {
	ob_start();
	yf_part( $slug, $args );
	return (string) ob_get_clean();
}

/**
 * Theme asset URL with the theme version as cache buster handled by WordPress.
 *
 * @param string $path Path under assets/.
 * @return string
 */
function yf_asset( $path ) {
	return YF_URI . 'assets/' . ltrim( $path, '/' );
}

/**
 * Turns "Flowers for {every} moment" into escaped HTML with the braced part
 * wrapped in an accent (italic serif) span.
 *
 * @param string $text      Plain text with an optional {accent}.
 * @param string $css_class Class of the accent span.
 * @return string Escaped HTML.
 */
function yf_accent( $text, $css_class = 'yf-accent' ) {
	$text = esc_html( (string) $text );
	return (string) preg_replace( '/\{([^}]*)\}/u', '<em class="' . esc_attr( $css_class ) . '">$1</em>', $text );
}

/**
 * The site's time zone "now" as a DateTimeImmutable.
 *
 * @return DateTimeImmutable
 */
function yf_now() {
	return new DateTimeImmutable( 'now', wp_timezone() );
}

/**
 * A number in the current language's digits (Arabic keeps Western digits
 * unless the setting asks for Arabic-Indic ones).
 *
 * @param int|float $n        Number.
 * @param int       $decimals Decimals.
 * @return string
 */
function yf_num( $n, $decimals = 0 ) {
	return number_format_i18n( (float) $n, $decimals );
}

/**
 * A percentage the way the language being read writes it: "12.5%", in French
 * "12,5 %".
 *
 * @param float $n        Number.
 * @param int   $decimals Decimals.
 * @return string
 */
function yf_percent( $n, $decimals = 0 ) {
	$n = yf_num( $n, $decimals );
	return function_exists( 'yf_i18n_reads' ) && 'fr' === yf_i18n_reads() ? str_replace( '.', ',', $n ) . "\xC2\xA0%" : $n . '%';
}

/**
 * Normalises a phone number to E.164 digits with a leading "+", accepting
 * Arabic-Indic and Persian digits, spaces, dashes and a leading 00.
 *
 * @param string $raw          Phone as typed.
 * @param string $country_code Default calling code without "+", e.g. "212".
 * @return string "+212600000000" or '' when it cannot be a phone number.
 */
function yf_phone( $raw, $country_code = '' ) {
	$raw = strtr(
		(string) $raw,
		array(
			'٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9', // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing
			'۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9', // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing
		)
	);
	$plus   = 0 === strpos( ltrim( $raw ), '+' );
	$digits = preg_replace( '/\D+/', '', $raw );
	if ( '' === $digits ) {
		return '';
	}
	if ( ! $plus && 0 === strpos( $digits, '00' ) ) {
		$digits = substr( $digits, 2 );
		$plus   = true;
	}
	if ( ! $plus ) {
		$cc = preg_replace( '/\D+/', '', (string) $country_code );
		if ( '' === $cc ) {
			$cc = preg_replace( '/\D+/', '', (string) yf_opt( 'store.calling_code', '212' ) );
		}
		$digits = $cc . ltrim( $digits, '0' );
	}
	$len = strlen( $digits );
	return ( $len >= 8 && $len <= 15 ) ? '+' . $digits : '';
}

/**
 * A short-lived per-visitor rate limit.
 *
 * @param string $bucket Name, e.g. "otp:+2126…".
 * @param int    $max    Allowed hits in the window.
 * @param int    $window Seconds.
 * @return bool True when this hit is allowed.
 */
function yf_rate_ok( $bucket, $max, $window ) {
	$key  = 'yf_rl_' . md5( $bucket );
	$hits = (int) get_transient( $key );
	if ( $hits >= $max ) {
		return false;
	}
	set_transient( $key, $hits + 1, $window );
	return true;
}

/**
 * The visitor's IP address (only REMOTE_ADDR: forwarded headers are spoofable).
 *
 * @return string
 */
function yf_ip() {
	return isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
}
