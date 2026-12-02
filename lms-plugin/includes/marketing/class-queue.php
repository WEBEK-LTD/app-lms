<?php
/**
 * The campaign send queue: one row per campaign per person, made when a
 * campaign starts sending (the audience at that moment), worked through a
 * batch a minute, and kept for the campaign's numbers (sent, failed, opened,
 * clicked, unsubscribed). The unique key on campaign + person means nobody
 * gets the same campaign twice.
 *
 * Table: {prefix}yalla_campaign_queue. Its own version lives in the option
 * yalla_lms_campaigns_db, so it is created on first use after an update too.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Marketing;

defined( 'ABSPATH' ) || exit;

final class Queue {

	const VERSION = 2;
	const OPTION  = 'yalla_lms_campaigns_db';

	/** @return string Table name. */
	public static function table() {
		global $wpdb;
		return $wpdb->prefix . 'yalla_campaign_queue';
	}

	/**
	 * Creates the table (dbDelta).
	 *
	 * @param string $collate Charset collate.
	 */
	public static function create_table( $collate ) {
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		dbDelta(
			'CREATE TABLE ' . self::table() . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			campaign_id bigint(20) unsigned NOT NULL,
			user_id bigint(20) unsigned NOT NULL,
			email varchar(190) NOT NULL DEFAULT '',
			status varchar(12) NOT NULL DEFAULT 'queued',
			error varchar(255) NOT NULL DEFAULT '',
			sent_at datetime NULL,
			opened_at datetime NULL,
			clicked_at datetime NULL,
			unsub_at datetime NULL,
			claimed_by varchar(32) NOT NULL DEFAULT '',
			claimed_at datetime NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY campaign_user (campaign_id, user_id),
			KEY campaign_status (campaign_id, status),
			KEY status (status)
		) $collate;"
		);
		update_option( self::OPTION, self::VERSION, false );
	}

	/** Creates the table when this version has not yet. */
	public static function ensure() {
		if ( (int) get_option( self::OPTION ) < self::VERSION ) {
			global $wpdb;
			self::create_table( $wpdb->get_charset_collate() );
		}
	}

	/**
	 * Puts people in a campaign's queue (people already in it are kept as they are).
	 *
	 * @param int   $campaign_id Campaign.
	 * @param int[] $user_ids    People.
	 * @return int Rows added.
	 */
	public static function fill( $campaign_id, array $user_ids ) {
		global $wpdb;
		$added = 0;
		foreach ( array_chunk( array_values( array_unique( array_map( 'intval', $user_ids ) ) ), 500 ) as $chunk ) {
			$ids = implode( ',', array_map( 'intval', $chunk ) );
			// phpcs:ignore WordPress.DB -- integers only.
			$added += (int) $wpdb->query( $wpdb->prepare( 'INSERT IGNORE INTO ' . self::table() . " (campaign_id, user_id, email, status) SELECT %d, ID, user_email, 'queued' FROM {$wpdb->users} WHERE ID IN ($ids) AND user_email LIKE %s", (int) $campaign_id, '%@%' ) );
		}
		return $added;
	}

	/**
	 * The next queued rows of the given campaigns.
	 *
	 * @param int[] $campaign_ids Campaigns that are sending.
	 * @param int   $limit        Rows.
	 * @return array[]
	 */
	public static function next( array $campaign_ids, $limit ) {
		global $wpdb;
		$campaign_ids = array_filter( array_map( 'intval', $campaign_ids ) );
		if ( ! $campaign_ids ) {
			return array();
		}
		$in = implode( ',', $campaign_ids );
		// phpcs:ignore WordPress.DB -- integers only.
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::table() . " WHERE status = 'queued' AND campaign_id IN ($in) ORDER BY id ASC LIMIT %d", max( 1, (int) $limit ) ), ARRAY_A );
	}

	/**
	 * Claims the next rows for one sender, atomically: only rows still
	 * 'queued' become 'sending' with this sender's token, so two cron runs
	 * never pick the same person.
	 *
	 * @param int[]  $campaign_ids Campaigns that are sending.
	 * @param int    $limit        Rows.
	 * @param string $token        This run's token.
	 * @return array[] The rows this run owns.
	 */
	public static function claim( array $campaign_ids, $limit, $token ) {
		global $wpdb;
		$campaign_ids = array_filter( array_map( 'intval', $campaign_ids ) );
		if ( ! $campaign_ids ) {
			return array();
		}
		$in = implode( ',', $campaign_ids );
		// phpcs:disable WordPress.DB -- integers only, the token is prepared.
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . self::table() . " SET status = 'sending', claimed_by = %s, claimed_at = UTC_TIMESTAMP() WHERE status = 'queued' AND campaign_id IN ($in) ORDER BY id ASC LIMIT %d", (string) $token, max( 1, (int) $limit ) ) );
		$rows = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::table() . " WHERE status = 'sending' AND claimed_by = %s ORDER BY id ASC", (string) $token ), ARRAY_A );
		// phpcs:enable
		return $rows;
	}

	/**
	 * Puts this run's claimed rows that it did not get to back in the queue
	 * (nothing was sent to them).
	 *
	 * @param string $token This run's token.
	 */
	public static function unclaim( $token ) {
		global $wpdb;
		// phpcs:ignore WordPress.DB -- prepared.
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . self::table() . " SET status = 'queued', claimed_by = '', claimed_at = NULL WHERE status = 'sending' AND claimed_by = %s", (string) $token ) );
	}

	/**
	 * Rows left 'sending' by a run that died (more than ten minutes ago) are
	 * marked failed, not queued again: the email may have gone out already,
	 * and nobody should get it twice.
	 */
	public static function fail_stuck() {
		global $wpdb;
		// phpcs:ignore WordPress.DB -- no input.
		$wpdb->query( 'UPDATE ' . self::table() . " SET status = 'failed', error = 'interrupted while sending' WHERE status = 'sending' AND claimed_at < UTC_TIMESTAMP() - INTERVAL 10 MINUTE" );
	}

	/**
	 * Marks a row.
	 *
	 * @param int    $id     Row.
	 * @param string $status sent | failed | skipped.
	 * @param string $error  Reason.
	 */
	public static function mark( $id, $status, $error = '' ) {
		global $wpdb;
		$data = array(
			'status' => $status,
			'error'  => mb_substr( (string) $error, 0, 250 ),
		);
		if ( 'sent' === $status ) {
			$data['sent_at'] = gmdate( 'Y-m-d H:i:s' );
		}
		$wpdb->update( self::table(), $data, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Stamps an event on a person's row the first time it happens.
	 *
	 * @param int    $campaign_id Campaign.
	 * @param int    $user_id     Person.
	 * @param string $what        opened | clicked | unsub.
	 * @return bool Whether this was the first time.
	 */
	public static function stamp( $campaign_id, $user_id, $what ) {
		global $wpdb;
		$col = array(
			'opened'  => 'opened_at',
			'clicked' => 'clicked_at',
			'unsub'   => 'unsub_at',
		);
		if ( ! isset( $col[ $what ] ) ) {
			return false;
		}
		$c   = $col[ $what ];
		$now = gmdate( 'Y-m-d H:i:s' );
		// A click means the email was opened, even when images were off.
		$extra = 'clicked' === $what ? ', opened_at = COALESCE(opened_at, %s)' : '';
		$args  = 'clicked' === $what ? array( $now, $now, (int) $campaign_id, (int) $user_id ) : array( $now, (int) $campaign_id, (int) $user_id );
		// phpcs:ignore WordPress.DB -- the column comes from the fixed map above.
		return (bool) $wpdb->query( $wpdb->prepare( 'UPDATE ' . self::table() . " SET $c = %s$extra WHERE campaign_id = %d AND user_id = %d AND $c IS NULL", $args ) );
	}

	/**
	 * Whether a person is in a campaign's queue (so a link of theirs is real).
	 *
	 * @param int $campaign_id Campaign.
	 * @param int $user_id     Person.
	 * @return bool
	 */
	public static function has( $campaign_id, $user_id ) {
		global $wpdb;
		// phpcs:ignore WordPress.DB
		return (bool) $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . self::table() . ' WHERE campaign_id = %d AND user_id = %d', (int) $campaign_id, (int) $user_id ) );
	}

	/**
	 * Numbers for campaigns.
	 *
	 * @param int[] $campaign_ids Campaigns.
	 * @return array<int, array{total:int,queued:int,sent:int,failed:int,skipped:int,opened:int,clicked:int,unsub:int}>
	 */
	public static function stats( array $campaign_ids ) {
		global $wpdb;
		$out = array();
		foreach ( array_filter( array_map( 'intval', $campaign_ids ) ) as $id ) {
			$out[ $id ] = self::empty_stats();
		}
		if ( ! $out ) {
			return $out;
		}
		$in = implode( ',', array_keys( $out ) );
		// phpcs:ignore WordPress.DB -- integers only.
		$rows = (array) $wpdb->get_results( 'SELECT campaign_id, status, COUNT(*) n, SUM(opened_at IS NOT NULL) o, SUM(clicked_at IS NOT NULL) c, SUM(unsub_at IS NOT NULL) u FROM ' . self::table() . " WHERE campaign_id IN ($in) GROUP BY campaign_id, status", ARRAY_A );
		foreach ( $rows as $r ) {
			$id = (int) $r['campaign_id'];
			if ( ! isset( $out[ $id ] ) ) {
				continue;
			}
			$st                     = 'sending' === $r['status'] ? 'queued' : ( in_array( $r['status'], array( 'queued', 'sent', 'failed', 'skipped' ), true ) ? $r['status'] : 'skipped' );
			$out[ $id ][ $st ]     += (int) $r['n'];
			$out[ $id ]['total']   += (int) $r['n'];
			$out[ $id ]['opened']  += (int) $r['o'];
			$out[ $id ]['clicked'] += (int) $r['c'];
			$out[ $id ]['unsub']   += (int) $r['u'];
		}
		return $out;
	}

	/** @return array Zero numbers. */
	public static function empty_stats() {
		return array(
			'total'   => 0,
			'queued'  => 0,
			'sent'    => 0,
			'failed'  => 0,
			'skipped' => 0,
			'opened'  => 0,
			'clicked' => 0,
			'unsub'   => 0,
		);
	}

	/**
	 * Rate of a part of the sent emails, 0–100.
	 *
	 * @param int $part Part.
	 * @param int $sent Sent.
	 * @return float
	 */
	public static function rate( $part, $sent ) {
		return $sent > 0 ? round( 100 * (int) $part / (int) $sent, 1 ) : 0.0;
	}

	/**
	 * Skips what is still queued (a cancelled campaign).
	 *
	 * @param int $campaign_id Campaign.
	 */
	public static function skip_rest( $campaign_id ) {
		global $wpdb;
		$wpdb->update( // phpcs:ignore WordPress.DB
			self::table(),
			array(
				'status' => 'skipped',
				'error'  => 'cancelled',
			),
			array(
				'campaign_id' => (int) $campaign_id,
				'status'      => 'queued',
			)
		);
	}

	/**
	 * Recent failures of a campaign.
	 *
	 * @param int $campaign_id Campaign.
	 * @param int $limit       Rows.
	 * @return array[]
	 */
	public static function failures( $campaign_id, $limit = 20 ) {
		global $wpdb;
		// phpcs:ignore WordPress.DB
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT user_id, email, error FROM ' . self::table() . " WHERE campaign_id = %d AND status = 'failed' ORDER BY id DESC LIMIT %d", (int) $campaign_id, (int) $limit ), ARRAY_A );
	}

	/**
	 * Removes a campaign's rows.
	 *
	 * @param int $campaign_id Campaign.
	 */
	public static function forget( $campaign_id ) {
		global $wpdb;
		$wpdb->delete( self::table(), array( 'campaign_id' => (int) $campaign_id ) ); // phpcs:ignore WordPress.DB
	}
}
