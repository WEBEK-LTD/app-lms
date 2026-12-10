<?php
/**
 * String overrides: any text of the theme or of WooCommerce, replaced per
 * language from Flora Admin › Languages › Strings (yf_data( 'strings' )),
 * and product attribute labels per language (yf_data( 'i18n_attrs' )).
 *
 * Stored as a list of rows:
 *   [ 'domain' => 'yalla-flora'|'woocommerce', 'text' => 'Add to cart', 'context' => '', 'tr' => [ 'en' => …, 'fr' => …, 'ar' => … ] ]
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Text domains whose strings can be overridden.
 *
 * @return array<string,string> domain => label.
 */
function yf_i18n_string_domains() {
	return array(
		'yalla-flora' => __( 'Theme', 'yalla-flora' ),
		'woocommerce' => __( 'WooCommerce', 'yalla-flora' ),
	);
}

/**
 * Overrides indexed for gettext: domain => context|text => lang => text.
 *
 * @param bool $reset Rebuild.
 * @return array
 */
function yf_i18n_strings_index( $reset = false ) {
	static $idx = null;
	if ( null === $idx || $reset ) {
		$idx = array();
		foreach ( (array) yf_data( 'strings', array() ) as $row ) {
			if ( ! is_array( $row ) || empty( $row['text'] ) || empty( $row['domain'] ) || empty( $row['tr'] ) || ! is_array( $row['tr'] ) ) {
				continue;
			}
			$key = ( isset( $row['context'] ) && '' !== $row['context'] ? $row['context'] . "\4" : '' ) . $row['text'];
			foreach ( $row['tr'] as $lang => $t ) {
				if ( '' !== (string) $t ) {
					$idx[ $row['domain'] ][ $key ][ $lang ] = (string) $t;
				}
			}
		}
	}
	return $idx;
}

/**
 * Do overrides apply now?
 *
 * @return bool
 */
function yf_i18n_strings_live() {
	return yf_i18n_scope() || yf_i18n_switched();
}

/**
 * gettext.
 *
 * @param string $translation Translation.
 * @param string $text        Original.
 * @param string $domain      Domain.
 * @return string
 */
function yf_i18n_gettext( $translation, $text, $domain ) {
	$idx = yf_i18n_strings_index();
	if ( isset( $idx[ $domain ][ $text ][ yf_lang() ] ) && yf_i18n_strings_live() ) {
		return $idx[ $domain ][ $text ][ yf_lang() ];
	}
	return $translation;
}

/**
 * gettext_with_context.
 *
 * @param string $translation Translation.
 * @param string $text        Original.
 * @param string $context     Context.
 * @param string $domain      Domain.
 * @return string
 */
function yf_i18n_gettext_context( $translation, $text, $context, $domain ) {
	$idx = yf_i18n_strings_index();
	$key = $context . "\4" . $text;
	if ( isset( $idx[ $domain ][ $key ][ yf_lang() ] ) && yf_i18n_strings_live() ) {
		return $idx[ $domain ][ $key ][ yf_lang() ];
	}
	return yf_i18n_gettext( $translation, $text, $domain );
}

/**
 * Hooks gettext only when there is something to override (gettext runs thousands of times).
 */
function yf_i18n_strings_hook() {
	if ( yf_i18n_strings_index() ) {
		add_filter( 'gettext', 'yf_i18n_gettext', 20, 3 );
		add_filter( 'gettext_with_context', 'yf_i18n_gettext_context', 20, 4 );
	}
}
add_action( 'after_setup_theme', 'yf_i18n_strings_hook', 0 );

/**
 * Product attribute labels per language.
 *
 * @param string $label Label.
 * @param string $name  Attribute name (pa_colour or a custom attribute's name).
 * @return string
 */
function yf_i18n_attribute_label( $label, $name = '' ) {
	if ( ! yf_i18n_translating() ) {
		return $label;
	}
	static $map = null;
	if ( null === $map ) {
		$map = (array) yf_data( 'i18n_attrs', array() );
	}
	$key = strtolower( (string) $name );
	return isset( $map[ $key ][ yf_lang() ] ) && '' !== $map[ $key ][ yf_lang() ] ? (string) $map[ $key ][ yf_lang() ] : $label;
}
add_filter( 'woocommerce_attribute_label', 'yf_i18n_attribute_label', 10, 2 );
