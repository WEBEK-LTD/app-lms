<?php
/**
 * The other language comes with the site: after the starter pages, a starter
 * template or the demo content are set up, their wording in the site's other
 * languages (Arabic for an English site, English for an Arabic one) is filled
 * in from Yalla LMS's and the theme's own texts. Whatever someone translated
 * or changed by hand is kept.
 *
 * Fillers listen on the yalla_lms_fill_translations filter: they get the
 * count so far and a locale, fill what they know in that language with
 * Content::fill() and friends, and return the count plus what they filled.
 *
 * @package YallaLMS
 */

namespace YallaLMS\I18n;

defined( 'ABSPATH' ) || exit;

final class Fill {

	const FILTER = 'yalla_lms_fill_translations';

	/** @var bool A run is going on (fillers that start setups don't start another). */
	private static $running = false;

	public static function register() {
		add_filter( self::FILTER, array( __CLASS__, 'own_pages' ), 8, 2 );
		// A starter template's content: after the theme built its own pages and menus.
		add_action( 'yalla_theme_tpl_content_imported', array( __CLASS__, 'after_setup' ), 99, 0 );
	}

	/** Whether anything fills translations (Yalla LMS's own pages always do). */
	public static function available() {
		return (bool) has_filter( self::FILTER );
	}

	/**
	 * The language that comes with this site: English for an Arabic site,
	 * Arabic otherwise.
	 *
	 * @return string Locale.
	 */
	public static function other_locale() {
		return 0 === strpos( Languages::default_locale(), 'ar' ) ? 'en_US' : 'ar';
	}

	/**
	 * After pages, a template or demo content were set up: turns on the other
	 * language when the site's languages were never chosen, then fills.
	 *
	 * @return int Items filled.
	 */
	public static function after_setup() {
		if ( self::$running ) {
			return 0;
		}
		Languages::offer( self::other_locale() );
		return self::run();
	}

