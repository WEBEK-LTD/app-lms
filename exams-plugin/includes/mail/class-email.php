<?php
/**
 * Branded HTML emails: the layout (logo, title, body, footer), colours from
 * Yalla LMS's design or this plugin's look settings, right-to-left for
 * Arabic, and a sender (from and reply-to) per exam.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Mail;

use YallaExams\Core\Lms;
use YallaExams\Core\Mailer;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

final class Email {

	/** Brand colour (hex). */
	public static function brand() {
		$c = Lms::active() && is_callable( array( '\\YallaLMS\\Core\\Design', 'brand' ) ) ? (string) \YallaLMS\Core\Design::brand() : (string) Settings::get( 'brand_color', '#3DDC97' );
		$c = sanitize_hex_color( $c );
		return $c ? $c : '#3DDC97';
	}

	/** Text colour that reads on the brand colour. */
	public static function on_brand( $hex = '' ) {
		$hex = ltrim( $hex ? $hex : self::brand(), '#' );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		$l = ( 0.299 * hexdec( substr( $hex, 0, 2 ) ) + 0.587 * hexdec( substr( $hex, 2, 2 ) ) + 0.114 * hexdec( substr( $hex, 4, 2 ) ) ) / 255;
		return $l > 0.6 ? '#0b0b0c' : '#ffffff';
	}

	/** Logo for emails ('' when Yalla LMS adds its own above every email). */
	public static function logo() {
		if ( Lms::active() ) {
			return '';
		}
		$id = (int) Settings::get( 'certificate_logo', 0 );
		if ( ! $id ) {
			$id = (int) get_theme_mod( 'custom_logo' );
		}
		$url = $id ? (string) wp_get_attachment_image_url( $id, 'medium' ) : '';
		return $url;
	}

	/** Is the text mostly right-to-left? */
	public static function rtl( $text = '' ) {
		if ( '' !== $text && preg_match_all( '/[\x{0590}-\x{08FF}]/u', wp_strip_all_tags( (string) $text ) ) > 3 ) {
			return true;
		}
		return is_rtl();
	}

	/**
	 * The whole email.
	 *
	 * @param array $o title, preheader, body (HTML), button {label,url}, note (HTML under the button), rtl (bool).
	 * @return string HTML.
	 */
	public static function wrap( array $o ) {
		$o  += array(
			'title'     => '',
			'preheader' => '',
			'body'      => '',
			'button'    => null,
			'note'      => '',
			'rtl'       => null,
		);
		$rtl = null === $o['rtl'] ? self::rtl( $o['title'] . ' ' . $o['body'] ) : (bool) $o['rtl'];
		ob_start();
		UI::template(
			'email/layout',
			array(
				'title'     => (string) $o['title'],
				'preheader' => (string) $o['preheader'],
				'body'      => (string) $o['body'],
				'button'    => $o['button'],
				'note'      => (string) $o['note'],
				'dir'       => $rtl ? 'rtl' : 'ltr',
				'brand'     => self::brand(),
				'ink'       => self::on_brand(),
				'logo'      => self::logo(),
				'site'      => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
			)
		);
		return (string) ob_get_clean();
	}

	/**
	 * Mail headers for an exam's sender settings.
	 *
	 * @param array $s Exam settings.
	 * @return string[]
	 */
	public static function headers( array $s ) {
		$h     = array( 'Content-Type: text/html; charset=UTF-8' );
		$email = sanitize_email( (string) ( $s['exam_email_config_from_email'] ?? '' ) );
		$name  = self::header_text( (string) ( $s['exam_email_config_from_name'] ?? '' ) );
		if ( is_email( $email ) ) {
			$h[] = 'From: ' . ( '' !== $name ? $name . ' ' : '' ) . '<' . $email . '>';
		} elseif ( '' !== $name ) {
			$from = sanitize_email( (string) Settings::get( 'email_from_address', '' ) );
			$from = is_email( $from ) ? $from : (string) get_option( 'admin_email' );
			$h[]  = 'From: ' . $name . ' <' . $from . '>';
		}
		$reply = sanitize_email( (string) ( $s['exam_email_config_replyto_email'] ?? '' ) );
		if ( is_email( $reply ) ) {
			$rn  = self::header_text( (string) ( $s['exam_email_config_replyto_name'] ?? '' ) );
			$h[] = 'Reply-To: ' . ( '' !== $rn ? $rn . ' ' : '' ) . '<' . $reply . '>';
		}
		return $h;
	}

	/** A name safe for a mail header. */
	private static function header_text( $s ) {
		$s = trim( preg_replace( '/[\r\n"<>]+/', ' ', wp_strip_all_tags( $s ) ) );
		return mb_substr( $s, 0, 80 );
	}

	/**
	 * Sends a branded email.
	 *
	 * @param string|string[] $to          Address(es).
	 * @param string          $subject     Subject.
	 * @param string          $html        Whole email (from wrap()).
	 * @param string[]        $headers     Headers.
	 * @param string[]        $attachments File paths.
	 * @return bool
	 */
	public static function send( $to, $subject, $html, array $headers = array(), array $attachments = array() ) {
		$subject = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( html_entity_decode( (string) $subject, ENT_QUOTES, 'UTF-8' ) ) ) );
		if ( ! $attachments ) {
			return Mailer::send( $to, $subject, $html, $headers );
		}
		// The shared mailer has no attachments: pass them on to wp_mail for this one send.
		$add = function ( $args ) use ( $attachments ) {
			$args['attachments'] = array_merge( (array) ( $args['attachments'] ?? array() ), $attachments );
			return $args;
		};
		add_filter( 'wp_mail', $add, 99 );
		$ok = Mailer::send( $to, $subject, $html, $headers );
		remove_filter( 'wp_mail', $add, 99 );
		return $ok;
	}
}
