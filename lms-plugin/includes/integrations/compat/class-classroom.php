<?php
/**
 * Google Classroom import: the connected Google account's active classes become
 * draft courses (name, section and description), with their topics. A class
 * imported before is skipped. Uses the Classroom API with the account connected
 * in Settings › Zoom & Meet (it asks for the Classroom scopes while this is on).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use WP_Error;
use YallaLMS\Integrations\Google_Auth;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Curriculum;

defined( 'ABSPATH' ) || exit;

final class Classroom {

	const API  = 'https://classroom.googleapis.com/v1';
	const META = '_yl_classroom_id';
	const LAST = 'yalla_lms_classroom_import';

	public function register() {
		add_action( 'admin_post_yalla_classroom_import', array( $this, 'handle' ) );
	}

	/** The button while the switch is off. */
	public static function refuse() {
		check_admin_referer( 'yalla_classroom_import' );
		set_transient( 'yalla_flash_' . get_current_user_id(), array( 'b', __( 'Turn on Google Classroom import first.', 'yalla-lms' ) ), 60 );
		wp_safe_redirect( \YallaLMS\Admin\Yalla_Admin::url( 'settings', array( 'tab' => 'integrations' ) ) );
		exit;
	}

	public function handle() {
		check_admin_referer( 'yalla_classroom_import' );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-lms' ) );
		}
		$res = self::import( get_current_user_id() );
		/* translators: 1: new courses 2: classes skipped */
		$msg = is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', sprintf( __( 'Imported %1$d classes as draft courses (%2$d were already here).', 'yalla-lms' ), $res['made'], $res['skipped'] ) );
		set_transient( 'yalla_flash_' . get_current_user_id(), $msg, 60 );
		wp_safe_redirect( \YallaLMS\Admin\Yalla_Admin::url( 'settings', array( 'tab' => 'integrations' ) ) );
		exit;
	}

	/**
	 * Imports the classes.
	 *
	 * @param int $author Who owns the new courses.
	 * @return array{made: int, skipped: int, ids: int[]}|WP_Error
	 */
	public static function import( $author ) {
		$made    = 0;
		$skipped = 0;
		$ids     = array();
		$token   = '';
		do {
			$res = Google_Auth::api( 'GET', self::API . '/courses?courseStates=ACTIVE&pageSize=100' . ( '' !== $token ? '&pageToken=' . rawurlencode( $token ) : '' ) );
			if ( is_wp_error( $res ) ) {
				return $res;
			}
			foreach ( (array) ( $res['courses'] ?? array() ) as $c ) {
				$gid = (string) ( $c['id'] ?? '' );
				if ( '' === $gid ) {
					continue;
				}
				if ( self::existing( $gid ) ) {
					++$skipped;
					continue;
				}
				$id = self::make( $c, (int) $author );
				if ( $id ) {
					++$made;
					$ids[] = $id;
				}
			}
			$token = (string) ( $res['nextPageToken'] ?? '' );
		} while ( '' !== $token && $made + $skipped < 500 );
		update_option(
			self::LAST,
			array(
				'made' => $made,
				'at'   => time(),
			),
			false
		);
		return array(
			'made'    => $made,
			'skipped' => $skipped,
			'ids'     => $ids,
		);
	}

	private static function existing( $gid ) {
		$q = get_posts(
			array(
				'post_type'      => Post_Types::COURSE,
				'post_status'    => 'any',
				'posts_per_page' => 1,
				'fields'         => 'ids',
				'meta_key'       => self::META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				'meta_value'     => $gid, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			)
		);
		return (bool) $q;
	}

	/** One class as a draft course with its topics. */
	private static function make( array $c, $author ) {
		$title = trim( (string) ( $c['name'] ?? '' ) . ( ! empty( $c['section'] ) ? ' · ' . $c['section'] : '' ) );
		$desc  = trim( (string) ( $c['descriptionHeading'] ?? '' ) . "\n\n" . (string) ( $c['description'] ?? '' ) );
		$id    = wp_insert_post(
			array(
				'post_type'    => Post_Types::COURSE,
				'post_status'  => 'draft',
				'post_title'   => '' !== $title ? $title : __( 'Imported class', 'yalla-lms' ),
				'post_content' => wpautop( esc_html( $desc ) ),
				'post_author'  => $author,
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return 0;
		}
		update_post_meta( $id, self::META, (string) $c['id'] );
		$topics = Google_Auth::api( 'GET', self::API . '/courses/' . rawurlencode( (string) $c['id'] ) . '/topics?pageSize=100' );
		$tree   = array();
		foreach ( is_wp_error( $topics ) ? array() : (array) ( $topics['topic'] ?? array() ) as $t ) {
			if ( '' !== trim( (string) ( $t['name'] ?? '' ) ) ) {
				$tree[] = array(
					'title' => (string) $t['name'],
					'items' => array(),
				);
			}
		}
		if ( $tree ) {
			Curriculum::save( (int) $id, $tree );
		}
		return (int) $id;
	}
}
