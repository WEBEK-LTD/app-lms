<?php
/**
 * Countries for the phone field: ISO code => [ English name, calling code ].
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Every country with its calling code.
 *
 * @return array<string,array{0:string,1:string}>
 */
function yf_auth_countries_raw() {
	return array(
		'AF' => array( 'Afghanistan', '93' ), 'AL' => array( 'Albania', '355' ), 'DZ' => array( 'Algeria', '213' ), 'AD' => array( 'Andorra', '376' ), 'AO' => array( 'Angola', '244' ), // phpcs:ignore
		'AG' => array( 'Antigua and Barbuda', '1268' ), 'AR' => array( 'Argentina', '54' ), 'AM' => array( 'Armenia', '374' ), 'AU' => array( 'Australia', '61' ), 'AT' => array( 'Austria', '43' ), // phpcs:ignore
		'AZ' => array( 'Azerbaijan', '994' ), 'BS' => array( 'Bahamas', '1242' ), 'BH' => array( 'Bahrain', '973' ), 'BD' => array( 'Bangladesh', '880' ), 'BB' => array( 'Barbados', '1246' ), // phpcs:ignore
		'BY' => array( 'Belarus', '375' ), 'BE' => array( 'Belgium', '32' ), 'BZ' => array( 'Belize', '501' ), 'BJ' => array( 'Benin', '229' ), 'BT' => array( 'Bhutan', '975' ), // phpcs:ignore
		'BO' => array( 'Bolivia', '591' ), 'BA' => array( 'Bosnia and Herzegovina', '387' ), 'BW' => array( 'Botswana', '267' ), 'BR' => array( 'Brazil', '55' ), 'BN' => array( 'Brunei', '673' ), // phpcs:ignore
		'BG' => array( 'Bulgaria', '359' ), 'BF' => array( 'Burkina Faso', '226' ), 'BI' => array( 'Burundi', '257' ), 'KH' => array( 'Cambodia', '855' ), 'CM' => array( 'Cameroon', '237' ), // phpcs:ignore
		'CA' => array( 'Canada', '1' ), 'CV' => array( 'Cape Verde', '238' ), 'CF' => array( 'Central African Republic', '236' ), 'TD' => array( 'Chad', '235' ), 'CL' => array( 'Chile', '56' ), // phpcs:ignore
		'CN' => array( 'China', '86' ), 'CO' => array( 'Colombia', '57' ), 'KM' => array( 'Comoros', '269' ), 'CG' => array( 'Congo', '242' ), 'CD' => array( 'Congo (DRC)', '243' ), // phpcs:ignore
		'CR' => array( 'Costa Rica', '506' ), 'CI' => array( 'Côte d’Ivoire', '225' ), 'HR' => array( 'Croatia', '385' ), 'CU' => array( 'Cuba', '53' ), 'CY' => array( 'Cyprus', '357' ), // phpcs:ignore
		'CZ' => array( 'Czechia', '420' ), 'DK' => array( 'Denmark', '45' ), 'DJ' => array( 'Djibouti', '253' ), 'DM' => array( 'Dominica', '1767' ), 'DO' => array( 'Dominican Republic', '1809' ), // phpcs:ignore
		'EC' => array( 'Ecuador', '593' ), 'EG' => array( 'Egypt', '20' ), 'SV' => array( 'El Salvador', '503' ), 'GQ' => array( 'Equatorial Guinea', '240' ), 'ER' => array( 'Eritrea', '291' ), // phpcs:ignore
		'EE' => array( 'Estonia', '372' ), 'SZ' => array( 'Eswatini', '268' ), 'ET' => array( 'Ethiopia', '251' ), 'FJ' => array( 'Fiji', '679' ), 'FI' => array( 'Finland', '358' ), // phpcs:ignore
		'FR' => array( 'France', '33' ), 'GA' => array( 'Gabon', '241' ), 'GM' => array( 'Gambia', '220' ), 'GE' => array( 'Georgia', '995' ), 'DE' => array( 'Germany', '49' ), // phpcs:ignore
		'GH' => array( 'Ghana', '233' ), 'GR' => array( 'Greece', '30' ), 'GD' => array( 'Grenada', '1473' ), 'GT' => array( 'Guatemala', '502' ), 'GN' => array( 'Guinea', '224' ), // phpcs:ignore
		'GW' => array( 'Guinea-Bissau', '245' ), 'GY' => array( 'Guyana', '592' ), 'HT' => array( 'Haiti', '509' ), 'HN' => array( 'Honduras', '504' ), 'HK' => array( 'Hong Kong', '852' ), // phpcs:ignore
		'HU' => array( 'Hungary', '36' ), 'IS' => array( 'Iceland', '354' ), 'IN' => array( 'India', '91' ), 'ID' => array( 'Indonesia', '62' ), 'IR' => array( 'Iran', '98' ), // phpcs:ignore
		'IQ' => array( 'Iraq', '964' ), 'IE' => array( 'Ireland', '353' ), 'IL' => array( 'Israel', '972' ), 'IT' => array( 'Italy', '39' ), 'JM' => array( 'Jamaica', '1876' ), // phpcs:ignore
		'JP' => array( 'Japan', '81' ), 'JO' => array( 'Jordan', '962' ), 'KZ' => array( 'Kazakhstan', '7' ), 'KE' => array( 'Kenya', '254' ), 'KW' => array( 'Kuwait', '965' ), // phpcs:ignore
		'KG' => array( 'Kyrgyzstan', '996' ), 'LA' => array( 'Laos', '856' ), 'LV' => array( 'Latvia', '371' ), 'LB' => array( 'Lebanon', '961' ), 'LS' => array( 'Lesotho', '266' ), // phpcs:ignore
		'LR' => array( 'Liberia', '231' ), 'LY' => array( 'Libya', '218' ), 'LI' => array( 'Liechtenstein', '423' ), 'LT' => array( 'Lithuania', '370' ), 'LU' => array( 'Luxembourg', '352' ), // phpcs:ignore
		'MO' => array( 'Macau', '853' ), 'MG' => array( 'Madagascar', '261' ), 'MW' => array( 'Malawi', '265' ), 'MY' => array( 'Malaysia', '60' ), 'MV' => array( 'Maldives', '960' ), // phpcs:ignore
		'ML' => array( 'Mali', '223' ), 'MT' => array( 'Malta', '356' ), 'MR' => array( 'Mauritania', '222' ), 'MU' => array( 'Mauritius', '230' ), 'MX' => array( 'Mexico', '52' ), // phpcs:ignore
		'MD' => array( 'Moldova', '373' ), 'MC' => array( 'Monaco', '377' ), 'MN' => array( 'Mongolia', '976' ), 'ME' => array( 'Montenegro', '382' ), 'MA' => array( 'Morocco', '212' ), // phpcs:ignore
		'MZ' => array( 'Mozambique', '258' ), 'MM' => array( 'Myanmar', '95' ), 'NA' => array( 'Namibia', '264' ), 'NP' => array( 'Nepal', '977' ), 'NL' => array( 'Netherlands', '31' ), // phpcs:ignore
		'NZ' => array( 'New Zealand', '64' ), 'NI' => array( 'Nicaragua', '505' ), 'NE' => array( 'Niger', '227' ), 'NG' => array( 'Nigeria', '234' ), 'MK' => array( 'North Macedonia', '389' ), // phpcs:ignore
		'NO' => array( 'Norway', '47' ), 'OM' => array( 'Oman', '968' ), 'PK' => array( 'Pakistan', '92' ), 'PS' => array( 'Palestine', '970' ), 'PA' => array( 'Panama', '507' ), // phpcs:ignore
		'PG' => array( 'Papua New Guinea', '675' ), 'PY' => array( 'Paraguay', '595' ), 'PE' => array( 'Peru', '51' ), 'PH' => array( 'Philippines', '63' ), 'PL' => array( 'Poland', '48' ), // phpcs:ignore
		'PT' => array( 'Portugal', '351' ), 'PR' => array( 'Puerto Rico', '1787' ), 'QA' => array( 'Qatar', '974' ), 'RE' => array( 'Réunion', '262' ), 'RO' => array( 'Romania', '40' ), // phpcs:ignore
		'RU' => array( 'Russia', '7' ), 'RW' => array( 'Rwanda', '250' ), 'KN' => array( 'Saint Kitts and Nevis', '1869' ), 'LC' => array( 'Saint Lucia', '1758' ), 'SM' => array( 'San Marino', '378' ), // phpcs:ignore
		'SA' => array( 'Saudi Arabia', '966' ), 'SN' => array( 'Senegal', '221' ), 'RS' => array( 'Serbia', '381' ), 'SC' => array( 'Seychelles', '248' ), 'SL' => array( 'Sierra Leone', '232' ), // phpcs:ignore
		'SG' => array( 'Singapore', '65' ), 'SK' => array( 'Slovakia', '421' ), 'SI' => array( 'Slovenia', '386' ), 'SO' => array( 'Somalia', '252' ), 'ZA' => array( 'South Africa', '27' ), // phpcs:ignore
		'KR' => array( 'South Korea', '82' ), 'SS' => array( 'South Sudan', '211' ), 'ES' => array( 'Spain', '34' ), 'LK' => array( 'Sri Lanka', '94' ), 'SD' => array( 'Sudan', '249' ), // phpcs:ignore
		'SR' => array( 'Suriname', '597' ), 'SE' => array( 'Sweden', '46' ), 'CH' => array( 'Switzerland', '41' ), 'SY' => array( 'Syria', '963' ), 'TW' => array( 'Taiwan', '886' ), // phpcs:ignore
		'TJ' => array( 'Tajikistan', '992' ), 'TZ' => array( 'Tanzania', '255' ), 'TH' => array( 'Thailand', '66' ), 'TG' => array( 'Togo', '228' ), 'TT' => array( 'Trinidad and Tobago', '1868' ), // phpcs:ignore
		'TN' => array( 'Tunisia', '216' ), 'TR' => array( 'Türkiye', '90' ), 'TM' => array( 'Turkmenistan', '993' ), 'UG' => array( 'Uganda', '256' ), 'UA' => array( 'Ukraine', '380' ), // phpcs:ignore
		'AE' => array( 'United Arab Emirates', '971' ), 'GB' => array( 'United Kingdom', '44' ), 'US' => array( 'United States', '1' ), 'UY' => array( 'Uruguay', '598' ), 'UZ' => array( 'Uzbekistan', '998' ), // phpcs:ignore
		'VE' => array( 'Venezuela', '58' ), 'VN' => array( 'Vietnam', '84' ), 'YE' => array( 'Yemen', '967' ), 'ZM' => array( 'Zambia', '260' ), 'ZW' => array( 'Zimbabwe', '263' ), // phpcs:ignore
		// French overseas departments and territories, Gibraltar and Kosovo dial their own codes.
		'GP' => array( 'Guadeloupe', '590' ), 'MQ' => array( 'Martinique', '596' ), 'GF' => array( 'French Guiana', '594' ), 'YT' => array( 'Mayotte', '262' ), 'NC' => array( 'New Caledonia', '687' ), // phpcs:ignore
		'PF' => array( 'French Polynesia', '689' ), 'GI' => array( 'Gibraltar', '350' ), 'XK' => array( 'Kosovo', '383' ), // phpcs:ignore
	);
}

