<?php
/**
 * Sending email: through Yalla LMS's mailer (its logo, footer and email
 * switches) when it runs, else wp_mail() with this plugin's own switches
 * (general settings, tab Email).
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

defined( 'ABSPATH' ) || exit;

final class Mailer {

	/** @var bool[] Locale switches to undo. */
	private static $switched = array();

	/**
	 * Sends an email. Plain text stays plain; HTML (a body that starts with a tag) gets the HTML header.
	 *
	 * @param string|string[] $to      Recipient(s).
	 * @param string          $subject Subject.
	 * @param string          $message Body.
	 * @param string|string[] $headers Extra headers.
	 * @return bool
	 */
	public static function send( $to, $subject, $message, $headers = array() ) {
		if ( Lms::active() && is_callable( array( '\\YallaLMS\\Core\\Mailer', 'send' ) ) ) {
			return (bool) \YallaLMS\Core\Mailer::send( $to, $subject, $message, $headers );
		}
		$headers = is_array( $headers ) ? $headers : array_filter( explode( "\n", str_replace( "\r\n", "\n", (string) $headers ) ) );
		$html    = 0 === strpos( ltrim( (string) $message ), '<' );
		foreach ( $headers as $h ) {
			$html = $html || false !== stripos( (string) $h, 'text/html' );
		}
		$footer = trim( (string) Settings::get( 'email_footer', '' ) );
		if ( '' !== $footer ) {
			$message .= $html ? '<p style="color:#6b7280;font-size:13px">' . nl2br( esc_html( $footer ) ) . '</p>' : "\n\n--\n" . $footer;
		}
		if ( $html && ! preg_grep( '/^content-type:/i', $headers ) ) {
			$headers[] = 'Content-Type: text/html; charset=UTF-8';
		}
		$from = sanitize_email( (string) Settings::get( 'email_from_address', '' ) );
		if ( $from ) {
			$name      = sanitize_text_field( (string) Settings::get( 'email_from_name', get_bloginfo( 'name' ) ) );
			$headers[] = 'From: ' . ( '' !== $name ? $name . ' <' . $from . '>' : $from );
		}
		return (bool) wp_mail( $to, $subject, (string) $message, $headers );
	}

	/**
	 * Is this email switched on? Yalla LMS's switches (Settings › Email) when it runs,
	 * else this plugin's (general settings › Email, key email_{key}).
	 *
	 * @param string $key     Email key, e.g. student_emails_quiz_or_exam_completed.
	 * @param int    $user_id Student, for student emails.
	 * @return bool
	 */
	public static function on( $key, $user_id = 0 ) {
		if ( Lms::active() && is_callable( array( '\\YallaLMS\\Core\\Emails', 'on' ) ) ) {
			return (bool) \YallaLMS\Core\Emails::on( $key, (int) $user_id );
		}
		return (bool) Settings::get( 'email_' . $key, true );
	}

	/** A person's language: their profile language, else the site's. */
	public static function person_locale( $user_id ) {
		$own = $user_id ? (string) get_user_meta( (int) $user_id, 'locale', true ) : '';
		if ( '' !== $own ) {
			return $own;
		}
		$site = (string) get_option( 'WPLANG' );
		return '' !== $site ? $site : 'en_US';
	}

	/** Switches to a person's language; restore_previous_locale() when true. */
	public static function switch_to_person( $user_id ) {
		return function_exists( 'switch_to_locale' ) && switch_to_locale( self::person_locale( $user_id ) );
	}

	/**
	 * Runs $send in the language of the person an email goes to.
	 *
	 * @param string   $email Address.
	 * @param callable $send  Builds and sends the email.
	 * @return mixed
	 */
	public static function as_recipient( $email, callable $send ) {
		$u  = is_email( $email ) ? get_user_by( 'email', $email ) : null;
		$sw = self::switch_to_person( $u ? $u->ID : 0 );
		try {
			return call_user_func( $send );
		} finally {
			if ( $sw ) {
				restore_previous_locale();
			}
		}
	}

	/**
	 * Switches to the learner's language for what follows (restore_locale() after).
	 *
	 * @param array      $args A hook's arguments.
	 * @param int|string $who  Position of the user id, or its key in the first argument.
	 */
	public static function learner_locale( array $args, $who ) {
		$uid              = is_int( $who ) ? (int) ( $args[ $who ] ?? 0 ) : (int) ( is_array( $args[0] ?? null ) ? ( $args[0][ $who ] ?? 0 ) : 0 );
		self::$switched[] = $uid && function_exists( 'switch_to_user_locale' ) && get_userdata( $uid ) && switch_to_user_locale( $uid );
	}

	/** Back to the language from before learner_locale(). */
	public static function restore_locale() {
		if ( array_pop( self::$switched ) ) {
			restore_previous_locale();
		}
	}
}
