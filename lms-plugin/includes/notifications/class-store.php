<?php
/**
 * On-site notifications: one row per person per notification, and the browser
 * push subscriptions of each person.
 *
 * Tables: {prefix}yalla_notifications, {prefix}yalla_push_subs (Installer creates
 * them through create_tables(), DB version 6).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Notifications;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Store {

	/** Read notifications older than this many days are removed by the daily cleanup. */
	const KEEP_DAYS = 90;

	public static function table() {
		return Installer::table( 'notifications' );
	}

	public static function subs_table() {
		return Installer::table( 'push_subs' );
	}

	/**
	 * Creates or updates both tables (dbDelta). Called by Installer::create_tables().
	 *
	 * @param string $c Charset and collation.
	 */
	public static function create_tables( $c ) {
		dbDelta(
			'CREATE TABLE ' . self::table() . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			type varchar(40) NOT NULL DEFAULT '',
			title varchar(255) NOT NULL DEFAULT '',
			body text NULL,
			url varchar(600) NOT NULL DEFAULT '',
			icon varchar(40) NOT NULL DEFAULT '',
			created_at datetime NOT NULL,
			read_at datetime NULL,
			PRIMARY KEY  (id),
			KEY user_read (user_id, read_at),
			KEY created_at (created_at)
		) $c;"
		);
		dbDelta(
			'CREATE TABLE ' . self::subs_table() . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			endpoint_hash char(64) NOT NULL,
			endpoint text NOT NULL,
			p256dh varchar(140) NOT NULL,
			auth varchar(64) NOT NULL,
			user_agent varchar(255) NOT NULL DEFAULT '',
			created_at datetime NOT NULL,
			last_used datetime NULL,
			failures smallint(5) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			UNIQUE KEY endpoint_hash (endpoint_hash),
			KEY user_id (user_id)
		) $c;"
		);
	}

	/**
	 * Adds a notification.
	 *
	 * @param int    $user_id Person.
	 * @param string $type    Event key (enrolled, exam_result…).
	 * @param array  $n       title, body, url, icon.
	 * @return int Row id, 0 on failure.
	 */
	public static function add( $user_id, $type, array $n ) {
		global $wpdb;
		$ok = $wpdb->insert( // phpcs:ignore WordPress.DB
			self::table(),
			array(
				'user_id'    => (int) $user_id,
				'type'       => substr( sanitize_key( $type ), 0, 40 ),
				'title'      => mb_substr( wp_strip_all_tags( (string) ( $n['title'] ?? '' ) ), 0, 250 ),
				'body'       => wp_strip_all_tags( (string) ( $n['body'] ?? '' ) ),
				'url'        => substr( esc_url_raw( (string) ( $n['url'] ?? '' ) ), 0, 600 ),
				'icon'       => sanitize_key( (string) ( $n['icon'] ?? 'bell' ) ),
				'created_at' => gmdate( 'Y-m-d H:i:s' ),
			)
		);
		return $ok ? (int) $wpdb->insert_id : 0;
	}

	/**
	 * A page of a person's notifications, newest first.
	 *
	 * @param int  $user_id Person.
	 * @param int  $page    Page (1-based).
	 * @param int  $per     Page size.
	 * @param bool $unread  Unread only.
	 * @return array{items: array, total: int, unread: int}
	 */
	public static function page( $user_id, $page = 1, $per = 20, $unread = false ) {
		global $wpdb;
		$t     = self::table();
		$where = $wpdb->prepare( 'user_id = %d', $user_id ) . ( $unread ? ' AND read_at IS NULL' : '' );
		$total = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$t} WHERE {$where}" ); // phpcs:ignore WordPress.DB
		$rows  = (array) $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$t} WHERE {$where} ORDER BY id DESC LIMIT %d OFFSET %d", max( 1, (int) $per ), ( max( 1, (int) $page ) - 1 ) * max( 1, (int) $per ) ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return array(
			'items'  => array_map( array( __CLASS__, 'shape' ), $rows ),
			'total'  => $total,
			'unread' => $unread ? $total : self::unread( $user_id ),
		);
	}

	/** One row for the browser: no other person's data, dates in ISO 8601 UTC. */
	public static function shape( array $r ) {
		$at = strtotime( $r['created_at'] . ' UTC' );
		return array(
			'id'    => (int) $r['id'],
			'type'  => (string) $r['type'],
			'title' => (string) $r['title'],
			'body'  => (string) $r['body'],
			'url'   => (string) $r['url'],
			'icon'  => (string) $r['icon'],
			'at'    => gmdate( 'Y-m-d\TH:i:s\Z', $at ),
			'ago'   => sprintf( /* translators: %s: time, e.g. 5 mins */ __( '%s ago', 'yalla-lms' ), human_time_diff( $at ) ),
			'read'  => null !== $r['read_at'],
		);
	}

	public static function unread( $user_id ) {
		global $wpdb;
		return (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . self::table() . ' WHERE user_id = %d AND read_at IS NULL', $user_id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Marks a person's notifications read.
	 *
	 * @param int        $user_id Person.
	 * @param int[]|null $ids     Rows, or null for all.
	 * @return int Rows changed.
	 */
	public static function mark_read( $user_id, $ids = null ) {
		global $wpdb;
		$sql = $wpdb->prepare( 'UPDATE ' . self::table() . ' SET read_at = %s WHERE user_id = %d AND read_at IS NULL', gmdate( 'Y-m-d H:i:s' ), $user_id ); // phpcs:ignore WordPress.DB
		if ( null !== $ids ) {
			$ids = array_filter( array_map( 'intval', (array) $ids ) );
			if ( ! $ids ) {
				return 0;
			}
			$sql .= ' AND id IN (' . implode( ',', $ids ) . ')';
		}
		return (int) $wpdb->query( $sql ); // phpcs:ignore WordPress.DB
	}

	/** Daily: removes read notifications older than KEEP_DAYS. */
	public static function prune() {
		global $wpdb;
		$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . self::table() . ' WHERE read_at IS NOT NULL AND created_at < %s', gmdate( 'Y-m-d H:i:s', time() - self::KEEP_DAYS * DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB
	}

	/** Removes everything of one person (account deleted). */
	public static function forget( $user_id ) {
		global $wpdb;
		$wpdb->delete( self::table(), array( 'user_id' => (int) $user_id ) ); // phpcs:ignore WordPress.DB
		$wpdb->delete( self::subs_table(), array( 'user_id' => (int) $user_id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Notifications that link to pages which no longer exist: deleted, or their link
	 * removed so they show without one. A link matches a page's address exactly, or
	 * with a query, fragment or sub-path after it.
	 *
	 * @param string[] $urls   Addresses of the pages that are gone.
	 * @param bool     $delete Delete the notifications instead of removing their link.
	 * @return int Rows changed.
	 */
	public static function forget_links( array $urls, $delete = false ) {
		global $wpdb;
		$urls         = array_values( array_unique( array_filter( array_map( 'strval', $urls ) ) ) );
		static $ready = null;
		if ( null === $ready ) {
			$ready = self::table() === $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', self::table() ) ); // phpcs:ignore WordPress.DB
		}
		if ( ! $urls || ! $ready ) {
			return 0;
		}
		$done = 0;
		$home = untrailingslashit( home_url( '/' ) );
		foreach ( array_chunk( $urls, 40 ) as $chunk ) {
			$or   = array();
			$args = array();
			foreach ( $chunk as $u ) {
				$base = untrailingslashit( esc_url_raw( $u ) );
				// The front page's address is the whole site's: never match everything under it.
				if ( '' === $base || $base === $home ) {
					continue;
				}
				$like = $wpdb->esc_like( $base );
				$or[] = '(url = %s OR url = %s OR url LIKE %s OR url LIKE %s OR url LIKE %s OR url LIKE %s)';
				array_push( $args, $base, $base . '/', $like . '/%', $like . '?%', $like . '&%', $like . '#%' );
			}
			if ( ! $or ) {
				continue;
			}
			$where = implode( ' OR ', $or );
			$sql   = $delete ? 'DELETE FROM ' . self::table() . " WHERE {$where}" : 'UPDATE ' . self::table() . " SET url = '' WHERE url <> '' AND ( {$where} )";
			$done += (int) $wpdb->query( $wpdb->prepare( $sql, $args ) ); // phpcs:ignore WordPress.DB -- prepared; the placeholders are built from the address count.
		}
		return $done;
	}

	/**
	 * A post with its own page is deleted: notifications that link to it show without a link.
	 *
	 * @param int           $post_id Post.
	 * @param \WP_Post|null $post    Post.
	 */
	public static function post_gone( $post_id, $post = null ) {
		$post = $post instanceof \WP_Post ? $post : get_post( $post_id );
		if ( ! $post || in_array( $post->post_type, array( 'revision', 'nav_menu_item', 'attachment', 'customize_changeset', 'oembed_cache' ), true ) || ! is_post_type_viewable( $post->post_type ) || 'auto-draft' === $post->post_status ) {
			return;
		}
		$url = get_permalink( $post );
		if ( $url ) {
			self::forget_links( array( $url ) );
		}
	}

	/* ------------------------------------------------------- subscriptions */

	/**
	 * Saves (or moves to this person) a browser push subscription.
	 *
	 * @return int Row id.
	 */
	public static function subscribe( $user_id, $endpoint, $p256dh, $auth, $agent = '' ) {
		global $wpdb;
		$hash = hash( 'sha256', $endpoint );
		$t    = self::subs_table();
		$id   = (int) $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$t} WHERE endpoint_hash = %s", $hash ) ); // phpcs:ignore WordPress.DB
		$row  = array(
			'user_id'    => (int) $user_id,
			'endpoint'   => $endpoint,
			'p256dh'     => $p256dh,
			'auth'       => $auth,
			'user_agent' => substr( (string) $agent, 0, 250 ),
			'failures'   => 0,
		);
		if ( $id ) {
			$wpdb->update( $t, $row, array( 'id' => $id ) ); // phpcs:ignore WordPress.DB
			return $id;
		}
		$row['endpoint_hash'] = $hash;
		$row['created_at']    = gmdate( 'Y-m-d H:i:s' );
		$wpdb->insert( $t, $row ); // phpcs:ignore WordPress.DB
		return (int) $wpdb->insert_id;
	}

	public static function unsubscribe( $user_id, $endpoint ) {
		global $wpdb;
		return (bool) $wpdb->delete( // phpcs:ignore WordPress.DB
			self::subs_table(),
			array(
				'user_id'       => (int) $user_id,
				'endpoint_hash' => hash( 'sha256', (string) $endpoint ),
			)
		);
	}

	/** @return array[] A person's subscriptions. */
	public static function subscriptions( $user_id ) {
		global $wpdb;
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::subs_table() . ' WHERE user_id = %d ORDER BY id DESC LIMIT 20', $user_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function sub_done( $id, $ok ) {
		global $wpdb;
		$t = self::subs_table();
		if ( $ok ) {
			$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET last_used = %s, failures = 0 WHERE id = %d", gmdate( 'Y-m-d H:i:s' ), $id ) ); // phpcs:ignore WordPress.DB
		} else {
			$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET failures = failures + 1 WHERE id = %d", $id ) ); // phpcs:ignore WordPress.DB
			$wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE id = %d AND failures >= 5", $id ) ); // phpcs:ignore WordPress.DB
		}
	}

	public static function sub_delete( $id ) {
		global $wpdb;
		$wpdb->delete( self::subs_table(), array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB
	}
}
