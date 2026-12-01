<?php
/**
 * WP-CLI: wp yalla demo import|remove|status|templates|photos.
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
	 * [--template=<slug>]
	 * : Starter template whose content to import (see `wp yalla demo templates`). Defaults to the design school.
	 *
	 * [--elementor=<yes|no>]
	 * : Build Home, About, Contact and Questions with Elementor. Defaults to yes when Elementor is active.
	 *
	 * [--photos]
	 * : Also replace the theme's hero and "why us" images when the site has its own (remove puts them back).
	 *
	 * ## EXAMPLES
	 *
	 *     wp yalla demo import
	 *     wp yalla demo import --lang=ar
	 *     wp yalla demo import --template=code --lang=ar --elementor=no
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Options.
	 */
	public function import( $args, $assoc_args ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- WP-CLI's signature.
		self::as_admin();
		$template = isset( $assoc_args['template'] ) ? (string) $assoc_args['template'] : '';
		if ( '' !== $template && ! in_array( $template, Demo::templates(), true ) ) {
			WP_CLI::error( sprintf( 'Unknown template "%s". Templates: %s.', $template, implode( ', ', Demo::templates() ) ) );
		}
		$args = array( 'photos' => ! empty( $assoc_args['photos'] ) );
		if ( isset( $assoc_args['elementor'] ) ) {
			$args['elementor'] = in_array( strtolower( (string) $assoc_args['elementor'] ), array( 'yes', '1', 'true', 'on' ), true );
		}
		$res = Demo::import( isset( $assoc_args['lang'] ) ? (string) $assoc_args['lang'] : '', $template, $args );
		if ( is_wp_error( $res ) ) {
			WP_CLI::error( $res->get_error_message() );
		}
		WP_CLI::success( sprintf( 'Demo content imported (%s, %s): %s.', Demo::current_template(), Demo::record()['lang'], Demo::count_line( $res ) ) );
		if ( Demo::photos_failed() ) {
			WP_CLI::warning( sprintf( 'The template\'s photos could not be downloaded (%s), so drawn covers were used. Run `wp yalla demo photos` to try again.', Demo::record()['photos_error'] ) );
		}
	}

	/**
	 * Downloads the template's photos again and puts them on the demo content
	 * that got drawn covers because the download failed during the import.
	 *
	 * ## EXAMPLES
	 *
	 *     wp yalla demo photos
	 *
	 * @subcommand photos
	 */
	public function photos() {
		if ( ! Demo::record() ) {
			WP_CLI::error( 'There is no demo content on this site.' );
		}
		self::as_admin();
		$res = Demo::refresh_photos();
		if ( is_wp_error( $res ) ) {
			WP_CLI::error( sprintf( '%s (%s)', $res->get_error_message(), $res->get_error_code() ) );
		}
		WP_CLI::success( sprintf( 'Photos in place: %d images updated.', $res ) );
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
		WP_CLI::log( sprintf( 'Demo content (%s, %s), imported %s: %s.', Demo::current_template( $r ), $r['lang'], gmdate( 'Y-m-d H:i', (int) $r['at'] ) . ' UTC', Demo::count_line( Demo::counts( $r ) ) ) );
	}

	/**
	 * Lists the starter templates that have demo content.
	 *
	 * @subcommand templates
	 */
	public function templates() {
		foreach ( Demo::templates() as $slug ) {
			$p = Photos::info( $slug );
			WP_CLI::log( sprintf( '%s: %s (%s). Photos: %s.', $slug, Demo::template_name( $slug ), Demo::count_line( Demo::counts( null, $slug ) ), $p['bundled'] ? 'included' : ( $p['present'] ? 'downloaded' : sprintf( 'downloaded during import, %s', size_format( $p['size'], 1 ) ) ) ) );
		}
	}
}
