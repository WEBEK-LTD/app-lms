<?php
/**
 * Sending theme emails: yf_mail(), the language of a recipient, and the
 * "context" that tells the log which template (or WooCommerce email) a
 * wp_mail() call belongs to.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The context of the email being sent now (template, lang, vars, alt text).
 *
 * @param array|null|false $set New context, null to clear, false to read.
 * @return array|null
 */
function yf_mail_context( $set = false ) {
	static $ctx = null;
	if ( false !== $set ) {
		$ctx = is_array( $set ) ? $set : null;
	}
	return $ctx;
}

/**
 * The language to write to someone in: the language given, else the user's
 * saved language (user meta "yf_lang" or their WordPress locale), else the
 * visitor's language now.
 *
 * @param string|array $to   Recipient.
 * @param string|null  $lang Wanted language.
 * @return string
 */
function yf_mail_recipient_lang( $to, $lang = null ) {
	$all = yf_all_langs();
	if ( is_string( $lang ) && isset( $all[ $lang ] ) ) {
		return $lang;
	}
	$email = is_array( $to ) ? reset( $to ) : (string) $to;
	$user  = is_email( $email ) ? get_user_by( 'email', $email ) : false;
	if ( $user ) {
		$saved = (string) get_user_meta( $user->ID, 'yf_lang', true );
		if ( isset( $all[ $saved ] ) ) {
			return $saved;
		}
		$locale = (string) get_user_meta( $user->ID, 'locale', true );
		if ( '' !== $locale ) {
			foreach ( $all as $code => $l ) {
				if ( $l['locale'] === $locale || 0 === strpos( $locale, $code . '_' ) || $locale === $code ) {
					return $code;
				}
			}
		}
	}
	return yf_lang();
}

/**
 * Sends a theme email in the recipient's language.
 *
 * @param string|string[] $to          Address(es).
 * @param string          $template_id Template id (see yf_mail_templates()).
 * @param array           $vars        Merge values.
 * @param string|null     $lang        Language; recipient's or current when null.
 * @return bool Sent.
 */
function yf_mail( $to, $template_id, $vars = array(), $lang = null ) {
	$list = array_filter( array_map( 'sanitize_email', is_array( $to ) ? $to : explode( ',', (string) $to ) ), 'is_email' );
	if ( ! $list || ! yf_mail_template( $template_id ) || ! yf_mail_template_on( $template_id ) ) {
		return false;
	}
	$lang = yf_mail_recipient_lang( $list, $lang );
	/**
	 * Filters the values of a theme email before it is built.
	 *
	 * @param array  $vars        Values.
	 * @param string $template_id Template.
	 * @param string $lang        Language.
	 * @param array  $to          Recipients.
	 */
	$vars     = (array) apply_filters( 'yf_mail_vars', (array) $vars, $template_id, $lang, $list );
	$switched = function_exists( 'yf_switch_lang' ) && function_exists( 'yf_restore_lang' );
	if ( $switched ) {
		yf_switch_lang( $lang ); // Translated strings, links and dates in the recipient's language.
	}
	$mail = yf_mail_render( $template_id, $vars, $lang );
	if ( ! $mail ) {
		if ( $switched ) {
			yf_restore_lang();
		}
		return false;
	}
	$def = yf_mail_templates()[ $template_id ];
	yf_mail_context(
		array(
			'template'  => $template_id,
			'lang'      => $lang,
			'vars'      => ! empty( $def['resend'] ) ? $vars : null,
			'alt'       => $mail['text'],
			'object_id' => isset( $vars['order_id'] ) ? absint( $vars['order_id'] ) : 0,
		)
	);
	$sent = wp_mail( $list, $mail['subject'], $mail['html'], array( 'Content-Type: text/html; charset=UTF-8' ) );
	yf_mail_context( null );
	if ( $switched ) {
		yf_restore_lang();
	}
	/**
	 * After a theme email was handed to wp_mail().
	 *
	 * @param bool   $sent        Result.
	 * @param string $template_id Template.
	 * @param array  $to          Recipients.
	 * @param array  $vars        Values.
	 * @param string $lang        Language.
	 */
	do_action( 'yf_mail_sent', $sent, $template_id, $list, $vars, $lang );
	return (bool) $sent;
}

/**
 * Plain-text alternative body for theme emails (better delivery, and
 * readable in text-only clients).
 *
 * @param PHPMailer\PHPMailer\PHPMailer $phpmailer Mailer.
 */
function yf_mail_alt_body( $phpmailer ) {
	$ctx = yf_mail_context();
	if ( $ctx && ! empty( $ctx['alt'] ) && 'text/html' === $phpmailer->ContentType ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$phpmailer->AltBody = (string) $ctx['alt']; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
	}
}
add_action( 'phpmailer_init', 'yf_mail_alt_body', 20 );
