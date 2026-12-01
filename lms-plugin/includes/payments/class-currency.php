<?php
/**
 * Settings › Monetization › Currency and Currency Position.
 *
 * With WooCommerce active they are the same values as WooCommerce's
 * woocommerce_currency and woocommerce_currency_pos: saving either side
 * changes both. Without WooCommerce they drive Yalla LMS's own price display
 * (the yalla_lms_currency_symbol, _code and _position filters and format()).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Payments;

use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Currency {

	const KEY     = 'monetization.currency';
	const POS_KEY = 'monetization.currency_position';

	/** Set while one side writes the other, so the two hooks don't call each other back. */
	private static $syncing = false;

	/** Set while the raw stored settings are read. */
	private static $raw = false;

	/**
	 * Runs before the settings are first read: WooCommerce's currencies become
	 * choices in Monetization › Currency, and its values are what the settings read.
	 */
	public static function early() {
		add_filter( 'yalla_lms_settings_schema', array( __CLASS__, 'schema' ) );
		add_filter( 'option_' . Settings::OPTION, array( __CLASS__, 'read_from_store' ) );
	}

	public function register() {
		add_action( 'update_option_' . Settings::OPTION, array( __CLASS__, 'push_to_store' ), 10, 2 );
		add_action( 'add_option_' . Settings::OPTION, array( __CLASS__, 'push_added' ), 10, 2 );
		add_action( 'update_option_woocommerce_currency', array( __CLASS__, 'pull_from_store' ) );
		add_action( 'update_option_woocommerce_currency_pos', array( __CLASS__, 'pull_from_store' ) );
		add_filter( 'yalla_lms_currency_symbol', array( __CLASS__, 'symbol_filter' ) );
		add_filter( 'yalla_lms_currency_code', array( __CLASS__, 'code_filter' ) );
		add_filter( 'yalla_lms_currency_position', array( __CLASS__, 'position_filter' ) );
		add_filter( 'yalla_lms_settings_reset_keep', array( __CLASS__, 'reset_keep' ) );
	}

	/**
	 * "Reset to defaults" on Monetization keeps the store's currency: with
	 * WooCommerce it is the shop's own setting, and changing it changes every price.
	 *
	 * @param string[] $keep Setting keys kept.
	 * @return string[]
	 */
	public static function reset_keep( $keep ) {
		if ( self::store() ) {
			$keep[] = self::KEY;
			$keep[] = self::POS_KEY;
		}
		return $keep;
	}

	private static function store() {
		return function_exists( 'get_woocommerce_currency_symbols' ) && function_exists( 'get_woocommerce_currency_symbol' );
	}

	/* ------------------------------------------------------------- settings */

	/** Monetization › Currency also lists every currency WooCommerce knows. */
	public static function schema( $schema ) {
		if ( ! self::store() ) {
			return $schema;
		}
		foreach ( $schema as $ti => $tab ) {
			if ( 'monetization' !== $tab['id'] ) {
				continue;
			}
			foreach ( $tab['sections'] as $si => $sec ) {
				foreach ( $sec['fields'] as $fi => $f ) {
					if ( isset( $f['key'] ) && self::KEY === $f['key'] ) {
						$have = array_map( array( Money_Math::class, 'currency_code' ), $f['options'] );
						foreach ( array_keys( get_woocommerce_currency_symbols() ) as $code ) { // Symbols, not names: names are translated, too early here.
							if ( ! in_array( $code, $have, true ) ) {
								$f['options'][] = $code . ' (' . html_entity_decode( get_woocommerce_currency_symbol( $code ), ENT_QUOTES, 'UTF-8' ) . ')';
							}
						}
						$schema[ $ti ]['sections'][ $si ]['fields'][ $fi ] = $f;
					}
				}
			}
		}
		return $schema;
	}

	/** The Currency option whose code is $code (the first one listed). */
	public static function option_for( $code ) {
		$f = yalla_lms()->settings()->field( self::KEY );
		foreach ( $f ? (array) $f['options'] : array() as $o ) {
			if ( Money_Math::currency_code( $o ) === $code ) {
				return $o;
			}
		}
		return '';
	}

	/** With WooCommerce active, the settings read its currency and position. */
	public static function read_from_store( $value ) {
		if ( self::$raw || ! self::store() || ! is_array( $value ) || ! did_action( 'plugins_loaded' ) ) {
			return $value;
		}
		$code = (string) get_option( 'woocommerce_currency', '' );
		$pos  = array_search( (string) get_option( 'woocommerce_currency_pos', 'left' ), Money_Math::POSITIONS, true );
		if ( '' !== $code && Money_Math::currency_code( isset( $value[ self::KEY ] ) ? $value[ self::KEY ] : '' ) !== $code ) {
			self::$raw = true; // option_for() reads the settings.
			$opt       = self::option_for( $code );
			self::$raw = false;
			if ( '' !== $opt ) {
				$value[ self::KEY ] = $opt;
			}
		}
		if ( false !== $pos ) {
			$value[ self::POS_KEY ] = $pos;
		}
		return $value;
	}

	public static function push_added( $option, $value ) {
		self::push_to_store( array(), $value );
	}

	/** Saving Monetization › Currency writes WooCommerce's options. */
	public static function push_to_store( $old, $value ) {
		if ( self::$syncing || ! self::store() || ! is_array( $value ) ) {
			return;
		}
		self::$syncing = true;
		$code          = Money_Math::currency_code( isset( $value[ self::KEY ] ) ? $value[ self::KEY ] : '' );
		if ( '' !== $code && get_option( 'woocommerce_currency' ) !== $code && array_key_exists( $code, get_woocommerce_currency_symbols() ) ) {
			update_option( 'woocommerce_currency', $code );
		}
		$pos = isset( $value[ self::POS_KEY ], Money_Math::POSITIONS[ $value[ self::POS_KEY ] ] ) ? Money_Math::POSITIONS[ $value[ self::POS_KEY ] ] : '';
		if ( '' !== $pos && get_option( 'woocommerce_currency_pos' ) !== $pos ) {
			update_option( 'woocommerce_currency_pos', $pos );
		}
		self::$syncing = false;
	}

	/** Changing WooCommerce's currency or position stores it in Yalla LMS too (used if WooCommerce is turned off later). */
	public static function pull_from_store() {
		if ( self::$syncing || ! function_exists( 'yalla_lms' ) || ! yalla_lms()->settings() ) {
			return;
		}
		self::$syncing = true;
		$values        = array();
		$opt           = self::option_for( (string) get_option( 'woocommerce_currency', '' ) );
		if ( '' !== $opt ) {
			$values[ self::KEY ] = $opt;
		}
		$pos = array_search( (string) get_option( 'woocommerce_currency_pos', 'left' ), Money_Math::POSITIONS, true );
		if ( false !== $pos ) {
			$values[ self::POS_KEY ] = $pos;
		}
		if ( $values ) {
			yalla_lms()->settings()->update( $values );
		}
		self::$syncing = false;
	}

	/* -------------------------------------------------------------- display */

	/** ISO code of the shop currency. */
	public static function code() {
		if ( function_exists( 'get_woocommerce_currency' ) ) {
			return (string) get_woocommerce_currency();
		}
		$code = Money_Math::currency_code( (string) yalla_lms()->settings()->get( self::KEY, '' ) );
		return '' !== $code ? $code : 'USD';
	}

	/** Symbol of the shop currency. */
	public static function symbol() {
		if ( function_exists( 'get_woocommerce_currency_symbol' ) ) {
			return html_entity_decode( (string) get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8' );
		}
		return preg_match( '/\(([^)]+)\)/u', (string) yalla_lms()->settings()->get( self::KEY, '' ), $m ) ? $m[1] : '$';
	}

	/** left | right | left_space | right_space. */
	public static function position() {
		if ( function_exists( 'get_woocommerce_currency' ) ) {
			return (string) get_option( 'woocommerce_currency_pos', 'left' );
		}
		$pos = (string) yalla_lms()->settings()->get( self::POS_KEY, 'Left' );
		return isset( Money_Math::POSITIONS[ $pos ] ) ? Money_Math::POSITIONS[ $pos ] : 'left';
	}

	public static function symbol_filter( $symbol ) {
		return function_exists( 'get_woocommerce_currency_symbol' ) ? $symbol : self::symbol();
	}

	public static function code_filter( $code ) {
		return function_exists( 'get_woocommerce_currency' ) ? $code : self::code();
	}

	public static function position_filter( $pos ) {
		return self::position() ? self::position() : $pos;
	}

	/**
	 * An amount as plain text in the shop's currency format ("E£1,250.00").
	 *
	 * @param float  $amount   Amount.
	 * @param string $currency ISO code (default: the shop's).
	 * @return string
	 */
	public static function format( $amount, $currency = '' ) {
		if ( function_exists( 'wc_price' ) ) {
			$args = $currency ? array( 'currency' => $currency ) : array();
			$text = html_entity_decode( wp_strip_all_tags( wc_price( (float) $amount, $args ) ), ENT_QUOTES, 'UTF-8' );
			return trim( str_replace( "\xC2\xA0", ' ', $text ) );
		}
		return Money_Math::format( (float) $amount, self::symbol(), self::position(), 2 );
	}
}
