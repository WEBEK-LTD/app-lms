<?php
/**
 * Site languages: the languages a site is read in, the language of each
 * request and the language's address.
 *
 * The site's own language (Settings › General) has no prefix; every other
 * language is read under its code: /ar/, /tr/, /fr/… (with Plain links,
 * ?lang=ar). Content is the same item in every language (one course, one
 * product, one order history); Content keeps each language's wording.
 *
 * The language of a request comes from its address. AJAX and REST calls made
 * by a page take the language of that page (from the referring address), or
 * an explicit ?lang= (the mobile app). wp-admin keeps each user's own
 * language.
 *
 * @package YallaLMS
 */

namespace YallaLMS\I18n;

defined( 'ABSPATH' ) || exit;

final class Languages {

	const OPTION = 'yalla_lms_languages';

	/** @var string|null Locale read now. */
	private static $current = null;

	/** @var string|null Locale links are made in, while making another language's links. */
	private static $link_locale = null;

	/** @var string The request's address before the language code was taken out. */
	private static $original_uri = '';

	/** @var string The address as asked for, without the language code and before translated words were mapped back. */
	private static $asked_uri = '';

	/** @var bool Addresses without the language code for now (the site's identity). */
	private static $plain = false;

	/** @var bool Whether boot() ran. */
	private static $booted = false;

	/* ---------------------------------------------------------- settings */

	/**
	 * The saved settings.
	 *
	 * @return array{on:bool, langs:array<string,string>} langs: locale => URL code (other languages only).
	 */
	public static function settings() {
		$s     = get_option( self::OPTION, array() );
		$s     = is_array( $s ) ? $s : array();
		$langs = array();
		foreach ( (array) ( $s['langs'] ?? array() ) as $locale => $slug ) {
			$locale = Overrides::clean_locale( $locale );
			$slug   = self::clean_slug( $slug );
			if ( '' !== $locale && '' !== $slug && self::default_locale() !== $locale ) {
				$langs[ $locale ] = $slug;
			}
		}
		return array(
			'on'    => ! empty( $s['on'] ),
			'langs' => $langs,
		);
	}

	/**
	 * Saves the settings.
	 *
	 * @param bool                  $on    Content in several languages.
	 * @param array<string, string> $langs locale => URL code.
	 * @return array<string, string> The languages kept (codes made unique).
	 */
	public static function save( $on, array $langs ) {
		$kept  = array();
		$taken = array( self::default_slug() => true );
		foreach ( $langs as $locale => $slug ) {
			$locale = Overrides::clean_locale( $locale );
			$slug   = self::clean_slug( '' !== (string) $slug ? $slug : strtolower( (string) strtok( $locale, '_' ) ) );
			if ( '' === $locale || '' === $slug || self::default_locale() === $locale || isset( $taken[ $slug ] ) ) {
				continue;
			}
			$taken[ $slug ]  = true;
			$kept[ $locale ] = $slug;
		}
		update_option(
			self::OPTION,
			array(
				'on'    => (bool) $on,
				'langs' => $kept,
			)
		);
		return $kept;
	}

	/**
	 * Turns on content in several languages with one more language, on a site
	 * whose languages were never chosen. A site whose languages were chosen
	 * (even turned off) is left as it is.
	 *
	 * @param string $locale Locale.
	 * @return bool Whether the language was turned on.
	 */
	public static function offer( $locale ) {
		$locale = Overrides::clean_locale( $locale );
		if ( '' === $locale || self::default_locale() === $locale || false !== get_option( self::OPTION, false ) ) {
			return false;
		}
		Overrides::add_language( $locale );
		return (bool) self::save( true, array( $locale => '' ) );
	}

