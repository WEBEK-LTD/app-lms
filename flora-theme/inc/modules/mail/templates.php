<?php
/**
 * Email template registry.
 *
 * A template (filter "yf_mail_templates", id => definition):
 *   title       Admin name.
 *   desc        When it is sent (admin).
 *   group       account | orders | marketing.
 *   vars        merge tag => what it holds (admin help).
 *   subject     lang => text (merge tags allowed).
 *   preheader   lang => text shown in the inbox after the subject.
 *   heading     lang => text ({word} not a merge tag = italic accent).
 *   body        lang => text; blank lines make paragraphs; <a> <strong> <em> <br> allowed.
 *   button      lang => label of the main button (empty = no button).
 *   button_url  merge tag or address of the button, e.g. "{link}".
 *   highlight   merge tag shown in a card-tag box under the text, e.g. "{code}".
 *   image       merge tag of an image shown under the text, e.g. "{photo_url}".
 *   toggle      setting key that switches the email on/off (optional emails).
 *   resend      can the log resend it (false for codes and links).
 *   sample      merge tag => sample value for previews and tests.
 *
 * Edits made in Flora Admin are saved in yf_data( 'mail_templates' ) as
 * id => { subject, preheader, heading, body, button } (lang => text) and
 * override the defaults per language.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Editable text parts of a template.
 *
 * @return string[]
 */
function yf_mail_parts() {
	return array( 'subject', 'preheader', 'heading', 'body', 'button' );
}

/**
 * Every registered template, normalised.
 *
 * @return array<string,array>
 */
function yf_mail_templates() {
	/**
	 * Registers theme email templates.
	 *
	 * @param array $templates id => definition (see inc/modules/mail/templates.php).
	 */
	$raw = (array) apply_filters( 'yf_mail_templates', array() );
	$out = array();
	foreach ( $raw as $id => $t ) {
		$id = sanitize_key( $id );
		if ( '' === $id || ! is_array( $t ) ) {
			continue;
		}
		$out[ $id ] = wp_parse_args(
			$t,
			array(
				'title'      => $id,
				'desc'       => '',
				'group'      => 'account',
				'vars'       => array(),
				'subject'    => array(),
				'preheader'  => array(),
				'heading'    => array(),
				'body'       => array(),
				'button'     => array(),
				'button_url' => '',
				'highlight'  => '',
				'image'      => '',
				'toggle'     => '',
				'resend'     => true,
				'sample'     => array(),
			)
		);
	}
	return $out;
}

/**
 * One template with the admin's edits applied.
 *
 * @param string $id Template id.
 * @return array Empty when unknown.
 */
function yf_mail_template( $id ) {
	$all = yf_mail_templates();
	if ( ! isset( $all[ $id ] ) ) {
		return array();
	}
	$t     = $all[ $id ];
	$saved = yf_data( 'mail_templates', array() );
	if ( isset( $saved[ $id ] ) && is_array( $saved[ $id ] ) ) {
		foreach ( yf_mail_parts() as $part ) {
			if ( empty( $saved[ $id ][ $part ] ) || ! is_array( $saved[ $id ][ $part ] ) ) {
				continue;
			}
			foreach ( $saved[ $id ][ $part ] as $lang => $text ) {
				if ( '' !== trim( (string) $text ) ) {
					$t[ $part ][ $lang ] = (string) $text;
				}
			}
		}
	}
	return $t;
}

/**
 * Is a template switched on?
 *
 * @param string $id Template id.
 * @return bool
 */
function yf_mail_template_on( $id ) {
	$all = yf_mail_templates();
	if ( ! isset( $all[ $id ] ) ) {
		return false;
	}
	$on = '' === $all[ $id ]['toggle'] ? true : yf_on( $all[ $id ]['toggle'] );
	/**
	 * Whether a theme email is sent.
	 *
	 * @param bool   $on On.
	 * @param string $id Template id.
	 */
	return (bool) apply_filters( 'yf_mail_template_on', $on, $id );
}

/**
 * Merge tags every template can use, with what they hold.
 *
 * @return array<string,string>
 */
function yf_mail_common_vars() {
	return array(
		'site_name'     => __( 'Your shop’s name', 'yalla-flora' ),
		'hello'         => __( 'A greeting with the customer’s first name when known (“Hello Salma,”)', 'yalla-flora' ),
		'customer_name' => __( 'The customer’s first name', 'yalla-flora' ),
		'site_url'      => __( 'Your home page', 'yalla-flora' ),
		'shop_url'      => __( 'Your shop page', 'yalla-flora' ),
		'account_url'   => __( 'The customer’s account page', 'yalla-flora' ),
		'year'          => __( 'This year', 'yalla-flora' ),
	);
}

