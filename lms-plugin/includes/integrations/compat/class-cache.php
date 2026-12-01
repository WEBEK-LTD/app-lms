<?php
/**
 * Cache plugins (LiteSpeed Cache, WP Rocket, W3 Total Cache, WP Super Cache…):
 * pages that differ per student (the learning page, the dashboard, exams, live
 * classes, the sign-in page) are never cached. They get no-cache headers, the
 * DONOTCACHEPAGE constant most cache plugins follow, LiteSpeed's no-cache
 * control, and WP Rocket's never-cache address list.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class Cache {

	public function register() {
		add_action( 'template_redirect', array( $this, 'maybe_nocache' ), 0 );
		add_filter( 'rocket_cache_reject_uri', array( $this, 'rocket_uris' ) );
		add_action( 'yalla_lms_settings_saved', array( $this, 'rocket_refresh' ) );
	}

	/** Whether the current page is personal. */
	public static function personal() {
		if ( is_singular( array( Post_Types::LESSON, Post_Types::ASSIGNMENT, 'yl_exam', 'yl_live' ) ) ) {
			return true;
		}
		$dash = class_exists( '\YallaLMS\Courses\Dashboard' ) ? \YallaLMS\Courses\Dashboard::page_id() : 0;
		if ( $dash && is_page( $dash ) ) {
			return true;
		}
		$login = (int) get_option( 'yalla_lms_login_page_id', 0 );
		return $login && is_page( $login );
	}

	public function maybe_nocache() {
		if ( ! self::personal() ) {
			return;
		}
		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- the constant cache plugins read.
		}
		if ( ! defined( 'DONOTCACHEOBJECT' ) ) {
			define( 'DONOTCACHEOBJECT', true ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- the constant cache plugins read.
		}
		do_action( 'litespeed_control_set_nocache', 'Yalla LMS personal page' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- LiteSpeed Cache's hook.
		nocache_headers();
		header( 'X-Yalla-Cache: no-store' );
	}

	/**
	 * Addresses WP Rocket must never cache (regular expressions on the path).
	 *
	 * @param array $uris Rules.
	 * @return array
	 */
	public function rocket_uris( $uris ) {
		$base   = trim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
		$prefix = '' === $base ? '/' : '/' . $base . '/';
		$course = Post_Types::course_base();
		$uris   = (array) $uris;
		foreach ( array( Post_Types::segment( 'lesson' ), Post_Types::segment( 'assignment' ), Post_Types::segment( 'exam' ), 'live' ) as $seg ) {
			$uris[] = $prefix . $course . '/(.*)/' . $seg . '/(.*)';
		}
		$dash = class_exists( '\YallaLMS\Courses\Dashboard' ) ? \YallaLMS\Courses\Dashboard::page_id() : 0;
		if ( $dash ) {
			$uris[] = $prefix . get_page_uri( $dash ) . '(/.*)?';
		}
		return array_values( array_unique( $uris ) );
	}

	/** Rewrites WP Rocket's config when our addresses may have changed. */
	public function rocket_refresh() {
		if ( function_exists( 'flush_rocket_htaccess' ) ) {
			flush_rocket_htaccess();
		}
		if ( function_exists( 'rocket_generate_config_file' ) ) {
			rocket_generate_config_file();
		}
	}
}