	/**
	 * A URL code: lower-case letters, digits and "-", 2 to 10 long; not a
	 * word WordPress uses in its own addresses.
	 *
	 * @param string $slug Code.
	 * @return string
	 */
	public static function clean_slug( $slug ) {
		$slug = strtolower( trim( (string) $slug ) );
		if ( ! preg_match( '/^[a-z][a-z0-9-]{1,9}$/', $slug ) ) {
			return '';
		}
		$reserved = array( 'wp-admin', 'wp-json', 'wp-content', 'wp-includes', 'feed', 'page', 'search', 'author', 'category', 'tag', 'embed', 'comments', 'trackback' );
		return in_array( $slug, $reserved, true ) ? '' : $slug;
	}

	/** Content in several languages is on, with at least one other language. */
	public static function active() {
		$s = self::settings();
		return $s['on'] && $s['langs'];
	}

	/**
	 * The site's own address, never with a language code: the site's identity
	 * for licences, updates and webhooks.
	 *
	 * @return string With a trailing slash.
	 */
	public static function site_home() {
		self::$plain = true;
		$url         = home_url( '/' );
		self::$plain = false;
		return $url;
	}

	/** The site's own language (Settings › General). */
	public static function default_locale() {
		$l = (string) get_option( 'WPLANG', '' );
		return '' !== $l ? $l : 'en_US';
	}

	/** URL code of the site's own language (shown, never in addresses). */
	public static function default_slug() {
		return strtolower( (string) strtok( self::default_locale(), '_' ) );
	}

	/**
	 * Every language the site is read in, the site's own first.
	 *
	 * @return array<string, array{slug:string, name:string, default:bool}>
	 */
	public static function all() {
		$names = Overrides::languages();
		$def   = self::default_locale();
		$out   = array(
			$def => array(
				'slug'    => self::default_slug(),
				'name'    => $names[ $def ] ?? $def,
				'default' => true,
			),
		);
		if ( self::active() ) {
			foreach ( self::settings()['langs'] as $locale => $slug ) {
				$out[ $locale ] = array(
					'slug'    => $slug,
					'name'    => $names[ $locale ] ?? $locale,
					'default' => false,
				);
			}
		}
		return $out;
	}

	/**
	 * Locale of a URL code ('' when unknown or the site's own).
	 *
	 * @param string $slug Code.
	 * @return string
	 */
	public static function locale_of_slug( $slug ) {
		$slug = strtolower( (string) $slug );
		foreach ( self::settings()['langs'] as $locale => $s ) {
			if ( $s === $slug ) {
				return $locale;
			}
		}
		return '';
	}

	/**
	 * URL code of a locale ('' for the site's own language).
	 *
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function slug_of( $locale ) {
		return self::settings()['langs'][ (string) $locale ] ?? '';
	}

	/** The locale the request is read in. */
	public static function current() {
		return null !== self::$current ? self::$current : self::default_locale();
	}

	/** Reading the site in a language other than its own. */
	public static function reading_other() {
		return self::active() && self::current() !== self::default_locale();
	}

	/** The locale links are being made in. */
	public static function link_locale() {
		return null !== self::$link_locale ? self::$link_locale : self::current();
	}

	/* -------------------------------------------------------------- boot */

	/** Finds the request's language and starts the address and link filters. */
	public static function boot() {
		if ( self::$booted ) {
			return;
		}
		self::$booted = true;
		if ( ! self::active() ) {
			return;
		}
		self::$current = self::detect();
		add_filter( 'locale', array( __CLASS__, 'filter_locale' ), 50 );
		add_filter( 'home_url', array( __CLASS__, 'home_url' ), 20, 3 );
		add_filter( 'post_link', array( __CLASS__, 'post_link' ), 20, 2 );
		add_filter( 'page_link', array( __CLASS__, 'page_link' ), 20, 2 );
		add_filter( 'post_type_link', array( __CLASS__, 'post_link' ), 20, 2 );
		add_filter( 'term_link', array( __CLASS__, 'term_link' ), 20, 3 );
		add_filter( 'do_parse_request', array( __CLASS__, 'map_path' ), 1 );
		add_filter( 'request', array( __CLASS__, 'request' ), 5 );
		add_filter( 'redirect_canonical', array( __CLASS__, 'redirect_canonical' ), 20, 2 );
		add_action( 'template_redirect', array( __CLASS__, 'lang_query_redirect' ), 0 );
		add_action( 'wp_head', array( __CLASS__, 'hreflang' ), 2 );
		add_action( 'init', array( __CLASS__, 'remember' ) );
		add_filter( 'yalla_theme_languages', array( __CLASS__, 'theme_list' ), 1 );
		add_shortcode( 'yalla_languages', array( __CLASS__, 'shortcode' ) );
	}

