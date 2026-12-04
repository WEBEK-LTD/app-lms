<?php
/**
 * Saved views: a staff member names the filters of a results or statistics
 * screen and opens them again in one click. Kept per person (user meta).
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

defined( 'ABSPATH' ) || exit;

final class Saved_Views {

	const META = 'yalla_exams_saved_views';

	/** Query keys a view may keep. */
	const KEYS = array( 'view', 'tab', 'exam', 'course', 'cat', 'from', 'to', 's', 'result', 'read', 'who', 'range', 'group', 'mode', 'status', 'per', 'sort', 'dir' );

	/**
	 * A person's saved views.
	 *
	 * @param int $user_id Person.
	 * @return array[] { id, name, screen, query }
	 */
	public static function all( $user_id ) {
		$v = get_user_meta( (int) $user_id, self::META, true );
		return is_array( $v ) ? array_values( $v ) : array();
	}

	/**
	 * Saves a view.
	 *
	 * @param int    $user_id Person.
	 * @param string $name    Name.
	 * @param string $screen  View (results, exams-stats…).
	 * @param array  $query   Filters.
	 * @return array The saved view.
	 */
	public static function add( $user_id, $name, $screen, array $query ) {
		$clean = array();
		foreach ( self::KEYS as $k ) {
			if ( isset( $query[ $k ] ) && is_scalar( $query[ $k ] ) && '' !== (string) $query[ $k ] ) {
				$clean[ $k ] = mb_substr( sanitize_text_field( (string) $query[ $k ] ), 0, 120 );
			}
		}
		$row   = array(
			'id'     => strtolower( wp_generate_password( 8, false ) ),
			'name'   => mb_substr( sanitize_text_field( (string) $name ), 0, 60 ),
			'screen' => sanitize_key( (string) $screen ),
			'query'  => $clean,
		);
		$all   = self::all( $user_id );
		$all[] = $row;
		update_user_meta( (int) $user_id, self::META, array_slice( $all, -30 ) );
		return $row;
	}

	public static function remove( $user_id, $id ) {
		$all = array_values(
			array_filter(
				self::all( $user_id ),
				function ( $v ) use ( $id ) {
					return (string) $v['id'] !== (string) $id;
				}
			)
		);
		update_user_meta( (int) $user_id, self::META, $all );
		return $all;
	}
}
