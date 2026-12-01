<?php
/**
 * Applies Settings › Email (sender name and address) to the site's emails,
 * and sends Yalla LMS's own emails with the footer text. Empty settings
 * leave WordPress's defaults in place.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

defined( 'ABSPATH' ) || exit;

final class Mailer {

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		add_filter( 'wp_mail_from_name', array( $this, 'from_name' ), 20 );
		add_filter( 'wp_mail_from', array( $this, 'from_address' ), 20 );
	}

	public function from_name( $name ) {
		$set = trim( (string) $this->settings->get( 'email.from_name', '' ) );
		if ( '' !== $set ) {
			return $set;
		}
		// WordPress's default sender name is "WordPress": use the site name instead.
		return 'WordPress' === $name ? wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) : $name;
	}

	public function from_address( $email ) {
		$set = trim( (string) $this->settings->get( 'email.from_address', '' ) );
		return is_email( $set ) ? $set : $email;
	}

	/**
	 * Sends a Yalla LMS email with Settings › Email › Footer Text under it.
	 * Plain-text bodies stay plain text; HTML bodies (Content-Type: text/html
	 * header, or a body that starts with a tag) get an HTML footer.
	 *
	 * @param string|string[] $to      Recipient(s).
	 * @param string          $subject Subject.
	 * @param string          $message Body.
	 * @param string|string[] $headers Extra headers.
	 * @return bool
	 */
	public static function send( $to, $subject, $message, $headers = array() ) {
		$headers = is_array( $headers ) ? $headers : array_filter( explode( "\n", str_replace( "\r\n", "\n", (string) $headers ) ) );
		$is_html = 0 === strpos( ltrim( (string) $message ), '<' );
		foreach ( $headers as $h ) {
			$is_html = $is_html || false !== stripos( (string) $h, 'text/html' );
		}
		// Settings › Design › Brand Logo (else the Site Logo) at the top: plain-text emails become simple HTML for it.
		$logo = Design::logo_url( false, 'medium' );
		if ( '' !== $logo && ! preg_grep( '/^content-type:\s*text\/plain/i', $headers ) ) {
			$message = self::with_logo( (string) $message, $logo, $is_html );
			$is_html = true;
		}
		if ( $is_html && ! preg_grep( '/^content-type:/i', $headers ) ) {
			$headers[] = 'Content-Type: text/html; charset=UTF-8';
		}
		return wp_mail( $to, $subject, self::with_footer( (string) $message, $is_html ), $headers );
	}

	/**
	 * A body with the logo above it. Plain text is escaped, its links made
	 * clickable and its lines kept.
	 *
	 * @param string $message Body.
	 * @param string $logo    Logo URL.
	 * @param bool   $is_html Whether the body is already HTML.
	 * @return string HTML.
	 */
	public static function with_logo( $message, $logo, $is_html ) {
		$site = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$head = '<div style="max-width:480px;margin:0 auto;padding:24px 24px 0"><img src="' . esc_url( $logo ) . '" alt="' . esc_attr( $site ) . '" style="max-height:40px;max-width:200px;height:auto;width:auto;border:0;display:block"></div>';
		if ( ! $is_html ) {
			$dir     = is_rtl() ? 'rtl' : 'ltr';
			$message = '<div dir="' . $dir . '" style="font-family:system-ui,-apple-system,Segoe UI,Tahoma,sans-serif;font-size:15px;line-height:1.6;color:#0b0b0c;max-width:480px;margin:0 auto;padding:20px 24px">' . make_clickable( nl2br( esc_html( trim( (string) $message ) ) ) ) . '</div>';
		}
		return $head . $message;
	}

	/**
	 * The body with the footer text added.
	 *
	 * @param string $message Body.
	 * @param bool   $is_html Whether the body is HTML.
	 * @return string
	 */
	public static function with_footer( $message, $is_html ) {
		return self::append_footer( $message, self::footer(), $is_html );
	}

	/**
	 * Adds a footer to a body: a separated line for plain text, a small paragraph for HTML.
	 *
	 * @param string $message Body.
	 * @param string $footer  Footer text ('' leaves the body as it is).
	 * @param bool   $is_html Whether the body is HTML.
	 * @return string
	 */
	public static function append_footer( $message, $footer, $is_html ) {
		$footer = trim( (string) $footer );
		if ( '' === $footer ) {
			return (string) $message;
		}
		if ( $is_html ) {
			return $message . '<p style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:12px;line-height:1.5;color:#8a8a90;max-width:480px;margin:24px auto 0;padding:16px 24px 0;border-top:1px solid #e4e4e7">' . nl2br( esc_html( $footer ) ) . '</p>';
		}
		return rtrim( (string) $message ) . "\n\n--\n" . $footer . "\n";
	}

	/** Settings › Email › Footer Text with {site} filled in ('' when empty). */
	public static function footer() {
		$s    = function_exists( 'yalla_lms' ) ? yalla_lms()->settings() : null;
		$text = $s ? trim( (string) $s->get( 'email.footer_text', '' ) ) : '';
		if ( 'You receive this email because you have an account on {site}.' === $text ) {
			// The untouched default follows the site's language.
			$text = __( 'You receive this email because you have an account on {site}.', 'yalla-lms' );
		}
		return '' === $text ? '' : str_replace( '{site}', wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ), $text );
	}
}