	/**
	 * Whether the request is part of the site visitors read (not wp-admin,
	 * not a scheduled task or the command line).
	 *
	 * @return bool
	 */
	private static function front_scope() {
		if ( ( defined( 'WP_CLI' ) && WP_CLI ) || wp_doing_cron() ) {
			return false;
		}
		return ! is_admin() || wp_doing_ajax();
	}

	/**
	 * The language of this request; takes the language code out of the address.
	 *
	 * @return string Locale.
	 */
	private static function detect() {
		$def = self::default_locale();
		if ( ! self::front_scope() ) {
			return $def;
		}
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a language in a link.
		// Runs on plugins_loaded, before WordPress adds slashes to $_SERVER: read and written as it is.
		$uri                = isset( $_SERVER['REQUEST_URI'] ) ? (string) $_SERVER['REQUEST_URI'] : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- not slashed yet; only parsed, WordPress reads it the same way.
		self::$original_uri = $uri;
		$found              = '';
		$split              = self::split_path( $uri );
		if ( $split ) {
			$found                  = $split[0];
			$_SERVER['REQUEST_URI'] = $split[1];
		}
		if ( '' === $found && isset( $_GET['lang'] ) ) {
			$want  = sanitize_key( wp_unslash( $_GET['lang'] ) );
			$found = self::locale_of_slug( $want );
			if ( '' === $found && self::default_slug() === $want ) {
				return $def;
			}
		}
		// phpcs:enable
		if ( '' === $found && ( wp_doing_ajax() || self::is_rest( $uri ) ) ) {
			// A call made by a page: the page's language.
			$ref = (string) wp_get_raw_referer();
			if ( '' !== $ref && 0 !== strpos( $ref, admin_url() ) ) {
				$path  = (string) wp_parse_url( $ref, PHP_URL_PATH );
				$split = self::split_path( '' !== $path ? $path : '/' );
				$found = $split ? $split[0] : '';
			}
		}
		return '' !== $found ? $found : $def;
	}

	/**
	 * Splits a request address into its language and the rest.
	 *
	 * @param string $uri Address path (and query).
	 * @return array{0:string,1:string}|null Locale and the address without the code.
	 */
	public static function split_path( $uri ) {
		$base = (string) wp_parse_url( (string) get_option( 'home' ), PHP_URL_PATH );
		$base = '/' . trim( $base, '/' );
		$base = '/' === $base ? '' : $base;
		if ( '' !== $base && 0 !== strpos( $uri, $base . '/' ) && $uri !== $base ) {
			return null;
		}
		$rest = (string) substr( $uri, strlen( $base ) );
		if ( ! preg_match( '#^/([a-z][a-z0-9-]{1,9})(/|\?|$)(.*)$#s', $rest, $m ) ) {
			return null;
		}
		$locale = self::locale_of_slug( $m[1] );
		if ( '' === $locale ) {
			return null;
		}
		$tail = '?' === $m[2] ? '/?' . $m[3] : '/' . $m[3];
		return array( $locale, $base . $tail );
	}

	/**
	 * Whether an address is a REST API call.
	 *
	 * @param string $uri Address.
	 * @return bool
	 */
	private static function is_rest( $uri ) {
		$prefix = function_exists( 'rest_get_url_prefix' ) ? rest_get_url_prefix() : 'wp-json';
		return false !== strpos( $uri, '/' . $prefix . '/' ) || false !== strpos( $uri, 'rest_route=' );
	}