/**
 * Greeting in a language.
 *
 * @param string $name First name or ''.
 * @param string $lang Language.
 * @return string
 */
function yf_mail_hello( $name, $lang ) {
	$name = trim( (string) $name );
	$map  = array(
		'en' => array( 'Hello %s,', 'Hello,' ),
		'fr' => array( 'Bonjour %s,', 'Bonjour,' ),
		'ar' => array( 'مرحباً %s،', 'مرحباً،' ),
	);
	$m = isset( $map[ $lang ] ) ? $map[ $lang ] : $map['en'];
	return '' !== $name ? sprintf( $m[0], $name ) : $m[1];
}

/**
 * The shop's name in a language.
 *
 * @param string $lang Language.
 * @return string
 */
function yf_mail_site_name( $lang = null ) {
	$name = function_exists( 'yf_opt_t' ) ? (string) yf_opt_t( 'store.name', '', $lang ) : '';
	if ( '' === trim( $name ) ) {
		$name = (string) get_bloginfo( 'name' );
	}
	return wp_specialchars_decode( wp_strip_all_tags( $name ), ENT_QUOTES );
}

/**
 * Fills in the variables every template gets.
 *
 * @param array  $vars Template variables.
 * @param string $lang Language.
 * @return array
 */
function yf_mail_full_vars( array $vars, $lang ) {
	$account = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url();
	$shop    = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
	$base    = array(
		'site_name'     => yf_mail_site_name( $lang ),
		'customer_name' => '',
		'site_url'      => home_url( '/' ),
		'shop_url'      => $shop,
		'account_url'   => $account,
		'year'          => wp_date( 'Y' ),
	);
	if ( function_exists( 'yf_url' ) ) {
		foreach ( array( 'site_url', 'shop_url', 'account_url' ) as $k ) {
			$base[ $k ] = yf_url( $base[ $k ], $lang );
		}
	}
	$vars = array_merge( $base, array_map( 'strval', array_filter( $vars, 'is_scalar' ) ) );
	if ( ! isset( $vars['hello'] ) ) {
		$vars['hello'] = yf_mail_hello( $vars['customer_name'], $lang );
	}
	return $vars;
}

/**
 * Replaces merge tags.
 *
 * @param string $text Text with {tags}.
 * @param array  $vars Values.
 * @param bool   $html Escape values for HTML.
 * @return string
 */
function yf_mail_merge( $text, array $vars, $html = false ) {
	return (string) preg_replace_callback(
		'/\{([a-z0-9_]+)\}/',
		function ( $m ) use ( $vars, $html ) {
			if ( ! array_key_exists( $m[1], $vars ) ) {
				return $m[0];
			}
			return $html ? esc_html( (string) $vars[ $m[1] ] ) : (string) $vars[ $m[1] ];
		},
		(string) $text
	);
}

/**
 * Removes accent braces left after merging ("Delivered by {hand}" → "Delivered by hand").
 *
 * @param string $text Text.
 * @return string
 */
function yf_mail_unbrace( $text ) {
	return (string) preg_replace( '/\{([^{}]*)\}/u', '$1', (string) $text );
}

/**
 * Sample values of a template, for previews and tests.
 *
 * @param string $id   Template id.
 * @param string $lang Language.
 * @return array
 */
function yf_mail_sample_vars( $id, $lang ) {
	$t    = yf_mail_template( $id );
	$base = array(
		'customer_name'  => 'Salma',
		'recipient_name' => 'Nadia',
		'sender_name'    => 'Salma',
		'order_number'   => '1042',
		'order_total'    => '450 MAD',
		'delivery_date'  => wp_date( (string) get_option( 'date_format' ), time() + DAY_IN_SECONDS ),
		'delivery_slot'  => '14:00–17:00',
		'delivery_when'  => wp_date( (string) get_option( 'date_format' ), time() + DAY_IN_SECONDS ) . ' · 14:00–17:00',
		'code'           => '482 913',
		'minutes'        => '10',
		'link'           => home_url( '/' ),
		'order_url'      => home_url( '/' ),
		'photo_url'      => yf_opt( 'mail.header_image', 0 ) ? (string) wp_get_attachment_image_url( (int) yf_opt( 'mail.header_image', 0 ), 'large' ) : '',
		'unsubscribe'    => home_url( '/' ),
	);
	$sample = $t ? (array) $t['sample'] : array();
	return array_merge( $base, $sample );
}
