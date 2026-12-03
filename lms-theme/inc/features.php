<?php
/**
 * Theme options that Yalla LMS › Settings › Theme & Store and the Customizer
 * share: both read and write these theme mods. Each getter gives the saved
 * value, or the default both screens show.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * A list kept in a theme mod as comma-separated keys (an array is accepted too).
 *
 * @param string   $name     Theme mod.
 * @param string   $fallback Default, comma-separated.
 * @param string[] $allowed  Keys allowed, in their display order.
 * @return string[]
 */
function yalla_theme_list_mod( $name, $fallback, array $allowed ) {
	$raw = get_theme_mod( $name, null );
	return yalla_theme_parse_list( null === $raw ? $fallback : $raw, $allowed );
}

/**
 * Keys from a comma-separated string or array, kept to the allowed ones, in
 * the allowed order.
 *
 * @param string|array $raw     Value.
 * @param string[]     $allowed Allowed keys.
 * @return string[]
 */
function yalla_theme_parse_list( $raw, array $allowed ) {
	$given = is_array( $raw ) ? $raw : explode( ',', (string) $raw );
	$given = array_map( 'trim', array_map( 'strval', $given ) );
	return array_values( array_intersect( $allowed, $given ) );
}

/**
 * Sanitizes a comma-separated list setting against its control's choices.
 *
 * @param mixed                $v       Value.
 * @param WP_Customize_Setting $setting Setting.
 * @return string
 */
function yalla_theme_sanitize_list( $v, $setting ) {
	$control = $setting->manager->get_control( $setting->id );
	$choices = $control && isset( $control->choices ) ? array_keys( (array) $control->choices ) : array();
	return implode( ',', yalla_theme_parse_list( $v, $choices ) );
}

/**
 * Header style: floating (inset bar, no glass or blur), solid (full-width
 * bar) or overlay (over the home hero, solid once the page scrolls).
 *
 * @return string
 */
function yalla_theme_header_style() {
	$v = (string) get_theme_mod( 'yalla_header', 'floating' );
	return in_array( $v, array( 'floating', 'solid', 'overlay' ), true ) ? $v : 'floating';
}

/**
 * Page builders whose integration is on: gutenberg (block patterns and the
 * full-width template), elementor (Yalla widgets, pages and library) and
 * yalla (Yalla Editor, the theme's own page builder).
 *
 * @return string[]
 */
function yalla_theme_builders() {
	return yalla_theme_list_mod( 'yalla_builders', 'gutenberg,elementor,yalla', array( 'gutenberg', 'elementor', 'yalla' ) );
}

/**
 * Sites that chose their page builders before Yalla Editor came get it
 * ticked once (it can be unticked again).
 */
function yalla_theme_builders_add_editor() {
	if ( get_option( 'yalla_theme_editor_added' ) ) {
		return;
	}
	update_option( 'yalla_theme_editor_added', 1 );
	$raw = get_theme_mod( 'yalla_builders', null );
	if ( null === $raw ) {
		return;
	}
	$list   = yalla_theme_parse_list( $raw, array( 'gutenberg', 'elementor', 'yalla' ) );
	$list[] = 'yalla';
	$list   = array_values( array_unique( $list ) );
	set_theme_mod( 'yalla_builders', is_array( $raw ) ? $list : implode( ',', $list ) );
}
add_action( 'after_setup_theme', 'yalla_theme_builders_add_editor', 5 );

/**
 * Is one page builder's integration on?
 *
 * @param string $builder gutenberg | elementor.
 * @return bool
 */
function yalla_theme_builder_on( $builder ) {
	return in_array( $builder, yalla_theme_builders(), true );
}

/**
 * May courses and physical products share one cart?
 *
 * @return bool
 */
function yalla_theme_one_cart() {
	return (bool) get_theme_mod( 'yalla_one_cart', true );
}

/**
 * Are "Better together" offers shown and discounted?
 *
 * @return bool
 */
function yalla_theme_offers_on() {
	return (bool) get_theme_mod( 'yalla_offers', true );
}

/**
 * Mini cart from the header cart icon: drawer, dropdown or page (the cart page only).
 *
 * @return string
 */
function yalla_theme_minicart() {
	$v = (string) get_theme_mod( 'yalla_minicart', 'drawer' );
	return in_array( $v, array( 'drawer', 'dropdown', 'page' ), true ) ? $v : 'drawer';
}

/**
 * Billing fields the checkout asks for. Phone and Company are WooCommerce's
 * own settings (WooCommerce › Settings and Customizer › WooCommerce › Checkout),
 * so they are read from there.
 *
 * @return string[] name, email, phone, country, address, city, postcode, company.
 */
function yalla_theme_checkout_fields() {
	$all  = yalla_theme_checkout_field_keys();
	$list = yalla_theme_list_mod( 'yalla_checkout_fields', 'name,email,phone,country,address,city', $all );
	if ( class_exists( 'WooCommerce' ) ) {
		$list = array_diff( $list, array( 'phone', 'company' ) );
		if ( 'hidden' !== get_option( 'woocommerce_checkout_phone_field', 'optional' ) ) {
			$list[] = 'phone';
		}
		if ( 'hidden' !== get_option( 'woocommerce_checkout_company_field', 'hidden' ) ) {
			$list[] = 'company';
		}
	}
	return array_values( array_intersect( $all, $list ) );
}

/**
 * Every checkout field the setting can turn on.
 *
 * @return string[]
 */
function yalla_theme_checkout_field_keys() {
	return array( 'name', 'email', 'phone', 'country', 'address', 'city', 'postcode', 'company' );
}

/**
 * Cash on delivery only for carts with physical products.
 *
 * @return bool
 */
function yalla_theme_cod_physical() {
	return (bool) get_theme_mod( 'yalla_cod_physical', true );
}

/**
 * Is the second currency on? Sites saved before the switch existed show it
 * when a symbol is set.
 *
 * @return bool
 */
function yalla_theme_second_on() {
	$on = get_theme_mod( 'yalla_second_on', null );
	if ( null === $on ) {
		return '' !== trim( (string) get_theme_mod( 'yalla_second_currency', '' ) );
	}
	return (bool) $on;
}

/**
 * Languages the built-in switcher offers: key => [locale, native name, short code].
 *
 * @return array<string,array{0:string,1:string,2:string}>
 */
function yalla_theme_language_table() {
	return array(
		'en' => array( 'en_US', 'English', 'EN' ),
		'ar' => array( 'ar', 'العربية', 'AR' ),
		'tr' => array( 'tr_TR', 'Türkçe', 'TR' ),
		'fr' => array( 'fr_FR', 'Français', 'FR' ),
	);
}

/**
 * Site languages chosen for the built-in switcher.
 *
 * @return string[] en, ar, tr, fr.
 */
function yalla_theme_site_languages() {
	return yalla_theme_list_mod( 'yalla_languages', 'en,ar', array_keys( yalla_theme_language_table() ) );
}

/**
 * Does Arabic use the right-to-left layout?
 *
 * @return bool
 */
function yalla_theme_arabic_rtl() {
	return (bool) get_theme_mod( 'yalla_rtl', true );
}

/**
 * Translation plugins the theme works with: wpml, polylang, translatepress.
 *
 * @return string[]
 */
function yalla_theme_translation_plugins() {
	return yalla_theme_list_mod( 'yalla_translation', 'wpml,polylang', array( 'wpml', 'polylang', 'translatepress' ) );
}