	/**
	 * The language read now, unless code switched the language on purpose
	 * for a moment (an email in a customer's language).
	 *
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function filter_locale( $locale ) {
		if ( null === self::$current || self::default_locale() === self::$current || ( ! empty( $GLOBALS['wp_locale_switcher'] ) && is_locale_switched() ) || ! self::front_scope() ) {
			return $locale;
		}
		return self::$current;
	}

	/* ------------------------------------------------------------- links */

	/**
	 * Adds the language code to the site's addresses (pages, posts, courses,
	 * archives, the home page, searches); never to the REST API, files or
	 * wp-admin.
	 *
	 * @param string      $url    Address.
	 * @param string      $path   Path asked for.
	 * @param string|null $scheme Scheme asked for.
	 * @return string
	 */
	public static function home_url( $url, $path = '', $scheme = null ) {
		$locale = self::link_locale();
		if ( self::$plain || 'rest' === $scheme || self::default_locale() === $locale || ( is_admin() && ! wp_doing_ajax() && null === self::$link_locale ) ) {
			return $url;
		}
		$p = ltrim( (string) $path, '/' );
		foreach ( array( 'wp-json', 'wp-admin', 'wp-content', 'wp-includes', 'wp-login.php', 'xmlrpc.php', 'wp-cron.php', 'wp-sitemap' ) as $skip ) {
			if ( 0 === strpos( $p, $skip ) ) {
				return $url;
			}
		}
		if ( function_exists( 'rest_get_url_prefix' ) && 0 === strpos( $p, rest_get_url_prefix() ) ) {
			return $url;
		}
		return self::with_lang( $url, $locale );
	}

	/**
	 * An address of this site in a language.
	 *
	 * @param string $url    Address (without a language code).
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function with_lang( $url, $locale ) {
		$slug = self::slug_of( $locale );
		if ( '' === $slug ) {
			return $url;
		}
		if ( '' === (string) get_option( 'permalink_structure' ) ) {
			return add_query_arg( 'lang', $slug, $url );
		}
		$home = untrailingslashit( (string) get_option( 'home' ) );
		foreach ( array( $home, set_url_scheme( $home, 'https' ), set_url_scheme( $home, 'http' ) ) as $h ) {
			if ( 0 === strpos( $url, $h ) ) {
				$rest = (string) substr( $url, strlen( $h ) );
				if ( preg_match( '#^/' . preg_quote( $slug, '#' ) . '(/|\?|$)#', $rest ) ) {
					return $url;
				}
				return $h . '/' . $slug . ( '' === $rest ? '/' : ( '?' === $rest[0] ? '/' . $rest : $rest ) );
			}
		}
		return $url;
	}

	/**
	 * A post's address in a language (also from wp-admin).
	 *
	 * @param int    $id     Post.
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function permalink( $id, $locale ) {
		$keep              = self::$link_locale;
		self::$link_locale = $locale;
		$url               = (string) get_permalink( $id );
		self::$link_locale = $keep;
		return $url;
	}

	/**
	 * A term's address in a language.
	 *
	 * @param \WP_Term $term   Term.
	 * @param string   $locale Locale.
	 * @return string
	 */
	public static function term_permalink( $term, $locale ) {
		$keep              = self::$link_locale;
		self::$link_locale = $locale;
		$url               = get_term_link( $term );
		self::$link_locale = $keep;
		return is_wp_error( $url ) ? '' : (string) $url;
	}

