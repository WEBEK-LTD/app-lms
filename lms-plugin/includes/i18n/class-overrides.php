<?php
/**
 * Yalla Admin › Translations: the site's own wording for Yalla LMS and the
 * Yalla theme, in every language, edited inside Yalla Admin (no translation
 * plugin). The shipped translations stay as they are; what the site changes is
 * kept in options and applied over them through WordPress's gettext filters
 * (PHP) and script translations (JavaScript), so updates never lose it.
 *
 * A language without shipped files (French, say) can be added: its texts start
 * from English and every change is used at once.
 *
 * @package YallaLMS
 */

namespace YallaLMS\I18n;

defined( 'ABSPATH' ) || exit;

final class Overrides {

	/** Option prefix: yalla_lms_i18n_{domain}_{locale} => [ key => string | string[] ]. */
	const PREFIX = 'yalla_lms_i18n_';

	/** Languages added by the site (locales without shipped files). */
	const LANGS = 'yalla_lms_i18n_langs';

	/** Context separator, as in .mo files. */
	const EOT = "\4";

	/** @var array<string, array> Loaded overrides by domain|locale. */
	private static $cache = array();

	public function register() {
		// Fixed names: domains() translates its labels, which must not run before init.
		foreach ( array( 'yalla-lms', 'yalla' ) as $domain ) {
			add_filter( 'gettext_' . $domain, array( __CLASS__, 'gettext' ), 20, 3 );
			add_filter( 'gettext_with_context_' . $domain, array( __CLASS__, 'gettext_context' ), 20, 4 );
			add_filter( 'ngettext_' . $domain, array( __CLASS__, 'ngettext' ), 20, 5 );
			add_filter( 'ngettext_with_context_' . $domain, array( __CLASS__, 'ngettext_context' ), 20, 6 );
		}
		add_filter( 'load_script_translations', array( __CLASS__, 'script' ), 20, 4 );
	}

	/**
	 * The text domains the editor covers, with where their files are.
	 *
	 * @return array<string, array{label:string, dir:string, file:string}> file: "{locale}" placeholder.
	 */
	public static function domains() {
		$out   = array(
			'yalla-lms' => array(
				'label' => 'Yalla LMS',
				'dir'   => YALLA_LMS_DIR . 'languages/',
				'file'  => 'yalla-lms-{locale}',
				'pot'   => 'yalla-lms.pot',
			),
		);
		$theme = trailingslashit( get_template_directory() ) . 'languages/';
		if ( is_readable( $theme . 'yalla.pot' ) ) {
			$out['yalla'] = array(
				'label' => __( 'Yalla theme', 'yalla-lms' ),
				'dir'   => $theme,
				'file'  => '{locale}',
				'pot'   => 'yalla.pot',
			);
		}
		return $out;
	}

	/**
	 * Languages the editor offers: English, the shipped ones, the site's own
	 * language and the ones the site added.
	 *
	 * @return array<string, string> locale => name.
	 */
	public static function languages() {
		$names = array(
			'en_US' => 'English',
			'ar'    => 'العربية',
			'tr_TR' => 'Türkçe',
			'fr_FR' => 'Français',
			'de_DE' => 'Deutsch',
			'es_ES' => 'Español',
		);
		$list  = array( 'en_US', 'ar', 'tr_TR' );
		$site  = (string) get_option( 'WPLANG', '' );
		if ( '' !== $site ) {
			$list[] = $site;
		}
		$list = array_values( array_unique( array_merge( $list, self::added() ) ) );
		$out  = array();
		foreach ( $list as $l ) {
			$out[ $l ] = isset( $names[ $l ] ) ? $names[ $l ] : $l;
		}
		return $out;
	}

	/** @return string[] Locales the site added. */
	public static function added() {
		$a = get_option( self::LANGS, array() );
		return is_array( $a ) ? array_values( array_filter( array_map( array( __CLASS__, 'clean_locale' ), $a ) ) ) : array();
	}

	/**
	 * A locale code, or ''.
	 *
	 * @param string $l Locale.
	 * @return string
	 */
	public static function clean_locale( $l ) {
		$l = (string) $l;
		return preg_match( '/^[a-z]{2,3}(_[A-Z]{2})?(_[a-z0-9]+)?$/', $l ) ? $l : '';
	}