/**
 * Countries in the visitor's language (PHP intl, else WooCommerce's own
 * translated names), sorted by name, with the shop's default country first
 * unless $by_name_only.
 *
 * @param bool $by_name_only Keep the plain name order.
 * @return array<int,array{0:string,1:string,2:string}> [ iso, name, calling code ].
 */
function yf_auth_countries( $by_name_only = false ) {
	static $cache = array();
	$lang = yf_lang();
	$slot = $lang . ( $by_name_only ? ':az' : '' );
	if ( isset( $cache[ $slot ] ) ) {
		return $cache[ $slot ];
	}
	$locale = yf_all_langs()[ $lang ]['locale'];
	$intl   = class_exists( 'Locale' );
	$wc     = array();
	if ( ! $intl && 'en' !== $lang && function_exists( 'WC' ) && WC()->countries ) {
		$wc = (array) WC()->countries->get_countries();
	}
	$out = array();
	foreach ( yf_auth_countries_raw() as $iso => $c ) {
		$name = $c[0];
		if ( $intl && 'en' !== $lang ) {
			$n = Locale::getDisplayRegion( '-' . $iso, $locale );
			if ( is_string( $n ) && '' !== $n && $n !== $iso ) {
				$name = $n;
			}
		} elseif ( isset( $wc[ $iso ] ) && '' !== trim( (string) $wc[ $iso ] ) ) {
			$name = trim( wp_strip_all_tags( html_entity_decode( (string) $wc[ $iso ], ENT_QUOTES, 'UTF-8' ) ) );
		}
		$out[] = array( $iso, $name, $c[1] );
	}
	$coll = $intl && class_exists( 'Collator' ) ? new Collator( $locale ) : null;
	usort(
		$out,
		function ( $a, $b ) use ( $coll ) {
			return $coll ? $coll->compare( $a[1], $b[1] ) : strcasecmp( remove_accents( $a[1] ), remove_accents( $b[1] ) );
		}
	);
	$first = $by_name_only ? '' : yf_auth_default_country();
	foreach ( $out as $i => $c ) {
		if ( $c[0] === $first ) {
			unset( $out[ $i ] );
			array_unshift( $out, $c );
			break;
		}
	}
	$cache[ $slot ] = array_values( $out );
	return $cache[ $slot ];
}

/**
 * The default country of the phone field.
 *
 * @return string ISO code.
 */
function yf_auth_default_country() {
	$iso = strtoupper( (string) yf_opt( 'auth.country', 'MA' ) );
	return isset( yf_auth_countries_raw()[ $iso ] ) ? $iso : 'MA';
}

/**
 * Calling code of a country.
 *
 * @param string $iso ISO code.
 * @return string Digits.
 */
function yf_auth_dial( $iso ) {
	$all = yf_auth_countries_raw();
	$iso = strtoupper( (string) $iso );
	return isset( $all[ $iso ] ) ? $all[ $iso ][1] : $all[ yf_auth_default_country() ][1];
}
