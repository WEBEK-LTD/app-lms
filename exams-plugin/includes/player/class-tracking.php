<?php
/**
 * What happens during an attempt (the Track Users add-on): tab changes and
 * the time spent away, hints opened, text copied, rule violations. Each event
 * is a row of the exam events table; the attempt keeps running totals in its
 * extra data ("track") for the results screens.
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Core\Installer;
use YallaExams\Models\Attempt;

defined( 'ABSPATH' ) || exit;

final class Tracking {

	const TYPES = array( 'tab_change', 'tab_back', 'hint', 'copy', 'violation', 'paste', 'resume', 'pause' );

	/** Most events one attempt may record (a runaway page can't fill the table). */
	const MAX = 500;

	public static function table() {
		return Installer::table( 'exam_events' );
	}

	/**
	 * Records an event.
	 *
	 * @param array  $a     Attempt (in progress).
	 * @param string $type  One of TYPES.
	 * @param string $value Seconds away for tab_back, else a short note.
	 * @return bool
	 */
	public static function record( array $a, $type, $value = '' ) {
		global $wpdb;
		$type = sanitize_key( (string) $type );
		if ( ! in_array( $type, self::TYPES, true ) || 'in_progress' !== $a['status'] || ! \YallaExams\Core\Settings::get( 'track_users_on', true ) ) {
			return false;
		}
		$n = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . self::table() . ' WHERE attempt_id = %d', (int) $a['id'] ) ); // phpcs:ignore WordPress.DB
		if ( $n >= self::MAX ) {
			return false;
		}
		$value = 'tab_back' === $type ? (string) max( 0, min( 86400, (int) $value ) ) : mb_substr( sanitize_text_field( (string) $value ), 0, 120 );
		$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the plugin's own events table.
			self::table(),
			array(
				'attempt_id' => (int) $a['id'],
				'exam_id'    => (int) $a['exam_id'],
				'user_id'    => (int) $a['user_id'],
				'type'       => $type,
				'value'      => $value,
				'at'         => gmdate( 'Y-m-d H:i:s' ),
			)
		);
		$x = Attempt::extra( $a );
		$t = isset( $x['track'] ) && is_array( $x['track'] ) ? $x['track'] : array();
		if ( 'tab_back' === $type ) {
			$t['away'] = (int) ( $t['away'] ?? 0 ) + (int) $value;
		} else {
			$t[ $type ] = (int) ( $t[ $type ] ?? 0 ) + 1;
		}
		Attempt::set_extra( (int) $a['id'], array( 'track' => $t ) );
		return true;
	}

	/** The events of an attempt, oldest first. */
	public static function of( $attempt_id ) {
		global $wpdb;
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT type, value, at FROM ' . self::table() . ' WHERE attempt_id = %d ORDER BY id ASC', (int) $attempt_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}
}
