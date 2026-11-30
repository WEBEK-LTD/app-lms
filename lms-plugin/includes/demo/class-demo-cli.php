<?php
/**
 * WP-CLI: wp yalla demo import|remove|status.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Demo;

use WP_CLI;

defined( 'ABSPATH' ) || exit;

/**
 * Imports or removes the Yalla LMS demo content.
 */
final class Demo_Cli {

	/** Runs as an administrator when no --user was given (questions and posts need an author). */
	private static function as_admin() {
		if ( get_current_user_id() ) {
			return;
		}
		$admins = get_users(
			array(
				'role'    => 'administrator',
				'fields'  => 'ID',
				'number'  => 1,
				'orderby' => 'ID',
			)
		);
		if ( $admins ) {
			wp_set_current_user( (int) $admins[0] );
		}
	}

	/**
	 * Imports the demo content: courses, lessons, exams, an assignment,
	 * instructors, categories, a learning path, journal posts, and the theme's
	 * pages and menus when the Yalla theme is active.
	 *
	 * ## OPTIONS
	 *
	 * [--lang=<lang>]
	 * : Content language. Defaults to the site language (Arabic when it starts with "ar", else English).
	 * ---
	 * options:
	 *   - en
	 *   - ar
	 * ---
	 *
	 * ## EXAMPLES
	 *
	 *     wp yalla demo import
	 *     wp yalla demo import --lang=ar
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Options.
	 */
	public function import( $args, $assoc_args ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- WP-CLI's signature.
		self::as_admin();
		$res = Demo::import( isset( $assoc_args['lang'] ) ? (string) $assoc_args['lang'] : '' );
		if ( is_wp_error( $res ) ) {
			WP_CLI::error( $res->get_error_message() );
		}
		WP_CLI::success( sprintf( 'Demo content imported (%s): %s.', Demo::record()['lang'], Demo::count_line( $res ) ) );
	}

	/**
	 * Removes everything the demo import created, and nothing else.
	 *
	 * ## OPTIONS
	 *
	 * [--yes]
	 * : Don't ask for confirmation.
	 *
	 * ## EXAMPLES
	 *
	 *     wp yalla demo remove --yes
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Options.
	 */
	public function remove( $args, $assoc_args ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- WP-CLI's signature.
		$r = Demo::record();
		if ( ! $r ) {
			WP_CLI::error( 'There is no demo content on this site.' );
		}
		WP_CLI::confirm( sprintf( 'Delete %s?', Demo::count_line( Demo::counts( $r ) ) ), $assoc_args );
		self::as_admin();
		$res = Demo::remove();
		if ( is_wp_error( $res ) ) {
			WP_CLI::error( $res->get_error_message() );
		}
		WP_CLI::success( sprintf( 'Demo content removed: %s.', Demo::count_line( $res ) ) );
	}

	/**
	 * Shows whether the demo content is on the site and what it holds.
	 */
	public function status() {
		$r = Demo::record();
		if ( ! $r ) {
			WP_CLI::log( 'No demo content on this site.' );
			return;
		}
		WP_CLI::log( sprintf( 'Demo content (%s), imported %s: %s.', $r['lang'], gmdate( 'Y-m-d H:i', (int) $r['at'] ) . ' UTC', Demo::count_line( Demo::counts( $r ) ) ) );
	}
}
