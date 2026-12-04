<?php
/**
 * Amounts and currencies: minor units for the gateways, the site currency,
 * and amounts as text.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use YallaExams\Core\Settings;
use YallaExams\Integrations\Lms_Bridge;

defined( 'ABSPATH' ) || exit;

final class Money {

	/** Currencies without minor units. */
	const ZERO = array( 'BIF', 'CLP', 'DJF', 'GNF', 'HUF', 'ISK', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'TWD', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF' );

	/** Currencies with three decimals. */
	const THREE = array( 'BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND' );

	/** Currencies the screens offer: code => name. */
	public static function currencies() {
		return array(
			'USD' => __( 'US dollar', 'yalla-exams' ),
			'EUR' => __( 'Euro', 'yalla-exams' ),
			'GBP' => __( 'Pound sterling', 'yalla-exams' ),
			'EGP' => __( 'Egyptian pound', 'yalla-exams' ),
			'SAR' => __( 'Saudi riyal', 'yalla-exams' ),
			'AED' => __( 'UAE dirham', 'yalla-exams' ),
			'KWD' => __( 'Kuwaiti dinar', 'yalla-exams' ),
			'QAR' => __( 'Qatari riyal', 'yalla-exams' ),
			'BHD' => __( 'Bahraini dinar', 'yalla-exams' ),
			'OMR' => __( 'Omani rial', 'yalla-exams' ),
			'JOD' => __( 'Jordanian dinar', 'yalla-exams' ),
			'MAD' => __( 'Moroccan dirham', 'yalla-exams' ),
			'TND' => __( 'Tunisian dinar', 'yalla-exams' ),
			'TRY' => __( 'Turkish lira', 'yalla-exams' ),
			'INR' => __( 'Indian rupee', 'yalla-exams' ),
			'PKR' => __( 'Pakistani rupee', 'yalla-exams' ),
			'CAD' => __( 'Canadian dollar', 'yalla-exams' ),
			'AUD' => __( 'Australian dollar', 'yalla-exams' ),
			'NZD' => __( 'New Zealand dollar', 'yalla-exams' ),
			'CHF' => __( 'Swiss franc', 'yalla-exams' ),
			'SEK' => __( 'Swedish krona', 'yalla-exams' ),
			'NOK' => __( 'Norwegian krone', 'yalla-exams' ),
			'DKK' => __( 'Danish krone', 'yalla-exams' ),
			'PLN' => __( 'Polish złoty', 'yalla-exams' ),
			'CZK' => __( 'Czech koruna', 'yalla-exams' ),
			'HUF' => __( 'Hungarian forint', 'yalla-exams' ),
			'JPY' => __( 'Japanese yen', 'yalla-exams' ),
			'CNY' => __( 'Chinese yuan', 'yalla-exams' ),
			'HKD' => __( 'Hong Kong dollar', 'yalla-exams' ),
			'SGD' => __( 'Singapore dollar', 'yalla-exams' ),
			'MYR' => __( 'Malaysian ringgit', 'yalla-exams' ),
			'IDR' => __( 'Indonesian rupiah', 'yalla-exams' ),
			'PHP' => __( 'Philippine peso', 'yalla-exams' ),
			'THB' => __( 'Thai baht', 'yalla-exams' ),
			'KRW' => __( 'South Korean won', 'yalla-exams' ),
			'BRL' => __( 'Brazilian real', 'yalla-exams' ),
			'MXN' => __( 'Mexican peso', 'yalla-exams' ),
			'ZAR' => __( 'South African rand', 'yalla-exams' ),
			'NGN' => __( 'Nigerian naira', 'yalla-exams' ),
			'KES' => __( 'Kenyan shilling', 'yalla-exams' ),
		);
	}

	/** Options for a currency picker: '' (the fallback) first. */
	public static function options( $empty_label ) {
		$out = array( '' => (string) $empty_label );
		foreach ( self::currencies() as $c => $n ) {
			$out[ $c ] = $c . ' · ' . $n;
		}
		return $out;
	}

	/** A three-letter code, upper case, or ''. */
	public static function code( $c ) {
		$c = strtoupper( preg_replace( '/[^A-Za-z]/', '', (string) $c ) );
		return 3 === strlen( $c ) ? $c : '';
	}

	/** The site's currency: Settings › Integrations › Payments, else the shop's, else USD. */
	public static function site_currency() {
		$c = self::code( Settings::get( 'payment_currency', '' ) );
		if ( '' !== $c ) {
			return $c;
		}
		$c = self::code( Lms_Bridge::currency() );
		if ( '' !== $c ) {
			return $c;
		}
		if ( function_exists( 'get_woocommerce_currency' ) ) {
			$c = self::code( get_woocommerce_currency() );
		}
		return '' !== $c ? $c : 'USD';
	}

	/** Decimal places of a currency. */
	public static function decimals( $currency ) {
		$currency = self::code( $currency );
		if ( in_array( $currency, self::ZERO, true ) ) {
			return 0;
		}
		return in_array( $currency, self::THREE, true ) ? 3 : 2;
	}

	/** An amount rounded to its currency. */
	public static function round( $amount, $currency ) {
		return round( max( 0, (float) $amount ), self::decimals( $currency ) );
	}

	/** An amount in minor units (cents, paise…). */
	public static function to_minor( $amount, $currency ) {
		return (int) round( self::round( $amount, $currency ) * pow( 10, self::decimals( $currency ) ) );
	}

	/** Minor units back to an amount. */
	public static function from_minor( $minor, $currency ) {
		return round( (int) $minor / pow( 10, self::decimals( $currency ) ), self::decimals( $currency ) );
	}

	/** The amount as the gateways write it: "10.00", "1000", "1.250". */
	public static function plain( $amount, $currency ) {
		$d = self::decimals( $currency );
		return number_format( self::round( $amount, $currency ), $d, '.', '' );
	}

	/** Do two amounts match in their currency? */
	public static function same( $a, $b, $currency ) {
		return self::to_minor( $a, $currency ) === self::to_minor( $b, $currency );
	}

	/**
	 * An amount as text ("$10.00", "E£250.00", "10.000 KWD"), Western digits.
	 *
	 * @param float  $amount   Amount.
	 * @param string $currency ISO code.
	 * @return string
	 */
	public static function format( $amount, $currency ) {
		$currency = self::code( $currency );
		$currency = '' !== $currency ? $currency : self::site_currency();
		if ( function_exists( 'wc_price' ) ) {
			$text = html_entity_decode(
				wp_strip_all_tags(
					wc_price(
						(float) $amount,
						array(
							'currency' => $currency,
							'decimals' => self::decimals( $currency ),
						)
					)
				),
				ENT_QUOTES,
				'UTF-8'
			);
			return trim( str_replace( "\xC2\xA0", ' ', $text ) );
		}
		if ( self::code( Lms_Bridge::currency() ) === $currency ) {
			$t = Lms_Bridge::money( $amount, $currency );
			if ( '' !== $t ) {
				return $t;
			}
		}
		$sym = array(
			'USD' => '$',
			'EUR' => '€',
			'GBP' => '£',
			'EGP' => 'E£',
			'INR' => '₹',
			'TRY' => '₺',
			'JPY' => '¥',
		);
		$num = number_format( self::round( $amount, $currency ), self::decimals( $currency ), '.', ',' );
		return isset( $sym[ $currency ] ) ? $sym[ $currency ] . $num : $num . ' ' . $currency;
	}
}
