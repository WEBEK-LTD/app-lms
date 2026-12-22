<?php
/**
 * Theme settings: one option, "yf_settings", holding a flat map of
 * dotted keys ("header.sticky" => true). Each module adds its defaults with
 * the "yf_defaults" filter and its admin screens with yf_admin_view().
 *
 * Text that visitors read is stored once per language: the English value
 * under the key itself and the others under "key@fr", "key@ar". Read such
 * values with yf_opt_t(), which falls back to English when a translation is
 * empty.
 *
 * Big structured data (zones, popups, campaigns, email templates…) lives in
 * its own option (autoload off) owned by its module; see yf_data().
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_OPTION = 'yf_settings';

/**
 * Every default, from every module.
 *
 * @return array<string,mixed>
 */
function yf_defaults() {
	static $d = null;
	if ( null === $d || ! did_action( 'after_setup_theme' ) ) {
		$base = array(
			'store.name'               => get_bloginfo( 'name' ),
			'store.calling_code'       => '212',
			'store.country'            => 'MA',
			'store.phone'              => '',
			'store.whatsapp'           => '',
			'store.email'              => get_option( 'admin_email' ),
			'store.address'            => '',
			// Legal details: the policy, terms, cookies, refund and contact pages
			// leave out what is empty (inc/modules/layout/store-tags.php).
			'store.legal_name'         => '',
			'store.legal_form'         => '',
			'store.rc'                 => '',
			'store.ice'                => '',
			'store.if'                 => '',
			'store.cndp'               => '',
			'store.payment_provider'   => '',
			'store.host_provider'      => '',
			'store.messaging_provider' => '',
			'admin.theme'              => 'dark',
			'admin.first'              => true,
			'builders.yalla'           => true,
			'builders.elementor'       => true,
			'builders.gutenberg'       => true,
		);
		/**
		 * Module defaults: add your keys (dotted, module-prefixed).
		 *
		 * @param array $defaults key => default.
		 */
		$d = (array) apply_filters( 'yf_defaults', $base );
	}
	return $d;
}

/**
 * All saved settings (raw, without defaults).
 *
 * @return array<string,mixed>
 */
function yf_settings_raw() {
	$v = get_option( YF_OPTION, array() );
	return is_array( $v ) ? $v : array();
}

/**
 * A setting.
 *
 * @param string $key      Dotted key.
 * @param mixed  $fallback Used when neither saved nor defaulted.
 * @return mixed
 */
function yf_opt( $key, $fallback = null ) {
	$raw = yf_settings_raw();
	if ( array_key_exists( $key, $raw ) ) {
		return $raw[ $key ];
	}
	$d = yf_defaults();
	return array_key_exists( $key, $d ) ? $d[ $key ] : $fallback;
}

/**
 * A setting in the visitor's language, falling back to English.
 *
 * @param string      $key      Dotted key.
 * @param mixed       $fallback Fallback.
 * @param string|null $lang     Language code; current when null.
 * @return mixed
 */
function yf_opt_t( $key, $fallback = '', $lang = null ) {
	$lang = null === $lang ? yf_lang() : $lang;
	if ( yf_default_lang() !== $lang ) {
		$raw = yf_settings_raw();
		if ( isset( $raw[ $key . '@' . $lang ] ) && '' !== $raw[ $key . '@' . $lang ] ) {
			return $raw[ $key . '@' . $lang ];
		}
		$d = yf_defaults();
		if ( isset( $d[ $key . '@' . $lang ] ) && '' !== $d[ $key . '@' . $lang ] ) {
			return $d[ $key . '@' . $lang ];
		}
	}
	return yf_opt( $key, $fallback );
}

/**
 * Is a toggle on?
 *
 * @param string $key Dotted key.
 * @return bool
 */
function yf_on( $key ) {
	return (bool) yf_opt( $key, false );
}

/**
 * Saves settings (merged into what is saved).
 *
 * @param array<string,mixed> $values key => value.
 */
function yf_set_opts( array $values ) {
	$raw = yf_settings_raw();
	foreach ( $values as $k => $v ) {
		$raw[ (string) $k ] = $v;
	}
	update_option( YF_OPTION, $raw, true );
	/**
	 * Fires after theme settings are saved.
	 *
	 * @param array $values The keys that changed.
	 */
	do_action( 'yf_settings_saved', $values );
}

/**
 * Structured data owned by a module, in its own option ("yf_data_<name>",
 * not autoloaded unless asked).
 *
 * @param string $name     Data name, e.g. "zones".
 * @param mixed  $fallback When nothing is saved.
 * @return mixed
 */
function yf_data( $name, $fallback = array() ) {
	$v = get_option( 'yf_data_' . sanitize_key( $name ), null );
	return null === $v ? $fallback : $v;
}

/**
 * Saves a module's structured data.
 *
 * @param string $name     Data name.
 * @param mixed  $value    Value.
 * @param bool   $autoload Autoload.
 */
function yf_set_data( $name, $value, $autoload = false ) {
	update_option( 'yf_data_' . sanitize_key( $name ), $value, $autoload );
	do_action( 'yf_data_saved', $name, $value );
}