	/**
	 * Swaps the address words of a post, its parents and (for a lesson or an
	 * assignment) its course for their words in the language.
	 *
	 * @param string   $link Link.
	 * @param \WP_Post $post Post.
	 * @return string
	 */
	public static function post_link( $link, $post ) {
		$post   = get_post( $post );
		$locale = self::link_locale();
		if ( ! $post || self::default_locale() === $locale || '' === (string) get_option( 'permalink_structure' ) ) {
			return $link;
		}
		$chain = array( $post->ID );
		foreach ( get_post_ancestors( $post ) as $a ) {
			$chain[] = (int) $a;
		}
		$course = (int) get_post_meta( $post->ID, '_yl_course_id', true );
		if ( $course ) {
			$chain[] = $course;
		}
		foreach ( $chain as $id ) {
			$tr = Content::slug( $id, $locale );
			$or = (string) get_post_field( 'post_name', $id );
			if ( '' !== $tr && '' !== $or && $tr !== $or ) {
				$link = (string) preg_replace( '#/' . preg_quote( $or, '#' ) . '(?=/|\?|$)#', '/' . $tr, $link, 1 );
			}
		}
		return $link;
	}

	/**
	 * Page links.
	 *
	 * @param string $link    Link.
	 * @param int    $post_id Page.
	 * @return string
	 */
	public static function page_link( $link, $post_id ) {
		return self::post_link( $link, get_post( $post_id ) );
	}

	/**
	 * Category and tag links with their words in the language.
	 *
	 * @param string   $link     Link.
	 * @param \WP_Term $term     Term.
	 * @param string   $taxonomy Taxonomy.
	 * @return string
	 */
	public static function term_link( $link, $term, $taxonomy ) {
		unset( $taxonomy );
		$locale = self::link_locale();
		if ( ! $term instanceof \WP_Term || self::default_locale() === $locale || '' === (string) get_option( 'permalink_structure' ) ) {
			return $link;
		}
		$tr = Content::term_slug( $term->term_id, $locale );
		if ( '' !== $tr && $tr !== $term->slug ) {
			$link = (string) preg_replace( '#/' . preg_quote( $term->slug, '#' ) . '(?=/|\?|$)#', '/' . $tr, $link, 1 );
		}
		return $link;
	}

	/**
	 * Reads an address written with a language's words: finds the post or
	 * term those words belong to.
	 *
	 * @param array $vars Query vars.
	 * @return array
	 */
	public static function request( $vars ) {
		if ( ! self::reading_other() || ! is_array( $vars ) || '' !== self::$asked_uri ) {
			return $vars;
		}
		$locale = self::current();
		$keys   = array( 'name', 'yl_item_course' );
		foreach ( get_post_types( array( 'public' => true ), 'objects' ) as $pt ) {
			if ( ! empty( $pt->query_var ) && is_string( $pt->query_var ) ) {
				$keys[] = $pt->query_var;
			}
		}
		foreach ( array_unique( $keys ) as $k ) {
			if ( isset( $vars[ $k ] ) && is_string( $vars[ $k ] ) && '' !== $vars[ $k ] ) {
				$vars[ $k ] = Content::slug_owner( $vars[ $k ], $locale );
			}
		}
		if ( isset( $vars['pagename'] ) && is_string( $vars['pagename'] ) && '' !== $vars['pagename'] ) {
			$vars['pagename'] = implode(
				'/',
				array_map(
					function ( $seg ) use ( $locale ) {
						return Content::slug_owner( $seg, $locale );
					},
					explode( '/', $vars['pagename'] )
				)
			);
		}
		foreach ( get_taxonomies( array( 'public' => true ), 'objects' ) as $tax ) {
			$qv = ! empty( $tax->query_var ) && is_string( $tax->query_var ) ? $tax->query_var : '';
			if ( '' !== $qv && isset( $vars[ $qv ] ) && is_string( $vars[ $qv ] ) && '' !== $vars[ $qv ] ) {
				$vars[ $qv ] = Content::term_slug_owner( $vars[ $qv ], $tax->name, $locale );
			}
		}
		return $vars;
	}