	/**
	 * Adds a language to edit.
	 *
	 * @param string $locale Locale.
	 * @return bool
	 */
	public static function add_language( $locale ) {
		$locale = self::clean_locale( $locale );
		if ( '' === $locale ) {
			return false;
		}
		$a = self::added();
		if ( ! in_array( $locale, $a, true ) ) {
			$a[] = $locale;
			update_option( self::LANGS, $a, false );
		}
		return true;
	}

	/**
	 * The key of a string: "context\4msgid".
	 *
	 * @param string $msgid   Text.
	 * @param string $context Context.
	 * @return string
	 */
	public static function key( $msgid, $context = '' ) {
		return '' !== (string) $context ? $context . self::EOT . $msgid : (string) $msgid;
	}

	/** The language strings are shown in right now (the visitor's, in the theme's switcher too). */
	private static function locale() {
		return function_exists( 'determine_locale' ) ? determine_locale() : get_locale();
	}

	/**
	 * Overrides of a domain in a language.
	 *
	 * @param string $domain Domain.
	 * @param string $locale Locale.
	 * @return array
	 */
	public static function get( $domain, $locale ) {
		$id = $domain . '|' . $locale;
		if ( ! isset( self::$cache[ $id ] ) ) {
			$o                  = get_option( self::PREFIX . $domain . '_' . $locale, array() );
			self::$cache[ $id ] = is_array( $o ) ? $o : array();
		}
		return self::$cache[ $id ];
	}

	/**
	 * Saves (or, with an empty value, removes) one override.
	 *
	 * @param string          $domain Domain.
	 * @param string          $locale Locale.
	 * @param string          $key    String key.
	 * @param string|string[] $value  Text, or plural forms.
	 */
	public static function set( $domain, $locale, $key, $value ) {
		$all = self::get( $domain, $locale );
		$val = is_array( $value ) ? array_values( array_map( array( __CLASS__, 'clean_text' ), $value ) ) : self::clean_text( $value );
		if ( ( is_array( $val ) && ! array_filter( $val, 'strlen' ) ) || ( ! is_array( $val ) && '' === $val ) ) {
			unset( $all[ $key ] );
		} else {
			$all[ $key ] = $val;
		}
		self::store( $domain, $locale, $all );
	}

	/**
	 * Writes a language's overrides.
	 *
	 * @param string $domain Domain.
	 * @param string $locale Locale.
	 * @param array  $all    Overrides.
	 */
	public static function store( $domain, $locale, array $all ) {
		$name = self::PREFIX . $domain . '_' . $locale;
		if ( $all ) {
			update_option( $name, $all, true );
		} else {
			delete_option( $name );
		}
		self::$cache[ $domain . '|' . $locale ] = $all;
	}

	/**
	 * Text as a translation may carry it. Control characters go; markup is
	 * checked only when there is any (so "Q&A" stays "Q&A"), and only
	 * administrators edit these. Every string is then escaped where it is shown,
	 * exactly like the shipped one.
	 *
	 * @param mixed $t Text.
	 * @return string
	 */
	public static function clean_text( $t ) {
		$t = wp_check_invalid_utf8( (string) $t );
		$t = (string) preg_replace( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $t );
		$t = function_exists( 'mb_substr' ) ? mb_substr( $t, 0, 4000 ) : substr( $t, 0, 4000 );
		return false !== strpos( $t, '<' ) ? wp_kses_post( $t ) : $t;
	}

	/* ------------------------------------------------------------- filters */

	/**
	 * The override of a string in the current language, or null.
	 *
	 * @param string $domain Domain.
	 * @param string $key    Key.
	 * @return string|string[]|null
	 */
	private static function find( $domain, $key ) {
		$o = self::get( $domain, self::locale() );
		return $o && isset( $o[ $key ] ) ? $o[ $key ] : null;
	}

	public static function gettext( $translation, $text, $domain = '' ) {
		$d = '' !== $domain ? $domain : self::filter_domain( 'gettext_' );
		$v = self::find( $d, (string) $text );
		return is_string( $v ) ? $v : $translation;
	}

	public static function gettext_context( $translation, $text, $context, $domain = '' ) {
		$d = '' !== $domain ? $domain : self::filter_domain( 'gettext_with_context_' );
		$v = self::find( $d, self::key( $text, $context ) );
		return is_string( $v ) ? $v : $translation;
	}

