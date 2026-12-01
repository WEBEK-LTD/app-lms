<?php
/**
 * Yalla SEO redirects: 301, 302, 307, 308 and 410 (gone), with a "*" at the
 * end of an address for everything under it (/old/* → /new/*); an automatic
 * 301 when a published page's address changes; and a 404 monitor listing the
 * missing addresses visitors and crawlers ask for, to redirect them.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Redirects {

	const CODES = array( 301, 302, 307, 308, 410 );

	public function register() {
		add_action( 'template_redirect', array( $this, 'apply' ), 0 );
		add_action( 'post_updated', array( $this, 'slug_changed' ), 10, 3 );
		add_action( 'template_redirect', array( $this, 'monitor' ), 99 );
		add_action( 'shutdown', array( __CLASS__, 'save_hits' ) );
	}

	/** @var array<int, int> Rule index => hits this request. */
	private static $hits = array();

	/**
	 * An address or path as matched: decoded, lower case, no query, with slashes.
	 *
	 * @param string $url Address or path.
	 * @return string
	 */
	public static function norm( $url ) {
		$path = (string) wp_parse_url( (string) $url, PHP_URL_PATH );
		$path = '' !== $path ? rawurldecode( $path ) : '/';
		$home = (string) wp_parse_url( home_url(), PHP_URL_PATH );
		if ( '' !== $home && '/' !== $home && 0 === strpos( $path, $home ) ) {
			$path = substr( $path, strlen( rtrim( $home, '/' ) ) );
		}
		$star = '*' === substr( $path, -1 );
		$path = '/' . trim( mb_strtolower( rtrim( $path, '*' ) ), '/' );
		$path = '/' === $path ? '/' : $path . '/';
		return $star ? $path . '*' : $path;
	}

	/** @return array<int, array{from:string,to:string,code:int,hits:int,auto?:int}> */
	public static function all() {
		$r = get_option( Seo::REDIRECTS, array() );
		return is_array( $r ) ? array_values( $r ) : array();
	}

	/**
	 * Add or replace a redirect.
	 *
	 * @param string $from From (path or address; "*" at the end for everything under it).
	 * @param string $to   To (path or address; '' for 410).
	 * @param int    $code HTTP code.
	 * @param bool   $auto Added when an address changed: never replaces one set by hand, and only fires on a 404.
	 * @return bool Added.
	 */
	public static function add( $from, $to, $code = 301, $auto = false ) {
		$from = self::norm( $from );
		$code = in_array( (int) $code, self::CODES, true ) ? (int) $code : 301;
		$to   = 410 === $code ? '' : trim( (string) $to );
		if ( 410 !== $code && '' === $to ) {
			return false;
		}
		// A * target must fix the host before the *: "/new/*" or "https://example.com/new/*".
		if ( '*' === substr( $to, -1 ) && ! self::star_safe( substr( $to, 0, -1 ) ) ) {
			return false;
		}
		$all = self::all();
		if ( $auto ) {
			foreach ( $all as $r ) {
				if ( $r['from'] === $from && empty( $r['auto'] ) ) {
					return false;
				}
			}
		}
		$to_norm = '' !== $to ? self::norm( $to ) : '';
		$list    = array_values(
			array_filter(
				$all,
				function ( $r ) use ( $from, $to_norm, $auto ) {
					if ( $r['from'] === $from ) {
						return false;
					}
					// A redirect away from the new address would loop: drop it (unless it was set by hand and this one is automatic).
					if ( '' !== $to_norm && $to_norm === $r['from'] ) {
						return $auto && empty( $r['auto'] );
					}
					return true;
				}
			)
		);
		if ( '' !== $to_norm && $to_norm === $from ) {
			update_option( Seo::REDIRECTS, $list, true );
			return false;
		}
		$entry = array(
			'from' => $from,
			'to'   => $to,
			'code' => $code,
			'hits' => 0,
		);
		if ( $auto ) {
			$entry['auto'] = 1;
		}
		$list[] = $entry;
		update_option( Seo::REDIRECTS, $list, true );
		$log = get_option( Seo::LOG_404, array() );
		if ( is_array( $log ) && isset( $log[ rtrim( $from, '*' ) ] ) ) {
			unset( $log[ rtrim( $from, '*' ) ] );
			update_option( Seo::LOG_404, $log, false );
		}
		return true;
	}

	/**
	 * Remove a redirect.
	 *
	 * @param string $from From path.
	 */
	public static function remove( $from ) {
		$from = self::norm( $from );
		update_option( Seo::REDIRECTS, array_values( array_filter( self::all(), fn( $r ) => $r['from'] !== $from ) ), true );
	}

	/**
	 * The redirect for a path, with the "*" part carried over.
	 *
	 * @param string $req Normalised path.
	 * @return array{0:int,1:array,2:string}|null Index, rule, target.
	 */
	public static function match( $req ) {
		$best = null;
		foreach ( self::all() as $i => $r ) {
			$from = (string) $r['from'];
			if ( $from === $req ) {
				return array( $i, $r, (string) $r['to'] );
			}
			if ( '*' === substr( $from, -1 ) ) {
				$base = substr( $from, 0, -1 );
				if ( 0 === strpos( $req, $base ) && ( ! $best || strlen( $base ) > strlen( $best[3] ) ) ) {
					$rest = substr( $req, strlen( $base ) );
					$to   = (string) $r['to'];
					$to   = '*' === substr( $to, -1 ) ? self::fill_star( substr( $to, 0, -1 ), $rest ) : $to;
					$best = array( $i, $r, $to, $base );
				}
			}
		}
		return $best ? array( $best[0], $best[1], $best[2] ) : null;
	}

	/**
	 * Whether a target's part before its * fixes where the visitor lands: an
	 * address on this site ("/new/"), or another site's host followed by a
	 * slash ("https://example.com/new/"). Anything shorter ("https://*",
	 * "https://example.com*") would let the requested path choose the host.
	 *
	 * @param string $prefix Target before the *.
	 * @return bool
	 */
	public static function star_safe( $prefix ) {
		$prefix = (string) $prefix;
		if ( '' !== $prefix && '/' === $prefix[0] ) {
			return ! isset( $prefix[1] ) || ( '/' !== $prefix[1] && '\\' !== $prefix[1] );
		}
		return (bool) preg_match( '#^https?://[^/?\#\\\\@*\s]+/#i', $prefix );
	}

	/**
	 * A wildcard target with the rest of the requested path in place of its *.
	 * When the target's start does not fix the host, the rest is left out.
	 *
	 * @param string $prefix Target before the *.
	 * @param string $rest   Rest of the requested path.
	 * @return string
	 */
	public static function fill_star( $prefix, $rest ) {
		if ( ! self::star_safe( $prefix ) ) {
			return $prefix;
		}
		return $prefix . ltrim( str_replace( '\\', '/', (string) $rest ), '/' );
	}

	/** Sends a visitor on. */
	public function apply() {
		if ( is_admin() || ! self::all() ) {
			return;
		}
		$req = isset( $_SERVER['REQUEST_URI'] ) ? self::norm( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$hit = '' !== $req ? self::match( $req ) : null;
		if ( ! $hit ) {
			return;
		}
		list( $i, $r, $to ) = $hit;
		// Automatic redirects only apply when nothing lives at the old address any more.
		if ( ! empty( $r['auto'] ) && ! is_404() ) {
			return;
		}
		self::$hits[ $i ] = ( self::$hits[ $i ] ?? 0 ) + 1;
		self::save_hits();
		if ( 410 === (int) $r['code'] ) {
			status_header( 410 );
			nocache_headers();
			header( 'X-Robots-Tag: noindex' );
			echo '<!doctype html><title>410 Gone</title><h1>' . esc_html__( 'This page is gone.', 'yalla-lms' ) . '</h1><p><a href="' . esc_url( home_url( '/' ) ) . '">' . esc_html__( 'Go to the home page', 'yalla-lms' ) . '</a></p>';
			exit;
		}
		$url = 0 === strpos( $to, '/' ) ? home_url( $to ) : $to;
		$qs  = isset( $_SERVER['QUERY_STRING'] ) ? (string) wp_unslash( $_SERVER['QUERY_STRING'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( '' !== $qs && false === strpos( $url, '?' ) ) {
			$url .= '?' . $qs; // Campaign tags (utm_…) travel with the visitor.
		}
		wp_redirect( esc_url_raw( $url ), (int) $r['code'], 'Yalla SEO' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- targets are set by administrators and may be other sites.
		exit;
	}

	/** Stores the hit counts once per request. */
	public static function save_hits() {
		if ( ! self::$hits ) {
			return;
		}
		$list = self::all();
		foreach ( self::$hits as $i => $n ) {
			if ( isset( $list[ $i ] ) ) {
				$list[ $i ]['hits'] = (int) $list[ $i ]['hits'] + (int) $n;
				$list[ $i ]['last'] = time();
			}
		}
		self::$hits = array();
		update_option( Seo::REDIRECTS, $list, true );
	}

	/**
	 * A published page's address changed: 301 from the old one.
	 *
	 * @param int      $id     Post.
	 * @param \WP_Post $after  After.
	 * @param \WP_Post $before Before.
	 */
	public function slug_changed( $id, $after, $before ) {
		if ( ! Seo::opt( 'auto_redirect_slug' ) || 'publish' !== $before->post_status || 'publish' !== $after->post_status ) {
			return;
		}
		if ( ! is_post_type_viewable( $after->post_type ) || wp_is_post_revision( $id ) || in_array( $after->post_type, Seo::private_types(), true ) ) {
			return;
		}
		if ( $before->post_name === $after->post_name && $before->post_parent === $after->post_parent ) {
			return;
		}
		$old = get_permalink( $before );
		$new = get_permalink( $after );
		if ( $old && $new && self::norm( $old ) !== self::norm( $new ) ) {
			self::add( $old, (string) wp_parse_url( $new, PHP_URL_PATH ), 301, true );
		}
	}

	/** Records a missing address (at most once a minute each, the 200 most recent). */
	public function monitor() {
		if ( ! is_404() || ! Seo::opt( 'monitor_404' ) ) {
			return;
		}
		$path = isset( $_SERVER['REQUEST_URI'] ) ? self::norm( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( '' === $path || strlen( $path ) > 300 || preg_match( '#\.(php|js|css|map|png|jpe?g|gif|ico|webp|avif|svg|woff2?|ttf|env|xml|txt|bak|sql|zip|gz)/?$#', $path ) || 0 === strpos( $path, '/wp-' ) ) {
			return;
		}
		$log = get_option( Seo::LOG_404, array() );
		$log = is_array( $log ) ? $log : array();
		$row = $log[ $path ] ?? array(
			'n'    => 0,
			'last' => 0,
			'ref'  => '',
		);
		if ( time() - (int) $row['last'] < 60 && $row['n'] > 0 ) {
			return; // A crawler hammering one address writes once a minute, not on every hit.
		}
		++$row['n'];
		$row['last'] = time();
		if ( ! empty( $_SERVER['HTTP_REFERER'] ) ) {
			$row['ref'] = substr( esc_url_raw( wp_unslash( $_SERVER['HTTP_REFERER'] ) ), 0, 500 ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		}
		$log[ $path ] = $row;
		uasort( $log, fn( $a, $b ) => $b['last'] <=> $a['last'] );
		update_option( Seo::LOG_404, array_slice( $log, 0, 200, true ), false );
	}

	/** @return array<string, array{n:int,last:int,ref:string}> The 404 log, most hits first. */
	public static function log() {
		$log = get_option( Seo::LOG_404, array() );
		$log = is_array( $log ) ? $log : array();
		uasort( $log, fn( $a, $b ) => 0 !== ( $b['n'] <=> $a['n'] ) ? ( $b['n'] <=> $a['n'] ) : ( $b['last'] <=> $a['last'] ) );
		return $log;
	}

	/** Shortens chains (A → B → C becomes A → C). @return int Redirects changed. */
	public static function fix_chains() {
		$list    = self::all();
		$by_from = array();
		foreach ( $list as $i => $r ) {
			$by_from[ $r['from'] ] = $i;
		}
		$changed = 0;
		foreach ( $list as $i => $r ) {
			if ( 410 === (int) $r['code'] || '' === (string) $r['to'] ) {
				continue;
			}
			$to   = (string) $r['to'];
			$seen = array( $r['from'] => true );
			for ( $hop = 0; $hop < 10; $hop++ ) {
				$n = self::norm( $to );
				if ( ! isset( $by_from[ $n ] ) || isset( $seen[ $n ] ) ) {
					break;
				}
				$seen[ $n ] = true;
				$next       = $list[ $by_from[ $n ] ];
				if ( 410 === (int) $next['code'] ) {
					break;
				}
				$to = (string) $next['to'];
			}
			if ( $to !== $r['to'] ) {
				$list[ $i ]['to'] = $to;
				++$changed;
			}
		}
		if ( $changed ) {
			update_option( Seo::REDIRECTS, $list, true );
		}
		return $changed;
	}

	/** @return int Redirects that lead to another redirect. */
	public static function chains() {
		$from = wp_list_pluck( self::all(), 'from' );
		$n    = 0;
		foreach ( self::all() as $r ) {
			if ( '' !== (string) $r['to'] && in_array( self::norm( $r['to'] ), $from, true ) ) {
				++$n;
			}
		}
		return $n;
	}
}