	/**
	 * Fills every language of the site (or the ones given).
	 *
	 * @param string[]|null $locales Locales; null for all the site's other languages.
	 * @return int Items filled.
	 */
	public static function run( $locales = null ) {
		if ( self::$running ) {
			return 0;
		}
		$locales = null === $locales ? array_keys( Languages::settings()['langs'] ) : (array) $locales;
		if ( ! $locales ) {
			return 0;
		}
		self::$running = true;
		if ( function_exists( 'set_time_limit' ) ) {
			set_time_limit( 300 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- a few hundred items.
		}
		$n = 0;
		foreach ( $locales as $locale ) {
			$locale = Overrides::clean_locale( $locale );
			if ( '' === $locale || Languages::default_locale() === $locale ) {
				continue;
			}
			/**
			 * Fill the site's wording in a language from your own texts.
			 *
			 * @param int    $n      Items filled so far.
			 * @param string $locale Locale.
			 */
			$n = (int) apply_filters( 'yalla_lms_fill_translations', $n, $locale );
		}
		self::$running = false;
		return $n;
	}

	/**
	 * Runs a function with the interface texts (Yalla LMS, the theme,
	 * WooCommerce) in another language, then puts the language back. Works
	 * without WordPress's own files for that language.
	 *
	 * @param string   $locale Locale.
	 * @param callable $run    Function.
	 * @return mixed What the function returns.
	 */
	public static function in_locale( $locale, $run ) {
		if ( function_exists( 'switch_to_locale' ) && switch_to_locale( $locale ) ) {
			try {
				return $run();
			} finally {
				restore_previous_locale();
			}
		}
		if ( determine_locale() === $locale ) {
			return $run();
		}
		$to = function () use ( $locale ) {
			return $locale;
		};
		add_filter( 'locale', $to, 999 );
		add_filter( 'determine_locale', $to, 999 );
		self::reload_texts();
		try {
			return $run();
		} finally {
			remove_filter( 'locale', $to, 999 );
			remove_filter( 'determine_locale', $to, 999 );
			self::reload_texts();
		}
	}

	/** Unloads the loaded translations, so they load again in the language now set. */
	private static function reload_texts() {
		global $l10n;
		foreach ( array_keys( (array) $l10n ) as $domain ) {
			if ( 'default' !== $domain ) {
				unload_textdomain( $domain, true );
			}
		}
		if ( isset( $GLOBALS['wp_locale'] ) && class_exists( '\WP_Locale' ) ) {
			$GLOBALS['wp_locale'] = new \WP_Locale(); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the month and day names follow the language.
		}
	}

	/**
	 * Yalla LMS's and WooCommerce's own pages (Sign in, Dashboard, Shop, Cart…):
	 * their titles in the language, where the page still has its first title.
	 *
	 * @param int    $n      Count so far.
	 * @param string $locale Locale.
	 * @return int
	 */
	public static function own_pages( $n, $locale ) {
		$now  = self::own_page_titles();
		$then = self::in_locale(
			$locale,
			function () {
				return self::own_page_titles();
			}
		);
		foreach ( $now as $key => $row ) {
			$post = $row[0] > 0 ? get_post( $row[0] ) : null;
			if ( ! $post || 'page' !== $post->post_type || $post->post_title !== $row[1] || empty( $then[ $key ][1] ) ) {
				continue;
			}
			if ( Content::fill( $post->ID, $locale, array( 'title' => $then[ $key ][1] ) ) ) {
				++$n;
			}
		}
		// The cart and checkout blocks' own words (WooCommerce writes them into the page).
		foreach ( array(
			'cart'     => 'get_cart_block_content',
			'checkout' => 'get_checkout_block_content',
		) as $key => $method ) {
			$post = isset( $now[ $key ] ) && $now[ $key ][0] > 0 ? get_post( $now[ $key ][0] ) : null;
			if ( ! $post || ! class_exists( '\WC_Install' ) || ! method_exists( '\WC_Install', $method ) ) {
				continue;
			}
			$read = function () use ( $method ) {
				$m = new \ReflectionMethod( '\WC_Install', $method );
				$m->setAccessible( true );
				return (string) $m->invoke( null );
			};
			if ( trim( $post->post_content ) === trim( $read() ) && Content::fill( $post->ID, $locale, array( 'content' => self::in_locale( $locale, $read ) ) ) ) {
				++$n;
			}
		}
		return (int) $n;
	}

	/**
	 * The pages Yalla LMS and WooCommerce make, with their titles in the
	 * language now set: key => [ page id, title ].
	 *
	 * @return array<string, array{0:int,1:string}>
	 */
	public static function own_page_titles() {
		$s   = yalla_lms()->settings();
		$out = array(
			'dashboard'  => array( (int) get_option( 'yalla_lms_dashboard_page_id' ), __( 'Dashboard', 'yalla-lms' ) ),
			'sign-in'    => array( (int) get_option( 'yalla_lms_login_page_id' ), __( 'Sign in', 'yalla-lms' ) ),
			'delete'     => array( (int) get_option( 'yalla_lms_delete_page_id' ), __( 'Delete your account', 'yalla-lms' ) ),
			'student'    => array( (int) ( $s ? $s->get( 'advanced.student_registration_page', 0 ) : 0 ), __( 'Student Registration', 'yalla-lms' ) ),
			'instructor' => array( (int) ( $s ? $s->get( 'advanced.instructor_registration_page', 0 ) : 0 ), __( 'Instructor Registration', 'yalla-lms' ) ),
			'privacy'    => array( (int) get_option( 'wp_page_for_privacy_policy' ), __( 'Privacy Policy' ) ), // phpcs:ignore WordPress.WP.I18n.MissingArgDomain -- WordPress's own page title.
		);
		if ( function_exists( 'wc_get_page_id' ) ) {
			// phpcs:disable WordPress.WP.I18n.TextDomainMismatch -- WooCommerce's own page titles, in its translations.
			$out['shop']      = array( (int) wc_get_page_id( 'shop' ), _x( 'Shop', 'Page title', 'woocommerce' ) );
			$out['cart']      = array( (int) wc_get_page_id( 'cart' ), _x( 'Cart', 'Page title', 'woocommerce' ) );
			$out['checkout']  = array( (int) wc_get_page_id( 'checkout' ), _x( 'Checkout', 'Page title', 'woocommerce' ) );
			$out['myaccount'] = array( (int) wc_get_page_id( 'myaccount' ), _x( 'My account', 'Page title', 'woocommerce' ) );
			$out['refunds']   = array( (int) get_option( 'woocommerce_refund_returns_page_id' ), _x( 'Refund and Returns Policy', 'Page title', 'woocommerce' ) );
			// phpcs:enable
		}
		return $out;
	}
}