	public static function ngettext( $translation, $single, $plural, $number, $domain = '' ) {
		$d = '' !== $domain ? $domain : self::filter_domain( 'ngettext_' );
		return self::plural( $translation, self::find( $d, (string) $single ), $number, $d );
	}

	public static function ngettext_context( $translation, $single, $plural, $number, $context, $domain = '' ) {
		$d = '' !== $domain ? $domain : self::filter_domain( 'ngettext_with_context_' );
		return self::plural( $translation, self::find( $d, self::key( $single, $context ) ), $number, $d );
	}

	/**
	 * The domain of the gettext_{domain} filter running now (the domain-specific
	 * filters don't pass it).
	 *
	 * @param string $prefix Filter prefix.
	 * @return string
	 */
	private static function filter_domain( $prefix ) {
		$f = (string) current_filter();
		return 0 === strpos( $f, $prefix ) ? substr( $f, strlen( $prefix ) ) : '';
	}

	/**
	 * The plural form of an override for a number.
	 *
	 * @param string               $translation WordPress's answer.
	 * @param string|string[]|null $forms       Override.
	 * @param int                  $number      Number.
	 * @param string               $domain      Domain.
	 * @return string
	 */
	private static function plural( $translation, $forms, $number, $domain ) {
		if ( null === $forms ) {
			return $translation;
		}
		unset( $domain );
		$forms = (array) $forms;
		$i     = self::plural_index( self::locale(), (int) $number );
		$pick  = isset( $forms[ $i ] ) && '' !== $forms[ $i ] ? $forms[ $i ] : ( isset( $forms[0] ) ? $forms[0] : '' );
		return '' !== $pick ? $pick : $translation;
	}

	/**
	 * JavaScript translations: the overrides merged into the JSON WordPress
	 * hands to wp.i18n for Yalla LMS and Yalla theme scripts.
	 *
	 * @param string|false $json   Translations JSON.
	 * @param string       $file   File.
	 * @param string       $handle Script.
	 * @param string       $domain Domain.
	 * @return string|false
	 */
	public static function script( $json, $file, $handle, $domain ) {
		if ( ! isset( self::domains()[ $domain ] ) ) {
			return $json;
		}
		$o = self::get( $domain, self::locale() );
		if ( ! $o ) {
			return $json;
		}
		$data = is_string( $json ) ? json_decode( $json, true ) : null;
		if ( ! is_array( $data ) ) {
			$data = array(
				'domain'      => $domain,
				'locale_data' => array(
					$domain => array(
						'' => array(
							'domain' => $domain,
							'lang'   => self::locale(),
						),
					),
				),
			);
		}
		$set = isset( $data['locale_data'][ $domain ] ) ? $domain : ( isset( $data['locale_data']['messages'] ) ? 'messages' : $domain );
		if ( empty( $data['locale_data'][ $set ]['']['plural_forms'] ) ) {
			$rule = self::plural_rule( self::locale() );
			$data['locale_data'][ $set ]['']['plural_forms'] = 'nplurals=' . $rule[0] . '; plural=(' . $rule[1] . ');';
		}
		foreach ( $o as $key => $val ) {
			$data['locale_data'][ $set ][ $key ] = array_values( (array) $val );
		}
		return (string) wp_json_encode( $data );
	}

	/* ------------------------------------------------------------- strings */

