<?php
/**
 * Site Kit by Google, when it runs on the site: Yalla SEO reads the Google
 * Analytics and Tag Manager IDs Site Kit is set up with, and leaves a tag out
 * when Site Kit already adds it, so no visit is counted twice. Without Site
 * Kit nothing changes: Yalla SEO's own fields are used as before.
 *
 * Read only: Site Kit's settings are never changed.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Site_Kit {

	/** Site Kit's options. */
	const MODULES = 'googlesitekit_active_modules';
	const GA4     = 'googlesitekit_analytics-4_settings';
	const GTM     = 'googlesitekit_tagmanager_settings';
	const SC      = 'googlesitekit_search-console_settings';

	/** Whether Site Kit runs on this site. */
	public static function active() {
		return defined( 'GOOGLESITEKIT_VERSION' );
	}

	/** @return string[] Site Kit's turned-on services. */
	private static function modules() {
		$m = get_option( self::MODULES, array() );
		if ( is_string( $m ) ) {
			$d = json_decode( $m, true );
			$m = is_array( $d ) ? $d : array();
		}
		return array_map( 'strval', (array) $m );
	}

	/** @return array<string, mixed> One of Site Kit's settings. */
	private static function settings( $option ) {
		$s = get_option( $option, array() );
		return is_array( $s ) ? $s : array();
	}

	/**
	 * What Site Kit has for Google Analytics ('ga4') or Tag Manager ('gtm').
	 *
	 * id:     the ID shown to the owner ('' when Site Kit has none);
	 * ids:    every ID that tag answers to (GA4: the measurement ID and the Google tag ID);
	 * live:   whether a tag may be added here at all, as Site Kit decides (a production site,
	 *         nothing blocks the tag);
	 * prints: live, and Site Kit's own "place code" switch is on: Site Kit adds the tag itself.
	 *
	 * @param string $key 'ga4' or 'gtm'.
	 * @return array{id:string,ids:string[],live:bool,prints:bool}
	 */
	public static function tag( $key ) {
		$none = array(
			'id'     => '',
			'ids'    => array(),
			'live'   => false,
			'prints' => false,
		);
		if ( ! self::active() ) {
			return $none;
		}
		if ( 'ga4' === $key ) {
			$slug = 'analytics-4';
			$s    = self::settings( self::GA4 );
			$ids  = array( $s['measurementID'] ?? '', $s['googleTagID'] ?? '' );
		} elseif ( 'gtm' === $key ) {
			$slug = 'tagmanager';
			$s    = self::settings( self::GTM );
			$ids  = array( $s['containerID'] ?? '' );
		} else {
			return $none;
		}
		$ids = array_values( array_unique( array_filter( array_map( fn( $v ) => strtoupper( trim( (string) $v ) ), $ids ) ) ) );
		if ( ! $ids || ! in_array( $slug, self::modules(), true ) ) {
			return $none;
		}
		$envs   = apply_filters( 'googlesitekit_allowed_tag_environment_types', array( 'production' ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- Site Kit's own filter, read the way Site Kit reads it.
		$env_ok = ! function_exists( 'wp_get_environment_type' ) || in_array( wp_get_environment_type(), is_array( $envs ) ? $envs : array( 'production' ), true );
		$live   = $env_ok && ! apply_filters( "googlesitekit_{$slug}_tag_blocked", false ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- Site Kit's own filter, read the way Site Kit reads it.
		return array(
			'id'     => $ids[0],
			'ids'    => $ids,
			'live'   => (bool) $live,
			'prints' => $live && ( ! array_key_exists( 'useSnippet', $s ) || ! empty( $s['useSnippet'] ) ),
		);
	}

	/** Whether Site Kit has connected the site to Google Search Console (which verifies it). */
	public static function search_console() {
		if ( ! self::active() ) {
			return false;
		}
		$s = self::settings( self::SC );
		return '' !== trim( (string) ( $s['propertyID'] ?? '' ) );
	}
}
