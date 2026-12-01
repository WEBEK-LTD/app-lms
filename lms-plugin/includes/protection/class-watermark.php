<?php
/**
 * What the watermark says for a student, and how it looks.
 *
 * Every mark carries a short trace code (e.g. "2F-K7Q2XA") that maps back to
 * the student, so a leaked screenshot or file can be traced from the admin.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

use WP_User;
use YallaLMS\Auth\Phone;
use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Watermark {

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function enabled() {
		return $this->settings->enabled( 'protection.enable_watermark' );
	}

	/** Is the mark switched on for this kind of content (Videos, PDF files, Images, Lesson text, Exams, Live class page)? */
	public function shows_on( $kind ) {
		return $this->enabled() && $this->settings->has( 'protection.show_on', $kind );
	}

	/** Trace code for a user: base36 id + 6 signed characters. */
	public static function code( $user_id ) {
		$id = strtoupper( base_convert( (string) (int) $user_id, 10, 36 ) );
		return $id . '-' . self::sig( $id );
	}

	/** Returns the user id for a trace code, or 0 when the code is not genuine. */
	public static function decode( $code ) {
		$code = strtoupper( preg_replace( '/[^0-9A-Za-z-]/', '', (string) $code ) );
		if ( ! preg_match( '/^([0-9A-Z]{1,12})-([0-9A-Z]{6})$/', $code, $m ) ) {
			return 0;
		}
		return hash_equals( self::sig( $m[1] ), $m[2] ) ? (int) base_convert( $m[1], 36, 10 ) : 0;
	}

	private static function sig( $id ) {
		$h = hash_hmac( 'sha256', 'yalla-mark|' . $id, wp_salt( 'auth' ) );
		return strtoupper( substr( base_convert( substr( $h, 0, 12 ), 16, 36 ), 0, 6 ) );
	}

	/**
	 * The pieces of the mark for a user, in the order chosen in settings.
	 *
	 * @param bool $with_time Add date and time (when ticked). The browser
	 *                        keeps its own clock up to date.
	 * @return string[]
	 */
	public function parts( WP_User $user, $with_time = true ) {
		$parts = array();
		$want  = (array) $this->settings->get( 'protection.student_details_in_the_mark', array() );
		foreach ( $want as $what ) {
			switch ( $what ) {
				case 'Full name':
					$name          = trim( $user->first_name . ' ' . $user->last_name );
					$parts['name'] = '' !== $name ? $name : $user->display_name;
					break;
				case 'Email':
					if ( is_email( $user->user_email ) ) {
						$parts['email'] = $user->user_email;
					}
					break;
				case 'Phone':
					$phone = (string) get_user_meta( $user->ID, Phone::META, true );
					if ( '' !== $phone ) {
						// Masked in the middle, as the setting describes: +2010•••5678.
						$parts['phone'] = '+' . ( strlen( $phone ) > 8 ? substr( $phone, 0, 4 ) . '•••' . substr( $phone, -4 ) : $phone );
					}
					break;
				case 'Student ID':
					$parts['id'] = sprintf( /* translators: %s: student or certificate code */ __( 'ID %s', 'yalla-lms' ), self::code( $user->ID ) );
					break;
				case 'IP address':
					$parts['ip'] = self::ip();
					break;
				case 'Date and time':
					if ( $with_time ) {
						$parts['time'] = wp_date( 'Y-m-d H:i' );
					}
					break;
			}
		}
		if ( ! $parts ) {
			$parts['id'] = sprintf( /* translators: %s: student or certificate code */ __( 'ID %s', 'yalla-lms' ), self::code( $user->ID ) );
		}
		return apply_filters( 'yalla_lms_watermark_parts', $parts, $user );
	}

	public function text( WP_User $user ) {
		return implode( '  ·  ', $this->parts( $user ) );
	}

	/** Opacity 0..1 from the 0..100 setting. */
	public function opacity() {
		return max( 0.04, min( 0.6, (float) $this->settings->get( 'protection.opacity', 18 ) / 100 ) );
	}

	/** Base font size in CSS pixels. */
	public function size() {
		$map = array(
			'Small'  => 12,
			'Medium' => 15,
			'Large'  => 19,
		);
		$s   = (string) $this->settings->get( 'protection.size', 'Medium' );
		return isset( $map[ $s ] ) ? $map[ $s ] : 15;
	}

	/** Browser config for protect.js. */
	public function client_config( WP_User $user ) {
		$parts = $this->parts( $user, false );
		return array(
			'parts'     => array_values( $parts ),
			'time'      => $this->settings->has( 'protection.student_details_in_the_mark', 'Date and time' ),
			'opacity'   => $this->opacity(),
			'size'      => $this->size(),
			'color'     => strtolower( (string) $this->settings->get( 'protection.color', 'Auto' ) ),
			'style'     => (string) $this->settings->get( 'protection.style', 'Moving + tiled' ),
			'moveEvery' => max( 3, (int) $this->settings->get( 'protection.move_every', 8 ) ),
			'code'      => self::code( $user->ID ),
		);
	}

	public static function ip() {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		return (string) apply_filters( 'yalla_lms_client_ip', $ip );
	}
}