	/**
	 * Every string of a domain with its shipped translation in a language,
	 * cached per file version.
	 *
	 * @param string $domain Domain.
	 * @param string $locale Locale.
	 * @return array<string, array{c:string, s:string, p:string, t:string[]}> key => context, singular, plural, shipped forms.
	 */
	public static function catalog( $domain, $locale ) {
		$d = self::domains();
		if ( ! isset( $d[ $domain ] ) ) {
			return array();
		}
		$pot = $d[ $domain ]['dir'] . $d[ $domain ]['pot'];
		$mo  = $d[ $domain ]['dir'] . str_replace( '{locale}', $locale, $d[ $domain ]['file'] ) . '.mo';
		$ver = md5( $domain . $locale . ( is_readable( $pot ) ? filemtime( $pot ) . filesize( $pot ) : '' ) . ( is_readable( $mo ) ? filemtime( $mo ) . filesize( $mo ) : '' ) );
		$hit = get_transient( 'yalla_lms_i18n_cat_' . $ver );
		if ( is_array( $hit ) ) {
			return $hit;
		}
		require_once ABSPATH . WPINC . '/pomo/po.php';
		require_once ABSPATH . WPINC . '/pomo/mo.php';
		$out = array();
		$po  = new \PO();
		if ( is_readable( $pot ) && $po->import_from_file( $pot ) ) {
			foreach ( $po->entries as $e ) {
				$out[ self::key( $e->singular, (string) $e->context ) ] = array(
					'c' => (string) $e->context,
					's' => (string) $e->singular,
					'p' => (string) $e->plural,
					't' => array(),
				);
			}
		}
		$m = new \MO();
		if ( 'en_US' !== $locale && is_readable( $mo ) && $m->import_from_file( $mo ) ) {
			foreach ( $m->entries as $e ) {
				$k = self::key( $e->singular, (string) $e->context );
				if ( ! isset( $out[ $k ] ) ) {
					$out[ $k ] = array(
						'c' => (string) $e->context,
						's' => (string) $e->singular,
						'p' => (string) $e->plural,
						't' => array(),
					);
				}
				$out[ $k ]['t'] = array_values( (array) $e->translations );
			}
		}
		set_transient( 'yalla_lms_i18n_cat_' . $ver, $out, DAY_IN_SECONDS );
		return $out;
	}

	/**
	 * The gettext plural rule of a language: how many forms, and which form a
	 * number takes. Languages not listed use English's rule (one, many).
	 *
	 * @param string $locale Locale.
	 * @return array{0:int,1:string}
	 */
	public static function plural_rule( $locale ) {
		$lang  = strtok( (string) $locale, '_' );
		$rules = array(
			'ar' => array( 6, 'n==0 ? 0 : n==1 ? 1 : n==2 ? 2 : n%100>=3 && n%100<=10 ? 3 : n%100>=11 ? 4 : 5' ),
			'fr' => array( 2, 'n > 1' ),
			'pt' => 'pt_BR' === $locale ? array( 2, 'n > 1' ) : array( 2, 'n != 1' ),
			'tr' => array( 2, 'n > 1' ),
			'fa' => array( 2, 'n > 1' ),
			'id' => array( 1, '0' ),
			'ja' => array( 1, '0' ),
			'ko' => array( 1, '0' ),
			'zh' => array( 1, '0' ),
			'ru' => array( 3, 'n%10==1 && n%100!=11 ? 0 : n%10>=2 && n%10<=4 && (n%100<10 || n%100>=20) ? 1 : 2' ),
			'uk' => array( 3, 'n%10==1 && n%100!=11 ? 0 : n%10>=2 && n%10<=4 && (n%100<10 || n%100>=20) ? 1 : 2' ),
			'pl' => array( 3, 'n==1 ? 0 : n%10>=2 && n%10<=4 && (n%100<10 || n%100>=20) ? 1 : 2' ),
			'he' => array( 2, 'n != 1' ),
		);
		return isset( $rules[ $lang ] ) ? $rules[ $lang ] : array( 2, 'n != 1' );
	}

	/**
	 * Number of plural forms in a language.
	 *
	 * @param string $domain Domain.
	 * @param string $locale Locale.
	 * @return int
	 */
	public static function plural_count( $domain, $locale ) {
		unset( $domain );
		return self::plural_rule( $locale )[0];
	}

	/**
	 * A few numbers that take each plural form, for the editor's labels
	 * ("0", "1", "2", "3, 4, 5"…).
	 *
	 * @param string $locale Locale.
	 * @return string[] One entry per form.
	 */
	public static function plural_examples( $locale ) {
		$count = self::plural_rule( $locale )[0];
		$out   = array_fill( 0, $count, array() );
		for ( $n = 0; $n <= 200; $n++ ) {
			$i = self::plural_index( $locale, $n );
			if ( isset( $out[ $i ] ) && count( $out[ $i ] ) < 3 ) {
				$out[ $i ][] = $n;
			}
		}
		return array_map(
			function ( $nums ) {
				return implode( ', ', $nums );
			},
			$out
		);
	}

