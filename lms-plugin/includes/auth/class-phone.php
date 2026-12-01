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
		if ( 0 === strpos( $raw, '+' ) ) {
			// Starts with +: already international, whatever the site's default country.
			$digits = ltrim( $digits, '0' );
		} elseif ( 0 === strpos( $digits, '00' ) ) {
			// 00 then the country code, e.g. "00905321234567".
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

	/**
	 * Countries for the phone field: ISO code => dial code. Egypt, Turkey and
	 * the Gulf first, then the rest of the Arab world and common others.
	 */
	const COUNTRIES = array(
		'EG' => '20',
		'TR' => '90',
		'SA' => '966',
		'AE' => '971',
		'KW' => '965',
		'QA' => '974',
		'BH' => '973',
		'OM' => '968',
		'JO' => '962',
		'LB' => '961',
		'SY' => '963',
		'IQ' => '964',
		'PS' => '970',
		'YE' => '967',
		'LY' => '218',
		'TN' => '216',
		'DZ' => '213',
		'MA' => '212',
		'SD' => '249',
		'MR' => '222',
		'SO' => '252',
		'DJ' => '253',
		'KM' => '269',
		'IR' => '98',
		'AZ' => '994',
		'GB' => '44',
		'DE' => '49',
		'FR' => '33',
		'NL' => '31',
		'BE' => '32',
		'IT' => '39',
		'ES' => '34',
		'SE' => '46',
		'NO' => '47',
		'DK' => '45',
		'AT' => '43',
		'CH' => '41',
		'GR' => '30',
		'CY' => '357',
		'RU' => '7',
		'US' => '1',
		'AU' => '61',
		'IN' => '91',
		'PK' => '92',
		'BD' => '880',
		'MY' => '60',
		'ID' => '62',
		'NG' => '234',
		'KE' => '254',
		'ZA' => '27',
	);

	/**
	 * Options for the country select: [ dial code with +, name ] in the site's
	 * language when PHP's intl extension is there, English otherwise.
	 *
	 * @return array<string,array{0:string,1:string}> ISO code => [ "+20", "Egypt" ].
	 */
	public static function country_options() {
		$locale = function_exists( 'determine_locale' ) ? determine_locale() : get_locale();
		$out    = array();
		foreach ( self::COUNTRIES as $iso => $code ) {
			$name = class_exists( '\Locale' ) ? \Locale::getDisplayRegion( 'und_' . $iso, $locale ) : '';
			if ( '' === $name || $name === $iso ) {
				$name = class_exists( '\Locale' ) ? \Locale::getDisplayRegion( 'und_' . $iso, 'en' ) : $iso;
			}
			$out[ $iso ] = array( '+' . $code, $name );
		}
		return $out;
	}

	/**
	 * The ISO code of the setting "+20 Egypt" (first country with that dial code).
	 *
	 * @param string $default_country Setting value.
	 * @return string
	 */
	public static function default_iso( $default_country ) {
		$cc  = preg_replace( '/\D+/', '', strtok( (string) $default_country, ' ' ) );
		$iso = array_search( $cc, self::COUNTRIES, true );
		return false === $iso ? 'EG' : $iso;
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
		// Numbers saved by Digits (digits_phone), so existing students keep their number
		// (Settings › Login & Registration › Import Digits Users).
		if ( function_exists( 'yalla_lms' ) && ! yalla_lms()->settings()->enabled( 'login.import_digits_users' ) ) {
			return null;
		}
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
