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

/**
 * A custom (per-product) attribute value in the visitor's language, from the
 * product's meta _yf_tr_<lang>_attr_values (value => translation). Global
 * attributes are terms and go through the term translations instead.
 *
 * @param string          $value   Value as stored.
 * @param WC_Product|null $product Product or variation.
 * @return string
 */
function yf_i18n_attr_value( $value, $product ) {
	if ( ! yf_i18n_translating() || ! $product instanceof WC_Product ) {
		return $value;
	}
	$id  = $product->is_type( 'variation' ) ? $product->get_parent_id() : $product->get_id();
	$map = get_post_meta( (int) $id, '_yf_tr_' . yf_lang() . '_attr_values', true );
	return is_array( $map ) && isset( $map[ (string) $value ] ) && '' !== (string) $map[ (string) $value ] ? (string) $map[ (string) $value ] : $value;
}

/**
 * Option names in the variation picker and in the cart.
 *
 * @param string          $name      Option name.
 * @param WP_Term|null    $term      Term for global attributes.
 * @param string          $attribute Attribute.
 * @param WC_Product|null $product   Product.
 * @return string
 */
function yf_i18n_variation_option_name( $name, $term = null, $attribute = '', $product = null ) {
	return $term ? $name : yf_i18n_attr_value( $name, $product );
}
add_filter( 'woocommerce_variation_option_name', 'yf_i18n_variation_option_name', 10, 4 );

/**
 * Variation values in orders (thank-you page, account, emails).
 *
 * @param string        $display Value shown.
 * @param WC_Meta_Data  $meta    Meta.
 * @param WC_Order_Item $item    Item.
 * @return string
 */
function yf_i18n_order_attr_value( $display, $meta, $item ) {
	if ( ! $item instanceof WC_Order_Item_Product || ! is_object( $meta ) || 0 === strpos( (string) $meta->key, 'pa_' ) ) {
		return $display;
	}
	$product = $item->get_product();
	$value   = (string) $meta->value;
	$tr      = yf_i18n_attr_value( $value, $product );
	return $tr !== $value ? esc_html( $tr ) : $display;
}
add_filter( 'woocommerce_order_item_display_meta_value', 'yf_i18n_order_attr_value', 10, 3 );