	/**
	 * Which plural form a number takes in a language.
	 *
	 * @param string $locale Locale.
	 * @param int    $n      Number.
	 * @return int
	 */
	public static function plural_index( $locale, $n ) {
		$rule = self::plural_rule( $locale );
		if ( ! class_exists( 'Plural_Forms' ) && defined( 'ABSPATH' ) && defined( 'WPINC' ) && is_readable( ABSPATH . WPINC . '/pomo/plural-forms.php' ) ) {
			require_once ABSPATH . WPINC . '/pomo/plural-forms.php';
		}
		if ( class_exists( 'Plural_Forms' ) ) {
			try {
				return (int) ( new \Plural_Forms( $rule[1] ) )->get( (int) $n );
			} catch ( \Exception $e ) {
				unset( $e );
			}
		}
		return 1 === (int) $n ? 0 : 1;
	}

	/**
	 * A page of strings for the editor.
	 *
	 * @param string $domain Domain.
	 * @param string $locale Locale.
	 * @param string $search Words to find (in the original, the shipped text or the site's text).
	 * @param string $show   all | edited | untranslated.
	 * @param int    $page   Page (1-based).
	 * @param int    $per    Per page.
	 * @return array{total:int, rows:array}
	 */
	public static function page( $domain, $locale, $search, $show, $page, $per ) {
		$cat    = self::catalog( $domain, $locale );
		$over   = self::get( $domain, $locale );
		$needle = function_exists( 'mb_strtolower' ) ? mb_strtolower( trim( (string) $search ) ) : strtolower( trim( (string) $search ) );
		$rows   = array();
		foreach ( $cat as $key => $e ) {
			$mine = isset( $over[ $key ] ) ? array_values( (array) $over[ $key ] ) : null;
			if ( 'edited' === $show && null === $mine ) {
				continue;
			}
			if ( 'untranslated' === $show && ( 'en_US' === $locale || array_filter( $e['t'], 'strlen' ) || null !== $mine ) ) {
				continue;
			}
			if ( '' !== $needle ) {
				$hay = $e['s'] . ' ' . $e['p'] . ' ' . $e['c'] . ' ' . implode( ' ', $e['t'] ) . ' ' . ( $mine ? implode( ' ', $mine ) : '' );
				$hay = function_exists( 'mb_strtolower' ) ? mb_strtolower( $hay ) : strtolower( $hay );
				if ( false === strpos( $hay, $needle ) ) {
					continue;
				}
			}
			$rows[] = array(
				'key'     => $key,
				'context' => $e['c'],
				'source'  => $e['s'],
				'plural'  => $e['p'],
				'shipped' => $e['t'],
				'mine'    => $mine,
			);
		}
		$total = count( $rows );
		return array(
			'total' => $total,
			'rows'  => array_slice( $rows, max( 0, ( $page - 1 ) * $per ), $per ),
		);
	}

	/**
	 * How much of a language is done.
	 *
	 * @param string $domain Domain.
	 * @param string $locale Locale.
	 * @return array{total:int, translated:int, edited:int}
	 */
	public static function stats( $domain, $locale ) {
		$cat  = self::catalog( $domain, $locale );
		$over = self::get( $domain, $locale );
		$done = 0;
		foreach ( $cat as $key => $e ) {
			if ( 'en_US' === $locale || array_filter( $e['t'], 'strlen' ) || isset( $over[ $key ] ) ) {
				++$done;
			}
		}
		return array(
			'total'      => count( $cat ),
			'translated' => $done,
			'edited'     => count( array_intersect_key( $over, $cat ) ),
		);
	}

	/**
	 * Imports overrides from an exported file (JSON).
	 *
	 * @param string $domain Domain.
	 * @param string $locale Locale.
	 * @param array  $data   { key: text | forms }.
	 * @return int How many were taken.
	 */
	public static function import( $domain, $locale, array $data ) {
		$cat = self::catalog( $domain, $locale );
		$all = self::get( $domain, $locale );
		$n   = 0;
		foreach ( $data as $key => $val ) {
			if ( ! is_string( $key ) || ! isset( $cat[ $key ] ) || ( ! is_string( $val ) && ! is_array( $val ) ) ) {
				continue;
			}
			$v = is_array( $val ) ? array_values( array_map( array( __CLASS__, 'clean_text' ), array_filter( $val, 'is_string' ) ) ) : self::clean_text( $val );
			if ( ( is_array( $v ) && array_filter( $v, 'strlen' ) ) || ( is_string( $v ) && '' !== $v ) ) {
				$all[ $key ] = $v;
				++$n;
			}
		}
		self::store( $domain, $locale, $all );
		return $n;
	}
}