	/**
	 * Before WordPress reads the address: each translated word in it (a page,
	 * course, lesson or category in this language) goes back to the original
	 * word, so every kind of address is found the way WordPress knows it.
	 *
	 * @param bool $parse Whether WordPress reads the address.
	 * @return bool Unchanged.
	 */
	public static function map_path( $parse ) {
		if ( ! self::reading_other() || '' === (string) get_option( 'permalink_structure' ) || ! isset( $_SERVER['REQUEST_URI'] ) ) {
			return $parse;
		}
		$uri    = (string) wp_unslash( $_SERVER['REQUEST_URI'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- only parsed; WordPress reads it the same way.
		$mapped = self::map_words( $uri );
		if ( $mapped !== $uri ) {
			self::$asked_uri        = $uri;
			$_SERVER['REQUEST_URI'] = wp_slash( $mapped ); // WordPress keeps $_SERVER slashed by now.
		}
		// Some servers also hand WordPress the path on its own.
		if ( ! empty( $_SERVER['PATH_INFO'] ) ) {
			$info                 = (string) wp_unslash( $_SERVER['PATH_INFO'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- only parsed; WordPress reads it the same way.
			$cut                  = self::split_path( $info );
			$info                 = $cut ? $cut[1] : $info;
			$_SERVER['PATH_INFO'] = wp_slash( self::map_words( $info ) );
		}
		return $parse;
	}

	/**
	 * An address path with each translated word turned back into the original.
	 *
	 * @param string $uri Path, maybe with a query.
	 * @return string
	 */
	private static function map_words( $uri ) {
		$cut  = strcspn( $uri, '?#' );
		$segs = explode( '/', substr( $uri, 0, $cut ) );
		foreach ( $segs as $i => $seg ) {
			if ( '' === $seg || strlen( $seg ) > 600 ) {
				continue;
			}
			$to = Content::slug_owner( $seg, self::current() );
			if ( $to === $seg ) {
				$to = Content::term_slug_owner( $seg, '', self::current() );
			}
			$segs[ $i ] = $to;
		}
		return implode( '/', $segs ) . substr( $uri, $cut );
	}

	/**
	 * WordPress's address check compares the address without the language
	 * code; a match with the language code is no reason to redirect.
	 *
	 * @param string|false $redirect  Address WordPress wants.
	 * @param string       $requested Address asked for (without the code).
	 * @return string|false
	 */
	public static function redirect_canonical( $redirect, $requested ) {
		if ( ! $redirect || ! self::reading_other() ) {
			return $redirect;
		}
		$requested = (string) $requested;
		if ( '' !== self::$asked_uri && isset( $_SERVER['REQUEST_URI'] ) ) {
			// The address as asked for, with its translated words.
			$now       = (string) wp_unslash( $_SERVER['REQUEST_URI'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- compared only.
			$requested = str_replace( $now, self::$asked_uri, $requested );
		}
		$asked = self::with_lang( $requested, self::current() );
		return untrailingslashit( (string) $redirect ) === untrailingslashit( $asked ) ? false : $redirect;
	}

	/** ?lang= in a pretty address goes to the address with the language code. */
	public static function lang_query_redirect() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a language in a link.
		if ( ! isset( $_GET['lang'] ) || '' === (string) get_option( 'permalink_structure' ) || is_admin() || 'get' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_key( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : 'get' ) ) {
			return;
		}
		$url = remove_query_arg( 'lang', self::url_for( self::current() ) );
		// The rest of the query string goes along (?yalla_paid=1, a filter, a page…).
		$query = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( (string) wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_QUERY ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- parsed and re-encoded below.
		if ( '' !== $query ) {
			parse_str( $query, $args );
			unset( $args['lang'] );
			if ( $args ) {
				$url = add_query_arg( map_deep( $args, 'rawurlencode' ), $url );
			}
		}
		wp_safe_redirect( $url, 302 );
		exit;
	}

	/* ---------------------------------------------- the switcher and tags */

	/**
	 * This page's address in a language.
	 *
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function url_for( $locale ) {
		$keep              = self::$link_locale;
		self::$link_locale = $locale;
		$url               = '';
		if ( did_action( 'wp' ) ) {
			$obj = get_queried_object();
			if ( is_singular() && $obj instanceof \WP_Post ) {
				$url = (string) get_permalink( $obj );
			} elseif ( ( is_category() || is_tag() || is_tax() ) && $obj instanceof \WP_Term ) {
				$link = get_term_link( $obj );
				$url  = is_wp_error( $link ) ? '' : (string) $link;
			} elseif ( is_front_page() ) {
				$url = home_url( '/' );
			}
		}
		if ( '' === $url ) {
			// Any other page: the same address in the other language.
			$path = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_unslash( $_SERVER['REQUEST_URI'] ) : '/'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- passed through esc_url() where printed.
			$home = (string) wp_parse_url( (string) get_option( 'home' ), PHP_URL_PATH );
			$home = '/' . trim( $home, '/' );
			$path = '/' !== $home && 0 === strpos( $path, $home ) ? (string) substr( $path, strlen( $home ) ) : $path;
			$url  = home_url( remove_query_arg( 'lang', $path ) );
		}
		self::$link_locale = $keep;
		return $url;
	}

	/**
	 * Whether the page being read has its own wording in a language: the
	 * main language always; a post or category when it has a translation;
	 * other pages (home, lists) always.
	 *
	 * @param string $locale Locale.
	 * @return bool
	 */
	public static function translated_here( $locale ) {
		if ( self::default_locale() === $locale || ! did_action( 'wp' ) ) {
			return true;
		}
		$obj = get_queried_object();
		if ( is_front_page() ) {
			return true;
		}
		if ( is_singular() && $obj instanceof \WP_Post ) {
			return array() !== Content::get( (int) $obj->ID, $locale );
		}
		if ( ( is_category() || is_tag() || is_tax() ) && $obj instanceof \WP_Term ) {
			return array() !== Content::get_term( (int) $obj->term_id, $locale );
		}
		return true;
	}

	/**
	 * Links to this site's own pages inside content (a page's text, Elementor
	 * output) lead to the same pages in the language being read: the page's
	 * address in that language, or the same address with the language code.
	 *
	 * @param string $html Content.
	 * @return string
	 */
	public static function localize_links( $html ) {
		if ( ! self::reading_other() || ! is_string( $html ) || false === strpos( $html, 'href' ) ) {
			return $html;
		}
		$home = untrailingslashit( set_url_scheme( (string) get_option( 'home' ), 'http' ) );
		$host = preg_quote( (string) preg_replace( '#^http://#', '', $home ), '#' );
		return (string) preg_replace_callback(
			'#(\shref=)(["\'])(https?://' . $host . ')(/[^"\'\#?]*)?([^"\']*)\2#i',
			function ( $m ) {
				$path = '' !== $m[4] ? $m[4] : '/';
				$url  = self::localize_url( $m[3] . $path, $path );
				return $m[1] . $m[2] . esc_url( $url . $m[5] ) . $m[2];
			},
			$html
		);
	}

	/**
	 * One address of this site in the language being read.
	 *
	 * @param string $url  Address without query.
	 * @param string $path Its path.
	 * @return string
	 */
	private static function localize_url( $url, $path ) {
		static $seen = array();
		if ( isset( $seen[ $url ] ) ) {
			return $seen[ $url ];
		}
		$base  = (string) wp_parse_url( (string) get_option( 'home' ), PHP_URL_PATH );
		$rest  = ltrim( (string) substr( $path, strlen( rtrim( $base, '/' ) ) ), '/' );
		$out   = $url;
		$skip  = array( 'wp-content', 'wp-admin', 'wp-json', 'wp-includes', 'wp-login.php', 'xmlrpc.php', 'feed' );
		$first = (string) strtok( $rest, '/' );
		if ( in_array( $first, $skip, true ) || '' !== self::locale_of_slug( $first ) ) {
			$seen[ $url ] = $url;
			return $url;
		}
		// WordPress finds the post from the address without a language code.
		self::$plain = true;
		$id          = function_exists( 'url_to_postid' ) ? (int) url_to_postid( $url ) : 0;
		self::$plain = false;
		if ( $id ) {
			$link = (string) get_permalink( $id );
			$out  = '' !== $link ? $link : self::with_lang( $url, self::current() );
		} else {
			$out = self::with_lang( $url, self::current() );
		}
		$seen[ $url ] = $out;
		return $out;
	}

	/**
	 * The languages with this page's address in each.
	 *
	 * @return array<int, array{locale:string, slug:string, name:string, url:string, active:bool}>
	 */
	public static function links() {
		$out = array();
		foreach ( self::all() as $locale => $l ) {
			$out[] = array(
				'locale' => $locale,
				'slug'   => $l['slug'],
				'name'   => $l['name'],
				'url'    => self::url_for( $locale ),
				'active' => self::current() === $locale,
			);
		}
		return $out;
	}

	/**
	 * The language list for the Yalla theme's header.
	 *
	 * @param array $out Languages found so far.
	 * @return array
	 */
	public static function theme_list( $out ) {
		if ( $out || ! self::active() ) {
			return $out;
		}
		foreach ( self::links() as $l ) {
			$out[] = array(
				'code'   => strtoupper( substr( $l['slug'], 0, 2 ) ),
				'name'   => $l['name'],
				'url'    => $l['url'],
				'active' => $l['active'],
				'lang'   => $l['slug'],
			);
		}
		return $out;
	}

	/**
	 * [yalla_languages]: links to this page in every language.
	 *
	 * @return string
	 */
	public static function shortcode() {
		$html = '<nav class="yl-langs" aria-label="' . esc_attr__( 'Language', 'yalla-lms' ) . '"><ul>';
		foreach ( self::links() as $l ) {
			$html .= '<li><a href="' . esc_url( $l['url'] ) . '" hreflang="' . esc_attr( str_replace( '_', '-', $l['locale'] ) ) . '" lang="' . esc_attr( str_replace( '_', '-', $l['locale'] ) ) . '"' . ( $l['active'] ? ' aria-current="true"' : '' ) . '>' . esc_html( $l['name'] ) . '</a></li>';
		}
		return $html . '</ul></nav>';
	}

	/** Tells search engines where each language of the page is. */
	public static function hreflang() {
		if ( is_404() || is_search() || ( function_exists( 'is_preview' ) && is_preview() ) ) {
			return;
		}
		foreach ( self::links() as $l ) {
			if ( ! self::translated_here( $l['locale'] ) ) {
				continue;
			}
			echo '<link rel="alternate" hreflang="' . esc_attr( str_replace( '_', '-', $l['locale'] ) ) . '" href="' . esc_url( $l['url'] ) . '">' . "\n";
		}
		echo '<link rel="alternate" hreflang="x-default" href="' . esc_url( self::url_for( self::default_locale() ) ) . '">' . "\n";
	}

	/**
	 * Keeps a signed-in learner's reading language on their account, so the
	 * emails and messages sent to them later are in it. Administrators keep
	 * their own.
	 */
	public static function remember() {
		if ( ! self::front_scope() || wp_doing_ajax() || ! is_user_logged_in() || current_user_can( 'manage_options' ) ) {
			return;
		}
		$want = self::reading_other() ? self::current() : '';
		$uid  = get_current_user_id();
		if ( (string) get_user_meta( $uid, 'locale', true ) !== $want ) {
			update_user_meta( $uid, 'locale', $want );
		}
	}

	/** For tests: forget the request's language. */
	public static function reset() {
		self::$current      = null;
		self::$link_locale  = null;
		self::$booted       = false;
		self::$original_uri = '';
	}
}
