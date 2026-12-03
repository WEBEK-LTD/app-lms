<?php
/**
 * Settings › Theme & Store and the Yalla theme's Customizer share one store:
 * the theme's mods. Reading yalla_lms_settings fills the theme.* keys from
 * the theme mods; saving them writes the theme mods and keeps no copy here.
 * Without the Yalla theme active, the values are kept in the theme's mods and
 * apply once it is activated.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Theme_Bridge {

	/** Home page rows (schema) => theme section keys, in the theme's default order. */
	const HOME = array(
		'Hero with stats' => 'hero',
		'Learning paths'  => 'paths',
		'Popular courses' => 'courses',
		'Why us (exams, certificates, live, protection, app)' => 'why',
		'Instructors'     => 'instructors',
		'From the shop'   => 'shop',
		'Testimonials'    => 'testimonials',
		'Journal'         => 'journal',
		'Questions'       => 'faq',
		'App download'    => 'app',
		'Newsletter'      => 'newsletter',
	);

	/** Home sections the theme hides until switched on. */
	const HOME_OFF = array( 'app', 'newsletter' );

	/** Switches: setting => [theme mod, default]. */
	const SWITCHES = array(
		'theme.sticky_header'                          => array( 'yalla_sticky', true ),
		'theme.language_switcher_in_header'            => array( 'yalla_lang_switch', true ),
		'theme.use_yalla_templates_for_woocommerce'    => array( 'yalla_woo', true ),
		'theme.courses_and_products_in_one_cart'       => array( 'yalla_one_cart', true ),
		'theme.better_together_offers'                 => array( 'yalla_offers', true ),
		'theme.cash_on_delivery_for_physical_products' => array( 'yalla_cod_physical', true ),
		'theme.arabic_uses_right_to_left_layout'       => array( 'yalla_rtl', true ),
	);

	/** One-of choices: setting => [theme mod, default mod value, option => mod value]. */
	const CHOICES = array(
		'theme.header_style' => array(
			'yalla_header',
			'floating',
			array(
				'Floating'      => 'floating',
				'Solid'         => 'solid',
				'Over the hero' => 'overlay',
			),
		),
		'theme.mini_cart'    => array(
			'yalla_minicart',
			'drawer',
			array(
				'Drawer'         => 'drawer',
				'Dropdown'       => 'dropdown',
				'Cart page only' => 'page',
			),
		),
	);

	/** Ticked lists: setting => [theme mod, default (comma-separated), option => key]. */
	const LISTS = array(
		'theme.page_builders'       => array(
			'yalla_builders',
			'gutenberg,elementor,yalla',
			array(
				'Gutenberg'    => 'gutenberg',
				'Elementor'    => 'elementor',
				'Yalla Editor' => 'yalla',
			),
		),
		'theme.checkout_fields'     => array(
			'yalla_checkout_fields',
			'name,email,phone,country,address,city',
			array(
				'Name'     => 'name',
				'Email'    => 'email',
				'Phone'    => 'phone',
				'Country'  => 'country',
				'Address'  => 'address',
				'City'     => 'city',
				'Postcode' => 'postcode',
				'Company'  => 'company',
			),
		),
		'theme.site_languages'      => array(
			'yalla_languages',
			'en,ar',
			array(
				'English' => 'en',
				'Arabic'  => 'ar',
				'Turkish' => 'tr',
				'French'  => 'fr',
			),
		),
		'theme.translation_plugins' => array(
			'yalla_translation',
			'wpml,polylang',
			array(
				'WPML'           => 'wpml',
				'Polylang'       => 'polylang',
				'TranslatePress' => 'translatepress',
			),
		),
	);

	/** Re-entry guard while the theme mods are written. */
	private static $writing = false;

	public function register() {
		add_filter( 'option_' . Settings::OPTION, array( $this, 'overlay' ) );
		add_filter( 'default_option_' . Settings::OPTION, array( $this, 'overlay' ) );
		add_filter( 'pre_update_option_' . Settings::OPTION, array( $this, 'write' ), 10, 2 );
	}

	/* ----------------------------------------------------------- pure parts */

	/** Every setting key this bridge keeps in the theme mods. */
	public static function keys() {
		return array_merge(
			array_keys( self::SWITCHES ),
			array_keys( self::CHOICES ),
			array_keys( self::LISTS ),
			array( 'theme.home_page_sections', 'theme.home_page_sections_shown', 'theme.show_a_second_currency_beside_prices', 'theme.second_currency_symbol', 'theme.exchange_rate' )
		);
	}

	/**
	 * Keys of a comma-separated (or array) list, kept to the allowed ones.
	 *
	 * @param mixed    $raw     Value.
	 * @param string[] $allowed Allowed keys.
	 * @return string[]
	 */
	private static function split( $raw, array $allowed ) {
		$given = is_array( $raw ) ? $raw : explode( ',', (string) $raw );
		$given = array_map( 'trim', array_map( 'strval', $given ) );
		return array_values( array_intersect( $allowed, $given ) );
	}

	/**
	 * Setting values from the theme mods.
	 *
	 * @param array      $mods Theme mods.
	 * @param array|null $woo  WooCommerce's phone and company field settings (phone, company => hidden | optional | required), or null to use the mods.
	 * @return array Setting key => value.
	 */
	public static function from_mods( array $mods, $woo = null ) {
		$get = function ( $name, $fallback ) use ( $mods ) {
			return array_key_exists( $name, $mods ) ? $mods[ $name ] : $fallback;
		};
		$out = array();
		foreach ( self::SWITCHES as $key => $m ) {
			$out[ $key ] = (bool) $get( $m[0], $m[1] );
		}
		foreach ( self::CHOICES as $key => $m ) {
			$label       = array_search( (string) $get( $m[0], $m[1] ), $m[2], true );
			$out[ $key ] = false !== $label ? $label : (string) array_search( $m[1], $m[2], true );
		}
		foreach ( self::LISTS as $key => $m ) {
			$on = self::split( $get( $m[0], $m[1] ), array_values( $m[2] ) );
			if ( 'theme.checkout_fields' === $key && is_array( $woo ) ) {
				$on = array_diff( $on, array( 'phone', 'company' ) );
				foreach ( array( 'phone', 'company' ) as $f ) {
					if ( isset( $woo[ $f ] ) && 'hidden' !== $woo[ $f ] ) {
						$on[] = $f;
					}
				}
			}
			$out[ $key ] = array();
			foreach ( $m[2] as $label => $k ) {
				if ( in_array( $k, $on, true ) ) {
					$out[ $key ][] = $label;
				}
			}
		}
		// Home sections: the theme keeps a show switch and an order number for each.
		$rank  = array();
		$shown = array();
		$i     = 0;
		foreach ( self::HOME as $label => $k ) {
			++$i;
			$rank[ $label ] = (int) $get( 'yalla_home_' . $k . '_order', $i ) * 100 + $i;
			if ( $get( 'yalla_home_' . $k, ! in_array( $k, self::HOME_OFF, true ) ) ) {
				$shown[] = $label;
			}
		}
		asort( $rank );
		$out['theme.home_page_sections']       = array_keys( $rank );
		$out['theme.home_page_sections_shown'] = $shown;
		// Second currency: sites saved before the switch existed show it when a symbol is set.
		$symbol = trim( (string) $get( 'yalla_second_currency', '' ) );
		$out['theme.show_a_second_currency_beside_prices'] = (bool) $get( 'yalla_second_on', '' !== $symbol );
		$out['theme.second_currency_symbol']               = $symbol;
		$rate                       = (string) $get( 'yalla_second_rate', '' );
		$out['theme.exchange_rate'] = is_numeric( $rate ) && (float) $rate > 0 ? 0 + $rate : '';
		return $out;
	}

	/**
	 * Theme mods with some setting values written into them.
	 *
	 * @param array $values Setting key => value (only the ones to write).
	 * @param array $mods   Current theme mods.
	 * @return array
	 */
	public static function to_mods( array $values, array $mods ) {
		foreach ( self::SWITCHES as $key => $m ) {
			if ( array_key_exists( $key, $values ) ) {
				$mods[ $m[0] ] = (bool) $values[ $key ];
			}
		}
		foreach ( self::CHOICES as $key => $m ) {
			if ( array_key_exists( $key, $values ) ) {
				$v             = (string) $values[ $key ];
				$v             = 'Floating glass' === $v ? 'Floating' : $v; // The 1.1.0 name of the floating header.
				$mods[ $m[0] ] = isset( $m[2][ $v ] ) ? $m[2][ $v ] : $m[1];
			}
		}
		foreach ( self::LISTS as $key => $m ) {
			if ( array_key_exists( $key, $values ) ) {
				$keys = array();
				foreach ( (array) $values[ $key ] as $label ) {
					if ( is_scalar( $label ) && isset( $m[2][ (string) $label ] ) ) {
						$keys[] = $m[2][ (string) $label ];
					}
				}
				$mods[ $m[0] ] = implode( ',', array_values( array_intersect( array_values( $m[2] ), $keys ) ) );
			}
		}
		if ( array_key_exists( 'theme.home_page_sections', $values ) ) {
			$pos = 0;
			foreach ( (array) $values['theme.home_page_sections'] as $label ) {
				if ( is_scalar( $label ) && isset( self::HOME[ (string) $label ] ) ) {
					$mods[ 'yalla_home_' . self::HOME[ (string) $label ] . '_order' ] = ++$pos;
				}
			}
		}
		if ( array_key_exists( 'theme.home_page_sections_shown', $values ) ) {
			$shown = array_map( 'strval', array_filter( (array) $values['theme.home_page_sections_shown'], 'is_scalar' ) );
			foreach ( self::HOME as $label => $k ) {
				$mods[ 'yalla_home_' . $k ] = in_array( $label, $shown, true );
			}
		}
		if ( array_key_exists( 'theme.show_a_second_currency_beside_prices', $values ) ) {
			$mods['yalla_second_on'] = (bool) $values['theme.show_a_second_currency_beside_prices'];
		}
		if ( array_key_exists( 'theme.second_currency_symbol', $values ) ) {
			$mods['yalla_second_currency'] = trim( (string) $values['theme.second_currency_symbol'] );
		}
		if ( array_key_exists( 'theme.exchange_rate', $values ) ) {
			$rate                      = str_replace( ',', '.', trim( (string) $values['theme.exchange_rate'] ) );
			$mods['yalla_second_rate'] = is_numeric( $rate ) && (float) $rate > 0 ? (string) (float) $rate : '';
		}
		return $mods;
	}

	/* ------------------------------------------------------------ WordPress */

	/** Is the Yalla theme (or a child of it) active? */
	public static function theme_active() {
		return 'yalla' === get_option( 'template' );
	}

	/** The option holding the theme mods these settings live in. */
	public static function mods_option() {
		return self::theme_active() ? 'theme_mods_' . get_option( 'stylesheet' ) : 'theme_mods_yalla';
	}

	/** WooCommerce's own phone and company settings, when the theme uses them. */
	private static function woo_fields() {
		if ( ! self::theme_active() || ! class_exists( '\WooCommerce' ) ) {
			return null;
		}
		return array(
			'phone'   => (string) get_option( 'woocommerce_checkout_phone_field', 'optional' ),
			'company' => (string) get_option( 'woocommerce_checkout_company_field', 'hidden' ),
		);
	}

	/** Current theme mods. */
	private static function mods() {
		$mods = get_option( self::mods_option(), array() );
		return is_array( $mods ) ? $mods : array();
	}

	/**
	 * Reading the settings: the theme.* keys come from the theme mods.
	 *
	 * @param mixed $value Stored settings.
	 * @return array
	 */
	public function overlay( $value ) {
		$value = is_array( $value ) ? $value : array();
		return array_merge( $value, self::from_mods( self::mods(), self::woo_fields() ) );
	}

	/**
	 * Saving the settings: changed theme.* values go to the theme mods, and
	 * none of them stays in yalla_lms_settings.
	 *
	 * @param mixed $value New settings.
	 * @param mixed $old   Old settings.
	 * @return mixed
	 */
	public function write( $value, $old ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the filter's arguments.
		if ( ! is_array( $value ) || self::$writing ) {
			return $value;
		}
		$now     = self::from_mods( self::mods(), self::woo_fields() );
		$changed = array();
		foreach ( self::keys() as $key ) {
			if ( array_key_exists( $key, $value ) && $value[ $key ] !== $now[ $key ] ) {
				$changed[ $key ] = $value[ $key ];
			}
			unset( $value[ $key ] );
		}
		if ( $changed ) {
			self::$writing = true;
			update_option( self::mods_option(), self::to_mods( $changed, self::mods() ) );
			self::$writing = false;
		}
		return $value;
	}
}
