<?php
/**
 * Phone numbers: digits-only international form, as Waabek expects.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

defined( 'ABSPATH' ) || exit;

final class Phone {

	/**
	 * @param string $input           What the person typed, e.g. "010 1234 5678" or "+20 10 1234 5678".
	 * @param string $default_country Setting value like "+20 Egypt".
	 * @return string Digits with country code ("201012345678"), or '' when it can't be a phone number.
	 */
	public static function normalize( $input, $default_country = '+20 Egypt' ) {
		$raw    = trim( (string) $input );
		$digits = preg_replace( '/\D+/', '', $raw );
		if ( '' === $digits ) {
			return '';
		}
		// A number starting with + is already international.
		if ( 0 !== strpos( $raw, '+' ) && 0 === strpos( $digits, '00' ) ) {
			$digits = substr( $digits, 2 );
		} else {
			$cc = preg_replace( '/\D+/', '', strtok( (string) $default_country, ' ' ) );
			if ( 0 !== strpos( $digits, $cc ) || strlen( $digits ) < 11 ) {
				$digits = $cc . ltrim( $digits, '0' );
			}
		}
		$len = strlen( $digits );
		return ( $len >= 8 && $len <= 15 ) ? $digits : '';
	}

	public static function display( $digits ) {
		return '+' . $digits;
	}

	/** Meta key that stores a user's phone (digits, international). */
	const META = 'yalla_phone';

	public static function user_by_phone( $digits ) {
		if ( '' === $digits ) {
			return null;
		}
		$users = get_users(
			array(
				'meta_key'   => self::META, // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value' => $digits, // phpcs:ignore WordPress.DB.SlowDBQuery
				'number'     => 1,
			)
		);
		if ( $users ) {
			return $users[0];
		}
		// Numbers saved by Digits (digits_phone_no + digt_countrycode), so existing students keep their number.
		$users = get_users(
			array(
				'meta_key'   => 'digits_phone', // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value' => '+' . $digits, // phpcs:ignore WordPress.DB.SlowDBQuery
				'number'     => 1,
			)
		);
		return $users ? $users[0] : null;
	}
}
